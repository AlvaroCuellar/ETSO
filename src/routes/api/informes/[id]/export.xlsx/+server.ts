import ExcelJS from 'exceljs';
import { error } from '@sveltejs/kit';
import {
	ambitoLabels, ambitos, formatAttribution,
	type Ambito, type InformeDistanceView
} from '$lib/domain/catalog';
import { DEFAULT_LOCALE, isSupportedLocale, localizeUrl, translateText, type Locale } from '$lib/i18n';
import { reportExportLabels } from '$lib/i18n-report-export';
import { formatTraditionalAttributionCompact } from '$lib/utils/traditional-attribution-phrase';
import {
	getInformeById,
	getInformeByReportSlug,
	getInformeByWorkSlug,
	getInformeDistanceRows,
	getWorkById,
	getWorkByPublicId
} from '$lib/server/catalog-runtime';
import { resolveStylometryResult } from '$lib/utils/stylometry-result';
import { formatDisplayWorkTitle } from '$lib/utils/format-display-work-title';

import type { RequestHandler } from './$types';

const SLOW_API_LOG_MS = 1_500;

const resolveInforme = async (id: string, locale: Locale) => {
	const publicId = /^\d+$/.test(id) ? Number.parseInt(id, 10) : null;
	const publicIdWork = publicId === null ? undefined : await getWorkByPublicId(publicId);
	const informe =
		(await getInformeByReportSlug(id)) ??
		(await getInformeByWorkSlug(id)) ??
		(publicIdWork ? await getInformeById(publicIdWork.id) : undefined) ??
		(await getInformeById(id));
	if (!informe) throw error(404, reportExportLabels[locale].notFound);
	return informe;
};

const safeFilenamePart = (value: string): string => {
	const normalized = value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
	return normalized || 'informe';
};

const addHeaderStyle = (worksheet: ExcelJS.Worksheet): void => {
	const header = worksheet.getRow(1);
	header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
	header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D3F91' } };
	header.alignment = { vertical: 'middle', wrapText: true };
	worksheet.views = [{ state: 'frozen', ySplit: 1 }];
	worksheet.autoFilter = {
		from: { row: 1, column: 1 },
		to: { row: 1, column: worksheet.columnCount || 1 }
	};
};

const applyReadableCells = (worksheet: ExcelJS.Worksheet): void => {
	worksheet.eachRow((row, rowNumber) => {
		if (rowNumber === 1) return;
		row.alignment = { vertical: 'top', wrapText: true };
	});
};

const addDistanceSheet = (
	workbook: ExcelJS.Workbook,
	ambito: Ambito,
	rows: InformeDistanceView[],
	locale: Locale
): void => {
	const t = (source: string) => translateText(locale, source);
	const sheetName = locale === DEFAULT_LOCALE && ambito === 'obracompleta' ? 'Obra' : t(ambitoLabels[ambito]);
	const worksheet = workbook.addWorksheet(sheetName);
	worksheet.columns = [
		{ header: t('Posición'), key: 'position', width: 10 },
		{ header: t('Distancia'), key: 'distance', width: 18, style: { numFmt: '0.000000' } },
		{ header: t('Título'), key: 'title', width: 42 },
		{ header: t('Atribución tradicional'), key: 'traditionalAttribution', width: 42 },
		{ header: t('Atribución estilométrica'), key: 'stylometryAttribution', width: 42 },
		{ header: t('Género'), key: 'genre', width: 22 },
		{ header: t('Procedencia'), key: 'origin', width: 46 },
		{ header: t('Estado del texto'), key: 'textState', width: 24 }
	];

	for (const row of rows) {
		const work = row.relatedWork;
		worksheet.addRow({
			position: row.rank,
			distance: row.distancia,
			title: formatDisplayWorkTitle(work.title),
			traditionalAttribution: formatTraditionalAttributionCompact(work.traditionalAttribution),
			stylometryAttribution: formatAttribution(work.stylometryAttribution),
			genre: work.genre,
			origin: work.origin,
			textState: work.textState
		});
	}

	addHeaderStyle(worksheet);
	applyReadableCells(worksheet);
};

export const GET: RequestHandler = async ({ params, url }) => {
	const startedAt = Date.now();
	const requestedLocale = url.searchParams.get('locale') ?? DEFAULT_LOCALE;
	const locale = isSupportedLocale(requestedLocale) ? requestedLocale : DEFAULT_LOCALE;
	const t = (source: string) => translateText(locale, source);
	const labels = reportExportLabels[locale];

	try {
		const informe = await resolveInforme(params.id, locale);
		const distanceEntries = await Promise.all(
			ambitos.map(async (ambito) => [ambito, await getInformeDistanceRows(informe, ambito)] as const)
		);

		const workbook = new ExcelJS.Workbook();
		workbook.creator = 'ETSO';
		workbook.created = new Date();
		workbook.modified = new Date();
		workbook.properties.date1904 = false;
		const work = await getWorkById(informe.workId);
		if (!work) throw error(500, labels.workUnavailable);
		const metadata = workbook.addWorksheet(t('Informe'));
		metadata.columns = [
			{ header: t('Campo'), key: 'field', width: 28 },
			{ header: t('Valor'), key: 'value', width: 85 }
		];
		metadata.addRows([
			{ field: labels.work, value: formatDisplayWorkTitle(work.title) },
			{ field: labels.publicId, value: work.publicId ?? '' },
			{ field: t('Informe'), value: localizeUrl(`/informes/${informe.slug}`, locale) },
			{ field: t('Fecha de exportación'), value: workbook.created.toISOString() },
			{ field: t('Atribución tradicional'), value: formatAttribution(work.traditionalAttribution) },
			{ field: t('Atribución estilométrica'), value: formatAttribution(work.stylometryAttribution) },
			{ field: labels.result, value: resolveStylometryResult(work) ?? '' }
		]);
		addHeaderStyle(metadata);
		applyReadableCells(metadata);

		for (const [ambito, rows] of distanceEntries) {
			if (ambito !== 'obracompleta' && rows.length === 0) continue;
			addDistanceSheet(workbook, ambito, rows, locale);
		}

		const buffer = await workbook.xlsx.writeBuffer();
		const elapsed = Date.now() - startedAt;
		if (elapsed >= SLOW_API_LOG_MS) {
			console.warn(`[api/informes/export.xlsx] slow request: ${elapsed}ms`);
		}

		const filename = `etso-informe-${safeFilenamePart(informe.slug)}.xlsx`;
		return new Response(buffer, {
			headers: {
				'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				'content-disposition': `attachment; filename="${filename}"`,
				'cache-control': 'no-store'
			}
		});
	} catch (cause) {
		if (cause && typeof cause === 'object' && 'status' in cause) throw cause;
		console.error('[api/informes/export.xlsx] Unable to export informe', cause);
		throw error(500, labels.exportFailed);
	}
};
