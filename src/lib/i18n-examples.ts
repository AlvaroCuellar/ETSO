import type { Locale } from '$lib/i18n';

const prefixes: Record<Exclude<Locale, 'es'>, string> = {
	en: 'Examples: ',
	fr: 'Exemples : ',
	pt: 'Exemplos: ',
	it: 'Esempi: ',
	de: 'Beispiele: ',
	zh: '示例：',
	ja: '例：',
	ko: '예: ',
	ru: 'Примеры: ',
	ar: 'أمثلة: '
};

// Only the label is localized. Each query must work as written in the Spanish corpus.
const examples = [
	'Ejemplos: amor | amor constante | am*',
	'Ej: honra | honra constante | desdich?',
	'Ej: La dama boba, Don Gil de las calzas verdes...',
	'Ej: La dama boba, comedia, Lope...',
	'Ej: La monja alférez, El castigo sin venganza...',
	'Ej: Lope de Vega, Moreto, Ruiz de Alarcón...',
	'Ej: Lope, congreso, edición, Alarcón...',
];

const titleExample = 'Ejemplos: «cada paso peligro» o «verdades amor»';
const or = {
	en: 'or', fr: 'ou', pt: 'ou', it: 'o', de: 'oder', zh: '或',
	ja: 'または', ko: '또는', ru: 'или', ar: 'أو'
};

export function exampleTranslations(locale: Exclude<Locale, 'es'>): Record<string, string> {
	const literal = (text: string) => locale === 'ar' ? `\u2066${text}\u2069` : text;
	const entries = examples.map((source) => [
		source, prefixes[locale] + literal(source.slice(source.indexOf(': ') + 2))
	]);
	return {
		...Object.fromEntries(entries),
		[titleExample]: prefixes[locale] + literal('«cada paso peligro»') + ` ${or[locale]} ` + literal('«verdades amor»')
	};
}
