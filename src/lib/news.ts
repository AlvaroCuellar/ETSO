import type { Locale } from './i18n';

export const newsPath = '/novedades';
export const latestNews = {
	id: 'texoro-200-millones',
	href: newsPath,
	published: '2026-12-30T00:00:00+01:00'
};

export const polyantheasNews = {
	id: 'polianteas',
	href: '/texoro/colecciones/polianteas',
	published: '2026-12-15T00:00:00+01:00'
};

export const newsLabels = {
	es: { title: 'Novedades', unread: 'Novedad sin leer', view: 'Ver colección', close: 'Cerrar aviso' },
	en: { title: 'News', unread: 'Unread news', view: 'View collection', close: 'Dismiss announcement' },
	fr: { title: 'Nouveautés', unread: 'Nouveauté non lue', view: 'Voir la collection', close: 'Fermer l’annonce' },
	pt: { title: 'Novidades', unread: 'Novidade por ler', view: 'Ver coleção', close: 'Fechar aviso' },
	it: { title: 'Novità', unread: 'Novità da leggere', view: 'Vedi la raccolta', close: 'Chiudi avviso' },
	de: { title: 'Neuigkeiten', unread: 'Ungelesene Neuigkeit', view: 'Zur Sammlung', close: 'Hinweis schließen' },
	zh: { title: '最新消息', unread: '有未读消息', view: '查看合集', close: '关闭通知' },
	ja: { title: 'お知らせ', unread: '未読のお知らせ', view: 'コレクションを見る', close: 'お知らせを閉じる' },
	ko: { title: '새 소식', unread: '읽지 않은 소식', view: '컬렉션 보기', close: '알림 닫기' },
	ru: { title: 'Новости', unread: 'Непрочитанная новость', view: 'К коллекции', close: 'Закрыть уведомление' },
	ar: { title: 'جديد', unread: 'خبر غير مقروء', view: 'عرض المجموعة', close: 'إغلاق الإشعار' }
} satisfies Record<Locale, { title: string; unread: string; view: string; close: string }>;

