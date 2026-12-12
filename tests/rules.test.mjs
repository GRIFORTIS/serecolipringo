// Rules from SPEC.md, each checked on a small fictional setup and against its control.
// Labels, places and people are invented; no setup here holds a secret.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, pileOf, vector, plain } from './helpers/page.mjs';

// ---------------------------------------------------------------- builders
const place = (id, label, extra) => ({ id, label, a: { L1: 'home', L2: 'minutes', L3: ['none'], area: 'Area ' + id, L4: 'Country A', L5: [], ...extra } });
const holder = (id, label, extra) => ({ id, label, a: { H1: 'family', org: '', jur: 'Country A', H3: 'all', H4: 'no', H5: 'informal', H6: 'nothing', H7: ['none'], parea: 'Area ' + id, ...extra } });
const goodSigner = { SG1: 'checked', SG2: 'no', SG3: 'yes', SG4: 'air' };
// a key on a signer that stores it, kept by the owner at a place, unlocked only by the owner's PIN
const signerKey = (id, label, at, extra) => ({ id, label, a: { K1: 'signer', K2: ['only'], K3: 'signer', dev: { by: 'owner', at }, ...goodSigner, SG5: 'monthly', SG6: ['owner'], K4: 'no', ...extra } });
// a key loaded each time into a signer that keeps nothing (K3)
const loadedKey = (id, label, sl, extra) => ({ id, label, a: { K1: 'signer', K2: ['only'], K3: 'stateless', sl, SG5: 'monthly', K4: 'no', ...extra } });
const piece = (id, a) => ({ id, a: { B2: 'owner', B5: 'rebuild', B6: '1y', ...a } });
const pile = (id, label, a) => ({ id, label, a: { P1: 'savings', P2: 'gt50', M1: ['none'], QI1: 'where', ...a } });
const inventory = (x) => ({ piles: [], keys: [], pieces: [], holders: [], places: [], signers: [], once: {}, ...x });

const run = (inv, id = 'p1') => pileOf(evaluate(inv), id);
const C1 = (p) => p.M.C1.person.k;
const groups = (p) => plain(p.M.C1.person.sets).map(s => s.map(g => g.members.join('+')).sort().join(' & ')).sort();

// ---------------------------------------------------------------- K3, SG module
describe('a signer that keeps nothing (K3, SG module)', () => {
  const setup = (signer, keyExtra) => inventory({
    piles: [pile('p1', 'Wallet 1', { P3: 'single', P4: ['k1'] }), pile('p2', 'Wallet 2', { P3: 'single', P4: ['k2'] })],
    keys: [loadedKey('k1', 'Key A', 's1', keyExtra), loadedKey('k2', 'Key B', 's1', keyExtra)],
    signers: [{ id: 's1', label: 'Signer 1', a: signer }],
    pieces: [piece('b1', { B1: 'full', ref: 'k1', B3: 'l1', B4: 'metal' }), piece('b2', { B1: 'full', ref: 'k2', B3: 'l1', B4: 'metal' })],
    places: [place('l1', 'Place A')]
  });

  it('answers its own questions once, for every key it loads', () => {
    const good = evaluate(setup(goodSigner));
    assert.deepEqual([pileOf(good, 'p1').M.keySec, pileOf(good, 'p2').M.keySec], [4, 4]);
    const weak = evaluate(setup({ ...goodSigner, SG2: 'yes', SG4: 'wifi' }));
    assert.deepEqual([pileOf(weak, 'p1').M.keySec, pileOf(weak, 'p2').M.keySec], [3.25, 3.25]);
  });

  it('ignores signer answers left on the keys it loads', () => {
    const r = evaluate(setup(goodSigner, { SG1: 'no', SG2: 'dk', SG3: 'no', SG4: 'wifi' }));
    assert.equal(pileOf(r, 'p1').M.keySec, 4);
  });

  it('lists its own unanswered questions, not the key\'s', () => {
    const p = run(setup({ SG1: 'checked', SG2: 'no', SG4: 'air' }));
    assert.equal(p.complete, false);
    assert.ok(p.missing.some(m => JSON.stringify(m).includes('SG3')), JSON.stringify(p.missing));
    const all = run(setup(goodSigner));
    assert.ok(!all.missing.some(m => /SG[1-4]/.test(JSON.stringify(m))), JSON.stringify(all.missing));
  });
});

