import { describe, it } from 'node:test';
import * as assert from 'assert';
import { of, throwError } from 'rxjs';

import { TranslatePoHttpLoader } from '../src/index';
import { FakeHttpClient } from './helpers/fake-http';

const SIMPLE_PO = `msgid "Hello"
msgstr "Hallo Welt"
`;

describe('TranslatePoHttpLoader.getTranslation()', () => {

	it('requests <prefix>/<lang><suffix> as text with the default prefix and suffix', () => {
		const http = new FakeHttpClient();
		const loader = new TranslatePoHttpLoader(http as any);

		loader.getTranslation('en').subscribe();

		assert.strictEqual(http.calls.length, 1);
		assert.strictEqual(http.calls[0].url, 'i18n/en.po');
		assert.deepStrictEqual(http.calls[0].options, { responseType: 'text' });
	});

	it('honours a custom prefix and suffix', () => {
		const http = new FakeHttpClient();
		const loader = new TranslatePoHttpLoader(http as any, 'assets/i18n', '.po');

		loader.getTranslation('de').subscribe();

		assert.strictEqual(http.calls.length, 1);
		assert.strictEqual(http.calls[0].url, 'assets/i18n/de.po');
	});

	it('emits parsed translations instead of the raw file contents', () => {
		const http = new FakeHttpClient();
		http.response = of(SIMPLE_PO);
		const loader = new TranslatePoHttpLoader(http as any);

		let emitted: any = null;
		loader.getTranslation('en').subscribe((value: any) => emitted = value);

		assert.deepStrictEqual(emitted, {
			'Hello': 'Hallo Welt'
		});
	});

	it('performs one http request per getTranslation call', () => {
		const http = new FakeHttpClient();
		const loader = new TranslatePoHttpLoader(http as any);

		loader.getTranslation('en').subscribe();
		loader.getTranslation('fr').subscribe();

		assert.strictEqual(http.calls.length, 2);
		assert.strictEqual(http.calls[0].url, 'i18n/en.po');
		assert.strictEqual(http.calls[1].url, 'i18n/fr.po');
	});

	it('propagates http errors to the subscriber', () => {
		const http = new FakeHttpClient();
		http.response = throwError(new Error('not found'));
		const loader = new TranslatePoHttpLoader(http as any);

		let error: Error = null;
		loader.getTranslation('en').subscribe(() => undefined, (err: Error) => error = err);

		assert.ok(error, 'expected the http error to reach the subscriber');
		assert.strictEqual(error.message, 'not found');
	});

});
