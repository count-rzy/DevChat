import asyncio
import logging
import time
from importlib import import_module

from django.conf import settings
from django.contrib.auth import BACKEND_SESSION_KEY, HASH_SESSION_KEY, SESSION_KEY, load_backend
from django.utils.crypto import constant_time_compare

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.db.models import Q

from .events import conversation_group_name
from .models import Conversation, Message
from .serializers import message_payload

SESSION_RECHECK_SECONDS = 30
logger = logging.getLogger(__name__)


@database_sync_to_async
def authorized_user(session_key, expected_user_id, conversation_id):
    """Fresh DB-backed session, active user and membership; no cached positive result."""
    session = import_module(settings.SESSION_ENGINE).SessionStore(session_key=session_key)
    data = session.load()
    backend_path = data.get(BACKEND_SESSION_KEY)
    if backend_path not in settings.AUTHENTICATION_BACKENDS:
        return None, 4401
    user = load_backend(backend_path).get_user(data.get(SESSION_KEY))
    if not user or not user.is_active or user.pk != expected_user_id:
        return None, 4401
    session_hash = data.get(HASH_SESSION_KEY, "")
    hashes = [user.get_session_auth_hash(), *user.get_session_auth_fallback_hash()]
    if not session_hash or not any(constant_time_compare(session_hash, value) for value in hashes):
        return None, 4401
    if not Conversation.objects.filter(pk=conversation_id).filter(
        Q(member_one_id=user.pk) | Q(member_two_id=user.pk)
    ).exists():
        return None, 4404
    return user, None


@database_sync_to_async
def serialized_message_for_user(message_id, user_id, conversation_id):
    try:
        message = Message.objects.select_related(
            "sender__profile",
            "reply_to__sender__profile",
        ).prefetch_related("reactions__user").filter(
            Q(conversation__member_one_id=user_id) | Q(conversation__member_two_id=user_id)
        ).get(pk=message_id, conversation_id=conversation_id)
    except Message.DoesNotExist:
        return None
    return message_payload(message, viewer_id=user_id)


class ConversationConsumer(AsyncJsonWebsocketConsumer):
    async def __call__(self, scope, receive, send):
        self.authorization_lock = asyncio.Lock()
        self.revoked = False
        self.authorization_task = None
        self.group_joined = False
        try:
            return await super().__call__(scope, receive, send)
        finally:
            await self._cleanup()

    async def connect(self):
        user = self.scope["user"]
        if not user.is_authenticated:
            await self.close(code=4401)
            self.revoked = True
            return
        self.user_id = user.pk
        self.session_key = self.scope["session"].session_key
        self.conversation_id = self.scope["url_route"]["kwargs"]["conversation_id"]
        self.group_name = conversation_group_name(self.conversation_id)
        async with self.authorization_lock:
            if not await self._authorize():
                return
            try:
                self.group_joined = True
                await asyncio.wait_for(
                    self.channel_layer.group_add(self.group_name, self.channel_name), timeout=5
                )
            except Exception:
                await self._revoke(1011)
                return
            await self.accept()
        self.authorization_task = asyncio.create_task(self._watch_authorization())

    async def dispatch(self, message):
        if message["type"] in {
            "websocket.receive", "message.event", "typing.changed", "conversation.read"
        }:
            # One gate serializes timer, incoming actions and outgoing events.
            async with self.authorization_lock:
                if self.revoked:
                    return
                if message["type"] == "websocket.receive":
                    now = time.monotonic()
                    if now - getattr(self, "input_window", 0) >= 1:
                        self.input_window, self.input_count = now, 0
                    self.input_count = getattr(self, "input_count", 0) + 1
                    if self.input_count > 20:
                        await self._revoke(4429)
                        return
                if not await self._authorize():
                    return
                await super().dispatch(message)
        else:
            await super().dispatch(message)

    async def _authorize(self):
        if self.revoked:
            return False
        try:
            user, denial = await asyncio.wait_for(
                authorized_user(self.session_key, self.user_id, self.conversation_id), timeout=5
            )
        except Exception:
            # Never log cookies, hashes, payloads or exception details.
            logger.warning("WebSocket authorization could not be confirmed")
            await self._revoke(1011)
            return False
        if denial:
            await self._revoke(denial)
            return False
        self.scope["user"] = user
        return True

    async def _watch_authorization(self):
        try:
            while not self.revoked:
                await asyncio.sleep(SESSION_RECHECK_SECONDS)
                async with self.authorization_lock:
                    if not await self._authorize():
                        return
        except asyncio.CancelledError:
            raise
        except Exception:
            async with self.authorization_lock:
                await self._revoke(1011)

    async def _leave_group(self):
        if self.group_joined:
            self.group_joined = False
            try:
                await asyncio.wait_for(
                    self.channel_layer.group_discard(self.group_name, self.channel_name), timeout=2
                )
            except Exception:
                # Transport closure still proceeds if Redis is unavailable.
                logger.warning("WebSocket group cleanup unavailable")

    async def _revoke(self, code):
        if not self.revoked:
            self.revoked = True
            task = self.authorization_task
            if task and task is not asyncio.current_task():
                task.cancel()
            await self.close(code=code)
            await self._leave_group()

    async def _cleanup(self):
        self.revoked = True
        task = self.authorization_task
        self.authorization_task = None
        if task and task is not asyncio.current_task():
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)
        await self._leave_group()

    async def disconnect(self, close_code):
        await self._cleanup()

    async def send_json(self, content, close=False):
        if not self.revoked:
            await super().send_json(content, close=close)

    async def receive_json(self, content, **kwargs):
        if content == {"type": "typing", "is_typing": True}:
            now = time.monotonic()
            if now - getattr(self, "last_typing_event_at", 0) >= 1:
                await self.channel_layer.group_send(
                    self.group_name,
                    {
                        "type": "typing.changed",
                        "user_id": self.scope["user"].pk,
                        "is_typing": True,
                    },
                )
                self.last_typing_event_at = now
            return
        if content == {"type": "typing", "is_typing": False}:
            await self.channel_layer.group_send(
                self.group_name,
                {
                    "type": "typing.changed",
                    "user_id": self.scope["user"].pk,
                    "is_typing": False,
                },
            )
            return
        if content != {"type": "ping"}:
            return

        await self.send_json({"type": "pong"})

    async def message_event(self, event):
        message = await serialized_message_for_user(
            event["message_id"],
            self.scope["user"].pk,
            self.conversation_id,
        )
        if message is not None:
            await self.send_json({"type": event["event_type"], "message": message})

    async def typing_changed(self, event):
        if event["user_id"] == self.scope["user"].pk:
            return
        await self.send_json(
            {
                "type": "typing.changed",
                "user_id": event["user_id"],
                "is_typing": event["is_typing"],
            }
        )

    async def conversation_read(self, event):
        if event["user_id"] == self.scope["user"].pk:
            return
        await self.send_json(
            {
                "type": "conversation.read",
                "user_id": event["user_id"],
                "message_id": event["message_id"],
                "read_at": event["read_at"],
            }
        )
