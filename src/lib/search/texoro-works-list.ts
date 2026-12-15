import type { CatalogWork } from '../domain/catalog';
import { getTexoroCollectionIds } from './collections';

export const listTexoroWorks = (works: CatalogWork[], collectionId?: string) =>
	works
		.filter((work) => !collectionId || getTexoroCollectionIds(work).includes(collectionId))
		.map((work) => ({
			slug: work.slug,
			title: work.title,
			titleVariants: work.titleVariants,
			traditionalAttribution: work.traditionalAttribution,
			collectionSize: work.collectionSize,
			generalGenre: work.generalGenre || 'Teatro',
			genre: work.genre
		}))
		.sort((a, b) => {
			const titleComparison = a.title.localeCompare(b.title, 'es', { sensitivity: 'base', ignorePunctuation: true });
			if (titleComparison !== 0) return titleComparison;
			return a.slug.localeCompare(b.slug, 'es', { sensitivity: 'base' });
		});

export type TexoroWorkListItem = ReturnType<typeof listTexoroWorks>[number];
