// The left bar and the seven domains. The notes open from the left bar, over the board, and close again; the license
// line stays in view; and on a laptop screen the page itself never scrolls, so the header stays put while the palette
// and the panel scroll on their own. Every place that lists the domains says what each one asks, as SPEC.md does.
import { test, expect, openPage, loadTemplate, DOMS, DOMAINS } from './fixtures.mjs';

const NOTES = [['domains', 'The seven domains'], ['templates', 'Templates: what the rules produce'], ['offline', 'Running it offline']];
const REPO = 'github.com/GRIFORTIS/serecolipringo';

test.describe('left bar', () => {
  test('on a laptop screen the page never scrolls: the panel and the palette scroll on their own, and the header stays in view', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openPage(page);
    // the page fits the window, so nothing can scroll it, and neither box hands its scroll on to the page
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
    for (const box of ['#panel', '#palette']) {
      const el = page.locator(box), at = await el.boundingBox();
      expect(await el.evaluate(e => [e.scrollHeight > e.clientHeight, getComputedStyle(e).overscrollBehaviorY]), box).toEqual([true, 'contain']);
      await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
      for (let i = 0; i < 10; i++) await page.mouse.wheel(0, 1000);
      await expect.poll(() => el.evaluate(e => e.scrollTop), `${box} scrolls on its own`).toBeGreaterThan(0);
      expect(await page.evaluate(() => scrollY), `${box} never scrolls the page`).toBe(0);
      await expect(page.locator('.top')).toBeInViewport({ ratio: 1 });
    }
  });

  for (const [w, h] of [[1280, 720], [820, 1180]]) {
    test(`shows its three notes and the license line without scrolling, at ${w}×${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await openPage(page);
      const notes = page.locator('.notes [data-note]');
      await expect(notes).toHaveText(NOTES.map(([, title]) => title));
      for (let i = 0; i < NOTES.length; i++) await expect(notes.nth(i)).toBeInViewport({ ratio: 1 });
      const legal = page.locator('#legal');
      await expect(legal).toBeInViewport({ ratio: 1 });
      await expect(legal).toContainText('GRIFORTIS. Released under the MIT License.');
      await expect(legal).toContainText(REPO);
    });
  }

  test('each note opens over the board at its heading, and closes with Escape or Close, back to its button', async ({ page }) => {
    await openPage(page);
    const dlg = page.locator('#dlg');
    for (const [k, title] of NOTES) {
      const open = page.locator(`.notes [data-note="${k}"]`);
      await open.click();
      await expect(dlg).toBeVisible();
      await expect(dlg.locator('h2')).toHaveText(title);
      await expect(dlg.locator('h2')).toBeFocused();
      expect(await dlg.evaluate(d => d.scrollTop)).toBe(0);
      await page.keyboard.press('Escape');
      await expect(dlg).toBeHidden();
      await expect(open).toBeFocused();
      await open.click();
      await dlg.locator('.acts [data-close]').click();
      await expect(dlg).toBeHidden();
    }
  });

  test('"Running it offline" keeps its advice and the fictional-labels warning', async ({ page }) => {
    await openPage(page);
    await page.locator('.notes [data-note="offline"]').click();
    const dlg = page.locator('#dlg');
    await expect(dlg.locator('.nlist li')).toHaveCount(4);
    await expect(dlg).toContainText('This page is one self-contained file.');
    await expect(dlg).toContainText('blocks every network connection');
    await expect(dlg.locator('.disclaimer')).toContainText('Use only fictional labels');
  });
});

test.describe('the seven domains', () => {
  test('"The seven domains" lists each one with its question and what it looks at, word for word as SPEC.md', async ({ page }) => {
    await openPage(page);
    await page.locator('.notes [data-note="domains"]').click();
    const items = page.locator('#dlg .doms > div');
    await expect(items).toHaveCount(DOMS.length);
    for (const [i, d] of DOMS.entries()) {
      await expect(items.nth(i).locator('dt')).toHaveText(DOMAINS[d].name);
      await expect(items.nth(i).locator('.dask')).toHaveText(DOMAINS[d].ask);
      await expect(items.nth(i).locator('.dwhat')).toHaveText(DOMAINS[d].look + '.');
    }
  });

  test('the score table, its "why" rows and the chart\'s hover box say what each domain asks', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openPage(page);
    const rows = page.locator('#panel table.dt > tbody > tr.dr');
    await expect(rows).toHaveCount(DOMS.length);
    for (const [i, d] of DOMS.entries()) {
      const row = rows.nth(i);
      // the question sits on its own line, right under its domain's row, and describes the domain's button
      const question = row.locator('xpath=following-sibling::tr[1]');
      await expect(question).toHaveClass('dqrow');
      await expect(question).toBeVisible();
      await expect(question).toHaveText(DOMAINS[d].ask);
      await expect(row.locator('.why')).toHaveAccessibleDescription(DOMAINS[d].ask);
      await row.locator('.why').click();
      await expect(row.locator('.why')).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('#panel .whyrow .dlook')).toHaveText('What it looks at: ' + DOMAINS[d].look + '.');
      await page.locator(`#radar .hit[data-i="${i}"]`).hover();
      await expect(page.locator('#tip')).toBeVisible();
      await expect(page.locator('#tip')).toContainText(`${DOMAINS[d].name}: ${DOMAINS[d].ask}`);
    }
  });

  test('the table of all wallets says what each domain asks too', async ({ page }) => {
    await openPage(page);
    await loadTemplate(page, 'T6');
    await page.locator('#grade [data-stack]').click();
    const rows = page.locator('#panel table tbody tr.dr');
    await expect(rows).toHaveCount(DOMS.length);
    for (const [i, d] of DOMS.entries()) {
      await expect(rows.nth(i).locator('th')).toHaveText(DOMAINS[d].name);
      await expect(rows.nth(i).locator('xpath=following-sibling::tr[1]')).toHaveText(DOMAINS[d].ask);
    }
  });
});
