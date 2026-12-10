// The eight test setups of SPEC.md ("Test setups"): the engine must produce the expected bands and
// computed facts. The bands are read from SPEC.md's "Expected bands" table and the facts written from its
// "Expected computed facts" column, not taken from the page, so the page's own setups are checked against the spec too.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SPEC, ENGINE, VECTORS, DOMS, evaluate, pileOf, vector } from './helpers/page.mjs';
import { EXPECTED_BANDS, EXPECTED_ALT } from './helpers/spec.mjs';

// { S: 'Low', R: … } for a setup, from the spec's table, which names domains in full
const byLetter = (named) => Object.fromEntries(DOMS.filter(d => named[SPEC.DNAME[d]]).map(d => [d, named[SPEC.DNAME[d]]]));
const bandsOf = (id) => byLetter(EXPECTED_BANDS[id]);

const run = (id) => {
  const v = vector(id);
  const result = evaluate(v.inv);
  return { v, result, p: pileOf(result, v.pile) };
};
const isPlace = (g) => g.members.every(m => m.startsWith('pl:'));
const isHolder = (g) => g.members.every(m => m.startsWith('h:'));

describe('test setups: the page carries the spec\'s eight setups', () => {
  it('has T1 to T8, in order', () => {
    assert.deepEqual(VECTORS.map(v => v.id), Object.keys(EXPECTED_BANDS));
  });
  it('its own expected bands match the spec, the bands after a missed refresh included', () => {
    for (const v of VECTORS) {
      assert.equal(Object.keys(bandsOf(v.id)).length, 7, `${v.id} has a band for every domain in SPEC.md`);
      assert.deepEqual({ ...v.bands }, bandsOf(v.id), v.id);
      assert.deepEqual({ ...(v.alt || {}) }, byLetter(EXPECTED_ALT[v.id] || {}), `${v.id} alternative state`);
    }
  });
});

describe('test setups: expected bands', () => {
  for (const id of Object.keys(EXPECTED_BANDS)) {
    it(`${id} scores the spec's bands, with every question answered`, () => {
      const { result, p } = run(id);
      for (const q of result.piles) assert.equal(q.complete, true, `${id} ${q.id} has unanswered questions: ${q.missing.join(', ')}`);
      const want = bandsOf(id);
      for (const d of DOMS) {
        assert.equal(ENGINE.band(p.D[d].shown), want[d], `${id} ${d} shows ${p.D[d].shown}`);
        assert.equal(p.D[d].band, want[d], `${id} ${d} band field`);
      }
    });
  }
});

