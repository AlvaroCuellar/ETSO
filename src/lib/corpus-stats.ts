import stats from './corpus-stats.json';
import type { Locale } from './i18n';

const formatters = new Map<Locale, Intl.NumberFormat>();

// Translate the complete sentence before interpolating the release counts.
export function corpusText(template: string, locale: Locale): string {
	let formatter = formatters.get(locale);
	if (!formatter) {
		formatter = new Intl.NumberFormat(locale, { useGrouping: 'always', numberingSystem: 'latn' });
		formatters.set(locale, formatter);
	}
	const numbers = formatter;
	return template.replace(/\{(\w+)\}/g, (original, name: string) =>
		Object.hasOwn(stats, name) ? numbers.format(stats[name as keyof typeof stats]) : original
	);
}
