// One release version everywhere. package.json holds it; the page's header shows it (tests/single-file.test.mjs),
// and SPEC.md, the page's script headers and the test vectors name it. Release Verify checks the git tag against it.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { html } from './helpers/page.mjs';
import { specText } from './helpers/spec.mjs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const { version } = JSON.parse(read('../package.json'));
const vectors = JSON.parse(read('../test_vectors/vectors.json'));

// every version a text names as "Serecolipringo vX.Y.Z", once each
const named = (text) => [...new Set([...text.matchAll(/Serecolipringo v(\d+\.\d+\.\d+)/g)].map(m => m[1]))];

describe('release version', () => {
  it('SPEC.md defines the version of package.json, and names no other', () => {
    assert.ok(specText.includes(`This document defines Serecolipringo v${version}.`));
    assert.deepEqual(named(specText), [version]);
  });

  it('the test vectors name it', () => {
    assert.deepEqual(named(vectors.spec), [version]);
  });

  it('the page\'s script headers name it, and no other', () => {
    assert.deepEqual(named(html), [version]);
  });
});