describe('test setups: expected computed facts', () => {
  it('T1 one page at home: one place, owner alone in minutes, one event, no succession', () => {
    const { p } = run('T1');
    assert.equal(p.M.C1.person.k, 1);
    assert.ok(p.M.C1.person.sets.every(s => s.every(isPlace)), 'the one agent is a place');
    assert.equal(p.M.C2.alone, true); assert.equal(p.M.C2.t, 0);
    assert.equal(p.M.C3.k, 1);
    assert.equal(p.M.C13.score, 0);
  });

  it('T2 passphrase in memory: no theft without the owner, one event (memory), no succession', () => {
    const { p } = run('T2');
    assert.equal(p.M.C1.person.k, Infinity);
    assert.equal(p.M.C2.alone, true); assert.equal(p.M.C2.t, 0);
    assert.equal(p.M.C3.k, 1);
    assert.ok(p.M.C3.idSets.some(s => s.includes('mem')), 'the owner forgetting ends it');
    assert.equal(p.M.C13.score, 0);
  });

  it('T3 classic 2-of-3: two places, owner alone in minutes, two events, a parent plus the home', () => {
    const { p } = run('T3');
    assert.equal(p.M.C1.person.k, 2);
    assert.equal(p.M.C2.alone, true); assert.equal(p.M.C2.t, 0);
    assert.equal(p.M.C3.k, 2);
    assert.equal(p.M.C13.kind, 'holders');
    assert.deepEqual([...p.M.C13.who], ['Holder 1']);
    assert.deepEqual([...p.M.C13.homes], ['Place A']);
  });

  it('T4 collaborative custody: two agents, owner alone in hours, two events, provider sees it, succession through the provider', () => {
    const { p } = run('T4');
    assert.equal(p.M.C1.person.k, 2);
    assert.equal(p.M.C2.alone, true); assert.equal(p.M.C2.t, 1);
    assert.equal(p.M.C3.k, 2);
    assert.equal(p.M.C8.score, 1);
    assert.ok(p.M.C13.who.includes('Provider 1'));
  });

  it('T5 shares among family and a lawyer: three holders, four events, by hand, one jurisdiction, three relatives and the guide', () => {
    const { p } = run('T5');
    assert.equal(p.M.C1.person.k, 3);
    assert.ok(p.M.C1.person.sets.every(s => s.every(isHolder)), 'every minimal group is holders');
    assert.equal(p.M.C2.alone, true); assert.equal(p.M.C2.t, 0);
    assert.equal(p.M.C3.k, 4);
    assert.equal(p.M.C11.score, 5);
    assert.equal(p.M.C12.k, 1);
    assert.equal(p.M.C13.who.length, 3);
    assert.ok(p.M.C13.guide.includes('Lawyer 1'));
  });

  it('T6 estate 2-of-2: five agents, three sharekeepers who wait 72 hours and verify, four events, two jurisdictions', () => {
    const { result, p } = run('T6');
    assert.equal(p.M.C1.person.k, 5);
    assert.equal(p.M.C2.alone, false);
    assert.equal(p.M.C2.persons, 3);
    assert.equal(p.M.C2.wait, 72);
    assert.ok(p.M.C2.props.every(Boolean), 'all four delay properties hold');
    assert.equal(p.M.C3.k, 4);
    assert.equal(p.M.C7.k, 3);
    assert.equal(p.M.C12.k, 2);
    assert.equal(p.M.C13.kind, 'holders');
    assert.ok(p.M.C13.guide.includes('Lawyer 1'));
    // C6: key A is used weekly; it costs the reserve, not the vault, whose bar key B sets
    assert.equal(p.M.C6.length, 0);
    assert.ok(p.M.C6x.some(x => x.key === 'Key A' && x.need === 'Key B'));
    const reserve = pileOf(result, 'p2');
    assert.ok(reserve.M.C6.some(x => x.key === 'Key A'));
    // by design: the surrender pile is Low on Coercion, and the vault's Low Liquidity still meets the savings floor of 1
    assert.equal(reserve.D.C.band, 'Low');
    assert.equal(p.D.L.floor, 1);
    assert.equal(p.D.L.met, true);
  });

  it('T7 timelocked inheritance: two places now, one holder after a missed refresh, owner alone in hours, heirs\' first funds within months', () => {
    const { p } = run('T7');
    assert.equal(p.state, 'now', 'a scheduled, never-missed refresh is scored as maintained');
    assert.equal(p.M.C1.person.k, 2);
    assert.equal(p.alt.M.C1.person.k, 1);
    assert.ok(p.alt.M.C1.person.sets.every(s => s.every(isHolder)));
    assert.equal(ENGINE.band(p.alt.D.S.shown), 'Low', 'Security is Low if a refresh is missed');
    assert.equal(p.M.C2.alone, true); assert.equal(p.M.C2.t, 1);
    assert.equal(p.M.C3.k, 2);
    assert.equal(p.M.C13.first, 4);
  });

  it('T8 spending stack: one place, one event, depends on the node software, and meets every spending floor', () => {
    const { p } = run('T8');
    assert.equal(p.M.C1.person.k, 1);
    assert.equal(p.M.C3.k, 1);
    assert.equal(p.M.C11.score, 3);
    for (const d of DOMS) assert.equal(p.D[d].met, true, `${d} ${p.D[d].shown} below floor ${p.D[d].floor}`);
  });
});

describe('test setups: time (scoring rule 6)', () => {
  it('T7 scored at its weakest state once a refresh has been missed', () => {
    const v = vector('T7');
    const inv = JSON.parse(JSON.stringify(v.inv));
    const pile = inv.piles.find(x => x.id === v.pile);
    assert.equal(pile.a.CP2, 'sched');
    pile.a.CP2 = 'unsched'; // "Yes, but not scheduled, or missed at least once"
    const p = pileOf(evaluate(inv), v.pile);
    assert.equal(p.state, 'weak');
    assert.equal(ENGINE.band(p.D.S.shown), EXPECTED_ALT.T7.Security);
  });
});
