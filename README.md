# Serecolipringo

[![Security: Unaudited](https://img.shields.io/badge/Security-Unaudited-orange)](https://github.com/GRIFORTIS/.github/blob/main/SECURITY.md)
[![CI](https://github.com/GRIFORTIS/serecolipringo/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/GRIFORTIS/serecolipringo/actions/workflows/ci.yml)
[![CodeQL](https://github.com/GRIFORTIS/serecolipringo/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/GRIFORTIS/serecolipringo/actions/workflows/codeql.yml)
[![CI Toolchain: Node.js 24](https://img.shields.io/badge/CI%20toolchain-Node.js%2024-339933)](https://github.com/GRIFORTIS/serecolipringo/actions/workflows/ci.yml)
[![Spec: CC BY 4.0](https://img.shields.io/badge/Spec-CC%20BY%204.0-green.svg)](LICENSE-SPEC.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

![The Serecolipringo setup board with the fictional template T3 Classic 2-of-3: the owner, signers, keys and metal copies drawn as cards in two homes and an office, and, on the right, the Savings pile's seven-domain shape, its scores against their floors, and the breaker holding Coercion down](docs/images/setup-board.png)

## What is this?

**Draw a Bitcoin self-custody setup. See where it is weak.**

`serecolipringo.html` is a setup board: a single HTML file that runs in a browser on an offline computer. Draw your setup as cards (wallets, keys, signers, backup pieces, the people who hold them and the places they are kept), link them, and answer plain questions about each card. The board scores every pile of funds in seven domains, sets each score against the floor that pile's job calls for, and says in plain sentences what holds each domain down and what is still unknown.

It never asks for a secret: labels such as "Key A" or "Place B" are enough. There is no installation, no account and no internet connection. Everything is inline, with no runtime dependencies, and its content security policy blocks every network connection. Verify the file, then open it offline.

**On the board, you can:**

- Draw a setup as labelled cards and frames: piles, keys, signers, backup pieces, holders and places
- Select any card to answer its questions; links and frames on the board are answers too
- See each pile's seven-domain shape against its floors, and every pile overlaid without averaging
- Read why each domain scored what it did, the breakers holding it down, and what is still unknown
- Copy or save a shape report worded with labels only
- Load the eight fictional test setups and check the page's results against the specification's
- Save the board encrypted with a passphrase, or as a sealed copy whose key is split in two

**Get it:** [latest release](https://github.com/GRIFORTIS/serecolipringo/releases/latest), then [verify before use](#verify-before-use-required) and follow [Usage](#usage). A copy of the current board is also at [grifortis.github.io/serecolipringo](https://grifortis.github.io/serecolipringo/). Verify the release file before describing a real setup.

Serecolipringo is a draft. Its questions, scores and floors have **not** been independently reviewed, and it is not financial, legal or tax advice. See [Disclaimer](#disclaimer).

## SeReCoLiPrInGo

The board runs the Serecolipringo framework, defined in the [specification](SPEC.md). Bitcoin self-custody is not one problem. It's seven: **Se**curity, **Re**silience, **Co**ercion, **Li**quidity, **Pr**ivacy, **In**heritance and **Go**vernance. They compete, so a setup that maximizes one usually pays for it in another. **SeReCoLiPrInGo** turns plain facts about a setup into seven scores for each pile of funds, each read against a floor set by what that pile is for, without ever asking for a secret. For the broader rationale, read [Self-Custody Is Not One Problem. It's Seven. Meet the SeReCoLiPrInGo.](https://grifortis.com/blogs/articles/self-custody-is-not-one-problem-its-seven-meet-the-serecolipringo)

Key features (see [How it works](#how-it-works) for details):
- Seven domains, scored apart: no total score, and no domain hides another
- Per pile, against its job: a spending pile and a savings vault are held to different floors
- Facts, not feelings: every question asks about the setup; "I don't know" scores 0 and goes on a find-out list
- Simple facts in, compound facts computed: nobody does threshold arithmetic in their head
- Breakers: one fatal answer caps a domain, however good the rest is
- Labels, never secrets: no words, passphrases, addresses, amounts, names or locations
- One spine for any setup, from one key with a paper copy to a multi-party estate

## The seven domains

| Domain | The question it answers |
| --- | --- |
| Security | If someone gets hold of some of your material, can they still spend? |
| Resilience | Can you recover after a device dies, a file corrupts, a house is gone, or years pass untouched? |
| Coercion | Can someone force a spend out of you right now, under pressure? |
| Liquidity | Can you spend when life requires it, without a shortcut that undoes everything else? |
| Privacy | Can an outside observer tell you're a holder, size your holdings, or trace what you do? |
| Inheritance | Can someone who isn't you carry this forward if you die or lose capacity? |
| Governance | Who may change the setup, who runs it if something happens, and will it hold up with taxes, regulators and courts? |

No setup maximizes all seven. That is why there is no total, and why each pile is judged against its own floors.

## How it works

- **Piles:** funds are split into piles, each with one job: spending, reserve, savings, surrender (handed over under coercion), canary (a tripwire), operating or other. The tool calls a pile a wallet.
- **The spine:** every setup answers the same few questions about its piles, keys, backup pieces, holders and places. One key with one paper copy at home answers about 20.
- **Modules:** nine modules open only when the facts call for them: signers, passphrases, threshold backups, multisig, conditional paths, professional holders, Lightning, provider-controlled piles, and surrender and canary piles.
- **Computed measures:** the engine derives 14 measures that are never asked, such as how many agents could steal a pile, how many events it survives, and how fast the owner alone could be forced to spend.
- **Scores and breakers:** each domain is the weighted average of its factors, shifted by side effects, capped by any breaker, and shown rounded to the nearest half point.
- **Floors:** needs questions, never scored, set each pile's floor per domain from its job and the owner's situation. The owner can override any floor, and the report marks it.
- **Outputs:** a shape per pile, a generated description, the gaps and breakers holding each domain down, and a find-out list.

Authorization and backup are separate layers: who may spend is asked apart from how each key survives. The [specification](SPEC.md) defines every question, measure, score and floor.

## What it is not

- **Not** a product rating. Mechanisms appear only as examples; questions measure properties.
- **Not** financial, legal or tax advice.
- **Not** a place for secrets. The board holds labels and relationships only, and is itself sensitive: keep it apart from the pieces it describes.
- **Not** independently reviewed; the specification and tool are published as-is.

## Links

- **Latest release**: [releases/latest](https://github.com/GRIFORTIS/serecolipringo/releases/latest)
- **Board in the browser**: [grifortis.github.io/serecolipringo](https://grifortis.github.io/serecolipringo/)
- **Specification**: [SPEC](SPEC.md)
- **Test setups**: [test_vectors/vectors.json](test_vectors/vectors.json)
- **TABConf 8 workshop**: [docs/workshop](docs/workshop.md)
- **Article**: [Self-Custody Is Not One Problem. It's Seven.](https://grifortis.com/blogs/articles/self-custody-is-not-one-problem-its-seven-meet-the-serecolipringo)
- **Related**: [DuraShare](https://github.com/GRIFORTIS/durashare), whose Share Manifest the specification models
- **Security**: [SECURITY](https://github.com/GRIFORTIS/.github/blob/main/SECURITY.md)

## Security

The setup board saves files with standard browser cryptography (AES-256-GCM, with PBKDF2-SHA256 at 600,000 rounds for a passphrase) but has **NOT** been professionally audited.

**Never enter a secret**: the board needs labels and relationships only.

**Canonical security posture**: [SECURITY](https://github.com/GRIFORTIS/.github/blob/main/SECURITY.md)

## Verify Before Use (Required)

**CRITICAL**: Before describing a real setup, verify the HTML file hasn't been tampered with.

### 1. Import GRIFORTIS Public Key (One-Time)

```bash
curl -fsSL https://raw.githubusercontent.com/GRIFORTIS/durashare/main/GRIFORTIS-PGP-PUBLIC-KEY.asc | gpg --import
```

**Verify fingerprint:**
```bash
gpg --fingerprint security@grifortis.com
```

**Expected**: `7921 FD56 9450 8DA4 020E  671F 4CFE 6248 C57F 15DF`

### 2. Download Release Files

```bash
# Replace VERSION with the release to verify
VERSION="v0.1.2"
curl -fsSL -O "https://github.com/GRIFORTIS/serecolipringo/releases/download/${VERSION}/serecolipringo.html"
curl -fsSL -O "https://github.com/GRIFORTIS/serecolipringo/releases/download/${VERSION}/serecolipringo.html.asc"
curl -fsSL -O "https://github.com/GRIFORTIS/serecolipringo/releases/download/${VERSION}/CHECKSUMS.txt"
curl -fsSL -O "https://github.com/GRIFORTIS/serecolipringo/releases/download/${VERSION}/CHECKSUMS.txt.asc"
curl -fsSL -O "https://github.com/GRIFORTIS/serecolipringo/releases/download/${VERSION}/CHECKSUMS.json"
curl -fsSL -O "https://github.com/GRIFORTIS/serecolipringo/releases/download/${VERSION}/CHECKSUMS.json.asc"
```

### 3. Verify GPG Signature

```bash
gpg --verify serecolipringo.html.asc serecolipringo.html
```

**Expected output**: `Good signature from "GRIFORTIS <security@grifortis.com>"`

### 4. Verify Checksum (Optional but Recommended)

```bash
gpg --verify CHECKSUMS.txt.asc CHECKSUMS.txt
gpg --verify CHECKSUMS.json.asc CHECKSUMS.json
sha256sum --check CHECKSUMS.txt --ignore-missing
```

## Usage

1. Open `serecolipringo.html` in any modern browser (Chrome, Firefox, Safari, Edge)
2. Start a new board, or load a fictional template to see how a setup is drawn
3. **Use fictional labels only**: never seed words, passphrases, addresses, balances, names or locations

**No installation, no dependencies, no network connection required.**

**For maximum privacy**, run from a [Tails OS](https://tails.boum.org/) session booted from a USB drive, and save the board only encrypted. The board maps who holds what and where: treat it like a DuraShare Manifest and keep it apart from the pieces it describes.

## For Developers

See [`TESTING`](./TESTING.md) for local test commands (CI parity).

Maintainers: see [`RELEASE.md`](./RELEASE.md) for the signed-tag release process and automated verify gate, and [`docs/release-verification.md`](docs/release-verification.md) for what a verified release proves.

## Conformance Validation

The eight fictional test setups in [test_vectors/vectors.json](test_vectors/vectors.json) are the canonical vectors. Implementations claiming Serecolipringo v0.1.2 compatibility must reproduce every setup's results: per pile and domain, the score, the shown score, the floor, the band and every factor. The tests also check that the page's answer scores, breakers, side effects and base floors match the tables in [SPEC.md](SPEC.md).

Tests run automatically in CI on every push/PR.

## Engagement

### Public record

Dated public discussion of the framework. This is not an endorsement.

- 2026-10-13 - [Workshop Serecolipringo at TABConf 8](https://github.com/TABConf/8.tabconf.com/issues/78) - 18 people, in 6 groups each filing under one GitHub account, drafted seven questions for the questionnaire as public GitHub issues, one table per domain. Read how it ran and where each draft went in [`docs/workshop`](docs/workshop.md).
- 2026-12-03 - [Bitcoin Discord - Call da Aristocracia nº 141](https://x.com/narcelio/status/2128627296915403253) - Serecolipringo was introduced at this weekly live discussion hosted by Narcélio, with a first look at the tool, then still being built.
- 2026-12-10 - [Bitcoin Discord - Call da Aristocracia nº 142](https://x.com/narcelio/status/2131162481238143243) - the v0.1.0 tool was shown in public for the first time at this weekly live discussion hosted by Narcélio, and the call discussed setups and their trade-offs.

## Contributing

See [CONTRIBUTING](https://github.com/GRIFORTIS/.github/blob/main/CONTRIBUTING.md). Use only fictional examples in issues and pull requests.

## People

### Renato Schiavinato Lopez — Founder & Framework Author
- Creator of Serecolipringo.
- [LinkedIn](https://www.linkedin.com/in/renato-agile-coach/) · [GitHub](https://github.com/renatoslopes) · [Twitter/X](https://x.com/renatoslopes)

## Licenses
- **Code**: [MIT License](LICENSE)
- **Specification and docs**: [CC BY 4.0](LICENSE-SPEC.md)

## Disclaimer

Software has been thoroughly tested and is not known to contain errors. It is made available in good faith, as is, so use at your own risk. The author does not assume any responsibility for any damage, financial or other, that may result from using this software. The specification and tool have not been independently reviewed. Serecolipringo scores the shape of a setup and is not financial, legal or tax advice. **Never enter a secret.** See [SECURITY](https://github.com/GRIFORTIS/.github/blob/main/SECURITY.md).

---

**Maintained by**: [GRIFORTIS](https://github.com/GRIFORTIS)
