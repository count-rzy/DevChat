> **LIC-02.1 supersession, 2026-12-06:** original DevChat materials in this revision are AGPL-3.0-only, approved by count-rzy with original code/artwork rights confirmed. Proprietary licensing constraints below describe the historical LIC-01/E2EE-00 snapshot, not current copyright conditions. Library, artifact-source and security review gates remain separate; this change does not publish or enable E2EE. See [current license](../../LICENSE).

# LIC-01 — Proprietary licensing review, 2026-12-05

## RETURN-02 exact-version follow-up / 2026-12-30

The current AGPL adoption remains unchanged. RETURN-02 verified official SRI
tarballs/notices for 15 changed npm versions (Next/ESLint 16.5.3 and compatible
minimatch closure), retaining historical license files. It also verified exact
Django 5.2.20/sqlparse 0.6.1 sdist and universal-wheel notices to correct stale
references, without changing Python pins/hashes. Full scope, results and continuing
native/source-delivery gates: [RETURN-02 v1](RETURN-02-VERIFICATION-v1.md).

Русский: обновлены точные notices/inventory; лицензия DevChat и Python lock не
менялись. Source/binary clearance и deployment не заявляются.

## Scope and finding

Base: PR #2 HEAD `2a4630763586ab4e8b5e5038528ab02e88af1b0c`; work only in the permanent integration worktree. Original dirty checkout remains read-only. LICENSE introduces **DevChat Proprietary Software License v1.0**, Copyright(c)2026 count-rzy, All Rights Reserved, for original materials only to the extent count-rzy owns/controls the rights. It is custom proprietary licensing, not an OSI-approved license.

**Current source-publication scope:** no identified, unexplained license incompatibility requires replacing a dependency. Third-party materials remain under their original licenses; preserved notices and the explicit carve-out prevent the proprietary restrictions from purporting to relicense them. This is not a guarantee of enforceability or clearance for a future binary/container release. Specific distribution blockers and limitations below remain open.

## Audit method and coverage

- **npm:**396 unique name/version pairs across400 lock paths, including direct/transitive, dev and optional platform packages. Exact registry tarballs were verified against lock SHA-512 before reading their license/NOTICE/AUTHORS texts. No archive code was installed/executed by this audit.
- **Python:**36 hash-lock pin entries, including both cbor2 marker versions. Source distributions, pure wheels and CPython3.14/abi3 Windows x64/manylinux x64 wheels were inspected as available; each downloaded artifact matched a lock SHA-256. This is not every wheel architecture. Active Windows runtime remains34 packages.
- [Inventory](lic-01-components.json) records exact versions, archive URLs/hashes, license provenance, role and native embedded versions. [THIRD_PARTY_NOTICES](../../THIRD_PARTY_NOTICES.md) links375 retained official/reference text documents in `third_party/licenses/`. Transcriptions are UTF-8/LF; legal text is kept, trailing blanks normalized. Standard references are distinguished from per-package release notices.
- 55 npm archives omit standalone license files. Their exact README/author headers were retained and available upstream texts added; shared Next release notices apply to its same-release packages. Where only declarations/links exist, the standard reference is clearly marked. In particular `client-only@0.0.1` has MIT metadata but no packaged copyright/license file or upstream repository; no holder/year was fabricated. No client-only source is vendored here; future binary-packaging provenance remains a documented blocker.
- Runtime versions, integrity, URLs and graph are unchanged. `frontend/package.json` keeps `private:true` and adds own `license:UNLICENSED`; only the lock root’s corresponding license metadata changes. Python requirements/in/lock stay byte-identical. Isolated ignored fontTools/Brotli audit tools read font metadata; they are not application dependencies.

## Copyleft and other component obligations

