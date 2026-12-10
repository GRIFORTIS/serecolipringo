// Saving and opening boards, which only a browser can run: Web Crypto, files and downloads.
// A board is saved encrypted with a passphrase (PBKDF2-SHA256, 600,000 rounds, AES-256-GCM), or sealed for a
// facilitator with a random key split in two parts. Opening needs the passphrase or the second part, and a wrong
// one, or a changed file, opens nothing. All passphrases here are invented for the tests.
import { readFileSync } from 'node:fs';
import { test, expect, openPage, loadTemplate, boardOf, resultsOf, closeDialog, setup, vectors, DOMS } from './fixtures.mjs';

const PASS = 'fictional test passphrase';
const CRYPTO = { timeout: 15_000 }; // key derivation is slow on purpose
const bytes = b64 => Buffer.from(b64, 'base64');
const b64 = u8 => Buffer.from(u8).toString('base64');
const { subtle } = globalThis.crypto;

// The passphrase file format, written out here apart from the page, so the tests check the format and not the page's
// own code: a key from PBKDF2-SHA256 over the passphrase, then AES-256-GCM over the board as JSON.
const passKey = async (pass, salt, iter) => subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' },
  await subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']),
  { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);

async function readPassFile(text, pass = PASS) {
  const o = JSON.parse(text);
  const key = await passKey(pass, bytes(o.salt), o.iter);
  return JSON.parse(new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv: bytes(o.iv) }, key, bytes(o.ct))));
}

async function writePassFile(inner, pass = PASS) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 600000;
  const ct = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, await passKey(pass, salt, iter), new TextEncoder().encode(inner)));
  return JSON.stringify({ format: 'serecolipringo-encrypted', v: 1, kdf: 'PBKDF2-SHA256', iter, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
}

async function encrypt(page, pass = PASS, again = pass) {
  await page.locator('#save').click();
  await page.locator('#pw1').fill(pass);
  await page.locator('#pw2').fill(again);
  await page.locator('#doenc').click();
}

async function openSaved(page, { text, file, secret }) {
  await page.locator('#open').click();
  if (file) await page.locator('#ofile').setInputFiles(file);
  else await page.locator('#opaste').fill(text);
  await page.locator('#osec').fill(secret);
  await page.locator('#doopen').click();
}

async function retry(page, text, secret, message) {
  await page.locator('#opaste').fill(text);
  await page.locator('#osec').fill(secret);
  await page.locator('#doopen').click();
  await expect(page.locator('#oerr')).toHaveText(message, CRYPTO);
}

async function download(page, button) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator(button).click()]);
  return { name: dl.suggestedFilename(), path: await dl.path() };
}

