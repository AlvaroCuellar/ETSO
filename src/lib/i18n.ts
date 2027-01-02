import { interfaceMessages } from '$lib/i18n-messages';
import { exampleTranslations } from '$lib/i18n-examples';
import { SITE_URL, SITE_NAME, DEFAULT_SEO_DESCRIPTION, TEXORO_SEO_TITLE, TEXORO_SEO_DESCRIPTION } from '$lib/seo';
import { esToAr, esToDe, esToIt, esToJa, esToKo, esToPt, esToRu, esToZh } from '$lib/i18n-extra';
import { completeCopyTranslations } from '$lib/i18n-copy';
import { newsLabels, newsPath } from '$lib/news';

export const DEFAULT_LOCALE = 'es';
export const SUPPORTED_LOCALES = ['es', 'en', 'fr', 'pt', 'it', 'de', 'zh', 'ja', 'ko', 'ru', 'ar'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export interface LocalePath {
	locale: Locale;
	pathname: string;
}

export interface NavItem {
	href: string;
	label: string;
}

export interface UiTranslations {
	localeName: string;
	nav: {
		primaryLabel: string;
		mobileLabel: string;
		moreInfo: string;
		openMenu: string;
		closeMenu: string;
		languageSelector: string;
		switchToLanguage: string;
		items: NavItem[];
		infoItems: NavItem[];
	};
	footer: {
		navigation: string;
		information: string;
		mainFunding: string;
		complementarySupport: string;
		direction: string;
		contentLicenses: string;
		privacy: string;
		and: string;
		webDevelopment: string;
	};
	seo: {
		siteName: string;
		defaultDescription: string;
	};
}

const navHrefs = {
	authorshipExam: '/examen-autorias',
	texoro: '/texoro',
	biteso: '/biteso',
	summaries: '/resumenes',
	network: '/red-obras',
	openScience: '/open-science',
	citation: '/como-citarnos',
	impact: '/repercusion',
	api: '/api',
	transcriptions: '/transcripciones-automaticas',
	team: '/equipo',
	contact: '/contacto'
} as const;

const seoCopyByLocale: Record<Locale, { texoroTitle: string; texoroDescription: string; defaultDescription: string; summaryLoadError: string }> = {
	es: {
		texoroTitle: "TEXORO: búsquedas en teatro, prosa y poesía del Siglo de Oro",
		texoroDescription: "Busca palabras, frases y patrones en obras de teatro, prosa y poesía del Siglo de Oro. Filtra por título, género y autor en TEXORO.",
		defaultDescription: "ETSO ofrece análisis de autoría teatral, búsquedas en teatro, prosa y poesía del Siglo de Oro con TEXORO, BITESO y resúmenes automáticos.",
		summaryLoadError: "No se pudo cargar el resumen. Inténtalo de nuevo más tarde."
	},
	en: {
		texoroTitle: "TEXORO: Search Spanish Golden Age drama, prose and poetry",
		texoroDescription: "Search for words, phrases and patterns in Spanish Golden Age drama, prose and poetry. Filter by title, genre and author in TEXORO.",
		defaultDescription: "ETSO offers authorship analysis for plays, TEXORO searches of Spanish Golden Age drama, prose and poetry, the BITESO library and automatically generated summaries.",
		summaryLoadError: "The summary could not be loaded. Please try again later."
	},
	fr: {
		texoroTitle: "TEXORO : recherche dans le théâtre, la prose et la poésie du Siècle d’or",
		texoroDescription: "Recherchez des mots, expressions et motifs dans le théâtre, la prose et la poésie du Siècle d’or espagnol. Filtrez par titre, genre et auteur dans TEXORO.",
		defaultDescription: "ETSO propose des analyses d’attribution des œuvres théâtrales, des recherches avec TEXORO dans le théâtre, la prose et la poésie du Siècle d’or, ainsi que BITESO et des résumés automatiques.",
		summaryLoadError: "Le résumé n’a pas pu être chargé. Réessayez plus tard."
	},
	pt: {
		texoroTitle: "TEXORO: pesquisa em teatro, prosa e poesia do Século de Ouro",
		texoroDescription: "Pesquise palavras, frases e padrões em teatro, prosa e poesia do Século de Ouro espanhol. Filtre por título, gênero e autor no TEXORO.",
		defaultDescription: "ETSO oferece análise de autoria teatral, pesquisas em teatro, prosa e poesia do Século de Ouro com TEXORO, BITESO e resumos automáticos.",
		summaryLoadError: "Não foi possível carregar o resumo. Tente novamente mais tarde."
	},
	it: {
		texoroTitle: "TEXORO: ricerca nel teatro, nella prosa e nella poesia del Secolo d’Oro",
		texoroDescription: "Cerca parole, frasi e schemi nel teatro, nella prosa e nella poesia del Secolo d’Oro spagnolo. Filtra per titolo, genere e autore in TEXORO.",
		defaultDescription: "ETSO offre analisi per l’attribuzione delle opere teatrali, ricerche nel teatro, nella prosa e nella poesia del Secolo d’Oro con TEXORO, BITESO e riassunti automatici.",
		summaryLoadError: "Impossibile caricare il riassunto. Riprova più tardi."
	},
	de: {
		texoroTitle: "TEXORO: Textsuche in Theater, Prosa und Lyrik des Siglo de Oro",
		texoroDescription: "Suchen Sie in Theaterstücken, Prosatexten und Gedichten des Siglo de Oro nach Wörtern, Wortfolgen und Mustern. Filtern Sie in TEXORO nach Titel, Gattung und Autor.",
		defaultDescription: "ETSO bietet Autorschaftsanalysen für Theaterstücke, Textsuche in Theater, Prosa und Lyrik des Siglo de Oro mit TEXORO, BITESO und automatische Zusammenfassungen.",
		summaryLoadError: "Die Zusammenfassung konnte nicht geladen werden. Bitte später erneut versuchen."
	},
	zh: {
		texoroTitle: "TEXORO：检索西班牙黄金时代的戏剧、散文和诗歌",
		texoroDescription: "在 TEXORO 中搜索西班牙黄金时代戏剧、散文和诗歌中的词语、短语和模式，并按标题、体裁和作者筛选。",
		defaultDescription: "ETSO 提供戏剧作者归属分析、BITESO 和自动生成的摘要，还可通过 TEXORO 检索西班牙黄金时代的戏剧、散文和诗歌。",
		summaryLoadError: "无法加载摘要。请稍后重试。"
	},
	ja: {
		texoroTitle: "TEXORO：スペイン黄金世紀の演劇・散文・詩のテキスト検索",
		texoroDescription: "TEXOROでスペイン黄金世紀の演劇・散文・詩の単語、フレーズ、パターンを検索し、作品名、ジャンル、作者で絞り込めます。",
		defaultDescription: "ETSOは劇作品の作者帰属分析、TEXOROによるスペイン黄金世紀の演劇・散文・詩の検索、BITESO、自動要約を提供します。",
		summaryLoadError: "要約を読み込めませんでした。後でもう一度お試しください。"
	},
	ko: {
		texoroTitle: "TEXORO: 스페인 황금세기 희곡·산문·시 검색",
		texoroDescription: "TEXORO에서 스페인 황금세기 희곡·산문·시의 단어, 구절, 패턴을 검색하고 제목, 장르, 저자로 필터링하세요.",
		defaultDescription: "ETSO는 희곡의 저자 귀속 분석, TEXORO를 통한 스페인 황금세기 희곡·산문·시 검색, BITESO와 자동 요약을 제공합니다.",
		summaryLoadError: "요약을 불러오지 못했습니다. 나중에 다시 시도해 주세요."
	},
	ru: {
		texoroTitle: "TEXORO: поиск по драматургии, прозе и поэзии Золотого века",
		texoroDescription: "Ищите слова, фразы и шаблоны в драматургии, прозе и поэзии испанского Золотого века. Фильтруйте результаты в TEXORO по названию, жанру и автору.",
		defaultDescription: "ETSO предлагает анализ авторства пьес, поиск по драматургии, прозе и поэзии испанского Золотого века в TEXORO, библиотеку BITESO и автоматически составленные краткие содержания произведений.",
		summaryLoadError: "Не удалось загрузить краткое содержание. Повторите попытку позже."
	},
	ar: {
		texoroTitle: "TEXORO: بحث في مسرح العصر الذهبي الإسباني ونثره وشعره",
		texoroDescription: "ابحث عن كلمات وعبارات وأنماط في مسرح العصر الذهبي الإسباني ونثره وشعره، وصفِّ النتائج حسب العنوان والنوع والمؤلف في TEXORO.",
		defaultDescription: "يتيح مشروع ETSO تحليل نسبة المسرحيات إلى مؤلفيها والبحث في مسرح العصر الذهبي الإسباني ونثره وشعره عبر TEXORO، كما يوفّر مكتبة BITESO وملخّصات آلية.",
		summaryLoadError: "تعذر تحميل الملخص. حاول مرة أخرى لاحقًا."
	},
};

export const uiTranslations: Record<Locale, UiTranslations> = {
	es: {
		localeName: 'Español',
		nav: {
			primaryLabel: 'Navegación principal',
			mobileLabel: 'Navegación principal móvil',
			moreInfo: 'Más información',
			openMenu: 'Abrir menú principal',
			closeMenu: 'Cerrar menú principal',
			languageSelector: 'Selector de idioma',
			switchToLanguage: 'Cambiar a',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: 'Resúmenes' },
				{ href: navHrefs.network, label: 'Red 3D' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: 'Cómo citarnos' }
			],
			infoItems: [
				{ href: navHrefs.team, label: 'Equipo' },
				{ href: navHrefs.transcriptions, label: 'Transcripciones automáticas' },
				{ href: navHrefs.impact, label: 'Repercusión' },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: 'Contacto' }
			]
		},
		footer: {
			navigation: 'Navegación',
			information: 'Información',
			mainFunding: 'Esta página web ha sido desarrollada gracias a la financiación principal de:',
			complementarySupport: 'Con el apoyo complementario de:',
			direction: 'Dirección:',
			contentLicenses: 'Licencias de contenido',
			privacy: 'privacidad',
			and: 'y',
			webDevelopment: 'Desarrollado por'
		},
		seo: {
			siteName: 'ETSO: Estilometría aplicada al Teatro del Siglo de Oro',
			defaultDescription: seoCopyByLocale.es.defaultDescription
		}
	},
	en: {
		localeName: 'English',
		nav: {
			primaryLabel: 'Main navigation',
			mobileLabel: 'Mobile main navigation',
			moreInfo: 'More information',
			openMenu: 'Open main menu',
			closeMenu: 'Close main menu',
			languageSelector: 'Language selector',
			switchToLanguage: 'Switch to',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: 'Summaries' },
				{ href: navHrefs.network, label: '3D network' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: 'How to cite us' }
			],
			infoItems: [
				{ href: navHrefs.team, label: 'Team' },
				{ href: navHrefs.transcriptions, label: 'Automatic transcriptions' },
				{ href: navHrefs.impact, label: 'Impact' },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: 'Contact' }
			]
		},
		footer: {
			navigation: 'Navigation',
			information: 'Information',
			mainFunding: "Primary funding for the development of this website was provided by:",
			complementarySupport: 'With complementary support from:',
			direction: "Directed by:",
			contentLicenses: 'Content licenses',
			privacy: 'privacy',
			and: 'and',
			webDevelopment: 'Developed by'
		},
		seo: {
			siteName: 'ETSO: Stylometry Applied to Golden Age Theatre',
			defaultDescription: seoCopyByLocale.en.defaultDescription
		}
	},
	fr: {
		localeName: 'Français',
		nav: {
			primaryLabel: 'Navigation principale',
			mobileLabel: 'Navigation principale mobile',
			moreInfo: "Plus d’informations",
			openMenu: 'Ouvrir le menu principal',
			closeMenu: 'Fermer le menu principal',
			languageSelector: 'Sélecteur de langue',
			switchToLanguage: 'Passer en',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: 'Résumés' },
				{ href: navHrefs.network, label: 'Réseau 3D' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: 'Comment nous citer' }
			],
			infoItems: [
				{ href: navHrefs.team, label: 'Équipe' },
				{ href: navHrefs.transcriptions, label: 'Transcriptions automatiques' },
				{ href: navHrefs.impact, label: 'Retombées' },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: 'Contact' }
			]
		},
		footer: {
			navigation: 'Navigation',
			information: 'Information',
			mainFunding: 'Ce site a été développé grâce au financement principal de :',
			complementarySupport: 'Avec le soutien complémentaire de :',
			direction: 'Direction :',
			contentLicenses: 'Licences de contenu',
			privacy: 'confidentialité',
			and: 'et',
			webDevelopment: 'Développement web :'
		},
		seo: {
			siteName: 'ETSO : Stylométrie appliquée au théâtre du Siècle d’or',
			defaultDescription: seoCopyByLocale.fr.defaultDescription
		}
	},
	pt: {
		localeName: 'Português',
		nav: {
			primaryLabel: 'Navegação principal',
			mobileLabel: 'Navegação principal móvel',
			moreInfo: 'Mais informações',
			openMenu: 'Abrir menu principal',
			closeMenu: 'Fechar menu principal',
			languageSelector: 'Seletor de idioma',
			switchToLanguage: 'Mudar para',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: 'Resumos' },
				{ href: navHrefs.network, label: 'Rede 3D' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: 'Como nos citar' }
			],
			infoItems: [
				{ href: navHrefs.team, label: 'Equipe' },
				{ href: navHrefs.transcriptions, label: 'Transcrições automáticas' },
				{ href: navHrefs.impact, label: 'Repercussão' },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: 'Contato' }
			]
		},
		footer: {
			navigation: 'Navegação',
			information: 'Informação',
			mainFunding: 'Este site foi desenvolvido graças ao financiamento principal de:',
			complementarySupport: 'Com o apoio complementar de:',
			direction: 'Direção:',
			contentLicenses: 'Licenças de conteúdo',
			privacy: 'privacidade',
			and: 'e',
			webDevelopment: 'Desenvolvimento web:'
		},
		seo: {
			siteName: 'ETSO: Estilometria aplicada ao teatro do Século de Ouro espanhol',
			defaultDescription: seoCopyByLocale.pt.defaultDescription
		}
	},
	it: {
		localeName: 'Italiano',
		nav: {
			primaryLabel: 'Navigazione principale',
			mobileLabel: 'Navigazione principale mobile',
			moreInfo: 'Maggiori informazioni',
			openMenu: 'Apri il menu principale',
			closeMenu: 'Chiudi il menu principale',
			languageSelector: 'Selettore della lingua',
			switchToLanguage: 'Passa a',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: 'Riassunti' },
				{ href: navHrefs.network, label: 'Rete 3D' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: 'Come citarci' }
			],
			infoItems: [
				{ href: navHrefs.team, label: 'Team' },
				{ href: navHrefs.transcriptions, label: 'Trascrizioni automatiche' },
				{ href: navHrefs.impact, label: "Impatto" },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: "Contatti" }
			]
		},
		footer: {
			navigation: 'Navigazione',
			information: 'Informazioni',
			mainFunding: 'Questo sito è stato sviluppato grazie al finanziamento principale di:',
			complementarySupport: 'Con il sostegno complementare di:',
			direction: 'Direzione:',
			contentLicenses: 'Licenze dei contenuti',
			privacy: 'privacy',
			and: 'e',
			webDevelopment: 'Sviluppo web:'
		},
		seo: {
			siteName: 'ETSO: stilometria applicata al teatro del Secolo d’Oro spagnolo',
			defaultDescription: seoCopyByLocale.it.defaultDescription
		}
	},
	de: {
		localeName: 'Deutsch',
		nav: {
			primaryLabel: 'Hauptnavigation',
			mobileLabel: 'Mobile Hauptnavigation',
			moreInfo: 'Weitere Informationen',
			openMenu: 'Hauptmenü öffnen',
			closeMenu: 'Hauptmenü schließen',
			languageSelector: 'Sprachauswahl',
			switchToLanguage: 'Wechseln zu',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: 'Zusammenfassungen' },
				{ href: navHrefs.network, label: '3D-Netzwerk' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: 'Zitierweise' }
			],
			infoItems: [
				{ href: navHrefs.team, label: 'Team' },
				{ href: navHrefs.transcriptions, label: 'Automatische Transkriptionen' },
				{ href: navHrefs.impact, label: "Resonanz" },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: 'Kontakt' }
			]
		},
		footer: {
			navigation: 'Navigation',
			information: 'Information',
			mainFunding: 'Diese Website wurde mit der Hauptfinanzierung entwickelt von:',
			complementarySupport: 'Mit ergänzender Unterstützung von:',
			direction: 'Leitung:',
			contentLicenses: 'Inhaltslizenzen',
			privacy: 'Datenschutz',
			and: 'und',
			webDevelopment: 'Webentwicklung:'
		},
		seo: {
			siteName: 'ETSO: Stilometrie angewandt auf das Theater des spanischen Siglo de Oro',
			defaultDescription: seoCopyByLocale.de.defaultDescription
		}
	},
	zh: {
		localeName: '中文',
		nav: {
			primaryLabel: '主导航',
			mobileLabel: '移动端主导航',
			moreInfo: '更多信息',
			openMenu: '打开主菜单',
			closeMenu: '关闭主菜单',
			languageSelector: '语言选择器',
			switchToLanguage: '切换到',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: '摘要' },
				{ href: navHrefs.network, label: '3D网络' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: '引用方式' }
			],
			infoItems: [
				{ href: navHrefs.team, label: '团队' },
				{ href: navHrefs.transcriptions, label: '自动转录' },
				{ href: navHrefs.impact, label: '影响' },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: '联系' }
			]
		},
		footer: {
			navigation: '导航',
			information: '信息',
			mainFunding: '本网站主要由以下项目资助开发：',
			complementarySupport: '并得到以下机构的补充支持：',
			direction: '负责人：',
			contentLicenses: '内容许可',
			privacy: '隐私',
			and: '和',
			webDevelopment: '网站开发：'
		},
		seo: {
			siteName: 'ETSO：应用于西班牙黄金时代戏剧的文体计量学',
			defaultDescription: seoCopyByLocale.zh.defaultDescription
		}
	},
	ja: {
		localeName: '日本語',
		nav: {
			primaryLabel: 'メインナビゲーション',
			mobileLabel: 'モバイルメインナビゲーション',
			moreInfo: '詳細情報',
			openMenu: 'メインメニューを開く',
			closeMenu: 'メインメニューを閉じる',
			languageSelector: '言語セレクター',
			switchToLanguage: '切り替え先',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: '要約' },
				{ href: navHrefs.network, label: '3Dネットワーク' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: '引用方法' }
			],
			infoItems: [
				{ href: navHrefs.team, label: 'チーム' },
				{ href: navHrefs.transcriptions, label: '自動転写' },
				{ href: navHrefs.impact, label: '反響' },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: 'お問い合わせ' }
			]
		},
		footer: {
			navigation: 'ナビゲーション',
			information: '情報',
			mainFunding: 'このウェブサイトは主に以下の資金により開発されました：',
			complementarySupport: '以下の追加支援を受けています：',
			direction: '代表：',
			contentLicenses: 'コンテンツのライセンス',
			privacy: '個人情報保護',
			and: 'と',
			webDevelopment: 'ウェブ開発：'
		},
		seo: {
			siteName: 'ETSO：スペイン黄金世紀演劇に応用した文体計量分析',
			defaultDescription: seoCopyByLocale.ja.defaultDescription
		}
	},
	ko: {
		localeName: '한국어',
		nav: {
			primaryLabel: '기본 탐색',
			mobileLabel: '모바일 기본 탐색',
			moreInfo: '자세한 정보',
			openMenu: '기본 메뉴 열기',
			closeMenu: '기본 메뉴 닫기',
			languageSelector: '언어 선택기',
			switchToLanguage: '전환',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: '요약' },
				{ href: navHrefs.network, label: '3D 네트워크' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: '인용 방법' }
			],
			infoItems: [
				{ href: navHrefs.team, label: '팀' },
				{ href: navHrefs.transcriptions, label: '자동 전사' },
				{ href: navHrefs.impact, label: '반향' },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: '문의' }
			]
		},
		footer: {
			navigation: '탐색',
			information: '정보',
			mainFunding: '이 웹사이트는 주로 다음 지원으로 개발되었습니다:',
			complementarySupport: '추가 지원:',
			direction: '책임자:',
			contentLicenses: '콘텐츠 라이선스',
			privacy: '개인정보',
			and: '및',
			webDevelopment: '웹 개발:'
		},
		seo: {
			siteName: 'ETSO: 스페인 황금세기 연극에 적용한 문체계량학',
			defaultDescription: seoCopyByLocale.ko.defaultDescription
		}
	},
	ru: {
		localeName: 'Русский',
		nav: {
			primaryLabel: 'Основная навигация',
			mobileLabel: 'Основная мобильная навигация',
			moreInfo: 'Подробнее',
			openMenu: 'Открыть главное меню',
			closeMenu: 'Закрыть главное меню',
			languageSelector: 'Выбор языка',
			switchToLanguage: 'Перейти на',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: 'Аннотации' },
				{ href: navHrefs.network, label: '3D-сеть' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: "Как нас цитировать" }
			],
			infoItems: [
				{ href: navHrefs.team, label: 'Команда' },
				{ href: navHrefs.transcriptions, label: 'Автоматические транскрипции' },
				{ href: navHrefs.impact, label: "Отклики на проект" },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: 'Контакты' }
			]
		},
		footer: {
			navigation: 'Навигация',
			information: 'Информация',
			mainFunding: 'Этот сайт был разработан при основной финансовой поддержке:',
			complementarySupport: 'При дополнительной поддержке:',
			direction: 'Руководство:',
			contentLicenses: 'Лицензии на контент',
			privacy: 'конфиденциальность',
			and: 'и',
			webDevelopment: 'Веб-разработка:'
		},
		seo: {
			siteName: 'ETSO: стилометрия применительно к театру испанского Золотого века',
			defaultDescription: seoCopyByLocale.ru.defaultDescription
		}
	},
	ar: {
		localeName: 'العربية',
		nav: {
			primaryLabel: 'التنقل الرئيسي',
			mobileLabel: 'التنقل الرئيسي للهاتف',
			moreInfo: 'مزيد من المعلومات',
			openMenu: 'فتح القائمة الرئيسية',
			closeMenu: 'إغلاق القائمة الرئيسية',
			languageSelector: 'اختيار اللغة',
			switchToLanguage: 'التبديل إلى',
			items: [
				{ href: navHrefs.authorshipExam, label: 'Examen de autorías' },
				{ href: navHrefs.texoro, label: 'TEXORO' },
				{ href: navHrefs.biteso, label: 'BITESO' },
				{ href: navHrefs.summaries, label: 'الملخصات' },
				{ href: navHrefs.network, label: 'الشبكة ثلاثية الأبعاد' },
				{ href: navHrefs.openScience, label: 'Open Science' },
				{ href: navHrefs.citation, label: 'كيفية الاستشهاد بنا' }
			],
			infoItems: [
				{ href: navHrefs.team, label: 'الفريق' },
				{ href: navHrefs.transcriptions, label: 'النسخ الآلي' },
				{ href: navHrefs.impact, label: 'الأثر' },
				{ href: navHrefs.api, label: 'API' },
				{ href: navHrefs.contact, label: 'التواصل' }
			]
		},
		footer: {
			navigation: 'التنقل',
			information: 'معلومات',
			mainFunding: 'طُوّر هذا الموقع بفضل التمويل الرئيسي من:',
			complementarySupport: 'وبدعم تكميلي من:',
			direction: 'الإدارة:',
			contentLicenses: 'تراخيص المحتوى',
			privacy: 'الخصوصية',
			and: 'و',
			webDevelopment: 'تطوير الويب:'
		},
		seo: {
			siteName: 'ETSO: القياس الأسلوبي المطبّق على مسرح العصر الذهبي الإسباني',
			defaultDescription: seoCopyByLocale.ar.defaultDescription
		}
	}
};

