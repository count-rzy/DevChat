# Third-Party Notices — DevChat

Audited2026-12-05 against `2a4630763586ab4e8b5e5038528ab02e88af1b0c`. **Distribute this file together with the referenced `third_party/licenses/` documents whenever a distribution includes the corresponding components.** DevChat’s AGPL-3.0-only LICENSE does not replace or restrict their licenses; no ownership of third-party code, templates or fonts is claimed.

Scope:408 unique npm versions/412 lock paths and36 Python pin entries, including transitive, development and optional platform packages. [Inventory](docs/security/lic-01-components.json) records versioned official archives, integrity/hash receipts, license provenance and embedded native versions. [LIC-01 review](docs/security/lic-01-license-review.md) records method and limitations. These notices are not a corresponding-source offer or a clearance for future binaries.

MAINT-01 delta2026-12-05: Next/eslint-config-next16.5.0 and required transitive changes audited from official integrity-verified archives; historical LIC-01 base above retained. [Maintenance review](docs/security/maint-01-next-upgrade.md). Vendor notices include new safe-image native packages; avif-parse2.1.0 is MPL-2.0, analysed in the review. No new binary/container clearance.

## E2EE-04B — isolated browser integration, 2026-12-12

The only new direct dependency is `@wireapp/core-crypto@11.0.4` by the Wire
CoreCrypto team (Wire Swiss GmbH). Its npm metadata declares GPL-3.0.
Original Wire licensing and copyright notices are retained.
[GPL text from the pinned source](third_party/licenses/198fa22b0f276c8810470fbb3cec7fac6fb48473092daeb150668c1610a7f52f.txt)
and [exact upstream revision](https://github.com/wireapp/core-crypto/tree/7a921e3514bd2378b388513579e147d94f04a726).
The [release](https://github.com/wireapp/core-crypto/releases/tag/v11.0.4)
and [local artifact checks](frontend/tools/prepare-wire.mjs) identify inputs,
without establishing a reproducible build or complete source coverage.
The browser uses unmodified JS/WASM staged locally from the locked npm package.
The previous inventory predates this addition. Playwright and Chrome are separate
test tools. No license change to DevChat or the SDK. The exact native/WASM
dependency graph, full transitive notices, build inputs and [Corresponding
Source](CORRESPONDING_SOURCE.md) remain release blockers. No distribution
or deployment is authorized by this test.

## LIC-02 adoption — 2026-12-06

Original DevChat materials now use AGPL-3.0-only; third-party licenses, notices,
replacement/relinking rights and source obligations remain intact. All existing
component entries and license-text files are preserved. Runtime dependencies are
unchanged. Wire CoreCrypto is not added by this transition; a future GPLv3-linked
combination must preserve GPL terms and satisfy AGPLv3 section 13 for the combined
work. GPLv3 section 13 permits this combination without relabeling Wire as AGPL.
See [Corresponding Source policy](CORRESPONDING_SOURCE.md). This source-only legal
transition does not certify future browser/WASM/container distributions.

## Prominent attribution

- **Glisse1.0.1 — MIT; Copyright (c)2026 Kelvin Zhang.** Full official package notice retained below; its React controls/CSS retain MIT rights.
- **Next.js16.5.0, React/React DOM19.3.0 — MIT.** Release notices and notices bundled inside Next are retained below.
- **Geist1.800 / Geist Mono1.701 — OFL1.1; Copyright2024 The Geist Project Authors.** Versions read from actual next/font WOFF2 metadata. [Full OFL notice](third_party/licenses/f12f59163d92084b0473315ae4566cde0c1233d940ae464f5225a69c347cc691.txt). Font licensing/reserved-name conditions remain; fonts not modified by LIC-01 or sold separately.
- **create-next-app16.4.3 / Vercel template — MIT.** Five SVGs `frontend/public/{file,globe,next,vercel,window}.svg` and `frontend/app/favicon.ico` match the official template archive byte-for-byte. [Original template notice](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt). Next/Vercel marks are third-party marks, without trademark permission or endorsement inferred from MIT.
- **Django5.2.18 and 5.2.20 — BSD-3-Clause.** Standard scaffold/framework-origin material retains Django’s rights; notice below.
- The user confirmed ownership/publication rights for DevChat branding `frontend/public/branding/devchat-avatar.png` on2026-12-05. UI symbols are text/Unicode/CSS, not a separate icon pack.

## Copyleft and distribution boundaries

- **MPL2 (MAINT-01 native addition):** avif-parse2.1.0 is bundled in safe-image0.0.5 platform workers. Full vendor notices are retained below. Covered-file source/notice duties apply upon relevant binary distribution; this does not automatically relicense unrelated DevChat source. See the maintenance review before distributing images/binaries.

- **LGPL3-only:** psycopg/psycopg-binary3.3.6, imported as replaceable modules/native implementation. Preserve LGPL plus incorporated GPL, notices and debugging/replacement/relinking rights. Relevant binary distribution requires the applicable library source and compliant relinking/replacement mechanism; LICENSE expressly preserves those rights.
- **LGPL3-or-later:** @img/sharp-libvips-*1.3.5 and LGPL portions of sharp0.35.6 platform packages. Release manifests also identify LGPL glib/fribidi/libexif/libheif/librsvg/pango/proxy-libintl and **MPL1.1 cairo**. Exact embedded versions in inventory. Loading an external library is not automatically an obligation to license unrelated DevChat code as GPL.
- **MPL2:** axe-core4.14.0 is reached through ESLint accessibility tooling. File-level copyleft/source duties apply to covered files upon relevant distribution; those files were not modified. Running lint is distinct from distributing a modified covered work.
- **GPL:** GPL3 text is included because LGPL3 incorporates it. No GPL-only npm/Python package was identified by the release declarations. The actual libimagequant2.4.1 fork in libvips declares BSD2; do not assign it another release’s GPL license.
- **AGPL/RSAL/SSPL:** CI references Redis server8.0.5, a separate unmodified service with alternative AGPLv3/RSALv2/SSPLv1 terms, not the MIT Python redis7.4.1 client. No Redis binary/image or modified server source is vendored here. A changed server/network service or redistributed image requires its own license choice/compliance; independent Django code is not assumed to be an AGPL derivative.
- **OFL and CC-BY4:** preserve font notices/reserved names and caniuse-lite data attribution. BSD/MIT/ISC/Apache/PSF/BlueOak/CC0/TCL/ZPL and other component terms remain applicable; Apache NOTICE/patent and other non-endorsement requirements are not replaced by a generic MIT label.

**Release blocker:** this repository does not vendor node_modules, wheels, native libraries or Docker images. Before distributing a specific standalone build/container, complete its architecture-specific native/vendor notices and source/relinking obligations. These documents alone do not clear every binary configuration. No dependency was replaced.

## npm components

### @babel/code-frame@7.29.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fcode-frame/7.29.7).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/compat-data@7.29.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fcompat-data/7.29.7).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/core@7.29.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fcore/7.29.7).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/generator@7.29.8

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fgenerator/7.29.8).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/helper-compilation-targets@7.29.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fhelper-compilation-targets/7.29.7).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/helper-globals@7.29.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fhelper-globals/7.29.7).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/helper-module-imports@7.29.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fhelper-module-imports/7.29.7).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/helper-module-transforms@7.29.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fhelper-module-transforms/7.29.7).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/helper-string-parser@7.29.11

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fhelper-string-parser/7.29.11).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/helper-validator-identifier@7.29.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fhelper-validator-identifier/7.29.7).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/helper-validator-option@7.29.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fhelper-validator-option/7.29.7).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/helpers@7.29.10

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fhelpers/7.29.10).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/4be9d87b56a306293223b490c0d0b245e9e94f39884147bf051a6c7b825aeb30.txt).

### @babel/parser@7.29.11

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Fparser/7.29.11).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/2e97627cb278aa7556fb9e8817368302301a595b6c7582512b8d74c57b773652.txt).

### @babel/template@7.29.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Ftemplate/7.29.7).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/traverse@7.29.10

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Ftraverse/7.29.10).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @babel/types@7.29.11

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40babel%2Ftypes/7.29.11).
- Declared author: The Babel Team (https://babel.dev/team).
- [package/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).

### @emnapi/core@1.10.0

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40emnapi%2Fcore/1.10.0).
- Declared author: toyobayashi.
- [package/LICENSE](third_party/licenses/2088f55c6731498410b20c95ebd345ed4a4a800bf74c0fba4d282fd2a021daaa.txt).

### @emnapi/runtime@1.10.0

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40emnapi%2Fruntime/1.10.0).
- Declared author: toyobayashi.
- [package/LICENSE](third_party/licenses/2088f55c6731498410b20c95ebd345ed4a4a800bf74c0fba4d282fd2a021daaa.txt).

### @emnapi/runtime@1.11.3

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40emnapi%2Fruntime/1.11.3).
- Declared author: toyobayashi.
- [package/LICENSE](third_party/licenses/2088f55c6731498410b20c95ebd345ed4a4a800bf74c0fba4d282fd2a021daaa.txt).

### @emnapi/wasi-threads@1.2.1

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40emnapi%2Fwasi-threads/1.2.1).
- Declared author: toyobayashi.
- [package/LICENSE](third_party/licenses/2088f55c6731498410b20c95ebd345ed4a4a800bf74c0fba4d282fd2a021daaa.txt).

### @eslint-community/eslint-utils@4.10.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40eslint-community%2Feslint-utils/4.10.1).
- Declared author: Toru Nagashima.
- [package/LICENSE](third_party/licenses/fcf6eabf68ca96988a6b506b4fdc6cc32535d80eb2e11c79724af5ac6f50262b.txt).

### @eslint-community/eslint-utils@4.9.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40eslint-community%2Feslint-utils/4.9.1).
- Declared author: Toru Nagashima.
- [package/LICENSE](third_party/licenses/fcf6eabf68ca96988a6b506b4fdc6cc32535d80eb2e11c79724af5ac6f50262b.txt).

### @eslint-community/regexpp@4.12.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40eslint-community%2Fregexpp/4.12.2).
- Declared author: Toru Nagashima.
- [package/LICENSE](third_party/licenses/fcf6eabf68ca96988a6b506b4fdc6cc32535d80eb2e11c79724af5ac6f50262b.txt).

### @eslint/config-array@0.21.2

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40eslint%2Fconfig-array/0.21.2).
- Declared author: Nicholas C. Zakas.
- [package/LICENSE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### @eslint/config-helpers@0.4.2

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40eslint%2Fconfig-helpers/0.4.2).
- [package/LICENSE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### @eslint/core@0.17.0

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40eslint%2Fcore/0.17.0).
- Declared author: Nicholas C. Zakas.
- [package/LICENSE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### @eslint/eslintrc@3.3.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40eslint%2Feslintrc/3.3.7).
- Declared author: Nicholas C. Zakas.
- [package/LICENSE](third_party/licenses/3b6be04f862a077a4b97929dbf247299360824d9365f8603c263769303ace18c.txt).

### @eslint/js@9.39.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40eslint%2Fjs/9.39.5).
- [package/LICENSE](third_party/licenses/3b6be04f862a077a4b97929dbf247299360824d9365f8603c263769303ace18c.txt).

### @eslint/object-schema@2.1.7

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40eslint%2Fobject-schema/2.1.7).
- Declared author: Nicholas C. Zakas.
- [package/LICENSE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### @eslint/plugin-kit@0.4.1

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40eslint%2Fplugin-kit/0.4.1).
- Declared author: Nicholas C. Zakas.
- [package/LICENSE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### @humanfs/core@0.19.2

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40humanfs%2Fcore/0.19.2).
- Declared author: Nicholas C. Zakas.
- [package/LICENSE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### @humanfs/node@0.16.8

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40humanfs%2Fnode/0.16.8).
- Declared author: Nicholas C. Zakas.
- [package/LICENSE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### @humanfs/types@0.15.0

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40humanfs%2Ftypes/0.15.0).
- Declared author: Nicholas C. Zakas.
- [package/README.md](third_party/licenses/e1076e47ea96eef79e05496912ad03a9fa8031e1bf4847aab1a9554aef5cc5c0.txt) — release attribution/readme.
- [Apache2-reference](third_party/licenses/074e6e32c86a4c0ef8b3ed25b721ca23aca83df277cd88106ef7177c354615ff.txt) — standard text reference; exact release attribution retained.
- Provenance: release README declaration; upstream license file absent at release ref.

### @humanwhocodes/module-importer@1.0.1

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40humanwhocodes%2Fmodule-importer/1.0.1).
- Declared author: Nicholas C. Zaks.
- [package/LICENSE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### @humanwhocodes/retry@0.4.3

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40humanwhocodes%2Fretry/0.4.3).
- Declared author: Nicholas C. Zaks.
- [package/LICENSE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### @img/colour@1.1.0

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fcolour/1.1.0).
- [package/LICENSE.md](third_party/licenses/e2eaa4603c14cb26f301e88648c12a853fa3f0f5da6d4b0972958c666e7f2ab8.txt).

### @img/sharp-darwin-arm64@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-darwin-arm64/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-darwin-x64@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-darwin-x64/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-freebsd-wasm32@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-freebsd-wasm32/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-libvips-darwin-arm64@1.3.5

- Terms: **LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-libvips-darwin-arm64/1.3.5).
- Declared author: Lovell Fuller.
- [package/README.md](third_party/licenses/5dd6d3c034f925604681d49b7bedc71bd08dcf3d0cfc6d16b9f0569497d700dc.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt) — exact release upstream license supplemental.
- Provenance: official release metadata gitHead upstream LGPL text; release README retained; binary redistribution remains gated.

### @img/sharp-libvips-darwin-x64@1.3.5

- Terms: **LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-libvips-darwin-x64/1.3.5).
- Declared author: Lovell Fuller.
- [package/README.md](third_party/licenses/986086beb25bd1b05712a2a0689a64f2e422ae5d7f0d9e46dad44fba3f9a13ff.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt) — exact release upstream license supplemental.
- Provenance: official release metadata gitHead upstream LGPL text; release README retained; binary redistribution remains gated.

### @img/sharp-libvips-linux-arm@1.3.5

- Terms: **LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-libvips-linux-arm/1.3.5).
- Declared author: Lovell Fuller.
- [package/README.md](third_party/licenses/d2fbff9f36a84a34bd77255a844ae61de18688b15e0b7bd0a41c0c30391660d7.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt) — exact release upstream license supplemental.
- Provenance: official release metadata gitHead upstream LGPL text; release README retained; binary redistribution remains gated.

### @img/sharp-libvips-linux-arm64@1.3.5

- Terms: **LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-libvips-linux-arm64/1.3.5).
- Declared author: Lovell Fuller.
- [package/README.md](third_party/licenses/bdf6919b0ffd7dcd31907ca49f520f26e8543825e0358f51b9036fed428eddb6.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt) — exact release upstream license supplemental.
- Provenance: official release metadata gitHead upstream LGPL text; release README retained; binary redistribution remains gated.

### @img/sharp-libvips-linux-ppc64@1.3.5

- Terms: **LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-libvips-linux-ppc64/1.3.5).
- Declared author: Lovell Fuller.
- [package/README.md](third_party/licenses/6fb8b7207acc691c55856a65207571da154ee155b163992f2e7d88620ca55194.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt) — exact release upstream license supplemental.
- Provenance: official release metadata gitHead upstream LGPL text; release README retained; binary redistribution remains gated.

### @img/sharp-libvips-linux-riscv64@1.3.5

- Terms: **LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-libvips-linux-riscv64/1.3.5).
- Declared author: Lovell Fuller.
- [package/README.md](third_party/licenses/cd5163af4e88135a82f0cd0b94bbd331e0eff4e5e47d8b5c0d97a55b0dfccfcd.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt) — exact release upstream license supplemental.
- Provenance: official release metadata gitHead upstream LGPL text; release README retained; binary redistribution remains gated.

### @img/sharp-libvips-linux-s390x@1.3.5

- Terms: **LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-libvips-linux-s390x/1.3.5).
- Declared author: Lovell Fuller.
- [package/README.md](third_party/licenses/517dabfb009423898c6aa79a632b7b2110857e0e5c4889c5c1cf85c239270cf3.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt) — exact release upstream license supplemental.
- Provenance: official release metadata gitHead upstream LGPL text; release README retained; binary redistribution remains gated.

### @img/sharp-libvips-linux-x64@1.3.5

- Terms: **LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-libvips-linux-x64/1.3.5).
- Declared author: Lovell Fuller.
- [package/README.md](third_party/licenses/b4fb1a9f5909cfd58edb4177c2028ce3033cf8651aef740a554c1dc58b3c5ee3.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt) — exact release upstream license supplemental.
- Provenance: official release metadata gitHead upstream LGPL text; release README retained; binary redistribution remains gated.

### @img/sharp-libvips-linuxmusl-arm64@1.3.5

- Terms: **LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-libvips-linuxmusl-arm64/1.3.5).
- Declared author: Lovell Fuller.
- [package/README.md](third_party/licenses/1671df5758d1976c073b74d853d5267b286cac16a6492e912afb90b1e3d81be5.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt) — exact release upstream license supplemental.
- Provenance: official release metadata gitHead upstream LGPL text; release README retained; binary redistribution remains gated.

### @img/sharp-libvips-linuxmusl-x64@1.3.5

- Terms: **LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-libvips-linuxmusl-x64/1.3.5).
- Declared author: Lovell Fuller.
- [package/README.md](third_party/licenses/df733be80a44f45878f212d7f0859ffd18fbdd8ed988b5226663487732aa1c1c.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt) — exact release upstream license supplemental.
- Provenance: official release metadata gitHead upstream LGPL text; release README retained; binary redistribution remains gated.

### @img/sharp-linux-arm@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-linux-arm/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-linux-arm64@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-linux-arm64/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-linux-ppc64@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-linux-ppc64/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-linux-riscv64@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-linux-riscv64/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-linux-s390x@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-linux-s390x/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-linux-x64@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-linux-x64/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-linuxmusl-arm64@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-linuxmusl-arm64/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-linuxmusl-x64@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-linuxmusl-x64/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-wasm32@0.35.6

- Terms: **Apache-2.0 AND LGPL-3.0-or-later AND MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-wasm32/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-webcontainers-wasm32@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-webcontainers-wasm32/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-win32-arm64@0.35.6

- Terms: **Apache-2.0 AND LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-win32-arm64/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-win32-ia32@0.35.6

- Terms: **Apache-2.0 AND LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-win32-ia32/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @img/sharp-win32-x64@0.35.6

- Terms: **Apache-2.0 AND LGPL-3.0-or-later**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40img%2Fsharp-win32-x64/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### @isaacs/nonrecursive-glob-match@1.1.0

- Terms: **BlueOak-1.0.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40isaacs%2Fnonrecursive-glob-match/1.1.0).
- [package/LICENSE.md](third_party/licenses/8a1af140fdfbf5afd3df27f7e662f989c5b963a300020dfafce42033cae9e004.txt).

