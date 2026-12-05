# Branch protection для dev — инструкция владельцу

Настройки не менялись. Область этой инструкции — **только dev**. Проверено по официальной [GitHub Docs: настройка правила](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule) и [описанию protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). Нужны права владельца/admin или edit repository rules; выдавать дополнительные права агенту не требуется.

1. После завершения нового полного CI на итоговом SHA PR #2 открыть repository **Settings → Branches → Add classic branch protection rule**. Если правило dev уже существует, проверить и отредактировать его, не создавать перекрывающиеся правила.
2. Branch name pattern: **dev**, без wildcard. Не редактировать main и его правила.
3. Включить **Require a pull request before merging** и **Require approvals**:1 независимый reviewer с write-доступом. Автор PR не может утвердить собственный PR; владелец должен обеспечить реального reviewer, не заявлять approval без него.
4. Включить **Dismiss stale pull request approvals when new commits are pushed** и **Require conversation resolution before merging**.
5. Включить **Require status checks to pass before merging** и **Require branches to be up to date before merging**. Добавить ровно следующие5 check names от приложения **GitHub Actions**, как они отображаются на новом SHA:
   - `backend`
   - `frontend`
   - `advisories`
   - `Hash install (ubuntu-latest)`
   - `Hash install (windows-latest)`
6. Включить **Do not allow bypassing the above settings**. **Allow force pushes** и **Allow deletions** оставить выключенными; bypass actors не добавлять. Не включать auto-merge, merge queue или дополнительные requirements без решения владельца.
7. Сохранить правило. Проверить, что PR #2 требует всех5 checks и review на актуальном SHA. При изменении dev строгая актуальность базы может потребовать обновления PR и повторного CI. Не выбирать старые/дублирующиеся job names из других workflows.

Acceptance настройки: dev protected, все5 checks required от GitHub Actions, latest-base testing и review включены, нет bypass/force push/deletion. Если check ещё не предлагается в поиске, сначала дождаться завершения нового run — не подставлять другой check и не отключать защиту.

Это инструкция, а не подтверждение enforcement. Даже успешно настроенная защита и зелёный CI не дают разрешения на merge: оно запрашивается отдельным решением пользователя. main, release и реальные migration/deployment остаются за рамками этого действия.