const esToEn: Record<string, string> = {
	'ETSO: Estilometría aplicada al Teatro del Siglo de Oro': 'ETSO: Stylometry Applied to Golden Age Theatre',
	'Inicio': 'Home',
	'Más información': 'More information',
	'Examen de autorías': 'Examen de autorías',
	'Análisis estilométrico de obras teatrales del Siglo de Oro': 'Stylometric analysis of Golden Age plays',
	'Obras': 'Works',
	'Autores': 'Authors',
	'Dramaturgos': 'Playwrights',
	'Resúmenes': 'Summaries',
	'Resumen': 'Summary',
	'Resumen automático': 'Automatic summary',
	'Resumen automático breve': 'Short automatic summary',
	'Resumen automático amplio': 'Extended automatic summary',
	'Resúmenes automáticos': 'Automatic summaries',
	'Red estilométrica': 'Stylometric network',
	'Red de obras (BETA)': 'Works network (BETA)',
	'Red 3D': '3D network',
	'Cómo citarnos': 'How to cite us',
	'Transcripciones automáticas': 'Automatic transcriptions',
	'Equipo': 'Team',
	'Contacto': 'Contact',
	'Derechos y licencias': 'Rights and licenses',
	'Política de privacidad': 'Privacy policy',
	'Acceso restringido': 'Restricted access',
	'Ficha de obra': 'Work record',
	'Ficha de autor': 'Author record',
	'Texto digital': 'Digital text',
	'Informe': 'Report',
	'Informe estilométrico': 'Stylometric report',
	'Descarga informe': 'Download report',
	'Descargar XLSX': 'Download XLSX',
	'Descargar BibTeX': 'Download BibTeX',
	'Descargar todas las referencias en BibTeX': 'Download all references in BibTeX',
	'Descargar TXT': 'Download TXT',
	'Descargar texto en TXT': 'Download text as TXT',
	'Descargar': 'Download',
	'Opciones de descarga': 'Download options',
	'TEI completo': 'Full TEI',
	'TXT con didascalias': 'TXT with stage directions',
	'TXT solo con versos': "TXT with lines of verse only",
	'Descargar resumen en TXT': 'Download summary as TXT',
	'Descargar datos del informe en XLSX': 'Download report data as XLSX',
	'Atribución de autoría': 'Authorship attribution',
	'Atribución tradicional': 'Traditional attribution',
	'Atribución estilométrica': 'Stylometric attribution',
	'Género': 'Genre',
	'Procedencia': 'Source',
	'Obras más cercanas': 'Closest works',
	'Resultados': 'Results',
	'Resultados de búsqueda': 'Search results',
	'Referencias': 'References',
	'Recursos': 'Resources',
	'Referencias bibliográficas recomendadas para citar ETSO, TEXORO, CETSO y los recursos del proyecto.':
		'Recommended bibliographic references for citing ETSO, TEXORO, CETSO, and the project resources.',
	'Para poder seguir nuestra labor es importante que el trabajo del proyecto sea citado. Por favor, incluye en la bibliografía alguna de estas referencias si el portal te ha ayudado en tu investigación.':
		'To help us continue our work, it is important that the project be cited. Please include one of these references in your bibliography if the portal has helped you in your research.',
	'Esta página recoge una selección de trabajos que hacen uso de los resultados, recursos y materiales del proyecto ETSO. Incluye referencias vinculadas con la estilometría, la atribución de autoría, la transcripción automática, TEXORO y otros desarrollos derivados o relacionados con el proyecto.':
		'This page brings together a selection of works that make use of the results, resources, and materials of the ETSO project. It includes references related to stylometry, authorship attribution, automatic transcription, TEXORO, and other developments derived from or connected with the project.',
	'referencias seleccionadas': 'selected references',
	'Para entender los procesos aquí seguidos, puedes consultar:':
		'To understand the processes followed here, you can consult:',
	'Se puede obtener más información sobre cómo trabaja ETSO en las tareas de atribución de obras dramáticas del Siglo de Oro en:':
		"For more information on ETSO’s approach to authorship attribution for Golden Age plays, see:",
	'Proyecto': 'Project',
	'Algunos trabajos': 'Selected publications',
	'Nuestros trabajos': 'Our publications',
	'Trabajos relacionados con el proyecto': 'Project-related works',
	'Selección de trabajos de otros investigadores relacionados con ETSO, TEXORO, la estilometría, la transcripción automática y el teatro del Siglo de Oro.':
		'Selection of works by other researchers related to ETSO, TEXORO, stylometry, automatic transcription, and Spanish Golden Age theatre.',
	'Modelos para la transcripción automática': 'Automatic transcription models',
	'Cita sugerida': 'Suggested citation',
	'Notas': 'Notes',
	'Trabajos relacionados con este informe': "Publications related to this report",
	'Copiar cita': 'Copy citation',
	'Cita copiada.': 'Citation copied.',
	'No hay cita disponible.': 'No citation available.',
	'No se pudo copiar.': 'Could not copy.',
	'No se pudo copiar automáticamente.': 'Could not copy automatically.',
	'Aviso': 'Notice',
	'Licencia': 'License',
	'Licencias de contenido': 'Content licenses',
	'privacidad': 'privacy',
	'Desarrollo web:': 'Web development:',
	'Navegación': 'Navigation',
	'Información': 'Information',
	'Dirección:': "Directed by:",
	'Buscar': 'Search',
	'Cargando...': 'Loading...',
	'Acceder': 'Open',
	'Ver diapositiva anterior': 'Previous slide',
	'Ver diapositiva siguiente': 'Next slide',
	'Ir a la diapositiva': 'Go to slide',
	'Secciones destacadas de ETSO': 'Featured ETSO sections',
	'Carrusel de secciones destacadas': 'Featured sections carousel',
	'Buscando': 'Searching',
	'Preparando resultados': 'Preparing results',
	'Buscar en Examen de autorías': "Search in Examen de autorías",
	'Filtra las obras del corpus por título, género, atribuciones, estado textual y fecha de incorporación.':
		'Filter the works in the corpus by title, genre, attributions, textual status, and date added.',
	'Para combinar varios términos o buscar cercanías, abre la búsqueda avanzada.':
		'To combine several terms or search by proximity, open advanced search.',
	'Búsqueda avanzada': 'Advanced search',
	'Búsqueda básica': 'Basic search',
	'Uso del buscador textual y de sus opciones avanzadas.': 'How to use the text search engine and its advanced options.',
	'Qué hace el buscador': 'What the search engine does',
	'TEXORO busca palabras, frases exactas y patrones en el corpus. Primero localiza obras candidatas con índices de búsqueda y, cuando hace falta, verifica los textos para confirmar coincidencias y preparar contextos de lectura.':
		"TEXORO searches the corpus for words, exact phrases, and patterns. It first uses search indexes to identify candidate works and, when needed, checks the texts to confirm matches and show them in context.",
	'Hemos generado resúmenes automáticos de las obras incluidas en la base de datos de ETSO. Estos textos ofrecen una primera orientación sobre el argumento y el contenido de cada obra, aunque deben entenderse como una ayuda inicial y no como sustituto de la lectura ni del análisis filológico.':
		"We have automatically generated summaries of the works in the ETSO database. These summaries give an overview of each work’s plot and content. They are intended as a starting point and cannot replace reading the text or conducting a philological analysis.",
	'Puedes acceder al resumen de cada obra desde este listado o desde la ficha individual de la obra, clicando en el acceso al resumen automático.':
		"To read the summary of each work, click the automatic summary link in this list or on the work’s individual page.",
	'Buscar en los resúmenes': 'Search the summaries',
	'Escribe al menos dos caracteres y pulsa Enter.': 'Enter at least two characters and press Enter.',
	'Buscando resúmenes... La primera búsqueda puede tardar un poco.':
		'Searching summaries... The first search may take a moment.',
	'No hay resúmenes que contengan esas palabras.': 'No summaries contain those words.',
	'Buscar obra por título': "Search for a work by title",
	'No hay obras que coincidan con la búsqueda.': 'No works match the search.',
	'Buscar por título': 'Search by title',
	'Filtrar por género': 'Filter by genre',
	'Todos los géneros': 'All genres',
	'Título': 'Title',
	'Texto empleado': 'Text used',
	'Estado del texto': 'Text status',
	'Fecha de adición o modificación': 'Date added or modified',
	'Fecha de adición o modificación (desde)': 'Date added or modified (from)',
	'Fecha de adición o modificación (hasta)': 'Date added or modified (to)',
	'Texto': 'Text',
	'Acceso al texto': 'Text access',
	'Leer texto': 'Read text',
	'No hay acceso al texto disponible para esta obra.': "The text of this work is unavailable.",
	'No hay información de autoría disponible.': 'No authorship information is available.',
	'No apunta hacia ningún autor': 'Does not point to any author',
	'El análisis no apunta hacia ningún autor': 'The analysis does not point to any author',
	'No concluyente': 'Inconclusive',
	'Segura': 'Secure',
	'Probable': 'Probable',
	'Posible': 'Possible',
	'Sin datos': 'No data',
	'Desconocido': 'Unknown author',
	'No disponible': 'Not available',
	'No disponible.': 'Not available.',
	'Cargando resumen...': 'Loading summary...',
	'No se pudo cargar el resumen breve.': 'The short summary could not be loaded.',
	'No se encontraron obras que coincidan con los criterios de búsqueda.': 'No works matching the search criteria were found.',
	'No hay obras que coincidan con el filtro actual.': 'No works match the current filter.',
	'No hay distancias disponibles para este informe.': 'No distances are available for this report.',
	'No hay obras cercanas disponibles en este ámbito.': "No stylistically similar works are available within this scope.",
	'No hay referencias disponibles para este informe.': 'No references are available for this report.',
	'Obra completa': 'Complete work',
	'Jornada 1': 'Act 1',
	'Jornada 2': 'Act 2',
	'Jornada 3': 'Act 3',
	'Jornada 4': 'Act 4',
	'Jornada 5': 'Act 5',
	'Página anterior': 'Previous page',
	'Página siguiente': 'Next page',
	'Paginación de obras': 'Works pagination',
	'Vista de resultados': 'Results view',
	'Tarjetas': 'Cards',
	'Tabla': 'Table',
	'Ver más': 'Show more',
	'Ver menos': 'Show less',
	'Posición': 'Position',
	'Distancia': 'Distance',
	'Resumen breve automático': "Brief auto-generated summary",
	'Personajes principales': 'Main characters',
	'Espacios principales': 'Main settings',
	'Temáticas principales': 'Main themes',
	'Aviso y cita': 'Notice and citation',
	'Obras relacionadas con el autor': 'Works related to the author',
	'Obras respaldadas por la tradición': "Works whose attribution is supported by tradition",
	'Obras respaldadas por la estilometría': "Works whose attribution is supported by stylometry",
	'Obras respaldadas solo por la tradición': "Works whose attribution is supported by tradition alone",
	'Novedades respaldadas por la estilometría': 'New attributions supported by stylometry',
	'Escribe y selecciona géneros': 'Type and select genres',
	'Escribe y selecciona autores': 'Type and select authors',
	'Selecciona uno o varios niveles': 'Select one or more levels',
	'Cualquiera': 'Any',
	'Escribe y selecciona estados': "Type and select text statuses",
	'Escribe y selecciona títulos': 'Type and select titles',
	'Término cercano': 'Nearby term',
	'Distancia máxima en palabras intermedias': "Maximum number of intervening words",
	'Quitar opción': 'Remove option',
	'Añadir opción': 'Add option',
	'Cerrar modal': 'Close modal',
	'Cerrar guía': 'Close guide',
	'Guía de búsqueda en TEXORO': 'TEXORO search guide',
	'Obras de TEXORO': 'TEXORO works',
	'Autores de TEXORO': 'TEXORO authors',
	'Guía de búsqueda': 'Search guide',
	'Indicadores de TEXORO': 'TEXORO indicators',
	'Obras indexadas': 'Indexed works',
	'Palabras indexadas': 'Indexed words',
	'Ver listado de obras indexadas': 'View the list of indexed works',
	'Ver listado de autores': 'View the list of authors',
	'Buscar en TEXORO': 'Search in TEXORO',
	'Busca por palabras del título.': 'Search by words in the title.',
	'Atribución': 'Attribution',
	'Más filtros': 'More filters',
	'Filtros de autoría': 'Authorship filters',
	'Filtros técnicos': 'Technical filters',
	'Nivel de confianza': 'Confidence level',
	'Tipo de autoría': 'Authorship type',
	'Búsqueda principal': 'Main search',
	'Términos adicionales': 'Additional terms',
	'Cada término puede ser una palabra, frase o patrón.': 'Each term can be a word, phrase, or pattern.',
	'Principal + adicionales': "Main term + additional terms",
	'Principal + algún adicional': "Main term + any additional term",
	'Añadir términos adicionales': "Add more terms",
	'Proximidad respecto a la búsqueda principal': 'Proximity to the main search',
	'Busca términos cercanos a la palabra o frase principal.': 'Search for terms near the main word or phrase.',
	'Todas las condiciones': 'All conditions',
	'Basta con una': "Any condition",
	'Añadir términos de distancia': "Add proximity terms",
	'Filtros': 'Filters',
	'Limpiar campos': 'Clear fields',
	'Coincidencia': "Match criteria",
	'Todos': 'All',
	'Ayuda sobre': 'Help for',
	'Selecciona una o varias obras para limitar la búsqueda textual a esos títulos.':
		'Select one or more works to limit the text search to those titles.',
	'Selecciona uno o varios géneros para limitar los resultados.':
		'Select one or more genres to limit the results.',
	'Selecciona uno o varios géneros. Puedes escribir para filtrar opciones.':
		'Select one or more genres. You can type to filter options.',
	'Permite multiselección de autores. Este campo se desactiva si usas Atribución tradicional o atribución estilométrica en Más filtros.':
		"You can select multiple authors. This field is disabled if you use Traditional attribution or Stylometric attribution under More filters.",
	'Autores propuestos por la tradición filológica.': 'Authors proposed by the philological tradition.',
	'Autores sugeridos por el análisis estilométrico.': 'Authors suggested by the stylometric analysis.',
	'Autores propuestos desde la tradición filológica. Puedes seleccionar varios.':
		'Authors proposed by the philological tradition. You can select several.',
	'Autores propuestos a partir del análisis estilométrico. Puedes seleccionar varios.':
		'Authors proposed by the stylometric analysis. You can select several.',
	'Filtra por el grado de certeza de la atribución resultante del análisis estilométrico.':
		"Filter by the level of confidence in the attribution suggested by stylometric analysis.",
	'Deja este campo en Cualquiera para mostrar obras de cualquier tipo de autoría. Puedes filtrar por obras de un solo autor (Única) o de varios autores (Colaboración).':
		'Leave this field as Any to show works of any authorship type. You can filter by single-author works (Single) or multi-author works (Collaboration).',
	'Selecciona uno o varios estados del texto utilizado para el análisis estilométrico.':
		'Select one or more statuses of the text used for the stylometric analysis.',
	'Incluye obras añadidas o modificadas desde esta fecha.':
		'Includes works added or modified from this date.',
	'Incluye obras añadidas o modificadas hasta esta fecha.':
		'Includes works added or modified up to this date.',
	'Limita los resultados al estado del texto utilizado en TEXORO.':
		'Limit results to the status of the text used in TEXORO.',
	'Busca una palabra, frase exacta o patrón con comodines':
		'Search for a word, exact phrase, or wildcard pattern',
	'Si escribes varias': 'If you enter several',
	'Si escribes varias palabras, se buscan como frase exacta.':
		'If you enter several words, they are searched as an exact phrase.',
	'Añade términos y condiciones de cercanía sin escribir operadores. El límite total es de':
		'Add terms and proximity conditions without writing operators. The total limit is',
	'condiciones contando la búsqueda principal.': 'conditions, counting the main search.',
	'Modo de combinación de términos adicionales': 'Combination mode for additional terms',
	'Modo de combinación de condiciones de proximidad': 'Combination mode for proximity conditions',
	'OR admite cualquiera de los autores seleccionados. AND exige que todos figuren en una misma atribución.':
		'OR matches any selected author. AND requires all of them to appear in the same attribution.',
	'Búsqueda textual': 'Text search',
	'Consulta': 'Query',
	'Frecuencia': 'Frequency',
	'Ocurrencias': 'Occurrences',
	'Exportar resultados filtrados': 'Export filtered results',
	'Ver más ocurrencias de': 'View more occurrences of',
	'Ocurrencias de': 'Occurrences of',
	'Cargando resultados...': 'Loading results...',

	'Escribe una palabra y pulsa Enter...': 'Enter a word and press Enter...',

	'Sin acceso al texto': "No access to the text",
	'Obras de Examen de autorías': 'Examen de autorías works',
	'Dramaturgos de Examen de autorías': 'Examen de autorías playwrights',
	'Biblioteca Textual Siglo de Oro': 'Golden Age Textual Library',
	'Biblioteca Textual Siglo de Oro: textos digitales en acceso abierto para lectura, consulta e investigación.':
		'Golden Age Textual Library: open-access digital texts for reading, consultation, and research.',
	'acceso en abierto a textos digitales del Siglo de Oro': 'open access to Golden Age digital texts',
	'conseguidos, en su mayoría, a partir de transcripciones automáticas de impresos y manuscritos antiguos. La colección reúne obras producidas para los análisis estilométricos de autoría y materiales incorporados gracias a la colaboración de especialistas, colegas y estudiantes.':
		"derived mainly from automated transcriptions of early printed texts and manuscripts. The collection brings together works prepared for stylometric authorship analysis and materials contributed by specialists, colleagues, and students.",
	'Los textos deben': 'The texts must',
	'entenderse como versiones de trabajo': 'be understood as working versions',
	': no sustituyen a las ediciones críticas, pueden contener errores de transcripción y presentan una calidad desigual según la fuente y el estado de revisión. En su estado actual, se ofrecen sin nombres de personajes ni acotaciones escénicas. La colección permanece abierta a correcciones, ampliaciones y mejoras.':
		': they do not replace critical editions, may contain transcription errors, and vary in quality depending on the source and review status. In their current state, they are offered without character names or stage directions. The collection remains open to corrections, additions, and improvements.',
	'Listado alfabético de las obras con texto digital BITESO. Usa el buscador para localizar una obra y entrar directamente en su texto.':
		'Alphabetical list of works with a BITESO digital text. Use the search field to find a work and go directly to its text.',
	'Buscar obra': "Search for a work",
	'No hay textos que coincidan con la búsqueda.': 'No texts match the search.',
	'textos visibles': 'visible texts',
	'Consulta informes estilométricos y relaciones de autoría en un corpus de obras teatrales del Siglo de Oro.':
		"Explore stylometric reports and links between authors and works in a corpus of Golden Age plays.",
	'Búsquedas textuales complejas en TEXORO, un corpus del Siglo de Oro con millones de palabras indexadas.':
		'Complex textual searches in TEXORO, a Golden Age corpus with millions of indexed words.',
	'Estilometría aplicada al teatro del Siglo de Oro: examen de autorías, TEXORO, BITESO, resúmenes automáticos y recursos digitales para la investigación.':
		"Stylometry applied to Golden Age theatre: Examen de autorías, TEXORO, BITESO, automatic summaries, and digital research resources.",
	'Consulta los informes estilométricos de {examWorks} obras teatrales del Siglo de Oro':
		'Search the stylometric reports for {examWorks} Golden Age plays',
	'Consulta {bitesoTexts} textos digitales del Siglo de Oro en acceso abierto':
		'Access {bitesoTexts} open-access digital Golden Age texts',
	"Consulta los resúmenes automáticos de {summaries} obras del Siglo de Oro": "Read automatic summaries of {summaries} Golden Age works",
	'Visualiza la red de relaciones estilométricas para las {networkWorks} obras del corpus':
		'Visualize the network of stylometric relations for the {networkWorks} works in the corpus',
	'Visualización de análisis estilométrico del proyecto ETSO': 'Visualization of ETSO stylometric analysis',
	'Interfaz de búsqueda textual de TEXORO': 'TEXORO text-search interface',
	'Biblioteca digital BITESO': 'BITESO digital library',
	'Resúmenes automáticos de las obras': "Automatically generated summaries of the works",
	'Red estilométrica del proyecto ETSO': 'ETSO stylometric network',
	'Grafo de relaciones estilométricas del proyecto ETSO': 'Graph of ETSO stylometric relations',
	'Panel de informes estilométricos de ETSO': 'ETSO stylometric reports panel',
	'El proyecto': 'The project',
	'surge del interés del investigador': "grew out of the interest shared by researcher",
	'(Università degli Studi di Trento) y del catedrático':
		"(Università degli Studi di Trento) and Professor",
	'(Universidad de Valladolid) en aplicar las nuevas herramientas informáticas a los numerosos problemas':
		'(University of Valladolid) in applying new computational tools to the many',
	'de autoría que presenta el teatro del Siglo de Oro español. Este portal trata de ofrecer análisis que':
		'authorship problems posed by Spanish Golden Age theatre. This portal aims to offer analyses that',
	'puedan arrojar luz sobre las atribuciones de la vasta producción teatral del periodo aurisecular.':
		"can shed light on the authorship of the vast body of plays written during the Golden Age.",
	'frecuencias en léxico más cercanas a las del texto que nos interesa en el corpus del que dispongamos.':
		'lexical frequencies closest to those of the text under study within the available corpus.',
	'Cada autor usa las palabras en unas proporciones distintas, por lo que las obras suelen relacionarse en':
		"Each author uses words in different proportions, so works tend to cluster according to",
	'función de su autoría. Bien es cierto que debemos ser siempre precavidos por otras relaciones que pueden':
		'their authorship. Nevertheless, we must always be cautious about other relationships that may',
	'estarse produciendo por razón del género literario, la temática, la datación, la procedencia, el estado':
		'arise because of literary genre, subject matter, dating, source, textual condition,',
	'del texto, etc.': 'and other factors.',
	'Se pueden consultar aquí ejemplos en los que la estilometría ratifica la atribución tradicional, como':
		'Here you can consult examples in which stylometry confirms the traditional attribution, such as',
	'y también casos en los que la estilometría apunta hacia una autoría inesperada y potencialmente esclarecedora, como en':
		"and cases in which stylometry suggests an unexpected and potentially illuminating attribution, as in",
	'Debemos tener en cuenta que las nuevas':
		'We must bear in mind that the new',
	'atribuciones aquí señaladas son meros indicios de autoría arrojados por el proceso informático de forma':
		"attributions presented here are only preliminary indications of authorship generated automatically by computational analysis.",
	'automática. Todos los casos deben ser estudiados pormenorizadamente desde la filología atendiendo a sus':
		'All cases must be studied in detail from a philological perspective, taking into account their',
	'complejidades particulares.': 'particular complexities.',
	'Humanidades digitales': 'Digital humanities',
	'Estilometría, Inteligencia Artificial, Transcripción automática (HTR)...':
		'Stylometry, Artificial Intelligence, automatic transcription (HTR)...',
	'podemos relacionar los textos por sus usos': 'we can relate texts through their',
	'nos posibilita transcribir y modernizar': 'allows us to transcribe and modernize',
	'impresos y manuscritos antiguos automáticamente con un alto grado de acierto.':
		"early printed texts and manuscripts automatically with a high degree of accuracy.",
	'Además, empleamos otras técnicas estilométricas o de Inteligencia Artificial para tratar los textos.':
		"We also use other techniques drawn from stylometry or artificial intelligence to process the texts.",
	'TEXORO: Textos del Siglo de Oro': 'TEXORO: Golden Age Texts',
	'Textos digitales del Siglo de Oro en acceso abierto': 'Open-access digital Golden Age texts',
	'BITESO reúne y pone en acceso abierto una amplia colección de textos digitales del Siglo de Oro.':
		'BITESO brings together and provides open access to a broad collection of Golden Age digital texts.',
	'El recurso nace, en buena medida, de las transcripciones automáticas de impresos y manuscritos realizadas para los análisis estilométricos de autoría, así como de materiales revisados, facilitados o contrastados gracias a la colaboración de distintos especialistas.':
		"The collection draws largely on automated transcriptions of printed texts and manuscripts made for stylometric authorship analysis, as well as on materials that specialists have helped review, supply, or verify.",
	'Su objetivo es ofrecer a la comunidad un punto de acceso sencillo a textos que, en muchos casos, permanecían contenidos en documentos antiguos, de difícil manejo o lectura.':
		"BITESO aims to give the community easy access to texts that, in many cases, were previously preserved in historical documents that were difficult to handle or read.",
	'Los textos incorporados a BITESO no aspiran a sustituir a las ediciones críticas ni presentan siempre la misma calidad ecdótica.':
		'The texts included in BITESO are not intended to replace critical editions and do not always have the same editorial quality.',
	'Además, en su estado actual no incluyen los nombres de los personajes ni las acotaciones escénicas, sino únicamente los versos limpios de cada obra.':
		"In their current form, the texts contain only the lines of verse, with speaker names and stage directions removed.",
	'Sin embargo, constituyen materiales útiles para la lectura, la consulta, la docencia, la investigación filológica y la exploración computacional del patrimonio literario aurisecular.':
		'Even so, they are useful materials for reading, consultation, teaching, philological research, and computational exploration of Golden Age literary heritage.',
	'¿Cómo te podemos ayudar? ¿Cómo nos puedes ayudar?': 'How can we help you? How can you help us?',
	'Podemos ayudarte a explorar los distintos recursos disponibles para el estudio del teatro y la literatura del Siglo de Oro.':
		'We can help you explore the different resources available for the study of Golden Age theatre and literature.',
	'En Examen de autorías se pueden consultar los informes estilométricos de las obras incorporadas al corpus, con indicios sobre sus posibles relaciones de autoría.':
		"In Examen de autorías, you can consult stylometric reports on the works in the corpus for clues as to which works may have been written by the same author.",
	'Además, los resúmenes automáticos permiten obtener una primera orientación sobre el argumento y el contenido de las obras, siempre como ayuda inicial y no como sustituto de la lectura o del análisis filológico.':
		"The automatically generated summaries give a preliminary overview of each work’s plot and content. They are intended as a starting point and cannot replace reading the work or conducting a philological analysis.",
	'También puedes colaborar con nosotros enviándonos textos del Siglo de Oro que todavía no estén incorporados a nuestros recursos, información bibliográfica, noticias sobre atribuciones, datos sobre testimonios o cualquier material que pueda mejorar el conjunto.':
		'You can also collaborate with us by sending Golden Age texts that are not yet included in our resources, bibliographic information, news about attributions, data on textual witnesses, or any material that can improve the collection.',
	'La colaboración de investigadores, docentes y especialistas resulta fundamental para seguir ampliando, revisando y corrigiendo la información disponible.':
		'The collaboration of researchers, teachers, and specialists is essential for continuing to expand, review, and correct the available information.',
	'Por ello, si encuentras errores, erratas, problemas en los textos, fallos en los resúmenes automáticos o datos que puedan precisarse mejor, te agradeceremos que nos envíes tus sugerencias de corrección.':
		"If you spot errors, typos, problems in the texts or automatically generated summaries, or details that could be made more precise, please send us your suggested corrections.",
	'Citar nuestros recursos en publicaciones, trabajos académicos o actividades docentes también nos ayuda a difundir el proyecto y a obtener el apoyo necesario para mantenerlo y ampliarlo.':
		"Citing our resources in publications, academic work, or teaching also helps us raise awareness of the project and secure the support needed to maintain and expand it.",
	'Contacta con nosotros': 'Contact us',
	'consultar de forma unificada un amplio corpus de obras del Siglo de Oro':
		"search a large corpus of Golden Age works through a single interface",
	'El buscador permite localizar palabras, frases exactas y patrones con comodines, así como realizar consultas avanzadas mediante la combinación de términos, condiciones de proximidad y filtros por título, género, atribución tradicional, atribución estilométrica o estado del texto.':
		'The search engine can locate words, exact phrases, and wildcard patterns, and it also supports advanced queries that combine terms, proximity conditions, and filters by title, genre, traditional attribution, stylometric attribution, or text status.',
	'búsquedas puntuales como exploraciones más complejas':
		'targeted searches and more complex explorations',
	'sobre la presencia, distribución y relación de palabras o expresiones en el conjunto del corpus.':
		"of how words and expressions occur, how they are distributed, and how they relate to one another across the corpus.",
	'Esta página web ha sido desarrollada gracias a la financiación principal de:':
		"Primary funding for the development of this website was provided by:",
	'Con el apoyo complementario de:': 'With complementary support from:',
	'Logo de Thal-IA': 'Thal-IA logo'
};