### @jridgewell/gen-mapping@0.3.13

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40jridgewell%2Fgen-mapping/0.3.13).
- Declared author: Justin Ridgewell.
- [package/LICENSE](third_party/licenses/769d154fbde32a915af110b1123650bc79f4cbe675acc66e005265bf069c6c6c.txt).

### @jridgewell/remapping@2.3.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40jridgewell%2Fremapping/2.3.5).
- Declared author: Justin Ridgewell.
- [package/LICENSE](third_party/licenses/769d154fbde32a915af110b1123650bc79f4cbe675acc66e005265bf069c6c6c.txt).

### @jridgewell/resolve-uri@3.1.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40jridgewell%2Fresolve-uri/3.1.2).
- Declared author: Justin Ridgewell.
- [package/LICENSE](third_party/licenses/1ad100697b2b3320d602f7606be8ea5025f6c2f833879f14d77b7421dfa72cd0.txt).

### @jridgewell/sourcemap-codec@1.6.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40jridgewell%2Fsourcemap-codec/1.6.0).
- Declared author: Justin Ridgewell.
- [package/LICENSE](third_party/licenses/769d154fbde32a915af110b1123650bc79f4cbe675acc66e005265bf069c6c6c.txt).

### @jridgewell/trace-mapping@0.3.31

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40jridgewell%2Ftrace-mapping/0.3.31).
- Declared author: Justin Ridgewell.
- [package/LICENSE](third_party/licenses/769d154fbde32a915af110b1123650bc79f4cbe675acc66e005265bf069c6c6c.txt).

### @napi-rs/wasm-runtime@1.2.6

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40napi-rs%2Fwasm-runtime/1.2.6).
- Declared author: LongYinan.
- [package/README.md](third_party/licenses/3eaa7ce7f1df69723b82a4dda99a7213e2e26faedfe976d72b44d189ac0325f4.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/3f1ce66533302df3a32edbfdfc0b78f0dd34659e4c1f5817162e5ea3c2297215.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @next/env@16.5.0

- Terms: **MIT**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fenv/16.5.0).
- Declared author: Next.js Team <support@vercel.com>.
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### @next/eslint-plugin-next@16.5.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Feslint-plugin-next/16.5.0).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### @next/safe-image-optimization@0.0.5

- Terms: **MIT**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).

### @next/safe-image-optimization-darwin-arm64@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-darwin-arm64/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/a41ed0657c5547d2dac6640018a83707965cdccd332e791fdcee04bcf80d008d.txt).

### @next/safe-image-optimization-darwin-x64@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-darwin-x64/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/f945e340c51f624ea2a1baeee6fe0a34cab8f405c822d2ff3cc75253de89d015.txt).

### @next/safe-image-optimization-freebsd-wasm@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-freebsd-wasm/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/0ea3788517cf37ee9c74e5853d43c0d9f5454e5baeb0a899030d236ef31f9a06.txt).

### @next/safe-image-optimization-linux-arm64-gnu@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-linux-arm64-gnu/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/8bd6940ab552629c8111113357a0be608910b889e4218e8228282cc8f05f5845.txt).

### @next/safe-image-optimization-linux-arm64-musl@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-linux-arm64-musl/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/debf8fadaf30c3678ecc62de24b4bebf25a28a5bdfb8b303698fa061011f3a11.txt).

### @next/safe-image-optimization-linux-riscv64-gnu@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-linux-riscv64-gnu/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/f4c02277aa3e0426edb1881e1e26fad80b10472656d92c1e71ba8adf81a7c496.txt).

### @next/safe-image-optimization-linux-x64-gnu@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-linux-x64-gnu/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/5209becb3427f329fcbe65524b1df577e99a11a681d703a66e98ec0c93ea9ee0.txt).

### @next/safe-image-optimization-linux-x64-musl@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-linux-x64-musl/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/b0f11354b87cead17696dc07033f959c91b7765a74487738a8ce1161b75d0f6d.txt).

### @next/safe-image-optimization-webcontainers-wasm@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-webcontainers-wasm/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/e3e9c744126fc135ec78e34bf8b6ddd33f3024c5d4422f2f2cb6fb60cac30c2b.txt).

### @next/safe-image-optimization-win32-arm64-msvc@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-win32-arm64-msvc/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/3bdcf71abc04ce2a69f96969b43eeebfe8920790778d73086c6c1ba5db8b2d58.txt).

### @next/safe-image-optimization-win32-x64-msvc@0.0.5

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fsafe-image-optimization-win32-x64-msvc/0.0.5).
- [package/license.md](third_party/licenses/592702a2a974fdaf3f43acb336275c4b8ab0a7cfcbeb248f897848f96954c5ed.txt).
- [package/THIRD-PARTY-NOTICES.txt](third_party/licenses/06fdee18a925b9d0e0ca30a2ad50c9fc990c8c776c1a227ecb2def7e042a76f8.txt).

### @next/swc-darwin-arm64@16.5.0

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fswc-darwin-arm64/16.5.0).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### @next/swc-darwin-x64@16.5.0

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fswc-darwin-x64/16.5.0).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### @next/swc-linux-arm64-gnu@16.5.0

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fswc-linux-arm64-gnu/16.5.0).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### @next/swc-linux-arm64-musl@16.5.0

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fswc-linux-arm64-musl/16.5.0).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### @next/swc-linux-x64-gnu@16.5.0

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fswc-linux-x64-gnu/16.5.0).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### @next/swc-linux-x64-musl@16.5.0

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fswc-linux-x64-musl/16.5.0).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### @next/swc-win32-arm64-msvc@16.5.0

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fswc-win32-arm64-msvc/16.5.0).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### @next/swc-win32-x64-msvc@16.5.0

- Terms: **MIT**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40next%2Fswc-win32-x64-msvc/16.5.0).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### @nodelib/fs.scandir@2.1.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40nodelib%2Ffs.scandir/2.1.5).
- [package/LICENSE](third_party/licenses/9363d160bf41d46d83901a5d24fc3fe2094c2afc17b4a2378914b273977ee2de.txt).

### @nodelib/fs.stat@2.0.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40nodelib%2Ffs.stat/2.0.5).
- [package/LICENSE](third_party/licenses/9363d160bf41d46d83901a5d24fc3fe2094c2afc17b4a2378914b273977ee2de.txt).

### @nodelib/fs.walk@1.2.8

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40nodelib%2Ffs.walk/1.2.8).
- [package/LICENSE](third_party/licenses/9363d160bf41d46d83901a5d24fc3fe2094c2afc17b4a2378914b273977ee2de.txt).

### @nolyfill/is-core-module@1.0.39

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40nolyfill%2Fis-core-module/1.0.39).
- [package/LICENSE](third_party/licenses/eb2e51006ede7c76cfd37a6703c12a7d89899b74b4964aadcec716389af46e81.txt).

### @rtsao/scc@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40rtsao%2Fscc/1.1.0).
- [package/LICENSE](third_party/licenses/bfdefb3f2e265c9380c8b0e99ac6675b903e7e36f39b238be56283c00c1453fa.txt).

### @swc/helpers@0.5.24

- Terms: **Apache-2.0**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/%40swc%2Fhelpers/0.5.24).
- Declared author: 강동윤.
- [package/LICENSE](third_party/licenses/21da174fa23042e1b27dce5a4f691c0340f8df53dbc3e435f2646a9d0ea8c3ec.txt).

### @tybys/wasm-util@0.10.4

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40tybys%2Fwasm-util/0.10.4).
- Declared author: toyobayashi.
- [package/LICENSE](third_party/licenses/09e436100bf926e78df875ec80cf3d0c643dfec779b52cfe2aa96afa0de714cb.txt).

### @types/estree@1.0.9

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40types%2Festree/1.0.9).
- [estree/LICENSE](third_party/licenses/c2cfccb812fe482101a8f04597dfc5a9991a6b2748266c47ac91b6a5aae15383.txt).

### @types/json-schema@7.0.15

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40types%2Fjson-schema/7.0.15).
- [json-schema/LICENSE](third_party/licenses/c2cfccb812fe482101a8f04597dfc5a9991a6b2748266c47ac91b6a5aae15383.txt).

### @types/json5@0.0.29

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40types%2Fjson5/0.0.29).
- Declared author: Jason Swearingen <https://jasonswearingen.github.io>.
- [json5/README.md](third_party/licenses/60b8c75826a146fa452f8cfb2bbaeb209aefec6761b8ac1d7d1a53b68f8de37f.txt) — release attribution/readme.
- [json5/index.d.ts](third_party/licenses/d21a6688e16064d5d2d8357dcc73f5aa846ce80eb765eb7031ae7b381792192c.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/0a48f63d7d32a49d196dce4b2e0cbc236c2cc8fef42cb20e005e4d5f813cc8f6.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @typescript-eslint/eslint-plugin@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40typescript-eslint%2Feslint-plugin/8.74.0).
- [package/LICENSE](third_party/licenses/2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0.txt).

### @typescript-eslint/parser@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40typescript-eslint%2Fparser/8.74.0).
- [package/LICENSE](third_party/licenses/2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0.txt).

### @typescript-eslint/project-service@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40typescript-eslint%2Fproject-service/8.74.0).
- [package/LICENSE](third_party/licenses/053a75a14b7508a897466b65e12797201a06b0e9b5066d1223da72cac99601b5.txt).

### @typescript-eslint/scope-manager@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40typescript-eslint%2Fscope-manager/8.74.0).
- [package/LICENSE](third_party/licenses/2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0.txt).

### @typescript-eslint/tsconfig-utils@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40typescript-eslint%2Ftsconfig-utils/8.74.0).
- [package/LICENSE](third_party/licenses/053a75a14b7508a897466b65e12797201a06b0e9b5066d1223da72cac99601b5.txt).

### @typescript-eslint/type-utils@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40typescript-eslint%2Ftype-utils/8.74.0).
- [package/LICENSE](third_party/licenses/f3c51ace7f159b21566d72535e84ff354505ae7ffdca835dac81fcdafbf9e879.txt).

### @typescript-eslint/types@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40typescript-eslint%2Ftypes/8.74.0).
- [package/LICENSE](third_party/licenses/2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0.txt).

### @typescript-eslint/typescript-estree@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40typescript-eslint%2Ftypescript-estree/8.74.0).
- [package/LICENSE](third_party/licenses/2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0.txt).

### @typescript-eslint/utils@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40typescript-eslint%2Futils/8.74.0).
- [package/LICENSE](third_party/licenses/2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0.txt).

### @typescript-eslint/visitor-keys@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/%40typescript-eslint%2Fvisitor-keys/8.74.0).
- [package/LICENSE](third_party/licenses/2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0.txt).

### @unrs/resolver-binding-android-arm-eabi@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-android-arm-eabi/1.12.2).
- [package/README.md](third_party/licenses/6b6298f825d64af1a8b2518c16a91b610508ecd7546f5086456df410d7bd38e0.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-android-arm64@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-android-arm64/1.12.2).
- [package/README.md](third_party/licenses/f837bb3d32b1a5eb329d203fe0ccf9bca8ff3c05bf51997d1d52a4867ac5a12f.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-darwin-arm64@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-darwin-arm64/1.12.2).
- [package/README.md](third_party/licenses/2b764e9b8b3d69521edea0ceae74083076199952153675d09f4e3d2e992c182e.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-darwin-x64@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-darwin-x64/1.12.2).
- [package/README.md](third_party/licenses/2e4250a341832cc0a302c28646e67aa59ab803478d3f41f0152f4e5dbcb295fe.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-freebsd-x64@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-freebsd-x64/1.12.2).
- [package/README.md](third_party/licenses/9a72cfa50065e739613aa98d47aaf1a9ee710babd4754ce215e3f02c45b8c7f1.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-arm-gnueabihf@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-arm-gnueabihf/1.12.2).
- [package/README.md](third_party/licenses/95729747c83e65476b5538cf47300edd9cb8e6c8572a9a1fd17d9a8f0d9263ac.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-arm-musleabihf@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-arm-musleabihf/1.12.2).
- [package/README.md](third_party/licenses/9534593cfd747005ff6aa476b919b4bb462aacc37c0a137cfdc1e55ec7e8a290.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-arm64-gnu@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-arm64-gnu/1.12.2).
- [package/README.md](third_party/licenses/7ad66e72d042196f53f6fad67df1be9079b5a4b17ac9afa4c9bd7dbcb0cc1539.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-arm64-musl@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-arm64-musl/1.12.2).
- [package/README.md](third_party/licenses/aa34bbb63fd9a3c3ec4a5f19cc41eaf6e449de54e34486f7c621ee99291685d0.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-loong64-gnu@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-loong64-gnu/1.12.2).
- [package/README.md](third_party/licenses/37b8c4d1e9e9419a62692f2f492802f72b45e8f413dbc327b28cfa7be82819e1.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-loong64-musl@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-loong64-musl/1.12.2).
- [package/README.md](third_party/licenses/660b6aa52f8dd26dbe92fcc0a08a3e8103f26ca95c3e37160b3a51a2a0961e18.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-ppc64-gnu@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-ppc64-gnu/1.12.2).
- [package/README.md](third_party/licenses/3f128bac51b7a265546e2441e43fd0104ecb8deffb77f910a4901deb47b7c7ba.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-riscv64-gnu@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-riscv64-gnu/1.12.2).
- [package/README.md](third_party/licenses/9e98c55a6904696ea0d4e53604d2e47d44fa1ea355bb800028cff79983c57bcf.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-riscv64-musl@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-riscv64-musl/1.12.2).
- [package/README.md](third_party/licenses/1b2f69b674de9ae554cb7c134b45da7c78f65c8c7c94182be10dc7341b7b3b18.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-s390x-gnu@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-s390x-gnu/1.12.2).
- [package/README.md](third_party/licenses/a65fb8e42da8e2abfc49e050b12915307b1c87ced7f2d101febb10f7a39e8f40.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-x64-gnu@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-x64-gnu/1.12.2).
- [package/README.md](third_party/licenses/d3fea91d5663b2fe4f3b1c47b8ba8a7568332e5d2712fde35b65c6339f9d9b7d.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-linux-x64-musl@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-linux-x64-musl/1.12.2).
- [package/README.md](third_party/licenses/7a2d2626866f0068ffe675d319a20243afa193cc251d606b5428ae1664b6d297.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-openharmony-arm64@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-openharmony-arm64/1.12.2).
- [package/README.md](third_party/licenses/a280d0e4f37d44f603cf3e233f413676526a1b49f391a7dafba406a60d0aae93.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-wasm32-wasi@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-wasm32-wasi/1.12.2).
- [package/README.md](third_party/licenses/521c005c931292b83249b43ed6ca632d93c875d9f4302146ac0bfeb84cc823a5.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-win32-arm64-msvc@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-win32-arm64-msvc/1.12.2).
- [package/README.md](third_party/licenses/86e7ce4ec76a618464c32c04b5b6f17e0f69cc8a020ead691c8bd715910d3487.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-win32-ia32-msvc@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-win32-ia32-msvc/1.12.2).
- [package/README.md](third_party/licenses/c474f484410ae20286390726a077ff4eac36363f94cfa6abe29a53f2ec833a67.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### @unrs/resolver-binding-win32-x64-msvc@1.12.2

- Terms: **MIT**; transitive / development; optional.
- [Official exact-version metadata](https://registry.npmjs.org/%40unrs%2Fresolver-binding-win32-x64-msvc/1.12.2).
- [package/README.md](third_party/licenses/ba0255937e21ea298a784538dc3ffecc3f795d11babe35ced01b18deaebf5ac4.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### acorn@8.19.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/acorn/8.19.0).
- [package/LICENSE](third_party/licenses/76a876cf886ff9be2a8b5e2e86514fed06223c8c9f0c1e9ee9606e93841e00b7.txt).

### acorn-jsx@5.3.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/acorn-jsx/5.3.2).
- [package/LICENSE](third_party/licenses/cfa72b62b9ae173078823a3796b25c027a9071046a263beddf966df67018ce06.txt).

### ajv@6.15.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/ajv/6.15.0).
- Declared author: Evgeny Poberezkin.
- [package/LICENSE](third_party/licenses/79c1241dff8eeccb49b52eb32ad93b4654b74d5d8ddb7cec318f6c45595a10ed.txt).

### ansi-styles@4.3.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/ansi-styles/4.3.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).

### argparse@2.0.1

- Terms: **Python-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/argparse/2.0.1).
- [package/LICENSE](third_party/licenses/de4d1f2d2ad5ad0cfd1657a106476b31cb5db5ef9d1ff842b237c0c81f0c8a23.txt).

### aria-query@5.3.2

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/aria-query/5.3.2).
- Declared author: Jesse Beach.
- [package/LICENSE](third_party/licenses/c8df456c7ccba74b959087dff494d4ac2a12dfb0400c08b46b2494a08a000567.txt).

### array-buffer-byte-length@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/array-buffer-byte-length/1.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/499507afc8a14166950bd5e445a8206d0b38fab61ea54e436b8bf2fa073cd59a.txt).

### array-includes@3.2.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/array-includes/3.2.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/210549bd75abec340599f291e5ecd95b9acd0d8a713543838ab42f6f462b16bc.txt).

### array.prototype.findlast@1.2.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/array.prototype.findlast/1.2.5).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/d6151cc698dc6a772e5b448069270a095488f3962aef0b11e78974e1e1587082.txt).

### array.prototype.findlastindex@1.2.6

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/array.prototype.findlastindex/1.2.6).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/d6151cc698dc6a772e5b448069270a095488f3962aef0b11e78974e1e1587082.txt).

### array.prototype.flat@1.3.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/array.prototype.flat/1.3.3).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/567b1f5e84afcfc97685f3c7fce4c7502e1ac7a91e79cf10980ecd6a9ad38583.txt).

### array.prototype.flatmap@1.3.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/array.prototype.flatmap/1.3.3).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/567b1f5e84afcfc97685f3c7fce4c7502e1ac7a91e79cf10980ecd6a9ad38583.txt).

### array.prototype.tosorted@1.1.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/array.prototype.tosorted/1.1.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/d6151cc698dc6a772e5b448069270a095488f3962aef0b11e78974e1e1587082.txt).

### arraybuffer.prototype.slice@1.0.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/arraybuffer.prototype.slice/1.0.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/a6c1514885935d6b699b7e6c1ab22e9312189a75a4e937d83f20749a67d0dbe7.txt).

### ast-types-flow@0.0.8

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/ast-types-flow/0.0.8).
- Declared author: kyldvs.
- [package/LICENSE](third_party/licenses/02293bba2170b45a1d8b49b52b695f7bd6f9005ed93f8f047dcededacaf2f9f4.txt).

### async-function@1.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/async-function/1.0.0).
- Declared author: Jordan Harbamd.
- [package/LICENSE](third_party/licenses/eab1e270ad6ecc6fdd64f9c149e019633fb6e59b2445002cb33d14f93092c42f.txt).

### available-typed-arrays@1.0.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/available-typed-arrays/1.0.7).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/6d0917530cf3b3dca12c1ab7798e4d38ad0a6798ecc1bd27849a3048ba91d265.txt).

### axe-core@4.14.0