- **Glisse1.0.1:** MIT, Copyright(c)2026 Kelvin Zhang, retained full text. Published controls/CSS are used unchanged. Glisse is excluded from proprietary DevChat restrictions.
- **Psycopg / psycopg-binary3.3.6:** LGPL-3.0-only. Observed implementation is a replaceable binary module using libpq18.4. No library modification/copy into original application files. Relevant combined binary distribution needs LGPL+incorporated GPL, prominent notices, applicable library source and a compliant debugging/replacement/relinking path. LICENSE section4 preserves these rights; mere presence is not automatic GPL incompatibility.
- **sharp0.35.5 / libvips packages1.3.4:** native LGPL-3.0-or-later portions and shared libraries loaded through sharp. Platform manifests include libvips8.18.7/glib2.90.0/cairo1.18.6 and others. Release README lists LGPL glib/fribidi/libexif/libheif/librsvg/pango/proxy-libintl and MPL1.1 cairo. The actual libimagequant2.4.1 fork declares BSD2; do not apply the GPL label from a different release. Library-specific notices/source and replacement obligations must be fulfilled for a concrete redistribution.
- **axe-core4.14.0:** MPL2 file-level copyleft, transitive ESLint accessibility tooling. Covered files unmodified. Relevant executable distribution needs covered-source access/notices; running lint does not license unrelated DevChat files under MPL.
- **GPL/AGPL:** GPL3 text is included because LGPL3 incorporates it; no GPL-only npm/Python package identified by release declarations. CI’s external **Redis server8.0.5** offers AGPLv3/RSALv2/SSPLv1 alternatives, separate from **MIT Python redis7.4.1**. Unmodified protocol service use is not assumed to make independent Django code a derivative. Modified Redis/network or image redistribution needs its own licensing choice/compliance. No server source/binary/image is vendored in this repository.
- **Geist1.800 / Geist Mono1.701:** actual build WOFF2 name tables show Copyright2024 The Geist Project Authors and OFL licensing URL. Google Fonts OFL1.1 notice retained, reserved-name and redistribution conditions preserved. LIC-01 does not modify/rename/sell the fonts. next/font downloads at build and self-hosts to the browser; future font updates need refreshed evidence.
- **Other terms:** retain MIT/BSD/ISC/Apache/PSF/BlueOak/CC0/TCL/ZPL/MIT-CMU and other applicable grants/notices. caniuse-lite1.0.30001819 CC-BY4 attribution is included. Apache patent/NOTICE and license-specific non-endorsement clauses cannot be replaced by generic MIT wording.
- **Native subcomponents:** observed Windows cryptography uses OpenSSL4.0.3; Pillow13 contains FreeType2.14.3 and other codecs per inventory. Official OpenSSL/PostgreSQL notices and release-provided wheel texts are retained. This is not a complete architecture-specific native source-offer audit.

## Resources, borrowed code and ownership history

- Five SVGs in `frontend/public/` and `frontend/app/favicon.ico` match official hash-verified create-next-app16.4.3 tarball byte-for-byte. Official Next v16.4.3 MIT text retained. Vercel/Next logos remain third-party marks, without trademark permission/endorsement inferred from MIT; they are not claimed as proprietary artwork.
- On2026-12-05 the user confirmed ownership/publication rights for `frontend/public/branding/devchat-avatar.png` and confirmed count-rzy/Suren Ayvazyan are their author identities with rights to license original DevChat. These are owner representations, not independently verified registration/title evidence. No other known borrowed fragments were disclosed.
- Available history across refs has18 commits and those confirmed identities; no previous LICENSE/COPYING/NOTICE history was found. Historical original-project package metadata lacked a license and README said none selected. GitHub lists only PR #2 by count-rzy and expected dev/main/security branches. No external contributor identified in available Git history; off-repository/unrecorded contributions cannot be excluded by Git alone.
- Standard Next/Django scaffolding retains third-party-origin rights. Source comments/URLs, imports and tracked assets were inspected for attribution/import markers. No additional identified borrowed snippet requires a license exception; this is not a plagiarism/similarity proof or proof that AI-assisted work cannot contain third-party material.
- New proprietary notice does not retroactively revoke valid prior grants, platform/statutory rights or contributor rights. An unseen prior grant remains investigable, not silently cancelled.

