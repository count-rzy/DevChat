# DevChat — Agent Instructions

## Project

DevChat is a private, invite-only messaging application and GitHub portfolio project.

### Stack
- Frontend: Next.js, React, JavaScript, CSS Modules.
- Backend: Python, Django, Django REST Framework.
- Database: PostgreSQL 18.
- Planned realtime: Django Channels and WebSockets.
- Redis may be added only when genuinely needed.

The interface must support English and Russian.

Use JavaScript, not TypeScript. Do not introduce Tailwind CSS.

## 1. Before Making Changes

1. Read the root README.md and TASK.md, if present.
2. Inspect the current Git branch and working tree.
3. Read applicable AGENTS.md files, including nested instructions.
4. Inspect the relevant existing source files, dependencies, and tests.
5. For frontend changes, consult the documentation shipped with the installed Next.js version when relevant.
6. Verify the current implementation instead of assuming the documentation is accurate.

Preserve all existing user changes.

## 2. Development Rules

- Work only on the requested task.
- Prefer small, incremental, reviewable changes.
- Preserve the existing architecture unless a change is justified.
- Do not rewrite entire files when targeted changes are sufficient.
- Do not add unnecessary dependencies.
- Do not implement unrelated roadmap features.
- Do not introduce TypeScript or Tailwind CSS.
- Do not delete existing files or data without a clear reason and appropriate approval.
- Do not claim that planned functionality is already implemented.

## 3. Security

- The backend is the source of truth for authentication and authorization.
- Never rely on frontend checks alone for access control.
- Use Django's supported password hashing and authentication mechanisms.
- Validate user input on the backend.
- Keep secrets out of source code, documentation, frontend bundles, and Git.
- Do not weaken CORS, CSRF, authentication, or permission checks to simplify development.
- Validate uploaded files by actual content type and size.
- Prevent unauthorized access to profiles, avatars, conversations, and messages.
- Handle obsolete uploaded files safely.
- Do not claim end-to-end encryption unless a properly designed and verified implementation exists.
- Do not claim production readiness without appropriate verification.

## 4. Internationalization

DevChat must support English (`en`) and Russian (`ru`).

- Use one consistent localization strategy.
- Keep interface text in translation resources or the selected localization mechanism.
- Avoid hardcoded user-facing strings in components.
- Detect the browser's preferred supported language on first visit when practical.
- Use English as the fallback for unsupported languages.
- Provide a manual language selector.
- Persist the selected language.
- When user profiles are implemented, associate the preference with the authenticated user's profile.
- Define how account preferences synchronize with local preferences.
- Format locale-sensitive dates and times appropriately.
- Never automatically translate user-generated messages.
- Avoid adding a localization dependency without a clear technical reason.
- Test both languages and fallback behavior.

## 5. Profiles and Avatars

When implementing profiles:

- Review the existing Django user model and migrations first.
- Do not introduce a custom user model after migrations have been applied without an explicit migration plan.
- Store avatar files in media storage, not in Git.
- Store file references and required metadata in the database, not raw image binaries.
- Use local media storage during development unless there is a concrete reason not to.
- Generate safe file names.
- Enforce file type and size restrictions on the backend.
- Allow only the authenticated owner to edit their profile and avatar.
- Support a default avatar.
- Handle file replacement and deletion safely.
- Add tests for invalid uploads and unauthorized access.

## 6. Database and Migrations

- Inspect existing models and migrations before changing the schema.
- Create migrations for model changes.
- Do not edit already-applied migrations casually.
- Never drop, recreate, or truncate databases without explicit approval.
- Do not modify unrelated databases or projects.
- Preserve existing data.
- Run relevant migration and database checks when possible.

## 7. Git Rules — Critical

Codex must NOT perform Git operations that create, publish, or rewrite repository history.

Forbidden commands and actions include:

- git add
- git commit
- git push
- git merge
- git rebase
- git reset --hard
- Force-pushes
- Deleting branches or tags
- Rewriting shared history
- Publishing releases or creating remote pull requests

Do not stage files unless the developer explicitly requests staging.

Codex may inspect Git state using non-destructive commands such as:

