import type { Locale } from '$lib/i18n';

interface ReportExportLabels {
	work: string;
	publicId: string;
	result: string;
	notFound: string;
	workUnavailable: string;
	exportFailed: string;
}

// Keep workbook-only labels out of the site's automatic text replacement.
export const reportExportLabels: Record<Locale, ReportExportLabels> = {
	es: {
		work: 'Obra analizada', publicId: 'Identificador público', result: 'Resultado estilométrico',
		notFound: 'Informe no encontrado', workUnavailable: 'Obra del informe no disponible',
		exportFailed: 'No se pudo exportar el informe'
	},
	en: {
		work: 'Work analysed', publicId: 'Public identifier', result: 'Stylometric result',
		notFound: 'Report not found', workUnavailable: 'The work analysed in this report is unavailable',
		exportFailed: 'The report could not be exported'
	},
	fr: {
		work: 'Œuvre analysée', publicId: 'Identifiant public', result: 'Résultat de l’analyse stylométrique',
		notFound: 'Rapport introuvable', workUnavailable: 'L’œuvre analysée dans ce rapport est indisponible',
		exportFailed: 'Impossible d’exporter le rapport'
	},
	pt: {
		work: 'Obra analisada', publicId: 'Identificador público', result: 'Resultado estilométrico',
		notFound: 'Relatório não encontrado', workUnavailable: 'A obra analisada neste relatório não está disponível',
		exportFailed: 'Não foi possível exportar o relatório'
	},
	it: {
		work: 'Opera analizzata', publicId: 'Identificativo pubblico', result: 'Risultato dell’analisi stilometrica',
		notFound: 'Rapporto non trovato', workUnavailable: 'L’opera analizzata nel rapporto non è disponibile',
		exportFailed: 'Impossibile esportare il rapporto'
	},
	de: {
		work: 'Analysiertes Werk', publicId: 'Öffentliche Kennung', result: 'Ergebnis der stilometrischen Analyse',
		notFound: 'Bericht nicht gefunden', workUnavailable: 'Das im Bericht analysierte Werk ist nicht verfügbar',
		exportFailed: 'Der Bericht konnte nicht exportiert werden'
	},
	zh: {
		work: '分析对象', publicId: '公开标识符', result: '文体计量分析结果',
		notFound: '未找到报告', workUnavailable: '无法获取报告中分析的作品',
		exportFailed: '无法导出报告'
	},
	ja: {
		work: '分析対象作品', publicId: '公開識別子', result: '文体計量分析の結果',
		notFound: 'レポートが見つかりません', workUnavailable: 'レポートの分析対象作品を取得できません',
		exportFailed: 'レポートをエクスポートできませんでした'
	},
	ko: {
		work: '분석 대상 작품', publicId: '공개 식별자', result: '문체계량 분석 결과',
		notFound: '보고서를 찾을 수 없습니다', workUnavailable: '보고서에서 분석한 작품을 불러올 수 없습니다',
		exportFailed: '보고서를 내보낼 수 없습니다'
	},
	ru: {
		work: 'Анализируемое произведение', publicId: 'Публичный идентификатор', result: 'Результат стилометрического анализа',
		notFound: 'Отчёт не найден', workUnavailable: 'Рассматриваемое в отчёте произведение недоступно',
		exportFailed: 'Не удалось экспортировать отчёт'
	},
	ar: {
		work: 'العمل محل التحليل', publicId: 'المعرّف العام', result: 'نتيجة تحليل القياس الأسلوبي',
		notFound: 'لم يُعثر على التقرير', workUnavailable: 'العمل الذي يتناوله التقرير غير متاح',
		exportFailed: 'تعذّر تصدير التقرير'
	}
};
