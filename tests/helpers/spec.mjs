// Reads SPEC.md, the canonical specification, so the tests compare the page with the spec itself and never
// with a copy of it that could drift.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const SPEC_PATH = fileURLToPath(new URL('../../SPEC.md', import.meta.url));
export const specText = readFileSync(SPEC_PATH, 'utf8');
const lines = specText.split('\n');

const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(' | ').map(c => c.trim());

// the first table after the line that starts with marker: its header cells and its body rows
export const tableAfter = (marker) => {
  const at = lines.findIndex(l => l.startsWith(marker));
  if (at < 0) throw new Error(`SPEC.md has no line starting with "${marker}"`);
  let i = at + 1;
  while (i < lines.length && !lines[i].startsWith('|')) i++;
  const rows = [];
  for (; i < lines.length && lines[i].startsWith('|'); i++) rows.push(cells(lines[i]));
  if (rows.length < 3) throw new Error(`no table after "${marker}" in SPEC.md`);
  return { head: rows[0], body: rows.slice(2) };
};

// every question row of every table, keyed by its id (P1, K1, SG6, QC1 …); measures (C1 …) and setups (T1 …) are left out
export const questionRows = (() => {
  const rows = {};
  for (const line of lines) {
    if (!line.startsWith('| ')) continue;
    const c = cells(line);
    if (/^[A-Z]{1,2}\d{1,2}$/.test(c[0]) && !/^[CT]\d+$/.test(c[0])) {
      if (rows[c[0]]) throw new Error(`SPEC.md has two rows for ${c[0]}`);
      rows[c[0]] = { question: c[1], answers: c[2], feeds: c[3] };
    }
  }
  return rows;
})();

// "Expected bands": { T1: { Security: 'Low', … } }, and the bands a note in brackets gives for another state,
// such as T7's "High (Low if a refresh is missed)": { T7: { Security: 'Low' } }
const bands = tableAfter('**Expected bands**');
const bandsBy = (pick) => Object.fromEntries(bands.body.map(r => [r[0],
  Object.fromEntries(bands.head.slice(1).map((d, i) => [d, pick(r[i + 1])]).filter(([, b]) => b))]));
export const EXPECTED_BANDS = bandsBy(cell => cell.split(' ')[0]);
export const EXPECTED_ALT = Object.fromEntries(Object.entries(bandsBy(cell => (cell.match(/\((\w+) if /) || [])[1]))
  .filter(([, x]) => Object.keys(x).length));

// "Floors": { Spending: { Security: 2, … }, … }
const floors = tableAfter('**Floors.**');
export const BASE_FLOORS = Object.fromEntries(floors.body.map(r => [r[0], Object.fromEntries(floors.head.slice(1).map((d, i) => [d, Number(r[i + 1])]))]));

// The answers of a question row, split at " · " with a leading "Pick all:" dropped. The list ends at the first answer
// whose bracket is followed by a new sentence, as in TH3, whose row goes on to say how the board reads it.
export const answersOf = (cell) => {
  const out = [];
  for (const part of cell.replace(/^Pick all: /i, '').split(' · ')) {
    const end = part.search(/\)\. /);
    if (end >= 0) { out.push(part.slice(0, end + 1)); break; }
    out.push(part);
  }
  return out;
};

// What a scored answer's bracket says: its score, the domains it caps and its side effects, with domains by name.
// "(0, caps Resilience at 1 and Inheritance at 0)", "(5, Coercion +1, Liquidity −1)", "(5; a share … counts as 3)".
// An answer without a bracket that starts with a number is unscored and gives null.
export const effectsOf = (answer) => {
  const all = [...answer.matchAll(/\((\d+(?:\.\d+)?)([,;][^)]*)?\)/g)];
  if (!all.length) return null;
  const [, score, rest = ''] = all[all.length - 1];
  const out = { s: Number(score) };
  if (rest.startsWith(',')) {
    for (const token of rest.slice(1).split(',').map(t => t.trim())) {
      const caps = token.match(/^caps (.+)$/);
      if (caps) {
        for (const c of caps[1].split(' and ')) {
          const m = c.match(/^(\w+) at (\d+)$/);
          if (!m) throw new Error(`cannot read the cap "${c}" in "${answer}"`);
          (out.cap ||= {})[m[1]] = Number(m[2]);
        }
        continue;
      }
      const fx = token.match(/^(\w+) ([+−-])(\d+)$/);
      if (!fx) throw new Error(`cannot read "${token}" in "${answer}"`);
      (out.fx ||= {})[fx[1]] = (fx[2] === '+' ? 1 : -1) * Number(fx[3]);
    }
  }
  return out;
};