## Legal text and official sources

LICENSE permits inspection only; absent written permission, reserves copying/distribution, modification/derivatives, original/modified build publication, use in other projects, commercial/non-commercial use, self-hosting, rebranding/misattribution, notice removal, sale and sublicensing. Applicable mandatory law and GitHub hosting/viewing/forking rights remain controlling. Third-party rights, including LGPL debugging/relinking, remain intact. No governing law/legal identity was invented. Contact: https://github.com/count-rzy.

Sources: [GitHub Terms sectionD](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service#d-user-generated-content), [GitHub no-license guidance](https://choosealicense.com/no-permission/), [Glisse MIT](https://github.com/0kzh/glisse/blob/main/LICENSE), [sharp licensing](https://sharp.pixelplumbing.com/install/#licensing), [Psycopg installation scope](https://www.psycopg.org/psycopg3/docs/basic/install.html), [MPL FAQ](https://www.mozilla.org/en-US/MPL/2.0/FAQ/), [Redis8.0.5 license](https://github.com/redis/redis/blob/8.0.5/LICENSE.txt), [Geist OFL](https://github.com/google/fonts/blob/main/ofl/geist/OFL.txt), plus exact official archive/text URLs and SHA receipts in inventory. Live documentation may cover later versions; exact release artifacts take priority.

## Blockers and rights-holder decisions

- **Current source-only publication:** no known unexplained incompatibility. Owner rights confirmations obtained; all original licensing claims limited to rights controlled by count-rzy, all third-party grants preserved. No dependency/resource replacement performed.
- **BLOCKER before binary/container/offline redistribution:** choose exact targets/distribution contents and complete native/vendor notices, corresponding source/source-access or applicable offer, library replacement/relinking and font notice delivery. Resolve declaration-only missing release notices (including client-only) and native subcomponent metadata for the actual artifact. No release is authorized or claimed compliant by these documents alone.
- **Owner decision before changed Redis deployment or image redistribution:** select and comply with that server’s AGPL/RSAL/SSPL option. Python client MIT does not cover the server. No future commercial hosting license option silently selected.
- **Owner decision for future external contributions:** establish a written contribution/right-to-relicense arrangement if exclusive proprietary licensing is required. This review is not a CLA or assignment.
- **Owner decision for enforcement/permission workflow:** identify the legal person behind count-rzy and any separate permission process/governing-law clause through jurisdiction-appropriate review if required. LICENSE does not invent them.

## Acceptance

LICENSE, THIRD_PARTY_NOTICES, exact-version inventory/text corpus prepared. Dependencies unchanged. Frontend tests8/8, lint and production build PASS on LIC-01 footer/metadata changes. Footer classes/CSS/design unchanged; no browser visual QA claimed. Final UTF-8/link/hash/source-preservation/publish checks follow before commit. New LIC-01 SHA must pass all5 jobs in [PR #2 Checks](https://github.com/count-rzy/DevChat/pull/2/checks); prior2a46307 CI is not LIC-01 acceptance. No merge/main/force/release/visibility/database/E2EE change.

Text-preservation note: upstream legal wording is unchanged; UTF-8/LF, trailing line whitespace and final blank lines were normalized. Original hash-verified archives and original text copies remain in ignored local audit evidence.

Formatting note: sqlparse’s original RST License heading used seven equals signs, which Git interprets as a conflict marker. Only that heading underline was transcribed as dashes; all license wording is unchanged and the original remains in hash-verified archive evidence.

## MAINT-01 delta,2026-12-05

Current inventory/notices now track Next16.5.0 and52 changed npm versions, including safe-image0.0.5 vendor notices/MPL-2.0 avif-parse2.1.0; Python/resources unchanged. [Maintenance review](maint-01-next-upgrade.md) records exact scope and distribution duties. Original LIC-01 acceptance above is historical; binary/native/container blockers remain open for actual artifacts.
