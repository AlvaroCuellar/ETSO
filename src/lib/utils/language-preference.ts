import { DEFAULT_LOCALE, isSupportedLocale, type Locale } from '$lib/i18n';

const LEGACY_LOCALE_KEY = 'etso:preferred-locale';
export const SUGGESTION_SEEN_KEY = 'etso:language-suggestion-seen';

export const suggestedLanguage = (locale: Locale, primaryLanguage: string): Locale | null => {
	// A localized URL is an explicit choice. Never guess from a country or a secondary language.
	if (locale !== DEFAULT_LOCALE) return null;
	const language = primaryLanguage.trim().toLowerCase().split(/[-_]/)[0];
	return language !== DEFAULT_LOCALE && isSupportedLocale(language) ? language : null;
};

// A visit in another language is not a request to change future visits.
export const markLanguageChoice = (): void => {
	if (typeof window === 'undefined') return;
	try {
		window.localStorage.setItem(SUGGESTION_SEEN_KEY, '1');
	} catch {
		// The selector still works when storage is disabled.
	}
};

export const takeLanguageSuggestion = (locale: Locale): Locale | null => {
	if (typeof window === 'undefined') return null;
	const language = suggestedLanguage(locale, navigator.language || navigator.languages?.[0] || '');
	if (!language) return null;
	try {
		const storage = window.localStorage;
		// Old choices include one-off visits and dismissals. Never use them to select a language.
		const previous = storage.getItem(LEGACY_LOCALE_KEY);
		if ((previous && isSupportedLocale(previous)) || storage.getItem(SUGGESTION_SEEN_KEY)) return null;
		storage.setItem(SUGGESTION_SEEN_KEY, '1');
		return language;
	} catch {
		// Do not nag on every visit if the browser cannot remember an impression.
		return null;
	}
};
