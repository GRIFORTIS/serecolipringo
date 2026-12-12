// The question catalogue against SPEC.md: answer order, scores, breakers, side effects, floors, question order,
// schemes and rounding. Scores, breakers, side effects and floors are read from SPEC.md's own tables.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SPEC, ENGINE, VECTORS, DOMS, evaluate, plain } from './helpers/page.mjs';
import { questionRows, answersOf, effectsOf, BASE_FLOORS, tableAfter } from './helpers/spec.mjs';

const Q = SPEC.Q;
const opts = (id) => plain(Q[id].o || []);
const LETTER = Object.fromEntries(DOMS.map(d => [SPEC.DNAME[d], d]));
const byLetter = (o) => Object.fromEntries(Object.entries(o).map(([name, v]) => {
  assert.ok(LETTER[name], `"${name}" is not a domain`);
  return [LETTER[name], v];
}));
const scored = (id) => opts(id).some(o => o.s != null);

describe('catalogue: domains and answers', () => {
  it('has the seven domains, in the spec\'s order', () => {
    assert.deepEqual(DOMS.map(d => SPEC.DNAME[d]), ['Security', 'Resilience', 'Coercion', 'Liquidity', 'Privacy', 'Inheritance', 'Governance']);
  });

  it('gives each domain the question it asks and what it looks at, word for word as SPEC.md\'s table "The seven domains"', () => {
    const table = tableAfter('**The seven domains.**');
    assert.deepEqual(table.head, ['Domain', 'The question it asks', 'What it looks at']);
    assert.deepEqual(DOMS.map(d => [SPEC.DNAME[d], SPEC.DASK[d], SPEC.DLOOK[d]]), table.body);
    for (const d of DOMS) {
      assert.match(SPEC.DASK[d], /^[A-Z][^?]*\?$/, `${d}: one question`);
      assert.doesNotMatch(SPEC.DLOOK[d], /\.$/, `${d}: the page adds the closing full stop`);
    }
  });

  it('puts "I don\'t know" first wherever it is offered', () => {
    for (const id of Object.keys(Q)) {
      const i = opts(id).findIndex(o => o.v === 'dk');
      assert.ok(i <= 0, `${id} lists "I don't know" at position ${i}`);
    }
  });

  it('runs every scored question from its lowest score up, every answer scored', () => {
    for (const id of Object.keys(Q)) {
      const s = opts(id).map(o => o.s);
      if (s.every(x => x == null)) continue;
      assert.ok(s.every(x => typeof x === 'number'), `${id} mixes scored and unscored answers`);
      for (let i = 1; i < s.length; i++) assert.ok(s[i] >= s[i - 1], `${id} answer ${i} scores ${s[i]} after ${s[i - 1]}`);
    }
  });
});