test.describe('save and open', () => {
  test('Save encrypts the board; the saved file opens with the passphrase and brings the same board back', async ({ page }) => {
    await openPage(page);
    await loadTemplate(page, 'T6');
    const board = await boardOf(page);
    await encrypt(page);
    const out = page.locator('#dout textarea');
    await expect(out).toBeVisible(CRYPTO);
    const text = await out.inputValue();

    const o = JSON.parse(text);
    expect(Object.keys(o)).toEqual(['format', 'v', 'kdf', 'iter', 'salt', 'iv', 'ct']);
    expect(o).toMatchObject({ format: 'serecolipringo-encrypted', v: 1, kdf: 'PBKDF2-SHA256', iter: 600000 });
    expect(bytes(o.salt)).toHaveLength(16);
    expect(bytes(o.iv)).toHaveLength(12);
    for (const plain of ['"piles"', '"holders"', 'Vault', 'Reserve', 'Canary']) expect(text).not.toContain(plain);
    const inner = await readPassFile(text);
    expect(Object.keys(inner)).toEqual(['format', 'v', 'saved', 'inv']);
    expect(inner).toMatchObject({ format: 'serecolipringo-board', v: 1 });
    expect(new Date(inner.saved).toISOString()).toBe(inner.saved);
    expect(inner.inv).toEqual(board);

    const saved = await download(page, '#dout [data-save]');
    expect(saved.name).toBe('serecolipringo-board.json');
    expect(readFileSync(saved.path, 'utf8')).toBe(text);
    await closeDialog(page);

    await page.locator('#new').click();
    expect(await boardOf(page)).not.toEqual(board);
    await openSaved(page, { file: saved.path, secret: PASS });
    await expect(page.locator('#dlg')).toBeHidden(CRYPTO);
    expect(await boardOf(page)).toEqual(board);
    expect(await resultsOf(page)).toEqual(setup('T6').results);
  });

  test('two saves of one board never share a salt, a nonce or a ciphertext', async ({ page }) => {
    await openPage(page);
    const saves = [];
    for (let i = 0; i < 2; i++) {
      await encrypt(page);
      await expect(page.locator('#dout textarea')).toBeVisible(CRYPTO);
      saves.push(JSON.parse(await page.locator('#dout textarea').inputValue()));
      await closeDialog(page);
    }
    for (const k of ['salt', 'iv', 'ct']) expect(saves[0][k]).not.toBe(saves[1][k]);
  });

  test('Save asks for at least 10 characters, typed the same twice', async ({ page }) => {
    await openPage(page);
    await encrypt(page, 'too short');
    await expect(page.locator('#dout')).toHaveText('Use at least 10 characters.');
    await page.locator('#pw1').fill(PASS);
    await page.locator('#pw2').fill(PASS + '!');
    await page.locator('#doenc').click();
    await expect(page.locator('#dout')).toHaveText('The two passphrases differ.');
    await expect(page.locator('#dout textarea')).toHaveCount(0);
  });

  test('Open refuses a wrong passphrase, a changed file and anything that is not a saved board, and keeps the board', async ({ page }) => {
    await openPage(page);
    const board = await boardOf(page);
    await encrypt(page);
    await expect(page.locator('#dout textarea')).toBeVisible(CRYPTO);
    const text = await page.locator('#dout textarea').inputValue();
    await closeDialog(page);

    await openSaved(page, { text, secret: 'another fictional passphrase' });
    await expect(page.locator('#oerr')).toHaveText('Wrong passphrase, or the file was changed.', CRYPTO);
    const o = JSON.parse(text), ct = bytes(o.ct);
    ct[ct.length - 1] ^= 1;
    await retry(page, JSON.stringify({ ...o, ct: ct.toString('base64') }), PASS, 'Wrong passphrase, or the file was changed.');
    await retry(page, JSON.stringify({ ...o, format: 'something-else' }), PASS, 'This is not a saved board.');
    await retry(page, 'not a saved board', PASS, 'This is not a saved board.');
    await retry(page, '', PASS, 'Pick a file or paste the saved text.');
    await expect(page.locator('#dlg')).toBeVisible();
    await closeDialog(page);
    expect(await boardOf(page)).toEqual(board);
  });

  test('Open reads format version 1 only, of the file and of the board inside it, and keeps the board', async ({ page }) => {
    await openPage(page);
    const board = await boardOf(page);
    const inner = (v, format = 'serecolipringo-board') => JSON.stringify({ format, v, saved: '2026-01-01T00:00:00.000Z', inv: setup('T1').inv });
    const good = await writePassFile(inner(1)), o = JSON.parse(good);
    const FORMAT = 'This file was saved in a format this page does not read.';
    const NO_BOARD = 'The file opened, but it holds no board in a format this page reads.';

    await openSaved(page, { text: JSON.stringify({ ...o, v: 2 }), secret: PASS });
    await expect(page.locator('#oerr')).toHaveText(FORMAT, CRYPTO);
    await retry(page, JSON.stringify({ ...o, iter: 100000 }), PASS, FORMAT);
    await retry(page, JSON.stringify({ ...o, kdf: 'something-else' }), PASS, FORMAT);
    const sealed = { format: 'serecolipringo-sealed', v: 2, part: b64(new Uint8Array(32)), iv: o.iv, ct: o.ct };
    await retry(page, JSON.stringify(sealed), '0'.repeat(64), FORMAT);
    await retry(page, await writePassFile(inner(2)), PASS, NO_BOARD);
    await retry(page, await writePassFile(inner(1, 'something-else')), PASS, NO_BOARD);
    await retry(page, await writePassFile('not a board'), PASS, NO_BOARD);
    await closeDialog(page);
    expect(await boardOf(page)).toEqual(board);

    // the control: the same file, unchanged, opens
    await openSaved(page, { text: good, secret: PASS });
    await expect(page.locator('#dlg')).toBeHidden(CRYPTO);
    expect(await resultsOf(page)).toEqual(setup('T1').results);
  });

  test('a sealed copy opens only with its second part', async ({ page }) => {
    await openPage(page);
    await loadTemplate(page, 'T2');
    const board = await boardOf(page);
    await page.locator('#save').click();
    await page.locator('#dosealed').click();
    await expect(page.locator('#dout textarea')).toBeVisible(CRYPTO);
    const text = await page.locator('#dout textarea').inputValue();
    const code = (await page.locator('#dout .code').textContent()).trim();

    expect(code).toMatch(/^[0-9a-f]{4}( [0-9a-f]{4}){15}$/);
    const o = JSON.parse(text);
    expect(Object.keys(o)).toEqual(['format', 'v', 'part', 'iv', 'ct']);
    expect(o).toMatchObject({ format: 'serecolipringo-sealed', v: 1 });
    expect(bytes(o.part)).toHaveLength(32);
    expect(bytes(o.iv)).toHaveLength(12);

    const saved = await download(page, '#dout [data-save]');
    expect(saved.name).toBe('serecolipringo-sealed.json');
    expect(readFileSync(saved.path, 'utf8')).toBe(text);
    await closeDialog(page);

    await page.locator('#new').click();
    const last = code.slice(-1), wrong = code.slice(0, -1) + (parseInt(last, 16) ^ 1).toString(16);
    await openSaved(page, { text, secret: wrong });
    await expect(page.locator('#oerr')).toHaveText('That second part does not open this sealed copy.', CRYPTO);
    await retry(page, text, code.slice(0, 20), 'The second part should be 64 hexadecimal characters.');
    await page.locator('#opaste').fill('');
    await page.locator('#ofile').setInputFiles(saved.path);
    await page.locator('#osec').fill(code);
    await page.locator('#doopen').click();
    await expect(page.locator('#dlg')).toBeHidden(CRYPTO);
    expect(await boardOf(page)).toEqual(board);
  });
});

test.describe('report', () => {
  test('saves as Markdown, with every wallet\'s scores, floors and status as the board shows them', async ({ page }) => {
    await openPage(page);
    await loadTemplate(page, 'T6');
    const saved = await download(page, '#panel [data-act=savereport]');
    expect(saved.name).toBe('serecolipringo-report.md');
    const md = readFileSync(saved.path, 'utf8');
    expect(md.startsWith('# Serecolipringo shape report\n')).toBe(true);
    expect(md).toContain('Based on fictional test setup T6.');
    const s = setup('T6'), sections = md.split('\n## ').slice(1);
    expect(sections.map(t => t.slice(0, t.indexOf(' (')))).toEqual(s.inv.piles.map(p => p.label));
    for (const [i, pile] of s.inv.piles.entries()) {
      const lines = sections[i].split('\n');
      for (const d of DOMS) {
        const x = s.results[pile.id][d];
        const row = `| ${vectors.domains[d]} | ${x.shown.toFixed(1)} | ${x.floor} | ${x.met ? 'meets' : 'below'}`;
        expect(lines.filter(l => l.startsWith(row + ' |') || l.startsWith(row + ', capped at ')), `${pile.label} ${d}`).toHaveLength(1);
      }
    }
  });
});
