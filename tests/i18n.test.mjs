import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadSourceModule, projectRoot } from './source-module.mjs';
import { resolve } from 'node:path';
import test from 'node:test';
import { load as parseHtml } from 'cheerio';
import ts from 'typescript';

const { SUPPORTED_LOCALES, literalTranslations, translateText } = loadSourceModule(
	resolve(projectRoot, 'src/lib/i18n.ts')
);
const { createTextTranslator } = loadSourceModule(resolve(projectRoot, 'src/lib/i18n-runtime.ts'));
const { localizeHtml, localizeHtmlShell, createLocalizedHtmlTransformer } = loadSourceModule(
	resolve(projectRoot, 'src/lib/server/i18n-html.ts')
);

const translate = (locale, source) => literalTranslations[locale]?.[source] ?? source;

test('text translation matches complete nodes and preserves surrounding whitespace', () => {
	const t = createTextTranslator({ 'Todas las condiciones': 'All conditions', a: 'to' });
	assert.equal(t(' \n Todas\tlas   condiciones \n'), ' \n All conditions \n');
	assert.equal(t('Todas las condiciones adicionales'), 'Todas las condiciones adicionales');
	assert.equal(t('La francesa Laura'), 'La francesa Laura');
	assert.equal(t('a'), 'a');
	assert.equal(t(' \n\t '), ' \n\t ');
});

test('single-letter attribution connectors stay outside automatic translation', () => {
	const connectors = {
		en: 'to', fr: 'à', pt: 'a', it: 'a', de: 'an', zh: '归于',
		ja: '帰属先：', ko: '귀속 대상:', ru: '', ar: 'إلى'
	};
	for (const [locale, expected] of Object.entries(connectors)) {
		assert.equal(Object.hasOwn(literalTranslations[locale], 'a'), false);
		assert.equal(translateText(locale, 'a'), expected);
		assert.equal(createTextTranslator(literalTranslations[locale])('a'), 'a');
	}
});

test('text translation never translates its output again or infers another language', () => {
	const t = createTextTranslator({ privacidad: 'privacidade', Todas: 'Todos', Todos: 'All' });
	assert.equal(t('privacidad'), 'privacidade');
	assert.equal(t('privacidade'), 'privacidade');
	assert.equal(t('Todas'), 'Todos');
	assert.equal(t(t('Todas')), 'Todos');
	assert.equal(createTextTranslator({})('Email'), 'Email');
	const japanese = createTextTranslator(literalTranslations.ja);
	assert.equal(japanese('Texto'), literalTranslations.ja.Texto);
	assert.equal(japanese(literalTranslations.ja.Texto), literalTranslations.ja.Texto);
});

test('every catalogue title and author in the checked-in graph stays intact in every locale', () => {
	const graph = JSON.parse(readFileSync(resolve(projectRoot, 'static/data/red-obras.json'), 'utf8'));
	const values = [...new Set(graph.nodes.flatMap((node) => [
		node.title, ...node.traditionalAuthors, ...node.stylometryAuthors
	]))];
	const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
	const html = '<section data-i18n-skip>' + values.map((value) => `<p>${escape(value)}</p>`).join('') + '</section>';
	assert.ok(values.length > 2900);
	for (const locale of SUPPORTED_LOCALES) {
		assert.equal(localizeHtml(html, locale), html, locale);
	}
});

test('already localized SEO and language alternate URLs are not rewritten', () => {
	const html = '<!doctype html><html lang="es"><head><title>Segura | ETSO</title>' +
		'<meta name="description" content="Obras" data-i18n-skip>' +
		'<link rel="alternate" hreflang="fr" href="/fr/obras/la-francesa-laura">' +
		'<link rel="canonical" href="/en/obras/la-francesa-laura"></head><body></body></html>';
	assert.equal(localizeHtml(html, 'en'), html);
});

