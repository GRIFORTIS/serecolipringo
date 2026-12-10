// Finds the page's inline scripts by plain string search, the way the browser ends a script at the first
// "</script>". Every script tag in the page is a bare <script> (tests/single-file.test.mjs checks it), so no
// HTML parsing is needed. The Node tests and the linter (eslint.config.js) both read the page through this.
const OPEN = '<script>', CLOSE = '</script>';

export function inlineScripts(html) {
  const blocks = [];
  for (let at = html.indexOf(OPEN); at !== -1; at = html.indexOf(OPEN, at)) {
    const start = at + OPEN.length, end = html.indexOf(CLOSE, start);
    if (end === -1) throw new Error(`the <script> block at offset ${at} is never closed`);
    blocks.push({ start, end, body: html.slice(start, end) });
    at = end + CLOSE.length;
  }
  return blocks;
}
