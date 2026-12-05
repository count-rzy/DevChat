# Legacy plaintext migration plan

План, не выполненная миграция; пользовательские сообщения/DB не изменены.

Текущие Message.content/reply previews/reactions/read cursors и их backups — legacy plaintext. Новое шифрование не стирает прежние копии. Legacy timeline явно маркируется отдельно, новые encrypted streams не используют legacy serializers/content. Unique Conversation pair сохраняется; CryptoStream/epoch — будущий дочерний объект существующей пары.

1. Снять E2EE-01 library/license/browser blockers, утвердить history/recovery/verification. Без этого feature flag OFF.
2. E2EE-02–04: отдельные synthetic accounts/DB, additive migrations; проверить constraints/nullability/forward plan/backup restore/старые клиенты. Реальную пользовательскую DB не мигрировать без отдельного разрешения.
3. Только после review/согласованного backup отдельно разрешить schema rollout. Capability/version check; старый клиент получает upgrade-required для encrypted stream, не plaintext fallback.
4. Owner утверждает дату freeze legacy writes; safe default — read-only legacy, новые сообщения только в verified encrypted stream. Не менять доступ к старой истории без согласования. После cutover новые диалоги E2EE-only; peer без capability означает ожидание.
5. Реальные devices/loss/revoke/network drills и independent review до включения для группы. Старые backups остаются plaintext-риском до согласованного expiry; автоматический purge не задан.

Не выполнять автоматические server-side re-encryption, export/import, удаление старых сообщений/backups, смену user model или password-derived keys. Возможный будущий добровольный client re-encryption требует отдельного consent/authenticity review и не отменяет прежний доступ администратора.

Rollback останавливает encrypted sends, сохраняет ciphertext/history для совместимого клиента. Не возобновляет plaintext, не откатывает ratchet state/таблицы и не удаляет данные. Downgrade клиента не безопасный crypto rollback.

Owner decisions: legacy freeze/retention, продолжительность доступа, local history archive, безвозвратная потеря после clear site data, необходимость отдельного recovery design. [ADR](adr-001-protocol-selection.md).