for (const locale of SUPPORTED_LOCALES) {
	test(`${locale}: original work titles and author names survive HTML localization`, () => {
		const titles = ['La francesa Laura', 'Licenciado y el bachiller', 'Obras son amores'];
		const html = '<main class="layout" aria-label="Obras">' +
			titles.map((title) => `<h1>${title}</h1>`).join('') +
			'<p>Vicente Cipriano Segura</p><a href="/obras/la-francesa-laura">Texto</a></main>';
		const $ = parseHtml(localizeHtml(html, locale));
		assert.deepEqual($('h1').map((_, element) => $(element).text()).get(), titles);
		assert.equal($('p').text(), 'Vicente Cipriano Segura');
		assert.equal($('main').length, 1);
		assert.equal($('main').attr('class'), 'layout');
		assert.equal($('main').attr('aria-label'), translate(locale, 'Obras'));
		assert.equal($('a').text(), translate(locale, 'Texto'));
		assert.equal($('a').attr('href'), `${locale === 'es' ? '' : `/${locale}`}/obras/la-francesa-laura`);
	});

	test(`${locale}: protected catalogue data stays unchanged, including nested blocks`, () => {
		const html = '<section data-i18n-skip><section>Obras</section>' +
			'<h1>Obras son amores</h1><p>Segura</p><p>Edición</p>' +
			'<a href="/obras/la-francesa-laura">Texto</a></section>' +
			'<div translate="no"><div>Licencia</div><span>Texto</span></div>' +
			'<p id="ui-label">Texto</p>';
		const $ = parseHtml(localizeHtml(html, locale));
		assert.equal($('section section').text(), 'Obras');
		assert.equal($('h1').text(), 'Obras son amores');
		assert.deepEqual($('section p').map((_, element) => $(element).text()).get(), ['Segura', 'Edición']);
		assert.equal($('[translate="no"] div').text(), 'Licencia');
		assert.equal($('[translate="no"] span').text(), 'Texto');
		assert.equal($('section a').text(), 'Texto');
		assert.equal($('section a').attr('href'), `${locale === 'es' ? '' : `/${locale}`}/obras/la-francesa-laura`);
		assert.equal($('#ui-label').text(), translate(locale, 'Texto'));
	});

	test(`${locale}: scripts, styles, code, form values and hydration markers survive`, () => {
		const html = '<!--[--><script>const value = "Obras y Texto";</script>' +
			'<style>.Obras{--Texto:1}</style><pre><code>Obras y Texto</code></pre>' +
			'<textarea>Licencia y Texto</textarea><input value="Licencia y Texto">' +
			'<span data-result="Licencia" class="Obras">Texto</span><!--]-->';
		const output = localizeHtml(html, locale);
		const $ = parseHtml(output);
		assert.equal($('script').text(), 'const value = "Obras y Texto";');
		assert.equal($('style').text(), '.Obras{--Texto:1}');
		assert.equal($('code').text(), 'Obras y Texto');
		assert.equal($('textarea').text(), 'Licencia y Texto');
		assert.equal($('input').attr('value'), 'Licencia y Texto');
		assert.equal($('span').attr('data-result'), 'Licencia');
		assert.equal($('span').attr('class'), 'Obras');
		assert.equal($('span').text(), translate(locale, 'Texto'));
		assert.ok(output.includes('<!--[-->'));
		assert.ok(output.includes('<!--]-->'));
	});

	test(`${locale}: text and translated UI remain stable across repeated localization`, () => {
		const html = '<p>privacidad</p><p>Todas las condiciones</p><p>Texto</p>' +
			'<h1>Licenciado y el bachiller</h1><p>Vicente Cipriano Segura</p>';
		const once = localizeHtml(html, locale);
		const twice = localizeHtml(once, locale);
		const $ = parseHtml(once);
		assert.equal($('p').eq(0).text(), translate(locale, 'privacidad'));
		assert.equal($('p').eq(1).text(), translate(locale, 'Todas las condiciones'));
		assert.equal($('p').eq(2).text(), translate(locale, 'Texto'));
		assert.equal(twice, once);
	});
}

