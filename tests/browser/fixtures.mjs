// Shared by the browser tests. The page is opened from its file, as a user opens it. Every test fails if the page
// throws, logs an error or a warning, or asks for anything outside its own file; and any such request is cut off
// before it reaches the network, so a broken policy can never make a test send something.
import { test as base, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tableAfter } from '../helpers/spec.mjs';

export { expect };

export const PAGE_URL = pathToFileURL(fileURLToPath(new URL('../../serecolipringo.html', import.meta.url))).href;
export const vectors = JSON.parse(readFileSync(new URL('../../test_vectors/vectors.json', import.meta.url), 'utf8'));
export const DOMS = Object.keys(vectors.domains);
export const setup = id => vectors.setups.find(s => s.id === id);

// SPEC.md's table "The seven domains", by domain letter: { S: { name, ask, look }, … }
export const DOMAINS = Object.fromEntries(tableAfter('**The seven domains.**').body.map(([name, ask, look]) => {
  const d = DOMS.find(x => vectors.domains[x] === name);
  if (!d) throw new Error(`SPEC.md's domains table names "${name}", which test_vectors/vectors.json does not`);
  return [d, { name, ask, look }];
}));

// SPEC.md's table "Asking order": each element's questions, in the order the page asks them
export const ASKING = tableAfter('## Asking order').body.map(([, ids]) => ids.split(', '));

// the page's own file, and the in-memory files it hands to the browser's download
const own = url => url.split('#')[0] === PAGE_URL || url.startsWith('blob:');

export const test = base.extend({
  problems: [async ({ page }, use) => {
    const problems = [];
    await page.context().route(url => !own(url.href), route => {
      problems.push(`cut off: ${route.request().url()}`);
      return route.abort('blockedbyclient');
    });
    page.on('pageerror', e => problems.push(`page error: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`console ${m.type()}: ${m.text()}`); });
    page.on('request', r => { if (!own(r.url())) problems.push(`request: ${r.url()}`); });
    page.on('requestfailed', r => { if (!own(r.url())) problems.push(`failed: ${r.url()} ${r.failure()?.errorText}`); });
    await use(problems);
    expect(problems, 'errors, warnings or requests outside the file').toEqual([]);
  }, { auto: true }],
});

// Opens the page and accepts its terms of use. With #selftest it exposes a read-only view of its board and results
// (window.__sere). The board starts on template T3.
export async function openPage(page, { selftest = true } = {}) {
  await page.goto(PAGE_URL + (selftest ? '#selftest' : ''));
  await acceptTerms(page);
  await expect(page.locator('#sample')).toContainText('T3, ' + setup('T3').name);
}

// Every load opens the terms of use; Continue stays disabled until the box is ticked.
export async function acceptTerms(page) {
  await expect(page.locator('#terms')).toBeVisible();
  await expect(page.locator('#btn-continue')).toBeDisabled();
  await page.locator('label[for="disclaimer-checkbox"]').click();
  await page.locator('#btn-continue').click();
  await expect(page.locator('#terms')).toBeHidden();
}

export async function loadTemplate(page, id) {
  await page.locator('#ex').selectOption(id);
  await expect(page.locator('#sample')).toContainText(id + ', ' + setup(id).name);
}

// the board as the page holds it
export const boardOf = async page => JSON.parse(await page.evaluate(() => JSON.stringify(window.__sere.inv)));

// every wallet's values per domain, in the shape of test_vectors/vectors.json
export const resultsOf = async page => JSON.parse(await page.evaluate(doms => JSON.stringify(Object.fromEntries(
  window.__sere.res.piles.map(p => [p.id, Object.fromEntries(doms.map(d => {
    const x = p.D[d];
    return [d, { score: x.score, shown: x.shown, fbar: x.fbar, shift: x.shift, cap: x.cap, floor: x.floor, met: x.met, band: x.band,
      factors: x.f.map(f => [f.id, f.v, f.w]) }];
  }))]))), DOMS));

export async function closeDialog(page) {
  await page.locator('#dlg .acts [data-close]').click();
  await expect(page.locator('#dlg')).toBeHidden();
}
