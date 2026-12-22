<div align="center">

<img src="https://raw.githubusercontent.com/count-rzy/DevChat/d4becebd868ab0fc323baa2df292412947e3f190/frontend/public/branding/devchat-avatar.png" alt="DevChat" width="100" />

# DevChat

**A private space for real conversations.**  
*Свои люди. Своё пространство.*

![Status](https://img.shields.io/badge/Status-Alpha%20Source-7489c5?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Mobile%20First%20Web-526c9d?style=flat-square)
![License](https://img.shields.io/badge/License-AGPL--3.0--only-35405a?style=flat-square)
[![Security CI](https://github.com/count-rzy/DevChat/actions/workflows/security.yml/badge.svg?branch=dev)](https://github.com/count-rzy/DevChat/actions/workflows/security.yml)

**[🚀 LOCAL SETUP / ЗАПУСК](QUICKSTART.md)** · [Alpha source](https://github.com/count-rzy/DevChat/tree/main) · [Roadmap](https://github.com/count-rzy/DevChat/blob/dev/TASK.md) · [Security](https://github.com/count-rzy/DevChat/blob/dev/SECURITY.md) · [License](LICENSE)

</div>

---

## 🚀 Run locally / Быстрый запуск

**Want to try DevChat on your own computer? / Хочешь запустить DevChat локально?**

### **[→ OPEN THE STEP-BY-STEP SETUP GUIDE / ПОЛНАЯ ИНСТРУКЦИЯ](QUICKSTART.md)**

**Windows 11 · Python 3.14 · Node.js 24.14.1 · PostgreSQL 18.** First-time setup requires dependency installation, an **isolated local** PostgreSQL database, private `backend/.env`, and explicit migrations. The launcher does **not** perform these steps automatically.

**После первоначальной настройки** запуск из корня репозитория:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-DevChat.ps1
```

**Open:** http://localhost:3000 · **Stop:** `scripts/Stop-DevChat.ps1`

> ⚠️ Alpha **local development only** — no production approval or audited E2EE. An unresolved Pillow security advisory is documented in [Release status](RELEASE_STATUS.md). Do not deploy to real users.

---

## Overview / О проекте

**DevChat** is an invite-only, one-to-one real-time web messenger for a small trusted group. It brings together a distinctive Liquid Glass interface, a mobile-first experience and carefully engineered privacy and security.

**DevChat** — закрытый веб-мессенджер для небольшой группы приглашённых пользователей. Личные диалоги, адаптивный интерфейс Liquid Glass и поэтапное усиление безопасности — основные направления проекта.

> **Alpha source snapshot · 2026-12-22**  
> `main` includes an inspectable frontend/backend application source snapshot, build scripts, tests, third-party notices and documentation. It is **not** a production deployment or a certified secure release. Attachments, E2EE, real-device acceptance, and production infrastructure remain incomplete. Work continues in [`dev`](https://github.com/count-rzy/DevChat/tree/dev).  
> **Security note:** One unresolved Pillow ImageMath advisory is tracked; [the alpha source gate](RELEASE_STATUS.md) remains open. No real-user deployment is approved.
> В `main` впервые опубликован исходный код альфа-версии приложения. Это **не** готовый публичный сервис и не подтверждение production-безопасности. Разработка продолжается в `dev`, E2EE и production-проверки ещё не завершены.

## Experience / Возможности

| Area | Current development implementation |
| :--- | :--- |
| Accounts | Invite-only registration, persistent Django sessions, editable profiles and avatars |
| Discovery | Exact-username search without a public user directory |
| Messaging | Private 1:1 conversations, text history, replies, edits, soft deletion and reactions |
| Realtime | Authenticated WebSockets, typing, read indicators, reconnect and history recovery |
| Mobile | Full-screen conversation list and chat, Back/Forward navigation, keyboard-aware composer, touch actions |
| Appearance | Midnight Glass, Crystal Glass, System; Full, Balanced and Reduced effects; EN/RU |
| Development | PowerShell launcher, dependency locks, automated checks and verified database backup/restore |

### Liquid Glass

**Midnight Glass** — deep, dark surfaces and soft highlights.  
**Crystal Glass** — a light, clean and translucent visual language.

The interface is designed for both desktop and mobile browsers. MOB-02 introduces floating navigation, refined authentication screens, consistent controls and 30-day session persistence. Browser-engine checks have passed; physical-device verification remains open.

## Technology / Стек

<div align="center">

**Frontend**

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![JavaScript](https://img.shields.io/badge/JavaScript-242938?style=for-the-badge&logo=javascript&logoColor=F7DF1E)
![CSS Modules](https://img.shields.io/badge/CSS_Modules-243b56?style=for-the-badge&logo=css&logoColor=white)
![Glisse](https://img.shields.io/badge/Glisse-526c9d?style=for-the-badge)

**Backend & Infrastructure**

![Python](https://img.shields.io/badge/Python-243b56?style=for-the-badge&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-123c32?style=for-the-badge&logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/DRF-753d4b?style=for-the-badge)
![Channels](https://img.shields.io/badge/Channels-35405a?style=for-the-badge)

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-9f3636?style=for-the-badge&logo=redis&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-242938?style=for-the-badge&logo=githubactions&logoColor=white)

</div>

| Layer | Implementation |
| :--- | :--- |
| Frontend | Next.js 16.5.0, React 19.3, JavaScript, CSS Modules, Glisse |
| Backend | Django, Django REST Framework, Channels / ASGI |
| Data | PostgreSQL 18, Redis cache and channel layer |
| Delivery | HTTP API, WebSocket events |
| Quality | GitHub Actions, frontend/backend tests, dependency advisories, Windows/Linux lock installation |

## Development history / История разработки

| Milestone | Status |
| :--- | :--- |
| Foundation, accounts and messaging | Complete |
| PQS-01 — Security inventory | Complete |
| PQS-02 — Security hardening and integration | Complete |
| LIC-01 — Proprietary licensing (historical) | Superseded by LIC-02 |
| LIC-02 — AGPL-3.0-only transition | Adopted; third-party notices and source policy retained |
| E2EE-00 — Cryptographic architecture | Documentation complete; implementation blocked |
| MAINT-01 — Dependency maintenance | Complete |
| MAINT-02 — Database readiness and backup verification | Complete |
| MOB-01 — Mobile-first experience | Complete |
| MOB-02 — Visual redesign and session persistence | Complete |
| E2EE implementation, encrypted attachments | Planned |
| PWA and private push notifications | Planned |
| Physical-device QA, production deployment and final audit | Pending |

See the [live task tracker](https://github.com/count-rzy/DevChat/blob/dev/TASK.md) for details and verification boundaries.

## Security / Безопасность

DevChat uses invite-only access, server-side conversation authorization, HttpOnly session cookies, CSRF protection, WebSocket session revalidation, dependency auditing and fail-closed production configuration.

**End-to-end encryption is not implemented yet.** Current message contents are stored in plaintext on the server. Cryptographic architecture is documented, but production library selection remains blocked pending browser compatibility, licensing and independent security validation. Post-quantum E2EE is a research goal, not a current security guarantee.

**Сквозное шифрование пока не реализовано.** Сейчас содержимое сообщений доступно серверу. Внедрение E2EE и постквантовой защиты требует выбора проверенной реализации и дальнейшего аудита.

[Security policy](https://github.com/count-rzy/DevChat/blob/dev/SECURITY.md) · [Cryptographic architecture](https://github.com/count-rzy/DevChat/tree/dev/docs/security/e2ee)

## Repository / Репозиторий

| Branch | Purpose |
| :--- | :--- |
| `main` | Alpha source snapshot and project showcase; not production-ready |
| [`dev`](https://github.com/count-rzy/DevChat/tree/dev) | Active development, application source and detailed documentation |
| `feature/*` | Isolated development tasks, reviewed through pull requests |

Start with the **[complete Windows local setup guide](QUICKSTART.md)**, [frontend details](frontend/README.md), [backend configuration](backend/.env.example), and [alpha release limitations](RELEASE_STATUS.md). Detailed development history is retained in the [development README](https://github.com/count-rzy/DevChat/blob/dev/README.md). Production remains subject to security, licensing, device and deployment gates.

## License / Лицензия

Original DevChat code, documentation and cleared original artwork are licensed under **AGPL-3.0-only**, Copyright (c) 2026 count-rzy. Modification, forks, commercial use, redistribution and self-hosting are permitted under [LICENSE](LICENSE). No separate copyright permission is required for those licensed activities. Third-party materials retain their own licenses.

Оригинальный код, документация и оригинальная графика DevChat предоставляются по **AGPL-3.0-only**, Copyright (c) 2026 count-rzy. Модификации, форки, коммерческое использование, распространение и self-hosting разрешены на условиях [LICENSE](LICENSE). Сторонние лицензии сохраняются.

See [copyright and authorship](COPYRIGHT.md), [trademark policy](TRADEMARK.md), [Corresponding Source policy](CORRESPONDING_SOURCE.md) and [third-party notices](THIRD_PARTY_NOTICES.md). Trademark rights are separate from copyright permissions; this policy adds no restriction to AGPL-covered code. Earlier licenses and valid grants for earlier copies remain historical facts.

This branch includes an alpha application source snapshot and versioned [third-party notices](THIRD_PARTY_NOTICES.md), together with their preserved license texts. It does **not** contain the experimental Wire E2EE branch, a user database, secrets or private laboratory artifacts. No hosted service or redistributable binary is being released here.

---

<div align="center">

**DevChat · Built by [count-rzy](https://github.com/count-rzy)**

*Private by design. Personal by nature.*

Suren Ayvazyan - ©2026 - count-rzy

</div>