const esToFr: Record<string, string> = {
	'ETSO: Estilometría aplicada al Teatro del Siglo de Oro': 'ETSO : Stylométrie appliquée au théâtre du Siècle d’or',
	'Inicio': 'Accueil',
	'Más información': "Plus d’informations",
	'Examen de autorías': 'Examen de autorías',
	'Análisis estilométrico de obras teatrales del Siglo de Oro': "Analyse stylométrique de pièces du Siècle d'or",
	'Obras': 'Œuvres',
	'Autores': 'Auteurs',
	'Dramaturgos': 'Dramaturges',
	'Resúmenes': 'Résumés',
	'Resumen': 'Résumé',
	'Resumen automático': 'Résumé automatique',
	'Resumen automático breve': 'Résumé automatique bref',
	'Resumen automático amplio': 'Résumé automatique étendu',
	'Resúmenes automáticos': 'Résumés automatiques',
	'Red estilométrica': 'Réseau stylométrique',
	'Red de obras (BETA)': "Réseau d’œuvres (BÊTA)",
	'Red 3D': 'Réseau 3D',
	'Cómo citarnos': 'Comment nous citer',
	'Transcripciones automáticas': 'Transcriptions automatiques',
	'Equipo': 'Équipe',
	'Contacto': 'Contact',
	'Derechos y licencias': 'Droits et licences',
	'Política de privacidad': 'Politique de confidentialité',
	'Acceso restringido': 'Accès restreint',
	'Ficha de obra': "Fiche d'œuvre",
	'Ficha de autor': "Fiche d'auteur",
	'Texto digital': 'Texte numérique',
	'Informe': 'Rapport',
	'Informe estilométrico': 'Rapport stylométrique',
	'Descarga informe': 'Télécharger le rapport',
	'Descargar XLSX': "Télécharger en XLSX",
	'Descargar BibTeX': "Télécharger en BibTeX",
	'Descargar todas las referencias en BibTeX': 'Télécharger toutes les références en BibTeX',
	'Descargar TXT': "Télécharger en TXT",
	'Descargar texto en TXT': 'Télécharger le texte en TXT',
	'Descargar': 'Télécharger',
	'Opciones de descarga': 'Options de téléchargement',
	'TEI completo': 'TEI complet',
	'TXT con didascalias': 'TXT avec didascalies',
	'TXT solo con versos': 'TXT avec les vers seuls',
	'Descargar resumen en TXT': 'Télécharger le résumé en TXT',
	'Descargar datos del informe en XLSX': 'Télécharger les données du rapport au format XLSX',
	'Atribución de autoría': "Attribution d'auteur",
	'Atribución tradicional': 'Attribution traditionnelle',
	'Atribución estilométrica': 'Attribution stylométrique',
	'Género': 'Genre',
	'Procedencia': 'Source',
	'Obras más cercanas': 'Œuvres les plus proches',
	'Resultados': 'Résultats',
	'Resultados de búsqueda': 'Résultats de recherche',
	'Referencias': 'Références',
	'Recursos': 'Ressources',
	'Referencias bibliográficas recomendadas para citar ETSO, TEXORO, CETSO y los recursos del proyecto.':
		'Références bibliographiques recommandées pour citer ETSO, TEXORO, CETSO et les ressources du projet.',
	'Para poder seguir nuestra labor es importante que el trabajo del proyecto sea citado. Por favor, incluye en la bibliografía alguna de estas referencias si el portal te ha ayudado en tu investigación.':
		'Pour nous permettre de poursuivre notre travail, il est important que le projet soit cité. Veuillez inclure l’une de ces références dans votre bibliographie si le portail vous a aidé dans vos recherches.',
	'Esta página recoge una selección de trabajos que hacen uso de los resultados, recursos y materiales del proyecto ETSO. Incluye referencias vinculadas con la estilometría, la atribución de autoría, la transcripción automática, TEXORO y otros desarrollos derivados o relacionados con el proyecto.':
		'Cette page rassemble une sélection de travaux qui utilisent les résultats, les ressources et les matériaux du projet ETSO. Elle comprend des références liées à la stylométrie, à l’attribution d’auteur, à la transcription automatique, à TEXORO et à d’autres développements dérivés du projet ou en lien avec lui.',
	'referencias seleccionadas': 'références sélectionnées',
	'Para entender los procesos aquí seguidos, puedes consultar:':
		'Pour comprendre les procédures suivies ici, vous pouvez consulter :',
	'Se puede obtener más información sobre cómo trabaja ETSO en las tareas de atribución de obras dramáticas del Siglo de Oro en:':
		'On trouvera davantage d’informations sur la manière dont ETSO travaille sur l’attribution des œuvres dramatiques du Siècle d’or dans :',
	'Proyecto': 'Projet',
	'Algunos trabajos': 'Quelques travaux',
	'Nuestros trabajos': 'Nos travaux',
	'Trabajos relacionados con el proyecto': 'Travaux liés au projet',
	'Selección de trabajos de otros investigadores relacionados con ETSO, TEXORO, la estilometría, la transcripción automática y el teatro del Siglo de Oro.':
		"Sélection de travaux d’autres chercheurs portant sur ETSO, TEXORO, la stylométrie, la transcription automatique et le théâtre du Siècle d’or.",
	'Modelos para la transcripción automática': 'Modèles pour la transcription automatique',
	'Cita sugerida': "Référence bibliographique suggérée",
	'Notas': 'Notes',
	'Trabajos relacionados con este informe': 'Travaux liés à ce rapport',
	'Copiar cita': "Copier la référence",
	'Cita copiada.': "Référence copiée.",
	'No hay cita disponible.': "Aucune référence disponible.",
	'No se pudo copiar.': 'Impossible de copier.',
	'No se pudo copiar automáticamente.': 'Impossible de copier automatiquement.',
	'Aviso': 'Avis',
	'Licencia': 'Licence',
	'Licencias de contenido': 'Licences de contenu',
	'privacidad': 'confidentialité',
	'Desarrollo web:': 'Développement web :',
	'Navegación': 'Navigation',
	'Información': 'Information',
	'Dirección:': 'Direction :',
	'Buscar': 'Rechercher',
	'Cargando...': 'Chargement...',
	'Acceder': 'Accéder',
	'Ver diapositiva anterior': 'Diapositive précédente',
	'Ver diapositiva siguiente': 'Diapositive suivante',
	'Ir a la diapositiva': 'Aller à la diapositive',
	'Secciones destacadas de ETSO': 'Sections mises en avant d’ETSO',
	'Carrusel de secciones destacadas': 'Carrousel des sections mises en avant',
	'Buscando': 'Recherche en cours',
	'Preparando resultados': 'Préparation des résultats',
	'Buscar en Examen de autorías': "Rechercher dans Examen de autorías",
	'Filtra las obras del corpus por título, género, atribuciones, estado textual y fecha de incorporación.':
		"Filtrez les œuvres du corpus par titre, genre, attributions, état du texte et date d’ajout.",
	'Para combinar varios términos o buscar cercanías, abre la búsqueda avanzada.':
		"Pour combiner plusieurs termes ou effectuer une recherche de proximité, ouvrez la recherche avancée.",
	'Búsqueda avanzada': 'Recherche avancée',
	'Búsqueda básica': 'Recherche de base',
	'Uso del buscador textual y de sus opciones avanzadas.': 'Utilisation du moteur de recherche textuelle et de ses options avancées.',
	'Qué hace el buscador': 'Ce que fait le moteur de recherche',
	'TEXORO busca palabras, frases exactas y patrones en el corpus. Primero localiza obras candidatas con índices de búsqueda y, cuando hace falta, verifica los textos para confirmar coincidencias y preparar contextos de lectura.':
		'TEXORO recherche des mots, des phrases exactes et des motifs dans le corpus. Il repère d’abord les œuvres candidates au moyen des index de recherche puis, si nécessaire, vérifie les textes pour confirmer les occurrences et préparer les contextes de lecture.',
	'Hemos generado resúmenes automáticos de las obras incluidas en la base de datos de ETSO. Estos textos ofrecen una primera orientación sobre el argumento y el contenido de cada obra, aunque deben entenderse como una ayuda inicial y no como sustituto de la lectura ni del análisis filológico.':
		"Nous avons généré des résumés automatiques des œuvres incluses dans la base de données d'ETSO. Ces textes offrent une première orientation sur l'intrigue et le contenu de chaque œuvre, mais doivent être compris comme une aide initiale et non comme un substitut à la lecture ou à l'analyse philologique.",
	'Puedes acceder al resumen de cada obra desde este listado o desde la ficha individual de la obra, clicando en el acceso al resumen automático.':
		"Pour consulter le résumé d’une œuvre, cliquez sur le lien vers le résumé automatique dans cette liste ou sur la fiche de l’œuvre.",
	'Buscar en los resúmenes': 'Rechercher dans les résumés',
	'Escribe al menos dos caracteres y pulsa Enter.': 'Saisissez au moins deux caractères et appuyez sur Entrée.',
	'Buscando resúmenes... La primera búsqueda puede tardar un poco.':
		'Recherche dans les résumés... La première recherche peut prendre un moment.',
	'No hay resúmenes que contengan esas palabras.': 'Aucun résumé ne contient ces mots.',
	'Buscar obra por título': 'Rechercher une œuvre par titre',
	'No hay obras que coincidan con la búsqueda.': 'Aucune œuvre ne correspond à la recherche.',
	'Buscar por título': 'Rechercher par titre',
	'Filtrar por género': 'Filtrer par genre',
	'Todos los géneros': 'Tous les genres',
	'Título': 'Titre',
	'Texto empleado': 'Texte utilisé',
	'Estado del texto': 'État du texte',
	'Fecha de adición o modificación': "Date d'ajout ou de modification",
	'Fecha de adición o modificación (desde)': "Date d'ajout ou de modification (depuis)",
	'Fecha de adición o modificación (hasta)': "Date d'ajout ou de modification (jusqu'à)",
	'Texto': 'Texte',
	'Acceso al texto': 'Accès au texte',
	'Leer texto': 'Lire le texte',
	'No hay acceso al texto disponible para esta obra.': "Aucun accès au texte n'est disponible pour cette œuvre.",
	'No hay información de autoría disponible.': "Aucune information sur l’attribution de l’œuvre n’est disponible.",
	'No apunta hacia ningún autor': "Ne fait ressortir aucun auteur",
	'El análisis no apunta hacia ningún autor': "L’analyse ne fait ressortir aucun auteur",
	'No concluyente': 'Non concluant',
	'Segura': 'Certaine',
	'Probable': 'Probable',
	'Posible': 'Possible',
	'Sin datos': 'Sans données',
	'Desconocido': "Inconnu",
	'No disponible': 'Non disponible',
	'No disponible.': 'Non disponible.',
	'Cargando resumen...': 'Chargement du résumé...',
	'No se pudo cargar el resumen breve.': "Le résumé bref n'a pas pu être chargé.",
	'No se encontraron obras que coincidan con los criterios de búsqueda.': 'Aucune œuvre ne correspond aux critères de recherche.',
	'No hay obras que coincidan con el filtro actual.': 'Aucune œuvre ne correspond au filtre actuel.',
	'No hay distancias disponibles para este informe.': 'Aucune distance disponible pour ce rapport.',
	'No hay obras cercanas disponibles en este ámbito.': 'Aucune œuvre proche disponible pour ce périmètre.',
	'No hay referencias disponibles para este informe.': 'Aucune référence disponible pour ce rapport.',
	'Obra completa': 'Œuvre complète',
	'Jornada 1': "Acte 1",
	'Jornada 2': "Acte 2",
	'Jornada 3': "Acte 3",
	'Jornada 4': "Acte 4",
	'Jornada 5': "Acte 5",
	'Página anterior': 'Page précédente',
	'Página siguiente': 'Page suivante',
	'Paginación de obras': 'Pagination des œuvres',
	'Vista de resultados': 'Vue des résultats',
	'Tarjetas': 'Cartes',
	'Tabla': 'Tableau',
	'Ver más': 'Voir plus',
	'Ver menos': 'Voir moins',
	'Posición': 'Position',
	'Distancia': 'Distance',
	'Resumen breve automático': 'Résumé automatique bref',
	'Personajes principales': 'Personnages principaux',
	'Espacios principales': 'Espaces principaux',
	'Temáticas principales': 'Thèmes principaux',
	'Aviso y cita': "Avis et référence bibliographique",
	'Obras relacionadas con el autor': "Œuvres liées à l'auteur",
	'Obras respaldadas por la tradición': "Œuvres dont l’attribution est étayée par la tradition",
	'Obras respaldadas por la estilometría': "Œuvres dont l’attribution est étayée par la stylométrie",
	'Obras respaldadas solo por la tradición': "Œuvres dont l’attribution repose uniquement sur la tradition",
	'Novedades respaldadas por la estilometría': "Nouvelles attributions étayées par la stylométrie",
	'Escribe y selecciona géneros': 'Saisissez et sélectionnez des genres',
	'Escribe y selecciona autores': 'Saisissez et sélectionnez des auteurs',
	'Selecciona uno o varios niveles': 'Sélectionnez un ou plusieurs niveaux',
	'Cualquiera': "N'importe lequel",
	'Escribe y selecciona estados': 'Saisissez et sélectionnez des états',
	'Escribe y selecciona títulos': 'Saisissez et sélectionnez des titres',
	'Término cercano': "Terme à proximité",
	'Distancia máxima en palabras intermedias': "Nombre maximal de mots entre les termes",
	'Quitar opción': "Retirer l'option",
	'Añadir opción': 'Ajouter une option',
	'Cerrar modal': 'Fermer la fenêtre',
	'Cerrar guía': 'Fermer le guide',
	'Guía de búsqueda en TEXORO': 'Guide de recherche dans TEXORO',
	'Obras de TEXORO': 'Œuvres de TEXORO',
	'Autores de TEXORO': 'Auteurs de TEXORO',
	'Guía de búsqueda': 'Guide de recherche',
	'Indicadores de TEXORO': 'Indicateurs de TEXORO',
	'Obras indexadas': 'Œuvres indexées',
	'Palabras indexadas': 'Mots indexés',
	'Ver listado de obras indexadas': 'Voir la liste des œuvres indexées',
	'Ver listado de autores': 'Voir la liste des auteurs',
	'Buscar en TEXORO': 'Rechercher dans TEXORO',
	'Busca por palabras del título.': 'Recherche par mots du titre.',
	'Atribución': 'Attribution',
	'Más filtros': 'Plus de filtres',
	'Filtros de autoría': "Filtres d'attribution",
	'Filtros técnicos': 'Filtres techniques',
	'Nivel de confianza': 'Niveau de confiance',
	'Tipo de autoría': "Type d'attribution",
	'Búsqueda principal': 'Recherche principale',
	'Términos adicionales': 'Termes additionnels',
	'Cada término puede ser una palabra, frase o patrón.': "Chaque terme peut être un mot, une expression ou un motif.",
	'Principal + adicionales': "Terme principal + tous les termes additionnels",
	'Principal + algún adicional': "Terme principal + au moins un terme additionnel",
	'Añadir términos adicionales': 'Ajouter des termes additionnels',
	'Proximidad respecto a la búsqueda principal': 'Proximité par rapport à la recherche principale',
	'Busca términos cercanos a la palabra o frase principal.': "Recherchez des termes à proximité du mot principal ou de l’expression principale.",
	'Todas las condiciones': 'Toutes les conditions',
	'Basta con una': 'Une seule suffit',
	'Añadir términos de distancia': "Ajouter des termes à rechercher à proximité",
	'Filtros': 'Filtres',
	'Limpiar campos': 'Effacer les champs',
	'Coincidencia': "Critères de correspondance",
	'Todos': 'Tous',
	'Ayuda sobre': 'Aide sur',
	'Selecciona una o varias obras para limitar la búsqueda textual a esos títulos.':
		'Sélectionnez une ou plusieurs œuvres pour limiter la recherche textuelle à ces titres.',
	'Selecciona uno o varios géneros para limitar los resultados.':
		'Sélectionnez un ou plusieurs genres pour limiter les résultats.',
	'Selecciona uno o varios géneros. Puedes escribir para filtrar opciones.':
		'Sélectionnez un ou plusieurs genres. Vous pouvez saisir du texte pour filtrer les options.',
	'Permite multiselección de autores. Este campo se desactiva si usas Atribución tradicional o atribución estilométrica en Más filtros.':
		"Vous pouvez sélectionner plusieurs auteurs. Ce champ est désactivé si vous utilisez « Attribution traditionnelle » ou « Attribution stylométrique » dans « Plus de filtres ».",
	'Autores propuestos por la tradición filológica.': 'Auteurs proposés par la tradition philologique.',
	'Autores sugeridos por el análisis estilométrico.': "Auteurs suggérés par l'analyse stylométrique.",
	'Autores propuestos desde la tradición filológica. Puedes seleccionar varios.':
		'Auteurs proposés par la tradition philologique. Vous pouvez en sélectionner plusieurs.',
	'Autores propuestos a partir del análisis estilométrico. Puedes seleccionar varios.':
		"Auteurs proposés à partir de l'analyse stylométrique. Vous pouvez en sélectionner plusieurs.",
	'Filtra por el grado de certeza de la atribución resultante del análisis estilométrico.':
		"Filtre selon le degré de certitude de l'attribution issue de l'analyse stylométrique.",
	'Deja este campo en Cualquiera para mostrar obras de cualquier tipo de autoría. Puedes filtrar por obras de un solo autor (Única) o de varios autores (Colaboración).':
		"Laissez ce champ sur « N'importe lequel » pour afficher les œuvres quel que soit le type d’attribution. Vous pouvez limiter les résultats aux œuvres d’un seul auteur (« Unique ») ou de plusieurs auteurs (« Collaboration »).",
	'Selecciona uno o varios estados del texto utilizado para el análisis estilométrico.':
		"Sélectionnez un ou plusieurs états du texte utilisé pour l'analyse stylométrique.",
	'Incluye obras añadidas o modificadas desde esta fecha.':
		'Inclut les œuvres ajoutées ou modifiées depuis cette date.',
	'Incluye obras añadidas o modificadas hasta esta fecha.':
		"Inclut les œuvres ajoutées ou modifiées jusqu'à cette date.",
	'Limita los resultados al estado del texto utilizado en TEXORO.':
		"Limite les résultats à l'état du texte utilisé dans TEXORO.",
	'Busca una palabra, frase exacta o patrón con comodines':
		"Recherchez un mot, une expression exacte ou un motif avec des caractères génériques",
	'Si escribes varias': 'Si vous saisissez plusieurs',
	'Si escribes varias palabras, se buscan como frase exacta.':
		"Si vous saisissez plusieurs mots, la recherche porte sur l’expression exacte.",
	'Añade términos y condiciones de cercanía sin escribir operadores. El límite total es de':
		'Ajoutez des termes et des conditions de proximité sans écrire d’opérateurs. La limite totale est de',
	'condiciones contando la búsqueda principal.': 'conditions en comptant la recherche principale.',
	'Modo de combinación de términos adicionales': 'Mode de combinaison des termes additionnels',
	'Modo de combinación de condiciones de proximidad': 'Mode de combinaison des conditions de proximité',
	'OR admite cualquiera de los autores seleccionados. AND exige que todos figuren en una misma atribución.':
		'OR accepte au moins un des auteurs sélectionnés. AND exige que tous figurent dans une même attribution.',
	'Búsqueda textual': 'Recherche textuelle',
	'Consulta': 'Requête',
	'Frecuencia': 'Fréquence',
	'Ocurrencias': 'Occurrences',
	'Exportar resultados filtrados': 'Exporter les résultats filtrés',
	'Ver más ocurrencias de': "Voir plus d'occurrences de",
	'Ocurrencias de': 'Occurrences de',
	'Cargando resultados...': 'Chargement des résultats...',

	'Escribe una palabra y pulsa Enter...': 'Saisissez un mot et appuyez sur Entrée...',

	'Sin acceso al texto': 'Pas d’accès au texte',
	'Obras de Examen de autorías': "Œuvres d’Examen de autorías",
	'Dramaturgos de Examen de autorías': "Dramaturges d’Examen de autorías",
	'Biblioteca Textual Siglo de Oro': "Bibliothèque textuelle du Siècle d'or",
	'Biblioteca Textual Siglo de Oro: textos digitales en acceso abierto para lectura, consulta e investigación.':
		"Bibliothèque textuelle du Siècle d'or : textes numériques en accès ouvert pour la lecture, la consultation et la recherche.",
	'acceso en abierto a textos digitales del Siglo de Oro': "un accès ouvert à des textes numériques du Siècle d'or",
	'conseguidos, en su mayoría, a partir de transcripciones automáticas de impresos y manuscritos antiguos. La colección reúne obras producidas para los análisis estilométricos de autoría y materiales incorporados gracias a la colaboración de especialistas, colegas y estudiantes.':
		"obtenus pour la plupart à partir de transcriptions automatiques d'imprimés et de manuscrits anciens. La collection réunit des œuvres produites pour les analyses stylométriques d'attribution et des matériaux intégrés grâce à la collaboration de spécialistes, collègues et étudiants.",
	'Los textos deben': 'Les textes doivent',
	'entenderse como versiones de trabajo': 'être compris comme des versions de travail',
	': no sustituyen a las ediciones críticas, pueden contener errores de transcripción y presentan una calidad desigual según la fuente y el estado de revisión. En su estado actual, se ofrecen sin nombres de personajes ni acotaciones escénicas. La colección permanece abierta a correcciones, ampliaciones y mejoras.':
		" : ils ne remplacent pas les éditions critiques, peuvent contenir des erreurs de transcription et présentent une qualité variable selon la source et l'état de révision. Dans leur état actuel, ils sont proposés sans noms de personnages ni didascalies. La collection reste ouverte aux corrections, extensions et améliorations.",
	'Listado alfabético de las obras con texto digital BITESO. Usa el buscador para localizar una obra y entrar directamente en su texto.':
		"Liste alphabétique des œuvres disposant d'un texte numérique BITESO. Utilisez le moteur de recherche pour trouver une œuvre et accéder directement à son texte.",
	'Buscar obra': 'Rechercher une œuvre',
	'No hay textos que coincidan con la búsqueda.': 'Aucun texte ne correspond à la recherche.',
	'textos visibles': 'textes visibles',
	'Consulta informes estilométricos y relaciones de autoría en un corpus de obras teatrales del Siglo de Oro.':
		"Consultez les rapports stylométriques et découvrez à quels auteurs sont attribuées les pièces d’un corpus du Siècle d’or.",
	'Búsquedas textuales complejas en TEXORO, un corpus del Siglo de Oro con millones de palabras indexadas.':
		"Recherches textuelles complexes dans TEXORO, un corpus du Siècle d'or contenant des millions de mots indexés.",
	'Estilometría aplicada al teatro del Siglo de Oro: examen de autorías, TEXORO, BITESO, resúmenes automáticos y recursos digitales para la investigación.':
		"Stylométrie appliquée au théâtre du Siècle d’or : Examen de autorías, TEXORO, BITESO, résumés automatiques et ressources numériques pour la recherche.",
	'Consulta los informes estilométricos de {examWorks} obras teatrales del Siglo de Oro':
		"Consultez les rapports stylométriques de {examWorks} pièces du Siècle d'or",
	'Consulta {bitesoTexts} textos digitales del Siglo de Oro en acceso abierto':
		"Consultez {bitesoTexts} textes numériques du Siècle d'or en accès ouvert",
	"Consulta los resúmenes automáticos de {summaries} obras del Siglo de Oro": "Consultez les résumés automatiques de {summaries} œuvres du Siècle d’or",
	'Visualiza la red de relaciones estilométricas para las {networkWorks} obras del corpus':
		'Visualisez le réseau de relations stylométriques des {networkWorks} œuvres du corpus',
	'Visualización de análisis estilométrico del proyecto ETSO': 'Visualisation de l’analyse stylométrique du projet ETSO',
	'Interfaz de búsqueda textual de TEXORO': 'Interface de recherche textuelle de TEXORO',
	'Biblioteca digital BITESO': 'Bibliothèque numérique BITESO',
	'Resúmenes automáticos de las obras': 'Résumés automatiques des œuvres',
	'Red estilométrica del proyecto ETSO': 'Réseau stylométrique du projet ETSO',
	'Grafo de relaciones estilométricas del proyecto ETSO': 'Graphe des relations stylométriques du projet ETSO',
	'Panel de informes estilométricos de ETSO': 'Panneau des rapports stylométriques d’ETSO',
	'El proyecto': 'Le projet',
	'surge del interés del investigador': "naît de l'intérêt du chercheur",
	'(Università degli Studi di Trento) y del catedrático':
		'(Università degli Studi di Trento) et du professeur',
	'(Universidad de Valladolid) en aplicar las nuevas herramientas informáticas a los numerosos problemas':
		"(Universidad de Valladolid) pour l’application des nouveaux outils informatiques aux nombreux problèmes",
	'de autoría que presenta el teatro del Siglo de Oro español. Este portal trata de ofrecer análisis que':
		"d'attribution que présente le théâtre espagnol du Siècle d'or. Ce portail vise à offrir des analyses qui",
	'puedan arrojar luz sobre las atribuciones de la vasta producción teatral del periodo aurisecular.':
		"puissent éclairer les attributions de la vaste production théâtrale du Siècle d'or.",
	'frecuencias en léxico más cercanas a las del texto que nos interesa en el corpus del que dispongamos.':
		"des fréquences lexicales aussi proches que possible de celles du texte qui nous intéresse, au sein du corpus dont nous disposons.",
	'Cada autor usa las palabras en unas proporciones distintas, por lo que las obras suelen relacionarse en':
		'Chaque auteur utilise les mots dans des proportions différentes, de sorte que les œuvres se rapprochent souvent en',
	'función de su autoría. Bien es cierto que debemos ser siempre precavidos por otras relaciones que pueden':
		"fonction de l’identité de leur auteur. Il faut toutefois rester prudent, car d’autres rapprochements peuvent",
	'estarse produciendo por razón del género literario, la temática, la datación, la procedencia, el estado':
		"s’expliquer par le genre littéraire, la thématique, la datation, la provenance, l’état",
	'del texto, etc.': 'du texte, etc.',
	'Se pueden consultar aquí ejemplos en los que la estilometría ratifica la atribución tradicional, como':
		"Vous pouvez consulter ici des exemples dans lesquels la stylométrie confirme l'attribution traditionnelle, comme",
	'y también casos en los que la estilometría apunta hacia una autoría inesperada y potencialmente esclarecedora, como en':
		"ainsi que des cas où la stylométrie indique une attribution inattendue et potentiellement éclairante, comme",
	'Debemos tener en cuenta que las nuevas':
		'Il faut tenir compte du fait que les nouvelles',
	'atribuciones aquí señaladas son meros indicios de autoría arrojados por el proceso informático de forma':
		"attributions proposées ici ne reposent que sur des indices d’attribution fournis par un traitement informatique",
	'automática. Todos los casos deben ser estudiados pormenorizadamente desde la filología atendiendo a sus':
		"automatique. Chaque cas doit faire l’objet d’une étude philologique approfondie qui tienne compte de ses",
	'complejidades particulares.': "particularités et de sa complexité.",
	'Humanidades digitales': 'Humanités numériques',
	'Estilometría, Inteligencia Artificial, Transcripción automática (HTR)...':
		'Stylométrie, intelligence artificielle, transcription automatique (HTR)...',
	'podemos relacionar los textos por sus usos': 'nous pouvons relier les textes par leurs usages',
	'nos posibilita transcribir y modernizar': "nous permet de transcrire et de moderniser automatiquement",
	'impresos y manuscritos antiguos automáticamente con un alto grado de acierto.':
		"des imprimés et des manuscrits anciens avec un haut degré de précision.",
	'Además, empleamos otras técnicas estilométricas o de Inteligencia Artificial para tratar los textos.':
		'Nous employons également d’autres techniques stylométriques ou d’intelligence artificielle pour traiter les textes.',
	'TEXORO: Textos del Siglo de Oro': "TEXORO : textes du Siècle d'or",
	'Textos digitales del Siglo de Oro en acceso abierto': "Textes numériques du Siècle d'or en accès ouvert",
	'BITESO reúne y pone en acceso abierto una amplia colección de textos digitales del Siglo de Oro.':
		"BITESO rassemble et met en accès ouvert une vaste collection de textes numériques du Siècle d'or.",
	'El recurso nace, en buena medida, de las transcripciones automáticas de impresos y manuscritos realizadas para los análisis estilométricos de autoría, así como de materiales revisados, facilitados o contrastados gracias a la colaboración de distintos especialistas.':
		"La ressource provient en grande partie des transcriptions automatiques d'imprimés et de manuscrits réalisées pour les analyses stylométriques d'attribution, ainsi que de matériaux révisés, fournis ou vérifiés grâce à la collaboration de spécialistes.",
	'Su objetivo es ofrecer a la comunidad un punto de acceso sencillo a textos que, en muchos casos, permanecían contenidos en documentos antiguos, de difícil manejo o lectura.':
		"Son objectif est d'offrir à la communauté un point d'accès simple à des textes qui, dans de nombreux cas, restaient contenus dans des documents anciens difficiles à manipuler ou à lire.",
	'Los textos incorporados a BITESO no aspiran a sustituir a las ediciones críticas ni presentan siempre la misma calidad ecdótica.':
		"Les textes intégrés à BITESO ne prétendent pas se substituer aux éditions critiques et n’offrent pas toujours les mêmes garanties quant à la qualité de l’établissement du texte.",
	'Además, en su estado actual no incluyen los nombres de los personajes ni las acotaciones escénicas, sino únicamente los versos limpios de cada obra.':
		"En outre, dans leur état actuel, ils n'incluent ni les noms des personnages ni les didascalies, mais uniquement les vers nettoyés de chaque œuvre.",
	'Sin embargo, constituyen materiales útiles para la lectura, la consulta, la docencia, la investigación filológica y la exploración computacional del patrimonio literario aurisecular.':
		"Ils constituent néanmoins des matériaux utiles pour la lecture, la consultation, l'enseignement, la recherche philologique et l'exploration computationnelle du patrimoine littéraire auriséculaire.",
	'¿Cómo te podemos ayudar? ¿Cómo nos puedes ayudar?': 'Comment pouvons-nous vous aider ? Comment pouvez-vous nous aider ?',
	'Podemos ayudarte a explorar los distintos recursos disponibles para el estudio del teatro y la literatura del Siglo de Oro.':
		"Nous pouvons vous aider à explorer les différentes ressources disponibles pour l'étude du théâtre et de la littérature du Siècle d'or.",
	'En Examen de autorías se pueden consultar los informes estilométricos de las obras incorporadas al corpus, con indicios sobre sus posibles relaciones de autoría.':
		"Dans Examen de autorías, vous pouvez consulter les rapports stylométriques des œuvres du corpus. Ils présentent des indices permettant d’évaluer si certaines œuvres pourraient avoir été écrites par le même auteur.",
	'Además, los resúmenes automáticos permiten obtener una primera orientación sobre el argumento y el contenido de las obras, siempre como ayuda inicial y no como sustituto de la lectura o del análisis filológico.':
		"Les résumés automatiques permettent aussi de se faire une première idée de l’intrigue et du contenu des œuvres. Ils servent de point de départ et ne remplacent ni la lecture ni l’analyse philologique.",
	'También puedes colaborar con nosotros enviándonos textos del Siglo de Oro que todavía no estén incorporados a nuestros recursos, información bibliográfica, noticias sobre atribuciones, datos sobre testimonios o cualquier material que pueda mejorar el conjunto.':
		"Vous pouvez également collaborer avec nous en nous envoyant des textes du Siècle d’or qui ne figurent pas encore dans nos ressources, des renseignements bibliographiques, des informations sur les attributions, des données sur les témoins textuels ou tout autre document susceptible d’enrichir l’ensemble.",
	'La colaboración de investigadores, docentes y especialistas resulta fundamental para seguir ampliando, revisando y corrigiendo la información disponible.':
		"La collaboration des chercheurs, enseignants et spécialistes est essentielle pour continuer à élargir, réviser et corriger l'information disponible.",
	'Por ello, si encuentras errores, erratas, problemas en los textos, fallos en los resúmenes automáticos o datos que puedan precisarse mejor, te agradeceremos que nos envíes tus sugerencias de corrección.':
		"Si vous relevez des erreurs, des coquilles, des problèmes dans les textes, des inexactitudes dans les résumés automatiques ou des données à préciser, nous vous serions reconnaissants de nous envoyer vos suggestions de correction.",
	'Citar nuestros recursos en publicaciones, trabajos académicos o actividades docentes también nos ayuda a difundir el proyecto y a obtener el apoyo necesario para mantenerlo y ampliarlo.':
		"Citer nos ressources dans des publications, travaux académiques ou activités d'enseignement nous aide aussi à diffuser le projet et à obtenir le soutien nécessaire pour le maintenir et l'élargir.",
	'Contacta con nosotros': 'Contactez-nous',
	'consultar de forma unificada un amplio corpus de obras del Siglo de Oro':
		"consulter de manière unifiée un vaste corpus d'œuvres du Siècle d'or",
	'El buscador permite localizar palabras, frases exactas y patrones con comodines, así como realizar consultas avanzadas mediante la combinación de términos, condiciones de proximidad y filtros por título, género, atribución tradicional, atribución estilométrica o estado del texto.':
		"Le moteur de recherche permet de repérer des mots, des expressions exactes et des motifs comportant des caractères génériques. Il permet aussi d’effectuer des requêtes avancées en combinant des termes, des critères de proximité et des filtres par titre, genre, attribution traditionnelle, attribution stylométrique ou état du texte.",
	'búsquedas puntuales como exploraciones más complejas':
		'les recherches ponctuelles que les explorations plus complexes',
	'sobre la presencia, distribución y relación de palabras o expresiones en el conjunto del corpus.':
		"sur la présence et la répartition des mots ou des expressions dans l’ensemble du corpus, ainsi que sur les relations qu’ils entretiennent entre eux.",
	'Esta página web ha sido desarrollada gracias a la financiación principal de:':
		'Ce site a été développé grâce au financement principal de :',
	'Con el apoyo complementario de:': 'Avec le soutien complémentaire de :',
	"Logo ETSO": "Logo ETSO",
	"Logo de Thal-IA": "Logo Thal-IA",
	"Logo BITESO": "Logo BITESO"
};

