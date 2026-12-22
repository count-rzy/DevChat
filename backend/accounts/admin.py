
from django.contrib import admin
from django.utils import timezone

from .models import InviteCode, UserProfile


@admin.register(InviteCode)
class InviteCodeAdmin(admin.ModelAdmin):
    list_display = ("id", "is_used", "expires_at", "revoked_at", "created_at")
    list_filter = ("is_used", "created_at")
    search_fields = ("code",)
    readonly_fields = ("created_at", "code_digest", "revoked_at")
    actions = ["revoke"]

    def get_readonly_fields(self, request, obj=None):
        fields = super().get_readonly_fields(request, obj)
        return (*fields, "code", "is_used") if obj else fields

    @admin.action(description="Revoke selected invitations / Отозвать приглашения")
    def revoke(self, request, queryset):
        queryset.filter(revoked_at__isnull=True).update(revoked_at=timezone.now())



@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "display_name", "preferred_language")
    search_fields = ("user__username", "display_name")
