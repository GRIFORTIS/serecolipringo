// SPEC.md, Privacy rules, at run time: the page loads nothing from outside, the browser enforces its policy that
// blocks every connection, and the page keeps nothing in the browser but the theme.
// tests/single-file.test.mjs checks the same promises in the file itself.
import { test, expect, openPage, PAGE_URL } from './fixtures.mjs';

// .invalid never resolves (RFC 6761), and the fixture cuts off any request before it leaves
const OUTSIDE = 'https://example.invalid/';

test.describe('air gap', () => {
  test('opens from its file and loads nothing else; its test view stays off without #selftest', async ({ page }) => {
    await openPage(page, { selftest: false });
    const got = await page.evaluate(() => ({
      url: location.href,
      resources: performance.getEntriesByType('resource').map(r => r.name),
      testView: typeof window.__sere,
    }));
    expect(got).toEqual({ url: PAGE_URL, resources: [], testView: 'undefined' });
  });

  test('the browser enforces its policy: a connection, an image, a frame and a script from outside are all refused', async ({ page, problems }) => {
    await openPage(page);
    const got = await page.evaluate(async (outside) => {
      const refused = [];
      document.addEventListener('securitypolicyviolation', e => refused.push(e.effectiveDirective));
      let fetched;
      try { await fetch(outside); fetched = 'answered'; } catch (e) { fetched = e.name; }
      const img = document.createElement('img'); img.src = outside + 'image.png';
      const frame = document.createElement('iframe'); frame.src = outside;
      const script = document.createElement('script'); script.src = outside + 'script.js';
      document.body.append(img, frame, script);
      await new Promise(r => setTimeout(r, 500));
      img.remove(); frame.remove(); script.remove();
      return { fetched, refused: [...new Set(refused)].sort() };
    }, OUTSIDE);
    expect(got).toEqual({ fetched: 'TypeError', refused: ['connect-src', 'frame-src', 'img-src', 'script-src-elem'] });
    // Chrome logs each refusal, and announces the image and the script before refusing them. Those are expected here,
    // and nothing else: every request the page started was stopped by the browser's policy, none by the test's cut-off.
    const seen = kind => problems.filter(p => p.startsWith(kind + ': ')).map(p => p.slice(kind.length + 2)).sort();
    expect(seen('cut off')).toEqual([]);
    expect(seen('request').length).toBeGreaterThan(0);
    for (const url of seen('request')) expect(url.startsWith(OUTSIDE)).toBe(true);
    expect(seen('failed')).toEqual(seen('request').map(url => url + ' csp')); // the reason Chrome gives: blocked by the policy
    const logged = problems.filter(p => p.startsWith('console '));
    expect(logged.length).toBeGreaterThan(0);
    for (const p of logged) expect(p).toMatch(/^console error: .*Content Security Policy/);
    expect(logged.length + 2 * seen('request').length).toBe(problems.length);
    problems.length = 0;
  });

  test('keeps nothing in the browser but the theme, which it remembers', async ({ page }) => {
    await openPage(page);
    const before = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.locator('#theme').click();
    const after = await page.evaluate(() => document.documentElement.dataset.theme);
    expect(after).not.toBe(before);
    // an encrypted save and a report as well, so nothing they do lands in storage either
    await page.locator('#save').click();
    await page.locator('#pw1').fill('fictional test passphrase');
    await page.locator('#pw2').fill('fictional test passphrase');
    await page.locator('#doenc').click();
    await expect(page.locator('#dout textarea')).toBeVisible({ timeout: 15_000 });
    await page.locator('#dlg .acts [data-close]').click();
    const [report] = await Promise.all([page.waitForEvent('download'), page.locator('#panel [data-act=savereport]').click()]);
    await report.path();
    const stored = await page.evaluate(async () => ({
      local: Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])),
      session: sessionStorage.length,
      cookie: document.cookie,
      databases: (await indexedDB.databases()).length,
    }));
    expect(stored).toEqual({ local: { 'serecolipringo-theme': after }, session: 0, cookie: '', databases: 0 });
    await page.reload();
    await expect(page.locator('#sample')).toContainText('T3');
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(after);
  });
});
