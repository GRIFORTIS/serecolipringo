// test_vectors/vectors.json, the spec's machine-readable test setups (SPEC.md, "Test setups"). The page embeds the
// same setups, SPEC.md's tables state their bands, and the engine must reproduce every per-factor value exactly.
// A deliberate rule change updates the values it changes in the file, so the change shows in review.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SPEC, VECTORS, DOMS, evaluate, plain } from './helpers/page.mjs';
import { EXPECTED_BANDS } from './helpers/spec.mjs';

const doc = JSON.parse(readFileSync(new URL('../test_vectors/vectors.json', import.meta.url), 'utf8'));

// every pile's values per domain, in the file's shape
const resultsOf = (inv) => Object.fromEntries(evaluate(inv).piles.map(p => [p.id, Object.fromEntries(DOMS.map(d => {
  const x = p.D[d];
  return [d, { score: x.score, shown: x.shown, fbar: x.fbar, shift: x.shift, cap: x.cap, floor: x.floor, met: x.met, band: x.band,
    factors: x.f.map(f => [f.id, f.v, f.w]) }];
}))]));

describe('test vectors file', () => {
  it('names its format, the spec it serves and the seven domains', () => {
    assert.equal(doc.format, 'serecolipringo-test-vectors');
    assert.match(doc.spec, /^SPEC\.md/);
    assert.deepEqual(doc.domains, Object.fromEntries(DOMS.map(d => [d, SPEC.DNAME[d]])));
  });

  it('holds the setups the page embeds, field for field', () => {
    assert.deepEqual(doc.setups.map(({ results, ...setup }) => setup), VECTORS);
  });

  it('expects the bands of SPEC.md', () => {
    assert.deepEqual(doc.setups.map(s => s.id), Object.keys(EXPECTED_BANDS));
    for (const s of doc.setups) {
      assert.deepEqual(s.bands, Object.fromEntries(DOMS.map(d => [d, EXPECTED_BANDS[s.id][SPEC.DNAME[d]]])), s.id);
    }
  });

  for (const s of doc.setups) {
    it(`${s.id}: the engine reproduces every pile's scores, floors and factors`, () => {
      assert.deepEqual(plain(resultsOf(s.inv)), s.results);
    });
  }
});