Object.assign(esToEn, {
	'Indicadores del catálogo': 'Catalogue indicators',
	'Ver listado de obras': "View list of works",
	'Ver listado de dramaturgos': "View list of playwrights",
	'Examen de autorías es un espacio dedicado a la': 'Examen de autorías is a space devoted to',
	'atribución computacional': "large-scale computational authorship",
	'de autoría en el teatro': "attribution in",
	'del Siglo de Oro a gran escala. La plataforma, desarrollada por Álvaro Cuéllar y Germán Vega':
		"Golden Age theatre. The platform, developed by Álvaro Cuéllar and Germán Vega",
	'contraste de hipótesis autorales.': 'testing of authorship hypotheses.',
	'Los textos han sido': 'The texts have been',
	'modernizados y regularizados': 'modernized and regularized',
	'para hacer posible su comparación, y se han depurado': 'to make comparison possible, and they have been cleaned',
	'en lo posible para reducir interferencias (por ejemplo, acotaciones y marcas de intervención). A':
		"as far as possible to minimize interference from features such as stage directions and speaker labels. On",
	'partir de esta base, el sitio permite confrontar atribuciones transmitidas por la tradición con':
		"this basis, the site lets users compare traditional attributions with",
	'propuestas derivadas del análisis cuantitativo del estilo. El objetivo no es sustituir la lectura':
		'proposals derived from quantitative analysis of style. The aim is not to replace philological reading,',
	'filológica, sino aportar evidencia adicional, reproducible y acumulativa que ayude a orientar futuras':
		'but to provide additional, reproducible, cumulative evidence that can help guide future',
	'comprobaciones documentales y críticas.': 'documentary and critical checks.',
	'El corpus se nutre de': 'The corpus draws on',
	'fuentes abiertas y de aportaciones de investigadores y grupos': 'open sources and contributions from researchers and groups',
	', e integra': ', and it also includes',
	'también textos procedentes de transcripciones automáticas de impresos y manuscritos antiguos. Se':
		"texts derived from automatic transcriptions of early printed texts and manuscripts. We",
	'aceptan consultas, colaboraciones y propuestas de ampliación: si dispones de una obra o conoces cómo':
		'welcome queries, collaborations, and proposals for expansion: if you have a work or know how',
	'acceder a ella, escríbenos y nos comprometemos a reconocer tu contribución y a compartir los resultados del análisis.':
		'to access one, write to us and we will acknowledge your contribution and share the analysis results.',
	'La fecha "hasta" debe ser mayor o igual que la fecha "desde".':
		"The \"to\" date must be on or after the \"from\" date.",
	'No se pudieron cargar los indicadores.': 'The indicators could not be loaded.',
	'No se pudieron cargar los filtros': 'The filters could not be loaded',
	'No se pudieron cargar los resultados': 'The results could not be loaded',
	'Preparando resultados y contextos...': 'Preparing results and contexts...',
	'Buscando en TEXORO...': 'Searching TEXORO...',
	'Los resultados están recalculados sobre el subconjunto filtrado.':
		'Results are recalculated over the filtered subset.',
	'Distribución general de ocurrencias': 'Overall occurrence distribution',
	'Comparativa por términos': 'Term comparison',
	'Métrica activa:': 'Active metric:',
	'Se muestran los primeros 6 términos de la consulta.': 'The first 6 terms in the query are shown.',
	'Uso de términos por autor': 'Term use by author',
	'Uso de términos por género': 'Term use by genre',
	'No hay datos suficientes de autoría para comparar términos.':
		'There is not enough authorship data to compare terms.',
	'No hay datos suficientes de género para comparar términos.': 'There is not enough genre data to compare terms.',
	'Caracteres permitidos:': 'Allowed characters:',
	'letras, números, espacios y los comodines': 'letters, numbers, spaces, and the wildcards',
	'Términos adicionales:': 'Additional terms:',
	'puedes exigir que aparezcan todos, al menos uno, o buscar cualquiera de los términos.':
		"you can require all of them to appear, require at least one to appear, or search for any of the terms.",
	'Proximidad:': 'Proximity:',
	'añade términos que deban aparecer cerca de la búsqueda principal, con distancia máxima y orden.':
		"add terms that must appear near the main search term and specify the maximum distance and the order in which the terms must appear.",
	'limita por título, género, atribución tradicional, atribución estilométrica o estado del texto.':
		'limit by title, genre, traditional attribution, stylometric attribution, or text status.',
	'La consulta interpretada resume antes de buscar qué se enviará al motor.':
		"Before you run a search, the interpreted query shows what will be sent to the search engine.",
	'Los resultados se ordenan por relevancia y número de ocurrencias.':
		'Results are sorted by relevance and number of occurrences.',
	'En cada obra se cargan contextos breves de las primeras ocurrencias visibles.':
		"For each work, short excerpts are loaded to show the context of the first visible occurrences.",
	'El detalle de ocurrencias muestra fragmentos localizados y posición aproximada en la obra.':
		"Occurrence details show the matching passages and their approximate locations in the work.",
	'La exportación XLSX guarda consulta, filtros, resultados y ocurrencias disponibles.':
		'The XLSX export stores the query, filters, results, and available occurrences.',
	'Derechos, licencias y condiciones de reutilización de contenidos, datos, textos y materiales de ETSO.':
		'Rights, licenses, and reuse conditions for ETSO content, data, texts, and materials.',
	'Salvo indicación contraria, los contenidos descriptivos elaborados por ETSO pueden consultarse, citarse y reutilizarse con fines académicos y no comerciales, siempre que se indique la procedencia (':
		'Unless otherwise indicated, descriptive content produced by ETSO may be consulted, cited, and reused for academic and non-commercial purposes, provided that its source is acknowledged (',
	'Los textos identificados como procedentes de BITESO se ofrecen bajo licencia Creative Commons CC BY-NC 4.0 cuando así conste expresamente en su ficha.':
		"Texts identified as coming from BITESO are available under a Creative Commons CC BY-NC 4.0 license when this is expressly stated on the details page for the text.",
	'El corpus de TEXORO se ofrece únicamente como herramienta de búsqueda textual. Los fragmentos mostrados son contextos breves de consulta y no permiten ni autorizan la reconstrucción, descarga, copia o reutilización de los textos completos. Algunos textos integrados en TEXORO proceden de investigadores, proyectos o instituciones que conservan sus derechos sobre los materiales aportados.':
		"The TEXORO corpus is available solely for text searches. The short excerpts displayed provide context for search results. They neither enable nor authorize users to reconstruct, download, copy, or reuse the full texts. Some texts in TEXORO come from researchers, projects, or institutions that retain the rights to the materials they supplied.",
	'Los datos del Examen de autorías, los resúmenes y los metadatos pueden citarse de forma puntual. La extracción masiva, reproducción íntegra o reutilización sustancial de la base de datos de ETSO requiere autorización expresa.':
		"Data from Examen de autorías, summaries, and metadata may be cited selectively. Bulk extraction, reproduction in full, or substantial reuse of the ETSO database requires express authorization.",
	'Las imágenes, documentos, logotipos y materiales procedentes de terceros se rigen por las condiciones indicadas por sus respectivas fuentes o titulares.':
		'Images, documents, logos, and materials from third parties are governed by the conditions indicated by their respective sources or rights holders.',
	'La identidad visual y diseño de ETSO queda protegida por los derechos de autor. El código fuente y componentes técnicos están disponibles en abierto en':
		'ETSO’s visual identity and design are protected by copyright. The source code and technical components are openly available on',
	', pero su uso o adaptación para proyectos externos requiere autorización y atribución adecuada.':
		', but their use or adaptation for external projects requires authorization and appropriate attribution.',
	'Para solicitar autorización para usos no previstos en esta página, puede contactarse con el equipo del proyecto':
		'To request authorization for uses not covered on this page, you may contact the project team',
	'Política de privacidad y tratamiento de datos personales en la web de ETSO.':
		'Privacy policy and personal data processing on the ETSO website.',
	'Responsable del tratamiento:': 'Data controller:',
	'ETSO recoge y trata únicamente los datos personales necesarios para el funcionamiento de la web y para la gestión de las comunicaciones enviadas por las personas usuarias.':
		'ETSO collects and processes only the personal data necessary for the operation of the website and for managing communications sent by users.',
	'Los datos facilitados a través de formularios, correo electrónico u otros canales de contacto se utilizarán exclusivamente para responder a la consulta, gestionar colaboraciones o atender solicitudes relacionadas con el proyecto.':
		'Data provided through forms, email, or other contact channels will be used exclusively to answer the query, manage collaborations, or handle requests related to the project.',
	'La web puede registrar datos técnicos básicos de navegación, como dirección IP, fecha y hora de acceso, navegador o páginas visitadas, con fines de seguridad, mantenimiento técnico y análisis general del funcionamiento del sitio.':
		'The website may record basic technical browsing data, such as IP address, access date and time, browser, or pages visited, for security, technical maintenance, and general analysis of site operation.',
	'Los datos personales no se cederán a terceros, salvo obligación legal o cuando sea necesario para la prestación técnica del servicio mediante proveedores de alojamiento, despliegue, formularios, analítica o correo electrónico.':
		'Personal data will not be transferred to third parties except under legal obligation or when necessary for the technical provision of the service through hosting, deployment, forms, analytics, or email providers.',
	'Los datos se conservarán durante el tiempo necesario para cumplir la finalidad para la que fueron recogidos y, en su caso, para atender responsabilidades legales o administrativas.':
		'Data will be kept for the time necessary to fulfill the purpose for which it was collected and, where applicable, to address legal or administrative responsibilities.',
	'Las personas usuarias pueden solicitar el acceso, rectificación, supresión, limitación u oposición al tratamiento de sus datos, así como cualquier otra información relacionada con su privacidad, escribiendo al equipo del proyecto.':
		"Users may write to the project team to request access to their data, have their data corrected or erased, request restrictions on processing, object to processing, or ask for further information about their privacy.",
	'ETSO no utiliza los datos personales para fines comerciales ni para la elaboración de perfiles publicitarios.':
		"ETSO does not use personal data for commercial purposes or to create advertising profiles.",
	'Esta política podrá actualizarse para reflejar cambios técnicos, legales o de funcionamiento de la web.':
		'This policy may be updated to reflect technical, legal, or operational changes to the website.',
	'Formulario y direcciones de contacto para consultas, colaboraciones y solicitudes relacionadas con ETSO.':
		'Contact form and addresses for queries, collaborations, and requests related to ETSO.',
	'ETSO está abierto a todo tipo de consultas, colaboraciones, preguntas y peticiones.':
		'ETSO is open to all kinds of queries, collaborations, questions, and requests.',
	'Estaremos encantados de ayudar a todo aquel que lo requiera a través del siguiente':
		'We will be happy to help anyone who needs it through the following',
	'formulario.': 'form.',
	'Nombre': 'Name',
	'Correo electrónico': 'Email',
	'Asunto': 'Subject',
	'Consulta sobre ETSO': 'Query about ETSO',
	'Mensaje': 'Message',
	'El envío abrirá tu aplicación de correo predeterminada con el mensaje ya preparado.':
		'Submitting will open your default email application with the message already prepared.',
	'Preparar correo': 'Prepare email',
	'Correos de contacto': 'Contact email addresses',
	'Si lo prefieres, también puedes escribir directamente a cualquiera de estas direcciones:':
		'If you prefer, you can also write directly to either of these addresses:',
	'Acceso a información complementaria sobre transcripciones automáticas, equipo y contacto de ETSO.':
		"Learn more about automatic transcription and the ETSO team, and find out how to contact us.",
	'Acceso a información complementaria sobre la API, transcripciones automáticas, equipo y contacto de ETSO.':
		"Learn more about the API, automatic transcription, and the ETSO team, and find out how to contact us.",
	'Selecciona una sección:': 'Select a section:',
	'Modelos y procesos de transcripción automática aplicados a impresos y manuscritos teatrales del Siglo de Oro.':
		'Automatic transcription models and processes applied to printed and manuscript Golden Age plays.',
	'Procesamiento textual': 'Text processing',
	'Procesos de transcripción automática.': 'Automatic transcription processes.',
	'Recientemente hemos desarrollado procesos de transcripción automática gracias a la': 'We have recently developed automatic transcription processes thanks to the',
	'ahora parte de CETSO y TEXORO.': "now part of CETSO and TEXORO.",
	'impresos transcritos y modernizados automáticamente': "printed texts automatically transcribed and modernized",
	'manuscritos incorporados a los flujos de trabajo del proyecto': 'manuscripts incorporated into the project workflows',
	'de acierto aproximado en impresos': "approximate accuracy for printed texts",
	'de acierto aproximado en manuscritos': 'approximate accuracy for manuscripts',
	'Los tres modelos empleados son públicos y cualquiera puede emplearlos a través de la':
		'The three models used are public and anyone can use them through the',
	'Modelo entrenado para la transcripción automática de impresos teatrales del Siglo de Oro.':
		'Model trained for the automatic transcription of printed Golden Age plays.',
	'Versión orientada a la modernización ortográfica automática de impresos ya transcritos.':
		"Version designed to automatically modernize spelling in existing transcriptions of printed texts.",
	'Modelo centrado en manuscritos teatrales, con modernización ortográfica y detección de rasgos relevantes.':
		'Model focused on theatrical manuscripts, with spelling modernization and detection of relevant features.',
	'Estos modelos nos permiten transcribir impresos y manuscritos teatrales con un alto grado':
		"These models allow us to transcribe plays in print and manuscript form with a high degree",
	'de precisión: aproximadamente un 99 % de acierto en impresos y un 90 % en manuscritos.':
		"of accuracy: approximately 99% for printed texts and 90% for manuscripts.",
	'Nuestras transcripciones, además, pueden modernizar automáticamente la ortografía a las':
		'Our transcriptions can also automatically modernize spelling according to',
	'normas actuales y detectar ciertos elementos, como cursivas.':
		'current standards and detect certain elements, such as italics.',
	'Ejemplo de transcripción automática aplicada a un texto teatral del Siglo de Oro.':
		'Example of automatic transcription applied to a Golden Age theatrical text.',
	'Segundo ejemplo de transcripción automática y modernización ortográfica.':
		'Second example of automatic transcription and spelling modernization.',
	'Si te interesa saber más sobre la herramienta, cómo aplicar nuestros modelos de transcripción':
		"If you would like to learn more about the tool or how to apply our transcription models",
	'a tus documentos, o si necesitas una transcripción concreta de un impreso o manuscrito sobre':
		"to your documents, or if you need a transcription of a particular printed text or manuscript",
	'la que trabajar, por favor, contacta con Álvaro Cuéllar.':
		'to work on, please contact Álvaro Cuéllar.',
	'Texto digital de': 'Digital text for',
	'Texto digital BITESO de': 'BITESO digital text for',
	'disponible en ETSO.': 'available on ETSO.',
	'Puede incluir errores u omisiones. Si dispones de una edición mejor, te agradecemos que contactes':
		'It may include errors or omissions. If you have a better edition, we would be grateful if you contacted',
	'con nosotros para incorporar actualizaciones.': 'us so that we can incorporate updates.',
	'Este contenido se ofrece bajo la licencia Creative Commons CC BY-NC 4.0. Reutilización permitida':
		'This content is offered under the Creative Commons CC BY-NC 4.0 license. Reuse is allowed',
	'con cita; usos comerciales no permitidos.': 'with citation; commercial uses are not allowed.',
	'Ver detalles de la licencia Creative Commons CC BY-NC 4.0':
		'View Creative Commons CC BY-NC 4.0 license details',
	'Licencia Creative Commons CC BY-NC 4.0': 'Creative Commons CC BY-NC 4.0 license',
	'Navegación del texto BITESO': 'BITESO text navigation',
	'Cerrar navegación de jornadas': 'Close act navigation',
	'Abrir navegación de jornadas': 'Open act navigation',
	'Resumen automático de': 'Automatic summary of',
	'obra del corpus de ETSO.': 'work in the ETSO corpus.',
	'A continuación se ofrece un resumen automático no revisado de la obra, generado con ChatGPT':
		'Below is an unreviewed automatic summary of the work, generated with ChatGPT',
	'(modelo 5.4) a partir del texto disponible. Puede incluir errores y omisiones. Si detectas':
		'(model 5.4) from the available text. It may include errors and omissions. If you detect',
	'problemas o incoherencias, te agradecemos que contactes con nosotros para incorporar':
		'problems or inconsistencies, we would be grateful if you contacted us so that we can incorporate',
	'actualizaciones.': 'updates.',
	'Resumen automático de la obra': 'Automatic summary of the work',
	'Resumen completo': 'Full summary',
	'No hay resumen breve disponible. Puedes consultar el resumen automático completo.':
		'No short summary is available. You can consult the full automatic summary.',
	'No hay resumen disponible para esta obra.': 'No summary is available for this work.',
	'Metadatos de la obra': 'Work metadata',
	'Información de la obra': 'Work information',
	'Texto BITESO': 'BITESO text',
	'Ficha obra': "Work details",
	'Sin atribución tradicional determinada': "Traditional attribution undetermined",
	'No apunta hacia ningún autor de forma clara': 'Does not point clearly to any author',
	'Análisis estilométrico:': 'Stylometric analysis:',
	'(posible colaboración).': '(possible collaboration).',
	'Fecha de adición': 'Date added',
	'Estamos trabajando para vincular esta obra con': 'We are working to link this work with',
	'Visualización experimental de relaciones estilométricas entre obras de Examen de autorías.':
		'Experimental visualization of stylometric relationships between works in Examen de autorías.',
	'Visualización experimental de relaciones estilométricas. Cada obra se conecta con sus tres obras más cercanas según las distancias de obra completa.':
		"Experimental visualization of stylometric relationships. Each work is linked to the three works closest to it based on stylometric distances calculated using the full texts.",
	'Título, género y atribuciones': 'Title, genre, and attributions',
	'Busca por palabras del título, género, atribución tradicional o atribución estilométrica.':
		'Search by words in the title, genre, traditional attribution, or stylometric attribution.',

	'Limpiar': 'Clear',
	'Tradicional': 'Traditional',
	'Autor': 'Author',
	'Permite seleccionar hasta': "You can select up to",
	'autores para colorear sus obras en la red.': 'authors to color their works in the network.',
	'Colores de autores seleccionados': "Colors for selected authors",
	'Obra seleccionada': 'Selected work',
	'Centrar': 'Center',
	'Ficha': "Details",
	'Obras conectadas (se indican las 3 más próximas)': 'Connected works (the 3 closest are shown)',
	'Calculando red de fuerzas...': "Computing force-directed layout...",
	'No se pudo cargar el grafo': 'The graph could not be loaded',
	'La vista 3D requiere WebGL. Puedes buscar una obra y consultar sus conexiones en el listado de esta página.':
		'The 3D view requires WebGL. You can search for a work and see its connections in the list on this page.',
	'Listado de obras indexadas en TEXORO, con acceso a sus fichas y metadatos.':
		"List of works indexed in TEXORO, with links to each work’s details and metadata.",
	'Listado alfabético de las obras indexadas en TEXORO. Usa el buscador para localizar una obra y entrar directamente en su ficha.':
		"Alphabetical list of works indexed in TEXORO. Use the search field to find a work and go directly to its details page.",
	'obras visibles': 'visible works',
	'Listado de autores presentes en TEXORO, con sus obras asociadas por atribución tradicional.':
		"List of authors in TEXORO and the works traditionally attributed to them.",
	'Listado alfabético de los autores presentes en TEXORO según la atribución tradicional. Usa el buscador para localizar un nombre o una obra.':
		"Alphabetical list of authors in TEXORO based on traditional attributions. Use the search field to find a name or a work.",
	'Buscar autor': "Search for an author",

	'No hay autores que coincidan con la búsqueda.': 'No authors match the search.',
	'autores visibles': 'visible authors',
	'Listado de obras disponibles en Examen de autorías, con fichas, atribuciones e informes estilométricos.':
		"List of works available in Examen de autorías, with details, attributions, and stylometric reports for each work.",
	'Listado alfabético de las obras disponibles en Examen de autorías. Usa el buscador para localizar una obra y entrar directamente en su ficha.':
		"Alphabetical list of works available in Examen de autorías. Use the search field to find a work and go directly to its details page.",
	'Listado de dramaturgos presentes en Examen de autorías, con acceso a sus obras y relaciones estilométricas.':
		"List of playwrights in Examen de autorías, with links to their works and the stylometric relationships between them.",
	'Listado alfabético de los dramaturgos presentes en Examen de autorías según la atribución tradicional. Usa el buscador para localizar un nombre o una obra.':
		"Alphabetical list of playwrights in Examen de autorías based on traditional attributions. Use the search field to find a name or a work.",
	'Buscar dramaturgo': "Search for a playwright",
	'No hay dramaturgos que coincidan con la búsqueda.': 'No playwrights match the search.',
	'dramaturgos visibles': 'visible playwrights',
	'Equipo, colaboradores, estudiantes, entidades y recursos vinculados a ETSO.':
		'Team, collaborators, students, institutions, and resources linked to ETSO.',
	'No hay datos de equipo disponibles.': "No team information is available.",
	'Imagen de': 'Image of',
	'Repercusión': 'Impact',
	'Referencias, colaboraciones, noticias y trabajos académicos relacionados con ETSO y su repercusión investigadora.':
		'References, collaborations, news, and academic work related to ETSO and its research impact.',
	'referencias visibles': 'visible references',
	'No hay referencias de repercusión disponibles.': 'No impact references are available.',
	'Años': 'Years',
	'Todas': 'All',
	'Tipo': 'Type',
	'Buscar texto': 'Search text',

	'Relación con ETSO': 'Relationship with ETSO',
	'No hay resultados con los filtros actuales.': 'No results match the current filters.',
	'Artículo': 'Article',
	'Libro': 'Book',
	'Tesis': 'Thesis',
	'Edición': 'Edition',
	'Noticia': 'News',
	'Congreso': 'Conference',
	'Seminario': 'Seminar',
	'Exposición': 'Exhibition',
	'Premio': 'Award',
	'Otra referencia': 'Other reference',
	'Colaboración': 'Collaboration',
	'Mención': 'Mention',
	'Difusión': 'Dissemination',
	'Resultado': 'Result',
	'Reconocimiento': 'Recognition',
	'Acceso temporal': 'Temporary access',
	'Sitio en pruebas': 'Test site',
	'Introduce la contraseña de acceso para entrar en la web mientras el proyecto sigue en revisión.':
		"Enter the password to access the website while the project is under review.",
	'Contraseña': 'Password',
	'La contraseña no es correcta.': 'The password is not correct.',
	'Entrar': 'Enter'
});