- Terms: **MPL-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/axe-core/4.14.0).
- [package/LICENSE](third_party/licenses/af175b9d96ee93c21a036152e1b905b0b95304d4ae8c2c921c7609100ba8df7e.txt).
- [package/LICENSE-3RD-PARTY.txt](third_party/licenses/cadf92d5df0bf94bb4d74f906d5207f6198923e4f96aff0b6793d793f5f80e77.txt).

### axobject-query@4.1.0

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/axobject-query/4.1.0).
- Declared author: Jesse Beach.
- [package/LICENSE](third_party/licenses/c8df456c7ccba74b959087dff494d4ac2a12dfb0400c08b46b2494a08a000567.txt).

### balanced-match@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/balanced-match/1.0.2).
- Declared author: Julian Gruber.
- [package/LICENSE.md](third_party/licenses/a1bd5deadb6a06dd74efa852c1b8b23f63b67f2214fbe9c8bd591da51da69268.txt).

### balanced-match@4.0.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/balanced-match/4.0.4).
- [package/LICENSE.md](third_party/licenses/d408f38ffa3355c5faec517153295338892eb0f1ea43f57874bb23c6075979b5.txt).

### baseline-browser-mapping@2.11.33

- Terms: **Apache-2.0**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/baseline-browser-mapping/2.11.33).
- [package/LICENSE.txt](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### brace-expansion@1.1.21

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/brace-expansion/1.1.21).
- Declared author: Julian Gruber.
- [package/LICENSE](third_party/licenses/68f12f6e2c33688699249c01d8f9623c534da20aa71989c57b061b7bc1676d14.txt).

### brace-expansion@5.1.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/brace-expansion/5.1.2).
- [package/LICENSE](third_party/licenses/9c63a23124d68cd30cd316a94a1a0bca34f032786df6df69fc4b5f136bac8d2e.txt).

### braces@3.0.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/braces/3.0.3).
- Declared author: Jon Schlinkert.
- [package/LICENSE](third_party/licenses/35bdd8a44339719441900fb50fbefc5e2dca1ca662cbaed7a687de842c8b70f2.txt).

### browserslist@4.29.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/browserslist/4.29.4).
- Declared author: Andrey Sitnik.
- [package/LICENSE](third_party/licenses/21c2679a63d7699c0e644409e2f17d0adbc7a965003feb06b3ff4b833d21f722.txt).

### call-bind@1.0.9

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/call-bind/1.0.9).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/39c5ec504cf6bd5cd782a7c695828e09189df79f5d94840e4f08feb97b9fd416.txt).

### call-bind-apply-helpers@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/call-bind-apply-helpers/1.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### call-bound@1.0.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/call-bound/1.0.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### callsites@3.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/callsites/3.1.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).

### caniuse-lite@1.0.30001819

- Terms: **CC-BY-4.0**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/caniuse-lite/1.0.30001819).
- Declared author: Ben Briggs.
- [package/LICENSE](third_party/licenses/7e7170e3cebf88a9f60c7b8421418323c09304da1af4d5e90f4da1dc1c8a2661.txt).

### chalk@4.1.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/chalk/4.1.2).
- [package/license](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).

### client-only@0.0.1

- Terms: **MIT**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/client-only/0.0.1).
- [MIT-reference](third_party/licenses/b05785f9f18e6716bab63424b11454513b9943a222595b70411009202fc592b5.txt) — standard text reference; release declaration retained.
- Provenance: MIT metadata declaration; no upstream repository in release.

### color-convert@2.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/color-convert/2.0.1).
- Declared author: Heather Arthur.
- [package/LICENSE](third_party/licenses/119fee4adef95a6af980129b12bbc02ef32a0a75737cbdd31b6922c0db0050bc.txt).

### color-name@1.1.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/color-name/1.1.4).
- Declared author: DY.
- [package/LICENSE](third_party/licenses/9060d3e477a57e94563100d089ee07a1bf3342f149fd7366913abf2b4b54f04b.txt).

### concat-map@0.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/concat-map/0.0.1).
- Declared author: James Halliday.
- [package/LICENSE](third_party/licenses/435a6722c786b0a56fbe7387028f1d9d3f3a2d0fb615bb8fee118727c3f59b7b.txt).

### convert-source-map@2.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/convert-source-map/2.0.0).
- Declared author: Thorsten Lorenz.
- [package/LICENSE](third_party/licenses/0d22dfefcd138a157d8b68e1056e229ccdece6ca5a7153d38ee289983483c33d.txt).

### cross-spawn@7.1.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/cross-spawn/7.1.2).
- Declared author: André Cruz.
- [package/LICENSE](third_party/licenses/aaa78451b6fecd1b9c4594c796c133c0e90cad100372ff8bc6de615e9ef9adf1.txt).

### damerau-levenshtein@1.0.8

- Terms: **BSD-2-Clause**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/damerau-levenshtein/1.0.8).
- Declared author: The Spanish Inquisition.
- [package/LICENSE](third_party/licenses/8bcfa73a7b42b5c786a8a05291f9a5573a8d5f2446a956203c2e4c0e755d73b7.txt).

### data-view-buffer@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/data-view-buffer/1.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/b41d08bc3624d8c436fc80237d73ebb361985a67f4504bbcd703e5ca2b27254c.txt).

### data-view-byte-length@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/data-view-byte-length/1.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### data-view-byte-offset@1.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/data-view-byte-offset/1.0.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### debug@3.2.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/debug/3.2.7).
- Declared author: TJ Holowaychuk.
- [package/LICENSE](third_party/licenses/60d39459b26bab58e93f7f859e9709b5cfc50e7542293a0b94af5fd63fb58bdf.txt).

### debug@4.4.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/debug/4.4.3).
- Declared author: Josh Junon.
- [package/LICENSE](third_party/licenses/23eb8602cd5902bcfca56b23aa08e8672a809f5a12eaf8bb56abfa9d44e1a4fd.txt).

### deep-is@0.1.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/deep-is/0.1.4).
- Declared author: Thorsten Lorenz.
- [package/LICENSE](third_party/licenses/f2042f3634c4136d06b5139c9c6aefb81a3a462b514548bc1845953233dfba98.txt).

### define-data-property@1.1.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/define-data-property/1.1.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/b41d08bc3624d8c436fc80237d73ebb361985a67f4504bbcd703e5ca2b27254c.txt).

### define-properties@1.2.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/define-properties/1.2.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/210549bd75abec340599f291e5ecd95b9acd0d8a713543838ab42f6f462b16bc.txt).

### detect-libc@2.1.2

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/detect-libc/2.1.2).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/b40930bbcf80744c86c46a12bc9da056641d722716c378f5659b9e555ef833e1.txt).

### doctrine@2.1.0

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/doctrine/2.1.0).
- [package/LICENSE](third_party/licenses/5c272e206669b79ee20fa89fa8fa888d5b56186f16c55a5614753ad3412e2ae9.txt).
- [package/LICENSE.closure-compiler](third_party/licenses/cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30.txt).
- [package/LICENSE.esprima](third_party/licenses/0e74697a68cebdcd61502c30fe80ab7f9e341d995dcd452023654d57133534b1.txt).

### dunder-proto@1.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/dunder-proto/1.0.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/2b770a704c15de238c3f622b01b0044ddd60b49ee30608ea6991ebf19db7a7a1.txt).

### electron-to-chromium@1.5.464

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/electron-to-chromium/1.5.464).
- Declared author: Kilian Valkhof.
- [package/LICENSE](third_party/licenses/25ba5c59dad3e0dd8f9540beaa0f0a86a10e3aec35af5fdc8e88c5f6a5c0d8c6.txt).

### emoji-regex@9.2.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/emoji-regex/9.2.2).
- Declared author: Mathias Bynens.
- [package/LICENSE-MIT.txt](third_party/licenses/483acb265f182907d1caf6cff9c16c96f31325ed23792832cc5d8b12d5f88c8a.txt).

### es-abstract@1.24.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/es-abstract/1.24.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/210549bd75abec340599f291e5ecd95b9acd0d8a713543838ab42f6f462b16bc.txt).

### es-abstract-get@1.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/es-abstract-get/1.0.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5b06b483b5c8874fd4e977fedb335067a9e8f722fd45c46ed42797af9d37fbf3.txt).

### es-define-property@1.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/es-define-property/1.0.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### es-errors@1.3.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/es-errors/1.3.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### es-iterator-helpers@1.4.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/es-iterator-helpers/1.4.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/1a3aeb1f1398bd697d57c3c585faadf59d825aca6e3162cd7eeb72ff76eb2466.txt).

### es-object-atoms@1.1.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/es-object-atoms/1.1.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### es-set-tostringtag@2.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/es-set-tostringtag/2.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/1a3aeb1f1398bd697d57c3c585faadf59d825aca6e3162cd7eeb72ff76eb2466.txt).

### es-shim-unscopables@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/es-shim-unscopables/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/d90bf0a089da4cf43d644ed240a0b3825dcdb705e64e38371d56995a4cc9e4c5.txt).

### es-to-primitive@1.3.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/es-to-primitive/1.3.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### escalade@3.2.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/escalade/3.2.0).
- Declared author: Luke Edwards.
- [package/license](third_party/licenses/9a9edad7baae52622bddf3c15b2ef8a33d2c89f2d25408ad13e8a7481c6b0c97.txt).

### escape-string-regexp@4.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/escape-string-regexp/4.0.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).

### eslint@9.39.5

- Terms: **MIT**; direct / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint/9.39.5).
- Declared author: Nicholas C. Zakas.
- [package/LICENSE](third_party/licenses/3b6be04f862a077a4b97929dbf247299360824d9365f8603c263769303ace18c.txt).

### eslint-config-next@16.5.0

- Terms: **MIT**; direct / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-config-next/16.5.0).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### eslint-import-resolver-node@0.3.10

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-import-resolver-node/0.3.10).
- Declared author: Ben Mosher.
- [package/LICENSE](third_party/licenses/5f18604e74d2fd3405d4736e4d6e5820d089cc9ac351cbde1066f0864a087b60.txt).

### eslint-import-resolver-typescript@3.10.1

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-import-resolver-typescript/3.10.1).
- Declared author: Alex Gorbatchev.
- [package/LICENSE](third_party/licenses/cb38960320e8cc7c23e613bacbd5d84c9af46e6366e59f925071bf3787d5bc3d.txt).

### eslint-module-utils@2.14.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-module-utils/2.14.0).
- Declared author: Ben Mosher.
- [package/LICENSE](third_party/licenses/5f18604e74d2fd3405d4736e4d6e5820d089cc9ac351cbde1066f0864a087b60.txt).

### eslint-plugin-import@2.32.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-plugin-import/2.32.0).
- Declared author: Ben Mosher.
- [package/LICENSE](third_party/licenses/5f18604e74d2fd3405d4736e4d6e5820d089cc9ac351cbde1066f0864a087b60.txt).
- [package/memo-parser/LICENSE](third_party/licenses/5f18604e74d2fd3405d4736e4d6e5820d089cc9ac351cbde1066f0864a087b60.txt).

### eslint-plugin-jsx-a11y@6.10.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-plugin-jsx-a11y/6.10.2).
- Declared author: Ethan Cohen.
- [package/LICENSE.md](third_party/licenses/82b19019e25e266a310ef46800b3af726136a3cee79af8812dc83ca0b045afae.txt).

### eslint-plugin-react@7.37.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-plugin-react/7.37.5).
- Declared author: Yannick Croissant.
- [package/LICENSE](third_party/licenses/48b9925aeb237a8de7e9a020654979f937ba71a49a5b126326b0ed71f9600fb6.txt).

### eslint-plugin-react-hooks@7.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-plugin-react-hooks/7.1.1).
- [package/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).

### eslint-scope@8.4.0

- Terms: **BSD-2-Clause**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-scope/8.4.0).
- [package/LICENSE](third_party/licenses/d3a724e2ed749f172ff70b62a1d0631b7d4b0ea273782365a3464d4e2d6b6dbd.txt).

### eslint-visitor-keys@3.4.3

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-visitor-keys/3.4.3).
- Declared author: Toru Nagashima.
- [package/LICENSE](third_party/licenses/d8bf34ff6d190640a01e7704ad78253fc181bc128949d71273fbbaa12f33c0b4.txt).

### eslint-visitor-keys@4.2.1

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-visitor-keys/4.2.1).
- Declared author: Toru Nagashima.
- [package/LICENSE](third_party/licenses/d8bf34ff6d190640a01e7704ad78253fc181bc128949d71273fbbaa12f33c0b4.txt).

### eslint-visitor-keys@5.0.1

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/eslint-visitor-keys/5.0.1).
- Declared author: Toru Nagashima.
- [package/LICENSE](third_party/licenses/d8bf34ff6d190640a01e7704ad78253fc181bc128949d71273fbbaa12f33c0b4.txt).

### espree@10.4.0

- Terms: **BSD-2-Clause**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/espree/10.4.0).
- Declared author: Nicholas C. Zakas.
- [package/LICENSE](third_party/licenses/26c95937762a3dc17a3934a0a2773c70259ba4bf28dab713c225e4af8eb9d349.txt).

### esquery@1.7.0

- Terms: **BSD-3-Clause**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/esquery/1.7.0).
- Declared author: Joel Feenstra.
- [package/license.txt](third_party/licenses/ac68116ae73740de4190892f334992e449a124600924ec761e64319d3aac9e6e.txt).

### esrecurse@4.3.0

- Terms: **BSD-2-Clause**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/esrecurse/4.3.0).
- [package/README.md](third_party/licenses/a7007c78c9d9da690ef6cdb0e7a3427d05832edb00abd1f5a9882700d73be4ad.txt) — release attribution/readme.
- [package/esrecurse.js (license/attribution header)](third_party/licenses/f5928c2e80ca2fb0c64e8709946c1e25dbee92f4d9ec8309123426ef0a3f3a34.txt) — exact release code header.
- Provenance: release README declaration; upstream license file absent at release ref.

### estraverse@5.3.0

- Terms: **BSD-2-Clause**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/estraverse/5.3.0).
- [package/LICENSE.BSD](third_party/licenses/0e74697a68cebdcd61502c30fe80ab7f9e341d995dcd452023654d57133534b1.txt).

### esutils@2.0.3

- Terms: **BSD-2-Clause**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/esutils/2.0.3).
- [package/LICENSE.BSD](third_party/licenses/0e74697a68cebdcd61502c30fe80ab7f9e341d995dcd452023654d57133534b1.txt).

### fast-deep-equal@3.1.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/fast-deep-equal/3.1.3).
- Declared author: Evgeny Poberezkin.
- [package/LICENSE](third_party/licenses/7bf9b2de73a6b356761c948d0e9eeb4be6c1270bd04c79cd489c1e400ffdfc1a.txt).

### fast-glob@3.3.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/fast-glob/3.3.1).
- Declared author: Denis Malinochkin.
- [package/LICENSE](third_party/licenses/9363d160bf41d46d83901a5d24fc3fe2094c2afc17b4a2378914b273977ee2de.txt).

### fast-json-stable-stringify@2.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/fast-json-stable-stringify/2.1.0).
- Declared author: James Halliday.
- [package/LICENSE](third_party/licenses/a833d366242c298cf1b10263516572fb8dcbe68eb5072cdcac2b4546e2b4eb36.txt).

### fast-levenshtein@2.0.6

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/fast-levenshtein/2.0.6).
- Declared author: Ramesh Nair.
- [package/LICENSE.md](third_party/licenses/47dfaa11d4560faf9a9c043393656d4131ff4b750324c9d87fe14dea7aa877b2.txt).

### fastq@1.20.3

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/fastq/1.20.3).
- Declared author: Matteo Collina.
- [package/LICENSE](third_party/licenses/c3367f6d01a79d368fc4fbb41b3615fcd92f243d6597ab96742f6f976f9325af.txt).

### fdir@6.5.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/fdir/6.5.0).
- Declared author: thecodrr.
- [package/LICENSE](third_party/licenses/9a39f2aadab11a3697edd668ff2d8ad885b649737b7ab4d3bf12b34e5ada0c86.txt).

### file-entry-cache@8.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/file-entry-cache/8.0.0).
- Declared author: Jared Wray.
- [package/LICENSE](third_party/licenses/750315e157c49f551560b05004c439ad6a3b41caf03847dfec9aad8c81d2501f.txt).

### fill-range@7.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/fill-range/7.1.1).
- Declared author: Jon Schlinkert.
- [package/LICENSE](third_party/licenses/35bdd8a44339719441900fb50fbefc5e2dca1ca662cbaed7a687de842c8b70f2.txt).

### find-up@5.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/find-up/5.0.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).

### flat-cache@4.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/flat-cache/4.0.1).
- Declared author: Jared Wray.
- [package/LICENSE](third_party/licenses/47bb0c0aaf5c075e11acfaed88f890b6a12740bd7c771d449f7b6934f6c5a229.txt).

### flatted@3.4.4

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/flatted/3.4.4).
- Declared author: Andrea Giammarchi.
- [package/LICENSE](third_party/licenses/148718606d34f467fd08a2176bb4c1ab275f999576f779368503d8d3e3642861.txt).

### for-each@0.3.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/for-each/0.3.5).
- Declared author: Raynos.
- [package/LICENSE](third_party/licenses/c88d22f013838502db82496d270bb584805a1b64fb9c2765ec89ba09c59f5059.txt).

### function-bind@1.1.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/function-bind/1.1.2).
- Declared author: Raynos.
- [package/LICENSE](third_party/licenses/916586c760c1cb1092a9e1eeb94b129507a2e9342ebe609196ba69c6a8655ccc.txt).

### function.prototype.name@1.2.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/function.prototype.name/1.2.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/acfaf437865d82f0fa9b9cdcae8b550bed8d011adaa5b42d973191caf99f62a8.txt).

### functions-have-names@1.2.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/functions-have-names/1.2.3).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/cfc3f455254c0af0655cc3ff46a41ed644b67599f6043346169d285bf2b3cf3b.txt).

### generator-function@2.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/generator-function/2.0.1).
- Declared author: Jordan Harbamd.
- [package/LICENSE.md](third_party/licenses/1ac0263302bfb8eedc54a10a44175b0df51419306d5bc1539bfd7a7da121bd08.txt).

### gensync@1.0.0-beta.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/gensync/1.0.0-beta.2).
- Declared author: Logan Smyth.
- [package/LICENSE](third_party/licenses/e3a956681ee067f971ac413994171b3d90ca801ec6324e76c9c55366cfe31cb0.txt).

### get-intrinsic@1.3.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/get-intrinsic/1.3.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/39c5ec504cf6bd5cd782a7c695828e09189df79f5d94840e4f08feb97b9fd416.txt).

### get-proto@1.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/get-proto/1.0.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/be46ce1e3b0479af9ce82d22b465a6d7d2ff084fca0aaf3d54172da2b5eb5781.txt).

### get-symbol-description@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/get-symbol-description/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/e2560e002e13281578c75c850061d9255c33d16d732939e8c2db64c2506642fa.txt).

### get-tsconfig@4.14.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/get-tsconfig/4.14.3).
- Declared author: Hiroki Osame.
- [package/LICENSE](third_party/licenses/10c904a49af44409b073532e45a53fd4df19bdf26eaf9afc7917258c2b354382.txt).

