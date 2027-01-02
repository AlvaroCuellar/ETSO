import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
import ExcelJS from 'exceljs';
import { readFilterValues, readTexoroConditions, readTexoroFilters } from '../src/lib/server/texoro-request.ts';
import { formatAttribution, formatConfidence, isPersonAuthor } from '../src/lib/domain/catalog.ts';
import { formatTraditionalAttributionCompact } from '../src/lib/utils/traditional-attribution-phrase.ts';
import { buildWorkTitleSearchText, formatDisplayWorkTitle } from '../src/lib/utils/format-display-work-title.ts';
import { normalizeResultSort, normalizeResultSortDirection, resultSortDirectionLabel, resultSortLabel, sortSearchResults } from '../src/lib/search/result-sort.ts';
import { TEXORO_COLLECTIONS } from '../src/lib/search/collections.ts';

import { loadSourceModule, projectRoot } from './source-module.mjs';
import { resolve } from 'node:path';
const { translateGenre } = loadSourceModule(resolve(projectRoot, 'src/lib/i18n-genres.ts'));
const { SUPPORTED_LOCALES, translateText, formatMessage, isSupportedLocale } = loadSourceModule(resolve(projectRoot, 'src/lib/i18n.ts'));

// Run the real exporter, mock only search/index access, and inspect the generated XLSX.
const source = await readFile(new URL('../src/routes/api/texoro/export.xlsx/+server.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source.replace(/^import\b[\s\S]*?;\n/gm, '').replace(/export const /g, 'const '), {
 compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None }
}).outputText;
const attribution = (name) => ({ connector: 'and', groups: [{ members: [{authorId:name.toLowerCase(),authorName:name}] }] });
const makeResult = (id, inAuthorshipExam) => ({
 workId:id, publicId:null, docId:inAuthorshipExam ? 1 : 2, docTokenCount:10, score:1,
 matches:[{kind:'term',source:'amor',occurrences:1}],
 meta:{id, title:id, slug:id, titleVariants:[], genre:'Novela',generalGenre:'Prosa',textState:'Bueno',
  inAuthorshipExam, textLinks:[], shortSummary:'',
  traditionalAttribution:attribution(inAuthorshipExam ? 'Tradicional' : 'Cervantes'),
  // Empty non-Examen data must not be presented as an unperformed analysis.
  stylometryAttribution:inAuthorshipExam ? attribution('Estilométrico') : {connector:'and',groups:[]}}
});
const exportWorkbook = async (results, filters, checkSearchOptions, payload = {}, onDetail, locale = null) => {
 const dependencies = {
  translateText, translateGenre, formatMessage, isSupportedLocale, formatConfidence, isPersonAuthor,
  readFilterValues, readTexoroConditions, readTexoroFilters,
  ExcelJS, TEXORO_COLLECTIONS, formatAttribution, formatTraditionalAttributionCompact, buildWorkTitleSearchText, formatDisplayWorkTitle,
  normalizeResultSort, normalizeResultSortDirection, resultSortDirectionLabel, resultSortLabel, sortSearchResults,
  error:(status,message) => {throw new Error(`${status}: ${message}`);},
  searchTexoroWithEngine:async (_query, options) => {
   checkSearchOptions?.(options);
   return {
    execution:{allResults:results,parsed:{warnings:[]},indexVersion:'fixture'},
    engine:{getOccurrencesForMatch:async (_result, match, {maxItems}) => {
     onDetail?.(maxItems);
     return {
     items: Array.from({length:Math.min(match.occurrences, maxItems)}, (_, index) => ({
      tokenIndex:index+1,tokenEndIndex:index+1,tokenCount:100,snippet:`contexto ${index+1} de ${match.source}`
     }))
     };
    }}
   };
  }
 };
 const post = new Function(...Object.keys(dependencies),`${compiled}\nreturn POST;`)(...Object.values(dependencies));
 const url = new URL('https://local.test/export');
 if (locale) url.searchParams.set('locale', locale);
 const response = await post({url, request:new Request(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({query:'amor',sort:'title',filters,...payload})})});
 assert.equal(response.status,200);
 const workbook = new ExcelJS.Workbook();
 await workbook.xlsx.load(await response.arrayBuffer());
 return workbook;
};
const sheetRecords = (sheet) => {
 const headers=sheet.getRow(1).values.slice(1);
 return {headers,records:sheet.getRows(2,Math.max(0,sheet.rowCount-1))?.map(row => Object.fromEntries(headers.map((header,index) => [header,row.getCell(index+1).value ?? '']))) ?? []};
};

