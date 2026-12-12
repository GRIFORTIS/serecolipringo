// The terms of use open on every load, lock the board while open, and close only once accepted.
import { test, expect, PAGE_URL, boardOf, acceptTerms } from './fixtures.mjs';

test.describe('terms of use', () => {
  test('lock the page until accepted, and come back on every load', async ({ page }) => {
    await page.goto(PAGE_URL + '#selftest');
    const terms = page.locator('#terms'), go = page.locator('#btn-continue'), tick = page.locator('label[for="disclaimer-checkbox"]');
    await expect(terms).toBeVisible();
    await expect(terms).toContainText('Unaudited software');
    await expect(terms).toContainText('Terms of Use & Liability Disclaimer');
    await expect(terms).toContainText('github.com/GRIFORTIS/serecolipringo');
    await expect(terms).toContainText('For your real setup, go offline.');
    await expect(go).toBeDisabled();

    // Escape does not close them, and board shortcuts do nothing behind them
    const before = await boardOf(page);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.press('Delete');
    await expect(terms).toBeVisible();
    expect(await boardOf(page)).toEqual(before);

    // Continue follows the box
    await tick.click();
    await expect(go).toBeEnabled();
    await tick.click();
    await expect(go).toBeDisabled();
    await tick.click();
    await go.click();
    await expect(terms).toBeHidden();
    await expect(page.locator('#new')).toBeEnabled();

    // nothing is remembered: the next load asks again
    await page.reload();
    await acceptTerms(page);
  });
});