### glisse@1.0.1

- Terms: **MIT**; direct / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/glisse/1.0.1).
- Declared author: Kelvin Zhang.
- [package/LICENSE](third_party/licenses/4fcead1e6b34b82b09d371837c43d1215264e7c433386a5099d909a3bea4c463.txt).

### glob-parent@5.1.2

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/glob-parent/5.1.2).
- Declared author: Gulp Team.
- [package/LICENSE](third_party/licenses/2c46f1325bd3822a33c1e2c1e49c18d13127ac00f9c8b3b79196c7a126f73cd9.txt).

### glob-parent@6.0.2

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/glob-parent/6.0.2).
- Declared author: Gulp Team.
- [package/LICENSE](third_party/licenses/fc68eb8f1c8e1d6b8be50f3c177927e24791cae7dc251e6253a012f37926a30c.txt).

### globals@14.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/globals/14.0.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).

### globals@16.4.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/globals/16.4.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).

### globalthis@1.0.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/globalthis/1.0.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/acfaf437865d82f0fa9b9cdcae8b550bed8d011adaa5b42d973191caf99f62a8.txt).

### gopd@1.2.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/gopd/1.2.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/d90bf0a089da4cf43d644ed240a0b3825dcdb705e64e38371d56995a4cc9e4c5.txt).

### has-bigints@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/has-bigints/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/cfc3f455254c0af0655cc3ff46a41ed644b67599f6043346169d285bf2b3cf3b.txt).

### has-flag@4.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/has-flag/4.0.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).

### has-property-descriptors@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/has-property-descriptors/1.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/0f0ca96f50793990031ebc488a38f7292ff70bce8ab6a8e5eeda674abc32ccdf.txt).

### has-proto@1.2.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/has-proto/1.2.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/0f0ca96f50793990031ebc488a38f7292ff70bce8ab6a8e5eeda674abc32ccdf.txt).

### has-symbols@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/has-symbols/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/206c1adcf206dc0031b11232f5b054ec5f1662407ab1ca415247921cab2068ab.txt).

### has-tostringtag@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/has-tostringtag/1.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/e2560e002e13281578c75c850061d9255c33d16d732939e8c2db64c2506642fa.txt).

### hasown@2.0.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/hasown/2.0.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/bf9b0d665be2a689851eea667ca9f42066ea1d903b38349c51e6a44b2577680a.txt).

### hermes-estree@0.25.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/hermes-estree/0.25.1).
- [package/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).

### hermes-parser@0.25.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/hermes-parser/0.25.1).
- [package/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).

### ignore@5.3.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/ignore/5.3.2).
- Declared author: kael.
- [package/LICENSE-MIT](third_party/licenses/542e7521fab287d3d2ea83e0145692c7d82ea81b28f141be6686364929d33079.txt).

### ignore@7.0.17

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/ignore/7.0.17).
- Declared author: kael.
- [package/LICENSE-MIT](third_party/licenses/542e7521fab287d3d2ea83e0145692c7d82ea81b28f141be6686364929d33079.txt).

### import-fresh@3.3.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/import-fresh/3.3.1).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).

### imurmurhash@0.1.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/imurmurhash/0.1.4).
- Declared author: Jens Taylor.
- [package/README.md](third_party/licenses/4491517f7deb68d0b2a3bb590e785e276a60f12448447a9650d0bd50161a101c.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/fa0943ddcaa857d901a9eb92254d89876297ecdfbc884d294a927df08ebcbbe8.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### internal-slot@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/internal-slot/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/cfc3f455254c0af0655cc3ff46a41ed644b67599f6043346169d285bf2b3cf3b.txt).

### is-array-buffer@3.0.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-array-buffer/3.0.5).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/b505862c2bf0b38f98a4629efe0d17fb87690cbd35a9f3ae95d2fd769d7cea23.txt).

### is-async-function@2.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-async-function/2.1.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/36571397680e083211d7968a24f46e31cb75df18d4c03fe48896ee1367119fe8.txt).

### is-bigint@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-bigint/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/971e376febf7afbcceab6857e243f2ccb3ea88f520b68c324af15a28171f5de3.txt).

### is-boolean-object@1.2.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-boolean-object/1.2.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### is-bun-module@2.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-bun-module/2.0.0).
- Declared author: SunsetTechuila.
- [package/LICENSE](third_party/licenses/23be162f49a71303550328e2f179b90a91f323f81169dae6f89d7ebbdf431750.txt).

### is-callable@1.2.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-callable/1.2.7).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### is-core-module@2.17.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-core-module/2.17.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/b72e6eda98357d0361959094e4ab2e42c444602d30c4e6d141c96fc9f1063195.txt).

### is-data-view@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-data-view/1.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/166ffde0aa2773f509ba6edb3d0716602e076eb1cb1b21ae50b8262641af13b3.txt).

### is-date-object@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-date-object/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### is-document.all@1.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-document.all/1.0.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/492328129d2df31681bd85ebc673ebadb6017bcbc7a494e2eaf475eefc0e6d24.txt).

### is-extglob@2.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-extglob/2.1.1).
- Declared author: Jon Schlinkert.
- [package/LICENSE](third_party/licenses/73b5283588baa142c5baaef5f56d3e8fdea7a30b214e8c5737e87640f882453a.txt).

### is-finalizationregistry@1.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-finalizationregistry/1.1.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/6d0917530cf3b3dca12c1ab7798e4d38ad0a6798ecc1bd27849a3048ba91d265.txt).

### is-generator-function@1.1.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-generator-function/1.1.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/dc0fe5a22d9336f345ee984f9bf56f11f22877a3aa5fd16a1db9a8ca0e23a5d1.txt).

### is-glob@4.0.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-glob/4.0.3).
- Declared author: Jon Schlinkert.
- [package/LICENSE](third_party/licenses/4cd903859549d4b20b571041f96dfae1136ed079c476126268f9d7cc1b611150.txt).

### is-map@2.0.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-map/2.0.3).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5a26e47b9d7020848f061bcad66f8e73cab95f529dab5c02588b21e57c4f876c.txt).

### is-negative-zero@2.0.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-negative-zero/2.0.3).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/dc0fe5a22d9336f345ee984f9bf56f11f22877a3aa5fd16a1db9a8ca0e23a5d1.txt).

### is-number@7.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-number/7.0.0).
- Declared author: Jon Schlinkert.
- [package/LICENSE](third_party/licenses/35bdd8a44339719441900fb50fbefc5e2dca1ca662cbaed7a687de842c8b70f2.txt).

### is-number-object@1.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-number-object/1.1.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### is-regex@1.2.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-regex/1.2.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/dc0fe5a22d9336f345ee984f9bf56f11f22877a3aa5fd16a1db9a8ca0e23a5d1.txt).

### is-set@2.0.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-set/2.0.3).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5a26e47b9d7020848f061bcad66f8e73cab95f529dab5c02588b21e57c4f876c.txt).

### is-shared-array-buffer@1.0.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-shared-array-buffer/1.0.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/e2560e002e13281578c75c850061d9255c33d16d732939e8c2db64c2506642fa.txt).

### is-string@1.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-string/1.1.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### is-symbol@1.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-symbol/1.1.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### is-typed-array@1.1.15

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-typed-array/1.1.15).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### is-weakmap@2.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-weakmap/2.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5a26e47b9d7020848f061bcad66f8e73cab95f529dab5c02588b21e57c4f876c.txt).

### is-weakref@1.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-weakref/1.1.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/6d0917530cf3b3dca12c1ab7798e4d38ad0a6798ecc1bd27849a3048ba91d265.txt).

### is-weakset@2.0.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/is-weakset/2.0.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5a26e47b9d7020848f061bcad66f8e73cab95f529dab5c02588b21e57c4f876c.txt).

### isarray@2.0.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/isarray/2.0.5).
- Declared author: Julian Gruber.
- [package/LICENSE](third_party/licenses/68f12f6e2c33688699249c01d8f9623c534da20aa71989c57b061b7bc1676d14.txt).

### isexe@2.0.0

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/isexe/2.0.0).
- Declared author: Isaac Z. Schlueter.
- [package/LICENSE](third_party/licenses/4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b.txt).

### iterator.prototype@1.1.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/iterator.prototype/1.1.5).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/d90bf0a089da4cf43d644ed240a0b3825dcdb705e64e38371d56995a4cc9e4c5.txt).

### js-tokens@4.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/js-tokens/4.0.0).
- Declared author: Simon Lydell.
- [package/LICENSE](third_party/licenses/2213d91c606205c71eb051a199478cdc2adde945893404d7f1421436dd6d5cc1.txt).

### js-yaml@4.3.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/js-yaml/4.3.2).
- Declared author: Vladimir Zapparov.
- [package/LICENSE](third_party/licenses/a07bc24468b9654ce76a547d47a2db282d07733b715db4c73a98bd63961f9550.txt).

### jsesc@3.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/jsesc/3.1.0).
- Declared author: Mathias Bynens.
- [package/LICENSE-MIT.txt](third_party/licenses/483acb265f182907d1caf6cff9c16c96f31325ed23792832cc5d8b12d5f88c8a.txt).

### json-buffer@3.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/json-buffer/3.0.1).
- Declared author: Dominic Tarr.
- [package/LICENSE](third_party/licenses/730f0dbd825a0a9e01c2fa5976078f68a8e6bab8dfc3d65689d981c760e5279d.txt).

### json-schema-traverse@0.4.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/json-schema-traverse/0.4.1).
- Declared author: Evgeny Poberezkin.
- [package/LICENSE](third_party/licenses/7bf9b2de73a6b356761c948d0e9eeb4be6c1270bd04c79cd489c1e400ffdfc1a.txt).

### json-stable-stringify-without-jsonify@1.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/json-stable-stringify-without-jsonify/1.0.1).
- Declared author: James Halliday.
- [package/LICENSE](third_party/licenses/435a6722c786b0a56fbe7387028f1d9d3f3a2d0fb615bb8fee118727c3f59b7b.txt).

### json5@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/json5/1.0.2).
- Declared author: Aseem Kishore.
- [package/LICENSE.md](third_party/licenses/53e59feb13058722d977c699eb0407c7bce2f93c949b681bbd2ff31698535927.txt).

### json5@2.2.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/json5/2.2.3).
- Declared author: Aseem Kishore.
- [package/LICENSE.md](third_party/licenses/53e59feb13058722d977c699eb0407c7bce2f93c949b681bbd2ff31698535927.txt).

### jsx-ast-utils@3.3.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/jsx-ast-utils/3.3.5).
- Declared author: Ethan Cohen.
- [package/LICENSE.md](third_party/licenses/82b19019e25e266a310ef46800b3af726136a3cee79af8812dc83ca0b045afae.txt).

### keyv@4.5.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/keyv/4.5.4).
- Declared author: Jared Wray.
- [package/README.md](third_party/licenses/6c1295e188b1c1824732e0edf13ff9cc360c801096dc582d2b727a40ad12109e.txt) — release attribution/readme.
- [package/src/index.d.ts](third_party/licenses/0b3c71183bcab8b0a2842399e267b075eb4e0da5c4e65c383e8243f94938f910.txt) — release attribution/readme.
- [MIT-reference](third_party/licenses/b05785f9f18e6716bab63424b11454513b9943a222595b70411009202fc592b5.txt) — standard text reference; release declaration retained.
- Provenance: release README declaration; upstream license file absent at release ref.

### language-subtag-registry@0.3.23

- Terms: **CC0-1.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/language-subtag-registry/0.3.23).
- [package/README.md](third_party/licenses/98daea92387ea6066cff42edf7a3bd4c1a2d2b148082eaca91c85afdc1c3392f.txt) — release attribution/readme.
- [CC0-reference](third_party/licenses/a2010f343487d3f7618affe54f789f5487602331c0a8d03f49e9a7c547cf0499.txt) — standard text reference; release declaration retained.
- Provenance: release README declaration; upstream license file absent at release ref.

### language-tags@1.0.9

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/language-tags/1.0.9).
- Declared author: Matthew Caruana Galizia.
- [package/README.md](third_party/licenses/53598f8f8440708d14c85396cb53213682b8018fc19151323e5a621102527adb.txt) — release attribution/readme.
- [MIT-reference](third_party/licenses/b05785f9f18e6716bab63424b11454513b9943a222595b70411009202fc592b5.txt) — standard text reference; release declaration retained.
- [package/lib/index.js (license/attribution header)](third_party/licenses/51fd0c7a8ea7192b24927375ad7338e154cc25cacbcc31402caacbb7a3ac67d5.txt) — exact release code header.
- [package/lib/Subtag.js (license/attribution header)](third_party/licenses/51fd0c7a8ea7192b24927375ad7338e154cc25cacbcc31402caacbb7a3ac67d5.txt) — exact release code header.
- [package/lib/Tag.js (license/attribution header)](third_party/licenses/51fd0c7a8ea7192b24927375ad7338e154cc25cacbcc31402caacbb7a3ac67d5.txt) — exact release code header.
- Provenance: release README declaration; upstream license file absent at release ref.

### levn@0.4.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/levn/0.4.1).
- Declared author: George Zahariev.
- [package/LICENSE](third_party/licenses/b9eb082c39fe245e38793699074c394c43a722c51fce031c3c165cb92a31035c.txt).

### locate-path@6.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/locate-path/6.0.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).

### lodash.merge@4.6.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/lodash.merge/4.6.2).
- Declared author: John-David Dalton.
- [package/LICENSE](third_party/licenses/f71e8ed126b46346494aad5486874cd8f0aafe95092ed67d2e3cb6110f939abc.txt).

### loose-envify@1.4.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/loose-envify/1.4.0).
- Declared author: Andres Suarez.
- [package/LICENSE](third_party/licenses/4eb7543b08d955a6d23fcc224601d43ff566e775be918805e26210d7f6eb4893.txt).

### lru-cache@5.1.1

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/lru-cache/5.1.1).
- Declared author: Isaac Z. Schlueter.
- [package/LICENSE](third_party/licenses/4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b.txt).

### math-intrinsics@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/math-intrinsics/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/2b770a704c15de238c3f622b01b0044ddd60b49ee30608ea6991ebf19db7a7a1.txt).

### merge2@1.4.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/merge2/1.4.1).
- [package/LICENSE](third_party/licenses/b2590e53ea6e050512c3993bfc746c394bbba9242fd6909245201bdc1dc6862a.txt).

### micromatch@4.0.8

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/micromatch/4.0.8).
- Declared author: Jon Schlinkert.
- [package/LICENSE](third_party/licenses/35bdd8a44339719441900fb50fbefc5e2dca1ca662cbaed7a687de842c8b70f2.txt).

### minimatch@11.0.10

- Terms: **BlueOak-1.0.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/minimatch/11.0.10).
- Declared author: Isaac Z. Schlueter.
- [package/LICENSE.md](third_party/licenses/2c7c5d22ed5a8ee968c64757710979afcd77438c48b4a265b94e615babd8a901.txt).

### minimatch@3.1.5

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/minimatch/3.1.5).
- Declared author: Isaac Z. Schlueter.
- [package/LICENSE](third_party/licenses/4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b.txt).

### minimist@1.2.8

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/minimist/1.2.8).
- Declared author: James Halliday.
- [package/LICENSE](third_party/licenses/435a6722c786b0a56fbe7387028f1d9d3f3a2d0fb615bb8fee118727c3f59b7b.txt).

### ms@2.1.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/ms/2.1.3).
- [package/license.md](third_party/licenses/1662fae9b5314d11cf51284e2dcd1f006a354f7343f08712a730fcff9a359801.txt).

### nanoid@3.3.20

- Terms: **MIT**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/nanoid/3.3.20).
- Declared author: Andrey Sitnik.
- [package/LICENSE](third_party/licenses/da4db1480d9beea3483a2eda5c53b22238d0827d57da162b48f122e04d2d9987.txt).

