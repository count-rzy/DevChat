import hashlib
import accounts.models
from django.db import migrations, models


def backfill_digest(apps, schema_editor):
    Invite = apps.get_model("accounts", "InviteCode")
    alias = schema_editor.connection.alias
    for invite in Invite.objects.using(alias).all().iterator(chunk_size=500):
        Invite.objects.using(alias).filter(pk=invite.pk).update(
            code_digest=hashlib.sha256(invite.code.encode("utf-8")).hexdigest()
        )


class Migration(migrations.Migration):
    dependencies = [("accounts", "0003_userprofile_avatar")]
    operations = [
        migrations.AddField("invitecode", "code_digest", models.CharField(max_length=64, unique=True, null=True, editable=False)),
        migrations.AddField("invitecode", "expires_at", models.DateTimeField(null=True, blank=True)),
        migrations.AddField("invitecode", "revoked_at", models.DateTimeField(null=True, blank=True, editable=False)),
        migrations.RunPython(backfill_digest, migrations.RunPython.noop),
        migrations.AlterField("invitecode", "expires_at", models.DateTimeField(null=True, blank=True, default=accounts.models.default_invite_expiry)),
    ]
