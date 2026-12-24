# AGENTS.md

Angular library that loads `.po` (gettext) files for `ngx-translate`. Single class `TranslatePoHttpLoader` in `src/index.ts`; that's the whole codebase.

## Commands

- Setup: `npm install` (no `node_modules` checked in).
- Build: `npm run build` (`clean` + `tsc`, outputs to `dist/`, which is what gets published as `main`/`typings`).
- Test: `npm test` — compiles `src/` + `test/` via `tsconfig.test.json` into `.test-build/`, then runs Node's built-in test runner (`node --test`) over the compiled `*.test.js` files. Tests live in `test/` and use `node:test` + `assert` (hand-written typings in `test/globals.d.ts`) — deliberately no test framework dependency, since modern runners require TypeScript ≥ 4.3. Needs Node ≥ 20 (stable built-in test runner). Verify changes with `npm test` **and** `npm run build`.
- Lint: `npm run lint` — `tslint --project tsconfig.test.json`, covering `src/` and `test/` via the test program. Keep it green; CI runs it on every push/PR.

## Toolchain quirks (old stack — don't modernize)

- TypeScript pinned to **4.8.4** (the last 4.8.x; Angular 15.0 requires `>=4.8.2 <4.9` — the window lives on `@angular/compiler-cli`, not `@angular/core` — a single-minor floor window, so 4.8.x is the only floor-line option; 15.2 relaxes it to `<5.0`, but we stay on the floor minor line), target `es5`, module `commonjs`. No newer syntax/stdlib features; `npm update`/adding modern dev deps will break the build.
- Linter is **tslint** (not ESLint), core rules only; `tslint-eslint-rules` was removed as unused — no `ter-` rule was ever referenced. Key enforced style: **tabs for indentation**, single quotes, semicolons, strict member ordering (see `tslint.json`), no trailing commas.
- `@angular/core`/`@angular/common`, `@ngx-translate/core` and `rxjs` are peer dependencies — code against Angular 15 APIs. The rxjs peer is `^6.5.3 || ^7.4.0`, mirroring Angular 15's own window (identical to 14's and 13's, so the peer range is unchanged); dev-tests run on rxjs 7.8.2, so keep runtime usage to APIs identical across rxjs 6/7 (`Observable`, `map` — the tests' `of`/`throwError` + callback `subscribe` qualify; rxjs 8 would not). ngx-translate stays on 14 for the Angular 15 line too: 14.0.0's peer floor is `@angular/core >=13` with no ceiling (covers 15) and it is the only/final 14.x, while 15.0.0 requires `>=16`. Dev-side `zone.js` moves to **0.12.0** (the only 0.12.x) — Angular 15.0's peer is already widened to `~0.11.4 || ~0.12.0` (unlike 14.0's `~0.11.4`-only), and 15.2 widens it further with `~0.13.0`.
- Only runtime dependency: `gettext-parser` pinned to **7.0.1** (the last 7.x; loader-visible behavior byte-identical to 6.0.0 — verified on 36 probe inputs across the full parse pipeline, raw output included). 7.0.0's breaking change is the `po.parse` signature — `(input, defaultCharset)` → `(input, options)` with `options = { defaultCharset?, validation? }` — so `parse()` passes `{ defaultCharset: 'utf-8' }`. For string input 7.x forces utf-8 regardless (`defaultCharset` only affects Buffer input) and `validation` is off by default, so no new throw categories; 7.0.1 is a comment-parsing fix the loader never reads. Note: the old positional call `parse(contents, 'utf-8')` silently keeps working on 7.x for string input (the string is boxed, defaults apply) — the options form is the documented API; keep using it. Since 3.1.x throws `SyntaxError` on malformed content (4.x–7.x inherited this), `parse()` wraps `po.parse()` in try/catch to keep the `{}` contract. Note the projection loop is *unguarded*: a `msgid` with no `msgstr` yields `msgstr: undefined` and throws a `TypeError` outside the try/catch — pre-existing, identical across 5.x/6.x/7.x. It still has no typings; `src/declarations.d.ts` declares the module — don't remove that file or add `@types/gettext-parser`. Heads-up: 8.0.0 is ESM-only (drops Node ≤17) — that major will break the CJS dist contract.

## Repo / packaging notes

- The npm package is published as `@npeersab/ngx-translate-po-http-loader` — a fork of the original `@biesbjerg/ngx-translate-po-http-loader` by Kim Biesbjerg. Keep the original-author credits in `README.md` and `LICENSE` intact when republishing.
- `TranslatePoHttpLoader.domain` selects the gettext message context (default `''`); `parse()` returns `{}` when that context is missing from the `.po` file — keep that empty-object contract.
- `dist/` is a build artifact (`npm run clean` wipes it); never edit or commit it.
