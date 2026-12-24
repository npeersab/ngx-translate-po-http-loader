# AGENTS.md

Angular library that loads `.po` (gettext) files for `ngx-translate`. Single class `TranslatePoHttpLoader` in `src/index.ts`; that's the whole codebase.

## Commands

- Setup: `npm install` (no `node_modules` checked in).
- Build: `npm run build` (`clean` + `tsc`, outputs to `dist/`, which is what gets published as `main`/`typings`).
- Test: `npm test` — compiles `src/` + `test/` via `tsconfig.test.json` into `.test-build/`, then runs Node's built-in test runner (`node --test`) over the compiled `*.test.js` files. Tests live in `test/` and use `node:test` + `assert` (hand-written typings in `test/globals.d.ts`) — deliberately no test framework dependency, since modern runners require TypeScript ≥ 4.3. Needs Node ≥ 20 (stable built-in test runner). Verify changes with `npm test` **and** `npm run build`.
- Lint: `npm run lint` — `tslint --project tsconfig.test.json`, covering `src/` and `test/` via the test program. Keep it green; CI runs it on every push/PR.

## Toolchain quirks (old stack — don't modernize)

- TypeScript pinned to **4.2.4** (the last 4.2.x; Angular 12.0 requires `>=4.2.3 <4.3` on the 12.0 line and 12.2 relaxes it to `<4.4` — we stay on the floor minor line), target `es5`, module `commonjs`. No newer syntax/stdlib features; `npm update`/adding modern dev deps will break the build.
- Linter is **tslint** (not ESLint), core rules only; `tslint-eslint-rules` was removed as unused — no `ter-` rule was ever referenced. Key enforced style: **tabs for indentation**, single quotes, semicolons, strict member ordering (see `tslint.json`), no trailing commas.
- `@angular/core`/`@angular/common`, `@ngx-translate/core` and `rxjs` are peer dependencies — code against Angular 12 / rxjs 6 APIs only. ngx-translate stays on 13 for the Angular 12 line: 14.0.0 requires Angular `>=13` and 15.0.0 requires `>=16`, so neither is the Angular 12 match (13.0.0's own peer floor is `>=10.0.0`). Dev-side `zone.js` is pinned to **0.11.8** (the last 0.11.x) to satisfy Angular 12's `~0.11.4` peer.
- Only runtime dependency: `gettext-parser` pinned to **7.0.1** (the last 7.x; loader-visible behavior byte-identical to 6.0.0 — verified on 36 probe inputs across the full parse pipeline, raw output included). 7.0.0's breaking change is the `po.parse` signature — `(input, defaultCharset)` → `(input, options)` with `options = { defaultCharset?, validation? }` — so `parse()` passes `{ defaultCharset: 'utf-8' }`. For string input 7.x forces utf-8 regardless (`defaultCharset` only affects Buffer input) and `validation` is off by default, so no new throw categories; 7.0.1 is a comment-parsing fix the loader never reads. Note: the old positional call `parse(contents, 'utf-8')` silently keeps working on 7.x for string input (the string is boxed, defaults apply) — the options form is the documented API; keep using it. Since 3.1.x throws `SyntaxError` on malformed content (4.x–7.x inherited this), `parse()` wraps `po.parse()` in try/catch to keep the `{}` contract. Note the projection loop is *unguarded*: a `msgid` with no `msgstr` yields `msgstr: undefined` and throws a `TypeError` outside the try/catch — pre-existing, identical across 5.x/6.x/7.x. It still has no typings; `src/declarations.d.ts` declares the module — don't remove that file or add `@types/gettext-parser`. Heads-up: 8.0.0 is ESM-only (drops Node ≤17) — that major will break the CJS dist contract.

## Repo / packaging notes

- The npm package is published as `@npeersab/ngx-translate-po-http-loader` — a fork of the original `@biesbjerg/ngx-translate-po-http-loader` by Kim Biesbjerg. Keep the original-author credits in `README.md` and `LICENSE` intact when republishing.
- `TranslatePoHttpLoader.domain` selects the gettext message context (default `''`); `parse()` returns `{}` when that context is missing from the `.po` file — keep that empty-object contract.
- `dist/` is a build artifact (`npm run clean` wipes it); never edit or commit it.
