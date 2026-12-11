# Changelog

All notable changes to the **Serecolipringo specification and setup board** will be documented in this file.

## [Unreleased]

### Added
- The current board is served at [GitHub Pages](https://grifortis.github.io/serecolipringo/). The signed release file remains the copy to verify.

## 0.1.1 - 2026-12-11

### Added
- Terms of use on every load, taken from DuraShare HTML: the unaudited-software notice and liability disclaimer, adapted to the setup board. The page stays locked until the box is ticked and Continue is pressed.

### Changed
- README opens on the setup board: what the single-file tool does, and a screenshot of fictional template T3.

## 0.1.0 - 2026-12-10

First public version: Serecolipringo **v0.1.0**.

### Added
- Specification ([SPEC.md](SPEC.md)): seven domain scores per pile, each read against floors set by the pile's job and the owner's needs; the spine and nine modules of questions; 14 computed measures; scoring rules and breakers; outputs and privacy rules; saved file formats; and conformance.
- Eight fictional test setups, T1 to T8, as canonical vectors in [test_vectors/vectors.json](test_vectors/vectors.json).
- `serecolipringo.html`: a single-file, air-gapped setup board that implements the specification. Its content security policy blocks every network connection. It saves boards encrypted with a passphrase (AES-256-GCM, PBKDF2-SHA256 at 600,000 rounds) or as a sealed copy whose key is split in two.
- Engine tests in Node and browser tests in Playwright: conformance with the vectors, the specification's question and floor tables, one release version across files, saved files, and the air gap.
- CI (secret scanning, lint, dependency audit, tests, CI gate), CodeQL analysis, Dependabot, and a fail-closed Release Verify workflow for locally signed releases. Actions are pinned by commit SHA.
- [RELEASE.md](RELEASE.md), [docs/release-verification.md](docs/release-verification.md) and the GRIFORTIS public key.
- [docs/workshop.md](docs/workshop.md): the record of the TABConf 8 workshop where the questionnaire was first drafted.
- Licenses: MIT for code; CC BY 4.0 for the specification and docs.

### Changed
- README describes the specification and the setup board.
- Issue forms: bug reports, feature requests and spec reviews replace the workshop's question forms, which are kept in the workshop record.

### Removed
- `WORKSHOP.md`, now [docs/workshop.md](docs/workshop.md).