Object.assign(esToFr, {
	'Indicadores del catálogo': 'Indicateurs du catalogue',
	'Ver listado de obras': 'Voir la liste des œuvres',
	'Ver listado de dramaturgos': 'Voir la liste des dramaturges',
	'Examen de autorías es un espacio dedicado a la': "Examen de autorías est un espace consacré à",
	'atribución computacional': "l’attribution par des méthodes informatiques",
	'de autoría en el teatro': "des œuvres théâtrales",
	'del Siglo de Oro a gran escala. La plataforma, desarrollada por Álvaro Cuéllar y Germán Vega':
		"du Siècle d'or à grande échelle. La plateforme, développée par Álvaro Cuéllar et Germán Vega",
	'contraste de hipótesis autorales.': "mise à l’épreuve des hypothèses d’attribution.",
	'Los textos han sido': 'Les textes ont été',
	'modernizados y regularizados': 'modernisés et régularisés',
	'para hacer posible su comparación, y se han depurado': 'pour rendre leur comparaison possible, et ils ont été nettoyés',
	'en lo posible para reducir interferencias (por ejemplo, acotaciones y marcas de intervención). A':
		"autant que possible afin de réduire les interférences (par exemple, les didascalies et les indications de prise de parole). À",
	'partir de esta base, el sitio permite confrontar atribuciones transmitidas por la tradición con':
		"partir de cette base, le site permet de confronter les attributions transmises par la tradition avec",
	'propuestas derivadas del análisis cuantitativo del estilo. El objetivo no es sustituir la lectura':
		"des propositions issues de l'analyse quantitative du style. L'objectif n'est pas de remplacer la lecture",
	'filológica, sino aportar evidencia adicional, reproducible y acumulativa que ayude a orientar futuras':
		"philologique, mais d’apporter des éléments supplémentaires, reproductibles et cumulatifs, qui aident à orienter de futures",
	'comprobaciones documentales y críticas.': 'vérifications documentaires et critiques.',
	'El corpus se nutre de': "Le corpus s'appuie sur",
	'fuentes abiertas y de aportaciones de investigadores y grupos': 'des sources ouvertes et des contributions de chercheurs et de groupes',
	', e integra': ', et il intègre',
	'también textos procedentes de transcripciones automáticas de impresos y manuscritos antiguos. Se':
		"également des textes issus de transcriptions automatiques d'imprimés et de manuscrits anciens. Les",
	'aceptan consultas, colaboraciones y propuestas de ampliación: si dispones de una obra o conoces cómo':
		"demandes de renseignements, les collaborations et les propositions d’enrichissement du corpus sont les bienvenues. Si vous disposez d’une œuvre ou savez comment",
	'acceder a ella, escríbenos y nos comprometemos a reconocer tu contribución y a compartir los resultados del análisis.':
		"y accéder, écrivez-nous. Nous nous engageons à mentionner votre contribution et à partager les résultats de l’analyse.",
	'La fecha "hasta" debe ser mayor o igual que la fecha "desde".':
		"La date de fin doit être postérieure ou égale à la date de début.",
	'No se pudieron cargar los indicadores.': "Les indicateurs n'ont pas pu être chargés.",
	'No se pudieron cargar los filtros': "Les filtres n'ont pas pu être chargés",
	'No se pudieron cargar los resultados': "Les résultats n'ont pas pu être chargés",
	'Preparando resultados y contextos...': 'Préparation des résultats et des contextes...',
	'Buscando en TEXORO...': 'Recherche dans TEXORO...',
	'Los resultados están recalculados sobre el subconjunto filtrado.':
		'Les résultats sont recalculés sur le sous-ensemble filtré.',
	'Distribución general de ocurrencias': 'Distribution générale des occurrences',
	'Comparativa por términos': 'Comparaison par termes',
	'Métrica activa:': 'Métrique active :',
	'Se muestran los primeros 6 términos de la consulta.': 'Les 6 premiers termes de la requête sont affichés.',
	'Uso de términos por autor': 'Usage des termes par auteur',
	'Uso de términos por género': 'Usage des termes par genre',
	'No hay datos suficientes de autoría para comparar términos.':
		"Il n'y a pas assez de données d'attribution pour comparer les termes.",
	'No hay datos suficientes de género para comparar términos.':
		"Les données sur les genres littéraires sont insuffisantes pour comparer les termes.",
	'Caracteres permitidos:': 'Caractères autorisés :',
	'letras, números, espacios y los comodines': "lettres, chiffres, espaces et caractères génériques",
	'Términos adicionales:': 'Termes additionnels :',
	'puedes exigir que aparezcan todos, al menos uno, o buscar cualquiera de los términos.':
		"vous pouvez exiger que tous les termes apparaissent ou qu’au moins l’un d’eux apparaisse, ou encore rechercher n’importe lequel de ces termes.",
	'Proximidad:': 'Proximité :',
	'añade términos que deban aparecer cerca de la búsqueda principal, con distancia máxima y orden.':
		"ajoutez les termes qui doivent apparaître à proximité du terme principal, en précisant la distance maximale et l’ordre d’apparition.",
	'limita por título, género, atribución tradicional, atribución estilométrica o estado del texto.':
		"filtrez les résultats par titre, genre, attribution traditionnelle, attribution stylométrique ou état du texte.",
	'La consulta interpretada resume antes de buscar qué se enviará al motor.':
		"La requête interprétée résume avant la recherche ce qui sera envoyé au moteur.",
	'Los resultados se ordenan por relevancia y número de ocurrencias.':
		'Les résultats sont classés par pertinence et nombre d’occurrences.',
	'En cada obra se cargan contextos breves de las primeras ocurrencias visibles.':
		"Pour chaque œuvre, de courts extraits sont chargés pour situer les premières occurrences visibles dans leur contexte.",
	'El detalle de ocurrencias muestra fragmentos localizados y posición aproximada en la obra.':
		'Le détail des occurrences affiche les fragments localisés et leur position approximative dans l’œuvre.',
	'La exportación XLSX guarda consulta, filtros, resultados y ocurrencias disponibles.':
		"L'export XLSX conserve la requête, les filtres, les résultats et les occurrences disponibles.",
	'Derechos, licencias y condiciones de reutilización de contenidos, datos, textos y materiales de ETSO.':
		'Droits, licences et conditions de réutilisation des contenus, données, textes et matériaux d’ETSO.',
	'Salvo indicación contraria, los contenidos descriptivos elaborados por ETSO pueden consultarse, citarse y reutilizarse con fines académicos y no comerciales, siempre que se indique la procedencia (':
		'Sauf indication contraire, les contenus descriptifs élaborés par ETSO peuvent être consultés, cités et réutilisés à des fins académiques et non commerciales, à condition d’en indiquer la provenance (',
	'Los textos identificados como procedentes de BITESO se ofrecen bajo licencia Creative Commons CC BY-NC 4.0 cuando así conste expresamente en su ficha.':
		'Les textes identifiés comme provenant de BITESO sont proposés sous licence Creative Commons CC BY-NC 4.0 lorsque cela est expressément indiqué dans leur fiche.',
	'El corpus de TEXORO se ofrece únicamente como herramienta de búsqueda textual. Los fragmentos mostrados son contextos breves de consulta y no permiten ni autorizan la reconstrucción, descarga, copia o reutilización de los textos completos. Algunos textos integrados en TEXORO proceden de investigadores, proyectos o instituciones que conservan sus derechos sobre los materiales aportados.':
		"Le corpus TEXORO est proposé uniquement comme outil de recherche textuelle. Les fragments affichés sont de courts contextes de consultation et ne permettent ni n'autorisent la reconstruction, le téléchargement, la copie ou la réutilisation des textes complets. Certains textes intégrés à TEXORO proviennent de chercheurs, projets ou institutions qui conservent leurs droits sur les matériaux fournis.",
	'Los datos del Examen de autorías, los resúmenes y los metadatos pueden citarse de forma puntual. La extracción masiva, reproducción íntegra o reutilización sustancial de la base de datos de ETSO requiere autorización expresa.':
		"Les données d’Examen de autorías, les résumés et les métadonnées peuvent être cités ponctuellement. L’extraction massive, la reproduction intégrale ou la réutilisation substantielle de la base de données ETSO requiert une autorisation expresse.",
	'Las imágenes, documentos, logotipos y materiales procedentes de terceros se rigen por las condiciones indicadas por sus respectivas fuentes o titulares.':
		'Les images, documents, logos et matériaux provenant de tiers sont régis par les conditions indiquées par leurs sources ou titulaires respectifs.',
	'La identidad visual y diseño de ETSO queda protegida por los derechos de autor. El código fuente y componentes técnicos están disponibles en abierto en':
		"L'identité visuelle et le design d’ETSO sont protégés par le droit d’auteur. Le code source et les composants techniques sont disponibles en accès ouvert sur",
	', pero su uso o adaptación para proyectos externos requiere autorización y atribución adecuada.':
		', mais leur utilisation ou adaptation pour des projets externes requiert une autorisation et une attribution appropriée.',
	'Para solicitar autorización para usos no previstos en esta página, puede contactarse con el equipo del proyecto':
		'Pour demander une autorisation pour des usages non prévus sur cette page, vous pouvez contacter l’équipe du projet',
	'Política de privacidad y tratamiento de datos personales en la web de ETSO.':
		'Politique de confidentialité et traitement des données personnelles sur le site d’ETSO.',
	'Responsable del tratamiento:': 'Responsable du traitement :',
	'ETSO recoge y trata únicamente los datos personales necesarios para el funcionamiento de la web y para la gestión de las comunicaciones enviadas por las personas usuarias.':
		'ETSO collecte et traite uniquement les données personnelles nécessaires au fonctionnement du site et à la gestion des communications envoyées par les personnes utilisatrices.',
	'Los datos facilitados a través de formularios, correo electrónico u otros canales de contacto se utilizarán exclusivamente para responder a la consulta, gestionar colaboraciones o atender solicitudes relacionadas con el proyecto.':
		'Les données fournies au moyen de formulaires, du courrier électronique ou d’autres canaux de contact seront utilisées exclusivement pour répondre à la demande, gérer des collaborations ou traiter des sollicitations liées au projet.',
	'La web puede registrar datos técnicos básicos de navegación, como dirección IP, fecha y hora de acceso, navegador o páginas visitadas, con fines de seguridad, mantenimiento técnico y análisis general del funcionamiento del sitio.':
		'Le site peut enregistrer des données techniques de navigation de base, comme l’adresse IP, la date et l’heure d’accès, le navigateur ou les pages visitées, à des fins de sécurité, de maintenance technique et d’analyse générale du fonctionnement du site.',
	'Los datos personales no se cederán a terceros, salvo obligación legal o cuando sea necesario para la prestación técnica del servicio mediante proveedores de alojamiento, despliegue, formularios, analítica o correo electrónico.':
		"Les données personnelles ne seront pas transmises à des tiers, sauf obligation légale ou nécessité technique liée au recours à des prestataires de services d’hébergement, de déploiement, de gestion de formulaires, d’analyse d’audience ou de messagerie électronique.",
	'Los datos se conservarán durante el tiempo necesario para cumplir la finalidad para la que fueron recogidos y, en su caso, para atender responsabilidades legales o administrativas.':
		"Les données seront conservées pendant la durée nécessaire à la réalisation de la finalité pour laquelle elles ont été collectées et, le cas échéant, pour faire face à d’éventuelles responsabilités juridiques ou administratives.",
	'Las personas usuarias pueden solicitar el acceso, rectificación, supresión, limitación u oposición al tratamiento de sus datos, así como cualquier otra información relacionada con su privacidad, escribiendo al equipo del proyecto.':
		"Les utilisateurs peuvent écrire à l’équipe du projet pour demander l’accès à leurs données, leur rectification ou leur effacement, pour demander la limitation de leur traitement ou pour s’opposer à ce traitement. Ils peuvent aussi demander toute autre information relative à leur vie privée.",
	'ETSO no utiliza los datos personales para fines comerciales ni para la elaboración de perfiles publicitarios.':
		'ETSO n’utilise pas les données personnelles à des fins commerciales ni pour l’élaboration de profils publicitaires.',
	'Esta política podrá actualizarse para reflejar cambios técnicos, legales o de funcionamiento de la web.':
		'Cette politique pourra être mise à jour pour refléter des changements techniques, juridiques ou de fonctionnement du site.',
	'Formulario y direcciones de contacto para consultas, colaboraciones y solicitudes relacionadas con ETSO.':
		'Formulaire et adresses de contact pour les demandes, collaborations et sollicitations liées à ETSO.',
	'ETSO está abierto a todo tipo de consultas, colaboraciones, preguntas y peticiones.':
		'ETSO est ouvert à tout type de demandes, collaborations, questions et sollicitations.',
	'Estaremos encantados de ayudar a todo aquel que lo requiera a través del siguiente':
		'Nous serons ravis d’aider toute personne qui en aurait besoin au moyen du',
	'formulario.': 'formulaire suivant.',
	'Nombre': 'Nom',
	'Correo electrónico': 'Adresse électronique',
	'Asunto': 'Sujet',
	'Consulta sobre ETSO': 'Demande concernant ETSO',
	'Mensaje': 'Message',
	'El envío abrirá tu aplicación de correo predeterminada con el mensaje ya preparado.':
		"L'envoi ouvrira votre application de courrier par défaut avec le message déjà préparé.",
	'Preparar correo': 'Préparer le courriel',
	'Correos de contacto': 'Adresses de contact',
	'Si lo prefieres, también puedes escribir directamente a cualquiera de estas direcciones:':
		'Si vous préférez, vous pouvez aussi écrire directement à l’une de ces adresses :',
	'Acceso a información complementaria sobre transcripciones automáticas, equipo y contacto de ETSO.':
		"Accès aux informations complémentaires sur les transcriptions automatiques, l’équipe et les coordonnées d’ETSO.",
	'Acceso a información complementaria sobre la API, transcripciones automáticas, equipo y contacto de ETSO.':
		"Accès aux informations complémentaires sur l’API, les transcriptions automatiques, l’équipe et les coordonnées d’ETSO.",
	'Selecciona una sección:': 'Sélectionnez une section :',
	'Modelos y procesos de transcripción automática aplicados a impresos y manuscritos teatrales del Siglo de Oro.':
		"Modèles et processus de transcription automatique appliqués aux imprimés et manuscrits théâtraux du Siècle d'or.",
	'Procesamiento textual': 'Traitement textuel',
	'Procesos de transcripción automática.': 'Processus de transcription automatique.',
	'Recientemente hemos desarrollado procesos de transcripción automática gracias a la':
		'Nous avons récemment développé des processus de transcription automatique grâce à',
	'ahora parte de CETSO y TEXORO.': "désormais partie de CETSO et de TEXORO.",
	'impresos transcritos y modernizados automáticamente': 'imprimés transcrits et modernisés automatiquement',
	'manuscritos incorporados a los flujos de trabajo del proyecto': 'manuscrits intégrés aux flux de travail du projet',
	'de acierto aproximado en impresos': "de précision environ pour les imprimés",
	'de acierto aproximado en manuscritos': "de précision environ pour les manuscrits",
	'Los tres modelos empleados son públicos y cualquiera puede emplearlos a través de la':
		'Les trois modèles utilisés sont publics et chacun peut les employer au moyen de',
	'Modelo entrenado para la transcripción automática de impresos teatrales del Siglo de Oro.':
		"Modèle entraîné pour la transcription automatique d'imprimés théâtraux du Siècle d'or.",
	'Versión orientada a la modernización ortográfica automática de impresos ya transcritos.':
		"Version orientée vers la modernisation orthographique automatique d'imprimés déjà transcrits.",
	'Modelo centrado en manuscritos teatrales, con modernización ortográfica y detección de rasgos relevantes.':
		'Modèle centré sur les manuscrits théâtraux, avec modernisation orthographique et détection de traits pertinents.',
	'Estos modelos nos permiten transcribir impresos y manuscritos teatrales con un alto grado':
		'Ces modèles nous permettent de transcrire des imprimés et manuscrits théâtraux avec un haut degré',
	'de precisión: aproximadamente un 99 % de acierto en impresos y un 90 % en manuscritos.':
		'de précision : environ 99 % pour les imprimés et 90 % pour les manuscrits.',
	'Nuestras transcripciones, además, pueden modernizar automáticamente la ortografía a las':
		'Nos transcriptions peuvent en outre moderniser automatiquement l’orthographe selon les',
	'normas actuales y detectar ciertos elementos, como cursivas.':
		'normes actuelles et détecter certains éléments, comme les italiques.',
	'Ejemplo de transcripción automática aplicada a un texto teatral del Siglo de Oro.':
		"Exemple de transcription automatique appliquée à un texte théâtral du Siècle d'or.",
	'Segundo ejemplo de transcripción automática y modernización ortográfica.':
		'Second exemple de transcription automatique et de modernisation orthographique.',
	'Si te interesa saber más sobre la herramienta, cómo aplicar nuestros modelos de transcripción':
		'Si vous souhaitez en savoir plus sur l’outil, sur la manière d’appliquer nos modèles de transcription',
	'a tus documentos, o si necesitas una transcripción concreta de un impreso o manuscrito sobre':
		"à vos documents, ou si vous avez besoin de la transcription d’un imprimé ou d’un manuscrit en particulier",
	'la que trabajar, por favor, contacta con Álvaro Cuéllar.':
		"pour vos travaux, veuillez contacter Álvaro Cuéllar.",
	'Texto digital de': 'Texte numérique de',
	'Texto digital BITESO de': 'Texte numérique BITESO de',
	'disponible en ETSO.': 'disponible sur ETSO.',
	'Puede incluir errores u omisiones. Si dispones de una edición mejor, te agradecemos que contactes':
		'Il peut contenir des erreurs ou omissions. Si vous disposez d’une meilleure édition, nous vous remercions de nous contacter',
	'con nosotros para incorporar actualizaciones.': 'afin que nous puissions intégrer des mises à jour.',
	'Este contenido se ofrece bajo la licencia Creative Commons CC BY-NC 4.0. Reutilización permitida':
		'Ce contenu est proposé sous licence Creative Commons CC BY-NC 4.0. Réutilisation autorisée',
	'con cita; usos comerciales no permitidos.': "à condition de citer la source. Tout usage commercial est interdit.",
	'Ver detalles de la licencia Creative Commons CC BY-NC 4.0':
		'Voir les détails de la licence Creative Commons CC BY-NC 4.0',
	'Licencia Creative Commons CC BY-NC 4.0': 'Licence Creative Commons CC BY-NC 4.0',
	'Navegación del texto BITESO': 'Navigation du texte BITESO',
	'Cerrar navegación de jornadas': "Fermer le menu de navigation entre les actes",
	'Abrir navegación de jornadas': "Ouvrir le menu de navigation entre les actes",
	'Resumen automático de': 'Résumé automatique de',
	'obra del corpus de ETSO.': 'œuvre du corpus ETSO.',
	'A continuación se ofrece un resumen automático no revisado de la obra, generado con ChatGPT':
		'Voici un résumé automatique non révisé de l’œuvre, généré avec ChatGPT',
	'(modelo 5.4) a partir del texto disponible. Puede incluir errores y omisiones. Si detectas':
		'(modèle 5.4) à partir du texte disponible. Il peut contenir des erreurs et omissions. Si vous détectez',
	'problemas o incoherencias, te agradecemos que contactes con nosotros para incorporar':
		'des problèmes ou incohérences, nous vous remercions de nous contacter afin d’intégrer des',
	'actualizaciones.': 'mises à jour.',
	'Resumen automático de la obra': "Résumé automatique de l'œuvre",
	'Resumen completo': 'Résumé complet',
	'No hay resumen breve disponible. Puedes consultar el resumen automático completo.':
		"Aucun résumé bref n'est disponible. Vous pouvez consulter le résumé automatique complet.",
	'No hay resumen disponible para esta obra.': "Aucun résumé n'est disponible pour cette œuvre.",
	'Metadatos de la obra': "Métadonnées de l'œuvre",
	'Información de la obra': "Informations sur l'œuvre",
	'Texto BITESO': 'Texte BITESO',
	'Ficha obra': "Fiche de l’œuvre",
	'Sin atribución tradicional determinada': 'Aucune attribution traditionnelle déterminée',
	'No apunta hacia ningún autor de forma clara': "Aucun auteur ne se dégage clairement",
	'Análisis estilométrico:': 'Analyse stylométrique :',
	'(posible colaboración).': '(collaboration possible).',
	'Fecha de adición': "Date d'ajout",
	'Estamos trabajando para vincular esta obra con': 'Nous travaillons à relier cette œuvre à',
	'Visualización experimental de relaciones estilométricas entre obras de Examen de autorías.':
		"Visualisation expérimentale des relations stylométriques entre les œuvres d’Examen de autorías.",
	'Visualización experimental de relaciones estilométricas. Cada obra se conecta con sus tres obras más cercanas según las distancias de obra completa.':
		"Visualisation expérimentale des relations stylométriques. Chaque œuvre est reliée aux trois œuvres les plus proches d’après les distances calculées sur les textes intégraux.",
	'Título, género y atribuciones': 'Titre, genre et attributions',
	'Busca por palabras del título, género, atribución tradicional o atribución estilométrica.':
		"Recherchez une œuvre par un ou plusieurs mots du titre, par genre ou par attribution traditionnelle ou stylométrique.",

	'Limpiar': 'Effacer',
	'Tradicional': 'Traditionnelle',
	'Autor': 'Auteur',
	'Permite seleccionar hasta': 'Permet de sélectionner jusqu’à',
	'autores para colorear sus obras en la red.': 'auteurs pour colorer leurs œuvres dans le réseau.',
	'Colores de autores seleccionados': 'Couleurs des auteurs sélectionnés',
	'Obra seleccionada': 'Œuvre sélectionnée',
	'Centrar': 'Centrer',
	'Ficha': 'Fiche',
	'Obras conectadas (se indican las 3 más próximas)': 'Œuvres connectées (les 3 plus proches sont indiquées)',
	'Calculando red de fuerzas...': "Calcul de la disposition du graphe par simulation de forces...",
	'No se pudo cargar el grafo': "Le graphe n'a pas pu être chargé",
	'La vista 3D requiere WebGL. Puedes buscar una obra y consultar sus conexiones en el listado de esta página.':
		'La vue 3D nécessite WebGL. Vous pouvez rechercher une œuvre et consulter ses liens avec les autres œuvres dans la liste de cette page.',
	'Listado de obras indexadas en TEXORO, con acceso a sus fichas y metadatos.':
		'Liste des œuvres indexées dans TEXORO, avec accès à leurs fiches et métadonnées.',
	'Listado alfabético de las obras indexadas en TEXORO. Usa el buscador para localizar una obra y entrar directamente en su ficha.':
		"Liste alphabétique des œuvres indexées dans TEXORO. Utilisez le moteur de recherche pour trouver une œuvre et accéder directement à sa fiche.",
	'obras visibles': 'œuvres visibles',
	'Listado de autores presentes en TEXORO, con sus obras asociadas por atribución tradicional.':
		"Liste des auteurs présents dans TEXORO, avec les œuvres qui leur sont traditionnellement attribuées.",
	'Listado alfabético de los autores presentes en TEXORO según la atribución tradicional. Usa el buscador para localizar un nombre o una obra.':
		"Liste alphabétique des auteurs présents dans TEXORO selon l'attribution traditionnelle. Utilisez le moteur de recherche pour trouver un nom ou une œuvre.",
	'Buscar autor': 'Rechercher un auteur',

	'No hay autores que coincidan con la búsqueda.': 'Aucun auteur ne correspond à la recherche.',
	'autores visibles': 'auteurs visibles',
	'Listado de obras disponibles en Examen de autorías, con fichas, atribuciones e informes estilométricos.':
		"Liste des œuvres disponibles dans Examen de autorías, avec fiches, attributions et rapports stylométriques.",
	'Listado alfabético de las obras disponibles en Examen de autorías. Usa el buscador para localizar una obra y entrar directamente en su ficha.':
		"Liste alphabétique des œuvres disponibles dans Examen de autorías. Utilisez le moteur de recherche pour trouver une œuvre et accéder directement à sa fiche.",
	'Listado de dramaturgos presentes en Examen de autorías, con acceso a sus obras y relaciones estilométricas.':
		"Liste des dramaturges présents dans Examen de autorías, avec accès à leurs œuvres et relations stylométriques.",
	'Listado alfabético de los dramaturgos presentes en Examen de autorías según la atribución tradicional. Usa el buscador para localizar un nombre o una obra.':
		"Liste alphabétique des dramaturges présents dans Examen de autorías selon l'attribution traditionnelle. Utilisez le moteur de recherche pour trouver un nom ou une œuvre.",
	'Buscar dramaturgo': 'Rechercher un dramaturge',
	'No hay dramaturgos que coincidan con la búsqueda.': 'Aucun dramaturge ne correspond à la recherche.',
	'dramaturgos visibles': 'dramaturges visibles',
	'Equipo, colaboradores, estudiantes, entidades y recursos vinculados a ETSO.':
		'Équipe, collaborateurs, étudiants, entités et ressources liés à ETSO.',
	'No hay datos de equipo disponibles.': "Aucune information sur l’équipe n’est disponible.",
	'Imagen de': 'Image de',
	'Repercusión': 'Retombées',
	'Referencias, colaboraciones, noticias y trabajos académicos relacionados con ETSO y su repercusión investigadora.':
		"Références, collaborations, actualités et travaux universitaires liés à ETSO et à ses retombées sur la recherche.",
	'referencias visibles': 'références visibles',
	'No hay referencias de repercusión disponibles.': "Aucune référence sur les retombées d’ETSO n’est disponible.",
	'Años': 'Années',
	'Todas': 'Toutes',
	'Tipo': 'Type',
	'Buscar texto': 'Rechercher dans le texte',

	'Relación con ETSO': 'Relation avec ETSO',
	'No hay resultados con los filtros actuales.': 'Aucun résultat ne correspond aux filtres actuels.',
	'Artículo': 'Article',
	'Libro': 'Livre',
	'Tesis': 'Thèse',
	'Edición': 'Édition',
	'Noticia': 'Actualité',
	'Congreso': 'Congrès',
	'Seminario': 'Séminaire',
	'Exposición': 'Exposition',
	'Premio': 'Prix',
	'Otra referencia': 'Autre référence',
	'Colaboración': 'Collaboration',
	'Mención': 'Mention',
	'Difusión': 'Diffusion',
	'Resultado': 'Résultat',
	'Reconocimiento': 'Reconnaissance',
	'Acceso temporal': 'Accès temporaire',
	'Sitio en pruebas': 'Site en test',
	'Introduce la contraseña de acceso para entrar en la web mientras el proyecto sigue en revisión.':
		"Saisissez le mot de passe pour accéder au site pendant la révision du projet.",
	'Contraseña': 'Mot de passe',
	'La contraseña no es correcta.': "Le mot de passe n'est pas correct.",
	'Entrar': "Accéder au site"
});