test('only translatable attributes change; URLs, resources and explicit locale links survive', () => {
	const html = '<a id="work" href="/obras/la-francesa-laura?next=Texto#datos" title="Texto" aria-label="Obras">Texto</a>' +
		'<form action="/buscar?q=Licencia"><input placeholder="Texto"></form>' +
		'<img src="/images/Licencia.png" srcset="/images/Licencia.png 1x, /images/Obras.png 2x" alt="Texto">' +
		'<meta name="description" content="Texto"><meta property="og:url" content="https://etso.es/obras/la-francesa-laura">' +
		'<a id="external" href="https://example.com/Obras">Obras</a>' +
		'<a id="protocol-relative" href="//example.com/Obras">Obras</a>' +
		'<a id="asset" href="/downloads/Obras.pdf">Texto</a>' +
		'<a id="api" href="/api/v1/obras">Texto</a>' +
		'<a id="email" href="mailto:autor@example.com">Texto</a>' +
		'<a id="fragment" href="#Texto">Texto</a>' +
		'<a id="locale" data-i18n-preserve-locale href="/fr/obras/la-francesa-laura">Texto</a>';
	const $ = parseHtml(localizeHtml(html, 'en'));
	assert.equal($('#work').attr('href'), '/en/obras/la-francesa-laura?next=Texto#datos');
	assert.equal($('#work').attr('title'), 'Text');
	assert.equal($('#work').attr('aria-label'), 'Works');
	assert.equal($('form').attr('action'), '/en/buscar?q=Licencia');
	assert.equal($('input').attr('placeholder'), 'Text');
	assert.equal($('img').attr('alt'), 'Text');
	assert.equal($('img').attr('src'), '/images/Licencia.png');
	assert.equal($('img').attr('srcset'), '/images/Licencia.png 1x, /images/Obras.png 2x');
	assert.equal($('meta[name="description"]').attr('content'), 'Text');
	assert.equal($('meta[property="og:url"]').attr('content'), 'https://etso.es/obras/la-francesa-laura');
	assert.equal($('#external').attr('href'), 'https://example.com/Obras');
	assert.equal($('#protocol-relative').attr('href'), '//example.com/Obras');
	assert.equal($('#asset').attr('href'), '/downloads/Obras.pdf');
	assert.equal($('#api').attr('href'), '/api/v1/obras');
	assert.equal($('#email').attr('href'), 'mailto:autor@example.com');
	assert.equal($('#fragment').attr('href'), '#Texto');
	assert.equal($('#locale').attr('href'), '/fr/obras/la-francesa-laura');
});

test('HTML entities are decoded for matching and safely encoded after translation', () => {
	const html = '<p>Todas&#32;las&#32;condiciones</p><h1>Obras &amp; amores</h1>' +
		'<input placeholder="Texto" value="&quot;Obras&quot; &amp; Licencia">';
	const $ = parseHtml(localizeHtml(html, 'en'));
	assert.equal($('p').text(), literalTranslations.en['Todas las condiciones']);
	assert.equal($('h1').text(), 'Obras & amores');
	assert.equal($('input').attr('value'), '"Obras" & Licencia');
});

test('protected blocks can contain scripts without losing their protection', () => {
	const html = '<div data-i18n-skip><script>const label = "Obras";</script>' +
		'<div>Texto</div><p>Licencia</p></div><p id="ui-label">Texto</p>';
	const $ = parseHtml(localizeHtml(html, 'en'));
	assert.equal($('[data-i18n-skip] script').text(), 'const label = "Obras";');
	assert.equal($('[data-i18n-skip] div').text(), 'Texto');
	assert.equal($('[data-i18n-skip] p').text(), 'Licencia');
	assert.equal($('#ui-label').text(), 'Text');
});

test('streamed HTML is localized only after all chunks arrive, with language and direction', () => {
	const html = '<!doctype html><html lang="es"><head><script>const a = "Texto";</script></head>' +
		'<body><!--[--><h1>La francesa Laura</h1><p>Texto</p><!--]--></body></html>';
	for (const locale of SUPPORTED_LOCALES) {
		const expected = localizeHtmlShell(localizeHtml(html, locale), locale);
		for (const split of [1, 23, 57, html.length - 2]) {
			const transform = createLocalizedHtmlTransformer(locale);
			assert.equal(transform(html.slice(0, split), false), '');
			assert.equal(transform(html.slice(split, split + 1), false), '');
			const output = transform(html.slice(split + 1), true);
			assert.equal(output, expected);
			const $ = parseHtml(output);
			assert.equal($('html').attr('lang'), locale);
			assert.equal($('html').attr('dir'), locale === 'ar' ? 'rtl' : 'ltr');
			assert.equal($('h1').text(), 'La francesa Laura');
			assert.equal($('p').text(), translate(locale, 'Texto'));
		}
	}
});