// ---------------------------------------------------------------- B1, B7
describe('smartcards that store secrets (B1, B7)', () => {
  // 2 of 3 keys; keys A and B are loaded from smartcards, key C from metal at another place, where a copy of
  // the wallet descriptor is kept too (without one, a standard template needs every key)
  const twoOfThree = (cardOfB) => inventory({
    piles: [pile('p1', 'Vault', { P3: 'multi', k: 2, P4: ['k1', 'k2', 'k3'], MS1: 'standard' })],
    keys: [loadedKey('k1', 'Key A', 's1'), loadedKey('k2', 'Key B', 's1'), loadedKey('k3', 'Key C', 's1')],
    signers: [{ id: 's1', label: 'Signer 1', a: goodSigner }],
    pieces: [
      piece('b1', { B1: 'full', ref: 'k1', B3: 'l1', B4: 'card', card: 'c1', cardLabel: 'Card 1', B7: ['owner'] }),
      piece('b2', { B1: 'full', ref: 'k2', B3: 'l1', B4: 'card', card: cardOfB, cardLabel: cardOfB === 'c1' ? 'Card 1' : 'Card 2', B7: ['owner'] }),
      piece('b3', { B1: 'full', ref: 'k3', B3: 'l2', B4: 'metal' }),
      piece('d1', { B1: 'def', ref: 'p1', B3: 'l2', B4: 'paper' })],
    places: [place('l1', 'Place A'), place('l2', 'Place B', { L1: 'property' })]
  });

  it('one card holding two keys\' seeds fails as one object', () => {
    const p = run(twoOfThree('c1'));
    assert.equal(p.M.C3.k, 1);
    assert.ok(p.M.C3.idSets.some(s => s.length === 1 && s[0] === 'pd:card:c1'), JSON.stringify(p.M.C3.idSets));
  });

  it('control: on two cards, one card failing does not end it', () => {
    const p = run(twoOfThree('c2'));
    assert.ok(!p.M.C3.idSets.some(s => s.length === 1 && String(s[0]).startsWith('pd:')), JSON.stringify(p.M.C3.idSets));
  });

  // the owner's signer is at home; a lawyer keeps a card with a full copy, whose PIN only the heir knows
  const lawyerCard = (pinKnowers, more) => inventory({
    piles: [pile('p1', 'Savings', { P3: 'single', P4: ['k1'] })],
    keys: [signerKey('k1', 'Key A', 'l1')],
    pieces: [piece('b1', { B1: 'full', ref: 'k1', B2: 'h1', B3: 'holder', B4: 'card', card: 'c1', cardLabel: 'Card 1', B7: pinKnowers }), ...(more || [])],
    holders: [holder('h1', 'Lawyer 1', { H1: 'pro', org: 'Firm 1' }), holder('h2', 'Heir 1', { H4: 'yes', H3: 'all' })],
    places: [place('l1', 'Place A')]
  });

  it('a lawyer keeping a card whose PIN only the heir knows can neither move nor see the wallet', () => {
    const p = run(lawyerCard(['h2']));
    assert.equal(C1(p), 2);
    assert.deepEqual(groups(p), ['h:h1 & h:h2']);
    assert.ok(!p.M.C8.who.some(w => w.startsWith('Lawyer 1')), JSON.stringify(p.M.C8.who));
  });

  it('control: a lawyer who knows the PIN can move it alone, and sees it', () => {
    const p = run(lawyerCard(['h1']));
    assert.equal(C1(p), 1);
    assert.ok(p.M.C8.who.some(w => w.startsWith('Lawyer 1')), JSON.stringify(p.M.C8.who));
  });

  it('heir and lawyer together give successors a way in; the owner\'s PIN alone does not', () => {
    assert.equal(run(lawyerCard(['h2'])).M.C13.score, 5);
    assert.equal(run(lawyerCard(['owner'])).M.C13.score, 0);
  });

  it('names the heir whose PIN successors need, beside the lawyer who keeps the card', () => {
    const p = run(lawyerCard(['h2']));
    assert.deepEqual([...p.M.C13.who].sort(), ['Heir 1', 'Lawyer 1']);
    const said = p.sentences.find(s => s.m === 'C13');
    assert.ok(said && said.t.includes('Heir 1') && said.t.includes('Lawyer 1'), JSON.stringify(said));
  });

  it('control: a lawyer who knows the PIN is the only one named', () => {
    assert.deepEqual(plain(run(lawyerCard(['h1'])).M.C13.who), ['Lawyer 1']);
  });

  // the signer at home is unlocked only by the owner's PIN; a copy of that PIN sits on the lawyer's card
  const pinOnCard = (withPin) => inventory({
    piles: [pile('p1', 'Savings', { P3: 'single', P4: ['k1'] })],
    keys: [signerKey('k1', 'Key A', 'l1')],
    pieces: withPin ? [piece('n1', { B1: 'pin', of: 'dev:k1', B2: 'h1', B3: 'holder', B4: 'card', card: 'c1', cardLabel: 'Card 1', B7: ['h2'] })] : [],
    holders: [holder('h1', 'Lawyer 1', { H1: 'pro', org: 'Firm 1' }), holder('h2', 'Heir 1', { H4: 'yes' })],
    places: [place('l1', 'Place A')]
  });

  it('a PIN stored on a card is known to whoever can open that card', () => {
    assert.equal(C1(run(pinOnCard(false))), Infinity);
    const p = run(pinOnCard(true));
    assert.equal(C1(p), 3);
    assert.deepEqual(groups(p), ['h:h1 & h:h2 & pl:l1']);
  });

  // the key's only backup is on card 1; card 1's PIN is stored on card 2 and card 2's PIN on card 1
  const crossed = (card2Pin) => inventory({
    piles: [pile('p1', 'Savings', { P3: 'single', P4: ['k1'] })],
    keys: [loadedKey('k1', 'Key A', 's1')],
    signers: [{ id: 's1', label: 'Signer 1', a: goodSigner }],
    pieces: [
      piece('b1', { B1: 'full', ref: 'k1', B3: 'l1', B4: 'card', card: 'c1', cardLabel: 'Card 1', B7: ['owner'] }),
      piece('n2', { B1: 'pin', of: 'card:c2', B3: 'l1', B4: 'card', card: 'c1', cardLabel: 'Card 1', B7: ['owner'] }),
      piece('n1', { B1: 'pin', of: 'card:c1', B3: 'l1', B4: 'card', card: 'c2', cardLabel: 'Card 2', B7: card2Pin })],
    places: [place('l1', 'Place A')]
  });

  it('two cards holding each other\'s PIN open neither', () => {
    assert.equal(C1(run(crossed(['owner']))), Infinity);
  });

  it('control: once card 2 opens without its PIN, it opens card 1 too', () => {
    assert.equal(C1(run(crossed(['written']))), 1);
  });
});

