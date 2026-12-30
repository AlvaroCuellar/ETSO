import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { createServer } from 'vite';
import { formatDisplayWorkTitle, buildWorkTitleSearchText } from '../src/lib/utils/format-display-work-title.ts';
import { formatTraditionalAttributionCompact } from '../src/lib/utils/traditional-attribution-phrase.ts';

const database = process.env.LOCAL_CATALOG_SQLITE_PATH || 'deploy/input/turso/etso.sqlite';

test('TEXORO distinguishes homonymous titles while preserving work IDs and title variants', {
	skip: !existsSync(database)
}, async (t) => {
	process.env.LOCAL_CATALOG_ONLY = 'true';
	process.env.LOCAL_CATALOG_SQLITE_PATH = database;
	const server = await createServer({ server: { middlewareMode: true, hmr: false, watch: null } });
	t.after(() => server.close());
	const { getAllWorks } = await server.ssrLoadModule('/src/lib/server/catalog-runtime.ts');
	const { getTexoroOptions } = await server.ssrLoadModule('/src/lib/server/texoro-runtime.ts');
	const works = await getAllWorks();
	const { titles } = await getTexoroOptions();
	const byId = new Map(titles.map((option) => [option.id, option]));
	assert.equal(titles.length, works.length);
	assert.equal(new Set(titles.map((option) => option.label)).size, works.length);
	const groups = Map.groupBy(works, (work) => formatDisplayWorkTitle(work.title));
	for (const [title, group] of groups) {
		for (const work of group) {
			const option = byId.get(work.id);
			assert.ok(option.searchText.includes(buildWorkTitleSearchText(work.title, work.titleVariants)));
			if (group.length === 1) assert.equal(option.label, title);
			else {
				assert.ok(option.label.startsWith(title));
				const author = formatTraditionalAttributionCompact(work.traditionalAttribution, '');
				if (author) assert.ok(option.label.includes(author), option.label);
				const sameAuthor = group.filter((other) =>
					formatTraditionalAttributionCompact(other.traditionalAttribution, '') === author
				);
				if (!author || sameAuthor.length > 1) {
					assert.ok(option.label.endsWith(`[${work.publicId ?? work.slug}]`), option.label);
				}
			}
		}
	}
	t.diagnostic(`${works.length} works, ${works.length - groups.size} extra occurrences of repeated titles`);
});