test('interpreted TEXORO queries translate filters and variable proximity distances in every locale', () => {
	const source = readFileSync(resolve(projectRoot, 'src/routes/texoro/+page.svelte'), 'utf8');
	const { normalizeSearchValue } = loadSourceModule(resolve(projectRoot, 'src/lib/search/normalize.ts'));
	const fragment = source.slice(source.indexOf('\tconst uniqueSearchValues'), source.indexOf('\tconst buildTechnicalFormula'));
	const { outputText } = ts.transpileModule(fragment, {
		compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }
	});
	const createClauses = new Function('t', 'normalizeSearchValue', 'data', outputText + '\nreturn { buildTextualClause, buildFiltersClause };');
	for (const locale of SUPPORTED_LOCALES) {
		const t = (value) => translateText(locale, value);
		const { buildTextualClause, buildFiltersClause } = createClauses(t, normalizeSearchValue, { locale });
		for (const order of ['after', 'before', 'any']) {
			for (const distance of [0, 1, 25]) {
				const parts = buildTextualClause({
					main: 'amor', additionalMode: 'any', additionalTerms: ['honra'],
					proximityTerms: [{ value: 'vida', distance, order }]
				});
				const clause = parts.map((part) => part.value).join('');
				assert.deepEqual(parts.filter((part) => part.kind === 'term').map((part) => part.value),
					['“amor”', '“honra”', '“vida”', '“amor”'], locale);
				assert.doesNotMatch(clause, /\{(?:distance|base)\}/);
				if (distance === 25) assert.ok(clause.includes('25'), locale);
				if (locale !== 'es') {
					assert.doesNotMatch(clause, /Buscar textos que incluyan| y en los que | aparezca |palabras? intermedias?/);
				}
				if (locale === 'es' || locale === 'it') {
					const relation = locale === 'es'
						? { after: 'después de', before: 'antes de', any: 'cerca de' }
						: { after: 'dopo', before: 'prima di', any: 'vicino a' };
					const gap = locale === 'es'
						? { 0: 'sin palabras intermedias', 1: 'con un máximo de 1 palabra intermedia', 25: 'con un máximo de 25 palabras intermedias' }
						: { 0: 'senza parole interposte', 1: 'con al massimo una parola interposta', 25: 'con al massimo 25 parole interposte' };
					assert.ok(clause.includes(`${relation[order]} “amor”`) && clause.endsWith(gap[distance]), clause);
				}
			}
		}
		const filters = buildFiltersClause({ titles: ['¡Ay, verdades, que en amor…!'], generalGenres: [t('Prosa')], genres: [t('Novela')], states: [t('Bueno')], traditionalAuthors: ['Miguel de Cervantes Saavedra'], traditionalMatch: 'or', stylometryAuthors: [], stylometryMatch: 'or' });
		const filterText = filters.map((part) => part.value).join('');
		assert.ok(filterText.includes('¡Ay, verdades, que en amor…!'));
		assert.ok(filterText.includes('Miguel de Cervantes Saavedra'));
		assert.ok(filterText.includes(t('Limitar a obras ')), locale);
		assert.ok(filterText.includes(t('con atribución tradicional a ')), locale);
		if (locale !== 'es') assert.ok(Object.hasOwn(literalTranslations[locale], 'Limitar a obras '), locale);
	}
});