### napi-postinstall@0.3.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/napi-postinstall/0.3.7).
- Declared author: JounQin <admin@1stg.me> (https://www.1stG.me).
- [package/LICENSE](third_party/licenses/6b2ba6ac4aa455c1f4254e882e3ab425260726d60239d1f03ee9429935643aa9.txt).

### natural-compare@1.4.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/natural-compare/1.4.0).
- Declared author: Lauri Rooden.
- [package/README.md](third_party/licenses/e9cde54ec3b25273b798bfdd65777ce7205b2dc487b471e36d98d041b4414d30.txt) — release attribution/readme.
- [MIT-reference](third_party/licenses/b05785f9f18e6716bab63424b11454513b9943a222595b70411009202fc592b5.txt) — standard text reference; release declaration retained.
- [package/index.js (license/attribution header)](third_party/licenses/377291299f02236e817059fffcc70b8f2b0bb7bdeacf2cbc6db11cabf37fe2f9.txt) — exact release code header.
- Provenance: release README declaration; upstream license file absent at release ref.

### next@16.5.0

- Terms: **MIT**; direct / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/next/16.5.0).
- [package/dist/compiled/@babel/runtime/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).
- [package/dist/compiled/@hapi/accept/LICENSE](third_party/licenses/1ec1b2be10575c4edcd1130bfbc9a410d7a77b4b9756f2471f7f54f8d507f9d6.txt).
- [package/dist/compiled/@mswjs/interceptors/ClientRequest/LICENSE](third_party/licenses/bb3a5cb8fb224f632970e31425348f556f7a83b165d5384ea5e142575f5c412e.txt).
- [package/dist/compiled/@napi-rs/triples/LICENSE](third_party/licenses/7b34e99bc43641767fded49f7f03563ffd50c689b1f3b0d50700b4727bc4ae24.txt).
- [package/dist/compiled/@opentelemetry/api/LICENSE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).
- [package/dist/compiled/@vercel/blob/LICENSE](third_party/licenses/2b6fc3f4a995e6ad29f4e2ed8881a32979058b8d6557efaa6d86b7e985849f40.txt).
- [package/dist/compiled/@vercel/detect-agent/LICENSE](third_party/licenses/b070d77bfb2c52a1dd6996de0ce5f64c49a0ca55c889b163a963ddf5cb001ee2.txt).
- [package/dist/compiled/@vercel/nft/LICENSE](third_party/licenses/795bc7e48204c9c50d6c3f03484bb9ce6472164ba86ee6342d4c88e4591970ce.txt).
- [package/dist/compiled/@vercel/og/LICENSE](third_party/licenses/1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5.txt).
- [package/dist/compiled/@vercel/og/satori/LICENSE](third_party/licenses/1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5.txt).
- [package/dist/compiled/@vercel/routing-utils/LICENSE](third_party/licenses/b070d77bfb2c52a1dd6996de0ce5f64c49a0ca55c889b163a963ddf5cb001ee2.txt).
- [package/dist/compiled/acorn/LICENSE](third_party/licenses/76a876cf886ff9be2a8b5e2e86514fed06223c8c9f0c1e9ee9606e93841e00b7.txt).
- [package/dist/compiled/anser/LICENSE](third_party/licenses/6d2abc90a426cf65bbf84f7cedf9487f7ff86a3daf0e130b335a45c112f040d0.txt).
- [package/dist/compiled/assert/LICENSE](third_party/licenses/6239c6144c31e58cf925c34483606969c555574d64ffa96518ab5d7f45c75d43.txt).
- [package/dist/compiled/async-retry/LICENSE](third_party/licenses/8cec82f7beeab8459fa6165c973f5cd6f89aceea7a07de0aa8fc30a9dd339a05.txt).
- [package/dist/compiled/async-sema/LICENSE](third_party/licenses/291ff3e2bd22891edef553930da53ba64adf79d83f0bd1c5b7f6fe9727526b37.txt).
- [package/dist/compiled/babel/LICENSE](third_party/licenses/117da2af0d4ce0fe1c8e19b5cff9dcd806adf973d328d27b11d4448c4ff24f76.txt).
- [package/dist/compiled/browserify-zlib/LICENSE](third_party/licenses/ddd770379e07bf0574dfaa4485be80a23b3248b36d09f33ec79276c09b829daf.txt).
- [package/dist/compiled/browserslist/LICENSE](third_party/licenses/f25bf9bf3ae8984bcd43bf7fb8f78e7eec8d577081fb8d0989cfa7c67ecebb8e.txt).
- [package/dist/compiled/buffer/LICENSE](third_party/licenses/06bafa45fdad2579ba0e43b0c9b2c6290287c99c4203c300254a462b38a307f6.txt).
- [package/dist/compiled/busboy/LICENSE](third_party/licenses/9f75981e6039d13bf2e591c59e9c89a2641ca605fde59ba78974b11553f6c148.txt).
- [package/dist/compiled/bytes/LICENSE](third_party/licenses/e3b44af066615de2ea48d18d852d0762f18c0b2efcea714fa48a6f729d405b85.txt).
- [package/dist/compiled/ci-info/LICENSE](third_party/licenses/25bd22427e27b0d3f1c3da2670bb44b622bcced22ebdf4777d5488ac129370a1.txt).
- [package/dist/compiled/cli-select/LICENSE](third_party/licenses/a8e260b5b60eb27746ff2c5967489e6878c5a6ba99400cbec84c89a9b49a46ca.txt).
- [package/dist/compiled/commander/LICENSE](third_party/licenses/04512a63dce4d2d506ad612dc0bd7681ccf6e3655f7b6eaef7dfac8323d1ec0b.txt).
- [package/dist/compiled/comment-json/LICENSE](third_party/licenses/9dbd86998d3cdafc1d8c298aea636146568d05d429b81386e60cfce11e6cedb6.txt).
- [package/dist/compiled/compression/LICENSE](third_party/licenses/23d466b1b134b415b66fa50c6526b4cf3e7b9258554da88d3abb371721e7ce68.txt).
- [package/dist/compiled/conf/LICENSE](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).
- [package/dist/compiled/content-disposition/LICENSE](third_party/licenses/bd47ce7b88c7759630d1e2b9fcfa170a0f1fde522be09e13fb1581a79d090400.txt).
- [package/dist/compiled/content-type/LICENSE](third_party/licenses/257aed98914108e91a337912727b6a802eef218248507f74b76faffaff517a38.txt).
- [package/dist/compiled/cookie/LICENSE](third_party/licenses/fe9538ec27e7fb9bfbcc05c97bc5087a2a25a7caf4ad7e6bc99fbcbf1a37e6ce.txt).
- [package/dist/compiled/cross-spawn/LICENSE](third_party/licenses/aaa78451b6fecd1b9c4594c796c133c0e90cad100372ff8bc6de615e9ef9adf1.txt).
- [package/dist/compiled/crypto-browserify/LICENSE](third_party/licenses/85ffe14f4e9faba3d71dd8344d41e823624545598d6d6b987aa01dc32e231686.txt).
- [package/dist/compiled/debug/LICENSE](third_party/licenses/60d39459b26bab58e93f7f859e9709b5cfc50e7542293a0b94af5fd63fb58bdf.txt).
- [package/dist/compiled/devalue/LICENSE](third_party/licenses/e399db7e952e45cae84f1b53d72ba8dbad2daaa7ab8cd1f0ab72fea5ab73b225.txt).
- [package/dist/compiled/domain-browser/LICENSE](third_party/licenses/fc06db8dd5e7840db84ab328d9f58bdb91a56fbbf045bb977c11fcd07e2d8e3e.txt).
- [package/dist/compiled/edge-runtime/LICENSE](third_party/licenses/e4f76a7a19ef2989dd79339bd3abf8afcf1d6f065e5a10c76c19415ffd727eb3.txt).
- [package/dist/compiled/events/LICENSE](third_party/licenses/631987b7616a325a5b97566c232418481ddf7dbb5ecadefb991e791876cc2599.txt).
- [package/dist/compiled/fast-jwt/LICENSE](third_party/licenses/9592377807fad09c3c1d7210d2e36db54c55e1e4cf2077497063c78e0b9a218b.txt).
- [package/dist/compiled/find-up/LICENSE](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).
- [package/dist/compiled/fresh/LICENSE](third_party/licenses/a0ec0dab16b3666f24950f86d257930ac2ad475557b4bfe245620e0817d8a45d.txt).
- [package/dist/compiled/glob/LICENSE](third_party/licenses/6236fa0b88a4a0cce3dda0367979491b2052b3c8d6b1c10b3668de083e86a7f0.txt).
- [package/dist/compiled/gzip-size/LICENSE](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).
- [package/dist/compiled/hash.js/sha256/LICENSE](third_party/licenses/7261b3ab93df04c6d8f3398f87275d28f0e87d88cbd0033b788fb50402de03c5.txt).
- [package/dist/compiled/https-browserify/LICENSE](third_party/licenses/ff151c00207c908581639851dd8504ce4255be0650b2b236edec2aa90342b0cd.txt).
- [package/dist/compiled/httpxy/LICENSE](third_party/licenses/4249bd020d1b5c503d20a196c1b686b3bdebcd1c7ac06909c546d9624c64f79b.txt).
- [package/dist/compiled/icss-utils/LICENSE](third_party/licenses/b2b54c738525e98cc42d4a1c239c9d8421507816acce98950e81d0943daae68e.txt).
- [package/dist/compiled/ignore-loader/LICENSE](third_party/licenses/62ba766e9b50f9b175b0229f4ea03e93730c9180408acec50dd617e9ae1fa059.txt).
- [package/dist/compiled/image-size/LICENSE](third_party/licenses/3109783dad7527b490aabc49c3cb148573c19b41b843e70cf9388a93f3d7fccd.txt).
- [package/dist/compiled/ipaddr.js/LICENSE](third_party/licenses/62568a2d1337b77171ecca9db10579163446de1ba6151678e81f06cdc199971b.txt).
- [package/dist/compiled/is-animated/LICENSE](third_party/licenses/cf44b6617904cbdfb4938b2096eed5250297d9b5f6ecb472274a9ae7e746d0a2.txt).
- [package/dist/compiled/is-docker/LICENSE](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).
- [package/dist/compiled/is-wsl/LICENSE](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).
- [package/dist/compiled/json5/LICENSE](third_party/licenses/53e59feb13058722d977c699eb0407c7bce2f93c949b681bbd2ff31698535927.txt).
- [package/dist/compiled/loader-runner/LICENSE](third_party/licenses/498d39c83164cf8de195090f5564fc0308ab271344ca2f95484a7f1020952d00.txt).
- [package/dist/compiled/loader-utils2/LICENSE](third_party/licenses/9068a8782d2fb4c6e432cfa25334efa56f722822180570802bf86e71b6003b1e.txt).
- [package/dist/compiled/loader-utils3/LICENSE](third_party/licenses/9068a8782d2fb4c6e432cfa25334efa56f722822180570802bf86e71b6003b1e.txt).
- [package/dist/compiled/lodash.curry/LICENSE](third_party/licenses/ffd8b33b354585f4ce119f19c53728281e48a97b074491eb6bf6d5c5ff305272.txt).
- [package/dist/compiled/lru-cache/LICENSE](third_party/licenses/451ec07eeb9c4e1b86de9abdaa426462a8be48f887ec7421cf0bbb9c769555ab.txt).
- [package/dist/compiled/mini-css-extract-plugin/LICENSE](third_party/licenses/9068a8782d2fb4c6e432cfa25334efa56f722822180570802bf86e71b6003b1e.txt).
- [package/dist/compiled/nanoid/LICENSE](third_party/licenses/da4db1480d9beea3483a2eda5c53b22238d0827d57da162b48f122e04d2d9987.txt).
- [package/dist/compiled/native-url/LICENSE](third_party/licenses/cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30.txt).
- [package/dist/compiled/neo-async/LICENSE](third_party/licenses/811238ba7d85f6fe6b820703a32f92705bcf77bc352ddc3476783491c64a129a.txt).
- [package/dist/compiled/node-html-parser/LICENSE](third_party/licenses/0ead0447803ff6309295e79c4068d21917d476e856e7e368c44885d9d3af17dd.txt).
- [package/dist/compiled/ora/LICENSE](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).
- [package/dist/compiled/os-browserify/LICENSE](third_party/licenses/d25d1d6d28c35cb6f358e2833e405c4e53fec2fa24d156323ddea5cd438d3407.txt).
- [package/dist/compiled/p-limit/LICENSE](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).
- [package/dist/compiled/p-queue/LICENSE](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).
- [package/dist/compiled/path-browserify/LICENSE](third_party/licenses/a22b9d5763f574e5db347c30acc0b33eaf4846767c03d2e27d012e864e79a824.txt).
- [package/dist/compiled/path-to-regexp/LICENSE](third_party/licenses/4eeb3271453a891df609e5a9f4ee79a68307f730c13417a3bfeffa604ac8cf25.txt).
- [package/dist/compiled/picomatch/LICENSE](third_party/licenses/d0cd141b0c322fded5dfad1d4645bb2fedfc05b7321fe1009469638190d59ef9.txt).
- [package/dist/compiled/postcss-flexbugs-fixes/LICENSE](third_party/licenses/f26c92c1c16e78c6b1f7474792f7195b7abc851caccb4a73dcc5b3c31efc7321.txt).
- [package/dist/compiled/postcss-modules-extract-imports/LICENSE](third_party/licenses/9e534cfb7f7ae1300e16fe1ee7d203fdfe707dc932429c37246f747c3699ee14.txt).
- [package/dist/compiled/postcss-modules-local-by-default/LICENSE](third_party/licenses/dd40f37957ddcb6a6157f40b677d6f43697583f956144fbce25443e35630453e.txt).
- [package/dist/compiled/postcss-modules-scope/LICENSE](third_party/licenses/7774c8c4a3f750b294b416818062201a404fc2d6c8756d8b89a1688e24b5d5a7.txt).
- [package/dist/compiled/postcss-modules-values/LICENSE](third_party/licenses/7774c8c4a3f750b294b416818062201a404fc2d6c8756d8b89a1688e24b5d5a7.txt).
- [package/dist/compiled/postcss-preset-env/LICENSE](third_party/licenses/597756adcb51f243ef4fb386920377f61d012ace0904364e1a8ee9aaec6afc84.txt).
- [package/dist/compiled/postcss-safe-parser/LICENSE](third_party/licenses/c4630ac8b89cb317ac5bdd60ac5e4e185eab9bd5151a0c7b3afa41aa83d7ec9b.txt).
- [package/dist/compiled/postcss-scss/LICENSE](third_party/licenses/c4630ac8b89cb317ac5bdd60ac5e4e185eab9bd5151a0c7b3afa41aa83d7ec9b.txt).
- [package/dist/compiled/postcss-value-parser/LICENSE](third_party/licenses/3687447039151857a6ba378db062172c7f33d4aa70a615c87a43a9c50e990485.txt).
- [package/dist/compiled/process/LICENSE](third_party/licenses/59a400d04c5078579acc27ddd6452c1bdf763f9506e01364700935fbb1a7c91b.txt).
- [package/dist/compiled/querystring-es3/LICENSE](third_party/licenses/cb72d9714ddc21e758d63f423be0caddf909d23ccbb10a2f5201a870818e4f57.txt).
- [package/dist/compiled/raw-body/LICENSE](third_party/licenses/c8e6bca7230689d536a3bd7158f66e9c4f89f95d0748743a0370ac229e9023ad.txt).
- [package/dist/compiled/react-dom-experimental/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/react-dom/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/react-experimental/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/react-is/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/react-refresh/LICENSE](third_party/licenses/52412d7bc7ce4157ea628bbaacb8829e0a9cb3c58f57f99176126bc8cf2bfc85.txt).
- [package/dist/compiled/react-server-dom-turbopack-experimental/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/react-server-dom-turbopack/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/react-server-dom-webpack-experimental/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/react-server-dom-webpack/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/react/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/regenerator-runtime/LICENSE](third_party/licenses/51887a3d47051ac2fce1210562e5b9fe0830a8a8fabeb272c2d586eeb18a05fd.txt).
- [package/dist/compiled/safe-stable-stringify/LICENSE](third_party/licenses/3a6d6de49d284a36c5d271ef0e62eca1838cc460dd7630e3f2c347c8f5b2232a.txt).
- [package/dist/compiled/sass-loader/LICENSE](third_party/licenses/9068a8782d2fb4c6e432cfa25334efa56f722822180570802bf86e71b6003b1e.txt).
- [package/dist/compiled/scheduler-experimental/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/scheduler/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).
- [package/dist/compiled/schema-utils2/LICENSE](third_party/licenses/9068a8782d2fb4c6e432cfa25334efa56f722822180570802bf86e71b6003b1e.txt).
- [package/dist/compiled/schema-utils3/LICENSE](third_party/licenses/9068a8782d2fb4c6e432cfa25334efa56f722822180570802bf86e71b6003b1e.txt).
- [package/dist/compiled/semver/LICENSE](third_party/licenses/4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b.txt).
- [package/dist/compiled/send/LICENSE](third_party/licenses/25a328069fe771f8ed5b6f983ed4b0e6c84b3312ac0f69b28c3d52dc277962c9.txt).
- [package/dist/compiled/serve-handler/LICENSE](third_party/licenses/be8ba42db3b7c3dbb064bcdc1bbbb191c0a39c8851c2a53564e97c7eea301bca.txt).
- [package/dist/compiled/shell-quote/LICENSE](third_party/licenses/70c16160f829d86ee9d71bd01b7362842f2c098b95e01521ec6b28d4397deccf.txt).
- [package/dist/compiled/source-map/LICENSE](third_party/licenses/6cb0631f71c7749763fd3dd1d5bee52dd1070ec17f2edc1710079ad070bd2fbd.txt).
- [package/dist/compiled/source-map08/LICENSE](third_party/licenses/6cb0631f71c7749763fd3dd1d5bee52dd1070ec17f2edc1710079ad070bd2fbd.txt).
- [package/dist/compiled/stacktrace-parser/LICENSE](third_party/licenses/e1898814043cb5500483d9c8517edda824b352f696d35e5043fcfb537c221531.txt).
- [package/dist/compiled/stream-browserify/LICENSE](third_party/licenses/96e5193183476a03da6667d217ce14110191d26ee105338086e94339edf40d5a.txt).
- [package/dist/compiled/stream-http/LICENSE](third_party/licenses/1817e94a991d5d6d219e5ee61b3b4d560b73567feed78d546f31769572d73887.txt).
- [package/dist/compiled/string_decoder/LICENSE](third_party/licenses/ec62dc96da0099b87f4511736c87309335527fb7031639493e06c95728dc8c54.txt).
- [package/dist/compiled/strip-ansi/LICENSE](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).
- [package/dist/compiled/superstruct/LICENSE](third_party/licenses/0f644bc01d85e4b1958bdfe5a851704bd886404c78188d4d6fba43dc8293bc91.txt).
- [package/dist/compiled/tar/LICENSE](third_party/licenses/8a1af140fdfbf5afd3df27f7e662f989c5b963a300020dfafce42033cae9e004.txt).
- [package/dist/compiled/terser/LICENSE](third_party/licenses/901d0a7fcaccaae9917d165039c0473c354e5da2e0e94140dde67aad9ffb19da.txt).
- [package/dist/compiled/text-table/LICENSE](third_party/licenses/435a6722c786b0a56fbe7387028f1d9d3f3a2d0fb615bb8fee118727c3f59b7b.txt).
- [package/dist/compiled/timers-browserify/LICENSE](third_party/licenses/d5f14c3258420dfe5a3b641a143d6e6dd90eabb5962244d937e25699c3a45ec9.txt).
- [package/dist/compiled/tty-browserify/LICENSE](third_party/licenses/435a6722c786b0a56fbe7387028f1d9d3f3a2d0fb615bb8fee118727c3f59b7b.txt).
- [package/dist/compiled/ua-parser-js/LICENSE](third_party/licenses/fb9548e36708f09ae0cc1047ebd8153928bfe5bed67e4051f0ace552bdcbf0b3.txt).
- [package/dist/compiled/util/LICENSE](third_party/licenses/6239c6144c31e58cf925c34483606969c555574d64ffa96518ab5d7f45c75d43.txt).
- [package/dist/compiled/vm-browserify/LICENSE](third_party/licenses/3a62887f73cd035ac1068bc0127ce94291f7a03843391f56df3520e2ca2037f8.txt).
- [package/dist/compiled/watchpack/LICENSE](third_party/licenses/9068a8782d2fb4c6e432cfa25334efa56f722822180570802bf86e71b6003b1e.txt).
- [package/dist/compiled/web-vitals-attribution/LICENSE](third_party/licenses/bfdeded4040e05da31ca9b6239dc83bd23fa26ac8db87342a7ca4363f68916ff.txt).
- [package/dist/compiled/web-vitals/LICENSE](third_party/licenses/bfdeded4040e05da31ca9b6239dc83bd23fa26ac8db87342a7ca4363f68916ff.txt).
- [package/dist/compiled/webpack-sources1/LICENSE](third_party/licenses/214d0ac13edb475ec426df1979d96fd46b443debc466c0fb592e32152ae5a940.txt).
- [package/dist/compiled/webpack-sources3/LICENSE](third_party/licenses/214d0ac13edb475ec426df1979d96fd46b443debc466c0fb592e32152ae5a940.txt).
- [package/dist/compiled/webpack/LICENSE](third_party/licenses/9068a8782d2fb4c6e432cfa25334efa56f722822180570802bf86e71b6003b1e.txt).
- [package/dist/compiled/write-file-atomic/LICENSE](third_party/licenses/ff75aaa5aaf56005eeea7723b287f9df3dd45b33b310a7eb347d3ab28ea26593.txt).
- [package/dist/compiled/ws/LICENSE](third_party/licenses/dcd0a622a3a2c94fe3aa6238b76363f87df442afe788cbad966afe943ed62281.txt).
- [package/dist/compiled/zod-validation-error/LICENSE](third_party/licenses/03cc9a630489a2544b799548a0e8b134f382fe09fa06dc22b339091b28b8f4a8.txt).
- [package/dist/compiled/zod/LICENSE](third_party/licenses/3f1189b28e3866e0d979968d466b78f813f76827cfdca1fbb124cc0a5c8841f8.txt).
- [package/license.md](third_party/licenses/ee765244e2d59f5234d474f62e0766fa0c8b99af967fdd4c0cb8dcb0c76ea224.txt).