export const expansion = {
	es: {
		"title": "TEXORO supera los 200 millones de palabras",
		"read": "Leer noticia",
		"caption": "Distribución del corpus por género",
		"columns": [
			"Género",
			"Obras",
			"% de obras",
			"Palabras",
			"% de palabras"
		],
		"genres": [
			"Prosa",
			"Teatro",
			"Poesía",
			"Total"
		],
		"images": [
			"Cuatro testimonios de la ampliación.",
			"Pulsa en cada imagen para leer la obra."
		],
		"paragraphs": [
			"El estudio del léxico, la identificación de fuentes y el análisis de las relaciones intertextuales entre las obras del Siglo de Oro se benefician de la posibilidad de consultar conjuntamente un amplio repertorio de textos de la época.",
			"Con la incorporación de 4.482 nuevas obras, TEXORO pasa de 61 a más de 200 millones de palabras. El corpus reúne ya 7.796 obras de 2.189 autores y amplía considerablemente su representación de la poesía, la narrativa, la literatura religiosa, los libros de caballerías, las crónicas y los tratados de diversa índole.",
			"La actualización incorpora asimismo 687 nuevas transcripciones a BITESO, donde pueden consultarse los textos íntegros y las imágenes de los testimonios originales."
		]
	},
	en: {
		"title": "TEXORO now contains over 200 million words",
		"read": "Read more",
		"caption": "Corpus by genre",
		"columns": [
			"Genre",
			"Works",
			"% of works",
			"Words",
			"% of words"
		],
		"genres": [
			"Prose",
			"Drama",
			"Poetry",
			"Total"
		],
		"images": [
			"Four sources from the new additions.",
			"Select an image to read the work."
		],
		"paragraphs": [
			"Searching a wide range of Spanish Golden Age texts together helps scholars study vocabulary, identify sources and trace connections between works.",
			"With 4,482 new works, TEXORO has grown from 61 million to over 200 million words. The corpus now contains 7,796 works by 2,189 authors, with substantially broader coverage of poetry, narrative fiction, religious writing, chivalric romances, chronicles and treatises on a variety of subjects.",
			"BITESO also offers 687 new transcriptions, with full texts and images from the original manuscripts and printed editions."
		]
	},
	fr: {
		"title": "TEXORO dépasse les 200 millions de mots",
		"read": "Lire la suite",
		"caption": "Répartition du corpus par genre",
		"columns": [
			"Genre",
			"Œuvres",
			"% des œuvres",
			"Mots",
			"% des mots"
		],
		"genres": [
			"Prose",
			"Théâtre",
			"Poésie",
			"Total"
		],
		"images": [
			"Quatre témoins de cet enrichissement.",
			"Cliquez sur une image pour lire l’œuvre."
		],
		"paragraphs": [
			"La consultation conjointe d’un vaste ensemble de textes du Siècle d’or facilite l’étude du lexique, l’identification des sources et l’analyse des relations intertextuelles entre les œuvres.",
			"Avec 4 482 nouvelles œuvres, TEXORO passe de 61 à plus de 200 millions de mots. Le corpus réunit désormais 7 796 œuvres de 2 189 auteurs. La poésie, la fiction narrative, la littérature religieuse, les romans de chevalerie, les chroniques et les traités de diverses disciplines y sont désormais beaucoup mieux représentés.",
			"BITESO propose également 687 nouvelles transcriptions, avec les textes intégraux et des images des témoins originaux."
		]
	},
	pt: {
		"title": "TEXORO ultrapassa os 200 milhões de palavras",
		"read": "Ler notícia",
		"caption": "Distribuição do corpus por género",
		"columns": [
			"Género",
			"Obras",
			"% de obras",
			"Palavras",
			"% de palavras"
		],
		"genres": [
			"Prosa",
			"Teatro",
			"Poesia",
			"Total"
		],
		"images": [
			"Quatro testemunhos desta ampliação.",
			"Selecione uma imagem para ler a obra."
		],
		"paragraphs": [
			"A consulta conjunta de um vasto repertório de textos do Século de Ouro facilita o estudo do léxico, a identificação de fontes e a análise das relações intertextuais entre as obras.",
			"Com a incorporação de 4 482 novas obras, o TEXORO passa de 61 para mais de 200 milhões de palavras. O corpus reúne já 7 796 obras de 2 189 autores e amplia consideravelmente a representação da poesia, da narrativa, da literatura religiosa, dos livros de cavalarias, das crónicas e dos tratados de diversa índole.",
			"A BITESO disponibiliza também 687 novas transcrições, com os textos integrais e imagens dos testemunhos originais."
		]
	},
	it: {
		"title": "TEXORO supera i 200 milioni di parole",
		"read": "Leggi la notizia",
		"caption": "Distribuzione del corpus per genere",
		"columns": [
			"Genere",
			"Opere",
			"% di opere",
			"Parole",
			"% di parole"
		],
		"genres": [
			"Prosa",
			"Teatro",
			"Poesia",
			"Totale"
		],
		"images": [
			"Quattro testimoni delle nuove acquisizioni.",
			"Seleziona un’immagine per leggere l’opera."
		],
		"paragraphs": [
			"La consultazione congiunta di un ampio repertorio di testi del Secolo d’oro facilita lo studio del lessico, l’individuazione delle fonti e l’analisi dei rapporti intertestuali tra le opere.",
			"Con l’aggiunta di 4.482 opere, TEXORO passa da 61 a oltre 200 milioni di parole. Il corpus comprende ora 7.796 opere di 2.189 autori e amplia notevolmente la rappresentazione della poesia, della narrativa, della letteratura religiosa, dei romanzi cavallereschi, delle cronache e dei trattati di vario genere.",
			"BITESO offre anche 687 nuove trascrizioni, con i testi integrali e immagini dei testimoni originali."
		]
	},
	de: {
		"title": "TEXORO umfasst jetzt über 200 Millionen Wörter",
		"read": "Weiterlesen",
		"caption": "Korpus nach Gattungen",
		"columns": [
			"Gattung",
			"Werke",
			"Anteil Werke",
			"Wörter",
			"Anteil Wörter"
		],
		"genres": [
			"Prosa",
			"Drama",
			"Lyrik",
			"Gesamt"
		],
		"images": [
			"Vier der neu aufgenommenen Textzeugen.",
			"Ein Klick auf das Bild öffnet das Werk."
		],
		"paragraphs": [
			"Die gemeinsame Suche in zahlreichen Texten des spanischen Goldenen Zeitalters erleichtert die Erforschung des Wortschatzes, die Ermittlung von Quellen und die Analyse intertextueller Bezüge.",
			"Mit 4.482 neuen Werken wächst TEXORO von 61 auf über 200 Millionen Wörter. Das Korpus umfasst nun 7.796 Werke von 2.189 Autorinnen und Autoren. Lyrik, Erzählliteratur, religiöse Schriften, Ritterromane, Chroniken und Abhandlungen zu verschiedenen Themen sind jetzt deutlich stärker vertreten.",
			"BITESO bietet zudem 687 neue Transkriptionen mit vollständigen Texten und Abbildungen der Originale."
		]
	},
	zh: {
		"title": "TEXORO 语料库突破两亿词",
		"read": "阅读详情",
		"caption": "按体裁划分的语料库",
		"columns": [
			"体裁",
			"作品数",
			"作品占比",
			"词数",
			"词数占比"
		],
		"genres": [
			"散文",
			"戏剧",
			"诗歌",
			"总计"
		],
		"images": [
			"此次新增的四种文献。",
			"点击图片阅读作品。"
		],
		"paragraphs": [
			"同时检索大量西班牙黄金时代的文本，有助于研究词汇、辨识来源和分析作品之间的互文关系。",
			"此次新增 4,482 部作品，TEXORO 的规模从 6,100 万词增至两亿词以上。语料库现收录 2,189 位作者的 7,796 部作品，诗歌、叙事文学、宗教文学、骑士小说、编年史和各类论著的覆盖范围显著扩大。",
			"BITESO 也新增了 687 份转录文本，可阅读全文并查看原始文献的图像。"
		]
	},
	ja: {
		"title": "TEXORO の収録語数が2億語を突破",
		"read": "記事を読む",
		"caption": "ジャンル別の内訳",
		"columns": [
			"ジャンル",
			"作品数",
			"作品の割合",
			"語数",
			"語数の割合"
		],
		"genres": [
			"散文",
			"演劇",
			"詩",
			"合計"
		],
		"images": [
			"新たに加わった原資料4点。",
			"画像を選ぶと作品を読めます。"
		],
		"paragraphs": [
			"スペイン黄金世紀の多様なテキストを横断的に検索することで、語彙の研究、典拠の特定、作品間の相互テクスト性の分析が容易になります。",
			"今回4,482作品が加わり、TEXORO の収録語数は6,100万語から2億語以上に増えました。現在は2,189人の著者による7,796作品を収録し、詩、物語、宗教文学、騎士道小説、年代記、各種論考が大幅に充実しました。",
			"BITESO にも新たに687点の翻刻が加わり、全文と原資料の画像を閲覧できます。"
		]
	},
	ko: {
		"title": "TEXORO 수록 어휘가 2억 단어를 넘었습니다",
		"read": "기사 읽기",
		"caption": "장르별 구성",
		"columns": [
			"장르",
			"작품 수",
			"작품 비율",
			"단어 수",
			"단어 비율"
		],
		"genres": [
			"산문",
			"희곡",
			"시",
			"합계"
		],
		"images": [
			"새로 추가된 원자료 네 점입니다.",
			"이미지를 선택하면 작품을 읽을 수 있습니다."
		],
		"paragraphs": [
			"스페인 황금시대의 다양한 문헌을 함께 검색하면 어휘를 연구하고 출전을 확인하며 작품 간의 상호텍스트성을 분석하는 데 도움이 됩니다.",
			"이번에 4,482편을 추가하면서 TEXORO의 규모가 6,100만 단어에서 2억 단어 이상으로 늘었습니다. 현재 작가 2,189명의 작품 7,796편을 수록하고 있으며 시, 서사 문학, 종교 문학, 기사 소설, 연대기와 다양한 분야의 논저가 대폭 늘었습니다.",
			"BITESO에도 전사본 687편이 새로 추가되어 전문과 원자료 이미지를 볼 수 있습니다."
		]
	},
	ru: {
		"title": "В TEXORO теперь более 200 миллионов слов",
		"read": "Читать новость",
		"caption": "Состав корпуса по жанрам",
		"columns": [
			"Жанр",
			"Произведения",
			"Доля произведений",
			"Слова",
			"Доля слов"
		],
		"genres": [
			"Проза",
			"Драматургия",
			"Поэзия",
			"Всего"
		],
		"images": [
			"Четыре новых источника.",
			"Нажмите на изображение, чтобы прочитать произведение."
		],
		"paragraphs": [
			"Поиск по широкому кругу текстов испанского Золотого века облегчает изучение лексики, установление источников и анализ интертекстуальных связей между произведениями.",
			"Благодаря добавлению 4 482 произведений объём TEXORO вырос с 61 миллиона до более чем 200 миллионов слов. Корпус включает 7 796 произведений 2 189 авторов. В нём значительно шире представлены поэзия, повествовательная и религиозная литература, рыцарские романы, хроники и трактаты на разные темы.",
			"В BITESO также добавлено 687 транскрипций с полными текстами и изображениями оригиналов."
		]
	},
	ar: {
		"title": "يتجاوز رصيد TEXORO مئتي مليون كلمة",
		"read": "اقرأ الخبر",
		"caption": "توزيع المدونة حسب الجنس الأدبي",
		"columns": [
			"الجنس الأدبي",
			"الأعمال",
			"نسبة الأعمال",
			"الكلمات",
			"نسبة الكلمات"
		],
		"genres": [
			"النثر",
			"المسرح",
			"الشعر",
			"المجموع"
		],
		"images": [
			"أربعة شواهد من الإضافات الجديدة.",
			"اضغط على الصورة لقراءة العمل."
		],
		"paragraphs": [
			"يُيسّر البحث في مجموعة واسعة من نصوص العصر الذهبي الإسباني دراسة المفردات وتحديد المصادر وتحليل علاقات التناص بين الأعمال.",
			"بإضافة 4,482 عملاً جديداً، ارتفع رصيد TEXORO من 61 مليون كلمة إلى أكثر من 200 مليون كلمة. وتضم المدونة الآن 7,796 عملاً من تأليف 2,189 مؤلفاً، واتسعت فيها تغطية الشعر والسرد والأدب الديني وروايات الفروسية والحوليات والرسائل في شتى المجالات.",
			"أضيف إلى BITESO أيضاً 687 نصاً منسوخاً يمكن قراءتها كاملة والاطلاع على صور من الأصول."
		]
	},
} satisfies Record<Locale, { title: string; read: string; caption: string; columns: string[]; genres: string[]; images: string[]; paragraphs: string[] }>;