// ---------------------------------------------------------------- B7
describe('locked backups: PINs and passwords (B7)', () => {
  // the key's only backup is an encrypted file at home
  const fileOnly = (pw, extra) => inventory({
    piles: [pile('p1', 'Savings', { P3: 'single', P4: ['k1'] })],
    keys: [loadedKey('k1', 'Key A', 's1')],
    signers: [{ id: 's1', label: 'Signer 1', a: goodSigner }],
    pieces: [piece('b1', { B1: 'full', ref: 'k1', B3: 'l1', B4: 'file', B7: pw })],
    places: [place('l1', 'Place A')],
    ...extra
  });

  it('a thief with an encrypted file but not its password gets nothing', () => {
    assert.equal(C1(run(fileOnly(['owner']))), Infinity);
  });

  it('"written with it", no password, or not knowing who knows it gives no protection', () => {
    for (const pw of [['written'], ['nopin'], ['dk'], []]) assert.equal(C1(run(fileOnly(pw))), 1, JSON.stringify(pw));
  });

  it('successors need the password: the owner\'s memory does not count for them', () => {
    const own = run(fileOnly(['owner']));
    assert.equal(own.M.C13.score, 0);
    const heir = run(fileOnly(['owner', 'h1'], { holders: [holder('h1', 'Heir 1', { H4: 'yes' })] }));
    assert.equal(heir.M.C13.score, 5);
  });

  // T3 with one more wallet descriptor: an encrypted file kept by a professional
  const t3WithFile = (pw) => {
    const inv = plain(vector('T3').inv);
    inv.holders.push(holder('h9', 'Lawyer 9', { H1: 'pro', org: 'Firm 9' }));
    inv.pieces.push(piece('d9', { B1: 'def', ref: 'p1', B2: 'h9', B3: 'holder', B4: 'file', B7: pw }));
    return inv;
  };

  it('a professional holding an encrypted wallet descriptor without its password does not see the wallet', () => {
    assert.ok(!run(t3WithFile(['owner'])).M.C8.who.some(w => w.startsWith('Lawyer 9')));
  });

  it('control: with the password, they see it', () => {
    assert.ok(run(t3WithFile(['h9'])).M.C8.who.some(w => w.startsWith('Lawyer 9')));
  });
});