test('non-Examen XLSX has Autoría and no stylometric status in results or contexts', async () => {
 const workbook=await exportWorkbook([makeResult('noexam',false)]);
 for (const name of ['Resultados','Ocurrencias']) {
  const {headers,records}=sheetRecords(workbook.getWorksheet(name));
  assert.ok(headers.includes('Autoría'));
  assert.ok(!headers.includes('Atribución tradicional'));
  assert.ok(!headers.includes('Atribución estilométrica'));
  assert.equal(records[0]['Autoría'],'Cervantes');
  assert.ok(!JSON.stringify(records).includes('No analizada'));
 }
});
test('Examen XLSX retains traditional and stylometric attribution columns and values', async () => {
 const workbook=await exportWorkbook([makeResult('exam',true)]);
 for (const name of ['Resultados','Ocurrencias']) {
  const {headers,records}=sheetRecords(workbook.getWorksheet(name));
  assert.ok(!headers.includes('Autoría'));
  assert.equal(records[0]['Atribución tradicional'],'Tradicional');
  assert.equal(records[0]['Atribución estilométrica'],'Estilométrico');
 }
});
test('mixed XLSX keeps all attributions without assigning stylometry to non-Examen rows', async () => {
 const noexamResult=makeResult('noexam',false);
 noexamResult.meta.stylometryAttribution=attribution('No debe mostrarse');
 const workbook=await exportWorkbook([noexamResult,makeResult('exam',true)]);
 for (const name of ['Resultados','Ocurrencias']) {
  const {headers,records}=sheetRecords(workbook.getWorksheet(name));
  assert.ok(['Autoría','Atribución tradicional','Atribución estilométrica'].every(x => headers.includes(x)));
  const noexam=records.find(row => row['Título']==='noexam');
  const exam=records.find(row => row['Título']==='exam');
  assert.equal(noexam['Autoría'],'Cervantes');
  assert.equal(noexam['Atribución tradicional'],'');
  assert.equal(noexam['Atribución estilométrica'],'');
  assert.equal(exam['Autoría'],'');
  assert.equal(exam['Atribución tradicional'],'Tradicional');
  assert.equal(exam['Atribución estilométrica'],'Estilométrico');
 }
});
test('empty exports remain valid and use neutral authorship columns consistently', async () => {
 const workbook=await exportWorkbook([]);
 for (const name of ['Resultados','Ocurrencias']) {
  const {headers,records}=sheetRecords(workbook.getWorksheet(name));
  assert.ok(headers.includes('Autoría'));
  assert.ok(!headers.includes('Atribución estilométrica'));
  assert.deepEqual(records,[]);
 }
});
test('XLSX applies collection and genre filters to results and occurrences', async () => {
 const chivalry = makeResult('chivalry', false);
 chivalry.meta.collectionIds = ['libros-de-caballerias'];
 const otherGenre = makeResult('other-genre', false);
 Object.assign(otherGenre.meta, { collectionIds: ['libros-de-caballerias'], genre: 'Comedia', generalGenre: 'Teatro' });
 const filters = { collectionId: 'libros-de-caballerias', generalGenres: ['Prosa'], genres: ['Novela'] };
 const workbook = await exportWorkbook([chivalry, otherGenre, makeResult('outside-collection', false)], filters, (options) => {
  assert.equal(options.collectionId, filters.collectionId);
  assert.deepEqual(options.generalGenres, filters.generalGenres);
  assert.deepEqual(options.genres, filters.genres);
 });
 for (const name of ['Resultados', 'Ocurrencias']) {
  const { records } = sheetRecords(workbook.getWorksheet(name));
  assert.deepEqual(records.map((record) => record.Título), ['chivalry']);
 }
 const querySheet = workbook.getWorksheet('Consulta');
 const rows = querySheet.getRows(1, querySheet.rowCount).map((row) => row.values.slice(1));
 assert.deepEqual(rows.find(([key]) => key === 'Filtro colección'), ['Filtro colección', 'Libros de caballerías']);
});

