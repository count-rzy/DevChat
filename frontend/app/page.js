"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { GlassButton, GlassSearchField, GlassLens } from "./lib/glass-controls";
import { ThemeControls } from "./lib/theme-controls";
import styles from "./page.module.css";
import { checkBackendHealth, getApiBaseUrl } from "./lib/api";
import { useAuth } from "./lib/auth-context";
import {
  getPreferredLanguage,
  LANGUAGE_STORAGE_KEY,
  subscribeToLanguage,
  translations,
} from "./lib/translations";
import {
  createConversation,
  deleteMessage,
  editMessage,
  getConversationWebSocketUrl,
  getConversations,
  findUserByUsername,
  getMessages,
  markConversationRead,
  getMyProfile,
  sendMessage,
  toggleMessageReaction,
  removeMyAvatar,
  uploadMyAvatar,
  updateMyProfile,
} from "./lib/chat";
import { getMessageReadStatus } from "./lib/message-status.mjs";
import { mergeMessage } from "./lib/messages.mjs";
import { getCurrentUser } from "./lib/auth";
import { conversationIdFromSearch, conversationUrl, nearHistoryBottom, reconnectDelay } from "./lib/mobile-chat.mjs";
import { useChatViewport } from "./lib/use-chat-viewport";
import { motionDuration, useMessageMotion, useScrollAtmosphere, useRailIndicator, Skeleton, TypingDots, ConnectionNotice } from "./lib/motion";

const subscribeNetwork = (callback) => {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
};

const REACTION_EMOJIS = ["\u{1F44D}", "\u2764\uFE0F", "\u{1F602}", "\u{1F62E}", "\u{1F622}"];
const ACTION_ICONS = {
  reply: "M10 8L5 12l5 4M5 12h9a5 5 0 0 1 5 5",
  reaction: "M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5ZM8 10h.01M16 10h.01M8 14s1.5 2 4 2 4-2 4-2",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};

