# Testing Guide

This document explains how to run the Serecolipringo test suite locally and how conformance is validated.

---

## Quick start

```bash
npm ci
npm test
```

`npm test` runs two suites:

- `npm run test:engine`: the page's engine in Node (`node --test`), with no browser.
- `npm run test:browser`: Playwright opens `serecolipringo.html` from the file, as a user does, with no server and no browser flags.

On **macOS**, browser tests use your installed **Google Chrome** (`channel: 'chrome'`). You do not need `npx playwright install` unless you run on Linux/Windows or in CI.

On Linux/Windows (or if Chrome is not installed), use bundled Chromium:

```bash
npx playwright install chromium
npm test
```

Local runs write Playwright artifacts to the system's temporary folder, not to the repository.

---

## Full local check (CI parity)

```bash
npm ci
npm run lint
npm audit --audit-level=high
npm test
```

`npm run lint` checks the tests and the page's inline scripts in place, so every message points at a line of `serecolipringo.html`.

---

## Conformance validation (canonical test vectors)

Conformance is defined by the eight fictional test setups in [test_vectors/vectors.json](test_vectors/vectors.json), described in [SPEC.md, Test setups](SPEC.md#test-setups).

The engine suite checks that:

- every setup reproduces its vector: per pile and domain, the score, the shown score, the floor, the band and every factor;
- the page's answer scores, breakers, side effects and base floors match the question and floor tables in [SPEC.md](SPEC.md);
- the page asks each element's questions in SPEC.md's asking order, and words each domain's question as SPEC.md does;
- the page stays one file that loads nothing from outside, links nowhere, and carries its MIT license word for word;
- `package.json`, the page, `SPEC.md` and the vectors name one release version.

The browser suite checks the board on the same setups, the question order of every panel, saved and opened files, the terms of use shown on every load, the notes in the left bar and a page that fits a laptop screen, and that the page refuses every network connection.

When changing a question or a scoring rule, keep the vectors' results, or change them on purpose and say why, as the specification requires.
