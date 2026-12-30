# RETURN-02 — Publication and CI receipt

**Observed:** 2026-12-30 UTC. **PR:** [Draft #17](https://github.com/count-rzy/DevChat/pull/17)
to `dev`; open, Draft, unmerged. No release or deployment.

Implementation commit: **`9cec067c9c742cc5d80eef8bd0de30fb38f6d4cf`**.
Base remains `6da002c19ed9d176b02a2a21b271305972a4cd6b`.
Main remains `10784adaee0cb9d655b7281959f4e9f9e2c15c54`.
Draft #13 remains `fc8152231d85f4b9b602f5f76713461c224b9421`.

## Actual remote results on the implementation SHA

| Workflow / job | Result | Evidence |
|---|---|---|
| Security acceptance / backend | **PASS** | [Run 52829417695](https://github.com/count-rzy/DevChat/actions/runs/52829417695), job 163535022883; system/drift/full backend discovery with isolated PostgreSQL/Redis |
| Security acceptance / frontend | **PASS** | Same exact-SHA run, job 163535023216; clean install, tests/lint/build and unchanged locks |
| Security acceptance / Hash install (ubuntu-latest) | **PASS** | Same run, job 163535023029; hashes/locks, six vendor regressions and synthetic deploy checks |
| Security acceptance / Hash install (windows-latest) | **PASS** | Same run, job 163535023033; same checks |
| Security acceptance / advisories | **FAIL** | Same run, job 163535022816; npm audit **0**, Python/OSV/PyPI exit **1**, **Pillow GHSA-rr9w-vmjp-9cg9 only**, hashes verified |
| Experimental delivery / isolated | **PASS** | [Run 52829413268](https://github.com/count-rzy/DevChat/actions/runs/52829413268), job 163535003976; workflow event head is implementation SHA, checkout/test source is exactly **fc8152231d85f4b9b602f5f76713461c224b9421** |

This is **5 successful jobs and 1 known advisory failure**, not an all-green
security baseline. The Pillow failure remains visible and blocks production;
there is no allowlist, hidden exception, threshold reduction or manual approval
claim. Separate experimental PASS does not certify its old dependency lock,
real-SDK browser integration, recovery, F02/F04 or production E2EE readiness.

Ordinary PR jobs used GitHub's generated test merge checkout
`208f6b497e0a08f2b4ad67ed8591d36ef58d3302`, associated with event head `9cec067...`.
Its tree and the feature commit tree were independently compared and are identical:
`4c5b64fdc998b32e6628ab6f20cf706628179e7c`. This was read-only ref inspection,
not a merge into dev/main. Remote logs show 80 ordinary tests (29.661s) and
101 experimental tests (37.671s); the experimental checkout is explicitly fc81522.

The full implementation diff contains 32 reviewed files, including 19 newly
encountered exact upstream license texts. First-party whitespace checks pass;
full diff-check reports only original vendor formatting, verified by archive and
staged Git-blob hashes. See [versioned verification report](RETURN-02-VERIFICATION-v1.md)
for all counts/commands and [dependency delta](return-02-dependency-delta.json).

The follow-up that adds this receipt changes documentation only. It does not
inherit a fabricated CI result: the Draft PR evidence table identifies subsequent
HEAD and CI separately after those runs complete. Runtime/dependency/workflow
bytes remain those of the verified implementation commit.

Dedicated local Redis and PostgreSQL were stopped; logs confirm clean shutdown.
Synthetic data directories retained. Original/other worktree HEAD/status/diff
receipts matched. No real credentials/messages/media or private test artifacts
were staged or published. Owner review is the next step; no merge is authorized.

**RU:** Draft PR опубликован, проверки привязаны к точным SHA. Пять jobs прошли,
advisory job честно падает на Pillow. Это не разрешение на production или merge.
Локальные синтетические сервисы остановлены, пользовательские данные сохранены.