function UiIcon({ name }) {
  const paths = {
    chat: "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2ZM8 9h8M8 13h5",
    compose: "M13 5H6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-7M16 3l5 5M10 14l1-5 7-7 5 5-7 7Z",
    settings: "M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
    profile: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2",
  };
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={paths[name]} stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function formatTime(value, language) {
  if (!value) return "";
  return new Intl.DateTimeFormat(language === "ru" ? "ru-RU" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function initials(value) {
  return value?.trim()?.slice(0, 1)?.toLocaleUpperCase() || "?";
}

function Avatar({ name, url, className = "" }) {
  const [imageFailed, setImageFailed] = useState(false);
  const src = url ? new URL(url, getApiBaseUrl()).toString() : null;
  return (
    <span className={`${styles.avatar} ${className}`} aria-hidden="true">
      {src && !imageFailed
        ? <Image className={styles.avatarImage} src={src} alt="" fill sizes="64px" unoptimized onError={() => setImageFailed(true)} />
        : initials(name)}
    </span>
  );
}

function MessageActionIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={ACTION_ICONS[name]} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MessageReadStatus({ isRead, savedLabel, readLabel }) {
  const label = isRead ? readLabel : savedLabel;
  return (
    <span
      className={`${styles.messageReadStatus} ${isRead ? styles.messageReadStatusRead : ""}`}
      role="img"
      aria-label={label}
      title={label}
    >
      <svg viewBox="0 0 24 16" fill="none" aria-hidden="true">
        <path d="m2 8 4 4L16 2" />
        {isRead && <path d="m9 8 4 4L23 2" />}
      </svg>
    </span>
  );
}

function GlassDialog({ title, eyebrow, closeLabel, onClose, children }) {
  const dialogRef = useRef(null);
  const closingRef = useRef(false);
  async function requestClose() {
    if (closingRef.current) return;
    closingRef.current = true;
    const node = dialogRef.current;
    const duration = node ? motionDuration(node, "--motion-exit") : 0;
    if (duration) {
      node.parentElement.animate([{ opacity: 1 }, { opacity: 0 }], { duration, fill: "forwards" });
      try { await node.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(8px) scale(.98)" }], { duration, easing: "ease-in", fill: "forwards" }).finished; } catch { /* Unmounted during navigation. */ }
    }
    onClose();
  }
  useEffect(() => {
    const previousFocus = document.activeElement;
    const target = dialogRef.current?.querySelector("#username-discovery") || dialogRef.current?.querySelector("button");
    target?.focus();
    return () => previousFocus?.focus?.();
  }, []);
  function handleDialogKeyDown(event) {
    if (event.key === "Escape") {
      requestClose();
      return;
    }
    if (event.key !== "Tab") return;
    const controls = [...event.currentTarget.querySelectorAll("button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], summary, [tabindex]")]
      .filter(control => control.tabIndex >= 0 && control.getClientRects().length > 0);
    if (!controls.length) return;
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  return <div className={styles.modalBackdrop} onMouseDown={(event) => { if (event.target === event.currentTarget) requestClose(); }}>
    <section ref={dialogRef} className={styles.modal} role="dialog" aria-modal="true" aria-label={title} onClickCapture={event => { if (event.target.closest("[data-dialog-close]")) requestClose(); }} onKeyDown={handleDialogKeyDown}>
      <header className={styles.modalHeader}><div><p className={styles.modalEyebrow}>{eyebrow}</p><h2>{title}</h2></div><button className={styles.iconButton} onClick={requestClose} aria-label={closeLabel}>×</button></header>
      {children}
    </section>
  </div>;
}

export default function Home() {
  const router = useRouter();
  const viewportRef = useChatViewport();
  const appRef = useRef(null);
  const attachApp = useCallback(element => {
    appRef.current = element;
    const cleanup = viewportRef(element);
    return () => { appRef.current = null; cleanup?.(); };
  }, [viewportRef]);
  const networkOnline = useSyncExternalStore(subscribeNetwork, () => navigator.onLine, () => true);
  const { user, status, signOut, refreshUser, clearSession } = useAuth();
  const language = useSyncExternalStore(
    subscribeToLanguage,
    getPreferredLanguage,
    () => "en",
  );
  const t = translations[language];
  const [conversations, setConversations] = useState([]);
  const [discoveredUser, setDiscoveredUser] = useState(null);
  const [discoveryStatus, setDiscoveryStatus] = useState("idle");
  const [profile, setProfile] = useState(null);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [loadedConversationId, setLoadedConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [nextBefore, setNextBefore] = useState(null);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [contactSearch, setContactSearch] = useState("");
  const [loadingApp, setLoadingApp] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [sending, setSending] = useState(false);
  const [newConversationOpen, setNewConversationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileDraft, setProfileDraft] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [error, setError] = useState("");
  const [backendStatus, setBackendStatus] = useState("checking");
  const [realtimeStatus, setRealtimeStatus] = useState("connecting");
  const [replyTarget, setReplyTarget] = useState(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [touchActionsMessageId, setTouchActionsMessageId] = useState(null);
  const [reactionPickerMessageId, setReactionPickerMessageId] = useState(null);
  const [moreMenuMessageId, setMoreMenuMessageId] = useState(null);
  const longPressTimerRef = useRef(null);
  const longPressHandledRef = useRef(false);
  const socketRef = useRef(null);
  const composerRef = useRef(null);
  const typingStopTimerRef = useRef(null);
  const partnerTypingTimerRef = useRef(null);
  const discoveryRequestRef = useRef(0);
  const messagesRef = useRef(null);
  const listRef = useRef(null);
  const conversationCacheRef = useRef(new Map());
  const listScrollRef = useRef(0);
  const historyPositionRef = useRef({ conversationId: null, pinned: true });
  const prependPositionRef = useRef(null);
  const currentConversationRef = useRef(null);
  const navigationInitializedRef = useRef(false);
  const latestMessagesRef = useRef([]);
  const longPressOriginRef = useRef(null);
  const longPressCanceledRef = useRef(false);
  const touchPressActiveRef = useRef(false);
  const [historyAtBottom, setHistoryAtBottom] = useState(true);

  useEffect(() => { latestMessagesRef.current = messages; }, [messages]);

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  const selectConversation = useCallback((id, pushHistory = true) => {
    window.clearTimeout(longPressTimerRef.current);
    touchPressActiveRef.current = false;
    if (activeConversationId) {
      conversationCacheRef.current.set(activeConversationId, {
        draft, messages, nextBefore, replyTarget, editingMessageId,
        top: messagesRef.current?.scrollTop ?? 0,
        pinned: messagesRef.current ? nearHistoryBottom(messagesRef.current) : true,
      });
    }
    if (activeConversationId === null) listScrollRef.current = listRef.current?.scrollTop ?? 0;
    const cached = conversationCacheRef.current.get(id);
    currentConversationRef.current = id;
    setActiveConversationId(id);
    setDraft(cached?.draft || "");
    setMessages(cached?.messages || []);
    setNextBefore(cached?.nextBefore ?? null);
    setLoadedConversationId(cached ? id : null);
    historyPositionRef.current = { conversationId: null, pinned: cached?.pinned ?? true };
    prependPositionRef.current = null;
    setHistoryAtBottom(cached?.pinned ?? true);
    setReplyTarget(cached?.replyTarget ?? null);
    setEditingMessageId(cached?.editingMessageId ?? null);
    setTouchActionsMessageId(null);
    setReactionPickerMessageId(null);
    setMoreMenuMessageId(null);
    setPartnerTyping(false);
    setError("");
    if (pushHistory && conversationIdFromSearch(window.location.search) !== id) {
      window.history.pushState({ devchatChat: true }, "", conversationUrl(id));
    }
    if (id === null) requestAnimationFrame(() => {
      if (listRef.current) listRef.current.scrollTop = listScrollRef.current;
    });
  }, [activeConversationId, draft, messages, nextBefore, replyTarget, editingMessageId]);

  useEffect(() => {
    const onPopState = () => {
      const requested = conversationIdFromSearch(window.location.search);
      selectConversation(conversations.some((item) => item.id === requested) ? requested : null, false);
      setSettingsOpen(false);
      setProfileOpen(false);
      setNewConversationOpen(false);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [selectConversation, conversations]);

  function backToConversations() {
    if (window.history.state?.devchatChat) {
      selectConversation(null, false);
      window.history.back();
    }
    else {
      window.history.replaceState(null, "", conversationUrl(null));
      selectConversation(null, false);
    }
  }

  useLayoutEffect(() => {
    const composer = composerRef.current;
    if (composer) {
      composer.style.height = "auto";
      composer.style.height = `${Math.min(composer.scrollHeight, 144)}px`;
    }
    const element = messagesRef.current;
    if (!element || loadedConversationId !== activeConversationId) return;
    const position = historyPositionRef.current;
    if (position.conversationId !== activeConversationId) {
      const cached = conversationCacheRef.current.get(activeConversationId);
      element.scrollTop = cached && !cached.pinned ? cached.top : element.scrollHeight;
      position.conversationId = activeConversationId;
    } else if (prependPositionRef.current) {
      const previous = prependPositionRef.current;
      element.scrollTop = previous.top + element.scrollHeight - previous.height;
      prependPositionRef.current = null;
    } else if (position.pinned && !touchPressActiveRef.current) element.scrollTop = element.scrollHeight;
  }, [draft, messages, loadedConversationId, activeConversationId]);

  useMessageMotion(messagesRef, messages, loadedConversationId, activeConversationId);
  useScrollAtmosphere(appRef, `${status}:${loadingApp}:${activeConversationId}`, language);
  useRailIndicator(appRef, settingsOpen ? "settings" : profileOpen ? "profile" : newConversationOpen ? "compose" : "chat", !loadingApp && status === "authenticated");

  function handleHistoryScroll(event) {
    const pinned = nearHistoryBottom(event.currentTarget);
    historyPositionRef.current.pinned = pinned;
    setHistoryAtBottom(pinned);
    window.clearTimeout(longPressTimerRef.current);
    longPressCanceledRef.current = true;
  }

  function jumpToLatest() {
    const element = messagesRef.current;
    if (element) element.scrollTop = element.scrollHeight;
    historyPositionRef.current.pinned = true;
    setHistoryAtBottom(true);
    if (activeConversationId && messages.at(-1)) markReadThrough(activeConversationId, messages.at(-1).id);
  }

  const handleUnauthorized = useCallback((requestError) => {
    if (requestError.status !== 401) return false;
    clearSession();
    router.replace("/login");
    return true;
  }, [clearSession, router]);

  const markReadThrough = useCallback(async (conversationId, messageId) => {
    if (document.visibilityState !== "visible" || !historyPositionRef.current.pinned) return;
    try {
      const updated = await markConversationRead(conversationId, messageId);
      setConversations((previous) => previous.map((conversation) => (
        conversation.id === updated.id ? updated : conversation
      )));
    } catch (requestError) {
      if (requestError.status === 401) handleUnauthorized(requestError);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (status === "anonymous") {
      const requested = conversationIdFromSearch(window.location.search);
      router.replace(requested ? `/login?chat=${requested}` : "/login");
    }
  }, [status, router]);

  useEffect(() => {
    let active = true;
    if (status !== "authenticated") return () => { active = false; };

    Promise.all([getConversations(), getMyProfile()])
      .then(([nextConversations, nextProfile]) => {
        if (!active) return;
        setConversations(nextConversations);
        setProfile(nextProfile);
        if (!navigationInitializedRef.current) {
          navigationInitializedRef.current = true;
          const requested = conversationIdFromSearch(window.location.search);
          const initial = nextConversations.some((item) => item.id === requested)
            ? requested : window.matchMedia("(max-width: 767px)").matches ? null : nextConversations[0]?.id ?? null;
          currentConversationRef.current = initial;
          setActiveConversationId(initial);
        }

        const localLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (!localLanguage && nextProfile.preferred_language) {
          window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextProfile.preferred_language);
          window.dispatchEvent(new Event("devchat-language-change"));
        }
      })
      .catch((requestError) => {
        if (!active) return;
      if (!handleUnauthorized(requestError)) {
          setError(t.loadFailed);
        }
      })
      .finally(() => {
        if (active) setLoadingApp(false);
      });

    return () => { active = false; };
  }, [status, router, t.loadFailed, handleUnauthorized]);

  useEffect(() => {
    let active = true;
    if (!activeConversationId || status !== "authenticated") {
      return () => { active = false; };
    }

    getMessages(activeConversationId)
      .then((page) => {
        if (!active) return;
        const cached = conversationCacheRef.current.get(activeConversationId);
        setMessages((previous) => page.messages.reduce(mergeMessage, previous));
        setNextBefore(cached ? cached.nextBefore : page.next_before);
        setLoadedConversationId(activeConversationId);
        const newest = page.messages.at(-1);
        if (newest) markReadThrough(activeConversationId, newest.id);
      })
      .catch((requestError) => {
        if (!active) return;
        if (!handleUnauthorized(requestError)) setError(t.loadFailed);
        setMessages([]);
        setLoadedConversationId(activeConversationId);
      });
    return () => { active = false; };
  }, [activeConversationId, status, router, t.loadFailed, handleUnauthorized, markReadThrough]);

  useEffect(() => {
    if (
      status !== "authenticated"
      || !activeConversationId
      || loadedConversationId !== activeConversationId
    ) return undefined;

    let disposed = false;
    let socket;
    let reconnectTimer;
    let fallbackTimer;
    let heartbeatTimer;
    let retryAttempt = 0;
    let reconciling = false;
    let reconcileAgain = false;
    let resuming = false;
    let resumeAgain = false;
    const liveDuringSync = new Map();
    let lastPong = Date.now();
    const reconcileHistory = async () => {
      if (disposed || !navigator.onLine || document.visibilityState !== "visible") return;
      if (reconciling) { reconcileAgain = true; return; }
      reconciling = true;
      liveDuringSync.clear();
      try {
        const oldestKnownId = latestMessagesRef.current[0]?.id;
        let page = await getMessages(activeConversationId);
        const recovered = [...page.messages];
        // Recover gaps larger than one page, and refresh edits in loaded history.
        while (!disposed && page.next_before && oldestKnownId && page.messages[0]?.id > oldestKnownId) {
          page = await getMessages(activeConversationId, page.next_before);
          recovered.push(...page.messages);
        }
        if (disposed) return;
        const liveUpdates = [...liveDuringSync.values()];
        setMessages((previous) => liveUpdates.reduce(mergeMessage, recovered.reduce(mergeMessage, previous)));
        if (!oldestKnownId) setNextBefore(page.next_before);
        const newestMessage = recovered.reduce((latest, item) => !latest || item.id > latest.id ? item : latest, null);
        if (newestMessage) await markReadThrough(activeConversationId, newestMessage.id);
        try {
          const latestConversations = await getConversations();
          if (!disposed) setConversations(latestConversations);
        } catch (requestError) {
          if (!disposed && !handleUnauthorized(requestError)) setError(t.loadFailed);
        }
      } catch (requestError) {
        if (!disposed && !handleUnauthorized(requestError)) setError(t.loadFailed);
      } finally {
        reconciling = false;
        if (reconcileAgain) {
          reconcileAgain = false;
          await reconcileHistory();
        }
      }
    };

    const receiveMessage = (message) => {
      if (reconciling) liveDuringSync.set(message.id, message);
      setMessages((previous) => mergeMessage(previous, message));
      if (message.sender.id !== user?.id && !message.deleted_at) {
        markReadThrough(activeConversationId, message.id);
      }
      setConversations((previous) => {
        const updated = previous.map((conversation) => (
          conversation.id === activeConversationId
            ? {
              ...conversation,
              last_message: {
                id: message.id,
                content: message.content,
                sender_id: message.sender.id,
                created_at: message.created_at,
                is_deleted: Boolean(message.deleted_at),
              },
              unread_count: (
                message.sender.id !== user?.id
                && document.visibilityState !== "visible"
                && message.id > (conversation.last_message?.id || 0)
              )
                ? (conversation.unread_count || 0) + 1
                : conversation.unread_count,
            }
            : conversation
        ));
        return updated.sort((left, right) => (
          new Date(right.last_message?.created_at || right.created_at)
          - new Date(left.last_message?.created_at || left.created_at)
        ));
      });
    };

    const connect = () => {
      if (disposed || !navigator.onLine || document.visibilityState !== "visible"
        || (socket && socket.readyState < WebSocket.CLOSING)) return;
      let nextSocket;
      try {
        nextSocket = new WebSocket(getConversationWebSocketUrl(activeConversationId));
      } catch {
        setRealtimeStatus("reconnecting");
        reconnectTimer = window.setTimeout(connect, reconnectDelay(retryAttempt++));
        return;
      }
      socket = nextSocket;
      socketRef.current = nextSocket;

      nextSocket.onopen = () => {
        if (disposed || socket !== nextSocket) return;
        retryAttempt = 0;
        lastPong = Date.now();
        setRealtimeStatus("connected");
        reconcileHistory();
        heartbeatTimer = window.setInterval(() => {
          if (Date.now() - lastPong > 65000) {
            nextSocket.close();
            return;
          }
          if (nextSocket.readyState === WebSocket.OPEN) {
            nextSocket.send(JSON.stringify({ type: "ping" }));
          }
        }, 30000);
      };

      nextSocket.onmessage = (event) => {
        if (disposed || socket !== nextSocket) return;
        let payload;
        try {
          payload = JSON.parse(event.data);
        } catch {
          return;
        }
        if (payload.type === "pong") lastPong = Date.now();
        if ((payload.type === "message.created" || payload.type === "message.updated") && payload.message) {
          receiveMessage(payload.message);
        }
        if (payload.type === "typing.changed" && payload.user_id !== user?.id) {
          setPartnerTyping(payload.is_typing);
          window.clearTimeout(partnerTypingTimerRef.current);
          if (payload.is_typing) {
            partnerTypingTimerRef.current = window.setTimeout(() => setPartnerTyping(false), 3000);
          }
        }
        if (payload.type === "conversation.read") {
          setConversations((previous) => previous.map((conversation) => (
            conversation.id === activeConversationId
              ? { ...conversation, other_last_read_message_id: payload.message_id }
              : conversation
          )));
        }
      };

      nextSocket.onclose = (event) => {
        if (socket !== nextSocket) return;
        window.clearInterval(heartbeatTimer);
        if (disposed) return;
        if (event.code === 4401) {
          clearSession();
          router.replace("/login");
          return;
        }
        setRealtimeStatus("reconnecting");
        reconnectTimer = window.setTimeout(connect, reconnectDelay(retryAttempt++));
      };

      nextSocket.onerror = () => nextSocket.close();
    };

    connect();
    const suspend = () => {
      window.clearTimeout(reconnectTimer);
      window.clearInterval(heartbeatTimer);
      if (socket) {
        socket.onclose = null;
        socket.onerror = null;
        socket.close();
        if (socketRef.current === socket) socketRef.current = null;
        socket = null;
      }
    };
    const resume = async () => {
      if (disposed || !navigator.onLine || document.visibilityState !== "visible") return;
      if (resuming) { resumeAgain = true; return; }
      resuming = true;
      suspend();
      setRealtimeStatus("reconnecting");
      try {
        // Revalidate the session before replacing a potentially half-open socket.
        const sessionUser = await getCurrentUser();
        if (disposed) return;
        if (sessionUser.id !== user?.id) {
          clearSession();
          router.replace("/login");
          return;
        }
        await reconcileHistory();
        if (!disposed) connect();
      } catch (requestError) {
        if (!disposed && !handleUnauthorized(requestError)) {
          reconnectTimer = window.setTimeout(resume, reconnectDelay(retryAttempt++));
        }
      } finally {
        resuming = false;
        if (resumeAgain) { resumeAgain = false; resume(); }
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") resume();
      else suspend();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pageshow", resume);
    window.addEventListener("online", resume);
    window.addEventListener("offline", suspend);
    window.addEventListener("pagehide", suspend);
    fallbackTimer = window.setInterval(() => {
      if (socket?.readyState !== WebSocket.OPEN) reconcileHistory();
    }, 10000);

    return () => {
      disposed = true;
      window.clearTimeout(reconnectTimer);
      window.clearInterval(fallbackTimer);
      window.clearInterval(heartbeatTimer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pageshow", resume);
      window.removeEventListener("online", resume);
      window.removeEventListener("offline", suspend);
      window.removeEventListener("pagehide", suspend);
      if (socket && socket.readyState < WebSocket.CLOSING) {
        if (socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ type: "typing", is_typing: false }));
        }
        socket.close();
      }
      if (socketRef.current === socket) socketRef.current = null;
      window.clearTimeout(typingStopTimerRef.current);
      window.clearTimeout(partnerTypingTimerRef.current);
    };
  }, [
    activeConversationId,
    loadedConversationId,
    status,
    handleUnauthorized,
    clearSession,
    router,
    user?.id,
    markReadThrough,
    t.loadFailed,
  ]);

  useEffect(() => {
    let active = true;
    checkBackendHealth().then((result) => {
      if (active) setBackendStatus(result.status === "ok" && result.database === "connected" ? "ok" : "offline");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (status !== "authenticated" || activeConversationId) return;
    let disposed = false;
    const refreshList = async () => {
      if (!navigator.onLine || document.visibilityState !== "visible") return;
      try {
        const latest = await getConversations();
        if (!disposed) setConversations(latest);
      } catch (requestError) {
        if (!disposed) handleUnauthorized(requestError);
      }
    };
    const interval = window.setInterval(refreshList, 10000);
    document.addEventListener("visibilitychange", refreshList);
    window.addEventListener("online", refreshList);
    refreshList();
    return () => {
      disposed = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshList);
      window.removeEventListener("online", refreshList);
    };
  }, [status, activeConversationId, handleUnauthorized]);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === activeConversationId) || null,
    [conversations, activeConversationId],
  );
  const loadingMessages = Boolean(activeConversationId && loadedConversationId !== activeConversationId);
  const contact = activeConversation?.other_user;
  const [protectedIds, setProtectedIds] = useState(() => new Set());
  const blockEditor = useCallback(id => {
    setProtectedIds(previous => previous.has(id) ? previous : new Set(previous).add(id));
    if (currentConversationRef.current === id) {
      window.clearTimeout(typingStopTimerRef.current);
      setDraft("");
      setReplyTarget(null);
      setEditingMessageId(null);
      setReactionPickerMessageId(null);
    }
  }, []);
  const writable = activeConversation?.legacy_writable === true && !protectedIds.has(activeConversationId);
  useEffect(() => {
    if (status !== "authenticated") return;
    const channel = typeof BroadcastChannel === "function" ? new BroadcastChannel("devchat-mode") : null;
    if (channel) channel.onmessage = event => {
      if (Number.isSafeInteger(event.data)) blockEditor(event.data);
    };
    return () => channel?.close();
  }, [status, blockEditor]);
  const filteredConversations = conversations.filter((conversation) => {
    const name = conversation.other_user.display_name || conversation.other_user.username;
    return name.toLocaleLowerCase().includes(search.toLocaleLowerCase());
  });

  function changeContactSearch(value) {
    discoveryRequestRef.current += 1;
    setContactSearch(value);
    setDiscoveredUser(null);
    setDiscoveryStatus("idle");
  }

  function closeDiscovery() {
    changeContactSearch("");
    setNewConversationOpen(false);
  }

  async function submitContactSearch(event) {
    event.preventDefault();
    const username = contactSearch.trim();
    if (!username) {
      setDiscoveredUser(null);
      setDiscoveryStatus("idle");
      return;
    }
    const requestId = ++discoveryRequestRef.current;
    setDiscoveredUser(null);
    setDiscoveryStatus("loading");
    try {
      const found = await findUserByUsername(username);
      if (requestId !== discoveryRequestRef.current) return;
      setDiscoveredUser(found);
      setDiscoveryStatus(found ? "found" : "missing");
    } catch (requestError) {
      if (requestId !== discoveryRequestRef.current) return;
      if (!handleUnauthorized(requestError)) {
        setDiscoveryStatus(requestError.status === 429 ? "limited" : "error");
      }
    }
  }

  const changeLanguage = useCallback(async (nextLanguage) => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    window.dispatchEvent(new Event("devchat-language-change"));
    if (!profile) return;
    try {
      const updated = await updateMyProfile({ preferred_language: nextLanguage });
      setProfile(updated);
    } catch (requestError) {
      if (!handleUnauthorized(requestError)) setError(t.profileSaveFailed);
    }
  }, [profile, t.profileSaveFailed, handleUnauthorized]);

  async function startConversation(selectedUser) {
    setError("");
    try {
      const conversation = await createConversation(selectedUser.id);
      setConversations((previous) => [
        conversation,
        ...previous.filter((item) => item.id !== conversation.id),
      ]);
      selectConversation(conversation.id);
      closeDiscovery();
    } catch (requestError) {
      if (!handleUnauthorized(requestError)) setError(t.loadFailed);
    }
  }

  async function submitMessage(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!writable || !content || !activeConversation || sending || !networkOnline) return;
    if (content.length > 4000) {
      setError(t.messageTooLong);
      return;
    }

    setSending(true);
    setError("");
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: "typing", is_typing: false }));
    }
    window.clearTimeout(typingStopTimerRef.current);
    try {
      const sent = editingMessageId
        ? await editMessage(activeConversation.id, editingMessageId, content)
        : await sendMessage(activeConversation.id, content, replyTarget?.id);
      if (currentConversationRef.current === activeConversation.id) {
        setMessages((previous) => mergeMessage(previous, sent));
        historyPositionRef.current.pinned = true;
        setHistoryAtBottom(true);
      } else {
        const cached = conversationCacheRef.current.get(activeConversation.id);
        if (cached) conversationCacheRef.current.set(activeConversation.id, {
          ...cached, draft: "", messages: mergeMessage(cached.messages, sent),
        });
      }
      setConversations((previous) => {
        const updated = previous.map((conversation) => conversation.id === activeConversation.id
          ? { ...conversation, last_message: { id: sent.id, content: sent.content, sender_id: sent.sender.id, created_at: sent.created_at, is_deleted: Boolean(sent.deleted_at) } }
          : conversation);
        return updated.sort((left, right) => new Date(right.last_message?.created_at || right.created_at) - new Date(left.last_message?.created_at || left.created_at));
      });
      if (currentConversationRef.current === activeConversation.id) {
        setDraft("");
        setReplyTarget(null);
        setEditingMessageId(null);
      }
    } catch (requestError) {
      if (requestError.message === "encrypted_only" || requestError.fields?.error === "encrypted_only") {
        blockEditor(activeConversation.id);
        return;
      }
      if (!handleUnauthorized(requestError)) setError(editingMessageId ? t.messageOperationFailed : t.sendFailed);
    } finally {
      setSending(false);
    }
  }

  function changeDraft(event) {
    if (!writable) return;
    const value = event.target.value;
    setDraft(value);
    const socket = socketRef.current;
    if (socket?.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify({ type: "typing", is_typing: Boolean(value.trim()) }));
    window.clearTimeout(typingStopTimerRef.current);
    if (value.trim()) {
      typingStopTimerRef.current = window.setTimeout(() => {
        if (socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ type: "typing", is_typing: false }));
        }
      }, 1800);
    }
  }

  async function removeMessage(message) {
    setError("");
    try {
      const deleted = await deleteMessage(activeConversation.id, message.id);
      if (currentConversationRef.current !== activeConversation.id) return;
      setMessages((previous) => mergeMessage(previous, deleted));
      if (editingMessageId === message.id) {
        setEditingMessageId(null);
        setDraft("");
      }
    } catch (requestError) {
      if (!handleUnauthorized(requestError)) setError(t.messageOperationFailed);
    }
  }

  async function reactToMessage(message, emoji) {
    if (!writable) return;
    try {
      const updated = await toggleMessageReaction(activeConversation.id, message.id, emoji);
      if (currentConversationRef.current !== activeConversation.id) return;
      setMessages((previous) => mergeMessage(previous, updated));
    } catch (requestError) {
      if (!handleUnauthorized(requestError)) setError(t.messageOperationFailed);
    }
  }

  function closeMessageMenus() {
    setReactionPickerMessageId(null);
    setMoreMenuMessageId(null);
  }

  useEffect(() => {
    const openMessageId = reactionPickerMessageId ?? moreMenuMessageId;
    if (openMessageId === null) return undefined;
    const closeOnOutsidePointer = (event) => {
      const messageElement = event.target.closest("[data-message-id]");
      if (messageElement?.getAttribute("data-message-id") !== String(openMessageId)) {
        closeMessageMenus();
      }
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [reactionPickerMessageId, moreMenuMessageId]);

  useEffect(() => () => window.clearTimeout(longPressTimerRef.current), []);

  function handleMessagePointerDown(event, messageId) {
    if (event.pointerType !== "touch" || event.target.closest("button")) return;
    longPressOriginRef.current = { x: event.clientX, y: event.clientY };
    longPressCanceledRef.current = false;
    touchPressActiveRef.current = true;
    longPressHandledRef.current = false;
    window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      longPressHandledRef.current = true;
      setTouchActionsMessageId(messageId);
    }, 500);
  }

  function handleMessagePointerMove(event) {
    if (event.pointerType !== "touch") return;
    const origin = longPressOriginRef.current;
    if (origin && Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 10) {
      longPressCanceledRef.current = true;
      touchPressActiveRef.current = false;
      window.clearTimeout(longPressTimerRef.current);
    }
  }

  function handleMessagePointerUp(event, messageId) {
    if (event.pointerType === "touch") touchPressActiveRef.current = false;
    window.clearTimeout(longPressTimerRef.current);
    if (event.pointerType !== "touch" || event.target.closest("button") || longPressCanceledRef.current) return;
    if (longPressHandledRef.current) {
      longPressHandledRef.current = false;
      return;
    }
    setTouchActionsMessageId((current) => current === messageId ? null : messageId);
    closeMessageMenus();
  }

  async function loadOlderMessages() {
    if (!nextBefore || !activeConversation || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const page = await getMessages(activeConversation.id, nextBefore);
      if (currentConversationRef.current !== activeConversation.id) return;
      if (messagesRef.current) prependPositionRef.current = {
        top: messagesRef.current.scrollTop, height: messagesRef.current.scrollHeight,
      };
      setMessages((previous) => page.messages.reduce(mergeMessage, previous));
      setNextBefore(page.next_before);
    } catch (requestError) {
      if (!handleUnauthorized(requestError)) setError(t.loadFailed);
    } finally {
      setLoadingOlder(false);
    }
  }

  async function submitProfile(event) {
    event.preventDefault();
    setSavingProfile(true);
    setError("");
    try {
      const saved = await updateMyProfile(profileDraft);
      setProfile(saved);
      setConversations((previous) => previous.map((conversation) => ({
        ...conversation,
        other_user: conversation.other_user.id === user.id
          ? { ...conversation.other_user, display_name: saved.display_name || user.username }
          : conversation.other_user,
      })));
      if (saved.preferred_language !== language) {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, saved.preferred_language);
        window.dispatchEvent(new Event("devchat-language-change"));
      }
      setProfileOpen(false);
    } catch (requestError) {
      if (!handleUnauthorized(requestError)) setError(t.profileSaveFailed);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAvatarUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setAvatarBusy(true);
    setError("");
    try {
      const saved = await uploadMyAvatar(file);
      setProfile(saved);
      setProfileDraft((previous) => ({ ...previous, avatar_url: saved.avatar_url }));
    } catch (requestError) {
      if (!handleUnauthorized(requestError)) setError(t.avatarSaveFailed);
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handleAvatarRemove() {
    setAvatarBusy(true);
    setError("");
    try {
      const saved = await removeMyAvatar();
      setProfile(saved);
      setProfileDraft((previous) => ({ ...previous, avatar_url: null }));
    } catch (requestError) {
      if (!handleUnauthorized(requestError)) setError(t.avatarSaveFailed);
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handleSignOut() {
    setError("");
    try {
      await signOut();
      router.replace("/login");
    } catch (requestError) {
      if (requestError.status === 401) {
        clearSession();
        router.replace("/login");
      } else {
        setError(t.requestFailed);
      }
    }
  }

  if (status === "loading" || (status === "authenticated" && loadingApp)) {
    return <main className={styles.authLoading}><Skeleton label={t.loading} /></main>;
  }
  if (status === "anonymous") return null;
  if (status === "error") {
    return (
      <main className={styles.authLoading}>
        <p>{t.sessionCheckFailed}</p>
        <button onClick={() => refreshUser().catch(() => setError(t.serverUnavailable))}>{t.retry}</button>
        {error && <p role="alert">{error}</p>}
      </main>
    );
  }

  return (
    <main ref={attachApp} className={`${styles.app} ${activeConversationId ? styles.chatOpen : ""}`}>
      <div className={styles.glassBackdrop} data-glisse-backdrop="" aria-hidden="true" />
      <nav data-motion-rail className={styles.navigationRail} aria-label={t.navigation}>
        <Image src="/branding/devchat-avatar.png" alt="DevChat" width={40} height={40} />
        <button data-rail-item="chat" className={!settingsOpen && !profileOpen && !newConversationOpen ? styles.railActive : ""} aria-label={`${t.navigation}: ${t.messages}`} onClick={backToConversations}><UiIcon name="chat" /></button>
        <button data-rail-item="compose" aria-label={`${t.navigation}: ${t.newConversation}`} onClick={() => setNewConversationOpen(true)}><UiIcon name="compose" /></button>
        <div className={styles.railSpacer} />
        <button data-rail-item="settings" aria-label={`${t.navigation}: ${t.settings}`} onClick={() => setSettingsOpen(true)}><UiIcon name="settings" /></button>
        <button data-rail-item="profile" aria-label={`${t.navigation}: ${t.profile}`} onClick={() => { setProfileDraft(profile); setProfileOpen(true); }}><UiIcon name="profile" /></button>
      </nav>
      <aside className={styles.sidebar} aria-label={t.messages}>
        <header className={styles.sidebarHeader}>
          <div className={styles.brand}>
            <Image className={styles.brandIconImage} src="/branding/devchat-avatar.png" alt="" width={35} height={35} priority />
            <span>Dev<span className={styles.brandAccent}>Chat</span></span>
          </div>
          <div className={styles.headerActions}>
            <button className={styles.iconButton} aria-label={t.settings} title={t.settings} onClick={() => setSettingsOpen(true)}><UiIcon name="settings" /></button>
            <button className={`${styles.iconButton} ${styles.newConversationButton}`} aria-label={t.newConversation} title={t.newConversation} onClick={() => setNewConversationOpen(true)}><UiIcon name="compose" /></button>
          </div>
        </header>
        <ConnectionNotice connected={networkOnline} className={styles.connectionBanner} label={networkOnline ? t.realtimeConnected : t.offlineDraft} />

        <div className={styles.listHeading}><h1>{t.inboxTitle}</h1><p>{t.inboxDescription}</p></div>
        <div className={styles.searchBox}>
          <span aria-hidden="true">⌕</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.searchChats} aria-label={t.searchChatsLabel} />
        </div>

        <div className={styles.sectionLabel}>{t.messages}<span>{conversations.length}</span></div>
        <div ref={listRef} data-scroll-surface="list" className={styles.chatList}>
          {filteredConversations.map((conversation) => {
            const other = conversation.other_user;
            const name = other.display_name || other.username;
            const preview = conversation.last_message?.is_deleted
              ? t.deletedMessage
              : conversation.last_message?.content || t.noMessages;
            return (
                <button key={conversation.id} data-conversation-id={conversation.id} className={`${styles.chatItem} ${activeConversationId === conversation.id ? styles.activeChat : ""}`} onClick={() => selectConversation(conversation.id)} aria-pressed={activeConversationId === conversation.id}>
                <Avatar name={name} url={other.avatar_url} />
                <span className={styles.chatInfo}>
                  <span className={styles.chatTopLine}><span className={styles.chatName}>{name}</span><span className={styles.chatTime}>{formatTime(conversation.last_message?.created_at, language)}</span></span>
                  <span className={styles.chatBottomLine}><span className={styles.lastMessage}>{preview}</span>{conversation.unread_count > 0 && <span key={conversation.unread_count} className={styles.unreadBadge} aria-label={`${conversation.unread_count} ${t.unread}`}>{conversation.unread_count}</span>}</span>
                </span>
              </button>
            );
          })}
          {filteredConversations.length === 0 && <p className={styles.emptySearch}>{search ? t.noResults : t.noConversations}</p>}
        </div>

        <footer className={styles.profile}>
          <button className={`${styles.profileAvatar} ${styles.profileButton}`} onClick={() => { setProfileDraft(profile); setProfileOpen(true); }} aria-label={t.profile} title={t.profile}><Avatar name={profile?.display_name || user?.username} url={profile?.avatar_url} /></button>
          <button className={styles.profileInfoButton} onClick={() => { setProfileDraft(profile); setProfileOpen(true); }}>
            <span className={styles.profileInfo}><strong>{profile?.display_name || user?.username}</strong><span>@{user?.username}</span></span>
          </button>
          <div className={styles.profileActions}>
            <label className={styles.languagePicker}>
              <span className={styles.visuallyHidden}>{t.language}</span>
              <select value={language} onChange={(event) => changeLanguage(event.target.value)}><option value="en">EN</option><option value="ru">RU</option></select>
            </label>
            <button className={`${styles.iconButton} ${styles.logoutButton}`} aria-label={t.signOut} title={t.signOut} onClick={handleSignOut}>↪</button>
          </div>
        </footer>
      </aside>

      <section className={styles.conversation} aria-label={contact ? `${t.messages}: ${contact.display_name || contact.username}` : t.messages}>
        {contact ? (
          <>
            <header className={styles.conversationHeader}>
              <button type="button" className={`${styles.iconButton} ${styles.mobileBack}`} aria-label={t.backToConversations} onClick={backToConversations}>‹</button>
              <Avatar name={contact.display_name || contact.username} url={contact.avatar_url} />
              <div className={styles.contactInfo}><strong>{contact.display_name || contact.username}</strong><span>{partnerTyping ? <>{t.typing}<TypingDots /></> : `@${contact.username}`}</span></div>
              <button type="button" className={`${styles.iconButton} ${styles.mobileSettings}`} aria-label={t.settings} onClick={() => setSettingsOpen(true)}><UiIcon name="settings" /></button>
            </header>
            <ConnectionNotice connected={networkOnline && realtimeStatus === "connected"} className={styles.connectionBanner} label={!networkOnline ? t.offlineDraft : realtimeStatus === "connected" ? t.realtimeConnected : realtimeStatus === "connecting" ? t.realtimeConnecting : t.realtimeReconnecting} />
            <div className={styles.scrollDate} data-scroll-date data-visible="false" aria-hidden="true" />
            <div ref={messagesRef} data-scroll-surface="history" onScroll={handleHistoryScroll} className={styles.messages} role="log" aria-label={t.messageHistory} aria-live="polite" aria-busy={loadingMessages}>
              {nextBefore && <button className={styles.loadOlder} disabled={loadingOlder} onClick={loadOlderMessages}>{loadingOlder ? t.loading : t.loadOlder}</button>}
              {loadingMessages ? <Skeleton label={t.loading} /> : messages.length === 0 ? <p className={styles.emptyConversation}>{t.noMessages}</p> : messages.map((message) => {
                const mine = message.sender.id === user.id;
                const readStatus = mine
                  ? getMessageReadStatus(message, activeConversation?.other_last_read_message_id)
                  : null;
                return (
                  <div key={message.id} className={`${styles.messageRow} ${mine ? styles.myMessageRow : ""}`}>
                    <div
                      className={`${styles.messageBubble} ${mine ? styles.myMessage : ""} ${touchActionsMessageId === message.id ? styles.messageActionsVisible : ""}`}
                      data-message-id={message.id}
                      onPointerDown={(event) => handleMessagePointerDown(event, message.id)}
                      onPointerMove={handleMessagePointerMove}
                      onPointerUp={(event) => handleMessagePointerUp(event, message.id)}
                      onPointerCancel={() => { touchPressActiveRef.current = false; window.clearTimeout(longPressTimerRef.current); }}
                      onContextMenu={(event) => {
                        event.preventDefault();
                        setTouchActionsMessageId(message.id);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          const trigger = event.currentTarget.querySelector(
                            moreMenuMessageId === message.id
                              ? "[data-more-trigger]"
                              : "[data-reaction-trigger]",
                          );
                          setTouchActionsMessageId(null);
                          closeMessageMenus();
                          trigger?.focus();
                        }
                      }}
                      onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget)) closeMessageMenus();
                      }}
                    >
                      {message.reply_to && (
                        <div className={styles.replyPreview}>
                          <strong>{message.reply_to.sender_name}</strong>
                          <span>{message.reply_to.deleted ? t.deletedMessage : message.reply_to.content}</span>
                        </div>
                      )}
                      <p className={message.deleted_at ? styles.deletedMessage : ""}>
                        {message.deleted_at ? t.deletedMessage : message.content}
                      </p>
                      {message.edited_at && !message.deleted_at && <span className={styles.editedLabel}>{t.edited}</span>}
                      <span className={styles.messageTime}>
                        {!message.deleted_at && <button type="button" className={styles.touchActionsTrigger} aria-label={t.messageActions} aria-expanded={touchActionsMessageId === message.id} onClick={() => setTouchActionsMessageId((current) => current === message.id ? null : message.id)}>···</button>}
                        <time dateTime={message.created_at}>{formatTime(message.created_at, language)}</time>
                        {readStatus && (
                          <MessageReadStatus
                            isRead={readStatus === "read"}
                            savedLabel={t.savedOnServer}
                            readLabel={t.read}
                          />
                        )}
                      </span>
                      {message.reactions?.length > 0 && (
                        <div className={styles.reactionList} role="group" aria-label={t.messageReactions}>
                          {message.reactions.map((reaction) => (
                            <button
                              key={reaction.emoji}
                              type="button"
                              disabled={!writable}
                              aria-pressed={reaction.reacted}
                              aria-label={t.toggleReaction.replace("{emoji}", reaction.emoji).replace("{count}", reaction.count)}
                              onClick={() => reactToMessage(message, reaction.emoji)}
                            >
                              <span aria-hidden="true">{reaction.emoji}</span><span key={reaction.count} className={styles.reactionCount}>{reaction.count}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {!message.deleted_at && (
                        <>
                          <div className={styles.messageActionsToolbar} role="group" aria-label={t.messageActions}>
                            <button type="button" disabled={!writable} aria-label={t.reply} title={t.reply} onClick={() => { setReplyTarget(message); setEditingMessageId(null); setDraft(""); setTouchActionsMessageId(null); composerRef.current?.focus(); }}>
                              <MessageActionIcon name="reply" />
                            </button>
                            <button
                              type="button"
                              disabled={!writable}
                              aria-label={t.addReaction}
                              title={t.addReaction}
                              data-reaction-trigger="true"
                              aria-haspopup="true"
                              aria-expanded={reactionPickerMessageId === message.id}
                              aria-controls={`reaction-picker-${message.id}`}
                              onClick={() => { setMoreMenuMessageId(null); setReactionPickerMessageId((current) => current === message.id ? null : message.id); }}
                            >
                              <MessageActionIcon name="reaction" />
                            </button>
                            {mine && (
                              <button type="button" disabled={!writable} aria-label={t.edit} title={t.edit} onClick={() => { setEditingMessageId(message.id); setReplyTarget(null); setDraft(message.content); setTouchActionsMessageId(null); composerRef.current?.focus(); }}>
                                <MessageActionIcon name="edit" />
                              </button>
                            )}
                            {mine && (
                              <button
                                type="button"
                                data-more-trigger="true"
                                aria-haspopup="true"
                                aria-label={t.moreMessageActions}
                                title={t.moreMessageActions}
                                aria-expanded={moreMenuMessageId === message.id}
                                aria-controls={`message-menu-${message.id}`}
                                onClick={() => { setReactionPickerMessageId(null); setMoreMenuMessageId((current) => current === message.id ? null : message.id); }}
                              >
                                <MessageActionIcon name="more" />
                              </button>
                            )}
                          </div>
                          {reactionPickerMessageId === message.id && (
                            <div id={`reaction-picker-${message.id}`} className={styles.messagePopover} role="group" aria-label={t.chooseReaction}>
                              {REACTION_EMOJIS.map((emoji) => (
                                <button key={emoji} type="button" aria-label={t.reactWith.replace("{emoji}", emoji)} onClick={() => { reactToMessage(message, emoji); setReactionPickerMessageId(null); setTouchActionsMessageId(null); }}>
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          )}
                          {mine && moreMenuMessageId === message.id && (
                            <div id={`message-menu-${message.id}`} className={`${styles.messagePopover} ${styles.moreMessageMenu}`} role="group" aria-label={t.moreMessageActions}>
                              <button type="button" className={styles.deleteMessageAction} onClick={() => { removeMessage(message); setMoreMenuMessageId(null); setTouchActionsMessageId(null); }}>
                                {t.delete}
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <button type="button" className={styles.latestButton} data-visible={!historyAtBottom} disabled={historyAtBottom} aria-hidden={historyAtBottom} tabIndex={historyAtBottom ? -1 : 0} onClick={jumpToLatest}>{t.latestMessages} ↓</button>
            {writable && (replyTarget || editingMessageId) && (
              <div className={styles.composerContext}>
                <span>
                  <strong>{editingMessageId ? t.editingMessage : t.replyingTo}</strong>
                  {editingMessageId ? draft : replyTarget?.deleted_at ? t.deletedMessage : replyTarget?.content}
                </span>
                <button type="button" aria-label={t.cancel} onClick={() => { setReplyTarget(null); setEditingMessageId(null); setDraft(""); }}>{t.cancel}</button>
              </div>
            )}
            {!writable ? <div className={styles.composer} role="status" data-legacy-readonly="true">
              {t.legacyReadOnly}
            </div> : <form className={styles.composer} onSubmit={submitMessage}>
              <textarea ref={composerRef} rows={1} value={draft} onChange={changeDraft} onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && !window.matchMedia("(pointer: coarse)").matches) {
                  event.preventDefault();
                  event.currentTarget.form.requestSubmit();
                }
              }} maxLength={4000} placeholder={t.messageText} aria-label={t.messageText} disabled={sending} />
              <button type="submit" className={styles.sendButton} aria-label={t.sendMessage} disabled={sending || !draft.trim() || !networkOnline}>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12L20 4L14 20L11 13L4 12Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="M11 13L20 4" stroke="currentColor" strokeWidth="1.7" /></svg>
              </button>
            </form>}
          </>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyArt} aria-hidden="true"><GlassLens className={styles.emptyLens} /><UiIcon name="chat" /><span className={styles.floatingSpark}>✦</span></div>
            <p className={styles.modalEyebrow}>DEVCHAT / {t.privateInviteOnly}</p>
            <h1>{t.emptyHeadline}</h1>
            <p className={styles.emptyCopy}>{t.emptyDescription}</p>
            <button className={styles.emptyAction} onClick={() => setNewConversationOpen(true)}><UiIcon name="compose" />{t.startConversation}</button>
          </div>
        )}
        <div className={styles.encryptionNote}>
          <span>◆</span> DevChat · {t.persistentMessages}
          <span title={t.proprietaryNotice}> · {t.copyrightNotice}</span>
          {error && <span className={styles.inlineError} role="alert"> · {error}</span>}
        </div>
      </section>

      {settingsOpen && (
        <GlassDialog title={t.settings} eyebrow="DevChat" closeLabel={t.cancel} onClose={() => setSettingsOpen(false)}>
          <GlassLens className={styles.settingsLens} />
          <p className={styles.settingsIntro}>{t.settingsDescription}</p>
          <section className={styles.settingsSection}><h3>{t.appearance}</h3><ThemeControls /></section>
          <section className={styles.settingsSection}><h3>{t.sessionTitle}</h3><p>{t.sessionDescription}</p></section>
          <details className={styles.diagnostics}><summary>{t.diagnostics}</summary>
            <p>{backendStatus === "ok" ? t.djangoPostgresConnected : t.serverUnavailable}</p>
            <p>{t[`realtime${realtimeStatus[0].toUpperCase()}${realtimeStatus.slice(1)}`]}</p>
          </details>
          <p className={styles.legalNotice} title={t.proprietaryNotice}>DevChat · {t.copyrightNotice}</p>
        </GlassDialog>
      )}

      {newConversationOpen && (
        <GlassDialog title={t.newConversation} eyebrow={t.findPeople} closeLabel={t.cancel} onClose={closeDiscovery}>
            <form className={styles.discoveryForm} onSubmit={submitContactSearch} role="search">
              <label htmlFor="username-discovery">{t.exactUsernameLabel}</label>
              <div className={styles.discoveryControls}>
                <GlassSearchField id="username-discovery" className={styles.modalSearch} value={contactSearch} onValueChange={changeContactSearch} placeholder={t.exactUsernamePlaceholder} autoComplete="off" maxLength={150} />
                <GlassButton type="submit" variant="filled" className={styles.saveButton} loading={discoveryStatus === "loading"} disabled={!contactSearch.trim()}>{t.searchUsername}</GlassButton>
              </div>
            </form>
            <div className={styles.userChoices} aria-live="polite">
              {discoveryStatus === "idle" && <p className={styles.emptySearch}>{t.searchUsernameHint}</p>}
              {discoveryStatus === "loading" && <p className={styles.emptySearch}>{t.searchingUsername}</p>}
              {discoveryStatus === "missing" && <p className={styles.emptySearch}>{t.usernameNotFound}</p>}
              {discoveryStatus === "error" && <p className={styles.emptySearch} role="alert">{t.usernameSearchError}</p>}
              {discoveryStatus === "limited" && <p className={styles.emptySearch} role="alert">{t.usernameSearchLimited}</p>}
              {discoveryStatus === "found" && discoveredUser && <button className={styles.userChoice} aria-label={`${t.startConversation}: ${discoveredUser.username}`} onClick={() => startConversation(discoveredUser)}><Avatar name={discoveredUser.display_name || discoveredUser.username} /><span><strong>{discoveredUser.display_name || discoveredUser.username}</strong><small>@{discoveredUser.username}</small></span><span className={styles.choiceArrow}>›</span></button>}
            </div>
        </GlassDialog>
      )}

      {profileOpen && profileDraft && (
        <GlassDialog title={t.profile} eyebrow={`@${user?.username}`} closeLabel={t.cancel} onClose={() => setProfileOpen(false)}>
            <form className={styles.profileForm} onSubmit={submitProfile}>
              <div className={styles.avatarControls}>
                <Avatar name={profileDraft.display_name || user?.username} url={profileDraft.avatar_url} className={styles.profilePreview} />
                <label className={styles.avatarUploadButton}>
                  {avatarBusy ? t.saving : t.changeAvatar}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} disabled={avatarBusy} />
                </label>
                {profileDraft.avatar_url && <button type="button" className={styles.removeAvatarButton} onClick={handleAvatarRemove} disabled={avatarBusy}>{t.removeAvatar}</button>}
              </div>
              <label>{t.displayName}<input maxLength={80} value={profileDraft.display_name || ""} onChange={(event) => setProfileDraft({ ...profileDraft, display_name: event.target.value })} /></label>
              <label>{t.description}<textarea maxLength={500} rows={4} value={profileDraft.description || ""} onChange={(event) => setProfileDraft({ ...profileDraft, description: event.target.value })} /></label>
              <label>{t.language}<select value={profileDraft.preferred_language || "en"} onChange={(event) => setProfileDraft({ ...profileDraft, preferred_language: event.target.value })}><option value="en">English</option><option value="ru">Русский</option></select></label>
              <ThemeControls />
              <div className={styles.modalActions}><button type="button" className={styles.cancelButton} data-dialog-close>{t.cancel}</button><button className={styles.saveButton} disabled={savingProfile}>{savingProfile ? t.saving : t.save}</button></div>
            </form>
        </GlassDialog>
      )}
    </main>
  );
}
