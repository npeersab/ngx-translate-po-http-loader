# @npeersab/ngx-translate-po-http-loader

[![CI](https://github.com/npeersab/ngx-translate-po-http-loader/actions/workflows/ci.yml/badge.svg)](https://github.com/npeersab/ngx-translate-po-http-loader/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/%40npeersab%2Fngx-translate-po-http-loader.svg?maxAge=2592000&style=flat-square)](https://www.npmjs.com/package/@npeersab/ngx-translate-po-http-loader)
[![npm downloads](https://img.shields.io/npm/dt/%40npeersab%2Fngx-translate-po-http-loader.svg)](https://www.npmjs.com/package/@npeersab/ngx-translate-po-http-loader)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/npeersab/ngx-translate-po-http-loader/blob/master/LICENSE)

Load `.po` (gettext) translation files for [`ngx-translate`](https://github.com/ngx-translate/core), upgraded for **Angular 22** and **ngx-translate 18**.

> **Fork notice:** This project is a fork of [`@biesbjerg/ngx-translate-po-http-loader`](https://www.npmjs.com/package/@biesbjerg/ngx-translate-po-http-loader). All credit for the original library belongs to its author, [Kim Biesbjerg](https://github.com/biesbjerg). This fork maintains the Angular 22 compatible release line, published as [@npeersab/ngx-translate-po-http-loader](https://www.npmjs.com/package/@npeersab/ngx-translate-po-http-loader).

## Compatibility

| Dependency            | Version                |
| --------------------- | ---------------------- |
| Angular               | `^22.0.0`              |
| `@ngx-translate/core` | `^18.0.0`              |
| rxjs                  | `^6.5.3 \|\| ^7.4.0`   |

## Installation

```sh
npm i @ngx-translate/core --save
npm i @npeersab/ngx-translate-po-http-loader --save
```

## Usage

```ts
import { HttpClient, HttpClientModule } from '@angular/common/http';

import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslatePoHttpLoader } from '@npeersab/ngx-translate-po-http-loader';

export function createTranslateLoader(http: HttpClient) {
	return new TranslatePoHttpLoader(http, 'assets/i18n', '.po');
}

@NgModule({
	imports: [
		BrowserModule,
		HttpClientModule,
		TranslateModule.forRoot({
			loader: {
				provide: TranslateLoader,
				useFactory: createTranslateLoader,
				deps: [HttpClient]
			}
		})
	],
	bootstrap: [AppComponent]
})
export class AppModule { }
```

The loader requests `<prefix>/<lang><suffix>` as plain text and parses it with [gettext-parser](https://github.com/smhg/gettext-parser).

## Configuration

### File location

The constructor takes an optional `prefix` (default `i18n`) and `suffix` (default `.po`):

```ts
new TranslatePoHttpLoader(http, 'assets/i18n', '.po'); // requests assets/i18n/en.po
```

### Message contexts (`domain`)

`.po` files can group entries into **message contexts** (`msgctxt`). The loader's `domain` property selects which context to serve; it defaults to `''` (the implicit "no context" domain):

```ts
const loader = new TranslatePoHttpLoader(http);
loader.domain = 'admin'; // serve only entries under msgctxt "admin"
```

Given this file:

```po
msgid ""
msgstr ""
"Content-Type: text/plain; charset=UTF-8\n"

msgid "hello.world"
msgstr "Hello World"

msgctxt "admin"
msgid "save"
msgstr "Save changes"
```

- `domain = ''` (default) → `{ "hello.world": "Hello World" }`
- `domain = 'admin'` → `{ "save": "Save changes" }`
- a missing domain yields `{}` instead of an error

Parsing details:

- untranslated entries (empty `msgstr`) are skipped
- the metadata header entry (`msgid ""`) is skipped
- for plural entries the last plural form is used
- fuzzy entries are included
- escape sequences in `msgstr` values are decoded

## Credits

- Original project and author: **Kim Biesbjerg** — [`@biesbjerg/ngx-translate-po-http-loader`](https://www.npmjs.com/package/@biesbjerg/ngx-translate-po-http-loader) on npm and [biesbjerg/ngx-translate-po-http-loader](https://github.com/biesbjerg/ngx-translate-po-http-loader) on GitHub. This package is a fork of his work, published under the MIT license.
- Current maintainer: **Noor Peersab** — fork upgraded to Angular 22 / ngx-translate 18, with a regression test suite.
- Contributors to the original project: Eslam Mostafa, Colin Valière, Conor Mac Aoidh, Sean G. Wright.

## License

MIT © Kim Biesbjerg — see [LICENSE](./LICENSE).

## Development

```sh
npm install
npm test        # compile + run the node:test suite (requires Node >= 22.22.3)
npm run build   # emit dist/ (published as main/typings)
```
