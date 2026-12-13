from django.utils.cache import patch_vary_headers


class PrivateAPIMiddleware:
    """Do not cache identities, CSRF tokens, conversation data or errors."""
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        if request.path.startswith(("/api/accounts/", "/api/conversations/", "/api/e2ee/")):
            response["Cache-Control"] = "private, no-store"
            patch_vary_headers(response, ["Cookie"])
        return response
