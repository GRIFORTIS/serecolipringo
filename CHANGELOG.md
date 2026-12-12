# Changelog

All notable changes to the **Serecolipringo specification and setup board** will be documented in this file.

## [Unreleased]

## 0.1.2 - 2026-12-12

### Added
- The current board is served at [GitHub Pages](https://grifortis.github.io/serecolipringo/). The signed release file remains the copy to verify.
- The page carries its MIT license: the full text in a comment at the top of the file, and a line at the foot of the left bar.
- The terms of use and the license line name the repository, `github.com/GRIFORTIS/serecolipringo`, in plain text. The page still links nowhere.
- SPEC.md, Vocabulary: "The seven domains", the question each domain asks of a pile and what it looks at.
- The board says what each domain asks: on a line under each domain in the score tables, in the chart's hover box, and in the new note "The seven domains". A domain's breakdown opens with what it looks at. The page carries the spec's wording word for word, and a test holds them equal.
- SPEC.md, "Asking order": the order the tool asks each element's questions in, by subject. A test holds the page to it, and the browser tests check every panel of every template.

### Changed
- Terms of use: "You must be offline" is now "For your real setup, go offline". An online copy is for trying the fictional templates; a real setup belongs in the verified file on an offline computer.
- The footer is gone. "Templates: what the rules produce" and "Running it offline" open from the left bar, over the board, with "The seven domains"; the license line sits under them. On a laptop screen the page now fits the window: the palette and the panel scroll on their own, and the header stays in view.
- The board asks by subject instead of by ID. A wallet's practice questions sit under three headings: the coins and their use; theft, coercion and loss; succession and changes to the setup. Coin control (QP4) now follows the other questions about the coins. CP2 follows CP1. Lightning's restore rehearsal follows its backups. A sharing ceremony asks where it ran, then how and by whom the key is rebuilt, then how its shares are checked. A holder's checks before releasing (PH2 to PH4) follow H5. A place's two access questions sit together. The owner's will question follows the succession runner. Question IDs don't change, so saved boards and the test vectors still match.
- A canary's watchers are asked once, in M1. SC2 is now read from them: 0 when no one watches, 3 when the owner is among the watchers or an alert service is the only one, 5 when others watch and the owner does not. T6's scores don't change; its inventory in the test vectors drops its SC2 answer. On a board saved earlier, an SC2 answer is ignored and the score comes from M1.
- README, Public record: the two Bitcoin Discord calls where Serecolipringo was introduced and the v0.1.0 tool was first shown. The README and [docs/workshop.md](docs/workshop.md) now count the TABConf 8 workshop as 18 people in 6 groups, each filing under one GitHub account.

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
