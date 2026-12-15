import { listTexoroWorks } from '$lib/search/texoro-works-list';
import { setPublicCatalogCacheHeaders } from '$lib/server/cache-control';
import { getAllWorks } from '$lib/server/catalog-runtime';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	const works = listTexoroWorks(await getAllWorks());
	setPublicCatalogCacheHeaders(setHeaders);
	return { works };
};