const preference = loadSourceModule(resolve(projectRoot, 'src/lib/utils/language-preference.ts'));
test('a language offer uses only the primary language and respects localized links', () => {
	assert.equal(preference.takeLanguageSuggestion('es'), null);
	for (const locale of SUPPORTED_LOCALES) {
		const tag = locale.toUpperCase() + '_XX';
		assert.equal(preference.suggestedLanguage('es', tag), locale === 'es' ? null : locale);
		for (const explicit of SUPPORTED_LOCALES.filter((l) => l !== 'es')) {
			assert.equal(preference.suggestedLanguage(explicit, tag), null);
		}
	}
	for (const language of ['es-ES', 'es-IT', 'ca-ES', 'eu', 'gl', 'nl', '']) {
		assert.equal(preference.suggestedLanguage('es', language), null);
	}
	assert.equal(preference.suggestedLanguage('es', 'it-CH'), 'it');
	assert.equal(preference.suggestedLanguage('es', 'zh-Hant-TW'), 'zh');
});

test('one-off visits do not become preferences and language offers never repeat', () => {
	const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
	const oldNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
	const values = new Map();
	const previous = 'etso:preferred-locale';
	const navigator = { language: 'es-ES', languages: ['es-ES', 'it-IT'] };
	const localStorage = {
		getItem: (key) => values.get(key) ?? null,
		setItem: (key, value) => values.set(key, value)
	};
	Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage } });
	Object.defineProperty(globalThis, 'navigator', { configurable: true, value: navigator });
	try {
		values.set(previous, 'it');
		assert.equal(preference.takeLanguageSuggestion('es'), null);
		navigator.language = 'it-IT';
		assert.equal(preference.takeLanguageSuggestion('es'), null);
		values.clear();
		navigator.language = 'ca-ES';
		navigator.languages = ['ca-ES', 'it-IT'];
		assert.equal(preference.takeLanguageSuggestion('es'), null);
		navigator.language = 'it-IT';
		assert.equal(preference.takeLanguageSuggestion('fr'), null);
		assert.equal(preference.takeLanguageSuggestion('es'), 'it');
		assert.equal(preference.takeLanguageSuggestion('es'), null);
		assert.equal(values.has(previous), false);
		values.clear();
		preference.markLanguageChoice();
		assert.equal(preference.takeLanguageSuggestion('es'), null);
		assert.equal(values.has(previous), false);
		values.clear();
		localStorage.setItem = () => { throw new Error('write denied'); };
		assert.equal(preference.takeLanguageSuggestion('es'), null);
		localStorage.getItem = () => { throw new Error('read denied'); };
		assert.doesNotThrow(() => preference.markLanguageChoice());
		assert.equal(preference.takeLanguageSuggestion('es'), null);
	} finally {
		for (const [name, descriptor] of [['window', oldWindow], ['navigator', oldNavigator]]) {
			if (descriptor) Object.defineProperty(globalThis, name, descriptor);
			else delete globalThis[name];
		}
	}
});

const titleExample = 'Ejemplos: «cada paso peligro» o «verdades amor»';
const searchExamples = [
	'Ejemplos: amor | amor constante | am*',
	'Ej: honra | honra constante | desdich?',
	'Ej: La dama boba, Don Gil de las calzas verdes...',
	'Ej: La dama boba, comedia, Lope...',
	'Ej: La monja alférez, El castigo sin venganza...',
	'Ej: Lope de Vega, Moreto, Ruiz de Alarcón...',
	'Ej: Lope, congreso, edición, Alarcón...',
	titleExample
];
const alternatives = {
	en: /or/, fr: /ou/, pt: /ou/, it: /o/, de: /oder/,
	zh: /或/, ja: /または|あるいは|もしくは|又は/, ko: /또는|혹은|이나/, ru: /или/, ar: /أو/
};

for (const locale of SUPPORTED_LOCALES.filter((language) => language !== 'es')) {
	test(`${locale}: translated search hints keep the literal Spanish search terms`, () => {
		const html = searchExamples.map((source) => `<input placeholder="${source}">`).join('');
		const $ = parseHtml(localizeHtml(html, locale));
		searchExamples.forEach((source, index) => {
			const hint = translateText(locale, source);
			assert.equal($('input').eq(index).attr('placeholder'), hint);
			assert.notEqual(hint, source);
			if (source === titleExample) {
				const match = hint.match(/cada paso peligro(.+?)verdades amor/u);
				assert.ok(match, hint);
				assert.match(match[1], alternatives[locale]);
			} else {
				assert.ok(hint.includes(source.slice(source.indexOf(': ') + 2)), hint);
			}
		});
	});

	test(`${locale}: occurrence labels translate while highlighted text and queries remain intact`, () => {
		const html = '<article><h3>Ocurrencias</h3>' +
			'<p data-i18n-skip>Texto <mark>Ocurrencias</mark> de amor constante</p>' +
			'<button><span data-i18n-skip>Ocurrencias</span></button></article>';
		const $ = parseHtml(localizeHtml(html, locale));
		assert.notEqual($('h3').text(), 'Ocurrencias');
		assert.equal($('h3').text(), translateText(locale, 'Ocurrencias'));
		assert.equal($('p').text(), 'Texto Ocurrencias de amor constante');
		assert.equal($('button').text(), 'Ocurrencias');
	});
}