### node-exports-info@1.6.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/node-exports-info/1.6.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/0f0ca96f50793990031ebc488a38f7292ff70bce8ab6a8e5eeda674abc32ccdf.txt).

### node-releases@2.0.60

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/node-releases/2.0.60).
- Declared author: Sergey Rubanov.
- [package/LICENSE](third_party/licenses/3706296ed611888111ceccc1dff4712844dea4bde0b185c82d718c3b69895abe.txt).

### object-assign@4.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/object-assign/4.1.1).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/6fb9754611c20f6649f68805e8c990e83261f29316e29de9e6cedae607b8634c.txt).

### object-inspect@1.13.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/object-inspect/1.13.4).
- Declared author: James Halliday.
- [package/LICENSE](third_party/licenses/bd40cc437e28a3ad7bef2ad34e6b72e757b182e67bda1acadbab4ef0476f8232.txt).

### object-keys@1.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/object-keys/1.1.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/61b723ee61d8544f2d998214ac9cc5e2a97deb8d717e9ac90aeb9e3b07964441.txt).

### object.assign@4.1.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/object.assign/4.1.7).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/7365a9e1142d7dbc107605c4ec5d4846664b4aa5ccce9db79b925a7732e184a7.txt).

### object.entries@1.1.9

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/object.entries/1.1.9).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### object.fromentries@2.0.8

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/object.fromentries/2.0.8).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/971e376febf7afbcceab6857e243f2ccb3ea88f520b68c324af15a28171f5de3.txt).

### object.groupby@1.0.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/object.groupby/1.0.3).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/a6c1514885935d6b699b7e6c1ab22e9312189a75a4e937d83f20749a67d0dbe7.txt).

### object.values@1.2.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/object.values/1.2.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### optionator@0.9.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/optionator/0.9.4).
- Declared author: George Zahariev.
- [package/LICENSE](third_party/licenses/b9eb082c39fe245e38793699074c394c43a722c51fce031c3c165cb92a31035c.txt).

### own-keys@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/own-keys/1.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### p-limit@3.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/p-limit/3.1.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).

### p-locate@5.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/p-locate/5.0.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).

### parent-module@1.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/parent-module/1.0.1).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).

### path-exists@4.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/path-exists/4.0.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).

### path-key@3.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/path-key/3.1.1).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).

### path-parse@1.0.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/path-parse/1.0.7).
- Declared author: Javier Blanco.
- [package/LICENSE](third_party/licenses/3f4609137f65070541b9214300ea0d640af8192857de0eeb2b03403003d9228a.txt).

### picocolors@1.1.1

- Terms: **ISC**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/picocolors/1.1.1).
- Declared author: Alexey Raspopov.
- [package/LICENSE](third_party/licenses/6582629e2979466878f6014313dcc2f3756c9616148682227ce3063dde310750.txt).

### picomatch@2.3.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/picomatch/2.3.2).
- Declared author: Jon Schlinkert.
- [package/LICENSE](third_party/licenses/d0cd141b0c322fded5dfad1d4645bb2fedfc05b7321fe1009469638190d59ef9.txt).

### picomatch@4.0.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/picomatch/4.0.7).
- Declared author: Jon Schlinkert.
- [package/LICENSE](third_party/licenses/d0cd141b0c322fded5dfad1d4645bb2fedfc05b7321fe1009469638190d59ef9.txt).

### possible-typed-array-names@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/possible-typed-array-names/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### postcss@8.5.23

- Terms: **MIT**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/postcss/8.5.23).
- Declared author: Andrey Sitnik.
- [package/LICENSE](third_party/licenses/5be1f3465bba68a626777f984878814aaf35e7ef8e9fd314d469bcf887050fb8.txt).

### prelude-ls@1.2.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/prelude-ls/1.2.1).
- Declared author: George Zahariev.
- [package/LICENSE](third_party/licenses/b9eb082c39fe245e38793699074c394c43a722c51fce031c3c165cb92a31035c.txt).

### prop-types@15.8.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/prop-types/15.8.1).
- [package/LICENSE](third_party/licenses/f657f99d3fb9647db92628e96007aabb46e5f04f33e49999075aab8e250ca7ce.txt).

### punycode@2.3.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/punycode/2.3.1).
- Declared author: Mathias Bynens.
- [package/LICENSE-MIT.txt](third_party/licenses/483acb265f182907d1caf6cff9c16c96f31325ed23792832cc5d8b12d5f88c8a.txt).

### queue-microtask@1.2.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/queue-microtask/1.2.3).
- Declared author: Feross Aboukhadijeh.
- [package/LICENSE](third_party/licenses/d4c2065e2b936e62a4eb400efb4576edec9ca1388a9f78aa288e147275e7bc8b.txt).

### react@19.3.0

- Terms: **MIT**; direct / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/react/19.3.0).
- [package/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).

### react-dom@19.3.0

- Terms: **MIT**; direct / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/react-dom/19.3.0).
- [package/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).

### react-is@16.13.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/react-is/16.13.1).
- [package/LICENSE](third_party/licenses/52412d7bc7ce4157ea628bbaacb8829e0a9cb3c58f57f99176126bc8cf2bfc85.txt).

### reflect.getprototypeof@1.0.10

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/reflect.getprototypeof/1.0.10).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/d6151cc698dc6a772e5b448069270a095488f3962aef0b11e78974e1e1587082.txt).

### regexp.prototype.flags@1.5.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/regexp.prototype.flags/1.5.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/62ed855907a27f4d6f2e7b96cdd20d10b513aef18733b0a5abc7880537491595.txt).

### resolve@2.0.0-next.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/resolve/2.0.0-next.7).
- Declared author: James Halliday.
- [package/LICENSE](third_party/licenses/60acd7711e6c138e6041836e32d922705254cc1568a30fdf16aa8f59bb87aeaa.txt).

### resolve-from@4.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/resolve-from/4.0.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).

### resolve-pkg-maps@1.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/resolve-pkg-maps/1.0.0).
- Declared author: Hiroki Osame.
- [package/LICENSE](third_party/licenses/10c904a49af44409b073532e45a53fd4df19bdf26eaf9afc7917258c2b354382.txt).

### reusify@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/reusify/1.1.0).
- Declared author: Matteo Collina.
- [package/LICENSE](third_party/licenses/3d9a51d9e44e54c6060dcdf0b1a5e10320353dc1c4d7bf5611a5130fb14583c4.txt).

### run-parallel@1.2.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/run-parallel/1.2.0).
- Declared author: Feross Aboukhadijeh.
- [package/LICENSE](third_party/licenses/d4c2065e2b936e62a4eb400efb4576edec9ca1388a9f78aa288e147275e7bc8b.txt).

### safe-array-concat@1.1.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/safe-array-concat/1.1.4).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/b41d08bc3624d8c436fc80237d73ebb361985a67f4504bbcd703e5ca2b27254c.txt).

### safe-push-apply@1.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/safe-push-apply/1.0.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### safe-regex-test@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/safe-regex-test/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/d90bf0a089da4cf43d644ed240a0b3825dcdb705e64e38371d56995a4cc9e4c5.txt).

### scheduler@0.28.0

- Terms: **MIT**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/scheduler/0.28.0).
- [package/LICENSE](third_party/licenses/da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93.txt).

### semver@6.3.1

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/semver/6.3.1).
- Declared author: GitHub Inc..
- [package/LICENSE](third_party/licenses/4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b.txt).

### semver@7.8.5

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/semver/7.8.5).
- Declared author: GitHub Inc..
- [package/LICENSE](third_party/licenses/4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b.txt).

### semver@7.8.6

- Terms: **ISC**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/semver/7.8.6).
- Declared author: GitHub Inc..
- [package/LICENSE](third_party/licenses/4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b.txt).

### set-function-length@1.2.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/set-function-length/1.2.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/bf9b0d665be2a689851eea667ca9f42066ea1d903b38349c51e6a44b2577680a.txt).

### set-function-name@2.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/set-function-name/2.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/bf9b0d665be2a689851eea667ca9f42066ea1d903b38349c51e6a44b2577680a.txt).

### set-proto@1.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/set-proto/1.0.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### sharp@0.35.6

- Terms: **Apache-2.0**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/sharp/0.35.6).
- Declared author: Lovell Fuller.
- [package/LICENSE](third_party/licenses/73ba74dfaa520b49a401b5d21459a8523a146f3b7518a833eea5efa85130bf68.txt).

### shebang-command@2.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/shebang-command/2.0.0).
- Declared author: Kevin Mårtensson.
- [package/license](third_party/licenses/69dee148a2cc470554dfa7142e830662062394d0fe67cddd379aba90dc60d6b3.txt).

### shebang-regex@3.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/shebang-regex/3.0.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).

### side-channel@1.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/side-channel/1.1.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/cfc3f455254c0af0655cc3ff46a41ed644b67599f6043346169d285bf2b3cf3b.txt).

### side-channel-list@1.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/side-channel-list/1.0.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### side-channel-map@1.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/side-channel-map/1.0.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5e325595b4ea8cfec3802f545b1def5d7b73e4a5b8e9ba63e32a320f67732292.txt).

### side-channel-weakmap@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/side-channel-weakmap/1.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/cfc3f455254c0af0655cc3ff46a41ed644b67599f6043346169d285bf2b3cf3b.txt).

### source-map-js@1.2.2

- Terms: **BSD-3-Clause**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/source-map-js/1.2.2).
- Declared author: Valentin 7rulnik Semirulnik.
- [package/LICENSE](third_party/licenses/6cb0631f71c7749763fd3dd1d5bee52dd1070ec17f2edc1710079ad070bd2fbd.txt).

### stable-hash@0.0.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/stable-hash/0.0.5).
- Declared author: Shu Ding.
- [package/README.md](third_party/licenses/8749fce4d92b7d61bc0f2e9df1c58a8b87946a19c54755aae886105e3856bebf.txt) — release attribution/readme.
- [package/dist/index.d.ts](third_party/licenses/a3a5184b22ea5959aea309f6e4b17fdc02b17067715c229827ecd7bc46e51540.txt) — release attribution/readme.
- [MIT-reference](third_party/licenses/b05785f9f18e6716bab63424b11454513b9943a222595b70411009202fc592b5.txt) — standard text reference; release declaration retained.
- Provenance: release README declaration; upstream license file absent at release ref.

### stop-iteration-iterator@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/stop-iteration-iterator/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/b41d08bc3624d8c436fc80237d73ebb361985a67f4504bbcd703e5ca2b27254c.txt).

### string.prototype.includes@2.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/string.prototype.includes/2.0.1).
- Declared author: Mathias Bynens.
- [package/LICENSE](third_party/licenses/483acb265f182907d1caf6cff9c16c96f31325ed23792832cc5d8b12d5f88c8a.txt).

### string.prototype.matchall@4.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/string.prototype.matchall/4.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### string.prototype.repeat@1.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/string.prototype.repeat/1.0.0).
- Declared author: Mathias Bynens.
- [package/LICENSE-MIT.txt](third_party/licenses/483acb265f182907d1caf6cff9c16c96f31325ed23792832cc5d8b12d5f88c8a.txt).

### string.prototype.trim@1.2.11

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/string.prototype.trim/1.2.11).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### string.prototype.trimend@1.0.10

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/string.prototype.trimend/1.0.10).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/a5e49293b629194f16e08c965807b34a4a8f45aa2735658a3b0e3c1478a34b30.txt).

### string.prototype.trimstart@1.0.8

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/string.prototype.trimstart/1.0.8).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/a5e49293b629194f16e08c965807b34a4a8f45aa2735658a3b0e3c1478a34b30.txt).

### strip-bom@3.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/strip-bom/3.0.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/6fb9754611c20f6649f68805e8c990e83261f29316e29de9e6cedae607b8634c.txt).

### strip-json-comments@3.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/strip-json-comments/3.1.1).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).

### styled-jsx@5.1.6

- Terms: **MIT**; transitive / runtime.
- [Official exact-version metadata](https://registry.npmjs.org/styled-jsx/5.1.6).
- [package/license.md](third_party/licenses/24d4a4580df855c345705b3016404f0c9da7e7674dc3b21a3ce7d0e5d0c37e2d.txt).

### supports-color@7.2.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/supports-color/7.2.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/48da2f39e100d4085767e94966b43f4fa95ff6a0698fba57ed460914e35f94a0.txt).

### supports-preserve-symlinks-flag@1.0.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/supports-preserve-symlinks-flag/1.0.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/0f0ca96f50793990031ebc488a38f7292ff70bce8ab6a8e5eeda674abc32ccdf.txt).

### tinyglobby@0.2.17

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/tinyglobby/0.2.17).
- Declared author: Superchupu.
- [package/LICENSE](third_party/licenses/22c68811e174cbbfb3813d4135918df4f540959c14d872e601d9abe83d3cde8f.txt).

### to-regex-range@5.0.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/to-regex-range/5.0.1).
- Declared author: Jon Schlinkert.
- [package/LICENSE](third_party/licenses/e7d1fee7347ffddccc5fd03327ffdb50f8c112be0d5016d62388a92c4ae6e7a9.txt).

### ts-api-utils@2.5.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/ts-api-utils/2.5.0).
- Declared author: JoshuaKGoldberg.
- [package/LICENSE.md](third_party/licenses/76c9d5f5ea942054715c026f33f8717c9e24603196a3737b8899afa216bcbdab.txt).

### tsconfig-paths@3.15.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/tsconfig-paths/3.15.0).
- Declared author: Jonas Kello.
- [package/LICENSE](third_party/licenses/8850a2d4828514113042db6ec97237b7ca6cb1599734874e5817d521f8f84e1c.txt).

### tslib@2.8.1

- Terms: **0BSD**; transitive / runtime; optional.
- [Official exact-version metadata](https://registry.npmjs.org/tslib/2.8.1).
- Declared author: Microsoft Corp..
- [package/LICENSE.txt](third_party/licenses/5989359645911c04a140c49d89496b13feca980bbf36d2250a12d3b9d06250d6.txt).

### type-check@0.4.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/type-check/0.4.0).
- Declared author: George Zahariev.
- [package/LICENSE](third_party/licenses/b9eb082c39fe245e38793699074c394c43a722c51fce031c3c165cb92a31035c.txt).

### typed-array-buffer@1.0.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/typed-array-buffer/1.0.3).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/b41d08bc3624d8c436fc80237d73ebb361985a67f4504bbcd703e5ca2b27254c.txt).

### typed-array-byte-length@1.0.3

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/typed-array-byte-length/1.0.3).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/6d0917530cf3b3dca12c1ab7798e4d38ad0a6798ecc1bd27849a3048ba91d265.txt).

### typed-array-byte-offset@1.0.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/typed-array-byte-offset/1.0.5).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/6d0917530cf3b3dca12c1ab7798e4d38ad0a6798ecc1bd27849a3048ba91d265.txt).

### typed-array-length@1.0.8

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/typed-array-length/1.0.8).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/6d0917530cf3b3dca12c1ab7798e4d38ad0a6798ecc1bd27849a3048ba91d265.txt).

### typescript@6.0.3

- Terms: **Apache-2.0**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/typescript/6.0.3).
- Declared author: Microsoft Corp..
- [package/LICENSE.txt](third_party/licenses/527adf9d4c760f7367c2aeffed6a89afba8ba40ea1b0efbc8f56496ad30ea9cf.txt).

### typescript-eslint@8.74.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/typescript-eslint/8.74.0).
- [package/LICENSE](third_party/licenses/2eb5c7a0bba9deb77a98c81bf6b9d3fb1c67118eebf968b6b1a787b3f8928ee0.txt).

### unbox-primitive@1.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/unbox-primitive/1.1.0).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/cfc3f455254c0af0655cc3ff46a41ed644b67599f6043346169d285bf2b3cf3b.txt).

### unrs-resolver@1.12.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/unrs-resolver/1.12.2).
- [package/README.md](third_party/licenses/059674343f991fa562138ec008a9654044ed434113ef42f974992692317f7b26.txt) — release attribution/readme.
- [package/index.d.ts](third_party/licenses/026e85a16602f886be94a3603040a662e747d339d35c91a841f4b34dd4e83865.txt) — release attribution/readme.
- [LICENSE](third_party/licenses/a9e35996693bd619302922c731fa2f620ad12d5f50b19a37c8a3e0e078c9bd2f.txt) — upstream license supplemental.
- Provenance: registry gitHead or documented upstream reference.

### update-browserslist-db@1.3.4

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/update-browserslist-db/1.3.4).
- Declared author: Andrey Sitnik.
- [package/LICENSE](third_party/licenses/9877e90da14aa8c931a1f9d07cc2a20ce119106e5dab1ebb41af865266d0cd2a.txt).

### uri-js@4.4.1

- Terms: **BSD-2-Clause**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/uri-js/4.4.1).
- Declared author: Gary Court.
- [package/LICENSE](third_party/licenses/0af366eff4c01ec147c9c61ea9e8ffad64a4294754c9d79355f3fd1b97cb2fb9.txt).

### which@2.0.2

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/which/2.0.2).
- Declared author: Isaac Z. Schlueter.
- [package/LICENSE](third_party/licenses/4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b.txt).

### which-boxed-primitive@1.1.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/which-boxed-primitive/1.1.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/cfc3f455254c0af0655cc3ff46a41ed644b67599f6043346169d285bf2b3cf3b.txt).

### which-builtin-type@1.2.1

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/which-builtin-type/1.2.1).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/bfc4406bbf7f0bc110196312ce26471bcc7c47666949ef6a42fa500cfcb4173a.txt).

### which-collection@1.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/which-collection/1.0.2).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/5a26e47b9d7020848f061bcad66f8e73cab95f529dab5c02588b21e57c4f876c.txt).

### which-typed-array@1.1.24

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/which-typed-array/1.1.24).
- Declared author: Jordan Harband.
- [package/LICENSE](third_party/licenses/c16d06f1808d8d8c6ec0f6b6fb7e951126c46730fbb67320863a81f8aa8ca033.txt).

### word-wrap@1.2.5

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/word-wrap/1.2.5).
- Declared author: Jon Schlinkert.
- [package/LICENSE](third_party/licenses/73b5283588baa142c5baaef5f56d3e8fdea7a30b214e8c5737e87640f882453a.txt).

### yallist@3.1.1

- Terms: **ISC**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/yallist/3.1.1).
- Declared author: Isaac Z. Schlueter.
- [package/LICENSE](third_party/licenses/4ec3d4c66cd87f5c8d8ad911b10f99bf27cb00cdfcff82621956e379186b016b.txt).

### yocto-queue@0.1.0

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/yocto-queue/0.1.0).
- Declared author: Sindre Sorhus.
- [package/license](third_party/licenses/5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3.txt).