Object.assign(esToEn, {
	'Análisis estilométrico de': 'Stylometric analysis of',
	'Informe estilométrico de': 'Stylometric report for',
	'en ETSO.': 'in ETSO.',
	'Obra sin atribución tradicional determinada.': "The traditional attribution of this work is undetermined.",
	'Obra de atribución': 'Work of',
	'desconocida': 'unknown attribution',
	'dos ingenios': 'two authors',
	'tres ingenios': 'three authors',
	'cuatro ingenios': 'four authors',
	'cinco ingenios': 'five authors',
	'seis ingenios': 'six authors',
	'siete ingenios': 'seven authors',
	'ocho ingenios': 'eight authors',
	'nueve ingenios': 'nine authors',
	'diez ingenios': 'ten authors',
	'Obra atribuida a': 'Work attributed to',
	'Obra atribuida a la escritura en colaboración entre': "Work attributed to a collaboration between",
	'Obra atribuida a la colaboración de': "Work jointly attributed to",
	'Obra atribuida alternativamente a': 'Work alternatively attributed to',
	'Obra atribuida alternativamente a la colaboración de':
		"Work alternatively attributed to a collaboration between",
	'a la colaboración de': "to a collaboration between",
	'Los análisis de estilometría no permiten asociar esta obra de forma clara con ningún perfil autorial del corpus.':
		'The stylometric analyses do not allow this work to be clearly associated with any authorial profile in the corpus.',
	'Los análisis no pueden asociar esta obra con el perfil estilístico del autor tradicional, debido a lo reducido de su corpus. Tampoco identifican de forma clara una alternativa autorial.':
		"The analyses cannot link this work to the stylistic profile of the author to whom it is traditionally attributed because too few works by that author are available for comparison. The analyses do not clearly point to another author either.",
	'Los análisis no permiten contrastar de forma concluyente las atribuciones tradicionales, debido a la insuficiencia de perfiles autoriales independientes. Tampoco identifican con claridad una alternativa.':
		'The analyses do not allow the traditional attributions to be tested conclusively because there are insufficient independent authorial profiles. Nor do they clearly identify an alternative.',
	'Esta obra no ha sido analizada estilométricamente, por lo que no es posible valorar su asociación con ningún perfil autorial del corpus.':
		'This work has not been analyzed stylometrically, so it is not possible to assess its association with any authorial profile in the corpus.',
	'Los resultados estilométricos disponibles requieren una revisión en profundidad antes de formular una conclusión autorial.':
		"The available stylometric results require an in-depth review before any conclusion can be drawn about authorship.",
	'Los análisis de estilometría permiten asociar esta obra de forma clara con el perfil autorial de':
		'The stylometric analyses allow this work to be clearly associated with the authorial profile of',
	'Los análisis de estilometría permiten asociar esta obra con el perfil autorial de':
		'The stylometric analyses allow this work to be associated with the authorial profile of',
	'Los análisis de estilometría permiten asociar esta obra con los perfiles autoriales de':
		'The stylometric analyses allow this work to be associated with the authorial profiles of',
	'por cuanto algunas de sus obras aparecen en las primeras posiciones, aunque no de forma concluyente.':
		"because some of their works rank among the closest matches, although the evidence is inconclusive.",
	'Los resultados estilométricos disponibles requieren revisión antes de formular una conclusión autorial.':
		"The available stylometric results must be reviewed before any conclusion can be drawn about authorship.",
	'Se ofrecen a continuación las 20 obras con usos léxicos más cercanos, tanto a la obra completa como, cuando es posible, a cada una de sus jornadas, empleando un corpus constituido por {examWorks} obras de {examAuthors} autores diferentes. Las distancias han sido calculadas usando las frecuencias de las 500 palabras más usuales con el método Delta de Burrows. Cuanto mayor cercanía hay a 0,0 es mayor la afinidad.':
		'The 20 works with the closest lexical usage are shown below, both for the complete work and, when possible, for each act, using a corpus made up of {examWorks} works by {examAuthors} different authors. Distances have been calculated from the frequencies of the 500 most frequent words using Burrows’s Delta method. The closer the value is to 0.0, the greater the affinity.',
	'Informe generado desde Turso para validar visualización y flujo de consulta.':
		'Report generated from Turso to validate visualization and query flow.',
	'Se muestran las distancias cargadas en work_distances desde Turso. En la versión final, esta sección podrá enriquecerse con servicios de cálculo oficiales del proyecto.':
		'Distances loaded into work_distances from Turso are shown. In the final version, this section may be enriched with the project’s official calculation services.'
});

