# Corresponding Source delivery policy

Adopted release policy, 2026-12-06. Responsible maintainer: count-rzy.
Canonical alpha snapshot: https://github.com/count-rzy/DevChat/tree/main (ongoing development: `dev`).
License adoption does not authorize deployment or certify a binary source bundle.

Before serving or conveying an adopted AGPL DevChat build:

1. Assign the exact release/source revision and hashes of the JS, WASM and any
   distributed server/container artifacts. Keep original and local patch history.
2. Prepare machine-readable source in its preferred editable form: application
   frontend/backend/DS, migrations, interface definitions, generated-code inputs,
   dependency locks, configuration templates and build/install/run scripts.
3. For a future Wire integration, include the required exact CoreCrypto Rust/browser bindings/WASM dependency
   source, selected features/patches and build instructions. Map every delivered
   binary/native dependency to its license, notices and applicable source delivery
   or library replacement/relinking mechanism. A package URL/SBOM alone is not CS.
4. Apply the actual System Library/general-purpose tool exceptions in AGPL §1.
   Do not exclude required source merely because a package manager fetches it.
   Assess Installation Information under §6 if conveying in a User Product.
5. Provide a prominent bilingual Source / Исходники link for network users to
   the exact version's source archive, free of charge through customary copying
   means. For browser object-code delivery, supply source access in compliance
   with §6, normally alongside the object build under §6(d). Do not point only
   to an unrelated latest branch or make recipients ask for discretionary approval.
6. Include AGPL, applicable GPL/LGPL/MIT/Apache/MPL/OFL and other licenses,
   copyright/NOTICE records, modification notices and required source/build data.
   No NDA, redistribution ban or added payment condition on source rights.
7. Verify the link/archive against the deployed hashes before deployment and
   preserve availability for as long as the applicable delivery method requires.
   Do not choose the written-offer route casually; its §6 duration/scope differs.

No user database, messages, real credentials, `.env`, private keys, personal media,
browser profiles or secret-bearing raw lab fixtures belong in the source bundle.
Provide required templates and reproducible synthetic setup instead. Archive
access must not depend on secrets needed only to operate the original service.

Network source obligations under §13 attach to the described modified covered
versions and covered GPLv3 combination. Independent services are not automatically
covered merely by speaking a protocol. This operational policy requires
source for every deployed DevChat version rather than relying on an exemption.

For each release, record its full Git SHA and artifact hashes in a release manifest.
Host the complete source bundle as a public GitHub release asset for that revision;
verify anonymous download and rebuilding before serving that build. A GitHub
archive at `https://github.com/count-rzy/DevChat/archive/<FULL_SHA>.tar.gz`
provides the tracked tree only: supplement it with any required dependency source
and build inputs absent from Git. A moving `dev` link is navigation, not the
version-specific source offer.

The alpha source snapshot adds tracked application code and build instructions, but no hosted build or binary deployment is approved. A prominent
EN/RU Source link to the verified exact-release bundle remains a deployment gate;
no endpoint or runtime behavior is added here. No production build or deployment
is approved by this policy. Source availability for applicable distributions must
be checked by count-rzy for each release, including third-party obligations.