### zod@4.6.7

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/zod/4.6.7).
- Declared author: Colin McDonnell.
- [package/LICENSE](third_party/licenses/3f1189b28e3866e0d979968d466b78f813f76827cfdca1fbb124cc0a5c8841f8.txt).

### zod-validation-error@4.0.2

- Terms: **MIT**; transitive / development.
- [Official exact-version metadata](https://registry.npmjs.org/zod-validation-error/4.0.2).
- Declared author: Dimitrios C. Michalakos.
- [package/LICENSE](third_party/licenses/03cc9a630489a2544b799548a0e8b134f382fe09fa06dc22b339091b28b8f4a8.txt).

## Python components

Both marker-selected cbor2 versions are included; inspected archives include source distributions, universal wheels and Windows x64/manylinux x64 CPython3.14/abi3 wheels as available, not every architecture build.

### asgiref@3.13.0

- Terms: **BSD-3-Clause**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/asgiref/3.13.0/json).
- [asgiref-3.13.0/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt).
- [asgiref-3.13.0.dist-info/licenses/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt).

### attrs@26.1.0

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/attrs/26.1.0/json).
- [attrs-26.1.0/docs/license.md](third_party/licenses/b26415d5042a70fcc29edc17112f68311aa09935290a208218d4930d9b571a7a.txt).
- [attrs-26.1.0/LICENSE](third_party/licenses/882115c95dfc2af1eeb6714f8ec6d5cbcabf667caff8729f42420da63f714e9f.txt).
- [attrs-26.1.0.dist-info/licenses/LICENSE](third_party/licenses/882115c95dfc2af1eeb6714f8ec6d5cbcabf667caff8729f42420da63f714e9f.txt).

### autobahn@26.11.1

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/autobahn/26.11.1/json).
- [autobahn-26.11.1/.ai/LICENSE](third_party/licenses/98e2b039bb715477f767d43c0435779e85505ec9708940d733faaac10d172ef7.txt).
- [autobahn-26.11.1/.cicd/LICENSE](third_party/licenses/98e2b039bb715477f767d43c0435779e85505ec9708940d733faaac10d172ef7.txt).
- [autobahn-26.11.1/.proto/.ai/LICENSE](third_party/licenses/98e2b039bb715477f767d43c0435779e85505ec9708940d733faaac10d172ef7.txt).
- [autobahn-26.11.1/.proto/.cicd/LICENSE](third_party/licenses/98e2b039bb715477f767d43c0435779e85505ec9708940d733faaac10d172ef7.txt).
- [autobahn-26.11.1/.proto/catalog/LICENSE.txt](third_party/licenses/59ed9f89aaf5a8d0c27bf5f5a9d27451ee01ccd0e3bf563060a4d7e33262a64c.txt).
- [autobahn-26.11.1/LICENSE](third_party/licenses/ff61657bfe1984c96d932fc0423268097b4b588bc57d47c26e8d680250d6c76d.txt).
- [autobahn-26.11.1.dist-info/licenses/LICENSE](third_party/licenses/ff61657bfe1984c96d932fc0423268097b4b588bc57d47c26e8d680250d6c76d.txt).

### automat@25.4.16

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/automat/25.4.16/json).
- [automat-25.4.16/LICENSE](third_party/licenses/b2201301678d0a937d938543827ca1360712eb34e23de8ee3f3bfffbd4c0e376.txt).
- [automat-25.4.16.dist-info/licenses/LICENSE](third_party/licenses/b2201301678d0a937d938543827ca1360712eb34e23de8ee3f3bfffbd4c0e376.txt).

### cbor2@5.9.0

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/cbor2/5.9.0/json).
- [cbor2-5.9.0/LICENSE.txt](third_party/licenses/a6afd126d8f545a15166a22f25fadff4b9fb4978bbdd17e97d97d950b66d2fef.txt).
- [cbor2-5.9.0.dist-info/licenses/LICENSE.txt](third_party/licenses/a6afd126d8f545a15166a22f25fadff4b9fb4978bbdd17e97d97d950b66d2fef.txt).

### cbor2@6.3.0

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/cbor2/6.3.0/json).
- [cbor2-6.3.0/LICENSE.txt](third_party/licenses/a6afd126d8f545a15166a22f25fadff4b9fb4978bbdd17e97d97d950b66d2fef.txt).
- [cbor2-6.3.0.dist-info/licenses/LICENSE.txt](third_party/licenses/a6afd126d8f545a15166a22f25fadff4b9fb4978bbdd17e97d97d950b66d2fef.txt).

### cffi@2.1.1

- Terms: **MIT-0**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/cffi/2.1.1/json).
- [cffi-2.1.1/AUTHORS](third_party/licenses/2a67a60bbfb33759d67d645ff131b8e6d6bc4cafc232d751fcac3eda4d314cc8.txt).
- [cffi-2.1.1/LICENSE](third_party/licenses/ebb618637439262c8f3afd1837f7c69a2d13a69033caaf0e5cf534b260eed804.txt).
- [cffi-2.1.1.dist-info/licenses/LICENSE](third_party/licenses/ebb618637439262c8f3afd1837f7c69a2d13a69033caaf0e5cf534b260eed804.txt).

### channels@4.3.2

- Terms: **BSD-3-Clause**; direct.
- [Official exact-version metadata](https://pypi.org/pypi/channels/4.3.2/json).
- [channels-4.3.2/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt).
- [channels-4.3.2.dist-info/licenses/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt).

### channels-redis@4.3.0

- Terms: **BSD-3-Clause**; direct.
- [Official exact-version metadata](https://pypi.org/pypi/channels-redis/4.3.0/json).
- [channels_redis-4.3.0/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt).
- [channels_redis-4.3.0.dist-info/licenses/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt).

### constantly@23.10.4

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/constantly/23.10.4/json).
- [constantly-23.10.4/LICENSE](third_party/licenses/020870fcaf4bf9c50b233e331817094fe109b91c0880570fd476f527cfbfc085.txt).
- [constantly-23.10.4.dist-info/LICENSE](third_party/licenses/020870fcaf4bf9c50b233e331817094fe109b91c0880570fd476f527cfbfc085.txt).

### cryptography@50.0.2

- Terms: **Apache-2.0 OR BSD-3-Clause**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/cryptography/50.0.2/json).
- [cryptography-50.0.2/LICENSE](third_party/licenses/3e0c7c091a948b82533ba98fd7cbb40432d6f1a9acbf85f5922d2f99a93ae6bb.txt).
- [cryptography-50.0.2/LICENSE.APACHE](third_party/licenses/aac73b3148f6d1d7111dbca32099f68d26c644c6813ae1e4f05f6579aa2663fe.txt).
- [cryptography-50.0.2/LICENSE.BSD](third_party/licenses/602c4c7482de6479dd2e9793cda275e5e63d773dacd1eca689232ab7008fb4fb.txt).
- [cryptography-50.0.2.dist-info/licenses/LICENSE](third_party/licenses/3e0c7c091a948b82533ba98fd7cbb40432d6f1a9acbf85f5922d2f99a93ae6bb.txt).
- [cryptography-50.0.2.dist-info/licenses/LICENSE.APACHE](third_party/licenses/aac73b3148f6d1d7111dbca32099f68d26c644c6813ae1e4f05f6579aa2663fe.txt).
- [cryptography-50.0.2.dist-info/licenses/LICENSE.BSD](third_party/licenses/602c4c7482de6479dd2e9793cda275e5e63d773dacd1eca689232ab7008fb4fb.txt).

### daphne@4.2.3

- Terms: **BSD-3-Clause**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/daphne/4.2.3/json).
- [daphne-4.2.3/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt).
- [daphne-4.2.3.dist-info/licenses/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt).

### django@5.2.20

- Terms: **BSD-3-Clause**; direct.
- [Official exact-version metadata](https://pypi.org/pypi/django/5.2.20/json).
- [django-5.2.20/AUTHORS](third_party/licenses/32769bcf330ea05f48578d28e005ee69b8d2ddb1bf76457fd579726d6f5d4546.txt). SHA-256 32769bcf330ea05f48578d28e005ee69b8d2ddb1bf76457fd579726d6f5d4546.
- [django-5.2.20/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt). SHA-256 b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.
- [django-5.2.20/LICENSE.python](third_party/licenses/765e2b1e339fef8d3e9f12892e7e072a8be309996a0be43ffc5796398ec4e7d4.txt). SHA-256 765e2b1e339fef8d3e9f12892e7e072a8be309996a0be43ffc5796398ec4e7d4.
- [django-5.2.20/django/contrib/admin/static/admin/css/vendor/select2/LICENSE-SELECT2.md](third_party/licenses/4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.txt). SHA-256 4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.
- [django-5.2.20/django/contrib/admin/static/admin/img/LICENSE](third_party/licenses/d114faff3488c16c319b3235dc41f90239d3d63d9853733033d8f7535f5c0004.txt). SHA-256 d114faff3488c16c319b3235dc41f90239d3d63d9853733033d8f7535f5c0004.
- [django-5.2.20/django/contrib/admin/static/admin/js/vendor/jquery/LICENSE.txt](third_party/licenses/d4db9ebe6f29f5168eac45ad713f055623ac5d0dcd5ba92da23d650ae012020d.txt). SHA-256 d4db9ebe6f29f5168eac45ad713f055623ac5d0dcd5ba92da23d650ae012020d.
- [django-5.2.20/django/contrib/admin/static/admin/js/vendor/select2/LICENSE.md](third_party/licenses/4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.txt). SHA-256 4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.
- [django-5.2.20/django/contrib/admin/static/admin/js/vendor/xregexp/LICENSE.txt](third_party/licenses/73af2949bff9296cb0f816c3be19a4da4e95adc94c1f924796e8bad3f03f2f29.txt). SHA-256 73af2949bff9296cb0f816c3be19a4da4e95adc94c1f924796e8bad3f03f2f29.
- [django-5.2.20/django/contrib/gis/gdal/LICENSE](third_party/licenses/570a045a8372b6cd6a00e30ebafe8e3e8dfc0a7fe3d4ef2cc5f16d419eb63aeb.txt). SHA-256 570a045a8372b6cd6a00e30ebafe8e3e8dfc0a7fe3d4ef2cc5f16d419eb63aeb.
- [django-5.2.20/django/contrib/gis/geos/LICENSE](third_party/licenses/08bf24b7551238ae325295245425b1caeb9ad0f42f9e2d303c7b353502632045.txt). SHA-256 08bf24b7551238ae325295245425b1caeb9ad0f42f9e2d303c7b353502632045.
- [django-5.2.20/django/dispatch/license.txt](third_party/licenses/54004c4b606964ebc163af16d04607c16e428f8a78a026fecb53f70c09f4a94f.txt). SHA-256 54004c4b606964ebc163af16d04607c16e428f8a78a026fecb53f70c09f4a94f.
- [django-5.2.20/docs/_theme/djangodocs/static/fontawesome/LICENSE.txt](third_party/licenses/6de8d0e48e1a0c7ae7584d1b102bf3ead55b45777a8a8042d4c6bc1e27d88e0b.txt). SHA-256 6de8d0e48e1a0c7ae7584d1b102bf3ead55b45777a8a8042d4c6bc1e27d88e0b.
- [django/contrib/admin/static/admin/css/vendor/select2/LICENSE-SELECT2.md](third_party/licenses/4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.txt). SHA-256 4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.
- [django/contrib/admin/static/admin/img/LICENSE](third_party/licenses/d114faff3488c16c319b3235dc41f90239d3d63d9853733033d8f7535f5c0004.txt). SHA-256 d114faff3488c16c319b3235dc41f90239d3d63d9853733033d8f7535f5c0004.
- [django/contrib/admin/static/admin/js/vendor/jquery/LICENSE.txt](third_party/licenses/d4db9ebe6f29f5168eac45ad713f055623ac5d0dcd5ba92da23d650ae012020d.txt). SHA-256 d4db9ebe6f29f5168eac45ad713f055623ac5d0dcd5ba92da23d650ae012020d.
- [django/contrib/admin/static/admin/js/vendor/select2/LICENSE.md](third_party/licenses/4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.txt). SHA-256 4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.
- [django/contrib/admin/static/admin/js/vendor/xregexp/LICENSE.txt](third_party/licenses/73af2949bff9296cb0f816c3be19a4da4e95adc94c1f924796e8bad3f03f2f29.txt). SHA-256 73af2949bff9296cb0f816c3be19a4da4e95adc94c1f924796e8bad3f03f2f29.
- [django/contrib/gis/gdal/LICENSE](third_party/licenses/570a045a8372b6cd6a00e30ebafe8e3e8dfc0a7fe3d4ef2cc5f16d419eb63aeb.txt). SHA-256 570a045a8372b6cd6a00e30ebafe8e3e8dfc0a7fe3d4ef2cc5f16d419eb63aeb.
- [django/contrib/gis/geos/LICENSE](third_party/licenses/08bf24b7551238ae325295245425b1caeb9ad0f42f9e2d303c7b353502632045.txt). SHA-256 08bf24b7551238ae325295245425b1caeb9ad0f42f9e2d303c7b353502632045.
- [django/dispatch/license.txt](third_party/licenses/54004c4b606964ebc163af16d04607c16e428f8a78a026fecb53f70c09f4a94f.txt). SHA-256 54004c4b606964ebc163af16d04607c16e428f8a78a026fecb53f70c09f4a94f.
- [django-5.2.20.dist-info/licenses/AUTHORS](third_party/licenses/32769bcf330ea05f48578d28e005ee69b8d2ddb1bf76457fd579726d6f5d4546.txt). SHA-256 32769bcf330ea05f48578d28e005ee69b8d2ddb1bf76457fd579726d6f5d4546.
- [django-5.2.20.dist-info/licenses/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt). SHA-256 b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.
- [django-5.2.20.dist-info/licenses/LICENSE.python](third_party/licenses/765e2b1e339fef8d3e9f12892e7e072a8be309996a0be43ffc5796398ec4e7d4.txt). SHA-256 765e2b1e339fef8d3e9f12892e7e072a8be309996a0be43ffc5796398ec4e7d4.

### django@5.2.18

- Terms: **BSD-3-Clause**; direct.
- [Official exact-version metadata](https://pypi.org/pypi/django/5.2.18/json).
- [django-5.2.18/AUTHORS](third_party/licenses/cd00119a418a78ef201aae1fbda4747658568a264bb145ebc1deb41521212629.txt).
- [django-5.2.18/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt).
- [django-5.2.18/LICENSE.python](third_party/licenses/765e2b1e339fef8d3e9f12892e7e072a8be309996a0be43ffc5796398ec4e7d4.txt).
- [django-5.2.18/django/contrib/admin/static/admin/css/vendor/select2/LICENSE-SELECT2.md](third_party/licenses/4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.txt).
- [django-5.2.18/django/contrib/admin/static/admin/img/LICENSE](third_party/licenses/d114faff3488c16c319b3235dc41f90239d3d63d9853733033d8f7535f5c0004.txt).
- [django-5.2.18/django/contrib/admin/static/admin/js/vendor/jquery/LICENSE.txt](third_party/licenses/d4db9ebe6f29f5168eac45ad713f055623ac5d0dcd5ba92da23d650ae012020d.txt).
- [django-5.2.18/django/contrib/admin/static/admin/js/vendor/select2/LICENSE.md](third_party/licenses/4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.txt).
- [django-5.2.18/django/contrib/admin/static/admin/js/vendor/xregexp/LICENSE.txt](third_party/licenses/73af2949bff9296cb0f816c3be19a4da4e95adc94c1f924796e8bad3f03f2f29.txt).
- [django-5.2.18/django/contrib/gis/gdal/LICENSE](third_party/licenses/03af8bf672c368e0cc5a87b9bae5da1254091ee54b44a191710f11b1771cf5ee.txt).
- [django-5.2.18/django/contrib/gis/geos/LICENSE](third_party/licenses/effee3e1a9b4e92de4a000a5944cec019575ee2b0b5b4d24921260fb02fa3182.txt).
- [django-5.2.18/django/dispatch/license.txt](third_party/licenses/9c173c7295873fd2e7e4c4d6b4b65c612b55a037fccbe7ade638ab46807ba7b4.txt).
- [django-5.2.18/docs/_theme/djangodocs/static/fontawesome/LICENSE.txt](third_party/licenses/36da482ce181814f21b7063ae8b19c9be725fa5758a7f0a29157ff86eaf5ec84.txt).
- [django/contrib/admin/static/admin/css/vendor/select2/LICENSE-SELECT2.md](third_party/licenses/4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.txt).
- [django/contrib/admin/static/admin/img/LICENSE](third_party/licenses/d114faff3488c16c319b3235dc41f90239d3d63d9853733033d8f7535f5c0004.txt).
- [django/contrib/admin/static/admin/js/vendor/jquery/LICENSE.txt](third_party/licenses/d4db9ebe6f29f5168eac45ad713f055623ac5d0dcd5ba92da23d650ae012020d.txt).
- [django/contrib/admin/static/admin/js/vendor/select2/LICENSE.md](third_party/licenses/4ee0cbc51370afde358652a0f977972053729ed578b6a42f5e2a037d114f0b39.txt).
- [django/contrib/admin/static/admin/js/vendor/xregexp/LICENSE.txt](third_party/licenses/73af2949bff9296cb0f816c3be19a4da4e95adc94c1f924796e8bad3f03f2f29.txt).
- [django/contrib/gis/gdal/LICENSE](third_party/licenses/03af8bf672c368e0cc5a87b9bae5da1254091ee54b44a191710f11b1771cf5ee.txt).
- [django/contrib/gis/geos/LICENSE](third_party/licenses/effee3e1a9b4e92de4a000a5944cec019575ee2b0b5b4d24921260fb02fa3182.txt).
- [django/dispatch/license.txt](third_party/licenses/9c173c7295873fd2e7e4c4d6b4b65c612b55a037fccbe7ade638ab46807ba7b4.txt).
- [django-5.2.18.dist-info/licenses/AUTHORS](third_party/licenses/cd00119a418a78ef201aae1fbda4747658568a264bb145ebc1deb41521212629.txt).
- [django-5.2.18.dist-info/licenses/LICENSE](third_party/licenses/b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669.txt).
- [django-5.2.18.dist-info/licenses/LICENSE.python](third_party/licenses/765e2b1e339fef8d3e9f12892e7e072a8be309996a0be43ffc5796398ec4e7d4.txt).

### django-cors-headers@4.9.0

- Terms: **MIT**; direct.
- [Official exact-version metadata](https://pypi.org/pypi/django-cors-headers/4.9.0/json).
- [django_cors_headers-4.9.0/LICENSE](third_party/licenses/eff899066c68b5615f4c683fb2cb4b60419215b0bc068086b340e53a28de53e1.txt).
- [django_cors_headers-4.9.0.dist-info/licenses/LICENSE](third_party/licenses/eff899066c68b5615f4c683fb2cb4b60419215b0bc068086b340e53a28de53e1.txt).

### djangorestframework@3.18.3

- Terms: **BSD-3-Clause**; direct.
- [Official exact-version metadata](https://pypi.org/pypi/djangorestframework/3.18.3/json).
- [djangorestframework-3.18.3/LICENSE.md](third_party/licenses/cc12b0b85368972177ebf422089419b9fe3eea5729fecb11105c640f6eeaccd4.txt).
- [djangorestframework-3.18.3.dist-info/licenses/LICENSE.md](third_party/licenses/cc12b0b85368972177ebf422089419b9fe3eea5729fecb11105c640f6eeaccd4.txt).

### hyperlink@21.0.0

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/hyperlink/21.0.0/json).
- [hyperlink-21.0.0/LICENSE](third_party/licenses/7468ded55310f64fbf085b8e892df81d1bcc49263bf535d3c2c58b014cfae214.txt).
- [hyperlink-21.0.0.dist-info/LICENSE](third_party/licenses/7468ded55310f64fbf085b8e892df81d1bcc49263bf535d3c2c58b014cfae214.txt).

### idna@3.20

- Terms: **BSD-3-Clause**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/idna/3.20/json).
- [idna-3.20/LICENSE.md](third_party/licenses/1a9a4f0e3d479a27240ddd59a9137a66ab4a0f9dfdc8ca6188cc0bfd85187f04.txt).
- [idna-3.20.dist-info/licenses/LICENSE.md](third_party/licenses/1a9a4f0e3d479a27240ddd59a9137a66ab4a0f9dfdc8ca6188cc0bfd85187f04.txt).

### incremental@24.11.0

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/incremental/24.11.0/json).
- [incremental-24.11.0/LICENSE](third_party/licenses/d043bc8899b4695de1f4511d8f507b927e11723b981ce600fa3ef7b73954afa5.txt).
- [incremental-24.11.0.dist-info/licenses/LICENSE](third_party/licenses/d043bc8899b4695de1f4511d8f507b927e11723b981ce600fa3ef7b73954afa5.txt).

### msgpack@1.2.4

- Terms: **Apache-2.0**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/msgpack/1.2.4/json).
- [msgpack-1.2.4/COPYING](third_party/licenses/9e98249234446e96ab6cd2ac59cbb2f7bfcb15a8e21a00548e1e14da939b6927.txt).
- [msgpack-1.2.4.dist-info/licenses/COPYING](third_party/licenses/9e98249234446e96ab6cd2ac59cbb2f7bfcb15a8e21a00548e1e14da939b6927.txt).

