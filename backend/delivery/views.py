from django.core.exceptions import RequestDataTooBig
from django.db import DatabaseError, IntegrityError, transaction
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.debug import sensitive_variables
from django.views.decorators.http import require_POST

from accounts.throttling import rate_limit
from .guards import Denied, authority, require
from .protocol import integer, parse
from .service import account_operation, conversation_operation


@rate_limit(scope="delivery-reauth", limit=10, window=60, identity=lambda request: request.user.pk)
def reauthenticate(request):
    # Enroll/revoke share a per-account budget across sessions.
    return None


@csrf_protect
@require_POST
@sensitive_variables()
def dispatch(request, action, conversation_id=None):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "authentication_required"}, status=401)
    generation = None
    try:
        with transaction.atomic():
            generation = authority().generation
            if action in ("enroll", "revoke") and reauthenticate(request) is not None:
                raise Denied("rate_limited", 429)
            if conversation_id is not None:
                integer(conversation_id, 1)
            data = parse(request, action, conversation_id is not None)
            if action != "context":
                require(data["authority"] == generation, "authority_changed", 409)
            token = request.headers.get("X-DevChat-Device", "")
            if conversation_id is None:
                result = account_operation(request.user.pk, token, action, data, generation)
            else:
                result = conversation_operation(request.user.pk, token, conversation_id, action, data, generation)
        return JsonResponse({"authority": generation, **result})
    except Denied as exc:
        status, error = exc.status, exc.error
    except (ValueError, RecursionError, RequestDataTooBig):
        status, error = 400, "invalid_request"
    except IntegrityError:
        status, error = 409, "constraint_conflict"
    except DatabaseError:
        status, error = 503, "outcome_unknown"
    return JsonResponse({"authority": generation, "error": error}, status=status)
