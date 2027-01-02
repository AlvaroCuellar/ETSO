import { error, redirect } from '@sveltejs/kit';
import { ambitos, type Ambito, type InformeDistanceView } from '$lib/domain/catalog';
import informeRedirectAliases from '$lib/data/informe-redirect-aliases.json';
import thesisGraphics from '../../../../data/referencias/graficas-tesis.json';
import belmonteNotes from '../../../../data/referencias/notas-belmonte.json';
import studyNotes from '../../../../data/referencias/notas-estudios.json';
import { setPublicCatalogCacheHeaders } from '$lib/server/cache-control';
import { localizePath } from '$lib/i18n';
import { reportExportLabels } from '$lib/i18n-report-export';
import {
	getAllAuthors,
	getInformeBibliographyByInformeId,
	getInformeById,
	getInformeByReportSlug,
	getInformeByWorkSlug,
	getInformeDistanceRows,
	getWorkById,
	getWorkByPublicId,
	withWorkReportResults
} from '$lib/server/catalog-runtime';

import type { PageServerLoad } from './$types';

type BelmonteGraphic = { src: string; alt: string; width: number; height: number };
type BelmonteSection = {
	section: string;
	title: string;
	content: ({ type: 'paragraph'; html: string } | ({ type: 'graphic' } & BelmonteGraphic))[];
};

export const load: PageServerLoad = async ({ locals, params, setHeaders }) => {
	const informe = await getInformeByReportSlug(params.id);
	if (!informe) {
		const workSlugInforme = await getInformeByWorkSlug(params.id);
		if (workSlugInforme) {
			throw redirect(308, localizePath(`/informes/${workSlugInforme.slug}`, locals.locale));
		}

		const publicId = /^\d+$/.test(params.id) ? Number.parseInt(params.id, 10) : null;
		const publicIdWork = publicId === null ? undefined : await getWorkByPublicId(publicId);
		const publicIdInforme = publicIdWork ? await getInformeById(publicIdWork.id) : undefined;
		if (publicIdInforme) {
			throw redirect(308, localizePath(`/informes/${publicIdInforme.slug}`, locals.locale));
		}

		const legacyInforme = await getInformeById(params.id);
		if (legacyInforme) {
			throw redirect(308, localizePath(`/informes/${legacyInforme.slug}`, locals.locale));
		}
		const redirectAlias = (informeRedirectAliases as Record<string, string>)[params.id];
		if (redirectAlias) {
			throw redirect(308, localizePath(`/informes/${redirectAlias}`, locals.locale));
		}
		throw error(404, reportExportLabels[locals.locale].notFound);
	}

	const work = await getWorkById(informe.workId);
	if (!work) throw error(500, reportExportLabels[locals.locale].workUnavailable);
	if (params.id !== informe.slug) throw redirect(308, localizePath(`/informes/${informe.slug}`, locals.locale));

	const [distanceEntries, authors] = await Promise.all([
		Promise.all(ambitos.map(async (ambito) => [ambito, await getInformeDistanceRows(informe, ambito)] as const)),
		getAllAuthors()
	]);
	const distances = Object.fromEntries(distanceEntries) as Record<Ambito, InformeDistanceView[]>;
	const bibliography = getInformeBibliographyByInformeId(informe.id, work);

	const reportWork = await withWorkReportResults(work);
	const studyNote = (studyNotes.works as Record<string, string>)[work.id];
	if (studyNote) reportWork.notes = [reportWork.notes, studyNote].filter(Boolean).join("\n\n");

	setPublicCatalogCacheHeaders(setHeaders);
	return {
		informe,
		work: reportWork,
		distances,
		authors,
		bibliography,
		belmonteSections: (belmonteNotes.works as Record<string, BelmonteSection[]>)[work.id] ?? [],
		thesisPages: (thesisGraphics.pages as Record<string, number[]>)[work.id] ?? [],
		thesisCommentary: (thesisGraphics.commentaries as Record<string, string[]>)[work.id] ?? [],
		thesisGraphics: (thesisGraphics.works as Record<string, {src: string; kind: string; page: number; width: number; height: number}[]>)[work.id] ?? []
	};
};
