// SPEC.md, Privacy rules: the tool is one HTML file whose content security policy blocks every network
// connection, so it loads nothing from outside. These checks read the file; the browser tests confirm it at run time.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { html, scriptTags, scripts } from './helpers/page.mjs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; " +
  "font-src 'none'; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; " +
  "form-action 'none'; base-uri 'none'";

describe('single file', () => {
  it('declares one content security policy, the one that blocks every connection', () => {
    const metas = [...html.matchAll(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]*)"\s*>/gi)];
    assert.equal(metas.length, 1);
    assert.equal(metas[0][1], CSP);
    assert.ok(html.indexOf(metas[0][0]) < html.indexOf('<script'), 'the policy comes before any script');
  });

  it('keeps every script inline: four plain <script> blocks, none with a source', () => {
    assert.deepEqual(scriptTags, ['<script>', '<script>', '<script>', '<script>']);
    assert.equal(scripts.length, 4);
  });

  it('every script compiles, the board\'s own included, which only a browser runs', () => {
    scripts.forEach((src, i) => assert.doesNotThrow(() => new vm.Script(src, { filename: `script ${i + 1}` })));
  });

  it('shows the release version of package.json in its header, once', () => {
    assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
    const badges = [...html.matchAll(/<span class="ver">([^<]*)<\/span>/g)].map(m => m[1]);
    assert.deepEqual(badges, [`v${pkg.version}`]);
  });

  it('takes every random value from the cryptographic generator', () => {
    assert.deepEqual(scripts.join('\n').match(/Math\.random/g) || [], []);
  });

  it('names no web address at all', () => {
    assert.deepEqual(html.match(/(https?|wss?|ftp):\/\//gi) || [], []);
    assert.deepEqual(html.match(/\bsrc\s*=\s*["'](?!data:)/gi) || [], []);
  });

  it('names its repository in plain text, in the terms and the license line, and links nowhere', () => {
    const repo = 'github.com/GRIFORTIS/serecolipringo';
    const terms = html.match(/<dialog id="terms"[\s\S]*?<\/dialog>/), legal = html.match(/<p class="legal" id="legal">[\s\S]*?<\/p>/);
    assert.ok(terms && terms[0].includes(repo), 'the terms name the repository');
    assert.ok(legal && legal[0].includes(repo), 'the license line names the repository');
    assert.deepEqual(html.match(/<a\b/gi) || [], []);
  });

  it('carries its MIT license word for word, and says so in the left bar, under its notes', () => {
    const license = readFileSync(new URL('../LICENSE', import.meta.url), 'utf8').trim();
    const head = html.match(/^<!DOCTYPE html>\s*<html lang="en">\s*<!--([\s\S]*?)-->/);
    assert.ok(head, 'a comment opens the page, before <head>');
    assert.ok(head[1].includes(license), 'the opening comment holds LICENSE as it stands');
    assert.match(html, /<p class="legal" id="legal">© \d{4} GRIFORTIS\. Released under the MIT License\./);
    const notes = html.match(/<div class="lbar">[\s\S]*?<div class="notes"[^>]*>([\s\S]*?)<\/div>/);
    assert.ok(notes, 'the left bar holds the notes');
    assert.match(notes[1], /data-note="offline">Running it offline<\/button>\s*<p class="legal" id="legal">/, 'the license line comes last, under the notes');
  });

  it('has no tag that could load or send something', () => {
    assert.deepEqual(html.match(/<(link|iframe|frame|object|embed|base|form|img|audio|video|source|track)\b/gi) || [], []);
  });

  it('uses no network, worker or code-evaluation API', () => {
    const banned = /\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|Worker|SharedWorker|serviceWorker|RTCPeerConnection|eval)\b|new\s+Function\b/g;
    assert.deepEqual(scripts.join('\n').match(banned) || [], []);
  });

  it('loads no stylesheet or font, and its CSS points only inside the page', () => {
    assert.deepEqual(html.match(/@import|@font-face/gi) || [], []);
    const refs = html.match(/(?<![\w.])url\([^)]*\)/g) || [];
    assert.ok(refs.length > 0);
    for (const u of refs) assert.match(u, /^url\(#[\w-]+\)$/, u);
  });

  it('stores nothing in the browser but the theme', () => {
    const js = scripts.join('\n');
    assert.deepEqual(js.match(/\b(sessionStorage|indexedDB|document\.cookie|caches)\b/g) || [], []);
    const keys = [...js.matchAll(/localStorage\.(?:getItem|setItem|removeItem)\(\s*'([^']*)'/g)].map(m => m[1]);
    assert.ok(keys.length > 0);
    assert.deepEqual([...new Set(keys)], ['serecolipringo-theme']);
    assert.equal((js.match(/localStorage/g) || []).length, keys.length, 'every use of localStorage is a theme read or write');
  });
});