describe('catalogue: scores, breakers and side effects, as SPEC.md\'s question tables give them', () => {
  // TH4 asks the K2 ladder, so its row in the spec names K2's instead of repeating it
  const rowOf = (id) => questionRows[id === 'TH4' ? 'K2' : id];

  it('scores the same questions the spec scores', () => {
    const inSpec = Object.keys(questionRows).filter(id => answersOf(questionRows[id].answers).some(effectsOf));
    const inPage = Object.keys(Q).filter(scored).filter(id => id !== 'TH4');
    assert.deepEqual(inPage.sort(), inSpec.sort());
  });

  it('gives every scored answer the spec\'s score, caps and side effects, in the spec\'s order', () => {
    for (const id of Object.keys(Q).filter(scored)) {
      assert.ok(rowOf(id), `SPEC.md has no row for ${id}`);
      const want = answersOf(rowOf(id).answers).map(effectsOf).map(e => e && {
        s: e.s, ...(e.cap ? { cap: byLetter(e.cap) } : {}), ...(e.fx ? { fx: byLetter(e.fx) } : {}) });
      const got = opts(id).map(o => ({ s: o.s, ...(o.cap ? { cap: o.cap } : {}), ...(o.fx ? { fx: o.fx } : {}) }));
      assert.deepEqual(got, want, id);
    }
  });

  it('puts "I don\'t know" first in every answer list of the spec too', () => {
    for (const [id, row] of Object.entries(questionRows)) {
      answersOf(row.answers).forEach((a, i) => {
        if (!a.includes('I don\'t know') || i === 0) return;
        assert.match(a, /pick all: I don't know\b/i, `${id} lists "I don't know" after other answers`);
      });
    }
  });

  it('scores QG1 "written, and one person can change it alone" at 4, with no side effect', () => {
    const solo = opts('QG1').find(o => o.v === 'solo');
    assert.equal(solo.s, 4);
    assert.equal(solo.fx, undefined);
  });
});

describe('catalogue: floors', () => {
  it('starts each job from the spec\'s base floors', () => {
    const want = Object.fromEntries(Object.entries(BASE_FLOORS).map(([job, f]) => [job.toLowerCase(), DOMS.map(d => f[SPEC.DNAME[d]])]));
    // a pile whose job is "other" starts from the reserve floors
    assert.deepEqual(plain(SPEC.BASE), { ...want, other: want.reserve });
  });

  it('keeps every floor between 0 and 4, except a spending pile\'s Liquidity, which can reach 5', () => {
    for (const v of VECTORS) for (const p of evaluate(v.inv).piles) for (const d of DOMS) {
      const f = p.D[d].floor, max = p.job === 'spending' && d === 'L' ? 5 : 4;
      assert.ok(f >= 0 && f <= max, `${v.id} ${p.id} ${d} floor ${f}`);
    }
  });
});

describe('catalogue: question order', () => {
  const after = (ent, opener, ids) => {
    const o = [...SPEC.ORDER[ent]], at = o.indexOf(opener);
    assert.ok(at >= 0, `${opener} is asked`);
    assert.deepEqual(o.slice(at + 1, at + 1 + ids.length), ids, `${ids.join(', ')} right after ${opener}`);
  };

  // SPEC.md's table "Asking order" names each element; the page keys its order by entity
  const ELEMENT = { Pile: 'pile', Key: 'key', 'Sharing ceremony': 'split', 'Backup piece': 'piece', Holder: 'holder', Place: 'place', 'Owner, asked once': 'once' };

  it('asks each element\'s questions in the order of SPEC.md\'s table "Asking order"', () => {
    const table = tableAfter('## Asking order');
    assert.deepEqual(table.head, ['Element', 'Order']);
    assert.deepEqual(table.body.map(([element]) => element), Object.keys(ELEMENT));
    assert.deepEqual(plain(SPEC.ORDER), Object.fromEntries(table.body.map(([element, ids]) => [ELEMENT[element], ids.split(', ')])));
  });

  it('asks every question once, except SC2, which is read from M1', () => {
    for (const [ent, ids] of Object.entries(SPEC.ORDER)) {
      assert.equal(new Set(ids).size, ids.length, `${ent} asks a question twice`);
      assert.deepEqual([...ids].sort(), Object.keys(Q).filter(id => Q[id].ent === ent && !Q[id].read).sort(), ent);
    }
    assert.deepEqual(Object.keys(Q).filter(id => Q[id].read), ['SC2']);
    assert.equal(Q.SC2.read, 'M1');
  });

  it('puts each follow-up right after the question that opens it', () => {
    after('pile', 'P2', ['N1']);
    after('pile', 'CP1', ['CP2']);
    after('pile', 'QP1', ['QG3']);
    after('pile', 'QP3', ['M1']);
    after('pile', 'M1', ['SC3']);
    after('key', 'K3', ['SG1', 'SG2', 'SG3', 'SG4', 'SG5', 'SG6', 'SG7']);
    after('key', 'K4', ['PP1', 'PP2', 'PP3']);
    after('piece', 'B1', ['B8']);
    after('piece', 'B4', ['B7']);
    after('split', 'TH3', ['TH7']);
    after('holder', 'H5', ['PH2', 'PH3', 'PH4']);
  });

  it('asks a ceremony\'s threshold first, worded as in the ceremony pop-up', () => {
    assert.equal(SPEC.ORDER.split[0], 'SP1');
    assert.equal(Q.SP1.text, 'How many of its shares rebuild the key?');
  });

  it('does not ask N6 while the block catalogue is unwritten, and asks N7', () => {
    assert.equal(Q.N6, undefined);
    assert.ok(!Object.values(SPEC.ORDER).some(o => o.includes('N6')));
    assert.ok(SPEC.ORDER.once.includes('N7'));
  });
});

describe('catalogue: rebuilding a key from its shares (TH2)', () => {
  it('scores TH2 from "I don\'t know" (0) to "also by hand" (5)', () => {
    assert.deepEqual(opts('TH2').map(o => [o.v, o.s]), [['dk', 0], ['vendor', 1], ['several', 4], ['hand', 5]]);
  });

  it('settles TH2 for codex32 and SeedXOR (by hand) and SLIP-39 (several programs); DuraShare, SSKR and Other ask it', () => {
    const by = plain(SPEC.TH2_BY);
    assert.deepEqual(Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v[0]])), { codex32: 'hand', seedxor: 'hand', slip39: 'several' });
    for (const s of ['durashare', 'sskr', 'other']) assert.equal(by[s], undefined);
  });
});

describe('catalogue: rounding (scoring rule 8)', () => {
  it('shows scores to the nearest half point, x.25 and x.75 rounding up', () => {
    const cases = [[0, 0], [2.2, 2], [2.24, 2], [2.25, 2.5], [2.7, 2.5], [2.74, 2.5], [2.75, 3], [2.8, 3], [4.8, 5], [5, 5]];
    for (const [x, want] of cases) assert.equal(ENGINE.half(x), want, `half(${x})`);
  });

  it('bands the shown score: Low up to 2.0, Mid 2.5 and 3.0, High from 3.5', () => {
    const cases = [[0, 'Low'], [2, 'Low'], [2.5, 'Mid'], [3, 'Mid'], [3.5, 'High'], [5, 'High']];
    for (const [x, want] of cases) assert.equal(ENGINE.band(x), want, `band(${x})`);
  });
});
