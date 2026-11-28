// Lists every piece of Arabic text in index.html as a language-pack key.
// Usage: node tools/extract-strings.mjs  -> writes lang/keys.json (sorted, unique)
// Keys match what the app shows on screen: HTML tags split a key, ${...} and
// numbers become {n}. The app's translator (see "language packs" in index.html)
// looks up each Arabic text node by the same rule.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const AR = /[\u0621-\u064A]/; // Arabic letters (punctuation alone is not a key)
export const norm = s => s.replace(/\s+/g, ' ').trim().replace(/[0-9٠-٩]+/g, '{n}');
const keys = new Set();
const addText = t => {
  // split on tags, then keep pieces with Arabic
  for (const piece of t.replace(/<[^>]*>/g, '\u0000').split('\u0000')) {
    const k = norm(piece.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&'));
    if (AR.test(k)) keys.add(k);
  }
  // attribute values (placeholder, aria-label, title, alt)
  for (const m of t.matchAll(/(?:placeholder|aria-label|title|alt)="([^"]*)"/g)) { const k = norm(m[1]); if (AR.test(k) && !k.includes('<')) keys.add(k); }
};
// 1) scan JS-ish source for string literals (works for the HTML too: text outside quotes is caught below)
let i = 0, n = src.length;
function readTemplate() { // at char after `
  let out = '', depth = 0;
  while (i < n) {
    const c = src[i];
    if (c === '\\') { out += src[i + 1]; i += 2; continue; }
    if (c === '`') { i++; return out; }
    if (c === '$' && src[i + 1] === '{') { // skip expression, but scan literals inside it
      i += 2; depth = 1; out += '{n}';
      while (i < n && depth) {
        const d = src[i];
        if (d === '{') depth++; else if (d === '}') { depth--; if (!depth) { i++; break; } }
        else if (d === "'" || d === '"') { i++; const s = readQuoted(d); if (AR.test(s)) addText(s); continue; }
        else if (d === '`') { i++; const s = readTemplate(); if (AR.test(s)) addText(s); continue; }
        i++;
      }
      continue;
    }
    out += c; i++;
  }
  return out;
}
function readQuoted(q) {
  let out = '';
  while (i < n) { const c = src[i]; if (c === '\\') { out += src[i + 1]; i += 2; continue; } if (c === q || c === '\n') { i++; return out; } out += c; i++; }
  return out;
}
const scriptStart = src.indexOf('<script>');
// HTML before the script: treat as text
addText(src.slice(0, scriptStart).replace(/<style[\s\S]*?<\/style>/g, ''));
i = scriptStart + 8;
const scriptEnd = src.lastIndexOf('</script>');
n = scriptEnd;
while (i < n) {
  const c = src[i];
  if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
  if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 2; continue; }
  if (c === "'" || c === '"') { i++; const s = readQuoted(c); if (AR.test(s)) addText(s); continue; }
  if (c === '`') { i++; const s = readTemplate(); if (AR.test(s)) addText(s); continue; }
  i++;
}
addText(src.slice(scriptEnd));
// monthly content
try { const mj = JSON.parse(fs.readFileSync(new URL('../monthly.json', import.meta.url), 'utf8')); JSON.stringify(mj, (k, v) => { if (typeof v === 'string' && AR.test(v)) addText(v); return v; }); } catch {}
const list = [...keys].sort();
fs.mkdirSync(new URL('../lang/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../lang/keys.json', import.meta.url), JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'keys,', list.join(' ').split(/\s+/).length, 'words');
