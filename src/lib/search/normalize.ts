// Keep in sync with scripts/build-search-index.mjs. Offsets refer to the unmodified text.
const TOKEN_REGEX = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu;

export interface NormalizedToken {
	raw: string;
	norm: string;
	start: number;
	end: number;
}

export const normalizePlainText = (input: string, preserveEnie = true): string => {
	const lower = input.normalize('NFC').toLowerCase();
	if (!preserveEnie) {
		return lower.normalize('NFD').replace(/\p{M}+/gu, '');
	}
	const marker = '\u0000';
	return lower
		.replaceAll('ñ', marker)
		.normalize('NFD')
		.replace(/\p{M}+/gu, '')
		.replaceAll(marker, 'ñ');
};

// Index token boundaries, with the two query wildcards allowed anywhere in a token.
const QUERY_TOKEN_REGEX = /[\p{L}\p{N}*?][\p{L}\p{M}\p{N}*?]*/gu;

export const normalizeSearchValue = (value: string): string =>
	value.normalize('NFC').match(QUERY_TOKEN_REGEX)?.join(' ') ?? '';

export const normalizePattern = (input: string, preserveEnie = true): string => {
	const marker = '\u0001';
	const withWildcards = input.replaceAll('*', marker).replaceAll('?', `${marker}?${marker}`);
	const normalized = normalizePlainText(withWildcards, preserveEnie)
		.replaceAll(`${marker}?${marker}`, '?')
		.replaceAll(marker, '*');

	let result = '';
	for (const char of normalized) {
		if (char === '*' || char === '?') {
			result += char;
			continue;
		}
		if (/^[\p{L}\p{N}]$/u.test(char)) {
			result += char;
		}
	}
	return result;
};

export const tokenizeNormalized = (normalizedText: string): string[] => normalizedText.match(TOKEN_REGEX) ?? [];

export const tokenizeWithOffsets = (rawText: string, preserveEnie = true): NormalizedToken[] => {
	const output: NormalizedToken[] = [];
	for (const match of rawText.matchAll(TOKEN_REGEX)) {
		const raw = match[0];
		const start = match.index ?? 0;
		const end = start + raw.length;
		output.push({
			raw,
			norm: normalizePlainText(raw, preserveEnie),
			start,
			end
		});
	}
	return output;
};

export const snippetBounds = (rawText: string, start: number, end: number, radius: number) => {
	const context = Math.max(0, Math.floor(radius));
	let left = Math.max(0, start - context);
	let right = Math.min(rawText.length, end + context);
	// A supplementary code point immediately before a cut straddles that boundary.
	if ((rawText.codePointAt(left - 1) ?? 0) > 0xffff) left++;
	if ((rawText.codePointAt(right - 1) ?? 0) > 0xffff) right--;
	return { left, right };
};

export const buildSnippet = (
	rawText: string,
	start: number,
	end: number,
	radius = 110
): string => {
	const { left, right } = snippetBounds(rawText, start, end, radius);
	const prefix = left > 0 ? '... ' : '';
	const suffix = right < rawText.length ? ' ...' : '';
	return `${prefix}${rawText.slice(left, right).replace(/\s+/g, ' ').trim()}${suffix}`;
};

// Glob matching with a single restart point. A question mark consumes one
// Unicode code point, including supplementary letters. Repeated stars are equivalent.
export const compilePattern = (pattern: string): ((word: string) => boolean) => {
	if (!/[*?]/.test(pattern)) return word => word === pattern;
	const glob = pattern.replace(/\*+/g, '*');
	if (glob.endsWith('*') && !/[*?]/.test(glob.slice(0, -1))) return word => word.startsWith(glob.slice(0, -1));
	const advance = (word: string, index: number) => index + (word.codePointAt(index)! > 0xffff ? 2 : 1);
	return word => {
		let i = 0, j = 0, star = -1, restart = 0;
		while (i < word.length) {
			if (glob[j] === '*') {
				star = j++;
				restart = i;
			} else if (glob[j] === '?' || glob.codePointAt(j) === word.codePointAt(i)) {
				i = advance(word, i);
				j = advance(glob, j);
			} else if (star >= 0) {
				i = restart = advance(word, restart);
				j = star + 1;
			} else return false;
		}
		return j === glob.length || (j === glob.length - 1 && glob[j] === '*');
	};
};