test('all interface dictionaries have the same keys and preserve interpolation variables', () => {
	const expected = Object.keys(literalTranslations.en).sort();
	const variables = (text) => (text.match(/\{\w+\}/g) ?? []).sort();
	for (const [locale, dictionary] of Object.entries(literalTranslations)) {
		assert.deepEqual(Object.keys(dictionary).sort(), expected, locale);
		for (const [key, value] of Object.entries(dictionary)) {
			assert.deepEqual(variables(value), variables(key), locale + ': ' + key);
		}
	}
});

test('occurrence counts reflect language-specific plurals and ranges', () => {
	const { resultTextByLocale } = loadSourceModule(resolve(projectRoot, 'src/lib/search/result-text.ts'));
	const count = (locale, n) => resultTextByLocale[locale].occurrences(
		new Intl.NumberFormat(locale).format(n), new Intl.PluralRules(locale).select(n)
	);
	assert.deepEqual(Object.keys(resultTextByLocale).sort(), [...SUPPORTED_LOCALES].sort());
	assert.equal(count('es', 1), '1 ocurrencia');
	assert.equal(count('it', 0), '0 occorrenze');
	assert.equal(count('it', 1), '1 occorrenza');
	assert.equal(count('it', 3), '3 occorrenze');
	assert.equal(count('ru', 21), '21 вхождение');
	assert.equal(count('ru', 22), '22 вхождения');
	assert.equal(count('ru', 25), '25 вхождений');
	assert.equal(count('ar', 2), 'موضعان');
	assert.equal(resultTextByLocale.it.occurrencePosition('12–15', '300', true), 'parole 12–15 di 300');
});

test('home and report counters are translated before formatting in every language', () => {
	const home = readFileSync(resolve(projectRoot, 'src/routes/+page.svelte'), 'utf8');
	const report = readFileSync(resolve(projectRoot, 'src/routes/informes/[id]/+page.svelte'), 'utf8');
	const templates = [...home.matchAll(/description: '([^']+\{[^']+)'/g)].map(match => match[1]);
	assert.equal(templates.length, 5);
	templates.push(report.match(/t\('(Se ofrecen a continuación las 20[^']+)'/)[1]);
	const stats = JSON.parse(readFileSync(resolve(projectRoot, 'src/lib/corpus-stats.json'), 'utf8'));
	for (const locale of SUPPORTED_LOCALES) {
		for (const template of templates) {
			const text = translateText(locale, template);
			if (locale !== 'es') assert.notEqual(text, template, locale);
			const fields = value => Array.from(value.matchAll(/\{(\w+)\}/g), match => match[1]).sort();
			assert.deepEqual(fields(text), fields(template), locale);
			for (const key of fields(text)) assert.ok(stats[key] > 0, key);
		}
	}
});

test('historical genres, document types and search controls use their own labels', () => {
	const { translateGenre } = loadSourceModule(resolve(projectRoot, 'src/lib/i18n-genres.ts'));
	assert.equal(translateText('it', 'Consulta'), 'Ricerca');
	assert.equal(translateGenre('it', 'Consulta'), 'Parere consultivo');
	assert.equal(translateGenre('it', 'Soneto'), 'Sonetto');
	for (const locale of SUPPORTED_LOCALES) {
		assert.equal(translateGenre(locale, 'Comedia'), 'Comedia');
		assert.equal(translateGenre(locale, 'Entremés'), 'Entremés');
	}
});
