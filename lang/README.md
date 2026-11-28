# Language packs

Arabic is the app's base language and lives in `index.html`. Other languages are packs in this folder.

- `keys.json` lists every Arabic on-screen text. Rebuild it with `node tools/extract-strings.mjs`.
- `en.json` maps each Arabic text to English: `{"lang":"en","name":"English","strings":{"<Arabic>":"<English>"}}`.
  Numbers and inserted values are written `{n}` and filled in order, so a translation must keep the same number of `{n}`.
- Any text missing from a pack stays in Arabic, so a partial pack never breaks the app.
  In the browser console, `langMissing()` lists texts seen on screen that the pack doesn't cover yet.
- Each child picks their language in the Parents' corner ("App language"). Nabeeh answers in that language.

To add a language: copy `en.json`, translate the values, add the language to `LANGS` in `index.html`,
add an `<option>` to the App language select, and add the file to `FILES` in `sw.js` (bump `CACHE`).
