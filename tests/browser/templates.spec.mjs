// The board in the browser scores exactly as the engine does in Node: every template loaded from the menu
// reproduces test_vectors/vectors.json, and the grade panel and the templates table show those numbers.
import { test, expect, openPage, loadTemplate, boardOf, resultsOf, vectors, DOMS } from './fixtures.mjs';

const floorText = x => new RegExp(`^${x.floor} (auto|set by you)$`);

test.describe('templates', () => {
  for (const s of vectors.setups) {
    test(`${s.id}: loaded from the Templates menu, it scores as test_vectors/vectors.json and the grade shows it`, async ({ page }) => {
      await openPage(page);
      await loadTemplate(page, s.id);
      expect(await resultsOf(page)).toEqual(s.results);
      for (const [pile, byDomain] of Object.entries(s.results)) {
        await page.locator(`#grade [data-pile="${pile}"]`).click();
        await expect(page.locator(`#grade [data-pile="${pile}"]`)).toHaveAttribute('aria-selected', 'true');
        const rows = page.locator('#panel table.dt > tbody > tr:not(.whyrow)');
        await expect(rows).toHaveCount(DOMS.length);
        for (const [i, d] of DOMS.entries()) {
          const x = byDomain[d], row = rows.nth(i);
          await expect(row.locator('th')).toHaveText(vectors.domains[d]);
          await expect(row.locator('td').first()).toHaveText(x.shown.toFixed(1));
          await expect(row.locator('select option:checked')).toHaveText(floorText(x));
          await expect(row.locator('td.st')).toContainText(x.met ? 'meets' : 'below');
        }
      }
    });
  }

  for (const s of vectors.setups) {
    test(`${s.id}: every card and frame on the board opens its panel from the keyboard`, async ({ page }) => {
      await openPage(page);
      await loadTemplate(page, s.id);
      // a card is focused on itself, a frame on its header
      const items = await page.locator('#board .card, #board .frame').evaluateAll(gs => gs.map(g => ({
        id: g.dataset.id, focus: (g.classList.contains('card') ? 'cd-' : 'fh-') + g.dataset.id })));
      expect(items.length).toBeGreaterThan(3);
      for (const { id, focus } of items) {
        await page.locator(`[id="${focus}"]`).focus();
        await page.keyboard.press('Enter');
        expect(await page.evaluate(() => window.__sere.ui.sel), focus).toBe(id);
        await expect(page.locator('#panel .ih'), focus).toBeVisible();
        await expect(page.locator('#panel table.dt'), focus).toHaveCount(0);
      }
      await page.keyboard.press('Escape');
      await expect(page.locator('#panel table.dt')).toBeVisible();
    });
  }

  test('the templates table finds every setup in the bands the spec expects, and loads one when clicked', async ({ page }) => {
    await openPage(page);
    await page.locator('#vectors > summary').click();
    const rows = page.locator('#vt tbody tr');
    await expect(rows).toHaveCount(vectors.setups.length);
    for (const [i, s] of vectors.setups.entries()) {
      await expect(rows.nth(i).locator('th')).toHaveText(`${s.id} ${s.name}`);
      await expect(rows.nth(i).locator('td')).toHaveText(DOMS.map(d => s.results[s.pile][d].shown.toFixed(1)));
    }
    await expect(page.locator('#vt td.x')).toHaveCount(0);
    await expect(page.locator('#vnotes li')).toHaveCount(0);
    await page.locator('#vt [data-load="T5"]').click();
    await expect(page.locator('#sample')).toContainText('T5, ' + vectors.setups.find(s => s.id === 'T5').name);
  });

  test('New starts an empty wallet, Undo brings the template back and Redo the new board', async ({ page }) => {
    await openPage(page);
    const template = await boardOf(page);
    await page.locator('#new').click();
    await expect(page.locator('#sample')).toHaveText('');
    await expect(page.locator('#grade')).toContainText('Provisional');
    const fresh = await boardOf(page);
    expect(fresh.piles).toHaveLength(1);
    expect(fresh).not.toEqual(template);
    await page.locator('#undo').click();
    expect(await boardOf(page)).toEqual(template);
    await page.locator('#redo').click();
    expect(await boardOf(page)).toEqual(fresh);
  });
});