test('XLSX only counts the compound proximity actually reported by the engine', async () => {
 const work = makeResult('Amor, astucia y valor', true);
 const proximityTerms = ['de', 'que'].map(value => ({ value, distance: 5, order: 'any' }));
 const source = JSON.stringify({anchor:'amor', terms:proximityTerms});
 work.matches = [{ kind:'proximityGroup', source, occurrences:5 }];
 const structuredQuery = { main:'amor', proximityMode:'all', proximityTerms };
 const terms = [
  { key:'term:amor', label:'amor' },
  ...proximityTerms.map(({value}) => ({ key:`proximity:amor ~any<=5 ${value}`, label:`${value} cerca de amor` }))
 ];
 const workbook = await exportWorkbook([work], {}, (options) => assert.deepEqual(options.structuredQuery, structuredQuery), {structuredQuery,terms});
 const {headers,records} = sheetRecords(workbook.getWorksheet('Resultados'));
 const label = 'de, que junto a amor';
 assert.deepEqual(headers.slice(headers.indexOf('Palabras del texto')+1), [label]);
 assert.equal(records[0][label], 5);
 assert.equal(records[0]['Total ocurrencias'], 5);
 const contexts = sheetRecords(workbook.getWorksheet('Ocurrencias')).records;
 assert.equal(contexts.length, 5);
 assert.ok(contexts.every(row => row['Término/condición'] === label && row.Tipo === 'proximidad'));
 assert.equal(new Set(contexts.map(row => row.Contexto)).size, 5);
});

test('XLSX keeps the 81st traditional author and every matching context', async () => {
 const work = makeResult('Fuente Ovejuna', true);
 work.meta.traditionalAttribution = attribution('Lope');
 work.matches[0].occurrences = 27;
 const traditionalAuthorIds = [...Array.from({length:80}, (_,i) => `autor_${i}`), 'lope'];
 const filters = {titleIds:[work.workId], traditionalAuthorIds, traditionalMatch:'or'};
 const workbook = await exportWorkbook([work], filters, options => {
  assert.deepEqual(options.workIds, filters.titleIds);
  assert.deepEqual(options.traditionalAuthorIds, traditionalAuthorIds);
 });
 assert.equal(sheetRecords(workbook.getWorksheet('Resultados')).records[0].amor, 27);
 assert.equal(sheetRecords(workbook.getWorksheet('Ocurrencias')).records.length, 27);
 const rows = sheetRecords(workbook.getWorksheet('Consulta')).records;
 assert.equal(rows.find(row => row.Campo === 'Filtro autoría tradicional').Valor, traditionalAuthorIds.join('; '));
});

test('XLSX preserves valid large selections across Excel cells and rejects over-limit queries', async () => {
 const ids = Array.from({length:5000}, (_,i) => `autor_${i}`);
 const filters = {stylometryAuthorIds: [...ids, ' autor_3 ']};
 const workbook = await exportWorkbook([], filters, options => assert.deepEqual(options.stylometryAuthorIds, ids));
 const parts = sheetRecords(workbook.getWorksheet('Consulta')).records
  .filter(row => row.Campo === 'Filtro autoría estilométrica').map(row => row.Valor);
 assert.ok(parts.every(part => part.length <= 32767));
 assert.equal(parts.join('; '), ids.join('; '));
 const overLimit = [...ids,'extra'];
 const rejected = limit => error => error.status === 400 && error.body.message.includes(String(limit));
 for (const field of ['traditionalAuthorIds','stylometryAuthorIds','titleIds','generalGenres','genres','states']) {
  await assert.rejects(exportWorkbook([], {[field]:overLimit}), rejected(5000));
 }
 await assert.rejects(exportWorkbook([], {}, undefined, {
  structuredQuery:{main:'amor', additionalTerms:Array(10).fill('de')}
 }), rejected(10));
});

