import { describe, it } from 'node:test';
import * as assert from 'assert';

import { TranslatePoHttpLoader } from '../src/index';

const SIMPLE_PO = `msgid ""
msgstr ""
"Content-Type: text/plain; charset=UTF-8\\n"

msgid "Hello"
msgstr "Hallo Welt"

msgid "Goodbye"
msgstr "Auf Wiedersehen"
`;

describe('TranslatePoHttpLoader.parse()', () => {

	it('defaults the domain to the empty string', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		assert.strictEqual(loader.domain, '');
	});

	it('parses entries and skips the metadata header entry', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		assert.deepStrictEqual(loader.parse(SIMPLE_PO), {
			'Hello': 'Hallo Welt',
			'Goodbye': 'Auf Wiedersehen'
		});
	});

	it('excludes untranslated entries with an empty msgstr', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		const contents = `msgid "Untranslated"
msgstr ""

msgid "Translated"
msgstr "Übersetzt"
`;
		assert.deepStrictEqual(loader.parse(contents), {
			'Translated': 'Übersetzt'
		});
	});

	it('decodes escape sequences in msgstr values', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		const contents = `msgid "Escaped"
msgstr "Line1\\nLine2 \\"quoted\\" ok"
`;
		assert.deepStrictEqual(loader.parse(contents), {
			'Escaped': 'Line1\nLine2 "quoted" ok'
		});
	});

	// Characterization test: the loader takes msgstr.pop(), so entries with
	// plural forms yield the *last* plural form. Pins current behavior.
	it('returns the last plural form for plural entries', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		const contents = `msgid "Apple"
msgid_plural "Apples"
msgstr[0] "Apfel"
msgstr[1] "Äpfel"
`;
		assert.deepStrictEqual(loader.parse(contents), {
			'Apple': 'Äpfel'
		});
	});

	// Characterization test: fuzzy entries are currently not filtered out.
	it('includes fuzzy entries', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		const contents = `#, fuzzy
msgid "Fuzzy"
msgstr "Unscharf"
`;
		assert.deepStrictEqual(loader.parse(contents), {
			'Fuzzy': 'Unscharf'
		});
	});

	it('selects entries of the configured domain (msgctxt)', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		loader.domain = 'messages';
		const contents = `msgctxt "messages"
msgid "Contextual"
msgstr "Kontextuell"

msgid "Default"
msgstr "Standard"
`;
		assert.deepStrictEqual(loader.parse(contents), {
			'Contextual': 'Kontextuell'
		});
	});

	it('returns an empty object when the domain is missing from the file', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		loader.domain = 'nonexistent';
		assert.deepStrictEqual(loader.parse(SIMPLE_PO), {});
	});

	it('returns an empty object for empty or malformed contents without throwing', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		assert.deepStrictEqual(loader.parse(''), {});
		assert.deepStrictEqual(loader.parse('this is not a valid po file @@@'), {});
	});

	// Characterization test: gettext-parser 3.x throws SyntaxError on content
	// with unescaped quotes; the guard in parse() keeps the {} contract.
	it('returns an empty object for contents with unescaped quotes', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		const contents = `msgid "Bad"
msgstr "He said "hi" there"
`;
		assert.deepStrictEqual(loader.parse(contents), {});
	});

	// Characterization test: gettext-parser 5.x collects obsolete (#~) entries
	// into a separate top-level "obsolete" table (4.x instead leaked them into
	// the following entry's translator comment). The loader only reads
	// translations, so obsolete entries never surface — pinned across the change.
	it('ignores obsolete entries (#~)', () => {
		const loader = new TranslatePoHttpLoader(null as any);
		const contents = `#~ msgid "Old"
#~ msgstr "Alt"

msgid "Current"
msgstr "Aktuell"
`;
		assert.deepStrictEqual(loader.parse(contents), {
			'Current': 'Aktuell'
		});
	});

});