### packaging@26.3

- Terms: **Apache-2.0 OR BSD-2-Clause**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/packaging/26.3/json).
- [packaging-26.3/LICENSE](third_party/licenses/cad1ef5bd340d73e074ba614d26f7deaca5c7940c3d8c34852e65c4909686c48.txt).
- [packaging-26.3/LICENSE.APACHE](third_party/licenses/0d542e0c8804e39aa7f37eb00da5a762149dc682d7829451287e11b938e94594.txt).
- [packaging-26.3/LICENSE.BSD](third_party/licenses/b70e7e9b742f1cc6f948b34c16aa39ffece94196364bc88ff0d2180f0028fac5.txt).
- [packaging-26.3/src/packaging/licenses/__init__.py](third_party/licenses/590d12eee73ddbec53b4e9ee5bfc64d9cb3aacb4940e8ebcba260757ce56740b.txt).
- [packaging-26.3/src/packaging/licenses/_spdx.py](third_party/licenses/596ec35e2ca0ebcba9fd8343ff0a51625af548786257815f24b41f7e08613314.txt).
- [packaging/licenses/__init__.py](third_party/licenses/590d12eee73ddbec53b4e9ee5bfc64d9cb3aacb4940e8ebcba260757ce56740b.txt).
- [packaging/licenses/_spdx.py](third_party/licenses/596ec35e2ca0ebcba9fd8343ff0a51625af548786257815f24b41f7e08613314.txt).
- [packaging-26.3.dist-info/licenses/LICENSE](third_party/licenses/cad1ef5bd340d73e074ba614d26f7deaca5c7940c3d8c34852e65c4909686c48.txt).
- [packaging-26.3.dist-info/licenses/LICENSE.APACHE](third_party/licenses/0d542e0c8804e39aa7f37eb00da5a762149dc682d7829451287e11b938e94594.txt).
- [packaging-26.3.dist-info/licenses/LICENSE.BSD](third_party/licenses/b70e7e9b742f1cc6f948b34c16aa39ffece94196364bc88ff0d2180f0028fac5.txt).

### pillow@13.0.0

- Terms: **MIT-CMU**; direct.
- [Official exact-version metadata](https://pypi.org/pypi/pillow/13.0.0/json).
- [pillow-13.0.0/LICENSE](third_party/licenses/15181e7363dca9aed78b79bebebc7fde7f1814b8bd311ea3b87ae8ccadfc185b.txt).
- [pillow-13.0.0/Tests/fonts/DejaVuSans/LICENSE.txt](third_party/licenses/ba4aee7ef5b2ebc285e76df2497953d8a6e7480bc249f4e0a55f1199a3396622.txt).
- [pillow-13.0.0/Tests/fonts/LICENSE.txt](third_party/licenses/b79f6f6a2fc060b2e0a6e7a6946c446ae199bec07b92a3df1295975e25c4d96b.txt).
- [pillow-13.0.0/Tests/icc/LICENSE.txt](third_party/licenses/09e62757edb34e284bc11c54e3429b438d9db37f46c9cb36bd57b1b25ae36184.txt).
- [pillow-13.0.0/docs/COPYING](third_party/licenses/d44ce2bbf81806be0eb34ec0ecb0cb013ccd56a94057daf214fb7381adde8f0c.txt).
- [pillow-13.0.0/src/thirdparty/raqm/AUTHORS](third_party/licenses/e81eb8c13d248620f229af26700a5d8c928bac0fd971cae6e76e2f88228ea9e2.txt).
- [pillow-13.0.0/src/thirdparty/raqm/COPYING](third_party/licenses/f6baa5c872ed0c35cde377735f930d97a23e08065d87cf34d766b3aad5beed1e.txt).
- [pillow-13.0.0.dist-info/licenses/LICENSE](third_party/licenses/e203e678a5115078b8e793ce4f48265a6790d6ff9c5653e4470fff8fb832feac.txt).
- [pillow-13.0.0.dist-info/licenses/LICENSE](third_party/licenses/dda12a98c1979cf3d94df1cff45d27a4cb3f04a60c76f76902ac54cac03ec0ce.txt).

### psycopg@3.3.6

- Terms: **LGPL-3.0-only**; direct.
- [Official exact-version metadata](https://pypi.org/pypi/psycopg/3.3.6/json).
- [psycopg-3.3.6/LICENSE.txt](third_party/licenses/e3a994d82e644b03a792a930f574002658412f62407f5fee083f2555c5f23118.txt).
- [psycopg-3.3.6.dist-info/licenses/LICENSE.txt](third_party/licenses/e3a994d82e644b03a792a930f574002658412f62407f5fee083f2555c5f23118.txt).

### psycopg-binary@3.3.6

- Terms: **LGPL-3.0-only**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/psycopg-binary/3.3.6/json).
- [psycopg_binary-3.3.6.dist-info/licenses/LICENSE.txt](third_party/licenses/e3a994d82e644b03a792a930f574002658412f62407f5fee083f2555c5f23118.txt).

### pycparser@3.12

- Terms: **BSD-3-Clause**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/pycparser/3.12/json).
- [pycparser-3.12/LICENSE](third_party/licenses/5be5ebd3dece39db29ac8d217fa9c4007da6afd676779a0b815bc9ffcdd2818d.txt).
- [pycparser-3.12.dist-info/licenses/LICENSE](third_party/licenses/5be5ebd3dece39db29ac8d217fa9c4007da6afd676779a0b815bc9ffcdd2818d.txt).

### pyopenssl@26.4.0

- Terms: **Apache-2.0**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/pyopenssl/26.4.0/json).
- [pyopenssl-26.4.0/LICENSE](third_party/licenses/cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30.txt).
- [pyopenssl-26.4.0.dist-info/licenses/LICENSE](third_party/licenses/cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30.txt).

### python-dotenv@1.2.4

- Terms: **BSD-3-Clause**; direct.
- [Official exact-version metadata](https://pypi.org/pypi/python-dotenv/1.2.4/json).
- [python_dotenv-1.2.4/LICENSE](third_party/licenses/80619b7049f08c81683ad0e01f08f257a840652dd71ee83146d36658c7d2c2b9.txt).
- [python_dotenv-1.2.4/docs/license.md](third_party/licenses/80619b7049f08c81683ad0e01f08f257a840652dd71ee83146d36658c7d2c2b9.txt).
- [python_dotenv-1.2.4.dist-info/licenses/LICENSE](third_party/licenses/80619b7049f08c81683ad0e01f08f257a840652dd71ee83146d36658c7d2c2b9.txt).

### redis@7.4.1

- Terms: **MIT**; direct.
- [Official exact-version metadata](https://pypi.org/pypi/redis/7.4.1/json).
- [redis-7.4.1/LICENSE](third_party/licenses/a57b250a5bf03d7afe55b74063313f2adb7b00d546c0ab149a89398333fe3cc8.txt).
- [redis-7.4.1.dist-info/licenses/LICENSE](third_party/licenses/a57b250a5bf03d7afe55b74063313f2adb7b00d546c0ab149a89398333fe3cc8.txt).

### service-identity@26.1.0

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/service-identity/26.1.0/json).
- [service_identity-26.1.0/docs/license.md](third_party/licenses/ba31d81dc4f32f536d27f1753a2f524bd8b6b0a61331171a2f4a4f1dc6d82f2e.txt).
- [service_identity-26.1.0/LICENSE](third_party/licenses/24bd0a9ba7d0eae08a3a6e32a1b09f8e6871fa0325520a2fcb00e1539eaa602a.txt).
- [service_identity-26.1.0.dist-info/licenses/LICENSE](third_party/licenses/24bd0a9ba7d0eae08a3a6e32a1b09f8e6871fa0325520a2fcb00e1539eaa602a.txt).

### sqlparse@0.6.0

- Terms: **BSD-3-Clause**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/sqlparse/0.6.0/json).
- [sqlparse-0.6.0/docs/source/license.rst](third_party/licenses/3eedcbb298ec873b65dc97b6116c997974d2b4d9f38ddf51b7ada37f5e15770c.txt).
- [sqlparse-0.6.0/AUTHORS](third_party/licenses/fee330a5b516ad49a8453b0ea6813c89cb8ec4e0f34007946f6efabd0271e399.txt).
- [sqlparse-0.6.0/LICENSE](third_party/licenses/c1938235b80d39e93138eae89edc3af67e18ecbc40d266529fa57b2dce426310.txt).
- [sqlparse-0.6.0.dist-info/licenses/AUTHORS](third_party/licenses/fee330a5b516ad49a8453b0ea6813c89cb8ec4e0f34007946f6efabd0271e399.txt).
- [sqlparse-0.6.0.dist-info/licenses/LICENSE](third_party/licenses/c1938235b80d39e93138eae89edc3af67e18ecbc40d266529fa57b2dce426310.txt).

### twisted@26.10.0

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/twisted/26.10.0/json).
- [twisted-26.10.0/LICENSE](third_party/licenses/d7a2f74fe5c2b3f610052b75b5a131728c49823b28088893dacacf8d58849a4d.txt).
- [twisted-26.10.0.dist-info/licenses/LICENSE](third_party/licenses/d7a2f74fe5c2b3f610052b75b5a131728c49823b28088893dacacf8d58849a4d.txt).

### txaio@26.6.1

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/txaio/26.6.1/json).
- [txaio-26.6.1/.ai/LICENSE](third_party/licenses/98e2b039bb715477f767d43c0435779e85505ec9708940d733faaac10d172ef7.txt).
- [txaio-26.6.1/.cicd/LICENSE](third_party/licenses/98e2b039bb715477f767d43c0435779e85505ec9708940d733faaac10d172ef7.txt).
- [txaio-26.6.1/LICENSE](third_party/licenses/e7b0171093d8d2cec2db922db6d7634b5ddbb0338de111b38857d3160a7ea770.txt).
- [txaio-26.6.1.dist-info/licenses/LICENSE](third_party/licenses/e7b0171093d8d2cec2db922db6d7634b5ddbb0338de111b38857d3160a7ea770.txt).

### typing-extensions@4.16.0

- Terms: **PSF-2.0**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/typing-extensions/4.16.0/json).
- [typing_extensions-4.16.0/LICENSE](third_party/licenses/3b2f81fe21d181c499c59a256c8e1968455d6689d269aa85373bfb6af41da3bf.txt).
- [typing_extensions-4.16.0.dist-info/licenses/LICENSE](third_party/licenses/3b2f81fe21d181c499c59a256c8e1968455d6689d269aa85373bfb6af41da3bf.txt).

### tzdata@2026.5

- Terms: **Apache-2.0**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/tzdata/2026.5/json).
- [tzdata-2026.5/LICENSE](third_party/licenses/df58f69ea88683035d720b5375bcef0cf5aeaa98a1d098d572e0992c378deb46.txt).
- [tzdata-2026.5/licenses/LICENSE_APACHE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).
- [tzdata-2026.5.dist-info/licenses/LICENSE](third_party/licenses/df58f69ea88683035d720b5375bcef0cf5aeaa98a1d098d572e0992c378deb46.txt).
- [tzdata-2026.5.dist-info/licenses/licenses/LICENSE_APACHE](third_party/licenses/c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4.txt).

### u-msgpack-python@2.9.0

- Terms: **MIT**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/u-msgpack-python/2.9.0/json).
- [u_msgpack_python-2.9.0/LICENSE](third_party/licenses/909ec71d69e24d99a2d1afe0e67f33ba074b93cadd66d30b056fda99683ce70e.txt).
- [u_msgpack_python-2.9.0.dist-info/licenses/LICENSE](third_party/licenses/909ec71d69e24d99a2d1afe0e67f33ba074b93cadd66d30b056fda99683ce70e.txt).

### ujson@6.1.0

- Terms: **BSD-3-Clause AND TCL**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/ujson/6.1.0/json).
- [ujson-6.1.0/LICENSE.txt](third_party/licenses/36866344f0a486541bd9800f1a407a056c0c214a82c658f059694daf3dc394d2.txt).
- [ujson-6.1.0/src/ujson/deps/double-conversion/AUTHORS](third_party/licenses/02f8e5babc63a87d460219a74b97e15046d198ed3bab061e3d46b4f44ea77a9d.txt).
- [ujson-6.1.0/src/ujson/deps/double-conversion/COPYING](third_party/licenses/4af93c12062c58058378de2397dc1c92bbff9ddfb1d583a01c84127557ce97ca.txt).
- [ujson-6.1.0/src/ujson/deps/double-conversion/LICENSE](third_party/licenses/4af93c12062c58058378de2397dc1c92bbff9ddfb1d583a01c84127557ce97ca.txt).
- [ujson-6.1.0.dist-info/licenses/LICENSE.txt](third_party/licenses/36866344f0a486541bd9800f1a407a056c0c214a82c658f059694daf3dc394d2.txt).

### zope-interface@8.7

- Terms: **ZPL-2.1**; transitive.
- [Official exact-version metadata](https://pypi.org/pypi/zope-interface/8.7/json).
- [zope_interface-8.7/COPYRIGHT.txt](third_party/licenses/b9bff5ab8be7e1f0c5d59ec258f3b401249ef50d41adb647beb58104cffccb27.txt).
- [zope_interface-8.7/LICENSE.txt](third_party/licenses/3e671db11df687516cc1db5b3d65e4aa383eaca3c20cea3faf53a0f7335d0a3c.txt).
- [zope_interface-8.7.dist-info/licenses/LICENSE.txt](third_party/licenses/3e671db11df687516cc1db5b3d65e4aa383eaca3c20cea3faf53a0f7335d0a3c.txt).

## Additional official/reference texts

- [MIT-reference](third_party/licenses/b05785f9f18e6716bab63424b11454513b9943a222595b70411009202fc592b5.txt) — [source](https://raw.githubusercontent.com/spdx/license-list-data/main/text/MIT.txt).
- [CC0-reference](third_party/licenses/a2010f343487d3f7618affe54f789f5487602331c0a8d03f49e9a7c547cf0499.txt) — [source](https://raw.githubusercontent.com/spdx/license-list-data/main/text/CC0-1.0.txt).
- [LGPL3-reference](third_party/licenses/996af0513df21f7496288951c41428a03c174e9e4a9d63665c57d670f845ccb1.txt) — [source](https://raw.githubusercontent.com/spdx/license-list-data/main/text/LGPL-3.0-only.txt).
- [GPL3-reference](third_party/licenses/fb981668c18a279e285fc4d83fba1e836cc84dd4daa73c9697d3cfd2d8aca6e0.txt) — [source](https://raw.githubusercontent.com/spdx/license-list-data/main/text/GPL-3.0-only.txt).
- [Redis8.0.5](third_party/licenses/4a0e416b9537688f30dfe69ddaceb2ca64d96b7df02a0a6760d376890ddc4e40.txt) — [source](https://raw.githubusercontent.com/redis/redis/8.0.5/LICENSE.txt).
- [MPL1.1-reference](third_party/licenses/6214f8b1300bb9f37b16ebc146f8f61af0187e0025042ff95c8b3030744a8795.txt) — [source](https://raw.githubusercontent.com/spdx/license-list-data/main/text/MPL-1.1.txt).
- [Apache2-reference](third_party/licenses/074e6e32c86a4c0ef8b3ed25b721ca23aca83df277cd88106ef7177c354615ff.txt) — [source](https://raw.githubusercontent.com/spdx/license-list-data/main/text/Apache-2.0.txt).
- [BSD2-reference](third_party/licenses/017b5ee48f680e82cba79141c7895a1f02b856df2512225f5c427fe36765ef0b.txt) — [source](https://raw.githubusercontent.com/spdx/license-list-data/main/text/BSD-2-Clause.txt).
- [PostgreSQL18.4](third_party/licenses/3d6af92ff8a4c2cdf69afb1cf44edea727922f5cd0cf8b5f72b11cdecac8fdfd.txt) — [source](https://raw.githubusercontent.com/postgres/postgres/REL_18_4/COPYRIGHT).
- [OpenSSL4.0.3](third_party/licenses/7d5450cb2d142651b8afa315b5f238efc805dad827d91ba367d8516bc9d49e7a.txt) — [source](https://raw.githubusercontent.com/openssl/openssl/openssl-4.0.3/LICENSE.txt).

## Metadata limitations

55 npm archives omit standalone license files. Exact README/author headers are retained and supplemented with upstream texts where available. Standard license references are explicitly marked; their template placeholders do not invent copyright holders. `client-only@0.0.1` has an MIT declaration but no packaged copyright/license file or upstream repository. Its code is not vendored in this source repository. Resolve release-specific missing notices/source before redistributing an actual binary artifact.

No third-party rights are withdrawn by DevChat’s proprietary notice. These notices do not grant a general license to original DevChat code.

Text-preservation note: upstream legal wording is unchanged; UTF-8/LF, trailing line whitespace and final blank lines were normalized. Original hash-verified archives and original text copies remain in ignored local audit evidence.
