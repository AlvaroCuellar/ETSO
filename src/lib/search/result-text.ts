// Keep numeric ranges left-to-right within Arabic labels.
const isolateRange = (range: string) => String.fromCodePoint(0x2066) + range + String.fromCodePoint(0x2069);
export const resultTextByLocale = {
	es: {
		singleResult: (n: string) => `${n} resultado`,
		occurrences: (n: string, form: string) => `${n} ${form === 'one' ? 'ocurrencia' : 'ocurrencias'}`,
		count: (range: string, total: string) => `Mostrando ${range} de ${total} resultados`,
		page: (page: string, total: string) => `Página ${page} de ${total}`,
		occurrencePosition: (range: string, total: string, multiple: boolean) => `${multiple ? 'palabras' : 'palabra'} ${range} de ${total}`
	},
	en: {
		singleResult: (n: string) => `${n} result`,
		occurrences: (n: string, form: string) => `${n} ${form === 'one' ? 'occurrence' : 'occurrences'}`,
		count: (range: string, total: string) => `Showing ${range} of ${total} results`,
		page: (page: string, total: string) => `Page ${page} of ${total}`,
		occurrencePosition: (range: string, total: string, multiple: boolean) => `${multiple ? 'words' : 'word'} ${range} of ${total}`
	},
	fr: {
		singleResult: (n: string) => `${n} résultat`,
		occurrences: (n: string, form: string) => `${n} ${form === 'one' ? 'occurrence' : 'occurrences'}`,
		count: (range: string, total: string) => `Affichage de ${range} sur ${total} résultats`,
		page: (page: string, total: string) => `Page ${page} sur ${total}`,
		occurrencePosition: (range: string, total: string, multiple: boolean) => `${multiple ? 'mots' : 'mot'} ${range} sur ${total}`
	},
	pt: {
		singleResult: (n: string) => `${n} resultado`,
		occurrences: (n: string, form: string) => `${n} ${form === 'one' ? 'ocorrência' : 'ocorrências'}`,
		count: (range: string, total: string) => `Mostrando ${range} de ${total} resultados`,
		page: (page: string, total: string) => `Página ${page} de ${total}`,
		occurrencePosition: (range: string, total: string, multiple: boolean) => `${multiple ? 'palavras' : 'palavra'} ${range} de ${total}`
	},
	it: {
		singleResult: (n: string) => `${n} risultato`,
		occurrences: (n: string, form: string) => `${n} ${form === 'one' ? 'occorrenza' : 'occorrenze'}`,
		count: (range: string, total: string) => `Risultati ${range} su ${total}`,
		page: (page: string, total: string) => `Pagina ${page} di ${total}`,
		occurrencePosition: (range: string, total: string, multiple: boolean) => `${multiple ? 'parole' : 'parola'} ${range} di ${total}`
	},
	de: {
		singleResult: (n: string) => `${n} Ergebnis`,
		occurrences: (n: string) => `${n} Treffer`,
		count: (range: string, total: string) => `${range} von ${total} Ergebnissen angezeigt`,
		page: (page: string, total: string) => `Seite ${page} von ${total}`,
		occurrencePosition: (range: string, total: string, multiple: boolean) => `${multiple ? 'Wörter' : 'Wort'} ${range} von ${total}`
	},
	zh: {
		singleResult: (n: string) => `${n} 个结果`,
		occurrences: (n: string) => `出现 ${n} 次`,
		count: (range: string, total: string) => `显示 ${total} 个结果中的 ${range}`,
		page: (page: string, total: string) => `第 ${page} / ${total} 页`,
		occurrencePosition: (range: string, total: string) => `第 ${range} / ${total} 个词`
	},
	ja: {
		singleResult: (n: string) => `${n}件`,
		occurrences: (n: string) => `${n}件`,
		count: (range: string, total: string) => `${total} 件中 ${range} 件を表示`,
		page: (page: string, total: string) => `${page} / ${total}ページ`,
		occurrencePosition: (range: string, total: string) => `${total} 語中 ${range} 語目`
	},
	ko: {
		singleResult: (n: string) => `검색 결과 ${n}개`,
		occurrences: (n: string) => `${n}회`,
		count: (range: string, total: string) => `전체 ${total}개 결과 중 ${range} 표시`,
		page: (page: string, total: string) => `${page} / ${total}페이지`,
		occurrencePosition: (range: string, total: string) => `전체 ${total}개 단어 중 ${range}번째`
	},
	ru: {
		singleResult: (n: string) => `${n} результат`,
		occurrences: (n: string, form: string) => `${n} ${form === 'one' ? 'вхождение' : form === 'few' ? 'вхождения' : 'вхождений'}`,
		count: (range: string, total: string) => `Результаты ${range} из ${total}`,
		page: (page: string, total: string) => `Страница ${page} из ${total}`,
		occurrencePosition: (range: string, total: string, multiple: boolean) => `${multiple ? 'слова' : 'слово'} ${range} из ${total}`
	},
	ar: {
		singleResult: () => `نتيجة واحدة`,
		occurrences: (n: string, form: string) => {
			if (form === 'one') return 'موضع واحد';
			if (form === 'two') return 'موضعان';
			if (form === 'few') return `${n} مواضع`;
			if (form === 'many') return `${n} موضعًا`;
			return `${n} موضع`;
		},
		count: (range: string, total: string) => `النتائج ${isolateRange(range)} من أصل ${total}`,
		page: (page: string, total: string) => `الصفحة ${page} من ${total}`,
		occurrencePosition: (range: string, total: string, multiple: boolean) => `${multiple ? 'الكلمات' : 'الكلمة'} ${isolateRange(range)} من أصل ${total}`
	}
} as const;