- git status
- git diff
- git log
- git branch

The developer is responsible for reviewing, staging, committing, pushing, merging, and publishing changes.

### Branch policy

- `main` is the stable branch.
- `dev` is the integration branch.
- Feature work should normally use a task-specific branch created from the latest `dev`.
- Never merge development work into `main` without explicit approval.
- `AGENTS.md` may remain on `dev`.
- Do not delete or untrack `AGENTS.md` merely to prepare a future merge.
- `AGENTS.md` must not be included in merges into `main`.
- If a proposed merge would include `AGENTS.md` in `main`, warn the developer and explain how to exclude it safely.
- Never perform the merge yourself.

## 8. Documentation and Task Tracking

After completing a task:

1. Update README.md when architecture, setup, API, security, features, or project status changes.
2. Update TASK.md when task progress or acceptance criteria change.
3. Update relevant files in docs/ when necessary.
4. Mark checklist items complete only after implementation and required verification succeed.
5. Leave incomplete or unverified tasks unchecked.
6. Never claim tests passed unless they were actually run and passed.
7. Report checks that could not be run and explain why.
8. Keep English and Russian descriptions consistent.
9. Never describe planned functionality as implemented.
10. Inspect existing documentation before replacing it to preserve useful information.

## 9. Verification

Run checks appropriate to the task.

Backend:
- python backend/manage.py check
- Relevant Django tests
- Migration checks when applicable

Frontend:
- Available lint commands from frontend/package.json
- Relevant tests, if configured
- Production build when appropriate and practical

Review changes for accidental modifications, secrets, generated files, and whitespace issues.

Do not disable checks to obtain a successful result.

## 10. Completion Report

At the end of each task, report:

1. What changed.
2. Which files changed.
3. Which checks were run and their actual results.
4. What remains incomplete.
5. Whether documentation was updated.
6. Any dependencies added and why.
7. Any decisions requiring developer approval.

Never create commits, stage changes, push, merge, or claim these actions were performed.

## 11. Ambiguous or Risky Decisions

If a requirement is ambiguous, destructive, security-sensitive, or conflicts with the existing architecture:

- Stop before taking the risky action.
- Explain the issue.
- Recommend a safe default.
- Ask for approval if the decision materially affects architecture, data, or security.

Prefer simple, maintainable solutions over unnecessary abstractions.

## LIC-01 / LIC-02 ownership, licensing and third-party notices

- DevChat's original covered materials are licensed under AGPL-3.0-only, Copyright (c) 2026 count-rzy. LIC-02 supersedes the former proprietary restrictions for the covered materials in the adopted revision.
- Read LICENSE, COPYRIGHT.md, TRADEMARK.md, CORRESPONDING_SOURCE.md and THIRD_PARTY_NOTICES.md before changes involving licensing, distribution or deployment.
- Permit use, modification, forks, redistribution, commercial use and self-hosting in accordance with AGPLv3. Do not add incompatible restrictions. Trademark rights are separate; do not claim registration, prohibit lawful code modifications or imply endorsement.
- Preserve third-party copyright/license/NOTICE files and applicable terms, including GPL terms for any future Wire CoreCrypto integration. Do not relicense upstream code as original DevChat material.
- Keep frontend private:true (prevents accidental npm publication) and license:AGPL-3.0-only, with matching lock root metadata. Do not change runtime versions while updating legal notices.
- Maintain docs/security/lic-01-license-review.md, docs/legal/lic-02/README.md, exact-version component evidence and third_party/licenses. Analyse copyleft by actual linking/distribution; unresolved rights/provenance remain blockers.
- Before deployment or distribution, verify the complete Corresponding Source and notices for the exact build, including required third-party source and build inputs. Provide the prominent EN/RU source link required by CORRESPONDING_SOURCE.md. Do not include real user data, secrets or private lab fixtures.
- Do not assume Git authorship proves rights ownership or that later licensing changes revoke valid earlier grants. Record and escalate unknown asset/contribution provenance.
- The license transition does not authorize Wire integration, publication of laboratory evidence, or production deployment. Observe the outstanding E2EE security, licensing, review and release gates.
