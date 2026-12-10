// Loads serecolipringo.html and runs its question catalogue, engine and test setups in a Node vm,
// exactly as the page runs them. The board's own script (the fourth block) needs a browser and is not run here.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { inlineScripts } from './scripts.mjs';

export const PAGE_PATH = fileURLToPath(new URL('../../serecolipringo.html', import.meta.url));
export const html = readFileSync(PAGE_PATH, 'utf8');
export const scriptTags = [...html.matchAll(/<script\b[^>]*>/gi)].map(m => m[0]);
export const scripts = inlineScripts(html).map(b => b.body);

const findBlock = (marker) => {
  const hits = scripts.filter(s => s.includes(marker));
  if (hits.length !== 1) throw new Error(`expected one script block containing "${marker}", found ${hits.length}`);
  return hits[0];
};

const context = vm.createContext({});
for (const marker of ['root.SPEC = api', 'root.ENGINE = api', 'root.VECTORS = VECTORS']) {
  vm.runInContext(findBlock(marker), context, { filename: 'serecolipringo.html' });
}

// A plain copy made in this realm: the engine changes what it is given, and values made inside the vm
// carry the vm's prototypes, which strict deep equality would reject.
export const plain = (x) => JSON.parse(JSON.stringify(x));

export const { SPEC, ENGINE } = context;
export const VECTORS = plain(context.VECTORS); // data only: fictional inventories and their expected results
export const DOMS = [...SPEC.DOMS];

export const evaluate = (inv) => ENGINE.evaluate(plain(inv));
export const pileOf = (result, id) => {
  const p = result.piles.find(x => x.id === id);
  if (!p) throw new Error(`no pile ${id} in the result`);
  return p;
};
export const vector = (id) => {
  const v = VECTORS.find(x => x.id === id);
  if (!v) throw new Error(`no test setup ${id}`);
  return v;
};