Object.assign(esToFr, {
	'Análisis estilométrico de': 'Analyse stylométrique de',
	'Informe estilométrico de': 'Rapport stylométrique de',
	'en ETSO.': "sur ETSO.",
	'Obra sin atribución tradicional determinada.': 'Œuvre sans attribution traditionnelle déterminée.',
	'Obra de atribución': 'Œuvre d’attribution',
	'desconocida': 'inconnue',
	'dos ingenios': 'deux auteurs',
	'tres ingenios': 'trois auteurs',
	'cuatro ingenios': 'quatre auteurs',
	'cinco ingenios': 'cinq auteurs',
	'seis ingenios': 'six auteurs',
	'siete ingenios': 'sept auteurs',
	'ocho ingenios': 'huit auteurs',
	'nueve ingenios': 'neuf auteurs',
	'diez ingenios': 'dix auteurs',
	'Obra atribuida a': 'Œuvre attribuée à',
	'Obra atribuida a la escritura en colaboración entre': "Œuvre dont la rédaction est attribuée à une collaboration entre",
	'Obra atribuida a la colaboración de': 'Œuvre attribuée à la collaboration de',
	'Obra atribuida alternativamente a': 'Œuvre attribuée alternativement à',
	'Obra atribuida alternativamente a la colaboración de':
		'Œuvre attribuée alternativement à la collaboration de',
	'a la colaboración de': 'à la collaboration de',
	'Los análisis de estilometría no permiten asociar esta obra de forma clara con ningún perfil autorial del corpus.':
		"Les analyses stylométriques ne permettent pas d'associer clairement cette œuvre à un profil d'auteur du corpus.",
	'Los análisis no pueden asociar esta obra con el perfil estilístico del autor tradicional, debido a lo reducido de su corpus. Tampoco identifican de forma clara una alternativa autorial.':
		"Le corpus de l’auteur auquel la tradition attribue cette œuvre est trop restreint pour que les analyses permettent de la rattacher à son profil stylistique. Elles ne font pas non plus ressortir clairement d’autre attribution possible.",
	'Los análisis no permiten contrastar de forma concluyente las atribuciones tradicionales, debido a la insuficiencia de perfiles autoriales independientes. Tampoco identifican con claridad una alternativa.':
		"Les analyses ne permettent pas d’évaluer de manière concluante les attributions traditionnelles, faute d’un nombre suffisant de profils d’auteur indépendants. Elles ne font pas non plus ressortir clairement d’autre attribution possible.",
	'Esta obra no ha sido analizada estilométricamente, por lo que no es posible valorar su asociación con ningún perfil autorial del corpus.':
		"Cette œuvre n'a pas été analysée stylométriquement ; il n'est donc pas possible d'évaluer son association avec un profil d'auteur du corpus.",
	'Los resultados estilométricos disponibles requieren una revisión en profundidad antes de formular una conclusión autorial.':
		"Il faut réexaminer en profondeur les résultats stylométriques disponibles avant de tirer une conclusion sur l’attribution de l’œuvre.",
	'Los análisis de estilometría permiten asociar esta obra de forma clara con el perfil autorial de':
		"Les analyses stylométriques permettent d'associer clairement cette œuvre au profil d'auteur de",
	'Los análisis de estilometría permiten asociar esta obra con el perfil autorial de':
		"Les analyses stylométriques permettent d'associer cette œuvre au profil d'auteur de",
	'Los análisis de estilometría permiten asociar esta obra con los perfiles autoriales de':
		"Les analyses stylométriques permettent d'associer cette œuvre aux profils d'auteur de",
	'por cuanto algunas de sus obras aparecen en las primeras posiciones, aunque no de forma concluyente.':
		"car certaines de leurs œuvres figurent en tête du classement, sans que cela suffise pour conclure.",
	'Los resultados estilométricos disponibles requieren revisión antes de formular una conclusión autorial.':
		"Il faut réexaminer les résultats stylométriques disponibles avant de tirer une conclusion sur l’attribution de l’œuvre.",
	'Se ofrecen a continuación las 20 obras con usos léxicos más cercanos, tanto a la obra completa como, cuando es posible, a cada una de sus jornadas, empleando un corpus constituido por {examWorks} obras de {examAuthors} autores diferentes. Las distancias han sido calculadas usando las frecuencias de las 500 palabras más usuales con el método Delta de Burrows. Cuanto mayor cercanía hay a 0,0 es mayor la afinidad.':
		"Les 20 œuvres aux usages lexicaux les plus proches sont présentées ci-dessous, à la fois pour l'œuvre complète et, lorsque c'est possible, pour chacun de ses actes, à partir d'un corpus de {examWorks} œuvres de {examAuthors} auteurs différents. Les distances ont été calculées avec les fréquences des 500 mots les plus usuels selon la méthode Delta de Burrows. Plus la valeur est proche de 0,0, plus l'affinité est grande.",
	'Informe generado desde Turso para validar visualización y flujo de consulta.':
		'Rapport généré depuis Turso pour valider la visualisation et le flux de consultation.',
	'Se muestran las distancias cargadas en work_distances desde Turso. En la versión final, esta sección podrá enriquecerse con servicios de cálculo oficiales del proyecto.':
		'Les distances chargées dans work_distances depuis Turso sont affichées. Dans la version finale, cette section pourra être enrichie par les services de calcul officiels du projet.'
});

const correctionLiteralTranslations: Record<Exclude<Locale, 'es'>, Record<string, string>> = {
	en: {
		'Proponer corrección': "Suggest a correction",
		'Enviar propuesta': 'Send proposal',
		'Texto propuesto': 'Proposed text',
		'Resumen propuesto': 'Proposed summary',
		'(opcional)': '(optional)',
		'Comentario': 'Comment',
		'Nombre': 'Name',
		'Email': 'Email',
		'Cancelar': 'Cancel',
		'Sitio web': 'Website',
		'BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o una corrección textual, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"BITESO is a library in development. If you spot a typo, a reading that could be improved or another issue with the text, you can suggest a correction. We review all suggestions before incorporating them into the library. If you provide your name, we will acknowledge your contribution on this page. You can submit the full text with your changes or simply explain what needs improving in the comment box.",
		'ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"ETSO provides automatically generated summaries as a starting point. If you spot a typo, an inconsistency or wording that could be improved, you can suggest a change. We review all suggestions before incorporating them into the summary. If you provide your name, we will acknowledge your contribution on this page. You can submit the full text with your changes or simply explain what needs improving in the comment box.",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a BITESO.':
			"Thank you. We have received your suggested correction and will review it before incorporating it into BITESO.",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a ETSO.':
			"Thank you. We have received your suggested correction and will review it before incorporating it into ETSO.",
		'La propuesta debe incluir una corrección textual o un comentario.':
			'The proposal must include a textual correction or a comment.',
		'La propuesta supera la longitud máxima permitida.': 'The proposal exceeds the maximum allowed length.',
		'El email introducido no parece válido.': 'The email address entered does not look valid.',
		'Solicitud no válida.': 'Invalid request.',
		'Demasiados envíos. Inténtalo de nuevo más tarde.': 'Too many submissions. Please try again later.',
		'No se pudo enviar la propuesta.': 'The proposal could not be sent.',
		'La propuesta debe ser distinta del texto actual.': 'The proposal must differ from the current text.',
		'La propuesta debe ser distinta del resumen actual.': 'The proposal must differ from the current summary.'
	},
	fr: {
		'Proponer corrección': 'Proposer une correction',
		'Enviar propuesta': 'Envoyer la proposition',
		'Texto propuesto': 'Texte proposé',
		'Resumen propuesto': 'Résumé proposé',
		'(opcional)': '(facultatif)',
		'Comentario': 'Commentaire',
		'Nombre': 'Nom',
		'Email': 'Email',
		'Cancelar': 'Annuler',
		'Sitio web': 'Site web',
		'BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o una corrección textual, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"BITESO est une bibliothèque en construction. Vous pouvez nous proposer une modification si vous avez repéré une coquille, une leçon discutable ou un passage à corriger. Nous examinerons votre proposition avant de l’intégrer. Elle ne sera pas publiée automatiquement. Si vous indiquez votre nom, votre contribution sera mentionnée sur cette page. Vous pouvez laisser le texte intégral avec vos modifications ou simplement expliquer dans le commentaire ce qui serait à améliorer.",
		'ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"ETSO propose des résumés automatiques pour faciliter une première approche des œuvres. Vous pouvez nous proposer une modification si vous avez repéré une coquille, une incohérence ou une formulation à améliorer. Nous examinerons votre proposition avant de l’intégrer. Elle ne sera pas publiée automatiquement. Si vous indiquez votre nom, votre contribution sera mentionnée sur cette page. Vous pouvez laisser le texte intégral avec vos modifications ou simplement expliquer dans le commentaire ce qui serait à améliorer.",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a BITESO.':
			'Merci. Votre proposition de correction a bien été envoyée et sera relue avant d’être intégrée à BITESO.',
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a ETSO.':
			'Merci. Votre proposition de correction a bien été envoyée et sera relue avant d’être intégrée à ETSO.',
		'La propuesta debe incluir una corrección textual o un comentario.':
			'La proposition doit inclure une correction textuelle ou un commentaire.',
		'La propuesta supera la longitud máxima permitida.': 'La proposition dépasse la longueur maximale autorisée.',
		'El email introducido no parece válido.': "L'adresse email saisie ne semble pas valide.",
		'Solicitud no válida.': 'Demande non valide.',
		'Demasiados envíos. Inténtalo de nuevo más tarde.': 'Trop d’envois. Veuillez réessayer plus tard.',
		'No se pudo enviar la propuesta.': "La proposition n'a pas pu être envoyée.",
		'La propuesta debe ser distinta del texto actual.': 'La proposition doit être différente du texte actuel.',
		'La propuesta debe ser distinta del resumen actual.': 'La proposition doit être différente du résumé actuel.'
	},
	pt: {
		'Proponer corrección': 'Propor correção',
		'Enviar propuesta': 'Enviar proposta',
		'Texto propuesto': 'Texto proposto',
		'Resumen propuesto': 'Resumo proposto',
		'(opcional)': '(opcional)',
		'Comentario': 'Comentário',
		'Nombre': 'Nome',
		'Email': 'Email',
		'Cancelar': 'Cancelar',
		'Sitio web': 'Site',
		'BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o una corrección textual, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"BITESO é uma biblioteca em construção. Se você encontrou um erro tipográfico, uma leitura que possa ser aprimorada ou um trecho que precise de correção, pode propor uma alteração. A proposta não será publicada automaticamente: será revista antes de ser incorporada. Se indicar o seu nome, sua contribuição será reconhecida nesta página. Você pode manter todo o texto com as modificações que considerar adequadas ou explicar diretamente no comentário o que deveria ser melhorado.",
		'ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"O ETSO oferece resumos automáticos como ajuda inicial. Se você encontrou um erro tipográfico ou uma incoerência, ou se tem uma sugestão para melhorar a redação, pode propor uma alteração. A proposta não será publicada automaticamente: será revista antes de ser incorporada. Se indicar o seu nome, sua contribuição será reconhecida nesta página. Você pode manter todo o texto com as modificações que considerar adequadas ou explicar diretamente no comentário o que deveria ser melhorado.",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a BITESO.':
			'Obrigado. Sua proposta de correção foi enviada corretamente e será revista antes de ser incorporada ao BITESO.',
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a ETSO.':
			'Obrigado. Sua proposta de correção foi enviada corretamente e será revista antes de ser incorporada ao ETSO.',
		'La propuesta debe incluir una corrección textual o un comentario.':
			'A proposta deve incluir uma correção textual ou um comentário.',
		'La propuesta supera la longitud máxima permitida.': 'A proposta ultrapassa o comprimento máximo permitido.',
		'El email introducido no parece válido.': 'O email introduzido não parece válido.',
		'Solicitud no válida.': 'Pedido inválido.',
		'Demasiados envíos. Inténtalo de nuevo más tarde.': 'Demasiados envios. Tente novamente mais tarde.',
		'No se pudo enviar la propuesta.': 'Não foi possível enviar a proposta.',
		'La propuesta debe ser distinta del texto actual.': 'A proposta deve ser diferente do texto atual.',
		'La propuesta debe ser distinta del resumen actual.': 'A proposta deve ser diferente do resumo atual.'
	},
	it: {
		'Proponer corrección': "Proponi una correzione",
		'Enviar propuesta': 'Invia proposta',
		'Texto propuesto': 'Testo proposto',
		'Resumen propuesto': 'Riassunto proposto',
		'(opcional)': '(opzionale)',
		'Comentario': 'Commento',
		'Nombre': 'Nome',
		'Email': 'Email',
		'Cancelar': 'Annulla',
		'Sitio web': 'Sito web',
		'BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o una corrección textual, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"BITESO è una biblioteca in costruzione. Se hai individuato un refuso, una lettura migliorabile o una correzione testuale, puoi proporci una modifica. La proposta non sarà pubblicata automaticamente. La esamineremo prima di integrare la modifica nel testo. Se indichi il tuo nome, il tuo contributo sarà riconosciuto in questa pagina. Puoi mantenere tutto il testo con le modifiche che ritieni opportune oppure spiegare direttamente nel commento che cosa andrebbe migliorato.",
		'ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"ETSO offre riassunti automatici come aiuto iniziale. Se hai individuato un refuso, un’incoerenza o un passaggio da riformulare, puoi proporci una modifica. La proposta non sarà pubblicata automaticamente. La esamineremo prima di integrare la modifica nel riassunto. Se indichi il tuo nome, il tuo contributo sarà riconosciuto in questa pagina. Puoi mantenere tutto il testo con le modifiche che ritieni opportune oppure spiegare direttamente nel commento che cosa andrebbe migliorato.",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a BITESO.':
			"Grazie. La tua proposta di correzione è stata inviata correttamente e sarà esaminata prima di essere incorporata in BITESO.",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a ETSO.':
			"Grazie. La tua proposta di correzione è stata inviata correttamente e sarà esaminata prima di essere incorporata in ETSO.",
		'La propuesta debe incluir una corrección textual o un comentario.':
			'La proposta deve includere una correzione testuale o un commento.',
		'La propuesta supera la longitud máxima permitida.': 'La proposta supera la lunghezza massima consentita.',
		'El email introducido no parece válido.': "L'email inserita non sembra valida.",
		'Solicitud no válida.': 'Richiesta non valida.',
		'Demasiados envíos. Inténtalo de nuevo más tarde.': 'Troppi invii. Riprova più tardi.',
		'No se pudo enviar la propuesta.': 'Non è stato possibile inviare la proposta.',
		'La propuesta debe ser distinta del texto actual.': 'La proposta deve essere diversa dal testo attuale.',
		'La propuesta debe ser distinta del resumen actual.': 'La proposta deve essere diversa dal riassunto attuale.'
	},
	de: {
		'Proponer corrección': 'Korrektur vorschlagen',
		'Enviar propuesta': 'Vorschlag senden',
		'Texto propuesto': 'Vorgeschlagener Text',
		'Resumen propuesto': 'Vorgeschlagene Zusammenfassung',
		'(opcional)': '(optional)',
		'Comentario': 'Kommentar',
		'Nombre': 'Name',
		'Email': "E-Mail-Adresse",
		'Cancelar': 'Abbrechen',
		'Sitio web': 'Website',
		'BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o una corrección textual, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"BITESO ist eine Bibliothek im Aufbau. Wenn Sie einen Tippfehler entdecken, eine bessere Lesart kennen oder eine andere Textstelle korrigieren möchten, können Sie uns eine Änderung vorschlagen. Ihr Vorschlag wird vor der Übernahme geprüft und daher nicht automatisch veröffentlicht. Wenn Sie Ihren Namen angeben, wird Ihr Beitrag auf dieser Seite gewürdigt. Sie können den vollständigen Text mit Ihren Änderungen einreichen oder im Kommentar direkt erklären, was verbessert werden sollte.",
		'ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"ETSO bietet automatisch erstellte Zusammenfassungen zur ersten Orientierung. Wenn Sie einen Tippfehler oder eine Unstimmigkeit entdecken oder eine Formulierung verbessern möchten, können Sie uns eine Änderung vorschlagen. Ihr Vorschlag wird vor der Übernahme geprüft und daher nicht automatisch veröffentlicht. Wenn Sie Ihren Namen angeben, wird Ihr Beitrag auf dieser Seite gewürdigt. Sie können den vollständigen Text mit Ihren Änderungen einreichen oder im Kommentar direkt erklären, was verbessert werden sollte.",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a BITESO.':
			'Danke. Ihr Korrekturvorschlag wurde erfolgreich gesendet und wird vor der Aufnahme in BITESO geprüft.',
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a ETSO.':
			'Danke. Ihr Korrekturvorschlag wurde erfolgreich gesendet und wird vor der Aufnahme in ETSO geprüft.',
		'La propuesta debe incluir una corrección textual o un comentario.':
			'Der Vorschlag muss eine Textkorrektur oder einen Kommentar enthalten.',
		'La propuesta supera la longitud máxima permitida.': 'Der Vorschlag überschreitet die maximal zulässige Länge.',
		'El email introducido no parece válido.': 'Die eingegebene E-Mail-Adresse scheint nicht gültig zu sein.',
		'Solicitud no válida.': 'Ungültige Anfrage.',
		'Demasiados envíos. Inténtalo de nuevo más tarde.': 'Zu viele Einsendungen. Bitte versuchen Sie es später erneut.',
		'No se pudo enviar la propuesta.': 'Der Vorschlag konnte nicht gesendet werden.',
		'La propuesta debe ser distinta del texto actual.': 'Der Vorschlag muss sich vom aktuellen Text unterscheiden.',
		'La propuesta debe ser distinta del resumen actual.': 'Der Vorschlag muss sich von der aktuellen Zusammenfassung unterscheiden.'
	},
	zh: {
		'Proponer corrección': '提交更正建议',
		'Enviar propuesta': '发送建议',
		'Texto propuesto': '建议文本',
		'Resumen propuesto': '建议摘要',
		'(opcional)': '（可选）',
		'Comentario': '说明',
		'Nombre': '姓名',
		'Email': "电子邮箱",
		'Cancelar': '取消',
		'Sitio web': '网站',
		'BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o una corrección textual, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"BITESO 是一个正在建设中的文库。如果你发现错字、原文释读有待商榷之处或其他需要校订的地方，可以向我们提出修改建议。建议不会自动发布，须经审核后方可采纳。如果你填写姓名，我们会在本页署名致谢。你可以保留全文并直接修改，也可以在说明中指出需要改进的地方。",
		'ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"ETSO 提供自动生成的摘要，供初步参考。如果你发现错字、前后不一致之处或可以改进的表述，可以向我们提出修改建议。建议不会自动发布，须经审核后方可采纳。如果你填写姓名，我们会在本页署名致谢。你可以保留全文并直接修改，也可以在说明中指出需要改进的地方。",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a BITESO.':
			'谢谢。你的更正建议已成功发送，并将在纳入 BITESO 之前经过审核。',
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a ETSO.':
			'谢谢。你的更正建议已成功发送，并将在纳入 ETSO 之前经过审核。',
		'La propuesta debe incluir una corrección textual o un comentario.': '建议必须包含文本校正或说明。',
		'La propuesta supera la longitud máxima permitida.': '建议超过了允许的最大长度。',
		'El email introducido no parece válido.': '输入的电子邮件地址似乎无效。',
		'Solicitud no válida.': '请求无效。',
		'Demasiados envíos. Inténtalo de nuevo más tarde.': '提交次数过多。请稍后再试。',
		'No se pudo enviar la propuesta.': '无法发送建议。',
		'La propuesta debe ser distinta del texto actual.': '建议必须不同于当前文本。',
		'La propuesta debe ser distinta del resumen actual.': '建议必须不同于当前摘要。'
	},
	ja: {
		'Proponer corrección': '修正を提案',
		'Enviar propuesta': '提案を送信',
		'Texto propuesto': '提案する本文',
		'Resumen propuesto': '提案する要約',
		'(opcional)': '（任意）',
		'Comentario': 'コメント',
		'Nombre': '名前',
		'Email': "メールアドレス",
		'Cancelar': 'キャンセル',
		'Sitio web': 'ウェブサイト',
		'BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o una corrección textual, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"BITESO は構築中の電子図書館です。誤植や、読み方を再検討すべき箇所など、本文に修正が必要な点があれば、修正案をお寄せください。提案は自動的には公開されず、内容を確認したうえで反映されます。お名前をご記入いただいた場合は、このページに協力者として掲載します。必要な修正を加えた全文をそのまま送信することも、改善すべき点をコメント欄で直接ご説明いただくこともできます。",
		'ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"ETSO では、作品の概要をつかむ手がかりとして自動生成した要約を提供しています。誤字や矛盾、表現を改善できる箇所があれば、修正案をお寄せください。提案は自動的には公開されず、内容を確認したうえで反映されます。お名前をご記入いただいた場合は、このページに協力者として掲載します。必要な修正を加えた全文をそのまま送信することも、改善すべき点をコメント欄で直接ご説明いただくこともできます。",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a BITESO.':
			'ありがとうございます。修正提案は正常に送信され、BITESO に取り込まれる前に確認されます。',
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a ETSO.':
			'ありがとうございます。修正提案は正常に送信され、ETSO に取り込まれる前に確認されます。',
		'La propuesta debe incluir una corrección textual o un comentario.': '提案には本文修正またはコメントを含める必要があります。',
		'La propuesta supera la longitud máxima permitida.': '提案が許可された最大長を超えています。',
		'El email introducido no parece válido.': '入力されたメールアドレスは有効ではないようです。',
		'Solicitud no válida.': '無効なリクエストです。',
		'Demasiados envíos. Inténtalo de nuevo más tarde.': '送信回数が多すぎます。後でもう一度お試しください。',
		'No se pudo enviar la propuesta.': '提案を送信できませんでした。',
		'La propuesta debe ser distinta del texto actual.': '提案は現在の本文と異なる必要があります。',
		'La propuesta debe ser distinta del resumen actual.': '提案は現在の要約と異なる必要があります。'
	},
	ko: {
		'Proponer corrección': '수정 제안',
		'Enviar propuesta': '제안 보내기',
		'Texto propuesto': '제안 텍스트',
		'Resumen propuesto': '제안 요약',
		'(opcional)': '(선택)',
		'Comentario': '의견',
		'Nombre': '이름',
		'Email': "이메일",
		'Cancelar': '취소',
		'Sitio web': '웹사이트',
		'BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o una corrección textual, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"BITESO는 현재 구축 중인 디지털 도서관입니다. 오자나 잘못 판독한 부분 등 본문에서 고칠 곳을 발견하시면 수정을 제안해 주세요. 수정 제안은 자동으로 게시되지 않으며 검토를 거쳐 반영됩니다. 이름을 입력하시면 이 페이지에 기여자로 표시됩니다. 수정 사항을 반영한 텍스트 전체를 제출하거나 의견란에 개선이 필요한 부분을 직접 설명해 주세요.",
		'ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"ETSO는 작품의 내용을 파악하는 데 도움이 되도록 자동 생성된 요약을 제공합니다. 오자나 앞뒤가 맞지 않는 내용, 다듬을 표현을 발견하시면 수정을 제안해 주세요. 수정 제안은 자동으로 게시되지 않으며 검토를 거쳐 반영됩니다. 이름을 입력하시면 이 페이지에 기여자로 표시됩니다. 수정 사항을 반영한 텍스트 전체를 제출하거나 의견란에 개선이 필요한 부분을 직접 설명해 주세요.",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a BITESO.':
			'감사합니다. 수정 제안이 정상적으로 전송되었으며 BITESO에 반영되기 전에 검토됩니다.',
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a ETSO.':
			'감사합니다. 수정 제안이 정상적으로 전송되었으며 ETSO에 반영되기 전에 검토됩니다.',
		'La propuesta debe incluir una corrección textual o un comentario.': '제안에는 텍스트 수정 또는 의견이 포함되어야 합니다.',
		'La propuesta supera la longitud máxima permitida.': '제안이 허용된 최대 길이를 초과했습니다.',
		'El email introducido no parece válido.': '입력한 이메일이 유효하지 않은 것 같습니다.',
		'Solicitud no válida.': '유효하지 않은 요청입니다.',
		'Demasiados envíos. Inténtalo de nuevo más tarde.': '제출이 너무 많습니다. 나중에 다시 시도해 주세요.',
		'No se pudo enviar la propuesta.': '제안을 보낼 수 없습니다.',
		'La propuesta debe ser distinta del texto actual.': '제안은 현재 텍스트와 달라야 합니다.',
		'La propuesta debe ser distinta del resumen actual.': '제안은 현재 요약과 달라야 합니다.'
	},
	ru: {
		'Proponer corrección': 'Предложить исправление',
		'Enviar propuesta': 'Отправить предложение',
		'Texto propuesto': 'Предлагаемый текст',
		'Resumen propuesto': "Предлагаемый вариант краткого содержания",
		'(opcional)': '(необязательно)',
		'Comentario': 'Комментарий',
		'Nombre': 'Имя',
		'Email': "Электронная почта",
		'Cancelar': 'Отмена',
		'Sitio web': 'Сайт',
		'BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o una corrección textual, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"Библиотека BITESO находится в стадии разработки. Если вы обнаружили опечатку, хотите предложить другое прочтение какого-либо места или исправить текст, вы можете прислать нам свои предложения. Перед публикацией мы проверим каждое из них. Если вы укажете своё имя, мы отметим ваш вклад на этой странице. Вы можете внести правки в полный текст или просто объяснить в комментарии, что следует улучшить.",
		'ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			"Для первого знакомства с произведениями ETSO предлагает автоматически составленные краткие содержания. Если вы заметили опечатку, несоответствие или неудачную формулировку, вы можете предложить исправление. Перед публикацией мы проверим каждое предложение. Если вы укажете своё имя, мы отметим ваш вклад на этой странице. Вы можете внести правки в полный текст или просто объяснить в комментарии, что следует улучшить.",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a BITESO.':
			"Спасибо. Мы получили предложенную вами правку и проверим её перед внесением в BITESO.",
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a ETSO.':
			"Спасибо. Мы получили предложенную вами правку и проверим её перед внесением в ETSO.",
		'La propuesta debe incluir una corrección textual o un comentario.':
			'Предложение должно содержать текстовую правку или комментарий.',
		'La propuesta supera la longitud máxima permitida.': 'Предложение превышает максимально допустимую длину.',
		'El email introducido no parece válido.': 'Введенный адрес электронной почты выглядит недействительным.',
		'Solicitud no válida.': 'Недействительный запрос.',
		'Demasiados envíos. Inténtalo de nuevo más tarde.': 'Слишком много отправок. Попробуйте позже.',
		'No se pudo enviar la propuesta.': 'Не удалось отправить предложение.',
		'La propuesta debe ser distinta del texto actual.': 'Предложение должно отличаться от текущего текста.',
		'La propuesta debe ser distinta del resumen actual.': "Предлагаемый вариант должен отличаться от текущего краткого содержания."
	},
	ar: {
		'Proponer corrección': 'اقتراح تصحيح',
		'Enviar propuesta': 'إرسال الاقتراح',
		'Texto propuesto': 'النص المقترح',
		'Resumen propuesto': 'الملخص المقترح',
		'(opcional)': '(اختياري)',
		'Comentario': 'تعليق',
		'Nombre': 'الاسم',
		'Email': 'البريد الإلكتروني',
		'Cancelar': 'إلغاء',
		'Sitio web': "الموقع الإلكتروني",
		'BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o una corrección textual, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			'BITESO مكتبة قيد الإنشاء. إذا وجدت خطأ مطبعيا أو قراءة يمكن تحسينها أو تصحيحا نصيا، يمكنك اقتراح تعديل. لن ينشر الاقتراح تلقائيا: سيخضع للمراجعة قبل إدراجه. إذا كتبت اسمك فسيتم الاعتراف بمساهمتك في هذه الصفحة. يمكنك الإبقاء على النص كاملا مع التعديلات التي تراها مناسبة، أو شرح ما ينبغي تحسينه مباشرة في التعليق.',
		'ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente qué habría que mejorar en el comentario.':
			'يوفر ETSO ملخصات آلية بوصفها مساعدة أولية. إذا وجدت خطأ مطبعيا أو تناقضا أو صياغة يمكن تحسينها، يمكنك اقتراح تعديل. لن ينشر الاقتراح تلقائيا: سيخضع للمراجعة قبل إدراجه. إذا كتبت اسمك فسيتم الاعتراف بمساهمتك في هذه الصفحة. يمكنك الإبقاء على النص كاملا مع التعديلات التي تراها مناسبة، أو شرح ما ينبغي تحسينه مباشرة في التعليق.',
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a BITESO.':
			'شكرا لك. تم إرسال اقتراح التصحيح بنجاح وسيخضع للمراجعة قبل إدراجه في BITESO.',
		'Gracias. Tu propuesta de corrección se ha enviado correctamente y será revisada antes de incorporarse a ETSO.':
			'شكرا لك. تم إرسال اقتراح التصحيح بنجاح وسيخضع للمراجعة قبل إدراجه في ETSO.',
		'La propuesta debe incluir una corrección textual o un comentario.': 'يجب أن يتضمن الاقتراح تصحيحا نصيا أو تعليقا.',
		'La propuesta supera la longitud máxima permitida.': 'يتجاوز الاقتراح الحد الأقصى المسموح به للطول.',
		'El email introducido no parece válido.': 'عنوان البريد الإلكتروني المدخل لا يبدو صالحا.',
		'Solicitud no válida.': 'طلب غير صالح.',
		'Demasiados envíos. Inténtalo de nuevo más tarde.': "تجاوزت الحد المسموح به لعدد مرات الإرسال. حاول مرة أخرى لاحقًا.",
		'No se pudo enviar la propuesta.': 'تعذر إرسال الاقتراح.',
		'La propuesta debe ser distinta del texto actual.': 'يجب أن يختلف الاقتراح عن النص الحالي.',
		'La propuesta debe ser distinta del resumen actual.': 'يجب أن يختلف الاقتراح عن الملخص الحالي.'
	}
};

