#!/usr/bin/env node

import { access, readFile } from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';

const usage = () => {
	console.log('Usage: node scripts/validate-search-index.mjs [--index-dir <dir>]');
};

const parseArgs = (argv) => {
	let indexDir = resolve(process.cwd(), 'data', 'search-index');
	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === '--help' || arg === '-h') {
			usage();
			process.exit(0);
		}
		if (arg === '--index-dir') {
			const next = argv[i + 1];
			if (!next) throw new Error('Missing value for --index-dir');
			indexDir = resolve(process.cwd(), next);
			i += 1;
			continue;
		}
		throw new Error(`Unknown argument: ${arg}`);
	}
	return { indexDir };
};

const readJson = async (pathValue) => JSON.parse(await readFile(pathValue, 'utf8'));

const ensureExists = async (pathValue) => {
	await access(pathValue, fsConstants.F_OK);
};

const main = async () => {
	const { indexDir } = parseArgs(process.argv.slice(2));

	const required = [
		'manifest.json',
		'works.json',
		'vocab.json',
		'kgrams.json',
		'wildcard-lengths.json'
	];
	for (const name of required) {
		await ensureExists(join(indexDir, name));
	}

	const manifest = await readJson(join(indexDir, 'manifest.json'));
	if (manifest.features?.publicIds === true) {
		await ensureExists(join(indexDir, manifest.files?.publicIds ?? 'public-ids.json'));
	}
	const works = await readJson(join(indexDir, 'works.json'));
	const publicIds =
		manifest.features?.publicIds === true
			? await readJson(join(indexDir, manifest.files?.publicIds ?? 'public-ids.json'))
			: null;
	const vocabRoot = await readJson(join(indexDir, 'vocab.json'));
	const kgramsRoot = await readJson(join(indexDir, 'kgrams.json'));
	const wildcardLengths = await readJson(join(indexDir, 'wildcard-lengths.json'));

	if (manifest.indexVersion !== works.indexVersion) {
		throw new Error('Index version mismatch between manifest and works.json');
	}
	if (publicIds && manifest.indexVersion !== publicIds.indexVersion) {
		throw new Error('Index version mismatch between manifest and public-ids.json');
	}
	if (manifest.indexVersion !== vocabRoot.indexVersion) {
		throw new Error('Index version mismatch between manifest and vocab.json');
	}
	if (manifest.indexVersion !== kgramsRoot.indexVersion) {
		throw new Error('Index version mismatch between manifest and kgrams.json');
	}
	if (manifest.indexVersion !== wildcardLengths.indexVersion) {
		throw new Error('Index version mismatch between manifest and wildcard-lengths.json');
	}
	if (manifest.features?.positions !== true || manifest.features?.proximity !== true) {
		throw new Error('Index manifest is missing positions/proximity features');
	}
	if (manifest.features?.publicIds === true) {
		if (!publicIds || publicIds.schemaVersion !== 'etso-search-public-ids-v1') {
			throw new Error('Missing or invalid public-ids.json');
		}
		if (publicIds.publicIds.length !== works.works.length) {
			throw new Error('public-ids.json does not cover every indexed work');
		}
		const seenPublicIds = new Set();
		for (let index = 0; index < publicIds.publicIds.length; index += 1) {
			const [docId, publicId] = publicIds.publicIds[index] ?? [];
			if (docId !== index || works.works[index]?.[0] !== docId) {
				throw new Error(`Unexpected docId in public-ids row ${index}: ${docId}`);
			}
			if (!Number.isInteger(publicId) || publicId <= 0) {
				throw new Error(`Invalid publicId in public-ids row ${index}: ${publicId}`);
			}
			if (seenPublicIds.has(publicId)) throw new Error(`Duplicate publicId: ${publicId}`);
			seenPublicIds.add(publicId);
		}
	}

	const termMeta = new Map();
	for (const shardMeta of vocabRoot.shards) {
		const shard = await readJson(join(indexDir, shardMeta.file));
		for (const row of shard.terms) {
			const [term, termId, df, cf, len, postingsShard, positionsShard] = row;
			if (termMeta.has(termId)) {
				throw new Error(`Duplicate termId in vocab shards: ${termId}`);
			}
			termMeta.set(termId, { term, df, cf, len, postingsShard, positionsShard });
		}
	}

	if (termMeta.size !== vocabRoot.totalTerms) {
		throw new Error(`Unexpected total terms: vocab=${vocabRoot.totalTerms}, loaded=${termMeta.size}`);
	}

	const worksCount = works.works.length;
	let postingsTermCount = 0;
	let postingsPairs = 0;
	// Both streams follow term ID order, but their shard boundaries differ.
	// Keep only the current term's frequencies and consume each document once.
	async function* readPostings() {
		let previousTermId = -1;
		for (const shardMeta of manifest.shards.postings) {
			const shard = await readJson(join(indexDir, shardMeta.file));
			for (const [termId, postings] of shard.postings) {
				const meta = termMeta.get(termId);
				if (!meta) throw new Error(`Postings reference unknown termId: ${termId}`);
				if (meta.postingsShard !== shardMeta.id) {
					throw new Error(`Term ${termId} expected in shard ${meta.postingsShard}, found in ${shardMeta.id}`);
				}
				if (!Number.isInteger(termId) || termId <= previousTermId) {
					throw new Error(`Duplicate or unordered postings term: ${termId}`);
				}
				previousTermId = termId;
				const frequencies = new Map();
				for (const [docId, tf] of postings) {
					if (!Number.isInteger(docId) || docId < 0 || docId >= worksCount) {
						throw new Error(`Invalid docId in postings term ${termId}: ${docId}`);
					}
					if (!Number.isInteger(tf) || tf <= 0) {
						throw new Error(`Invalid tf in postings term ${termId}: ${tf}`);
					}
					if (frequencies.has(docId)) throw new Error(`Duplicate posting term=${termId} doc=${docId}`);
					frequencies.set(docId, tf);
				}
				postingsTermCount += 1;
				postingsPairs += frequencies.size;
				yield { termId, frequencies };
			}
		}
	}
	const postingTerms = readPostings();

	let positionsTermCount = 0;
	let positionsOccurrences = 0;
	const positionShards = manifest.shards.positions ?? [];
	if (positionShards.length === 0) {
		throw new Error('No positions shards in manifest');
	}
	for (const shardMeta of positionShards) {
		const shard = await readJson(join(indexDir, shardMeta.file));
		if (shard.indexVersion !== manifest.indexVersion) {
			throw new Error(`Index version mismatch in positions shard ${shardMeta.id}`);
		}
		for (const [termId, docs] of shard.positions) {
			const meta = termMeta.get(termId);
			if (!meta) throw new Error(`Positions reference unknown termId: ${termId}`);
			if (meta.positionsShard !== shardMeta.id) {
				throw new Error(`Term ${termId} expected in positions shard ${meta.positionsShard}, found in ${shardMeta.id}`);
			}
			const next = await postingTerms.next();
			if (next.done || next.value.termId !== termId) {
				throw new Error(`Postings/positions term mismatch at term=${termId}`);
			}
			const { frequencies } = next.value;
			for (const [docId, tf, occurrences] of docs) {
				if (!Number.isInteger(docId) || docId < 0 || docId >= worksCount) {
					throw new Error(`Invalid docId in positions term ${termId}: ${docId}`);
				}
				if (!Number.isInteger(tf) || tf <= 0) {
					throw new Error(`Invalid tf in positions term ${termId}: ${tf}`);
				}
				if (!Array.isArray(occurrences) || occurrences.length !== tf) {
					throw new Error(`Positions tf mismatch term=${termId} doc=${docId}`);
				}
				const postingsTf = frequencies.get(docId);
				if (postingsTf !== tf) {
					throw new Error(`Postings/positions tf mismatch term=${termId} doc=${docId}`);
				}
				frequencies.delete(docId);
				let previousTokenIndex = 0;
				let previousByteEnd = -1;
				const docTokenCount = works.works[docId]?.[4] ?? 0;
				const docCharCount = works.works[docId]?.[5] ?? 0;
				for (const [tokenIndex, byteStart, byteEnd] of occurrences) {
					if (!Number.isInteger(tokenIndex) || tokenIndex <= previousTokenIndex || tokenIndex > docTokenCount) {
						throw new Error(`Invalid tokenIndex term=${termId} doc=${docId}: ${tokenIndex}`);
					}
					if (!Number.isInteger(byteStart) || !Number.isInteger(byteEnd) || byteStart < 0 || byteEnd <= byteStart) {
						throw new Error(`Invalid byte offsets term=${termId} doc=${docId}`);
					}
					if (byteStart < previousByteEnd) {
						throw new Error(`Positions not sorted by byte offset term=${termId} doc=${docId}`);
					}
					if (byteStart > Math.max(docCharCount * 4, byteEnd)) {
						throw new Error(`Suspicious byte offset term=${termId} doc=${docId}`);
					}
					previousTokenIndex = tokenIndex;
					previousByteEnd = byteEnd;
					positionsOccurrences += 1;
				}
			}
			if (frequencies.size) throw new Error(`Missing positions for postings term=${termId}`);
			positionsTermCount += 1;
		}
	}

	if (!(await postingTerms.next()).done || positionsTermCount !== termMeta.size) {
		throw new Error('Incomplete postings/positions coverage of vocabulary');
	}
	if (manifest.stats?.totalPostingsPairs != null && postingsPairs !== manifest.stats.totalPostingsPairs) {
		throw new Error('Postings count differs from manifest');
	}
	if (manifest.stats?.totalPositionEntries != null && positionsOccurrences !== manifest.stats.totalPositionEntries) {
		throw new Error('Position count differs from manifest');
	}

	const wildcardTermIds = new Set();
	for (const [length, termIds] of wildcardLengths.lengths) {
		if (!Number.isInteger(length) || length <= 0) throw new Error(`Invalid wildcard length: ${length}`);
		for (const termId of termIds) {
			if (!termMeta.has(termId)) throw new Error(`wildcard-lengths references unknown termId: ${termId}`);
			wildcardTermIds.add(termId);
		}
	}

	let kgramEntries = 0;
	for (const shardMeta of kgramsRoot.shards) {
		const shard = await readJson(join(indexDir, shardMeta.file));
		for (const [gram, termIds] of shard.grams) {
			if (typeof gram !== 'string' || gram.length === 0) {
				throw new Error('Invalid kgram entry');
			}
			for (const termId of termIds) {
				if (!termMeta.has(termId)) throw new Error(`kgram references unknown termId: ${termId}`);
			}
			kgramEntries += 1;
		}
	}

	console.log('[validate-search-index] OK');
	console.log(`[validate-search-index] works=${worksCount} terms=${termMeta.size} postingsTerms=${postingsTermCount} pairs=${postingsPairs}`);
	console.log(`[validate-search-index] positionsTerms=${positionsTermCount} occurrences=${positionsOccurrences}`);
	console.log(`[validate-search-index] wildcardTermIds=${wildcardTermIds.size} kgrams=${kgramEntries}`);
};

main().catch((error) => {
	console.error(`[validate-search-index] Error: ${error instanceof Error ? error.message : String(error)}`);
	process.exitCode = 1;
});
