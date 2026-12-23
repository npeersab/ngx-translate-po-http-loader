# AGENTS.md

Angular library that loads `.po` (gettext) files for `ngx-translate`. Single class `TranslatePoHttpLoader` in `src/index.ts`; that's the whole codebase.

## Commands

- Setup: `npm install` (no `node_modules` checked in).
- Build: `npm run build` (`clean` + `tsc`, outputs to `dist/`, which is what gets published as `main`/`typings`).
- Test: `npm test` — compiles `src/` + `test/` via `tsconfig.test.json` into `.test-build/`, then runs Node's built-in test runner (`node --test`) over the compiled `*.test.js` files. Tests live in `test/` and use `node:test` + `assert` (hand-written typings in `test/globals.d.ts`) — deliberately no test framework dependency, since modern runners require TypeScript ≥ 4.3. Needs Node ≥ 20 (stable built-in test runner). Verify changes with `npm test` **and** `npm run build`.
- Lint: `npm run lint` — **gotcha**: the script is `tslint --force '*.ts'`, which globs only root-level `.ts` files (there are none), so it lints nothing in practice. Style enforcement happens by hand; don't trust lint to catch issues.

## Toolchain quirks (old stack — don't modernize)

- TypeScript pinned to **3.2.4** (the last 3.2.x, which is what Angular 7.2 supports), target `es5`, module `commonjs`. No newer syntax/stdlib features; `npm update`/adding modern dev deps will break the build.
- Linter is **tslint** (with `tslint-eslint-rules`), not ESLint. Key enforced style: **tabs for indentation**, single quotes, semicolons, strict member ordering (see `tslint.json`), no trailing commas.
- `@angular/core`/`@angular/common` and `@ngx-translate/core` are peer dependencies — code against Angular 7 / rxjs 6 APIs only.
- Only runtime dependency: `gettext-parser` pinned to `1.3.1`. It has no typings; `src/declarations.d.ts` declares the module — don't remove that file or add `@types/gettext-parser`.

## Repo / packaging notes

- The npm package is published as `@npeersab/ngx-translate-po-http-loader` — a fork of the original `@biesbjerg/ngx-translate-po-http-loader` by Kim Biesbjerg. Keep the original-author credits in `README.md` and `LICENSE` intact when republishing.
- `TranslatePoHttpLoader.domain` selects the gettext message context (default `''`); `parse()` returns `{}` when that context is missing from the `.po` file — keep that empty-object contract.
- `dist/` is a build artifact (`npm run clean` wipes it); never edit or commit it.
