<script lang="ts">
	import BookOpen from 'lucide-svelte/icons/book-open';
	import Search from 'lucide-svelte/icons/search';
	import SeoHead from '$lib/components/seo/SeoHead.svelte';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import InlineActionButton from '$lib/components/ui/InlineActionButton.svelte';
	import { localizePath, type Locale } from '$lib/i18n';
	import { latestNews, expansion, polyantheasNews, newsLabels, newsPath } from '$lib/news';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const locale = $derived(data.locale);
	const labels = $derived(newsLabels[locale]);
	const update = $derived(expansion[locale]);
	const updateDate = $derived(new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(new Date(latestNews.published)));
	const numbers = $derived(new Intl.NumberFormat(locale, { useGrouping: 'always' }));
	const percentages = $derived(new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
	const totals = [[3023, 145557884], [3645, 41765966], [1128, 13786952]];
	const publication = new Date(polyantheasNews.published);
	const date = $derived(new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(publication));
	const article = {
		es: [
			'Trece polianteas en TEXORO y BITESO',
			'¿Dónde podían encontrar los escritores del Siglo de Oro una fábula mitológica, una cita clásica o un ejemplo para sus obras? La nueva colección reúne trece repertorios, entre ellos la Officina de Ravisio Textor, la Polyanthea nova y la Filosofía secreta de Juan Pérez de Moya.',
			'En TEXORO puedes buscar una palabra o una expresión en las trece obras a la vez. En BITESO puedes leer los textos completos. Las obras latinas se presentan con el texto original y su traducción al español, párrafo a párrafo.',
			'Buscar en TEXORO', 'Leer en BITESO'
		],
		en: ['Thirteen polyantheas in TEXORO and BITESO', 'Where could Golden Age writers find a myth, a classical quotation or an example? The new collection brings together thirteen reference works, including Ravisio Textor’s Officina, the Polyanthea nova and Juan Pérez de Moya’s Filosofía secreta.', 'Search all thirteen works at once in TEXORO. Read the full texts in BITESO, with a Spanish translation alongside each Latin paragraph.', 'Search TEXORO', 'Read in BITESO'],
		fr: ['Treize polyanthées dans TEXORO et BITESO', 'Où les écrivains du Siècle d’or pouvaient-ils trouver un mythe, une citation antique ou un exemple ? La collection réunit treize ouvrages, dont l’Officina de Ravisio Textor, la Polyanthea nova et la Filosofía secreta de Juan Pérez de Moya.', 'TEXORO permet de chercher dans les treize ouvrages à la fois. BITESO donne accès aux textes intégraux, avec une traduction espagnole pour chaque paragraphe en latin.', 'Chercher dans TEXORO', 'Lire dans BITESO'],
		pt: ['Treze polianteias no TEXORO e na BITESO', 'Onde podiam os escritores do Século de Ouro encontrar um mito, uma citação clássica ou um exemplo? A coleção reúne treze repertórios, entre os quais a Officina de Ravisio Textor, a Polyanthea nova e a Filosofía secreta de Juan Pérez de Moya.', 'O TEXORO permite pesquisar nas treze obras em simultâneo. Na BITESO pode ler os textos completos, com a tradução castelhana junto de cada parágrafo em latim.', 'Pesquisar no TEXORO', 'Ler na BITESO'],
		it: ['Tredici poliantee in TEXORO e BITESO', 'Dove potevano trovare gli scrittori del Secolo d’oro un mito, una citazione classica o un esempio? La raccolta comprende tredici repertori, fra cui l’Officina di Ravisio Textor, la Polyanthea nova e la Filosofía secreta di Juan Pérez de Moya.', 'In TEXORO puoi cercare in tutte e tredici le opere insieme. In BITESO puoi leggerne i testi integrali, con la traduzione spagnola accanto a ogni paragrafo latino.', 'Cerca in TEXORO', 'Leggi in BITESO'],
		de: ['Dreizehn Polyantheen in TEXORO und BITESO', 'Wo fanden die Autoren des Goldenen Zeitalters Mythen, klassische Zitate und Beispiele? Die Sammlung vereint dreizehn Nachschlagewerke, darunter die Officina von Ravisio Textor, die Polyanthea nova und die Filosofía secreta von Juan Pérez de Moya.', 'Mit TEXORO können Sie alle dreizehn Werke zugleich durchsuchen. In BITESO finden Sie die vollständigen Texte mit einer spanischen Übersetzung zu jedem lateinischen Absatz.', 'In TEXORO suchen', 'In BITESO lesen'],
		zh: ['TEXORO 和 BITESO 新增十三部类书', '黄金时代的作家在哪里查找神话、古典引文和典故？新合集收录了十三部工具书，包括拉维西乌斯·特克斯托的《Officina》、《Polyanthea nova》和胡安·佩雷斯·德·莫亚的《Filosofía secreta》。', '可在 TEXORO 同时检索十三部作品。在 BITESO 阅读全文时，每段拉丁原文旁均附西班牙语译文。', '在 TEXORO 中检索', '在 BITESO 中阅读'],
		ja: ['TEXORO と BITESO にポリアンテア 13 点を追加', '黄金世紀の作家は神話や古典の引用、例話をどこで探したのでしょうか。新しいコレクションにはラウィシウス・テクストルの『Officina』、『Polyanthea nova』、フアン・ペレス・デ・モヤの『Filosofía secreta』など、13 点の参考図書を収録しています。', 'TEXORO では 13 点を一括検索できます。BITESO では全文を閲覧でき、ラテン語の各段落にはスペイン語訳が付いています。', 'TEXORO で検索', 'BITESO で読む'],
		ko: ['TEXORO와 BITESO에 폴리안테아 13종 추가', '황금세기의 작가들은 어디서 신화와 고전 인용문, 예화를 찾았을까요? 새 컬렉션은 라비시우스 텍스토르의 Officina, Polyanthea nova, 후안 페레스 데 모야의 Filosofía secreta 등 참고서 13종을 모았습니다.', 'TEXORO에서 13종을 한꺼번에 검색할 수 있습니다. BITESO에서는 전문을 읽을 수 있으며 라틴어 문단마다 스페인어 번역이 실려 있습니다.', 'TEXORO에서 검색', 'BITESO에서 읽기'],
		ru: ['Тринадцать полиантей в TEXORO и BITESO', 'Где писатели Золотого века могли найти миф, античную цитату или пример? В коллекцию вошло тринадцать справочных изданий, в том числе Officina Равизия Текстора, Polyanthea nova и Filosofía secreta Хуана Переса де Мойи.', 'В TEXORO можно вести поиск сразу по всем тринадцати книгам. В BITESO доступны полные тексты с испанским переводом каждого латинского абзаца.', 'Искать в TEXORO', 'Читать в BITESO'],
		ar: ['ثلاث عشرة موسوعة أدبية في TEXORO وBITESO', 'أين كان كتّاب العصر الذهبي يجدون الأساطير والاقتباسات الكلاسيكية والأمثلة؟ تضمّ المجموعة ثلاث عشرة موسوعة منها Officina لرافيسيوس تكستور وPolyanthea nova وFilosofía secreta لخوان بيريث دي مويا.', 'يمكنك البحث في الكتب الثلاثة عشر معًا في TEXORO وقراءة النصوص الكاملة في BITESO، مع ترجمة إسبانية بجانب كل فقرة لاتينية.', 'البحث في TEXORO', 'القراءة في BITESO']
	} satisfies Record<Locale, [string, string, string, string, string]>;
	const content = $derived(article[locale]);
	const titles = [
		['Officina', '/biteso/officina'],
		['Polyanthea nova', '/biteso/polyanthea-nova'],
		['Filosofía secreta', '/biteso/filosofia-secreta']
	] as const;
</script>

<SeoHead title={labels.title} description={update.title} path={newsPath} />
<div class="grid gap-6">
	<Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: labels.title, preserveLabel: true }]} />
	<h1 data-i18n-skip class="m-0 text-[clamp(1.85rem,3vw,2.4rem)] font-bold leading-[1.12] text-brand-blue-dark">{labels.title}</h1>
	<article data-i18n-skip id={latestNews.id} class="grid gap-6 border-t border-border pt-7 md:grid-cols-[minmax(0,1fr)_26%] md:gap-10 lg:gap-14">
		<div class="min-w-0">
			<time datetime={latestNews.published} class="font-ui text-[0.93rem] font-semibold text-brand-purple">{updateDate}</time>
			<h2 class="mt-2 mb-4 text-[clamp(1.35rem,2.35vw,1.9rem)] leading-tight text-brand-blue-dark">{update.title}</h2>
			<p class="m-0 max-w-[74ch] leading-[1.75]">{update.paragraphs[0]}</p>
			<p class="m-0 max-w-[74ch] leading-[1.75] mt-3">{update.paragraphs[1]}</p>
			<div class="my-5 max-w-[74ch] overflow-x-auto">
				<table class="w-full border-collapse text-right font-ui text-sm tabular-nums">
					<caption class="pb-2 text-left font-semibold text-brand-blue-dark">{update.caption}</caption>
					<thead class="border-b border-brand-blue-dark text-brand-blue-dark">
						<tr>
							{#each update.columns as label}
								<th scope="col" class="whitespace-nowrap px-2 py-2 first:pl-0 first:text-left last:pr-0">{label}</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each totals as [works, words], i}
							<tr class="border-b border-border">
								<th scope="row" class="py-2 text-left font-medium">{update.genres[i]}</th>
								{#each [numbers.format(works), percentages.format(100 * works / 7796) + ' %', numbers.format(words), percentages.format(100 * words / 201110802) + ' %'] as value}
									<td class="whitespace-nowrap px-2 py-2 last:pr-0">{value}</td>
								{/each}
							</tr>
						{/each}
					</tbody>
					<tfoot class="font-bold text-brand-blue-dark">
						<tr>
							<th scope="row" class="py-2 text-left">{update.genres[3]}</th>
							{#each [numbers.format(7796), '100 %', numbers.format(201110802), '100 %'] as value}<td class="whitespace-nowrap px-2 py-2 last:pr-0">{value}</td>{/each}
						</tr>
					</tfoot>
				</table>
			</div>
			<p class="m-0 max-w-[74ch] leading-[1.75] mt-3">{update.paragraphs[2]}</p>
			<div class="mt-6 flex flex-wrap items-center gap-3">
				<InlineActionButton href={localizePath('/texoro', locale)} icon={Search} preloadData="off">{content[3]}</InlineActionButton>
				<InlineActionButton href={localizePath('/biteso', locale)} icon={BookOpen} preloadData="off">{content[4]}</InlineActionButton>
			</div>
		</div>
		<figure class="m-0 w-full max-w-[19rem] self-center justify-self-center">
			<div class="grid grid-cols-2 gap-2">
				{#each [
					['lope_romancero_espiritual_seleccion','lope-romancero-espiritual-seleccion','Romancero espiritual'],
					['pedro_mexia_silva_de_varia_leccion','pedro-mexia-silva-de-varia-leccion','Silva de varia lección'],
					['reina_hechos','reina-hechos','Biblia del Oso'],
					['soto_vida_y_muerte_de_san_blas','soto-vida-y-muerte-de-san-blas','Vida y muerte de san Blas']
				] as item}
					<a href={localizePath('/biteso/' + item[1], locale)} title={item[2]} data-sveltekit-preload-data="off">
						<img class="aspect-[3/4] w-full rounded-md object-cover object-top shadow-soft" alt={item[2]} src={'/facsimiles/NUEVAINCORPORACION_'+item[0]+'/primera_pagina_texto.jpg'} />
					</a>
				{/each}
			</div>
			<figcaption class="mt-3 text-center font-ui text-sm leading-relaxed text-text-soft">{update.images[0]}<br />{update.images[1]}</figcaption>
		</figure>
	</article>
	<article data-i18n-skip id={polyantheasNews.id} class="grid gap-6 border-t border-border pt-7 md:grid-cols-[minmax(0,1fr)_26%] md:gap-10 lg:gap-14">
		<div class="min-w-0">
			<time datetime={polyantheasNews.published} class="font-ui text-[0.93rem] font-semibold text-brand-purple">{date}</time>
			<h2 class="mt-2 mb-4 text-[clamp(1.35rem,2.35vw,1.9rem)] leading-tight text-brand-blue-dark">{content[0]}</h2>
			<p class="m-0 max-w-[74ch] leading-[1.75]">
				{#each content[1].split(/(Officina|Polyanthea nova|Filosofía secreta)/) as part}
					{@const title = titles.find(([name]) => name === part)}
					{#if title}<a class="italic" dir="ltr" lang={part === 'Filosofía secreta' ? 'es' : 'la'} translate="no" href={localizePath(title[1], locale)} data-sveltekit-preload-data="off">{part}</a>{:else}{part}{/if}
				{/each}
			</p>
			<p class="mt-3 mb-0 max-w-[74ch] leading-[1.75]">{content[2]}</p>
			<div class="mt-6 flex flex-wrap items-center gap-3">
				<InlineActionButton href={localizePath(polyantheasNews.href, locale)} icon={BookOpen}>{labels.view}</InlineActionButton>
				<InlineActionButton href={localizePath('/texoro?coleccion=polianteas', locale)} icon={Search} preloadData="off">{content[3]}</InlineActionButton>
			</div>
		</div>
		<figure class="m-0 w-full max-w-[17rem] justify-self-center">
			<a href={localizePath('/biteso/officina', locale)} data-sveltekit-preload-data="off" class="block rounded-md focus-visible:outline-2 focus-visible:outline-offset-4">
				<img width="1000" height="1393" alt="Officina · Ravisio Textor" class="h-auto w-full rounded-md shadow-soft" src="/facsimiles/TEXTOR_Officina/primera_pagina_texto.jpg" />
			</a>
			<figcaption class="mt-3 text-center font-ui text-sm leading-relaxed text-text-soft">
				<bdi dir="ltr" translate="no">Ravisio Textor, <i lang="la">Officina</i> (ca. 1567)</bdi><br />
				<a href={localizePath('/biteso/officina', locale)} data-sveltekit-preload-data="off">{content[4]}</a>
			</figcaption>
		</figure>
	</article>
</div>
