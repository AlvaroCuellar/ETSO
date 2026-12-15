import { error } from '@sveltejs/kit';
import { translateText } from '$lib/i18n';
import { TEXORO_COLLECTIONS } from '$lib/search/collections';
import { listTexoroWorks } from '$lib/search/texoro-works-list';
import { setPublicCatalogCacheHeaders } from '$lib/server/cache-control';
import { getAllWorks } from '$lib/server/catalog-runtime';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals, setHeaders }) => {
	const collection = TEXORO_COLLECTIONS.find(({ id }) => id === params.id);
	if (!collection) error(404, translateText(locals.locale, 'Colección no encontrada'));

	const works = listTexoroWorks(await getAllWorks(), collection.id);
	setPublicCatalogCacheHeaders(setHeaders);
	return { collection, works };
};