test('XLSX preserves labels and real zeroes for alternative terms matched in different works', async () => {
 const words = ['amor', 'vida'];
 const works = words.map(word => ({
  ...makeResult(word, false),
  matches:[{kind:'term',source:word,occurrences:1}]
 }));
 const terms = words.map(word => ({key:`term:${word}`, label:word.toUpperCase()}));
 const structuredQuery = {main:'amor', additionalTerms:['vida'], additionalMode:'globalAny'};
 const workbook = await exportWorkbook(works, {}, undefined, {structuredQuery,terms});
 const results = sheetRecords(workbook.getWorksheet('Resultados')).records;
 assert.deepEqual(results.map(({AMOR, VIDA}) => [AMOR,VIDA]), [[1,0],[0,1]]);
 const contexts = sheetRecords(workbook.getWorksheet('Ocurrencias')).records;
 assert.deepEqual(contexts.map(row => row['Término/condición']), ['AMOR','VIDA']);
});

test('localized workbooks preserve the original title, author, query and context', async () => {
 for (const locale of SUPPORTED_LOCALES) {
  const t = (source) => translateText(locale, source);
  const workbook = await exportWorkbook([makeResult('La dama boba', false)], undefined, undefined, {}, undefined, locale);
  const results = workbook.getWorksheet(t('Resultados'));
  const occurrences = workbook.getWorksheet(t('Ocurrencias'));
  const query = workbook.getWorksheet(t('Consulta'));
  assert.ok(query, locale);
  assert.match(query.getCell('B2').value, /1/, locale);
  assert.equal(query.getCell('B3').value, 'amor', locale);
  assert.match(query.getCell('B' + query.rowCount).value, /100.*2000.*200/, locale);
  for (const sheet of [results, occurrences]) {
   const {records} = sheetRecords(sheet);
   assert.equal(records[0][t('Título')], 'La dama boba', locale);
   assert.equal(records[0][t('Autoría')], 'Cervantes', locale);
  }
  assert.ok(occurrences.getRow(2).values.includes('contexto 1 de amor'), locale);
 }
});

test('XLSX limits dense contexts and detail calls independently while preserving every result', async () => {
 for (const [works, hits, contexts, calls] of [[25, 150, 2000, 20], [1100, 1, 200, 200], [1, 101, 100, 1]]) {
  const results = Array.from({length:works}, (_, index) => {
   const work = makeResult(`obra-${index}`, false);
   work.matches[0].occurrences = hits;
   return work;
  });
  const requests = [];
  const workbook = await exportWorkbook(results, {}, undefined, {}, limit => requests.push(limit));
  assert.equal(requests.length, calls);
  assert.ok(requests.every(limit => limit <= 100));
  const {records} = sheetRecords(workbook.getWorksheet('Resultados'));
  assert.equal(records.length, works);
  assert.ok(records.every(row => row.amor === hits && row['Total ocurrencias'] === hits));
  const occurrences = sheetRecords(workbook.getWorksheet('Ocurrencias'));
  assert.equal(occurrences.records.length, contexts);
  assert.ok(occurrences.headers.some(header => header.includes('listado parcial')));
  const query = sheetRecords(workbook.getWorksheet('Consulta')).records;
  assert.ok(query.find(row => row.Campo === 'Contextos exportados').Valor.includes(`parcial de contextos (${contexts} de ${works * hits})`));
 }
});

test('OR totals count shared positions once for sorting and XLSX, with separate context rows per term', async () => {
 const overlap = makeResult('overlap', true);
 overlap.matches[0].occurrences = 60;
 overlap.matches.push({kind:'term',source:'amor*',occurrences:60});
 overlap.totalOccurrences = 60;
 const legacy = makeResult('legacy', false);
 legacy.matches[0].occurrences = 75;
 assert.deepEqual(sortSearchResults([overlap,legacy], 'occurrences', 'desc'), [legacy,overlap]);
 const workbook = await exportWorkbook([overlap], {});
 const [row] = sheetRecords(workbook.getWorksheet('Resultados')).records;
 assert.equal(row['Total ocurrencias'], 60);
 assert.equal(row.amor, 60);
 const query = sheetRecords(workbook.getWorksheet('Consulta')).records;
 assert.match(query.find(row => row.Campo === 'Contextos exportados').Valor, /parcial de contextos \(100 de 120\)/);
});