// ---------------------------------------------------------------- C14
describe('thefts that would be noticed (C14)', () => {
  // 2 of 3 keys on signers at three places, no one watching; which keys also have a readable backup varies
  const noticedSetup = (backedUp, k = 2) => inventory({
    piles: [pile('p1', 'Vault', k === 1
      ? { P3: 'single', P4: ['k1'] }
      : { P3: 'multi', k, P4: ['k1', 'k2', 'k3'], MS1: 'standard' })],
    keys: [signerKey('k1', 'Key A', 'l1', { SG2: 'approve' }), signerKey('k2', 'Key B', 'l2', { SG2: 'approve' }), signerKey('k3', 'Key C', 'l3', { SG2: 'approve' })],
    pieces: [
      ...backedUp.map(id => piece('b' + id, { B1: 'full', ref: id, B3: 'l4', B4: 'metal' })),
      piece('d1', { B1: 'def', ref: 'p1', B3: 'l1', B4: 'paper' })],
    places: [place('l1', 'Place A'), place('l2', 'Place B', { L1: 'office' }), place('l3', 'Place C', { L1: 'box', L2: 'hours' }), place('l4', 'Place D', { L1: 'property' })]
  });

  it('a 2-of-3 where two keys can only be taken counts as watched', () => {
    const c14 = run(noticedSetup(['k3'])).M.C14;
    assert.equal(c14.watched, false);
    assert.equal(c14.onlyNoticed, true);
    assert.deepEqual([...c14.noticed].sort(), ['Key A', 'Key B']);
    assert.equal(c14.score, 3);
  });

  it('with only one such key, a thief can use the other two: nothing is noticed', () => {
    const c14 = run(noticedSetup(['k2', 'k3'])).M.C14;
    assert.deepEqual([...c14.noticed], []);
    assert.equal(c14.score, 1);
  });

  it('a single-key wallet earns nothing: taking the signer completes the theft', () => {
    const c14 = run(noticedSetup([], 1)).M.C14;
    assert.deepEqual([...c14.noticed], []);
    assert.equal(c14.score, 1);
  });
});

// ---------------------------------------------------------------- M1, SC2
describe('a canary\'s watchers (M1), and SC2 read from them', () => {
  // a savings wallet and a canary on one key, kept by the owner at one place; a friend can watch the canary
  const setup = (canary) => inventory({
    piles: [pile('p1', 'Savings', { P3: 'single', P4: ['k1'] }),
      pile('p2', 'Canary', { P1: 'canary', P2: 'lt1', P3: 'single', P4: ['k1'], SC3: 'rotate', ...canary })],
    keys: [signerKey('k1', 'Key A', 'l1')],
    pieces: [piece('b1', { B1: 'full', ref: 'k1', B3: 'l1', B4: 'metal' })],
    holders: [holder('h1', 'Friend 1')],
    places: [place('l1', 'Place A')]
  });
  const sc2 = (canary) => run(setup(canary), 'p2').D.S.f.find(f => f.id === 'SC2');

  it('scores 5 when others watch it and the owner does not, 3 when the owner watches or an alert service alone, 0 when no one does', () => {
    const cases = [[['h1'], 5], [['alert', 'h1'], 5], [['owner'], 3], [['owner', 'h1'], 3], [['alert'], 3], [['none'], 0]];
    for (const [M1, want] of cases) assert.equal(sc2({ M1 }).v, want, JSON.stringify(M1));
  });

  it('counts SC2 as not answered until M1 is', () => {
    const f = sc2({ M1: undefined });
    assert.equal(f.v, 0);
    assert.equal(f.missing, true);
  });

  it('ignores an SC2 answer left on a board saved before SC2 was read from M1', () => {
    assert.equal(sc2({ M1: ['owner'], SC2: 'delegate' }).v, 3);
  });

  it('a wallet that shares a key with a watched canary counts as watched, with the canary\'s response', () => {
    assert.equal(run(setup({ M1: ['h1'] })).M.C14.score, 5);
  });

  it('control: when no one watches the canary, the wallet is not watched', () => {
    assert.equal(run(setup({ M1: ['none'] })).M.C14.score, 1);
  });
});

// ---------------------------------------------------------------- TH module
describe('sharing ceremonies (TH module)', () => {
  // T5 has one sharing ceremony, for key k1; its answers are on the ceremony
  const t5 = () => plain(vector('T5').inv);
  const ceremony = (inv) => inv.splits.find(s => s.a.key === 'k1').a;

  it('an authenticated check counts as authenticated only when the ceremony has a Share Manifest', () => {
    assert.equal(run(t5()).M.rec.B5, 5);
    const inv = t5();
    inv.pieces = inv.pieces.filter(pc => pc.a.B1 !== 'record');
    ceremony(inv).TH3 = 'none';
    assert.equal(run(inv).M.rec.B5, 3);
  });

  it('the scheme settles how the key is rebuilt for codex32, SeedXOR and SLIP-39, whatever TH2 says', () => {
    const score = (TH1, TH2) => {
      const inv = t5();
      Object.assign(ceremony(inv), { TH1, TH2 });
      return run(inv).M.C11.score;
    };
    assert.equal(score('codex32', 'vendor'), 5);
    assert.equal(score('seedxor', 'vendor'), 5);
    assert.equal(score('slip39', 'vendor'), 4);
    assert.equal(score('durashare', 'vendor'), 1);
    assert.equal(score('durashare', 'hand'), 5);
  });
});
