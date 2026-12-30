import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { createServer } from 'vite';
import { isPersonAuthor, UNRESOLVED_AUTHOR_ID } from '../src/lib/domain/catalog.ts';

const database = process.env.LOCAL_CATALOG_SQLITE_PATH || 'deploy/input/turso/etso.sqlite';

test('compact catalogue preserves ordered groups, members, reviewed phrases and Examen flags', {
	skip: !existsSync(database)
}, async (t) => {
	process.env.LOCAL_CATALOG_ONLY = 'true';
	process.env.LOCAL_CATALOG_SQLITE_PATH = database;
	const db = new DatabaseSync(database, { readOnly: true });
	t.after(() => db.close());
	const server = await createServer({ server: { middlewareMode: true, hmr: false, watch: null } });
	t.after(() => server.close());
	const { getAllWorks, getAllAuthors } = await server.ssrLoadModule('/src/lib/server/catalog-runtime.ts');
	const [works, authors] = await Promise.all([getAllWorks(), getAllAuthors()]);
	const byId = new Map(works.map(work => [work.id, work]));
	const exam = new Set();
	const hasColumn = (table, name) => db.prepare('SELECT 1 FROM pragma_table_info(?) WHERE name=?').get(table, name);
	const reviewed = hasColumn('attribution_sets', 'reviewed_phrase') ? 's.reviewed_phrase' : 'NULL';
	const scope = hasColumn('attribution_members', 'scope') ? 'm.scope' : 'NULL';
	const ordered = db.prepare(`SELECT s.id, s.work_id, s.attribution_type, s.raw_expression, ${reviewed} AS phrase,
		g.id AS gid, m.author_id, ${scope} AS scope,
		COALESCE(s.raw_expression, '') LIKE ? AS marker
		FROM attribution_sets s LEFT JOIN attribution_groups g ON g.attribution_set_id=s.id
		LEFT JOIN attribution_members m ON m.attribution_group_id=g.id
		ORDER BY s.id, g.group_order, m.member_order`).all('%' + UNRESOLVED_AUTHOR_ID + '%');
	for (const rows of Map.groupBy(ordered, row => row.id).values()) {
		const first = rows[0];
		if (!['tradicional', 'estilometria'].includes(first.attribution_type)) continue;
		const work = byId.get(first.work_id);
		const traditional = first.attribution_type === 'tradicional';
		const set = traditional ? work.traditionalAttribution : work.stylometryAttribution;
		assert.equal(set.rawExpression, first.raw_expression ?? '');
		if (traditional) assert.equal(set.reviewedPhrase, first.phrase || undefined);
		const unresolved = rows.some(row => row.author_id === UNRESOLVED_AUTHOR_ID);
		if (work.inAuthorshipExam && !unresolved && !first.marker) {
			for (const row of rows) if (row.author_id && isPersonAuthor(row.author_id)) exam.add(row.author_id);
		}
		const expected = unresolved || set.rawExpression.toLowerCase().includes(UNRESOLVED_AUTHOR_ID) ? [] :
			Array.from(Map.groupBy(rows.filter(row => row.author_id), row => row.gid).values(),
				group => group.map(row => [row.author_id, !traditional && row.scope === 'participation']));
		assert.deepEqual(set.groups.map(group => group.members.map(member =>
			[member.authorId, member.scope === 'participation'])), expected, work.id);
	}
	for (const author of authors) assert.equal(author.hasAuthorshipExam, exam.has(author.id), author.id);
});

test('public counts match the local release, summary index, BITESO and network', {
	skip: !existsSync(database) || !existsSync(process.env.LOCAL_TEXORO_INDEX_PATH || 'deploy/input/private-assets/search/manifest.json')
}, async () => {
	const { collectCorpusStats } = await import('../scripts/corpus-stats.mjs');
	const { default: published } = await import('../src/lib/corpus-stats.json', { with: { type: 'json' } });
	assert.deepEqual(await collectCorpusStats(), published, 'Actualizar con node scripts/corpus-stats.mjs --write');
});
