
from django.contrib import admin
from django.urls import include, path


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("core.urls")),
    path("api/e2ee/v1/", include("delivery.urls")),
    path("api/accounts/", include("accounts.urls")),
    path("api/conversations/", include("messaging.urls")),
]