export const literalTranslations: Record<Exclude<Locale, 'es'>, Record<string, string>> = {
	en: { ...esToEn, ...correctionLiteralTranslations.en, ...completeCopyTranslations.en },
	fr: { ...esToFr, ...correctionLiteralTranslations.fr, ...completeCopyTranslations.fr },
	pt: { ...esToPt, ...correctionLiteralTranslations.pt, ...completeCopyTranslations.pt },
	it: { ...esToIt, ...correctionLiteralTranslations.it, ...completeCopyTranslations.it },
	de: { ...esToDe, ...correctionLiteralTranslations.de, ...completeCopyTranslations.de },
	zh: { ...esToZh, ...correctionLiteralTranslations.zh, ...completeCopyTranslations.zh },
	ja: { ...esToJa, ...correctionLiteralTranslations.ja, ...completeCopyTranslations.ja },
	ko: { ...esToKo, ...correctionLiteralTranslations.ko, ...completeCopyTranslations.ko },
	ru: { ...esToRu, ...correctionLiteralTranslations.ru, ...completeCopyTranslations.ru },
	ar: { ...esToAr, ...correctionLiteralTranslations.ar, ...completeCopyTranslations.ar }
};

for (const locale of SUPPORTED_LOCALES) {
	uiTranslations[locale].nav.infoItems.unshift({ href: newsPath, label: newsLabels[locale].title });
	if (locale === DEFAULT_LOCALE) continue;
	const copy = seoCopyByLocale[locale];
	Object.assign(literalTranslations[locale], interfaceMessages(locale), exampleTranslations(locale), {
		[SITE_NAME]: uiTranslations[locale].seo.siteName,
		[TEXORO_SEO_TITLE]: copy.texoroTitle,
		[TEXORO_SEO_DESCRIPTION]: copy.texoroDescription,
		[DEFAULT_SEO_DESCRIPTION]: copy.defaultDescription,
		['No se pudo cargar el resumen. Inténtalo de nuevo más tarde.']: copy.summaryLoadError
	});
}

const authorshipLabels: Record<Exclude<Locale, 'es'>, string> = {
	en: 'Authorship', fr: "Attribution", pt: 'Autoria', it: "Attribuzione", de: 'Autorschaft',
	zh: "作者归属", ja: "作者帰属", ko: "저자 귀속", ru: "Атрибуция", ar: "نسبة العمل إلى مؤلفه"
};
for (const [locale, label] of Object.entries(authorshipLabels)) {
	literalTranslations[locale as Exclude<Locale, 'es'>]['Autoría'] = label;
}

const workPaginationLabels: Record<Exclude<Locale, 'es'>, string> = {
	en: "Works pagination",
	fr: "Pagination des œuvres",
	pt: "Paginação de obras",
	it: "Paginazione delle opere",
	de: "Seitennavigation der Werke",
	zh: "作品分页",
	ja: "作品一覧のページ切り替え",
	ko: "작품 페이지 탐색",
	ru: "Навигация по страницам произведений",
	ar: "التنقل بين صفحات الأعمال"
};
for (const [locale, label] of Object.entries(workPaginationLabels)) {
	literalTranslations[locale as Exclude<Locale, 'es'>]['Paginación de obras'] = label;
}

// Attribution fragments are translated explicitly, never by the document runtime.
const explicitOnlyTranslations: Record<Exclude<Locale, 'es'>, Record<string, string>> = {
	en: { 'no identificados': 'unidentified', 'un ingenio no identificado': 'one unidentified author', 'solo o en colaboración con': 'alone or in collaboration with',  a: 'to', y: 'and', o: 'or' },
	fr: { 'no identificados': 'non identifiés', 'un ingenio no identificado': 'un auteur non identifié', 'solo o en colaboración con': 'seul ou en collaboration avec',  a: 'à', y: 'et', o: 'ou' },
	pt: { 'no identificados': 'não identificados', 'un ingenio no identificado': 'um autor não identificado', 'solo o en colaboración con': 'só ou em colaboração com',  a: 'a', y: 'e', o: 'ou' },
	it: { 'no identificados': 'non identificati', 'un ingenio no identificado': 'un autore non identificato', 'solo o en colaboración con': 'da solo o in collaborazione con',  a: 'a', y: 'e', o: 'o' },
	de: { 'no identificados': 'nicht identifiziert', 'un ingenio no identificado': 'ein nicht identifizierter Autor', 'solo o en colaboración con': 'allein oder in Zusammenarbeit mit',  a: 'an', y: 'und', o: 'oder' },
	zh: { 'no identificados': '身份不明', 'un ingenio no identificado': '一位身份不明的作者', 'solo o en colaboración con': '独立创作或与以下作者合作',  a: '归于', y: '和', o: '或' },
	ja: { 'no identificados': '身元不明', 'un ingenio no identificado': '身元不明の作者一人', 'solo o en colaboración con': '単独または次の作者との共作',  a: '帰属先：', y: 'および', o: 'または' },
	ko: { 'no identificados': '신원 미상', 'un ingenio no identificado': '신원 미상의 작가 한 명', 'solo o en colaboración con': '단독 또는 다음 작가와 공동 집필',  a: '귀속 대상:', y: '및', o: '또는' },
	ru: { 'no identificados': 'не установлены', 'un ingenio no identificado': 'один неустановленный автор', 'solo o en colaboración con': 'единолично или в соавторстве с',  a: '', y: 'и', o: 'или' },
	ar: { 'no identificados': 'غير معروفين', 'un ingenio no identificado': 'مؤلف واحد غير معروف', 'solo o en colaboración con': 'منفردًا أو بالتعاون مع',  a: 'إلى', y: 'و', o: 'أو' }
};

export const isSupportedLocale = (value: string): value is Locale =>
	(SUPPORTED_LOCALES as readonly string[]).includes(value);

export const splitLocalePath = (pathname: string): LocalePath => {
	const [firstSegment] = pathname.split('/').filter(Boolean);
	if (firstSegment && isSupportedLocale(firstSegment) && firstSegment !== DEFAULT_LOCALE) {
		const stripped = pathname.slice(firstSegment.length + 1) || '/';
		return { locale: firstSegment, pathname: stripped.startsWith('/') ? stripped : `/${stripped}` };
	}
	return { locale: DEFAULT_LOCALE, pathname };
};

export const getLocaleFromPath = (pathname: string): Locale => splitLocalePath(pathname).locale;

export const stripLocaleFromPath = (pathname: string): string => splitLocalePath(pathname).pathname;

export const getLocaleTextDirection = (locale: Locale): 'ltr' | 'rtl' => (locale === 'ar' ? 'rtl' : 'ltr');

export const localizePath = (path: string, locale: Locale): string => {
	if (!path || path.startsWith('#')) return path;
	if (/^[a-z][a-z\d+.-]*:/i.test(path) || path.startsWith('//')) return path;

	const [pathnameWithQuery, hash = ''] = path.split('#');
	const hashSuffix = hash ? `#${hash}` : '';
	const [pathnameOnly, query = ''] = pathnameWithQuery.split('?');
	const querySuffix = query ? `?${query}` : '';
	const pathname = pathnameOnly.startsWith('/') ? pathnameOnly : `/${pathnameOnly}`;
	const stripped = stripLocaleFromPath(pathname);

	if (locale === DEFAULT_LOCALE) return `${stripped}${querySuffix}${hashSuffix}`;
	if (isAssetLikePath(stripped)) return `${stripped}${querySuffix}${hashSuffix}`;
	return `/${locale}${stripped === '/' ? '' : stripped}${querySuffix}${hashSuffix}`;
};

export const localizeUrl = (pathOrUrl: string, locale: Locale): string => {
	if (/^https?:\/\//i.test(pathOrUrl)) {
		const url = new URL(pathOrUrl);
		if (url.origin !== SITE_URL) return pathOrUrl;
		url.pathname = localizePath(url.pathname, locale);
		return url.toString();
	}
	return `${SITE_URL}${localizePath(pathOrUrl, locale)}`;
};

export const getLocalizedAlternates = (pathOrUrl: string): Array<{ locale: Locale | 'x-default'; href: string }> => {
	const url = /^https?:\/\//i.test(pathOrUrl) ? new URL(pathOrUrl) : new URL(pathOrUrl, SITE_URL);
	const internalPath = stripLocaleFromPath(url.pathname);
	const suffix = `${url.search}${url.hash}`;
	return [
		...SUPPORTED_LOCALES.map((locale) => ({
			locale,
			href: `${SITE_URL}${localizePath(`${internalPath}${suffix}`, locale)}`
		})),
		{ locale: 'x-default', href: `${SITE_URL}${internalPath}${suffix}` }
	];
};

export const translateText = (locale: Locale, value: string): string => {
	if (locale === DEFAULT_LOCALE) return value;
	const explicitTranslations = explicitOnlyTranslations[locale];
	if (Object.hasOwn(explicitTranslations, value)) return explicitTranslations[value];
	const dictionary = literalTranslations[locale];
	return Object.hasOwn(dictionary, value) ? dictionary[value] : value;
};

export const formatMessage = (
	locale: Locale,
	source: string,
	values: Record<string, string | number>
): string => translateText(locale, source).replace(/\{(\w+)\}/g, (token, key: string) =>
	Object.hasOwn(values, key) ? String(values[key]) : token
);

export const translateJsonLd = (locale: Locale, value: unknown): unknown => {
	if (locale === DEFAULT_LOCALE) return value;
	if (Array.isArray(value)) return value.map((item) => translateJsonLd(locale, item));
	if (!value || typeof value !== 'object') return typeof value === 'string' ? translateText(locale, value) : value;

	return Object.fromEntries(
		Object.entries(value).map(([key, entry]) => {
			if (key === 'inLanguage') return [key, locale];
			if ((key === 'url' || key === '@id') && typeof entry === 'string') return [key, localizeUrl(entry, locale)];
			return [key, translateJsonLd(locale, entry)];
		})
	);
};

export const getUiTranslations = (locale: Locale): UiTranslations => uiTranslations[locale] ?? uiTranslations.es;

export const isAssetLikePath = (pathname: string): boolean => {
	const normalized = pathname.startsWith('/') ? pathname.slice(1) : pathname;
	if (!normalized) return false;
	const [firstSegment] = normalized.split('/');
	if (firstSegment === '_app' || firstSegment === 'images') return true;
	if (firstSegment === 'api') return normalized !== 'api';
	if (firstSegment === 'favicon.svg' || firstSegment === 'robots.txt' || firstSegment === 'sitemap.xml') return true;
	return /\.[a-z0-9]{2,5}$/i.test(normalized);
};
