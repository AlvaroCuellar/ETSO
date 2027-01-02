import { translateText, type Locale } from '$lib/i18n';

// A genre can have a different meaning in the interface (e.g. Consulta).
// Only translate the display label, never the filter value or the work title.
const genres: Record<string, Record<Exclude<Locale, 'es'>, string>> = {
	"Academia literaria": {
		en: "Literary academy", fr: "Académie littéraire", pt: "Academia literária", it: "Accademia letteraria", de: "Literarische Akademie", zh: "文学雅集", ja: "文芸アカデミー", ko: "문학 아카데미", ru: "Литературная академия", ar: "أكاديمية أدبية"
	},
	"Acción en prosa": {
		en: "Dramatic action in prose", fr: "Action en prose", pt: "Ação em prosa", it: "Azione in prosa", de: "Bühnenhandlung in Prosa", zh: "散文体剧作", ja: "散文劇", ko: "산문극", ru: "Драматическое действо в прозе", ar: "عمل درامي نثري"
	},
	"Actas": {
		en: "Proceedings", fr: "Actes", pt: "Atas", it: "Atti", de: "Protokolle", zh: "会议记录", ja: "議事録", ko: "회의록", ru: "Протоколы", ar: "محاضر"
	},
	"Anales": {
		en: "Annals", fr: "Annales", pt: "Anais", it: "Annali", de: "Annalen", zh: "编年史", ja: "編年史", ko: "연대기", ru: "Анналы", ar: "حوليات"
	},
	"Aprobación": {
		en: "Approval for publication", fr: "Approbation", pt: "Aprovação", it: "Approvazione", de: "Druckgenehmigung", zh: "书稿审准书", ja: "出版許可のための審査評", ko: "출판 승인문", ru: "Одобрение цензора", ar: "إجازة الطبع"
	},
	"Auto": {
		en: "Auto", fr: "Auto", pt: "Auto", it: "Auto", de: "Auto", zh: "Auto", ja: "Auto", ko: "Auto", ru: "Auto", ar: "Auto"
	},
	"Auto alegórico": {
		en: "Allegorical auto", fr: "Auto allégorique", pt: "Auto alegórico", it: "Auto allegorico", de: "Allegorisches Auto", zh: "Auto（寓意剧）", ja: "Auto（寓意劇）", ko: "우의적 Auto", ru: "Auto (аллегорическое)", ar: "Auto رمزي"
	},
	"Auto cortesano": {
		en: "Courtly auto", fr: "Auto de cour", pt: "Auto cortesão", it: "Auto di corte", de: "Höfisches Auto", zh: "Auto（宫廷剧）", ja: "Auto（宮廷劇）", ko: "궁정 Auto", ru: "Auto (придворное)", ar: "Auto بلاطي"
	},
	"Auto de Navidad": {
		en: "Christmas auto", fr: "Auto de Noël", pt: "Auto de Natal", it: "Auto natalizio", de: "Auto zu Weihnachten", zh: "Auto（圣诞剧）", ja: "Auto（降誕劇）", ko: "성탄절 Auto", ru: "Auto (рождественское)", ar: "Auto لعيد الميلاد"
	},
	"Auto hagiográfico": {
		en: "Hagiographic auto", fr: "Auto hagiographique", pt: "Auto hagiográfico", it: "Auto agiografico", de: "Hagiografisches Auto", zh: "Auto（圣徒传题材）", ja: "Auto（聖人伝劇）", ko: "성인전 형식의 Auto", ru: "Auto (житийное)", ar: "Auto عن سير القديسين"
	},
	"Auto jurídico": {
		en: "Legal auto", fr: "Auto juridique", pt: "Auto jurídico", it: "Auto di argomento giuridico", de: "Juristisches Auto", zh: "Auto（司法题材）", ja: "Auto（法廷劇）", ko: "법률 주제의 Auto", ru: "Auto (на правовую тему)", ar: "Auto قضائي"
	},
	"Autobiografía": {
		en: "Autobiography", fr: "Autobiographie", pt: "Autobiografia", it: "Autobiografia", de: "Autobiografie", zh: "自传", ja: "自伝", ko: "자서전", ru: "Автобиография", ar: "سيرة ذاتية"
	},
	"Autobiografía en verso": {
		en: "Autobiography in verse", fr: "Autobiographie en vers", pt: "Autobiografia em verso", it: "Autobiografia in versi", de: "Autobiografie in Versen", zh: "韵文体自传", ja: "韻文自伝", ko: "운문 자서전", ru: "Автобиография в стихах", ar: "سيرة ذاتية شعرية"
	},
	"Autobiografía espiritual": {
		en: "Spiritual autobiography", fr: "Autobiographie spirituelle", pt: "Autobiografia espiritual", it: "Autobiografia spirituale", de: "Geistliche Autobiografie", zh: "灵修自传", ja: "霊的自伝", ko: "영적 자서전", ru: "Духовная автобиография", ar: "سيرة ذاتية روحية"
	},
	"Avisos": {
		en: "Newsletters", fr: "Bulletins de nouvelles", pt: "Avisos", it: "Avvisi", de: "Nachrichtenbriefe", zh: "新闻简报", ja: "ニュース書簡", ko: "소식지", ru: "Вести", ar: "نشرات إخبارية"
	},
	"Baile": {
		en: "Baile", fr: "Baile", pt: "Baile", it: "Baile", de: "Baile", zh: "Baile", ja: "Baile", ko: "Baile", ru: "Baile", ar: "Baile"
	},
	"Baile entremesado": {
		en: "Baile with comic interludes", fr: "Baile mêlé d’entremés", pt: "Baile com elementos de Entremés", it: "Baile con elementi di Entremés", de: "Baile mit Elementen des Entremés", zh: "Baile（幕间短剧式）", ja: "Baile（幕間狂劇風）", ko: "Entremés 형식의 Baile", ru: "Baile (с элементами Entremés)", ar: "Baile تتخلله مشاهد من نوع Entremés"
	},
	"Biografía encomiástica": {
		en: "Encomiastic biography", fr: "Biographie élogieuse", pt: "Biografia encomiástica", it: "Biografia encomiastica", de: "Enkomiastische Biografie", zh: "颂扬性传记", ja: "賛美を目的とする伝記", ko: "송덕 전기", ru: "Панегирическая биография", ar: "سيرة مديحية"
	},
	"Biografía espiritual": {
		en: "Spiritual biography", fr: "Biographie spirituelle", pt: "Biografia espiritual", it: "Biografia spirituale", de: "Geistliche Biografie", zh: "灵修传记", ja: "霊的伝記", ko: "영적 전기", ru: "Духовная биография", ar: "سيرة روحية"
	},
	"Biografía literaria": {
		en: "Literary biography", fr: "Biographie littéraire", pt: "Biografia literária", it: "Biografia letteraria", de: "Literarische Biografie", zh: "文学传记", ja: "文学的伝記", ko: "문학 전기", ru: "Литературная биография", ar: "سيرة أدبية"
	},
	"Biografía literaria traducida": {
		en: "Translated literary biography", fr: "Biographie littéraire traduite", pt: "Biografia literária traduzida", it: "Biografia letteraria tradotta", de: "Übersetzte literarische Biografie", zh: "文学传记译作", ja: "文学的伝記（翻訳）", ko: "번역 문학 전기", ru: "Переводная литературная биография", ar: "سيرة أدبية مترجمة"
	},
	"Biografía moral": {
		en: "Moral biography", fr: "Biographie morale", pt: "Biografia moral", it: "Biografia morale", de: "Moralische Biografie", zh: "道德教化传记", ja: "教訓的伝記", ko: "도덕적 교훈을 담은 전기", ru: "Нравоучительная биография", ar: "سيرة أخلاقية"
	},
	"Biografía religiosa": {
		en: "Religious biography", fr: "Biographie religieuse", pt: "Biografia religiosa", it: "Biografia religiosa", de: "Religiöse Biografie", zh: "宗教传记", ja: "宗教的伝記", ko: "종교 전기", ru: "Религиозная биография", ar: "سيرة دينية"
	},
	"Canción": {
		en: "Song", fr: "Chanson", pt: "Canção", it: "Canzone", de: "Kanzone", zh: "歌诗", ja: "歌謡詩", ko: "노래", ru: "Песня", ar: "أغنية"
	},
	"Canción burlesca": {
		en: "Burlesque song", fr: "Chanson burlesque", pt: "Canção burlesca", it: "Canzone burlesca", de: "Burleske Kanzone", zh: "诙谐歌诗", ja: "滑稽歌", ko: "익살 노래", ru: "Бурлескная песня", ar: "أغنية هزلية"
	},
	"Canción funeral": {
		en: "Funeral song", fr: "Chant funèbre", pt: "Canção fúnebre", it: "Canzone funebre", de: "Trauerkanzone", zh: "悼亡歌诗", ja: "哀悼歌", ko: "애도곡", ru: "Погребальная песня", ar: "أغنية جنائزية"
	},
	"Carta": {
		en: "Letter", fr: "Lettre", pt: "Carta", it: "Lettera", de: "Brief", zh: "书信", ja: "手紙", ko: "편지", ru: "Письмо", ar: "رسالة"
	},
	"Carta de misión": {
		en: "Missionary letter", fr: "Lettre de mission", pt: "Carta de missão", it: "Lettera di missione", de: "Missionsbrief", zh: "传教书信", ja: "布教書簡", ko: "선교 서한", ru: "Миссионерское письмо", ar: "رسالة من بعثة تبشيرية"
	},
	"Carta de relación": {
		en: "Letter of report", fr: "Lettre de relation", pt: "Carta de relação", it: "Lettera di relazione", de: "Berichtsbrief", zh: "书信体报告", ja: "報告書簡", ko: "보고 서한", ru: "Письмо-отчёт", ar: "رسالة تسرد الوقائع"
	},
	"Carta de viaje": {
		en: "Travel letter", fr: "Lettre de voyage", pt: "Carta de viagem", it: "Lettera di viaggio", de: "Reisebrief", zh: "旅行书信", ja: "旅先からの手紙", ko: "여행 편지", ru: "Путевое письмо", ar: "رسالة سفر"
	},
	"Carta pastoral": {
		en: "Pastoral letter", fr: "Lettre pastorale", pt: "Carta pastoral", it: "Lettera pastorale", de: "Hirtenbrief", zh: "牧函", ja: "司牧書簡", ko: "사목 서한", ru: "Пастырское послание", ar: "رسالة رعوية"
	},
	"Carta política": {
		en: "Political letter", fr: "Lettre politique", pt: "Carta política", it: "Lettera politica", de: "Politischer Brief", zh: "政治书信", ja: "政治に関する手紙", ko: "정치 서한", ru: "Политическое письмо", ar: "رسالة سياسية"
	},
	"Cartas de relación": {
		en: "Letters of report", fr: "Lettres de relation", pt: "Cartas de relação", it: "Lettere di relazione", de: "Berichtsbriefe", zh: "书信体报告集", ja: "報告書簡集", ko: "보고 서한 모음", ru: "Письма-отчёты", ar: "رسائل تسرد الوقائع"
	},
	"Cartel de justa poética": {
		en: "Poetry contest announcement", fr: "Affiche de joute poétique", pt: "Edital de justa poética", it: "Bando di gara poetica", de: "Ausschreibung eines Dichterwettstreits", zh: "赛诗会告示", ja: "詩作競技会の告知文", ko: "시 경연 대회 공고문", ru: "Объявление о поэтическом состязании", ar: "إعلان عن مسابقة شعرية"
	},
	"Catecismo": {
		en: "Catechism", fr: "Catéchisme", pt: "Catecismo", it: "Catechismo", de: "Katechismus", zh: "教理问答", ja: "教理問答書", ko: "교리 문답서", ru: "Катехизис", ar: "كتاب التعليم المسيحي"
	},
	"Censura": {
		en: "Censor’s report", fr: "Censure", pt: "Censura", it: "Censura", de: "Zensurgutachten", zh: "审查意见", ja: "検閲意見書", ko: "검열 의견서", ru: "Цензурное заключение", ar: "تقرير الرقيب"
	},
	"Censura literaria": {
		en: "Literary critique", fr: "Censure littéraire", pt: "Censura literária", it: "Censura letteraria", de: "Literarisches Zensurgutachten", zh: "文学审查意见", ja: "文学作品の審査評", ko: "문학 검열 의견서", ru: "Литературная цензура", ar: "تقرير رقابة أدبية"
	},
	"Colección de apotegmas": {
		en: "Collection of apophthegms", fr: "Recueil d’apophtegmes", pt: "Coleção de apotegmas", it: "Raccolta di apoftegmi", de: "Apophthegmensammlung", zh: "警句集", ja: "名言集", ko: "경구집", ru: "Сборник апофтегм", ar: "مجموعة من الحكم المأثورة"
	},
	"Colección de cuentos": {
		en: "Collection of tales", fr: "Recueil de contes", pt: "Coleção de contos", it: "Raccolta di racconti", de: "Sammlung von Erzählungen", zh: "故事集", ja: "説話集", ko: "이야기 모음", ru: "Сборник рассказов", ar: "مجموعة قصصية"
	},
	"Colección de novelas": {
		en: "Collection of novels", fr: "Recueil de romans", pt: "Coleção de novelas", it: "Raccolta di romanzi", de: "Romansammlung", zh: "小说集", ja: "小説集", ko: "소설집", ru: "Сборник новелл", ar: "مجموعة روايات"
	},
	"Colección de novelas cortas": {
		en: "Collection of novellas", fr: "Recueil de nouvelles", pt: "Coleção de novelas curtas", it: "Raccolta di novelle", de: "Novellensammlung", zh: "短篇小说集", ja: "短編小説集", ko: "단편 소설집", ru: "Сборник коротких новелл", ar: "مجموعة روايات قصيرة"
	},
	"Colección de refranes": {
		en: "Collection of proverbs", fr: "Recueil de proverbes", pt: "Coleção de provérbios", it: "Raccolta di proverbi", de: "Sprichwörtersammlung", zh: "谚语集", ja: "ことわざ集", ko: "속담집", ru: "Сборник пословиц", ar: "مجموعة أمثال"
	},
	"Coloquio en verso": {
		en: "Colloquy in verse", fr: "Colloque en vers", pt: "Colóquio em verso", it: "Colloquio in versi", de: "Gespräch in Versen", zh: "韵文体对话剧", ja: "韻文対話劇", ko: "운문 대담", ru: "Беседа в стихах", ar: "محاورة شعرية"
	},
	"Coloquio espiritual": {
		en: "Spiritual colloquy", fr: "Colloque spirituel", pt: "Colóquio espiritual", it: "Colloquio spirituale", de: "Geistliches Gespräch", zh: "灵修对话剧", ja: "霊的対話劇", ko: "영적 대담", ru: "Духовная беседа", ar: "محاورة روحية"
	},
	"Coloquio sacramental": {
		en: "Sacramental colloquy", fr: "Colloque sacramentel", pt: "Colóquio sacramental", it: "Colloquio sacramentale", de: "Sakramentales Gespräch", zh: "圣体圣事对话剧", ja: "聖体を主題とする対話劇", ko: "성체 대담극", ru: "Беседа о таинстве Евхаристии", ar: "محاورة عن سرّ القربان المقدس"
	},
	"Comedia": {
		en: "Comedia", fr: "Comedia", pt: "Comedia", it: "Comedia", de: "Comedia", zh: "Comedia", ja: "Comedia", ko: "Comedia", ru: "Comedia", ar: "Comedia"
	},
	"Comedia burlesca": {
		en: "Burlesque comedia", fr: "Comedia burlesque", pt: "Comedia burlesca", it: "Comedia burlesca", de: "Burleske Comedia", zh: "Comedia（诙谐戏仿）", ja: "Comedia（滑稽劇）", ko: "익살스러운 Comedia", ru: "Comedia (бурлескная)", ar: "Comedia هزلية"
	},
	"Comedia celestinesca": {
		en: "Comedia in the Celestina tradition", fr: "Comedia célestinesque", pt: "Comedia celestinesca", it: "Comedia celestinesca", de: "Comedia in der Tradition der Celestina", zh: "Comedia（《塞莱斯蒂娜》式）", ja: "Comedia（『セレスティーナ』風）", ko: "《셀레스티나》풍의 Comedia", ru: "Comedia (в традиции «Селестины»)", ar: "Comedia على غرار «La Celestina»"
	},
	"Comedia de enredo": {
		en: "Comedia of intrigue", fr: "Comedia d’intrigue", pt: "Comedia de enredo", it: "Comedia d’intrigo", de: "Intrigen-Comedia", zh: "Comedia（错综情节剧）", ja: "Comedia（筋の入り組んだ喜劇）", ko: "오해와 음모가 얽힌 Comedia", ru: "Comedia (интриги)", ar: "Comedia قائمة على تشابك الأحداث"
	},
	"Comedia de santos": {
		en: "Saints’ comedia", fr: "Comedia de saints", pt: "Comedia de santos", it: "Comedia di santi", de: "Heiligen-Comedia", zh: "Comedia（圣徒题材）", ja: "Comedia（聖人劇）", ko: "성인전 Comedia", ru: "Comedia (о святых)", ar: "Comedia عن القديسين"
	},
	"Comedia en prosa": {
		en: "Comedia in prose", fr: "Comedia en prose", pt: "Comedia em prosa", it: "Comedia in prosa", de: "Comedia in Prosa", zh: "Comedia（散文体）", ja: "Comedia（散文劇）", ko: "산문 Comedia", ru: "Comedia (в прозе)", ar: "Comedia نثرية"
	},
	"Comedia palatina": {
		en: "Palatine comedia", fr: "Comedia palatine", pt: "Comedia palatina", it: "Comedia palatina", de: "Höfische Comedia", zh: "Comedia（宫廷题材）", ja: "Comedia（宮廷劇）", ko: "궁정 Comedia", ru: "Comedia (дворцовая)", ar: "Comedia تدور أحداثها في البلاط"
	},
	"Comedia pastoril": {
		en: "Pastoral comedia", fr: "Comedia pastorale", pt: "Comedia pastoril", it: "Comedia pastorale", de: "Schäfer-Comedia", zh: "Comedia（牧歌体）", ja: "Comedia（牧歌劇）", ko: "목가적 Comedia", ru: "Comedia (пасторальная)", ar: "Comedia رعوية"
	},
	"Comedia religiosa": {
		en: "Religious comedia", fr: "Comedia religieuse", pt: "Comedia religiosa", it: "Comedia religiosa", de: "Religiöse Comedia", zh: "Comedia（宗教题材）", ja: "Comedia（宗教劇）", ko: "종교 Comedia", ru: "Comedia (религиозная)", ar: "Comedia دينية"
	},
	"Comentario evangélico": {
		en: "Gospel commentary", fr: "Commentaire évangélique", pt: "Comentário evangélico", it: "Commento evangelico", de: "Evangelienkommentar", zh: "福音书评注", ja: "福音書注解", ko: "복음서 주석", ru: "Толкование Евангелия", ar: "شرح للإنجيل"
	},
	"Comentario literario": {
		en: "Literary commentary", fr: "Commentaire littéraire", pt: "Comentário literário", it: "Commento letterario", de: "Literarischer Kommentar", zh: "文学评注", ja: "文学作品の注釈", ko: "문학 해설", ru: "Литературный комментарий", ar: "شرح أدبي"
	},
	"Comentario poético": {
		en: "Poetic commentary", fr: "Commentaire poétique", pt: "Comentário poético", it: "Commento poetico", de: "Poetischer Kommentar", zh: "诗歌评注", ja: "詩の注釈", ko: "시 해설", ru: "Поэтический комментарий", ar: "شرح شعري"
	},
	"Coplas pastoriles": {
		en: "Pastoral coplas", fr: "Coplas pastorales", pt: "Coplas pastoris", it: "Coplas pastorali", de: "Pastorale Coplas", zh: "田园短诗（Coplas）", ja: "牧歌風のコプラ", ko: "목가적 Coplas", ru: "Пасторальные коплы", ar: "مقطوعات شعرية رعوية"
	},
	"Correspondencia diplomática": {
		en: "Diplomatic correspondence", fr: "Correspondance diplomatique", pt: "Correspondência diplomática", it: "Corrispondenza diplomatica", de: "Diplomatische Korrespondenz", zh: "外交书信", ja: "外交往復書簡", ko: "외교 서신", ru: "Дипломатическая переписка", ar: "مراسلات دبلوماسية"
	},
	"Crítica histórica": {
		en: "Historical criticism", fr: "Critique historique", pt: "Crítica histórica", it: "Critica storica", de: "Historische Kritik", zh: "历史批评", ja: "歴史批評", ko: "역사 비평", ru: "Историческая критика", ar: "نقد تاريخي"
	},
	"Crítica literaria": {
		en: "Literary criticism", fr: "Critique littéraire", pt: "Crítica literária", it: "Critica letteraria", de: "Literaturkritik", zh: "文学批评", ja: "文学批評", ko: "문학 비평", ru: "Литературная критика", ar: "نقد أدبي"
	},
	"Crítica literaria epistolar": {
		en: "Epistolary literary criticism", fr: "Critique littéraire épistolaire", pt: "Crítica literária epistolar", it: "Critica letteraria in forma epistolare", de: "Literaturkritik in Briefform", zh: "书信体文学批评", ja: "書簡体文学批評", ko: "서간체 문학 비평", ru: "Литературная критика в письмах", ar: "نقد أدبي في رسائل"
	},
	"Crítica textual": {
		en: "Textual criticism", fr: "Critique textuelle", pt: "Crítica textual", it: "Critica testuale", de: "Textkritik", zh: "文本校勘", ja: "本文批判", ko: "본문 비평", ru: "Критика текста", ar: "نقد نصي"
	},
	"Crónica andina": {
		en: "Andean chronicle", fr: "Chronique andine", pt: "Crônica andina", it: "Cronaca andina", de: "Andenchronik", zh: "安第斯地区纪事", ja: "アンデス年代記", ko: "안데스 연대기", ru: "Андская хроника", ar: "أخبار منطقة الأنديز"
	},
	"Crónica conventual y biografía religiosa": {
		en: "Convent chronicle and religious biography", fr: "Chronique conventuelle et biographie religieuse", pt: "Crônica conventual e biografia religiosa", it: "Cronaca conventuale e biografia religiosa", de: "Konventschronik und religiöse Biografie", zh: "修院纪事与宗教传记", ja: "修道院年代記と宗教的伝記", ko: "수도원 연대기와 종교 전기", ru: "Монастырская хроника и религиозная биография", ar: "أخبار الدير وسيرة دينية"
	},
	"Crónica de corte": {
		en: "Court chronicle", fr: "Chronique de cour", pt: "Crônica da corte", it: "Cronaca di corte", de: "Hofchronik", zh: "宫廷纪事", ja: "宮廷年代記", ko: "궁정 연대기", ru: "Придворная хроника", ar: "أخبار البلاط"
	},
	"Crónica de viajes": {
		en: "Travel chronicle", fr: "Chronique de voyages", pt: "Crônica de viagens", it: "Cronaca di viaggio", de: "Reisechronik", zh: "旅行纪事", ja: "旅行年代記", ko: "여행 연대기", ru: "Хроника путешествий", ar: "أخبار الرحلات"
	},
	"Crónica eclesiástica": {
		en: "Ecclesiastical chronicle", fr: "Chronique ecclésiastique", pt: "Crônica eclesiástica", it: "Cronaca ecclesiastica", de: "Kirchenchronik", zh: "教会纪事", ja: "教会年代記", ko: "교회 연대기", ru: "Церковная хроника", ar: "أخبار الكنيسة"
	},
	"Crónica histórica y geográfica": {
		en: "Historical and geographical chronicle", fr: "Chronique historique et géographique", pt: "Crônica histórica e geográfica", it: "Cronaca storica e geografica", de: "Historische und geografische Chronik", zh: "历史地理纪事", ja: "歴史・地理年代記", ko: "역사·지리 연대기", ru: "Историко-географическая хроника", ar: "أخبار تاريخية وجغرافية"
	},
	"Crónica militar": {
		en: "Military chronicle", fr: "Chronique militaire", pt: "Crônica militar", it: "Cronaca militare", de: "Militärchronik", zh: "军事纪事", ja: "軍事年代記", ko: "군사 연대기", ru: "Военная хроника", ar: "أخبار عسكرية"
	},
	"Crónica monástica": {
		en: "Monastic chronicle", fr: "Chronique monastique", pt: "Crônica monástica", it: "Cronaca monastica", de: "Klosterchronik", zh: "修道院纪事", ja: "修道院年代記", ko: "수도원 연대기", ru: "Монастырская хроника", ar: "أخبار الرهبنة"
	},
	"Crónica religiosa": {
		en: "Religious chronicle", fr: "Chronique religieuse", pt: "Crônica religiosa", it: "Cronaca religiosa", de: "Religiöse Chronik", zh: "宗教纪事", ja: "宗教年代記", ko: "종교 연대기", ru: "Религиозная хроника", ar: "أخبار دينية"
	},
	"Cuentos y dichos": {
		en: "Tales and sayings", fr: "Contes et bons mots", pt: "Contos e ditos", it: "Racconti e detti", de: "Erzählungen und Aussprüche", zh: "故事与俗语", ja: "説話と格言", ko: "이야기와 어록", ru: "Рассказы и изречения", ar: "حكايات وأقوال"
	},
	"Décima": {
		en: "Décima", fr: "Décima", pt: "Décima", it: "Décima", de: "Décima", zh: "Décima", ja: "Décima", ko: "Décima", ru: "Décima", ar: "Décima"
	},
	"Décima funeral": {
		en: "Funerary décima", fr: "Décima funèbre", pt: "Décima fúnebre", it: "Décima funebre", de: "Trauer-Décima", zh: "Décima（悼亡）", ja: "Décima（哀悼詩）", ko: "추모 Décima", ru: "Décima (траурная)", ar: "Décima جنائزية"
	},
	"Décima laudatoria": {
		en: "Laudatory décima", fr: "Décima laudative", pt: "Décima laudatória", it: "Décima laudativa", de: "Lob-Décima", zh: "Décima（颂赞）", ja: "Décima（賛美詩）", ko: "찬양 Décima", ru: "Décima (хвалебная)", ar: "Décima مديحية"
	},
	"Décima satírica": {
		en: "Satirical décima", fr: "Décima satirique", pt: "Décima satírica", it: "Décima satirica", de: "Satirische Décima", zh: "Décima（讽刺）", ja: "Décima（風刺詩）", ko: "풍자 Décima", ru: "Décima (сатирическая)", ar: "Décima ساخرة"
	},
	"Décimas": {
		en: "Décimas", fr: "Décimas", pt: "Décimas", it: "Décimas", de: "Décimas", zh: "Décimas", ja: "Décimas", ko: "Décimas", ru: "Décimas", ar: "Décimas"
	},
	"Décimas funerales": {
		en: "Funerary décimas", fr: "Décimas funèbres", pt: "Décimas fúnebres", it: "Décimas funebri", de: "Trauer-Décimas", zh: "Décimas（悼亡）", ja: "Décimas（哀悼詩）", ko: "추모 Décimas", ru: "Décimas (траурные)", ar: "Décimas جنائزية"
	},
	"Declaración judicial": {
		en: "Court testimony", fr: "Déclaration en justice", pt: "Declaração judicial", it: "Dichiarazione giudiziaria", de: "Gerichtliche Aussage", zh: "司法陈述", ja: "法廷供述", ko: "법정 진술", ru: "Показания в суде", ar: "إفادة قضائية"
	},
	"Dedicatoria": {
		en: "Dedication", fr: "Dédicace", pt: "Dedicatória", it: "Dedica", de: "Widmung", zh: "献辞", ja: "献辞", ko: "헌사", ru: "Посвящение", ar: "إهداء"
	},
	"Dedicatoria en prosa": {
		en: "Dedication in prose", fr: "Dédicace en prose", pt: "Dedicatória em prosa", it: "Dedica in prosa", de: "Widmung in Prosa", zh: "散文体献辞", ja: "散文の献辞", ko: "산문 헌사", ru: "Посвящение в прозе", ar: "إهداء نثري"
	},
	"Descripción geográfica": {
		en: "Geographical description", fr: "Description géographique", pt: "Descrição geográfica", it: "Descrizione geografica", de: "Geografische Beschreibung", zh: "地理描述", ja: "地誌", ko: "지리적 기술", ru: "Географическое описание", ar: "وصف جغرافي"
	},
	"Descripción histórica y geográfica": {
		en: "Historical and geographical description", fr: "Description historique et géographique", pt: "Descrição histórica e geográfica", it: "Descrizione storica e geografica", de: "Historische und geografische Beschreibung", zh: "历史与地理描述", ja: "歴史地誌", ko: "역사·지리적 기술", ru: "Историко-географическое описание", ar: "وصف تاريخي وجغرافي"
	},
	"Diálogo alegórico": {
		en: "Allegorical dialogue", fr: "Dialogue allégorique", pt: "Diálogo alegórico", it: "Dialogo allegorico", de: "Allegorischer Dialog", zh: "寓意对话录", ja: "寓意的対話篇", ko: "우의적 대화편", ru: "Аллегорический диалог", ar: "حوار رمزي"
	},
	"Diálogo alegórico y comentario": {
		en: "Allegorical dialogue and commentary", fr: "Dialogue allégorique et commentaire", pt: "Diálogo alegórico e comentário", it: "Dialogo allegorico e commento", de: "Allegorischer Dialog und Kommentar", zh: "寓意对话录与评注", ja: "寓意的対話篇と注釈", ko: "우의적 대화편과 해설", ru: "Аллегорический диалог и комментарий", ar: "حوار رمزي وشرح"
	},
	"Diálogo amoroso": {
		en: "Dialogue on love", fr: "Dialogue amoureux", pt: "Diálogo amoroso", it: "Dialogo amoroso", de: "Liebesdialog", zh: "爱情对话录", ja: "恋愛対話篇", ko: "사랑에 관한 대화편", ru: "Любовный диалог", ar: "حوار غرامي"
	},
	"Diálogo artístico": {
		en: "Dialogue on art", fr: "Dialogue artistique", pt: "Diálogo artístico", it: "Dialogo artistico", de: "Kunstdialog", zh: "艺术对话录", ja: "芸術対話篇", ko: "예술에 관한 대화편", ru: "Диалог об искусстве", ar: "حوار فني"
	},
	"Diálogo autobiográfico": {
		en: "Autobiographical dialogue", fr: "Dialogue autobiographique", pt: "Diálogo autobiográfico", it: "Dialogo autobiografico", de: "Autobiografischer Dialog", zh: "自传体对话录", ja: "自伝的対話篇", ko: "자전적 대화편", ru: "Автобиографический диалог", ar: "حوار في السيرة الذاتية"
	},
	"Diálogo celestinesco": {
		en: "Dialogue in the Celestina tradition", fr: "Dialogue célestinesque", pt: "Diálogo celestinesco", it: "Dialogo celestinesco", de: "Dialog in der Tradition der Celestina", zh: "《塞莱斯蒂娜》式对话录", ja: "『セレスティーナ』風の対話篇", ko: "《셀레스티나》풍의 대화편", ru: "Диалог в традиции «Селестины»", ar: "حوار على غرار «La Celestina»"
	},
	"Diálogo cortesano": {
		en: "Courtly dialogue", fr: "Dialogue de cour", pt: "Diálogo cortesão", it: "Dialogo cortigiano", de: "Höfischer Dialog", zh: "宫廷对话录", ja: "宮廷対話篇", ko: "궁정 대화편", ru: "Придворный диалог", ar: "حوار بلاطي"
	},
	"Diálogo de viaje": {
		en: "Travel dialogue", fr: "Dialogue de voyage", pt: "Diálogo de viagem", it: "Dialogo di viaggio", de: "Reisedialog", zh: "旅行对话录", ja: "旅の対話篇", ko: "여행 대화편", ru: "Путевой диалог", ar: "حوار في السفر"
	},
	"Diálogo doctrinal": {
		en: "Doctrinal dialogue", fr: "Dialogue doctrinal", pt: "Diálogo doutrinário", it: "Dialogo dottrinale", de: "Lehrdialog", zh: "教义对话录", ja: "教理対話篇", ko: "교리 대화편", ru: "Вероучительный диалог", ar: "حوار عقائدي"
	},
	"Diálogo en prosa": {
		en: "Dialogue in prose", fr: "Dialogue en prose", pt: "Diálogo em prosa", it: "Dialogo in prosa", de: "Dialog in Prosa", zh: "散文体对话录", ja: "散文対話篇", ko: "산문 대화편", ru: "Диалог в прозе", ar: "حوار نثري"
	},
	"Diálogo en verso": {
		en: "Dialogue in verse", fr: "Dialogue en vers", pt: "Diálogo em verso", it: "Dialogo in versi", de: "Dialog in Versen", zh: "韵文体对话录", ja: "韻文対話篇", ko: "운문 대화편", ru: "Диалог в стихах", ar: "حوار شعري"
	},
	"Diálogo espiritual": {
		en: "Spiritual dialogue", fr: "Dialogue spirituel", pt: "Diálogo espiritual", it: "Dialogo spirituale", de: "Geistlicher Dialog", zh: "灵修对话录", ja: "霊的対話篇", ko: "영적 대화편", ru: "Духовный диалог", ar: "حوار روحي"
	},
	"Diálogo filosófico": {
		en: "Philosophical dialogue", fr: "Dialogue philosophique", pt: "Diálogo filosófico", it: "Dialogo filosofico", de: "Philosophischer Dialog", zh: "哲学对话录", ja: "哲学対話篇", ko: "철학 대화편", ru: "Философский диалог", ar: "حوار فلسفي"
	},
	"Diálogo humanístico": {
		en: "Humanist dialogue", fr: "Dialogue humaniste", pt: "Diálogo humanístico", it: "Dialogo umanistico", de: "Humanistischer Dialog", zh: "人文主义对话录", ja: "人文主義的対話篇", ko: "인문주의 대화편", ru: "Гуманистический диалог", ar: "حوار ذو نزعة إنسانية"
	},
	"Diálogo literario": {
		en: "Literary dialogue", fr: "Dialogue littéraire", pt: "Diálogo literário", it: "Dialogo letterario", de: "Literarischer Dialog", zh: "文学对话录", ja: "文学対話篇", ko: "문학 대화편", ru: "Литературный диалог", ar: "حوار أدبي"
	},
	"Diálogo militar": {
		en: "Military dialogue", fr: "Dialogue militaire", pt: "Diálogo militar", it: "Dialogo militare", de: "Militärischer Dialog", zh: "军事对话录", ja: "軍事対話篇", ko: "군사 대화편", ru: "Диалог на военную тему", ar: "حوار عسكري"
	},
	"Diálogo moral": {
		en: "Moral dialogue", fr: "Dialogue moral", pt: "Diálogo moral", it: "Dialogo morale", de: "Moralischer Dialog", zh: "道德对话录", ja: "道徳対話篇", ko: "도덕 대화편", ru: "Нравоучительный диалог", ar: "حوار أخلاقي"
	},
	"Diálogo narrativo": {
		en: "Narrative dialogue", fr: "Dialogue narratif", pt: "Diálogo narrativo", it: "Dialogo narrativo", de: "Narrativer Dialog", zh: "叙事性对话录", ja: "物語的対話篇", ko: "서사적 대화편", ru: "Повествовательный диалог", ar: "حوار سردي"
	},
	"Diálogo político": {
		en: "Political dialogue", fr: "Dialogue politique", pt: "Diálogo político", it: "Dialogo politico", de: "Politischer Dialog", zh: "政治对话录", ja: "政治対話篇", ko: "정치 대화편", ru: "Политический диалог", ar: "حوار سياسي"
	},
	"Diálogo religioso": {
		en: "Religious dialogue", fr: "Dialogue religieux", pt: "Diálogo religioso", it: "Dialogo religioso", de: "Religiöser Dialog", zh: "宗教对话录", ja: "宗教対話篇", ko: "종교 대화편", ru: "Религиозный диалог", ar: "حوار ديني"
	},
	"Diálogo religioso en verso": {
		en: "Religious dialogue in verse", fr: "Dialogue religieux en vers", pt: "Diálogo religioso em verso", it: "Dialogo religioso in versi", de: "Religiöser Dialog in Versen", zh: "韵文体宗教对话录", ja: "韻文の宗教対話篇", ko: "운문 종교 대화편", ru: "Религиозный диалог в стихах", ar: "حوار ديني شعري"
	},
	"Diálogo satírico": {
		en: "Satirical dialogue", fr: "Dialogue satirique", pt: "Diálogo satírico", it: "Dialogo satirico", de: "Satirischer Dialog", zh: "讽刺对话录", ja: "風刺対話篇", ko: "풍자 대화편", ru: "Сатирический диалог", ar: "حوار ساخر"
	},
	"Diálogo satírico en verso": {
		en: "Satirical dialogue in verse", fr: "Dialogue satirique en vers", pt: "Diálogo satírico em verso", it: "Dialogo satirico in versi", de: "Satirischer Dialog in Versen", zh: "韵文体讽刺对话录", ja: "韻文の風刺対話篇", ko: "운문 풍자 대화편", ru: "Сатирический диалог в стихах", ar: "حوار شعري ساخر"
	},
	"Diálogo satírico traducido": {
		en: "Translated satirical dialogue", fr: "Dialogue satirique traduit", pt: "Diálogo satírico traduzido", it: "Dialogo satirico tradotto", de: "Übersetzter satirischer Dialog", zh: "讽刺对话录译作", ja: "風刺対話篇（翻訳）", ko: "번역 풍자 대화편", ru: "Переводной сатирический диалог", ar: "حوار ساخر مترجم"
	},
	"Diálogo y novela corta": {
		en: "Dialogue and novella", fr: "Dialogue et nouvelle", pt: "Diálogo e novela curta", it: "Dialogo e novella", de: "Dialog und Novelle", zh: "对话录与短篇小说", ja: "対話篇と短編小説", ko: "대화편과 단편 소설", ru: "Диалог и новелла", ar: "حوار ورواية قصيرة"
	},
	"Diario": {
		en: "Diary", fr: "Journal", pt: "Diário", it: "Diario", de: "Tagebuch", zh: "日记", ja: "日記", ko: "일기", ru: "Дневник", ar: "يوميات"
	},
	"Diario de navegación": {
		en: "Ship’s log", fr: "Journal de bord", pt: "Diário de navegação", it: "Diario di navigazione", de: "Logbuch", zh: "航海日志", ja: "航海日誌", ko: "항해 일지", ru: "Судовой журнал", ar: "سجل الملاحة"
	},
	"Diario de viaje": {
		en: "Travel diary", fr: "Journal de voyage", pt: "Diário de viagem", it: "Diario di viaggio", de: "Reisetagebuch", zh: "旅行日记", ja: "旅日記", ko: "여행 일기", ru: "Путевой дневник", ar: "يوميات رحلة"
	},
	"Diario espiritual": {
		en: "Spiritual diary", fr: "Journal spirituel", pt: "Diário espiritual", it: "Diario spirituale", de: "Geistliches Tagebuch", zh: "灵修日记", ja: "霊的日記", ko: "영적 일기", ru: "Духовный дневник", ar: "يوميات روحية"
	},
	"Dictamen": {
		en: "Formal opinion", fr: "Avis motivé", pt: "Parecer", it: "Parere", de: "Gutachten", zh: "评议书", ja: "意見書", ko: "의견서", ru: "Заключение", ar: "رأي معلّل"
	},
	"Discurso": {
		en: "Discourse", fr: "Discours", pt: "Discurso", it: "Discorso", de: "Rede", zh: "论说", ja: "論説", ko: "논설", ru: "Речь", ar: "خطاب"
	},
	"Discurso académico": {
		en: "Academic discourse", fr: "Discours académique", pt: "Discurso acadêmico", it: "Discorso accademico", de: "Akademische Rede", zh: "学术演说", ja: "学術講演", ko: "학술 연설", ru: "Академическая речь", ar: "خطاب أكاديمي"
	},
	"Discurso en prosa": {
		en: "Discourse in prose", fr: "Discours en prose", pt: "Discurso em prosa", it: "Discorso in prosa", de: "Rede in Prosa", zh: "散文体论说", ja: "散文の論説", ko: "산문 논설", ru: "Речь в прозе", ar: "خطاب نثري"
	},
	"Discurso histórico": {
		en: "Historical discourse", fr: "Discours historique", pt: "Discurso histórico", it: "Discorso storico", de: "Historische Rede", zh: "历史论说", ja: "歴史論", ko: "역사 논설", ru: "Речь на историческую тему", ar: "خطاب تاريخي"
	},
	"Discurso judicial": {
		en: "Judicial speech", fr: "Discours judiciaire", pt: "Discurso judicial", it: "Discorso giudiziario", de: "Gerichtsrede", zh: "法庭演说", ja: "法廷弁論", ko: "법정 연설", ru: "Судебная речь", ar: "خطاب قضائي"
	},
	"Discurso moral": {
		en: "Moral discourse", fr: "Discours moral", pt: "Discurso moral", it: "Discorso morale", de: "Moralische Rede", zh: "道德论说", ja: "道徳論", ko: "도덕 논설", ru: "Нравоучительное рассуждение", ar: "خطاب أخلاقي"
	},
	"Discurso moral traducido": {
		en: "Translated moral discourse", fr: "Discours moral traduit", pt: "Discurso moral traduzido", it: "Discorso morale tradotto", de: "Übersetzte moralische Rede", zh: "道德论说译作", ja: "道徳論（翻訳）", ko: "번역 도덕 논설", ru: "Переводное нравоучительное рассуждение", ar: "خطاب أخلاقي مترجم"
	},
	"Discurso político": {
		en: "Political discourse", fr: "Discours politique", pt: "Discurso político", it: "Discorso politico", de: "Politische Rede", zh: "政治论说", ja: "政治論", ko: "정치 논설", ru: "Политическая речь", ar: "خطاب سياسي"
	},
	"Discurso sobre el teatro": {
		en: "Discourse on theatre", fr: "Discours sur le théâtre", pt: "Discurso sobre o teatro", it: "Discorso sul teatro", de: "Rede über das Theater", zh: "戏剧论说", ja: "演劇論", ko: "연극에 관한 논설", ru: "Рассуждение о театре", ar: "خطاب عن المسرح"
	},
	"Discurso sobre las artes": {
		en: "Discourse on the arts", fr: "Discours sur les arts", pt: "Discurso sobre as artes", it: "Discorso sulle arti", de: "Rede über die Künste", zh: "艺术论说", ja: "芸術論", ko: "예술에 관한 논설", ru: "Рассуждение об искусствах", ar: "خطاب عن الفنون"
	},
	"Discursos morales": {
		en: "Moral discourses", fr: "Discours moraux", pt: "Discursos morais", it: "Discorsi morali", de: "Moralische Reden", zh: "道德论说集", ja: "道徳論集", ko: "도덕 논설집", ru: "Нравоучительные рассуждения", ar: "خطابات أخلاقية"
	},
	"Égloga dramática": {
		en: "Dramatic eclogue", fr: "Églogue dramatique", pt: "Écloga dramática", it: "Egloga drammatica", de: "Dramatische Ekloge", zh: "戏剧体牧歌", ja: "劇形式の牧歌", ko: "극 형식의 목가", ru: "Драматическая эклога", ar: "قصيدة رعوية درامية"
	},
	"Elegía": {
		en: "Elegy", fr: "Élégie", pt: "Elegia", it: "Elegia", de: "Elegie", zh: "挽歌", ja: "哀歌", ko: "비가", ru: "Элегия", ar: "مرثية"
	},
	"Elogio literario": {
		en: "Literary eulogy", fr: "Éloge littéraire", pt: "Elogio literário", it: "Elogio letterario", de: "Literarische Lobrede", zh: "文学颂辞", ja: "文学的頌辞", ko: "문학적 찬사", ru: "Литературное похвальное слово", ar: "مديح أدبي"
	},
	"Encomio": {
		en: "Encomium", fr: "Éloge", pt: "Encômio", it: "Encomio", de: "Enkomion", zh: "赞辞", ja: "賛辞", ko: "찬사", ru: "Энкомий", ar: "ثناء"
	},
	"Endechas": {
		en: "Laments", fr: "Complaintes", pt: "Endechas", it: "Endechas", de: "Klagelieder", zh: "哀歌（Endechas）", ja: "哀悼詩", ko: "Endechas", ru: "Плачи", ar: "مراثٍ قصيرة الأبيات"
	},
	"Ensayo": {
		en: "Essay", fr: "Essai", pt: "Ensaio", it: "Saggio", de: "Essay", zh: "随笔", ja: "随筆", ko: "수필", ru: "Эссе", ar: "مقالة"
	},
	"Entremés": {
		en: "Entremés", fr: "Entremés", pt: "Entremés", it: "Entremés", de: "Entremés", zh: "Entremés", ja: "Entremés", ko: "Entremés", ru: "Entremés", ar: "Entremés"
	},
	"Entremés en prosa": {
		en: "Entremés in prose", fr: "Entremés en prose", pt: "Entremés em prosa", it: "Entremés in prosa", de: "Entremés in Prosa", zh: "Entremés（散文体）", ja: "Entremés（散文）", ko: "산문 Entremés", ru: "Entremés (в прозе)", ar: "Entremés نثري"
	},
	"Entretenimiento": {
		en: "Entertainment", fr: "Divertissement", pt: "Entretenimento", it: "Intrattenimento", de: "Unterhaltung", zh: "娱乐短剧", ja: "余興", ko: "여흥극", ru: "Развлекательное представление", ar: "عرض ترفيهي"
	},
	"Épica": {
		en: "Epic poetry", fr: "Poésie épique", pt: "Épica", it: "Epica", de: "Epik", zh: "史诗", ja: "叙事詩", ko: "서사시", ru: "Эпос", ar: "شعر ملحمي"
	},
	"Epístola": {
		en: "Epistle", fr: "Épître", pt: "Epístola", it: "Epistola", de: "Epistel", zh: "书简", ja: "書簡", ko: "서간", ru: "Послание", ar: "رسالة أدبية"
	},
	"Epístola burlesca": {
		en: "Burlesque epistle", fr: "Épître burlesque", pt: "Epístola burlesca", it: "Epistola burlesca", de: "Burleske Epistel", zh: "诙谐书简", ja: "滑稽書簡", ko: "익살스러운 서간", ru: "Бурлескное послание", ar: "رسالة هزلية"
	},
	"Epístola en prosa": {
		en: "Epistle in prose", fr: "Épître en prose", pt: "Epístola em prosa", it: "Epistola in prosa", de: "Epistel in Prosa", zh: "散文体书简", ja: "散文書簡", ko: "산문 서간", ru: "Послание в прозе", ar: "رسالة نثرية"
	},
	"Epístola en prosa y verso": {
		en: "Epistle in prose and verse", fr: "Épître en prose et en vers", pt: "Epístola em prosa e verso", it: "Epistola in prosa e in versi", de: "Epistel in Prosa und Versen", zh: "韵散结合的书简", ja: "散文と韻文による書簡", ko: "산문과 운문을 섞은 서간", ru: "Послание в прозе и стихах", ar: "رسالة بالنثر والشعر"
	},
	"Epístola en verso": {
		en: "Epistle in verse", fr: "Épître en vers", pt: "Epístola em verso", it: "Epistola in versi", de: "Epistel in Versen", zh: "韵文体书简", ja: "韻文書簡", ko: "운문 서간", ru: "Послание в стихах", ar: "رسالة منظومة"
	},
	"Epístola espiritual": {
		en: "Spiritual epistle", fr: "Épître spirituelle", pt: "Epístola espiritual", it: "Epistola spirituale", de: "Geistliche Epistel", zh: "灵修书简", ja: "霊的書簡", ko: "영적 서간", ru: "Духовное послание", ar: "رسالة روحية"
	},
	"Epístola literaria": {
		en: "Literary epistle", fr: "Épître littéraire", pt: "Epístola literária", it: "Epistola letteraria", de: "Literarische Epistel", zh: "文学书简", ja: "文学的書簡", ko: "문학 서간", ru: "Литературное послание", ar: "رسالة في الأدب"
	},
	"Epístola moral": {
		en: "Moral epistle", fr: "Épître morale", pt: "Epístola moral", it: "Epistola morale", de: "Moralische Epistel", zh: "道德书简", ja: "道徳書簡", ko: "도덕 서간", ru: "Нравоучительное послание", ar: "رسالة أخلاقية"
	},
	"Epístola poética": {
		en: "Poetic epistle", fr: "Épître poétique", pt: "Epístola poética", it: "Epistola poetica", de: "Poetische Epistel", zh: "书简诗", ja: "書簡詩", ko: "서간시", ru: "Поэтическое послание", ar: "رسالة شعرية"
	},
	"Epístola política": {
		en: "Political epistle", fr: "Épître politique", pt: "Epístola política", it: "Epistola politica", de: "Politische Epistel", zh: "政治书简", ja: "政治書簡", ko: "정치 서간", ru: "Политическое послание", ar: "رسالة سياسية"
	},
	"Epístola política y religiosa": {
		en: "Political and religious epistle", fr: "Épître politique et religieuse", pt: "Epístola política e religiosa", it: "Epistola politica e religiosa", de: "Politische und religiöse Epistel", zh: "政治与宗教书简", ja: "政治・宗教書簡", ko: "정치·종교 서간", ru: "Политико-религиозное послание", ar: "رسالة سياسية ودينية"
	},
	"Epístola religiosa": {
		en: "Religious epistle", fr: "Épître religieuse", pt: "Epístola religiosa", it: "Epistola religiosa", de: "Religiöse Epistel", zh: "宗教书简", ja: "宗教書簡", ko: "종교 서간", ru: "Религиозное послание", ar: "رسالة دينية"
	},
	"Epístola satírica": {
		en: "Satirical epistle", fr: "Épître satirique", pt: "Epístola satírica", it: "Epistola satirica", de: "Satirische Epistel", zh: "讽刺书简", ja: "風刺書簡", ko: "풍자 서간", ru: "Сатирическое послание", ar: "رسالة ساخرة"
	},
	"Epístola satírica en verso": {
		en: "Satirical epistle in verse", fr: "Épître satirique en vers", pt: "Epístola satírica em verso", it: "Epistola satirica in versi", de: "Satirische Epistel in Versen", zh: "韵文体讽刺书简", ja: "韻文の風刺書簡", ko: "운문 풍자 서간", ru: "Сатирическое послание в стихах", ar: "رسالة شعرية ساخرة"
	},
	"Epistolario de viaje": {
		en: "Collection of travel letters", fr: "Correspondance de voyage", pt: "Epistolário de viagem", it: "Epistolario di viaggio", de: "Sammlung von Reisebriefen", zh: "旅行书信集", ja: "旅行書簡集", ko: "여행 서간집", ru: "Собрание путевых писем", ar: "مجموعة رسائل سفر"
	},
	"Epitafio": {
		en: "Epitaph", fr: "Épitaphe", pt: "Epitáfio", it: "Epitaffio", de: "Epitaph", zh: "墓志铭", ja: "墓碑銘", ko: "묘비명", ru: "Эпитафия", ar: "نقش على شاهد قبر"
	},
	"Epitalamio": {
		en: "Epithalamium", fr: "Épithalame", pt: "Epitalâmio", it: "Epitalamio", de: "Epithalamium", zh: "婚礼颂歌", ja: "祝婚歌", ko: "결혼 축시", ru: "Эпиталама", ar: "أنشودة زفاف"
	},
	"Espejo de príncipes": {
		en: "Mirror for princes", fr: "Miroir des princes", pt: "Espelho de príncipes", it: "Specchio dei principi", de: "Fürstenspiegel", zh: "君主鉴", ja: "君主の鑑", ko: "군주의 거울", ru: "Зерцало государей", ar: "مرآة الأمراء"
	},
	"Evangelio": {
		en: "Gospel", fr: "Évangile", pt: "Evangelho", it: "Vangelo", de: "Evangelium", zh: "福音书", ja: "福音書", ko: "복음서", ru: "Евангелие", ar: "إنجيل"
	},
	"Exégesis bíblica": {
		en: "Biblical exegesis", fr: "Exégèse biblique", pt: "Exegese bíblica", it: "Esegesi biblica", de: "Bibelexegese", zh: "圣经释义", ja: "聖書釈義", ko: "성경 주해", ru: "Библейская экзегеза", ar: "تفسير الكتاب المقدس"
	},
	"Fábula en prosa": {
		en: "Fable in prose", fr: "Fable en prose", pt: "Fábula em prosa", it: "Favola in prosa", de: "Fabel in Prosa", zh: "散文体寓言", ja: "散文寓話", ko: "산문 우화", ru: "Басня в прозе", ar: "حكاية رمزية نثرية"
	},
	"Fábula mitológica": {
		en: "Mythological fable", fr: "Fable mythologique", pt: "Fábula mitológica", it: "Favola mitologica", de: "Mythologische Fabel", zh: "神话故事", ja: "神話物語", ko: "신화적 설화", ru: "Мифологическая поэма", ar: "حكاية أسطورية"
	},
	"Fábula pastoril": {
		en: "Pastoral fable", fr: "Fable pastorale", pt: "Fábula pastoril", it: "Favola pastorale", de: "Pastorale Fabel", zh: "田园故事", ja: "牧歌的物語", ko: "목가적 우화", ru: "Пасторальная повесть", ar: "حكاية رعوية"
	},
	"Fábula y crítica literaria": {
		en: "Fable and literary criticism", fr: "Fable et critique littéraire", pt: "Fábula e crítica literária", it: "Favola e critica letteraria", de: "Fabel und Literaturkritik", zh: "寓言与文学批评", ja: "寓話と文学批評", ko: "우화와 문학 비평", ru: "Басня и литературная критика", ar: "حكاية رمزية ونقد أدبي"
	},
	"Fábulas": {
		en: "Fables", fr: "Fables", pt: "Fábulas", it: "Favole", de: "Fabeln", zh: "寓言集", ja: "寓話集", ko: "우화집", ru: "Басни", ar: "حكايات رمزية"
	},
	"Fábulas y cuentos": {
		en: "Fables and tales", fr: "Fables et contes", pt: "Fábulas e contos", it: "Favole e racconti", de: "Fabeln und Erzählungen", zh: "寓言与故事", ja: "寓話と説話", ko: "우화와 이야기", ru: "Басни и рассказы", ar: "حكايات رمزية وقصص"
	},
	"Farsa religiosa": {
		en: "Religious farce", fr: "Farce religieuse", pt: "Farsa religiosa", it: "Farsa religiosa", de: "Religiöse Farce", zh: "宗教闹剧", ja: "宗教笑劇", ko: "종교 소극", ru: "Религиозный фарс", ar: "مهزلة مسرحية دينية"
	},
	"Fiesta": {
		en: "Festive performance", fr: "Fête", pt: "Festa", it: "Festa", de: "Festspiel", zh: "庆典剧", ja: "祝祭劇", ko: "축제극", ru: "Праздничное представление", ar: "احتفال مسرحي"
	},
	"Fin de fiesta": {
		en: "Closing entertainment", fr: "Divertissement de clôture", pt: "Fim de festa", it: "Finale di festa", de: "Schlussstück", zh: "压轴短剧", ja: "終幕の余興", ko: "공연을 마무리하는 짧은 극", ru: "Заключительная сценка", ar: "فقرة ختامية للاحتفال المسرحي"
	},
	"Glosa bíblica": {
		en: "Biblical gloss", fr: "Glose biblique", pt: "Glosa bíblica", it: "Glossa biblica", de: "Bibelglosse", zh: "圣经注解", ja: "聖書注釈", ko: "성경 주석", ru: "Библейская глосса", ar: "حاشية على الكتاب المقدس"
	},
	"Glosario espiritual": {
		en: "Spiritual glossary", fr: "Glossaire spirituel", pt: "Glossário espiritual", it: "Glossario spirituale", de: "Geistliches Glossar", zh: "灵修词汇释义", ja: "霊性用語集", ko: "영성 용어집", ru: "Словарь духовных понятий", ar: "معجم مصطلحات روحية"
	},
	"Gramática": {
		en: "Grammar", fr: "Grammaire", pt: "Gramática", it: "Grammatica", de: "Grammatik", zh: "语法书", ja: "文法書", ko: "문법서", ru: "Грамматика", ar: "قواعد اللغة"
	},
	"Hagiografía": {
		en: "Hagiography", fr: "Hagiographie", pt: "Hagiografia", it: "Agiografia", de: "Hagiografie", zh: "圣徒传", ja: "聖人伝", ko: "성인전", ru: "Агиография", ar: "سير القديسين"
	},
	"Historia": {
		en: "History", fr: "Histoire", pt: "História", it: "Storia", de: "Geschichte", zh: "历史著作", ja: "歴史", ko: "역사서", ru: "История", ar: "تاريخ"
	},
	"Historia caballeresca breve": {
		en: "Short chivalric tale", fr: "Bref récit chevaleresque", pt: "História breve de cavalaria", it: "Breve storia cavalleresca", de: "Kurze Rittererzählung", zh: "短篇骑士故事", ja: "短編騎士道物語", ko: "짧은 기사도 이야기", ru: "Краткая рыцарская повесть", ar: "قصة فروسية قصيرة"
	},
	"Historia eclesiástica": {
		en: "Ecclesiastical history", fr: "Histoire ecclésiastique", pt: "História eclesiástica", it: "Storia ecclesiastica", de: "Kirchengeschichte", zh: "教会史", ja: "教会史", ko: "교회사", ru: "История церкви", ar: "تاريخ الكنيسة"
	},
	"Historia literaria": {
		en: "Literary history", fr: "Histoire littéraire", pt: "História literária", it: "Storia letteraria", de: "Literaturgeschichte", zh: "文学史", ja: "文学史", ko: "문학사", ru: "История литературы", ar: "تاريخ الأدب"
	},
	"Historia natural": {
		en: "Natural history", fr: "Histoire naturelle", pt: "História natural", it: "Storia naturale", de: "Naturgeschichte", zh: "博物志", ja: "博物誌", ko: "박물지", ru: "Естественная история", ar: "تاريخ طبيعي"
	},
	"Historiografía": {
		en: "Historiography", fr: "Historiographie", pt: "Historiografia", it: "Storiografia", de: "Geschichtsschreibung", zh: "史学著述", ja: "歴史叙述", ko: "역사 서술", ru: "Историография", ar: "التأريخ"
	},
	"Homilía": {
		en: "Homily", fr: "Homélie", pt: "Homilia", it: "Omelia", de: "Homilie", zh: "讲道词", ja: "説教", ko: "강론", ru: "Гомилия", ar: "عظة"
	},
	"Información testimonial": {
		en: "Record of witness testimony", fr: "Enquête par témoins", pt: "Informação testemunhal", it: "Raccolta di testimonianze", de: "Protokoll von Zeugenaussagen", zh: "证人证言记录", ja: "証言記録", ko: "증언 기록", ru: "Свидетельские показания", ar: "محضر شهادات الشهود"
	},
	"Informe histórico y político": {
		en: "Historical and political report", fr: "Rapport historique et politique", pt: "Relatório histórico e político", it: "Relazione storica e politica", de: "Historischer und politischer Bericht", zh: "历史与政治报告", ja: "歴史・政治報告書", ko: "역사·정치 보고서", ru: "Историко-политический доклад", ar: "تقرير تاريخي وسياسي"
	},
	"Instrucción": {
		en: "Instruction", fr: "Instruction", pt: "Instrução", it: "Istruzione", de: "Unterweisung", zh: "训诫", ja: "訓戒書", ko: "지침서", ru: "Наставление", ar: "إرشادات"
	},
	"Instrucción espiritual": {
		en: "Spiritual instruction", fr: "Instruction spirituelle", pt: "Instrução espiritual", it: "Istruzione spirituale", de: "Geistliche Unterweisung", zh: "灵修指导", ja: "霊的指導書", ko: "영적 지침서", ru: "Духовное наставление", ar: "إرشادات روحية"
	},
	"Instrucción pastoral": {
		en: "Pastoral instruction", fr: "Instruction pastorale", pt: "Instrução pastoral", it: "Istruzione pastorale", de: "Pastorale Unterweisung", zh: "牧灵训示", ja: "司牧指針", ko: "사목 지침서", ru: "Пастырское наставление", ar: "إرشادات رعوية"
	},
	"Jácara": {
		en: "Jácara", fr: "Jácara", pt: "Jácara", it: "Jácara", de: "Jácara", zh: "Jácara", ja: "Jácara", ko: "Jácara", ru: "Jácara", ar: "Jácara"
	},
	"Juego académico en prosa y verso": {
		en: "Literary academy game in prose and verse", fr: "Jeu académique en prose et en vers", pt: "Jogo acadêmico em prosa e verso", it: "Gioco accademico in prosa e in versi", de: "Akademisches Spiel in Prosa und Versen", zh: "韵散结合的文社游戏", ja: "散文と韻文による文芸アカデミーの遊戯", ko: "산문과 운문으로 된 문학 아카데미의 놀이", ru: "Академическая игра в прозе и стихах", ar: "لعبة أدبية في محفل أكاديمي بالنثر والشعر"
	},
	"Justa poética en prosa y verso": {
		en: "Poetry contest in prose and verse", fr: "Joute poétique en prose et en vers", pt: "Justa poética em prosa e verso", it: "Gara poetica in prosa e in versi", de: "Dichterwettstreit in Prosa und Versen", zh: "韵散结合的赛诗会文集", ja: "散文と韻文による詩作競技会", ko: "산문과 운문으로 된 시 경연 기록", ru: "Поэтическое состязание в прозе и стихах", ar: "مسابقة شعرية بالنثر والشعر"
	},
	"Letrilla": {
		en: "Letrilla", fr: "Letrilla", pt: "Letrilla", it: "Letrilla", de: "Letrilla", zh: "Letrilla", ja: "Letrilla", ko: "Letrilla", ru: "Letrilla", ar: "Letrilla"
	},
	"Letrilla religiosa": {
		en: "Religious letrilla", fr: "Letrilla religieuse", pt: "Letrilla religiosa", it: "Letrilla religiosa", de: "Religiöse Letrilla", zh: "Letrilla（宗教题材）", ja: "Letrilla（宗教詩）", ko: "종교 Letrilla", ru: "Letrilla (религиозная)", ar: "Letrilla دينية"
	},
	"Lexicografía": {
		en: "Lexicography", fr: "Lexicographie", pt: "Lexicografia", it: "Lessicografia", de: "Lexikografie", zh: "辞书编纂", ja: "辞書編纂", ko: "사전 편찬", ru: "Лексикография", ar: "صناعة المعاجم"
	},
	"Libro de caballerías": {
		en: "Chivalric romance", fr: "Roman de chevalerie", pt: "Livro de cavalaria", it: "Romanzo cavalleresco", de: "Ritterroman", zh: "骑士小说", ja: "騎士道物語", ko: "기사도 소설", ru: "Рыцарский роман", ar: "كتاب في مغامرات الفرسان"
	},
	"Libro de caballerías a lo divino": {
		en: "Sacred adaptation of a chivalric romance", fr: "Roman de chevalerie à thème religieux", pt: "Livro de cavalaria ao divino", it: "Romanzo cavalleresco di argomento sacro", de: "Geistlicher Ritterroman", zh: "宗教化改写的骑士小说", ja: "キリスト教風に翻案した騎士道物語", ko: "종교적으로 개작한 기사도 소설", ru: "Рыцарский роман в духовном переосмыслении", ar: "كتاب في مغامرات الفرسان بصبغة دينية"
	},
	"Libro de viajes": {
		en: "Travel book", fr: "Livre de voyages", pt: "Livro de viagens", it: "Libro di viaggi", de: "Reisebuch", zh: "游记", ja: "旅行記", ko: "여행기", ru: "Книга путешествий", ar: "كتاب رحلات"
	},
	"Lira satírica": {
		en: "Satirical lira", fr: "Lira satirique", pt: "Lira satírica", it: "Lira satirica", de: "Satirische Lira", zh: "讽刺诗（Lira 体）", ja: "風刺的なリラ詩", ko: "풍자 Lira", ru: "Сатирическая лира", ar: "مقطوعة ساخرة على وزن Lira"
	},
	"Literatura de viajes": {
		en: "Travel literature", fr: "Littérature de voyage", pt: "Literatura de viagens", it: "Letteratura di viaggio", de: "Reiseliteratur", zh: "旅行文学", ja: "紀行文学", ko: "여행 문학", ru: "Литература путешествий", ar: "أدب الرحلات"
	},
	"Loa": {
		en: "Loa", fr: "Loa", pt: "Loa", it: "Loa", de: "Loa", zh: "Loa", ja: "Loa", ko: "Loa", ru: "Loa", ar: "Loa"
	},
	"Loa sacramental": {
		en: "Sacramental loa", fr: "Loa sacramentelle", pt: "Loa sacramental", it: "Loa sacramentale", de: "Sakramentale Loa", zh: "Loa（圣体圣事题材）", ja: "Loa（聖体劇の序詞）", ko: "성체 Loa", ru: "Loa (евхаристическая)", ar: "Loa عن سرّ القربان المقدس"
	},
	"Madrigal": {
		en: "Madrigal", fr: "Madrigal", pt: "Madrigal", it: "Madrigale", de: "Madrigal", zh: "牧歌（Madrigal）", ja: "マドリガル", ko: "마드리갈", ru: "Мадригал", ar: "مادريغال"
	},
	"Marco narrativo": {
		en: "Frame narrative", fr: "Cadre narratif", pt: "Moldura narrativa", it: "Cornice narrativa", de: "Rahmenerzählung", zh: "叙事框架", ja: "枠物語", ko: "액자 서사", ru: "Повествовательная рамка", ar: "إطار سردي"
	},
	"Meditación espiritual": {
		en: "Spiritual meditation", fr: "Méditation spirituelle", pt: "Meditação espiritual", it: "Meditazione spirituale", de: "Geistliche Meditation", zh: "灵修默想", ja: "霊的黙想", ko: "영적 묵상", ru: "Духовное размышление", ar: "تأمل روحي"
	},
	"Meditaciones religiosas": {
		en: "Religious meditations", fr: "Méditations religieuses", pt: "Meditações religiosas", it: "Meditazioni religiose", de: "Religiöse Meditationen", zh: "宗教默想集", ja: "宗教的黙想集", ko: "종교 묵상집", ru: "Религиозные размышления", ar: "تأملات دينية"
	},
	"Memoria": {
		en: "Memoir", fr: "Mémoire", pt: "Memória", it: "Memoria", de: "Erinnerungsbericht", zh: "备忘录", ja: "覚書", ko: "회고록", ru: "Памятная записка", ar: "مذكرة"
	},
	"Memorial": {
		en: "Memorial", fr: "Mémoire adressé à une autorité", pt: "Memorial", it: "Memoriale", de: "Denkschrift", zh: "陈情书", ja: "上申書", ko: "상신서", ru: "Докладная записка", ar: "عريضة"
	},
	"Memorial político": {
		en: "Political memorial", fr: "Mémoire politique", pt: "Memorial político", it: "Memoriale politico", de: "Politische Denkschrift", zh: "政治陈情书", ja: "政治上申書", ko: "정치 상신서", ru: "Политическая записка", ar: "عريضة سياسية"
	},
	"Memorias políticas": {
		en: "Political memoirs", fr: "Mémoires politiques", pt: "Memórias políticas", it: "Memorie politiche", de: "Politische Memoiren", zh: "政治回忆录", ja: "政治回想録", ko: "정치 회고록", ru: "Политические мемуары", ar: "مذكرات سياسية"
	},
	"Miscelánea de cuentos y cartas": {
		en: "Miscellany of tales and letters", fr: "Mélanges de contes et de lettres", pt: "Miscelânea de contos e cartas", it: "Miscellanea di racconti e lettere", de: "Sammlung von Erzählungen und Briefen", zh: "故事与书信杂集", ja: "説話と書簡の雑纂", ko: "이야기와 편지를 모은 잡록", ru: "Сборник рассказов и писем", ar: "منوعات من القصص والرسائل"
	},
	"Miscelánea en prosa y verso": {
		en: "Miscellany in prose and verse", fr: "Mélanges en prose et en vers", pt: "Miscelânea em prosa e verso", it: "Miscellanea in prosa e in versi", de: "Miszellen in Prosa und Versen", zh: "诗文杂集", ja: "散文と韻文の雑纂", ko: "산문과 운문을 모은 잡록", ru: "Сборник прозы и стихов", ar: "منوعات نثرية وشعرية"
	},
	"Miscelánea literaria": {
		en: "Literary miscellany", fr: "Mélanges littéraires", pt: "Miscelânea literária", it: "Miscellanea letteraria", de: "Literarische Miszellen", zh: "文学杂集", ja: "文芸雑纂", ko: "문학 잡록", ru: "Литературный сборник", ar: "منوعات أدبية"
	},
	"Miscelánea moral y política": {
		en: "Moral and political miscellany", fr: "Mélanges moraux et politiques", pt: "Miscelânea moral e política", it: "Miscellanea morale e politica", de: "Moralische und politische Miszellen", zh: "道德与政治杂集", ja: "道徳・政治雑纂", ko: "도덕·정치 잡록", ru: "Сборник сочинений о нравственности и политике", ar: "منوعات أخلاقية وسياسية"
	},
	"Miscelánea narrativa": {
		en: "Narrative miscellany", fr: "Mélanges narratifs", pt: "Miscelânea narrativa", it: "Miscellanea narrativa", de: "Erzählerische Miszellen", zh: "叙事作品杂集", ja: "物語雑纂", ko: "이야기 잡록", ru: "Сборник повествовательных произведений", ar: "منوعات سردية"
	},
	"Miscelánea religiosa": {
		en: "Religious miscellany", fr: "Mélanges religieux", pt: "Miscelânea religiosa", it: "Miscellanea religiosa", de: "Religiöse Miszellen", zh: "宗教杂集", ja: "宗教雑纂", ko: "종교 잡록", ru: "Сборник религиозных сочинений", ar: "منوعات دينية"
	},
	"Mojiganga": {
		en: "Mojiganga", fr: "Mojiganga", pt: "Mojiganga", it: "Mojiganga", de: "Mojiganga", zh: "Mojiganga", ja: "Mojiganga", ko: "Mojiganga", ru: "Mojiganga", ar: "Mojiganga"
	},
	"Monólogo dramático": {
		en: "Dramatic monologue", fr: "Monologue dramatique", pt: "Monólogo dramático", it: "Monologo drammatico", de: "Dramatischer Monolog", zh: "戏剧独白", ja: "劇的独白", ko: "극적 독백", ru: "Драматический монолог", ar: "مونولوج درامي"
	},
	"Narración alegórica": {
		en: "Allegorical narrative", fr: "Récit allégorique", pt: "Narração alegórica", it: "Narrazione allegorica", de: "Allegorische Erzählung", zh: "寓意叙事", ja: "寓意的物語", ko: "우의적 이야기", ru: "Аллегорическое повествование", ar: "سرد رمزي"
	},
	"Narración biográfica en verso": {
		en: "Biographical narrative in verse", fr: "Récit biographique en vers", pt: "Narração biográfica em verso", it: "Narrazione biografica in versi", de: "Biografische Erzählung in Versen", zh: "韵文体传记叙事", ja: "韻文の伝記物語", ko: "운문 전기 서사", ru: "Биографическое повествование в стихах", ar: "سرد شعري لسيرة شخصية"
	},
	"Narración mitológica": {
		en: "Mythological narrative", fr: "Récit mythologique", pt: "Narração mitológica", it: "Narrazione mitologica", de: "Mythologische Erzählung", zh: "神话叙事", ja: "神話的物語", ko: "신화적 이야기", ru: "Мифологическое повествование", ar: "سرد أسطوري"
	},
	"Narrativa": {
		en: "Narrative prose", fr: "Littérature narrative", pt: "Narrativa", it: "Narrativa", de: "Erzählliteratur", zh: "叙事文学", ja: "物語文学", ko: "서사 문학", ru: "Повествовательная литература", ar: "أدب سردي"
	},
	"Narrativa autobiográfica": {
		en: "Autobiographical narrative", fr: "Littérature narrative autobiographique", pt: "Narrativa autobiográfica", it: "Narrativa autobiografica", de: "Autobiografische Erzählliteratur", zh: "自传体叙事文学", ja: "自伝的物語文学", ko: "자전적 서사 문학", ru: "Автобиографическая проза", ar: "أدب السيرة الذاتية"
	},
	"Narrativa moral": {
		en: "Moral narrative", fr: "Littérature narrative morale", pt: "Narrativa moral", it: "Narrativa morale", de: "Moralische Erzählliteratur", zh: "道德教化叙事文学", ja: "教訓的物語文学", ko: "도덕적 서사 문학", ru: "Нравоучительная проза", ar: "أدب سردي أخلاقي"
	},
	"Narrativa religiosa": {
		en: "Religious narrative", fr: "Littérature narrative religieuse", pt: "Narrativa religiosa", it: "Narrativa religiosa", de: "Religiöse Erzählliteratur", zh: "宗教叙事文学", ja: "宗教的物語文学", ko: "종교 서사 문학", ru: "Религиозная проза", ar: "أدب سردي ديني"
	},
	"Novela alegórica": {
		en: "Allegorical novel", fr: "Roman allégorique", pt: "Novela alegórica", it: "Romanzo allegorico", de: "Allegorischer Roman", zh: "寓意小说", ja: "寓意小説", ko: "우의 소설", ru: "Аллегорический роман", ar: "رواية رمزية"
	},
	"Novela corta en verso": {
		en: "Novella in verse", fr: "Nouvelle en vers", pt: "Novela curta em verso", it: "Novella in versi", de: "Novelle in Versen", zh: "韵文体短篇小说", ja: "韻文短編小説", ko: "운문 단편 소설", ru: "Новелла в стихах", ar: "رواية شعرية قصيرة"
	},
	"Novela costumbrista": {
		en: "Novel of manners", fr: "Roman de mœurs", pt: "Novela de costumes", it: "Romanzo di costume", de: "Sittenroman", zh: "风俗小说", ja: "風俗小説", ko: "풍속 소설", ru: "Костумбристский роман", ar: "رواية تصوّر العادات والتقاليد"
	},
	"Novela de aventuras": {
		en: "Adventure novel", fr: "Roman d’aventures", pt: "Novela de aventuras", it: "Romanzo d’avventura", de: "Abenteuerroman", zh: "冒险小说", ja: "冒険小説", ko: "모험 소설", ru: "Приключенческий роман", ar: "رواية مغامرات"
	},
	"Novela dialogada": {
		en: "Novel in dialogue", fr: "Roman dialogué", pt: "Novela dialogada", it: "Romanzo dialogato", de: "Roman in Dialogform", zh: "对话体小说", ja: "対話体小説", ko: "대화체 소설", ru: "Роман в диалогах", ar: "رواية حوارية"
	},
	"Novela epistolar": {
		en: "Epistolary novel", fr: "Roman épistolaire", pt: "Novela epistolar", it: "Romanzo epistolare", de: "Briefroman", zh: "书信体小说", ja: "書簡体小説", ko: "서간체 소설", ru: "Эпистолярный роман", ar: "رواية رسائلية"
	},
	"Novela hagiográfica": {
		en: "Hagiographic novel", fr: "Roman hagiographique", pt: "Novela hagiográfica", it: "Romanzo agiografico", de: "Hagiografischer Roman", zh: "圣徒传记小说", ja: "聖人伝小説", ko: "성인전 소설", ru: "Житийный роман", ar: "رواية عن سير القديسين"
	},
	"Novela moral": {
		en: "Moral novel", fr: "Roman moral", pt: "Novela moral", it: "Romanzo morale", de: "Moralischer Roman", zh: "道德教化小说", ja: "教訓小説", ko: "도덕 소설", ru: "Нравоучительный роман", ar: "رواية أخلاقية"
	},
	"Novela morisca": {
		en: "Moorish novel", fr: "Roman mauresque", pt: "Novela mourisca", it: "Romanzo moresco", de: "Maurenroman", zh: "摩尔人题材小说", ja: "ムーア人小説", ko: "무어인 소설", ru: "Мавританская повесть", ar: "رواية موريسكية"
	},
	"Novela satírica": {
		en: "Satirical novel", fr: "Roman satirique", pt: "Novela satírica", it: "Romanzo satirico", de: "Satirischer Roman", zh: "讽刺小说", ja: "風刺小説", ko: "풍자 소설", ru: "Сатирический роман", ar: "رواية ساخرة"
	},
	"Novela sentimental": {
		en: "Sentimental novel", fr: "Roman sentimental", pt: "Novela sentimental", it: "Romanzo sentimentale", de: "Sentimentaler Roman", zh: "感伤小说", ja: "感傷小説", ko: "감상 소설", ru: "Сентиментальный роман", ar: "رواية عاطفية"
	},
	"Novela sentimental dialogada": {
		en: "Sentimental novel in dialogue", fr: "Roman sentimental dialogué", pt: "Novela sentimental dialogada", it: "Romanzo sentimentale dialogato", de: "Sentimentaler Roman in Dialogform", zh: "对话体感伤小说", ja: "対話体の感傷小説", ko: "대화체 감상 소설", ru: "Сентиментальный роман в диалогах", ar: "رواية عاطفية حوارية"
	},
	"Octavas reales": {
		en: "Ottava rima", fr: "Octaves royales", pt: "Oitavas reais", it: "Ottave reali", de: "Stanzen (Ottava rima)", zh: "皇家八行诗节", ja: "八行連詩（オッターヴァ・リーマ）", ko: "Octavas reales", ru: "Октавы", ar: "مقطوعات ثمانية الأبيات على نظام Octava real"
	},
	"Oda": {
		en: "Ode", fr: "Ode", pt: "Ode", it: "Ode", de: "Ode", zh: "颂诗", ja: "頌歌", ko: "송시", ru: "Ода", ar: "قصيدة غنائية"
	},
	"Oración": {
		en: "Prayer", fr: "Prière", pt: "Oração", it: "Orazione", de: "Gebet", zh: "祷词", ja: "祈り", ko: "기도문", ru: "Молитва", ar: "صلاة"
	},
	"Oración en forma de petición": {
		en: "Prayer of petition", fr: "Prière en forme de requête", pt: "Oração em forma de petição", it: "Orazione in forma di supplica", de: "Bittgebet", zh: "祈求式祷词", ja: "嘆願形式の祈り", ko: "청원 형식의 기도문", ru: "Просительная молитва", ar: "صلاة في صيغة التماس"
	},
	"Oración fúnebre": {
		en: "Funeral oration", fr: "Oraison funèbre", pt: "Oração fúnebre", it: "Orazione funebre", de: "Trauerrede", zh: "悼词", ja: "葬送演説", ko: "추도사", ru: "Надгробное слово", ar: "خطبة تأبين"
	},
	"Oratoria": {
		en: "Oratory", fr: "Art oratoire", pt: "Oratória", it: "Oratoria", de: "Redekunst", zh: "演说", ja: "弁論", ko: "연설", ru: "Ораторское искусство", ar: "فن الخطابة"
	},
	"Oratoria fúnebre": {
		en: "Funerary oratory", fr: "Éloquence funèbre", pt: "Oratória fúnebre", it: "Oratoria funebre", de: "Trauerredenkunst", zh: "丧礼演说", ja: "葬送弁論", ko: "추도 연설", ru: "Надгробное красноречие", ar: "خطابة تأبينية"
	},
	"Oratoria política": {
		en: "Political oratory", fr: "Éloquence politique", pt: "Oratória política", it: "Oratoria politica", de: "Politische Redekunst", zh: "政治演说", ja: "政治弁論", ko: "정치 연설", ru: "Политическое красноречие", ar: "خطابة سياسية"
	},
	"Oratoria religiosa": {
		en: "Religious oratory", fr: "Éloquence religieuse", pt: "Oratória religiosa", it: "Oratoria religiosa", de: "Religiöse Redekunst", zh: "宗教演说", ja: "宗教弁論", ko: "종교 연설", ru: "Религиозное красноречие", ar: "خطابة دينية"
	},
	"Oratoria sagrada": {
		en: "Sacred oratory", fr: "Éloquence sacrée", pt: "Oratória sacra", it: "Oratoria sacra", de: "Geistliche Redekunst", zh: "神圣演说", ja: "教会説教", ko: "설교", ru: "Церковное красноречие", ar: "خطابة مقدسة"
	},
	"Ordenanzas": {
		en: "Ordinances", fr: "Ordonnances", pt: "Ordenações", it: "Ordinanze", de: "Verordnungen", zh: "法令条例", ja: "条例集", ko: "법령집", ru: "Уставы", ar: "لوائح"
	},
	"Panegírico": {
		en: "Panegyric", fr: "Panégyrique", pt: "Panegírico", it: "Panegirico", de: "Panegyrikus", zh: "颂辞", ja: "頌辞", ko: "찬양문", ru: "Панегирик", ar: "مديح"
	},
	"Panegírico fúnebre en verso": {
		en: "Funeral panegyric in verse", fr: "Panégyrique funèbre en vers", pt: "Panegírico fúnebre em verso", it: "Panegirico funebre in versi", de: "Trauerlob in Versen", zh: "韵文体悼颂", ja: "韻文による追悼賛辞", ko: "운문 추도 찬사", ru: "Стихотворный надгробный панегирик", ar: "تأبين منظوم"
	},
	"Parecer": {
		en: "Formal opinion", fr: "Avis", pt: "Parecer", it: "Parere", de: "Gutachten", zh: "审议意见书", ja: "意見書", ko: "의견서", ru: "Заключение", ar: "إبداء رأي"
	},
	"Paso": {
		en: "Paso", fr: "Paso", pt: "Paso", it: "Paso", de: "Paso", zh: "Paso", ja: "Paso", ko: "Paso", ru: "Paso", ar: "Paso"
	},
	"Petición": {
		en: "Petition", fr: "Requête", pt: "Petição", it: "Petizione", de: "Bittschrift", zh: "请愿书", ja: "請願書", ko: "청원서", ru: "Прошение", ar: "التماس"
	},
	"Poema caballeresco": {
		en: "Chivalric poem", fr: "Poème chevaleresque", pt: "Poema cavaleiresco", it: "Poema cavalleresco", de: "Rittergedicht", zh: "骑士诗", ja: "騎士道詩", ko: "기사도 시", ru: "Рыцарская поэма", ar: "قصيدة فروسية"
	},
	"Poema épico caballeresco": {
		en: "Chivalric epic poem", fr: "Poème épique chevaleresque", pt: "Poema épico cavaleiresco", it: "Poema epico-cavalleresco", de: "Ritterepos", zh: "骑士史诗", ja: "騎士道叙事詩", ko: "기사도 서사시", ru: "Рыцарская эпическая поэма", ar: "ملحمة فروسية"
	},
	"Poema épico histórico": {
		en: "Historical epic poem", fr: "Poème épique historique", pt: "Poema épico histórico", it: "Poema epico-storico", de: "Historisches Epos", zh: "历史史诗", ja: "歴史叙事詩", ko: "역사 서사시", ru: "Историческая эпическая поэма", ar: "ملحمة تاريخية"
	},
	"Poema heroico": {
		en: "Heroic poem", fr: "Poème héroïque", pt: "Poema heroico", it: "Poema eroico", de: "Heldengedicht", zh: "英雄诗", ja: "英雄詩", ko: "영웅시", ru: "Героическая поэма", ar: "قصيدة بطولية"
	},
	"Poema mitológico": {
		en: "Mythological poem", fr: "Poème mythologique", pt: "Poema mitológico", it: "Poema mitologico", de: "Mythologisches Gedicht", zh: "神话诗", ja: "神話詩", ko: "신화시", ru: "Мифологическая поэма", ar: "قصيدة أسطورية"
	},
	"Poema narrativo": {
		en: "Narrative poem", fr: "Poème narratif", pt: "Poema narrativo", it: "Poema narrativo", de: "Erzählendes Gedicht", zh: "叙事诗", ja: "物語詩", ko: "이야기시", ru: "Повествовательная поэма", ar: "قصيدة سردية"
	},
	"Poema político": {
		en: "Political poem", fr: "Poème politique", pt: "Poema político", it: "Poema politico", de: "Politisches Gedicht", zh: "政治诗", ja: "政治詩", ko: "정치시", ru: "Политическая поэма", ar: "قصيدة سياسية"
	},
	"Poema religioso": {
		en: "Religious poem", fr: "Poème religieux", pt: "Poema religioso", it: "Poema religioso", de: "Religiöses Gedicht", zh: "宗教诗", ja: "宗教詩", ko: "종교시", ru: "Религиозная поэма", ar: "قصيدة دينية"
	},
	"Poema satírico": {
		en: "Satirical poem", fr: "Poème satirique", pt: "Poema satírico", it: "Poema satirico", de: "Satirisches Gedicht", zh: "讽刺诗", ja: "風刺詩", ko: "풍자시", ru: "Сатирическая поэма", ar: "قصيدة ساخرة"
	},
	"Poesía alegórica": {
		en: "Allegorical poetry", fr: "Poésie allégorique", pt: "Poesia alegórica", it: "Poesia allegorica", de: "Allegorische Dichtung", zh: "寓意诗歌", ja: "寓意詩", ko: "우의시", ru: "Аллегорическая поэзия", ar: "شعر تمثيلي رمزي"
	},
	"Poesía amorosa": {
		en: "Love poetry", fr: "Poésie amoureuse", pt: "Poesia amorosa", it: "Poesia amorosa", de: "Liebesdichtung", zh: "爱情诗歌", ja: "恋愛詩", ko: "연애시", ru: "Любовная поэзия", ar: "شعر غزلي"
	},
	"Poesía amorosa y burlesca": {
		en: "Love poetry and burlesque verse", fr: "Poésie amoureuse et burlesque", pt: "Poesia amorosa e burlesca", it: "Poesia amorosa e burlesca", de: "Liebesdichtung und burleske Dichtung", zh: "爱情诗与诙谐诗", ja: "恋愛詩と滑稽詩", ko: "연애시와 해학시", ru: "Любовная и бурлескная поэзия", ar: "شعر غزلي وهزلي"
	},
	"Poesía autobiográfica": {
		en: "Autobiographical poetry", fr: "Poésie autobiographique", pt: "Poesia autobiográfica", it: "Poesia autobiografica", de: "Autobiografische Dichtung", zh: "自传体诗歌", ja: "自伝詩", ko: "자전적 시", ru: "Автобиографическая поэзия", ar: "شعر السيرة الذاتية"
	},
	"Poesía burlesca": {
		en: "Burlesque poetry", fr: "Poésie burlesque", pt: "Poesia burlesca", it: "Poesia burlesca", de: "Burleske Dichtung", zh: "诙谐诗歌", ja: "滑稽詩", ko: "해학시", ru: "Бурлескная поэзия", ar: "شعر هزلي"
	},
	"Poesía burlesca y satírica": {
		en: "Burlesque and satirical poetry", fr: "Poésie burlesque et satirique", pt: "Poesia burlesca e satírica", it: "Poesia burlesca e satirica", de: "Burleske und satirische Dichtung", zh: "诙谐诗与讽刺诗", ja: "滑稽詩と風刺詩", ko: "해학시와 풍자시", ru: "Бурлескная и сатирическая поэзия", ar: "شعر هزلي وساخر"
	},
	"Poesía civil": {
		en: "Civic poetry", fr: "Poésie civique", pt: "Poesia civil", it: "Poesia civile", de: "Staatsbürgerliche Dichtung", zh: "公共事务诗歌", ja: "公共生活を題材とする詩", ko: "시민시", ru: "Гражданская поэзия", ar: "شعر الشأن العام"
	},
	"Poesía cortesana": {
		en: "Courtly poetry", fr: "Poésie de cour", pt: "Poesia cortesã", it: "Poesia di corte", de: "Höfische Dichtung", zh: "宫廷诗歌", ja: "宮廷詩", ko: "궁정시", ru: "Придворная поэзия", ar: "شعر البلاط"
	},
	"Poesía de cancionero": {
		en: "Cancionero poetry", fr: "Poésie des cancioneros", pt: "Poesia de cancioneiro", it: "Poesia dei canzonieri", de: "Cancionero-Dichtung", zh: "歌诗集传统诗歌", ja: "カンシオネーロ詩", ko: "칸시오네로 전통의 시", ru: "Поэзия кансьонеро", ar: "شعر مجموعات الأغاني (Cancionero)"
	},
	"Poesía de circunstancias": {
		en: "Occasional poetry", fr: "Poésie de circonstance", pt: "Poesia de circunstância", it: "Poesia d’occasione", de: "Gelegenheitsdichtung", zh: "应景诗歌", ja: "機会詩", ko: "계기시", ru: "Стихи на случай", ar: "شعر المناسبات"
	},
	"Poesía descriptiva": {
		en: "Descriptive poetry", fr: "Poésie descriptive", pt: "Poesia descritiva", it: "Poesia descrittiva", de: "Beschreibende Dichtung", zh: "描写性诗歌", ja: "描写詩", ko: "묘사시", ru: "Описательная поэзия", ar: "شعر وصفي"
	},
	"Poesía dialogada": {
		en: "Poetry in dialogue", fr: "Poésie dialoguée", pt: "Poesia dialogada", it: "Poesia dialogata", de: "Dichtung in Dialogform", zh: "对话体诗歌", ja: "対話詩", ko: "대화체 시", ru: "Поэзия в форме диалога", ar: "شعر حواري"
	},
	"Poesía didáctica": {
		en: "Didactic poetry", fr: "Poésie didactique", pt: "Poesia didática", it: "Poesia didattica", de: "Lehrdichtung", zh: "教谕诗歌", ja: "教訓詩", ko: "교훈시", ru: "Дидактическая поэзия", ar: "شعر تعليمي"
	},
	"Poesía elegíaca": {
		en: "Elegiac poetry", fr: "Poésie élégiaque", pt: "Poesia elegíaca", it: "Poesia elegiaca", de: "Elegische Dichtung", zh: "挽歌体诗歌", ja: "哀歌", ko: "애가풍 시", ru: "Элегическая поэзия", ar: "شعر رثائي"
	},
	"Poesía emblemática": {
		en: "Emblematic poetry", fr: "Poésie emblématique", pt: "Poesia emblemática", it: "Poesia emblematica", de: "Emblematische Dichtung", zh: "徽志诗歌", ja: "エンブレム詩", ko: "엠블럼시", ru: "Эмблематическая поэзия", ar: "شعر الشعارات الرمزية"
	},
	"Poesía encomiástica": {
		en: "Encomiastic poetry", fr: "Poésie encomiastique", pt: "Poesia encomiástica", it: "Poesia encomiastica", de: "Enkomiastische Dichtung", zh: "颂扬诗歌", ja: "称揚詩", ko: "찬양시", ru: "Энкомиастическая поэзия", ar: "شعر المديح"
	},
	"Poesía épica religiosa": {
		en: "Religious epic poetry", fr: "Poésie épique religieuse", pt: "Poesia épica religiosa", it: "Poesia epica religiosa", de: "Religiöse Epik", zh: "宗教史诗", ja: "宗教叙事詩", ko: "종교 서사시", ru: "Религиозная эпическая поэзия", ar: "شعر ملحمي ديني"
	},
	"Poesía epistolar": {
		en: "Epistolary poetry", fr: "Poésie épistolaire", pt: "Poesia epistolar", it: "Poesia epistolare", de: "Briefdichtung", zh: "书信体诗歌", ja: "書簡詩", ko: "서간시", ru: "Эпистолярная поэзия", ar: "شعر الرسائل"
	},
	"Poesía festiva": {
		en: "Festive poetry", fr: "Poésie festive", pt: "Poesia festiva", it: "Poesia festiva", de: "Festdichtung", zh: "谐趣诗歌", ja: "祝祭詩", ko: "축제시", ru: "Праздничная поэзия", ar: "شعر احتفالي"
	},
	"Poesía fúnebre": {
		en: "Poetry of mourning", fr: "Poésie funèbre", pt: "Poesia fúnebre", it: "Poesia funebre", de: "Trauerdichtung", zh: "哀悼诗歌", ja: "哀悼詩", ko: "애도시", ru: "Траурная поэзия", ar: "شعر الرثاء"
	},
	"Poesía funeral": {
		en: "Funeral poetry", fr: "Poésie de funérailles", pt: "Poesia de exéquias", it: "Poesia per le esequie", de: "Dichtung zu Trauerfeiern", zh: "丧礼诗歌", ja: "葬送詩", ko: "추도시", ru: "Погребальная поэзия", ar: "شعر التأبين"
	},
	"Poesía funeraria": {
		en: "Funerary poetry", fr: "Poésie funéraire", pt: "Poesia funerária", it: "Poesia funeraria", de: "Grabdichtung", zh: "追悼诗歌", ja: "追悼詩", ko: "장례시", ru: "Надгробная поэзия", ar: "شعر جنائزي"
	},
	"Poesía hagiográfica": {
		en: "Hagiographic poetry", fr: "Poésie hagiographique", pt: "Poesia hagiográfica", it: "Poesia agiografica", de: "Hagiografische Dichtung", zh: "圣徒传记诗歌", ja: "聖人伝詩", ko: "성인전 시", ru: "Агиографическая поэзия", ar: "شعر سِيَر القديسين"
	},
	"Poesía jocosa": {
		en: "Humorous poetry", fr: "Poésie plaisante", pt: "Poesia jocosa", it: "Poesia giocosa", de: "Scherzdichtung", zh: "诙谐趣味诗歌", ja: "諧謔詩", ko: "익살시", ru: "Шуточная поэзия", ar: "شعر الفكاهة"
	},
	"Poesía laudatoria": {
		en: "Laudatory poetry", fr: "Poésie laudative", pt: "Poesia laudatória", it: "Poesia laudativa", de: "Lobdichtung", zh: "赞美诗歌", ja: "賛美詩", ko: "찬미시", ru: "Хвалебная поэзия", ar: "شعر الثناء"
	},
	"Poesía lírica": {
		en: "Lyric poetry", fr: "Poésie lyrique", pt: "Poesia lírica", it: "Poesia lirica", de: "Lyrik", zh: "抒情诗歌", ja: "抒情詩", ko: "서정시", ru: "Лирическая поэзия", ar: "شعر غنائي"
	},
	"Poesía lírica y narrativa": {
		en: "Lyric and narrative poetry", fr: "Poésie lyrique et narrative", pt: "Poesia lírica e narrativa", it: "Poesia lirica e narrativa", de: "Lyrik und erzählende Dichtung", zh: "抒情诗与叙事诗", ja: "抒情詩と物語詩", ko: "서정시와 이야기시", ru: "Лирическая и повествовательная поэзия", ar: "شعر غنائي وسردي"
	},
	"Poesía lírica y prosa humanística": {
		en: "Lyric poetry and humanist prose", fr: "Poésie lyrique et prose humaniste", pt: "Poesia lírica e prosa humanística", it: "Poesia lirica e prosa umanistica", de: "Lyrik und humanistische Prosa", zh: "抒情诗与人文主义散文", ja: "抒情詩と人文主義の散文", ko: "서정시와 인문주의 산문", ru: "Лирическая поэзия и гуманистическая проза", ar: "شعر غنائي ونثر إنساني النزعة"
	},
	"Poesía mística": {
		en: "Mystical poetry", fr: "Poésie mystique", pt: "Poesia mística", it: "Poesia mistica", de: "Mystische Dichtung", zh: "神秘主义诗歌", ja: "神秘主義詩", ko: "신비주의 시", ru: "Мистическая поэзия", ar: "شعر صوفي"
	},
	"Poesía mitológica": {
		en: "Mythological poetry", fr: "Poésie mythologique", pt: "Poesia mitológica", it: "Poesia mitologica", de: "Mythologische Dichtung", zh: "神话诗歌", ja: "神話詩", ko: "신화시", ru: "Мифологическая поэзия", ar: "شعر أسطوري"
	},
	"Poesía moral": {
		en: "Moral poetry", fr: "Poésie morale", pt: "Poesia moral", it: "Poesia morale", de: "Moralische Dichtung", zh: "道德诗歌", ja: "道徳詩", ko: "도덕시", ru: "Нравоучительная поэзия", ar: "شعر أخلاقي"
	},
	"Poesía moral y religiosa": {
		en: "Moral and religious poetry", fr: "Poésie morale et religieuse", pt: "Poesia moral e religiosa", it: "Poesia morale e religiosa", de: "Moralische und religiöse Dichtung", zh: "道德诗与宗教诗", ja: "道徳詩と宗教詩", ko: "도덕시와 종교시", ru: "Нравоучительная и религиозная поэзия", ar: "شعر أخلاقي وديني"
	},
	"Poesía narrativa": {
		en: "Narrative poetry", fr: "Poésie narrative", pt: "Poesia narrativa", it: "Poesia narrativa", de: "Erzählende Dichtung", zh: "叙事诗歌", ja: "物語詩", ko: "이야기시", ru: "Повествовательная поэзия", ar: "شعر سردي"
	},
	"Poesía panegírica": {
		en: "Panegyric poetry", fr: "Poésie panégyrique", pt: "Poesia panegírica", it: "Poesia panegirica", de: "Panegyrische Dichtung", zh: "颂赞诗歌", ja: "頌詩", ko: "송덕시", ru: "Панегирическая поэзия", ar: "شعر التمجيد"
	},
	"Poesía pastoril": {
		en: "Pastoral poetry", fr: "Poésie pastorale", pt: "Poesia pastoril", it: "Poesia pastorale", de: "Schäferdichtung", zh: "牧歌", ja: "牧歌", ko: "목가시", ru: "Пасторальная поэзия", ar: "شعر رعوي"
	},
	"Poesía pastoril y amorosa": {
		en: "Pastoral and love poetry", fr: "Poésie pastorale et amoureuse", pt: "Poesia pastoril e amorosa", it: "Poesia pastorale e amorosa", de: "Schäfer- und Liebesdichtung", zh: "牧歌与爱情诗", ja: "牧歌と恋愛詩", ko: "목가시와 연애시", ru: "Пасторальная и любовная поэзия", ar: "شعر رعوي وغزلي"
	},
	"Poesía pastoril y didáctica": {
		en: "Pastoral and didactic poetry", fr: "Poésie pastorale et didactique", pt: "Poesia pastoril e didática", it: "Poesia pastorale e didattica", de: "Schäfer- und Lehrdichtung", zh: "牧歌与教谕诗", ja: "牧歌と教訓詩", ko: "목가시와 교훈시", ru: "Пасторальная и дидактическая поэзия", ar: "شعر رعوي وتعليمي"
	},
	"Poesía pastoril y encomiástica": {
		en: "Pastoral and encomiastic poetry", fr: "Poésie pastorale et encomiastique", pt: "Poesia pastoril e encomiástica", it: "Poesia pastorale ed encomiastica", de: "Schäferdichtung und enkomiastische Dichtung", zh: "牧歌与颂扬诗", ja: "牧歌と称揚詩", ko: "목가시와 찬양시", ru: "Пасторальная и энкомиастическая поэзия", ar: "شعر رعوي ومديحي"
	},
	"Poesía política": {
		en: "Political poetry", fr: "Poésie politique", pt: "Poesia política", it: "Poesia politica", de: "Politische Dichtung", zh: "政治诗歌", ja: "政治詩", ko: "정치시", ru: "Политическая поэзия", ar: "شعر سياسي"
	},
	"Poesía política y moral": {
		en: "Political and moral poetry", fr: "Poésie politique et morale", pt: "Poesia política e moral", it: "Poesia politica e morale", de: "Politische und moralische Dichtung", zh: "政治诗与道德诗", ja: "政治詩と道徳詩", ko: "정치시와 도덕시", ru: "Политическая и нравоучительная поэзия", ar: "شعر سياسي وأخلاقي"
	},
	"Poesía religiosa": {
		en: "Religious poetry", fr: "Poésie religieuse", pt: "Poesia religiosa", it: "Poesia religiosa", de: "Religiöse Dichtung", zh: "宗教诗歌", ja: "宗教詩", ko: "종교시", ru: "Религиозная поэзия", ar: "شعر ديني"
	},
	"Poesía religiosa dialogada": {
		en: "Religious poetry in dialogue", fr: "Poésie religieuse dialoguée", pt: "Poesia religiosa dialogada", it: "Poesia religiosa dialogata", de: "Religiöse Dichtung in Dialogform", zh: "对话体宗教诗歌", ja: "対話形式の宗教詩", ko: "대화체 종교시", ru: "Религиозная поэзия в форме диалога", ar: "شعر ديني حواري"
	},
	"Poesía satírica": {
		en: "Satirical poetry", fr: "Poésie satirique", pt: "Poesia satírica", it: "Poesia satirica", de: "Satirische Dichtung", zh: "讽刺诗歌", ja: "風刺詩", ko: "풍자시", ru: "Сатирическая поэзия", ar: "شعر ساخر"
	},
	"Poesía satírica y bailes": {
		en: "Satirical poetry and Bailes", fr: "Poésie satirique et bailes", pt: "Poesia satírica e bailes", it: "Poesia satirica e bailes", de: "Satirische Dichtung und Bailes", zh: "讽刺诗与 Baile", ja: "風刺詩とBaile", ko: "풍자시와 Baile", ru: "Сатирическая поэзия и Bailes", ar: "شعر ساخر ومقطوعات Baile"
	},
	"Poesía satírica y burlesca": {
		en: "Satirical and burlesque poetry", fr: "Poésie satirique et burlesque", pt: "Poesia satírica e burlesca", it: "Poesia satirica e burlesca", de: "Satirische und burleske Dichtung", zh: "讽刺诗与诙谐诗", ja: "風刺詩と滑稽詩", ko: "풍자시와 해학시", ru: "Сатирическая и бурлескная поэзия", ar: "شعر ساخر وهزلي"
	},
	"Poesía satírica y epistolar": {
		en: "Satirical and epistolary poetry", fr: "Poésie satirique et épistolaire", pt: "Poesia satírica e epistolar", it: "Poesia satirica ed epistolare", de: "Satirische Dichtung und Briefdichtung", zh: "讽刺诗与书信体诗歌", ja: "風刺詩と書簡詩", ko: "풍자시와 서간시", ru: "Сатирическая и эпистолярная поэзия", ar: "شعر ساخر وشعر الرسائل"
	},
	"Poesía satírica y lírica": {
		en: "Satirical and lyric poetry", fr: "Poésie satirique et lyrique", pt: "Poesia satírica e lírica", it: "Poesia satirica e lirica", de: "Satirische Dichtung und Lyrik", zh: "讽刺诗与抒情诗", ja: "風刺詩と抒情詩", ko: "풍자시와 서정시", ru: "Сатирическая и лирическая поэзия", ar: "شعر ساخر وغنائي"
	},
	"Poesía varia": {
		en: "Miscellaneous poetry", fr: "Poésies diverses", pt: "Poesia vária", it: "Poesia varia", de: "Vermischte Gedichte", zh: "杂诗", ja: "雑詩", ko: "다양한 주제의 시", ru: "Разные стихотворения", ar: "شعر متنوع"
	},
	"Poesía y prosa místicas": {
		en: "Mystical poetry and prose", fr: "Poésie et prose mystiques", pt: "Poesia e prosa místicas", it: "Poesia e prosa mistiche", de: "Mystische Dichtung und Prosa", zh: "神秘主义诗歌与散文", ja: "神秘主義の詩と散文", ko: "신비주의 시와 산문", ru: "Мистическая поэзия и проза", ar: "شعر صوفي ونثر صوفي"
	},
	"Polémica literaria": {
		en: "Literary polemic", fr: "Polémique littéraire", pt: "Polêmica literária", it: "Polemica letteraria", de: "Literarische Polemik", zh: "文学论争", ja: "文学論争", ko: "문학 논쟁", ru: "Литературная полемика", ar: "سجال أدبي"
	},
	"Preceptiva literaria": {
		en: "Rules of literary composition", fr: "Préceptes littéraires", pt: "Preceptiva literária", it: "Precettistica letteraria", de: "Literarische Regelpoetik", zh: "文学创作规范", ja: "文学規範論", ko: "문학 규범론", ru: "Нормативная поэтика", ar: "قواعد التأليف الأدبي"
	},
	"Proemio": {
		en: "Proem", fr: "Proème", pt: "Proêmio", it: "Proemio", de: "Proömium", zh: "引言", ja: "序言", ko: "서문", ru: "Вступление", ar: "تمهيد"
	},
	"Profesión de fe": {
		en: "Profession of faith", fr: "Profession de foi", pt: "Profissão de fé", it: "Professione di fede", de: "Glaubensbekenntnis", zh: "信仰宣言", ja: "信仰告白", ko: "신앙 고백문", ru: "Исповедание веры", ar: "إقرار بالإيمان"
	},
	"Prólogo": {
		en: "Prologue", fr: "Prologue", pt: "Prólogo", it: "Prologo", de: "Vorwort", zh: "序言", ja: "序文", ko: "머리말", ru: "Пролог", ar: "مقدمة"
	},
	"Prólogo biográfico": {
		en: "Biographical prologue", fr: "Prologue biographique", pt: "Prólogo biográfico", it: "Prologo biografico", de: "Biografisches Vorwort", zh: "传记性序言", ja: "伝記的序文", ko: "전기적 머리말", ru: "Биографический пролог", ar: "مقدمة في السيرة"
	},
	"Prólogo biográfico y crítico": {
		en: "Biographical and critical prologue", fr: "Prologue biographique et critique", pt: "Prólogo biográfico e crítico", it: "Prologo biografico e critico", de: "Biografisches und kritisches Vorwort", zh: "传记与评论性序言", ja: "伝記と批評を兼ねた序文", ko: "전기적·비평적 머리말", ru: "Биографический и критический пролог", ar: "مقدمة تجمع بين السيرة والنقد"
	},
	"Prólogo biográfico y erudito": {
		en: "Biographical and scholarly prologue", fr: "Prologue biographique et érudit", pt: "Prólogo biográfico e erudito", it: "Prologo biografico ed erudito", de: "Biografisches und gelehrtes Vorwort", zh: "传记与考据性序言", ja: "伝記と考証を兼ねた序文", ko: "전기적·학술적 머리말", ru: "Биографический пролог с учёными комментариями", ar: "مقدمة تجمع بين السيرة والبحث المتبحّر"
	},
	"Prólogo satírico": {
		en: "Satirical prologue", fr: "Prologue satirique", pt: "Prólogo satírico", it: "Prologo satirico", de: "Satirisches Vorwort", zh: "讽刺性序言", ja: "風刺的序文", ko: "풍자적 머리말", ru: "Сатирический пролог", ar: "مقدمة ساخرة"
	},
	"Prólogo y dedicatorias": {
		en: "Prologue and dedications", fr: "Prologue et dédicaces", pt: "Prólogo e dedicatórias", it: "Prologo e dediche", de: "Vorwort und Widmungen", zh: "序言与献辞", ja: "序文と献辞", ko: "머리말과 헌사", ru: "Пролог и посвящения", ar: "مقدمة وإهداءات"
	},
	"Prólogo y poesía laudatoria": {
		en: "Prologue and laudatory poetry", fr: "Prologue et poésie laudative", pt: "Prólogo e poesia laudatória", it: "Prologo e poesia laudativa", de: "Vorwort und Lobdichtung", zh: "序言与赞美诗歌", ja: "序文と賛美詩", ko: "머리말과 찬미시", ru: "Пролог и хвалебная поэзия", ar: "مقدمة وشعر ثناء"
	},
	"Prosa académica": {
		en: "Academic prose", fr: "Prose académique", pt: "Prosa acadêmica", it: "Prosa accademica", de: "Akademische Prosa", zh: "学术散文", ja: "学術散文", ko: "학술 산문", ru: "Академическая проза", ar: "نثر أكاديمي"
	},
	"Prosa aforística": {
		en: "Aphoristic prose", fr: "Prose aphoristique", pt: "Prosa aforística", it: "Prosa aforistica", de: "Aphoristische Prosa", zh: "格言体散文", ja: "箴言体の散文", ko: "경구체 산문", ru: "Афористическая проза", ar: "نثر الحِكَم والأقوال المأثورة"
	},
	"Prosa alegórica": {
		en: "Allegorical prose", fr: "Prose allégorique", pt: "Prosa alegórica", it: "Prosa allegorica", de: "Allegorische Prosa", zh: "寓意散文", ja: "寓意的散文", ko: "우의적 산문", ru: "Аллегорическая проза", ar: "نثر تمثيلي رمزي"
	},
	"Prosa apologética": {
		en: "Apologetic prose", fr: "Prose apologétique", pt: "Prosa apologética", it: "Prosa apologetica", de: "Apologetische Prosa", zh: "辩护性散文", ja: "弁明の散文", ko: "변론 산문", ru: "Апологетическая проза", ar: "نثر دفاعي"
	},
	"Prosa ascética": {
		en: "Ascetic prose", fr: "Prose ascétique", pt: "Prosa ascética", it: "Prosa ascetica", de: "Aszetische Prosa", zh: "苦修散文", ja: "修徳に関する散文", ko: "금욕주의 산문", ru: "Аскетическая проза", ar: "نثر زهدي"
	},
	"Prosa autobiográfica": {
		en: "Autobiographical prose", fr: "Prose autobiographique", pt: "Prosa autobiográfica", it: "Prosa autobiografica", de: "Autobiografische Prosa", zh: "自传体散文", ja: "自伝的散文", ko: "자전적 산문", ru: "Автобиографическая проза", ar: "نثر السيرة الذاتية"
	},
	"Prosa biográfica": {
		en: "Biographical prose", fr: "Prose biographique", pt: "Prosa biográfica", it: "Prosa biografica", de: "Biografische Prosa", zh: "传记散文", ja: "伝記的散文", ko: "전기적 산문", ru: "Биографическая проза", ar: "نثر السِيَر"
	},
	"Prosa burlesca": {
		en: "Burlesque prose", fr: "Prose burlesque", pt: "Prosa burlesca", it: "Prosa burlesca", de: "Burleske Prosa", zh: "诙谐散文", ja: "滑稽散文", ko: "해학적 산문", ru: "Бурлескная проза", ar: "نثر هزلي"
	},
	"Prosa celestinesca": {
		en: "Prose in the Celestina tradition", fr: "Prose célestinesque", pt: "Prosa celestinesca", it: "Prosa celestinesca", de: "Prosa in der Tradition der Celestina", zh: "《塞莱斯蒂娜》式散文", ja: "『セレスティーナ』の系譜に属する散文", ko: "『라 셀레스티나』 계열 산문", ru: "Проза в традиции «Селестины»", ar: "نثر على غرار «Celestina»"
	},
	"Prosa científica": {
		en: "Scientific prose", fr: "Prose scientifique", pt: "Prosa científica", it: "Prosa scientifica", de: "Wissenschaftliche Prosa", zh: "科学散文", ja: "科学散文", ko: "과학 산문", ru: "Научная проза", ar: "نثر علمي"
	},
	"Prosa costumbrista": {
		en: "Prose depicting local customs and manners", fr: "Prose costumbriste", pt: "Prosa de costumes", it: "Prosa costumbrista", de: "Kostumbristische Prosa", zh: "风俗散文", ja: "風俗描写の散文", ko: "풍속 묘사 산문", ru: "Костумбристская проза", ar: "نثر يصوّر العادات الاجتماعية"
	},
	"Prosa crítica": {
		en: "Critical prose", fr: "Prose critique", pt: "Prosa crítica", it: "Prosa critica", de: "Kritische Prosa", zh: "评论散文", ja: "批評的散文", ko: "비평 산문", ru: "Критическая проза", ar: "نثر نقدي"
	},
	"Prosa de controversia religiosa": {
		en: "Prose on religious controversies", fr: "Prose de controverse religieuse", pt: "Prosa de controvérsia religiosa", it: "Prosa di controversia religiosa", de: "Prosa zu religiösen Kontroversen", zh: "宗教论争散文", ja: "宗教論争の散文", ko: "종교 논쟁 산문", ru: "Религиозно-полемическая проза", ar: "نثر الجدل الديني"
	},
	"Prosa de viajes, memoriales": {
		en: "Travel writing, memorials", fr: "Prose de voyage, mémoires", pt: "Prosa de viagens, memoriais", it: "Prosa di viaggio, memoriali", de: "Reiseprosa, Denkschriften", zh: "游记散文与呈文", ja: "紀行散文と上申書", ko: "여행 산문과 진정서", ru: "Путевая проза, докладные записки", ar: "نثر الرحلات وعرائض"
	},
	"Prosa de viajes, relación": {
		en: "Travel writing, account", fr: "Prose de voyage, relation", pt: "Prosa de viagens, relação", it: "Prosa di viaggio, relazione", de: "Reiseprosa, Bericht", zh: "游记散文与纪事", ja: "紀行散文と報告記", ko: "여행 산문과 기록문", ru: "Путевая проза, отчёт", ar: "نثر الرحلات وتقرير"
	},
	"Prosa descriptiva": {
		en: "Descriptive prose", fr: "Prose descriptive", pt: "Prosa descritiva", it: "Prosa descrittiva", de: "Beschreibende Prosa", zh: "描写性散文", ja: "描写的散文", ko: "묘사적 산문", ru: "Описательная проза", ar: "نثر وصفي"
	},
	"Prosa devocional": {
		en: "Devotional prose", fr: "Prose de dévotion", pt: "Prosa devocional", it: "Prosa devozionale", de: "Andachtsprosa", zh: "敬礼祈祷散文", ja: "信心を深めるための散文", ko: "신심을 위한 산문", ru: "Проза для духовного чтения", ar: "نثر تعبّدي"
	},
	"Prosa devota": {
		en: "Pious prose", fr: "Prose dévote", pt: "Prosa devota", it: "Prosa devota", de: "Erbauungsprosa", zh: "虔修散文", ja: "信仰に根ざした散文", ko: "신앙 산문", ru: "Благочестивая проза", ar: "نثر في التقوى"
	},
	"Prosa didáctica": {
		en: "Didactic prose", fr: "Prose didactique", pt: "Prosa didática", it: "Prosa didattica", de: "Didaktische Prosa", zh: "教谕散文", ja: "教訓的散文", ko: "교훈적 산문", ru: "Дидактическая проза", ar: "نثر تعليمي"
	},
	"Prosa doctrinal": {
		en: "Doctrinal prose", fr: "Prose doctrinale", pt: "Prosa doutrinal", it: "Prosa dottrinale", de: "Lehrprosa", zh: "教义散文", ja: "教義に関する散文", ko: "교리 산문", ru: "Вероучительная проза", ar: "نثر عقائدي"
	},
	"Prosa documental": {
		en: "Documentary prose", fr: "Prose documentaire", pt: "Prosa documental", it: "Prosa documentaria", de: "Dokumentarische Prosa", zh: "文献性散文", ja: "記録散文", ko: "기록 산문", ru: "Документальная проза", ar: "نثر وثائقي"
	},
	"Prosa ejemplar religiosa": {
		en: "Exemplary religious prose", fr: "Prose religieuse exemplaire", pt: "Prosa religiosa exemplar", it: "Prosa religiosa esemplare", de: "Religiöse Exempelprosa", zh: "宗教劝诫故事散文", ja: "宗教的教訓を示す例話の散文", ko: "종교적 모범담 산문", ru: "Религиозная проза с поучительными примерами", ar: "نثر ديني للعظة والاعتبار"
	},
	"Prosa epistolar": {
		en: "Epistolary prose", fr: "Prose épistolaire", pt: "Prosa epistolar", it: "Prosa epistolare", de: "Briefprosa", zh: "书信体散文", ja: "書簡体の散文", ko: "서간체 산문", ru: "Эпистолярная проза", ar: "نثر الرسائل"
	},
	"Prosa espiritual": {
		en: "Spiritual prose", fr: "Prose spirituelle", pt: "Prosa espiritual", it: "Prosa spirituale", de: "Geistliche Prosa", zh: "灵修散文", ja: "霊性に関する散文", ko: "영성 산문", ru: "Духовная проза", ar: "نثر روحي"
	},
	"Prosa etnográfica": {
		en: "Ethnographic prose", fr: "Prose ethnographique", pt: "Prosa etnográfica", it: "Prosa etnografica", de: "Ethnografische Prosa", zh: "民族志散文", ja: "民族誌的散文", ko: "민족지적 산문", ru: "Этнографическая проза", ar: "نثر إثنوغرافي"
	},
	"Prosa filosófica": {
		en: "Philosophical prose", fr: "Prose philosophique", pt: "Prosa filosófica", it: "Prosa filosofica", de: "Philosophische Prosa", zh: "哲学散文", ja: "哲学的散文", ko: "철학 산문", ru: "Философская проза", ar: "نثر فلسفي"
	},
	"Prosa hagiográfica": {
		en: "Hagiographic prose", fr: "Prose hagiographique", pt: "Prosa hagiográfica", it: "Prosa agiografica", de: "Hagiografische Prosa", zh: "圣徒传记散文", ja: "聖人伝の散文", ko: "성인전 산문", ru: "Агиографическая проза", ar: "نثر سِيَر القديسين"
	},
	"Prosa histórica": {
		en: "Historical prose", fr: "Prose historique", pt: "Prosa histórica", it: "Prosa storica", de: "Historische Prosa", zh: "历史散文", ja: "歴史散文", ko: "역사 산문", ru: "Историческая проза", ar: "نثر تاريخي"
	},
	"Prosa histórica y política": {
		en: "Historical and political prose", fr: "Prose historique et politique", pt: "Prosa histórica e política", it: "Prosa storica e politica", de: "Historische und politische Prosa", zh: "历史与政治散文", ja: "歴史と政治に関する散文", ko: "역사·정치 산문", ru: "Историческая и политическая проза", ar: "نثر تاريخي وسياسي"
	},
	"Prosa humanística": {
		en: "Humanist prose", fr: "Prose humaniste", pt: "Prosa humanística", it: "Prosa umanistica", de: "Humanistische Prosa", zh: "人文主义散文", ja: "人文主義の散文", ko: "인문주의 산문", ru: "Гуманистическая проза", ar: "نثر إنساني النزعة"
	},
	"Prosa jurídica": {
		en: "Legal prose", fr: "Prose juridique", pt: "Prosa jurídica", it: "Prosa giuridica", de: "Juristische Prosa", zh: "法律散文", ja: "法律に関する散文", ko: "법률 산문", ru: "Юридическая проза", ar: "نثر قانوني"
	},
	"Prosa laudatoria": {
		en: "Laudatory prose", fr: "Prose laudative", pt: "Prosa laudatória", it: "Prosa laudativa", de: "Lobprosa", zh: "赞美性散文", ja: "賛美の散文", ko: "찬미 산문", ru: "Хвалебная проза", ar: "نثر في الثناء"
	},
	"Prosa literaria": {
		en: "Literary prose", fr: "Prose littéraire", pt: "Prosa literária", it: "Prosa letteraria", de: "Literarische Prosa", zh: "文学散文", ja: "文学的散文", ko: "문학 산문", ru: "Художественная проза", ar: "نثر أدبي"
	},
	"Prosa mística": {
		en: "Mystical prose", fr: "Prose mystique", pt: "Prosa mística", it: "Prosa mistica", de: "Mystische Prosa", zh: "神秘主义散文", ja: "神秘主義の散文", ko: "신비주의 산문", ru: "Мистическая проза", ar: "نثر صوفي"
	},
	"Prosa mística y aforística": {
		en: "Mystical and aphoristic prose", fr: "Prose mystique et aphoristique", pt: "Prosa mística e aforística", it: "Prosa mistica e aforistica", de: "Mystische und aphoristische Prosa", zh: "神秘主义散文与格言体散文", ja: "神秘主義の散文と箴言体の散文", ko: "신비주의 산문과 경구체 산문", ru: "Мистическая и афористическая проза", ar: "نثر صوفي ونثر الحِكَم"
	},
	"Prosa mística y poesía": {
		en: "Mystical prose and poetry", fr: "Prose mystique et poésie", pt: "Prosa mística e poesia", it: "Prosa mistica e poesia", de: "Mystische Prosa und Dichtung", zh: "神秘主义散文与诗歌", ja: "神秘主義の散文と詩", ko: "신비주의 산문과 시", ru: "Мистическая проза и поэзия", ar: "نثر صوفي وشعر"
	},
	"Prosa moral": {
		en: "Moral prose", fr: "Prose morale", pt: "Prosa moral", it: "Prosa morale", de: "Moralische Prosa", zh: "道德散文", ja: "道徳的散文", ko: "도덕 산문", ru: "Нравоучительная проза", ar: "نثر أخلاقي"
	},
	"Prosa moral y epistolar": {
		en: "Moral and epistolary prose", fr: "Prose morale et épistolaire", pt: "Prosa moral e epistolar", it: "Prosa morale ed epistolare", de: "Moralische Prosa und Briefprosa", zh: "道德散文与书信体散文", ja: "道徳的散文と書簡体の散文", ko: "도덕 산문과 서간체 산문", ru: "Нравоучительная и эпистолярная проза", ar: "نثر أخلاقي ونثر الرسائل"
	},
	"Prosa narrativa": {
		en: "Narrative prose", fr: "Prose narrative", pt: "Prosa narrativa", it: "Prosa narrativa", de: "Erzählprosa", zh: "叙事散文", ja: "物語散文", ko: "서사 산문", ru: "Повествовательная проза", ar: "نثر سردي"
	},
	"Prosa narrativa religiosa": {
		en: "Religious narrative prose", fr: "Prose narrative religieuse", pt: "Prosa narrativa religiosa", it: "Prosa narrativa religiosa", de: "Religiöse Erzählprosa", zh: "宗教叙事散文", ja: "宗教的な物語散文", ko: "종교 서사 산문", ru: "Религиозная повествовательная проза", ar: "نثر سردي ديني"
	},
	"Prosa normativa religiosa": {
		en: "Prescriptive religious prose", fr: "Prose normative religieuse", pt: "Prosa normativa religiosa", it: "Prosa normativa religiosa", de: "Religiöse Normtexte in Prosa", zh: "宗教规章散文", ja: "宗教的規範を説く散文", ko: "종교 규범 산문", ru: "Религиозная нормативная проза", ar: "نثر في القواعد الدينية"
	},
	"Prosa polémica": {
		en: "Polemical prose", fr: "Prose polémique", pt: "Prosa polêmica", it: "Prosa polemica", de: "Polemische Prosa", zh: "论战性散文", ja: "論争的散文", ko: "논쟁 산문", ru: "Полемическая проза", ar: "نثر سجالي"
	},
	"Prosa polémica y religiosa": {
		en: "Polemical and religious prose", fr: "Prose polémique et religieuse", pt: "Prosa polêmica e religiosa", it: "Prosa polemica e religiosa", de: "Polemische und religiöse Prosa", zh: "论战性散文与宗教散文", ja: "論争的散文と宗教散文", ko: "논쟁 산문과 종교 산문", ru: "Полемическая и религиозная проза", ar: "نثر سجالي وديني"
	},
	"Prosa política": {
		en: "Political prose", fr: "Prose politique", pt: "Prosa política", it: "Prosa politica", de: "Politische Prosa", zh: "政治散文", ja: "政治散文", ko: "정치 산문", ru: "Политическая проза", ar: "نثر سياسي"
	},
	"Prosa política y relación de fiestas": {
		en: "Political prose and festival account", fr: "Prose politique et relation de fêtes", pt: "Prosa política e relação de festas", it: "Prosa politica e relazione di feste", de: "Politische Prosa und Festbericht", zh: "政治散文与庆典纪事", ja: "政治散文と祝祭記", ko: "정치 산문과 축제 기록", ru: "Политическая проза и описание празднеств", ar: "نثر سياسي ووصف للاحتفالات"
	},
	"Prosa política y religiosa": {
		en: "Political and religious prose", fr: "Prose politique et religieuse", pt: "Prosa política e religiosa", it: "Prosa politica e religiosa", de: "Politische und religiöse Prosa", zh: "政治与宗教散文", ja: "政治散文と宗教散文", ko: "정치 산문과 종교 산문", ru: "Политическая и религиозная проза", ar: "نثر سياسي وديني"
	},
	"Prosa preliminar": {
		en: "Prefatory prose", fr: "Prose liminaire", pt: "Prosa preliminar", it: "Prosa preliminare", de: "Einleitende Prosatexte", zh: "卷首散文", ja: "巻頭の散文", ko: "서두 산문", ru: "Вступительная проза", ar: "نثر تمهيدي"
	},
	"Prosa religiosa, relaciones": {
		en: "Religious prose, accounts", fr: "Prose religieuse, relations", pt: "Prosa religiosa, relações", it: "Prosa religiosa, relazioni", de: "Religiöse Prosa, Berichte", zh: "宗教散文与纪事", ja: "宗教散文と報告記", ko: "종교 산문과 기록문", ru: "Религиозная проза, сообщения", ar: "نثر ديني وتقارير"
	},
	"Prosa satírica": {
		en: "Satirical prose", fr: "Prose satirique", pt: "Prosa satírica", it: "Prosa satirica", de: "Satirische Prosa", zh: "讽刺散文", ja: "風刺散文", ko: "풍자 산문", ru: "Сатирическая проза", ar: "نثر ساخر"
	},
	"Prosa testamentaria": {
		en: "Testamentary prose", fr: "Prose testamentaire", pt: "Prosa testamentária", it: "Prosa testamentaria", de: "Testamentarische Prosa", zh: "遗嘱体散文", ja: "遺言に関する散文", ko: "유언장 형식의 산문", ru: "Завещательная проза", ar: "نثر الوصايا"
	},
	"Prosa testimonial": {
		en: "Testimonial prose", fr: "Prose de témoignage", pt: "Prosa testemunhal", it: "Prosa testimoniale", de: "Zeugnisprosa", zh: "见证性散文", ja: "証言を記した散文", ko: "증언 산문", ru: "Проза свидетельств", ar: "نثر الشهادات"
	},
	"Prosa y poesía burlescas": {
		en: "Burlesque prose and poetry", fr: "Prose et poésie burlesques", pt: "Prosa e poesia burlescas", it: "Prosa e poesia burlesche", de: "Burleske Prosa und Dichtung", zh: "诙谐散文与诗歌", ja: "滑稽散文と滑稽詩", ko: "해학적 산문과 시", ru: "Бурлескная проза и поэзия", ar: "نثر هزلي وشعر هزلي"
	},
	"Prosa y poesía cortesanas": {
		en: "Courtly prose and poetry", fr: "Prose et poésie de cour", pt: "Prosa e poesia cortesãs", it: "Prosa e poesia di corte", de: "Höfische Prosa und Dichtung", zh: "宫廷散文与诗歌", ja: "宮廷散文と宮廷詩", ko: "궁정 산문과 시", ru: "Придворная проза и поэзия", ar: "نثر البلاط وشعره"
	},
	"Prosa y poesía religiosas": {
		en: "Religious prose and poetry", fr: "Prose et poésie religieuses", pt: "Prosa e poesia religiosas", it: "Prosa e poesia religiose", de: "Religiöse Prosa und Dichtung", zh: "宗教散文与诗歌", ja: "宗教散文と宗教詩", ko: "종교 산문과 시", ru: "Религиозная проза и поэзия", ar: "نثر ديني وشعر ديني"
	},
	"Prosa y verso": {
		en: "Prose and verse", fr: "Prose et vers", pt: "Prosa e verso", it: "Prosa e versi", de: "Prosa und Verse", zh: "散文与韵文", ja: "散文と韻文", ko: "산문과 운문", ru: "Проза и стихи", ar: "نثر ونظم"
	},
	"Prosa y verso religiosos": {
		en: "Religious prose and verse", fr: "Prose et vers religieux", pt: "Prosa e verso religiosos", it: "Prosa e versi religiosi", de: "Religiöse Prosa und Verse", zh: "宗教散文与韵文", ja: "宗教的な散文と韻文", ko: "종교 산문과 운문", ru: "Религиозная проза и стихи", ar: "نثر ديني ونظم ديني"
	},
	"Regla conventual": {
		en: "Monastic rule", fr: "Règle conventuelle", pt: "Regra conventual", it: "Regola conventuale", de: "Klosterregel", zh: "修院会规", ja: "修道院規則", ko: "수도원 규칙", ru: "Монастырский устав", ar: "نظام الحياة في الدير"
	},
	"Relación": {
		en: "Account", fr: "Relation", pt: "Relação", it: "Relazione", de: "Bericht", zh: "纪事", ja: "報告記", ko: "기록문", ru: "Сообщение", ar: "تقرير"
	},
	"Relación de cautiverio": {
		en: "Captivity narrative", fr: "Relation de captivité", pt: "Relação de cativeiro", it: "Relazione di prigionia", de: "Bericht über eine Gefangenschaft", zh: "被俘经历纪事", ja: "捕囚記", ko: "포로 생활기", ru: "Рассказ о пребывании в плену", ar: "رواية تجربة الأسر"
	},
	"Relación de exequias": {
		en: "Account of funeral rites", fr: "Relation d’obsèques", pt: "Relação de exéquias", it: "Relazione delle esequie", de: "Bericht über Trauerfeierlichkeiten", zh: "葬礼纪事", ja: "葬儀の記録", ko: "장례 의식 기록", ru: "Описание погребальных церемоний", ar: "وصف مراسم التشييع"
	},
	"Relación de fiestas": {
		en: "Festival account", fr: "Relation de fêtes", pt: "Relação de festas", it: "Relazione di feste", de: "Festbericht", zh: "庆典纪事", ja: "祝祭記", ko: "축제 기록", ru: "Описание празднеств", ar: "وصف الاحتفالات"
	},
	"Relación de fiestas en verso": {
		en: "Festival account in verse", fr: "Relation de fêtes en vers", pt: "Relação de festas em verso", it: "Relazione di feste in versi", de: "Festbericht in Versen", zh: "韵文体庆典纪事", ja: "韻文による祝祭記", ko: "운문 축제 기록", ru: "Описание празднеств в стихах", ar: "وصف شعري للاحتفالات"
	},
	"Relación de gobierno": {
		en: "Report on governance", fr: "Rapport de gouvernement", pt: "Relação de governo", it: "Relazione di governo", de: "Regierungsbericht", zh: "施政报告", ja: "統治報告書", ko: "통치 보고서", ru: "Отчёт об управлении", ar: "تقرير عن شؤون الحكم"
	},
	"Relación de martirio": {
		en: "Account of martyrdom", fr: "Relation de martyre", pt: "Relação de martírio", it: "Relazione di martirio", de: "Bericht über ein Martyrium", zh: "殉道纪事", ja: "殉教記", ko: "순교 기록", ru: "Рассказ о мученичестве", ar: "رواية استشهاد"
	},
	"Relación de méritos y servicios": {
		en: "Record of merits and services", fr: "État des mérites et des services", pt: "Relação de méritos e serviços", it: "Relazione dei meriti e dei servizi prestati", de: "Bericht über Verdienste und geleistete Dienste", zh: "功绩与履历陈述书", ja: "功績・奉仕記録", ko: "공적 및 봉직 기록", ru: "Перечень заслуг и служб", ar: "بيان بالمآثر والخدمات"
	},
	"Relación de misiones": {
		en: "Mission report", fr: "Relation de missions", pt: "Relação de missões", it: "Relazione sulle missioni", de: "Missionsbericht", zh: "传教纪事", ja: "布教報告書", ko: "선교 보고서", ru: "Отчёт о миссиях", ar: "تقرير عن البعثات التبشيرية"
	},
	"Relación de naufragio": {
		en: "Shipwreck narrative", fr: "Relation de naufrage", pt: "Relação de naufrágio", it: "Relazione di un naufragio", de: "Bericht über einen Schiffbruch", zh: "海难纪事", ja: "難船記", ko: "난파 기록", ru: "Рассказ о кораблекрушении", ar: "رواية غرق سفينة"
	},
	"Relación de sucesos": {
		en: "News account", fr: "Relation d’événements", pt: "Relação de acontecimentos", it: "Relazione di avvenimenti", de: "Ereignisbericht", zh: "时事纪闻", ja: "出来事の報道記録", ko: "사건 기록", ru: "Сообщение о событиях", ar: "أخبار الوقائع"
	},
	"Relación de sucesos en verso": {
		en: "News account in verse", fr: "Relation d’événements en vers", pt: "Relação de acontecimentos em verso", it: "Relazione di avvenimenti in versi", de: "Ereignisbericht in Versen", zh: "韵文体时事纪闻", ja: "韻文による出来事の報道記録", ko: "운문 사건 기록", ru: "Сообщение о событиях в стихах", ar: "أخبار الوقائع نظمًا"
	},
	"Relación de viaje": {
		en: "Account of a journey", fr: "Relation de voyage", pt: "Relação de viagem", it: "Relazione di viaggio", de: "Reisebericht", zh: "旅行纪事", ja: "旅行記", ko: "여행 기록", ru: "Описание путешествия", ar: "تقرير عن رحلة"
	},
	"Relación de viajes": {
		en: "Account of travels", fr: "Relation de voyages", pt: "Relação de viagens", it: "Relazione di viaggi", de: "Bericht über mehrere Reisen", zh: "旅行纪事集", ja: "紀行記録", ko: "여러 여행의 기록", ru: "Описание путешествий", ar: "تقرير عن رحلات"
	},
	"Relación epistolar": {
		en: "Epistolary account", fr: "Relation épistolaire", pt: "Relação epistolar", it: "Relazione epistolare", de: "Bericht in Briefform", zh: "书信体纪事", ja: "書簡形式の報告記", ko: "서간체 기록문", ru: "Сообщение в форме письма", ar: "تقرير في صيغة رسالة"
	},
	"Relación geográfica": {
		en: "Geographical account", fr: "Relation géographique", pt: "Relação geográfica", it: "Relazione geografica", de: "Geografischer Bericht", zh: "地理志", ja: "地理報告書", ko: "지리 보고서", ru: "Географическое описание", ar: "تقرير جغرافي"
	},
	"Relación histórica": {
		en: "Historical account", fr: "Relation historique", pt: "Relação histórica", it: "Relazione storica", de: "Historischer Bericht", zh: "历史纪事", ja: "歴史記録", ko: "역사 기록", ru: "Историческое описание", ar: "تقرير تاريخي"
	},
	"Relación histórica y geográfica": {
		en: "Historical and geographical account", fr: "Relation historique et géographique", pt: "Relação histórica e geográfica", it: "Relazione storica e geografica", de: "Historischer und geografischer Bericht", zh: "历史地理纪事", ja: "歴史・地理報告書", ko: "역사·지리 기록", ru: "Историко-географическое описание", ar: "تقرير تاريخي وجغرافي"
	},
	"Relación política y epistolario": {
		en: "Political report and correspondence", fr: "Relation politique et correspondance", pt: "Relação política e epistolário", it: "Relazione politica ed epistolario", de: "Politischer Bericht und Briefsammlung", zh: "政治纪事与书信集", ja: "政治報告書と書簡集", ko: "정치 보고서와 서간집", ru: "Политический отчёт и переписка", ar: "تقرير سياسي ومجموعة رسائل"
	},
	"Relato autobiográfico": {
		en: "Autobiographical narrative", fr: "Récit autobiographique", pt: "Relato autobiográfico", it: "Racconto autobiografico", de: "Autobiografische Erzählung", zh: "自传体故事", ja: "自伝的物語", ko: "자전적 이야기", ru: "Автобиографический рассказ", ar: "سرد للسيرة الذاتية"
	},
	"Relato caballeresco": {
		en: "Chivalric tale", fr: "Récit chevaleresque", pt: "Relato cavaleiresco", it: "Racconto cavalleresco", de: "Rittererzählung", zh: "骑士故事", ja: "騎士道物語", ko: "기사도 이야기", ru: "Рыцарское повествование", ar: "حكاية فروسية"
	},
	"Relato de viajes": {
		en: "Travel narrative", fr: "Récit de voyages", pt: "Relato de viagens", it: "Racconto di viaggi", de: "Reiseerzählung", zh: "旅行故事", ja: "旅の物語", ko: "여행담", ru: "Рассказ о путешествиях", ar: "سرد الرحلات"
	},
	"Relato fantástico": {
		en: "Fantastic tale", fr: "Récit fantastique", pt: "Relato fantástico", it: "Racconto fantastico", de: "Fantastische Erzählung", zh: "幻想故事", ja: "幻想物語", ko: "환상 이야기", ru: "Фантастический рассказ", ar: "حكاية عجائبية"
	},
	"Representación": {
		en: "Dramatic performance", fr: "Représentation", pt: "Representação", it: "Rappresentazione", de: "Schauspiel", zh: "戏剧表演", ja: "演劇の上演", ko: "극작품", ru: "Представление", ar: "تمثيلية"
	},
	"Representación religiosa": {
		en: "Religious dramatic performance", fr: "Représentation religieuse", pt: "Representação religiosa", it: "Rappresentazione religiosa", de: "Religiöses Schauspiel", zh: "宗教戏剧表演", ja: "宗教劇の上演", ko: "종교극", ru: "Религиозное представление", ar: "تمثيلية دينية"
	},
	"Romance": {
		en: "Romance", fr: "Romance", pt: "Romance", it: "Romance", de: "Romance", zh: "Romance", ja: "Romance", ko: "Romance", ru: "Romance", ar: "Romance"
	},
	"Romance amoroso": {
		en: "Love Romance", fr: "Romance amoureux", pt: "Romance amoroso", it: "Romance amoroso", de: "Romance (Liebesdichtung)", zh: "Romance（爱情题材）", ja: "恋愛のRomance", ko: "연애 Romance", ru: "Romance (любовный)", ar: "Romance غزلي"
	},
	"Romance autobiográfico": {
		en: "Autobiographical Romance", fr: "Romance autobiographique", pt: "Romance autobiográfico", it: "Romance autobiografico", de: "Romance (autobiografisch)", zh: "Romance（自传体）", ja: "自伝的Romance", ko: "자전적 Romance", ru: "Romance (автобиографический)", ar: "Romance في السيرة الذاتية"
	},
	"Romance burlesco": {
		en: "Burlesque Romance", fr: "Romance burlesque", pt: "Romance burlesco", it: "Romance burlesco", de: "Romance (burlesk)", zh: "Romance（诙谐）", ja: "滑稽なRomance", ko: "해학적 Romance", ru: "Romance (бурлескный)", ar: "Romance هزلي"
	},
	"Romance descriptivo": {
		en: "Descriptive Romance", fr: "Romance descriptif", pt: "Romance descritivo", it: "Romance descrittivo", de: "Romance (beschreibend)", zh: "Romance（描写性）", ja: "描写的Romance", ko: "묘사적 Romance", ru: "Romance (описательный)", ar: "Romance وصفي"
	},
	"Romance funeral": {
		en: "Funeral Romance", fr: "Romance funèbre", pt: "Romance fúnebre", it: "Romance funebre", de: "Romance (Trauerdichtung)", zh: "Romance（丧礼）", ja: "葬送のRomance", ko: "추도 Romance", ru: "Romance (траурный)", ar: "Romance تأبيني"
	},
	"Romance narrativo": {
		en: "Narrative Romance", fr: "Romance narratif", pt: "Romance narrativo", it: "Romance narrativo", de: "Romance (erzählend)", zh: "Romance（叙事）", ja: "物語形式のRomance", ko: "서사적 Romance", ru: "Romance (повествовательный)", ar: "Romance سردي"
	},
	"Romance religioso": {
		en: "Religious Romance", fr: "Romance religieux", pt: "Romance religioso", it: "Romance religioso", de: "Romance (religiös)", zh: "Romance（宗教题材）", ja: "宗教的Romance", ko: "종교 Romance", ru: "Romance (религиозный)", ar: "Romance ديني"
	},
	"Romance satírico": {
		en: "Satirical Romance", fr: "Romance satirique", pt: "Romance satírico", it: "Romance satirico", de: "Romance (satirisch)", zh: "Romance（讽刺）", ja: "風刺的Romance", ko: "풍자적 Romance", ru: "Romance (сатирический)", ar: "Romance ساخر"
	},
	"Romancero": {
		en: "Romancero", fr: "Romancero", pt: "Romancero", it: "Romancero", de: "Romancero", zh: "Romancero", ja: "Romancero", ko: "Romancero", ru: "Romancero", ar: "Romancero"
	},
	"Romancero épico": {
		en: "Epic Romancero", fr: "Romancero épique", pt: "Romancero épico", it: "Romancero epico", de: "Epischer Romancero", zh: "Romancero（史诗题材）", ja: "叙事的Romancero", ko: "서사적 Romancero", ru: "Romancero (эпический)", ar: "Romancero ملحمي"
	},
	"Romances": {
		en: "Romances", fr: "Romances", pt: "Romances", it: "Romances", de: "Romances", zh: "Romances", ja: "Romances", ko: "Romances", ru: "Romances", ar: "Romances"
	},
	"Sainete": {
		en: "Sainete", fr: "Sainete", pt: "Sainete", it: "Sainete", de: "Sainete", zh: "Sainete", ja: "Sainete", ko: "Sainete", ru: "Sainete", ar: "Sainete"
	},
	"Sarao": {
		en: "Sarao", fr: "Sarao", pt: "Sarao", it: "Sarao", de: "Sarao", zh: "Sarao", ja: "Sarao", ko: "Sarao", ru: "Sarao", ar: "Sarao"
	},
	"Sátira alegórica en prosa": {
		en: "Allegorical satire in prose", fr: "Satire allégorique en prose", pt: "Sátira alegórica em prosa", it: "Satira allegorica in prosa", de: "Allegorische Prosasatire", zh: "散文体寓意讽刺作品", ja: "散文による寓意的風刺", ko: "산문 우의 풍자문", ru: "Аллегорическая сатира в прозе", ar: "سخرية رمزية نثرية"
	},
	"Sátira en prosa": {
		en: "Prose satire", fr: "Satire en prose", pt: "Sátira em prosa", it: "Satira in prosa", de: "Prosasatire", zh: "散文体讽刺作品", ja: "風刺散文", ko: "산문 풍자문", ru: "Сатира в прозе", ar: "سخرية نثرية"
	},
	"Sátira en verso": {
		en: "Verse satire", fr: "Satire en vers", pt: "Sátira em verso", it: "Satira in versi", de: "Verssatire", zh: "韵文体讽刺作品", ja: "韻文による風刺", ko: "운문 풍자시", ru: "Сатира в стихах", ar: "سخرية شعرية"
	},
	"Sátira epistolar": {
		en: "Epistolary satire", fr: "Satire épistolaire", pt: "Sátira epistolar", it: "Satira epistolare", de: "Satire in Briefform", zh: "书信体讽刺作品", ja: "書簡形式の風刺", ko: "서간체 풍자문", ru: "Эпистолярная сатира", ar: "سخرية في صيغة رسالة"
	},
	"Sátira literaria": {
		en: "Literary satire", fr: "Satire littéraire", pt: "Sátira literária", it: "Satira letteraria", de: "Literarische Satire", zh: "文学讽刺作品", ja: "文学風刺", ko: "문학 풍자", ru: "Литературная сатира", ar: "سخرية أدبية"
	},
	"Sátira política": {
		en: "Political satire", fr: "Satire politique", pt: "Sátira política", it: "Satira politica", de: "Politische Satire", zh: "政治讽刺作品", ja: "政治風刺", ko: "정치 풍자", ru: "Политическая сатира", ar: "سخرية سياسية"
	},
	"Seguidillas burlescas": {
		en: "Burlesque Seguidillas", fr: "Seguidillas burlesques", pt: "Seguidilhas burlescas", it: "Seguidillas burlesche", de: "Burleske Seguidillas", zh: "Seguidillas（诙谐）", ja: "滑稽なSeguidillas", ko: "해학적 Seguidillas", ru: "Seguidillas (бурлескные)", ar: "Seguidillas هزلية"
	},
	"Sermón": {
		en: "Sermon", fr: "Sermon", pt: "Sermão", it: "Sermone", de: "Predigt", zh: "布道辞", ja: "説教", ko: "설교문", ru: "Проповедь", ar: "عظة"
	},
	"Sermón burlesco": {
		en: "Burlesque sermon", fr: "Sermon burlesque", pt: "Sermão burlesco", it: "Sermone burlesco", de: "Burleske Predigt", zh: "诙谐布道辞", ja: "滑稽な説教", ko: "해학적 설교문", ru: "Бурлескная проповедь", ar: "عظة هزلية"
	},
	"Sermón burlesco en verso": {
		en: "Burlesque sermon in verse", fr: "Sermon burlesque en vers", pt: "Sermão burlesco em verso", it: "Sermone burlesco in versi", de: "Burleske Predigt in Versen", zh: "韵文体诙谐布道辞", ja: "韻文による滑稽な説教", ko: "운문으로 쓴 해학적 설교문", ru: "Бурлескная проповедь в стихах", ar: "عظة هزلية شعرية"
	},
	"Sermonario": {
		en: "Sermon collection", fr: "Recueil de sermons", pt: "Sermonário", it: "Sermonario", de: "Predigtsammlung", zh: "布道辞集", ja: "説教集", ko: "설교집", ru: "Сборник проповедей", ar: "مجموعة عظات"
	},
	"Sermones": {
		en: "Sermons", fr: "Sermons", pt: "Sermões", it: "Sermoni", de: "Predigten", zh: "布道辞多篇", ja: "複数の説教", ko: "설교문 모음", ru: "Проповеди", ar: "عظات"
	},
	"Silva": {
		en: "Silva", fr: "Silva", pt: "Silva", it: "Silva", de: "Silva", zh: "Silva", ja: "Silva", ko: "Silva", ru: "Silva", ar: "Silva"
	},
	"Silvas y poesía satírica": {
		en: "Silvas and satirical poetry", fr: "Silvas et poésie satirique", pt: "Silvas e poesia satírica", it: "Silvas e poesia satirica", de: "Silvas und satirische Dichtung", zh: "Silvas 与讽刺诗", ja: "Silvaと風刺詩", ko: "Silvas와 풍자시", ru: "Silvas и сатирическая поэзия", ar: "Silvas وشعر ساخر"
	},
	"Soneto": {
		en: "Sonnet", fr: "Sonnet", pt: "Soneto", it: "Sonetto", de: "Sonett", zh: "十四行诗", ja: "ソネット", ko: "소네트", ru: "Сонет", ar: "سونيتة"
	},
	"Soneto amoroso": {
		en: "Love sonnet", fr: "Sonnet amoureux", pt: "Soneto amoroso", it: "Sonetto amoroso", de: "Liebessonett", zh: "爱情十四行诗", ja: "恋愛のソネット", ko: "연애 소네트", ru: "Любовный сонет", ar: "سونيتة غزلية"
	},
	"Soneto encomiástico": {
		en: "Encomiastic sonnet", fr: "Sonnet encomiastique", pt: "Soneto encomiástico", it: "Sonetto encomiastico", de: "Enkomiastisches Sonett", zh: "颂扬十四行诗", ja: "称揚のソネット", ko: "찬양 소네트", ru: "Энкомиастический сонет", ar: "سونيتة في المديح"
	},
	"Soneto funeral": {
		en: "Funeral sonnet", fr: "Sonnet funèbre", pt: "Soneto fúnebre", it: "Sonetto funebre", de: "Trauersonett", zh: "丧礼十四行诗", ja: "葬送のソネット", ko: "추도 소네트", ru: "Траурный сонет", ar: "سونيتة تأبينية"
	},
	"Soneto funerario": {
		en: "Funerary sonnet", fr: "Sonnet funéraire", pt: "Soneto funerário", it: "Sonetto funerario", de: "Grabsonett", zh: "追悼十四行诗", ja: "追悼のソネット", ko: "장례 소네트", ru: "Надгробный сонет", ar: "سونيتة جنائزية"
	},
	"Soneto laudatorio": {
		en: "Laudatory sonnet", fr: "Sonnet laudatif", pt: "Soneto laudatório", it: "Sonetto laudativo", de: "Lobsonett", zh: "赞美十四行诗", ja: "賛美のソネット", ko: "찬미 소네트", ru: "Хвалебный сонет", ar: "سونيتة في الثناء"
	},
	"Soneto panegírico": {
		en: "Panegyric sonnet", fr: "Sonnet panégyrique", pt: "Soneto panegírico", it: "Sonetto panegirico", de: "Panegyrisches Sonett", zh: "颂赞十四行诗", ja: "頌歌風のソネット", ko: "송덕 소네트", ru: "Панегирический сонет", ar: "سونيتة في التمجيد"
	},
	"Soneto religioso": {
		en: "Religious sonnet", fr: "Sonnet religieux", pt: "Soneto religioso", it: "Sonetto religioso", de: "Religiöses Sonett", zh: "宗教十四行诗", ja: "宗教的ソネット", ko: "종교 소네트", ru: "Религиозный сонет", ar: "سونيتة دينية"
	},
	"Teatro breve": {
		en: "Short plays", fr: "Théâtre bref", pt: "Teatro breve", it: "Teatro breve", de: "Dramatische Kurzformen", zh: "短剧", ja: "短編劇", ko: "단편극", ru: "Театр малых форм", ar: "مسرح قصير"
	},
	"Teatro breve y poesía panegírica": {
		en: "Short plays and panegyric poetry", fr: "Théâtre bref et poésie panégyrique", pt: "Teatro breve e poesia panegírica", it: "Teatro breve e poesia panegirica", de: "Dramatische Kurzformen und panegyrische Dichtung", zh: "短剧与颂赞诗", ja: "短編劇と頌詩", ko: "단편극과 송덕시", ru: "Театр малых форм и панегирическая поэзия", ar: "مسرح قصير وشعر تمجيدي"
	},
	"Teatro breve, baile cantado": {
		en: "Short plays, sung Baile", fr: "Théâtre bref, baile chanté", pt: "Teatro breve, baile cantado", it: "Teatro breve, baile cantato", de: "Dramatische Kurzformen, gesungener Baile", zh: "短剧，Baile（演唱式）", ja: "短編劇（歌を伴うBaile）", ko: "단편극, 노래를 곁들인 Baile", ru: "Театр малых форм, Baile (с пением)", ar: "مسرح قصير، Baile غنائي"
	},
	"Teatro breve, baile entremesado": {
		en: "Short plays, Baile with comic interludes", fr: "Théâtre bref, baile en forme d’entremés", pt: "Teatro breve, baile entremesado", it: "Teatro breve, baile in forma di entremés", de: "Dramatische Kurzformen, Baile mit Elementen des Entremés", zh: "短剧，Baile（融入 Entremés）", ja: "短編劇（Entremés風のBaile）", ko: "단편극, Entremés 형식의 Baile", ru: "Театр малых форм, Baile (с элементами Entremés)", ar: "مسرح قصير، Baile على غرار Entremés"
	},
	"Teatro breve, entremés": {
		en: "Short plays, Entremés", fr: "Théâtre bref, entremés", pt: "Teatro breve, entremés", it: "Teatro breve, entremés", de: "Dramatische Kurzformen, Entremés", zh: "短剧，Entremés", ja: "短編劇（Entremés）", ko: "단편극, Entremés", ru: "Театр малых форм, Entremés", ar: "مسرح قصير، Entremés"
	},
	"Teatro breve, loa": {
		en: "Short plays, Loa", fr: "Théâtre bref, loa", pt: "Teatro breve, loa", it: "Teatro breve, loa", de: "Dramatische Kurzformen, Loa", zh: "短剧，Loa", ja: "短編劇（Loa）", ko: "단편극, Loa", ru: "Театр малых форм, Loa", ar: "مسرح قصير، Loa"
	},
	"Teatro cómico": {
		en: "Comic theatre", fr: "Théâtre comique", pt: "Teatro cômico", it: "Teatro comico", de: "Komisches Theater", zh: "喜剧", ja: "喜劇", ko: "희극", ru: "Комический театр", ar: "مسرح هزلي"
	},
	"Teatro religioso": {
		en: "Religious theatre", fr: "Théâtre religieux", pt: "Teatro religioso", it: "Teatro religioso", de: "Religiöses Theater", zh: "宗教戏剧", ja: "宗教劇", ko: "종교극", ru: "Религиозный театр", ar: "مسرح ديني"
	},
	"Teatro, comedia bíblica": {
		en: "Theatre, biblical Comedia", fr: "Théâtre, comedia biblique", pt: "Teatro, comedia bíblica", it: "Teatro, comedia biblica", de: "Theater, biblische Comedia", zh: "戏剧，Comedia（圣经题材）", ja: "演劇（聖書を題材としたComedia）", ko: "연극, 성경 소재의 Comedia", ru: "Театр, Comedia (библейская)", ar: "مسرح، Comedia مستوحاة من الكتاب المقدس"
	},
	"Traducción literaria": {
		en: "Literary translation", fr: "Traduction littéraire", pt: "Tradução literária", it: "Traduzione letteraria", de: "Literarische Übersetzung", zh: "文学翻译", ja: "文学翻訳", ko: "문학 번역", ru: "Литературный перевод", ar: "ترجمة أدبية"
	},
	"Traducción poética y comentario": {
		en: "Verse translation and commentary", fr: "Traduction poétique et commentaire", pt: "Tradução poética e comentário", it: "Traduzione poetica e commento", de: "Poetische Übersetzung und Kommentar", zh: "诗歌翻译与评注", ja: "詩の翻訳と注釈", ko: "시 번역과 주석", ru: "Стихотворный перевод и комментарий", ar: "ترجمة شعرية وشرح"
	},
	"Traducción y comentario bíblico": {
		en: "Biblical translation and commentary", fr: "Traduction et commentaire biblique", pt: "Tradução e comentário bíblico", it: "Traduzione e commento biblico", de: "Bibelübersetzung und Bibelkommentar", zh: "圣经翻译与评注", ja: "聖書の翻訳と注釈", ko: "성경 번역과 주석", ru: "Перевод библейского текста и комментарий", ar: "ترجمة لنص من الكتاب المقدس وتفسيره"
	},
	"Tragicomedia pastoril": {
		en: "Pastoral tragicomedy", fr: "Tragi-comédie pastorale", pt: "Tragicomédia pastoril", it: "Tragicommedia pastorale", de: "Pastorale Tragikomödie", zh: "牧歌式悲喜剧", ja: "牧歌的悲喜劇", ko: "목가적 희비극", ru: "Пасторальная трагикомедия", ar: "تراجيكوميديا رعوية"
	},
	"Tratado ascético": {
		en: "Ascetic treatise", fr: "Traité ascétique", pt: "Tratado ascético", it: "Trattato ascetico", de: "Aszetische Abhandlung", zh: "苦修论著", ja: "修徳論", ko: "금욕주의 논고", ru: "Аскетический трактат", ar: "رسالة في الزهد"
	},
	"Tratado ascético y místico": {
		en: "Ascetic and mystical treatise", fr: "Traité ascétique et mystique", pt: "Tratado ascético e místico", it: "Trattato ascetico e mistico", de: "Aszetische und mystische Abhandlung", zh: "苦修与神秘主义论著", ja: "修徳と神秘主義に関する論考", ko: "금욕주의와 신비주의 논고", ru: "Аскетический и мистический трактат", ar: "رسالة في الزهد والتصوف"
	},
	"Tratado científico": {
		en: "Scientific treatise", fr: "Traité scientifique", pt: "Tratado científico", it: "Trattato scientifico", de: "Wissenschaftliche Abhandlung", zh: "科学论著", ja: "科学論考", ko: "과학 논고", ru: "Научный трактат", ar: "رسالة علمية"
	},
	"Tratado cortesano": {
		en: "Courtly treatise", fr: "Traité de cour", pt: "Tratado cortesão", it: "Trattato di corte", de: "Höfische Abhandlung", zh: "宫廷生活论著", ja: "宮廷生活論", ko: "궁정 생활론", ru: "Придворный трактат", ar: "رسالة في شؤون البلاط"
	},
	"Tratado de administración": {
		en: "Treatise on administration", fr: "Traité d’administration", pt: "Tratado de administração", it: "Trattato di amministrazione", de: "Abhandlung über die Verwaltung", zh: "行政管理论著", ja: "行政論", ko: "행정론", ru: "Трактат об административном управлении", ar: "رسالة في الإدارة"
	},
	"Tratado de anatomía": {
		en: "Treatise on anatomy", fr: "Traité d’anatomie", pt: "Tratado de anatomia", it: "Trattato di anatomia", de: "Abhandlung über Anatomie", zh: "解剖学论著", ja: "解剖学書", ko: "해부학 논고", ru: "Трактат по анатомии", ar: "رسالة في التشريح"
	},
	"Tratado de arquitectura": {
		en: "Treatise on architecture", fr: "Traité d’architecture", pt: "Tratado de arquitetura", it: "Trattato di architettura", de: "Abhandlung über Architektur", zh: "建筑学论著", ja: "建築論", ko: "건축론", ru: "Трактат об архитектуре", ar: "رسالة في العمارة"
	},
	"Tratado de cortesía": {
		en: "Treatise on courtesy", fr: "Traité de civilité", pt: "Tratado de cortesia", it: "Trattato di cortesia", de: "Abhandlung über höfische Umgangsformen", zh: "礼仪论著", ja: "礼儀作法論", ko: "예절론", ru: "Трактат о правилах учтивости", ar: "رسالة في آداب السلوك"
	},
	"Tratado de cosmografía": {
		en: "Treatise on cosmography", fr: "Traité de cosmographie", pt: "Tratado de cosmografia", it: "Trattato di cosmografia", de: "Abhandlung über Kosmografie", zh: "宇宙志论著", ja: "宇宙誌に関する論考", ko: "우주지리학 논고", ru: "Трактат по космографии", ar: "رسالة في وصف الكون"
	},
	"Tratado de costumbres": {
		en: "Treatise on customs", fr: "Traité des mœurs", pt: "Tratado de costumes", it: "Trattato sui costumi", de: "Abhandlung über Sitten und Gebräuche", zh: "风俗论著", ja: "風俗論", ko: "풍속론", ru: "Трактат о нравах и обычаях", ar: "رسالة في العادات"
	},
	"Tratado de cronología": {
		en: "Treatise on chronology", fr: "Traité de chronologie", pt: "Tratado de cronologia", it: "Trattato di cronologia", de: "Abhandlung über Chronologie", zh: "年代学论著", ja: "年代学書", ko: "연대학 논고", ru: "Трактат по хронологии", ar: "رسالة في علم التسلسل الزمني"
	},
	"Tratado de danza": {
		en: "Treatise on dance", fr: "Traité de danse", pt: "Tratado de dança", it: "Trattato di danza", de: "Abhandlung über den Tanz", zh: "舞蹈论著", ja: "舞踊論", ko: "무용론", ru: "Трактат о танце", ar: "رسالة في الرقص"
	},
	"Tratado de derecho canónico": {
		en: "Treatise on canon law", fr: "Traité de droit canonique", pt: "Tratado de direito canônico", it: "Trattato di diritto canonico", de: "Abhandlung über kanonisches Recht", zh: "教会法论著", ja: "教会法論", ko: "교회법 논고", ru: "Трактат по каноническому праву", ar: "رسالة في القانون الكنسي"
	},
	"Tratado de filosofía natural": {
		en: "Treatise on natural philosophy", fr: "Traité de philosophie naturelle", pt: "Tratado de filosofia natural", it: "Trattato di filosofia naturale", de: "Abhandlung über Naturphilosophie", zh: "自然哲学论著", ja: "自然哲学論", ko: "자연철학 논고", ru: "Трактат по натурфилософии", ar: "رسالة في الفلسفة الطبيعية"
	},
	"Tratado de gobierno": {
		en: "Treatise on government", fr: "Traité de gouvernement", pt: "Tratado de governo", it: "Trattato di governo", de: "Abhandlung über die Regierungskunst", zh: "治理论著", ja: "統治論", ko: "통치론", ru: "Трактат о государственном управлении", ar: "رسالة في الحكم"
	},
	"Tratado de iconografía moral": {
		en: "Treatise on moral iconography", fr: "Traité d’iconographie morale", pt: "Tratado de iconografia moral", it: "Trattato di iconografia morale", de: "Abhandlung über moralische Ikonografie", zh: "道德图像学论著", ja: "道徳的図像に関する論考", ko: "도덕 도상학 논고", ru: "Трактат о нравоучительной иконографии", ar: "رسالة في الرموز التصويرية الأخلاقية"
	},
	"Tratado de medicina": {
		en: "Treatise on medicine", fr: "Traité de médecine", pt: "Tratado de medicina", it: "Trattato di medicina", de: "Abhandlung über Medizin", zh: "医学论著", ja: "医学論", ko: "의학 논고", ru: "Трактат по медицине", ar: "رسالة في الطب"
	},
	"Tratado de moral económica": {
		en: "Treatise on economic ethics", fr: "Traité de morale économique", pt: "Tratado de moral econômica", it: "Trattato di morale economica", de: "Abhandlung über Wirtschaftsethik", zh: "经济伦理论著", ja: "経済倫理論", ko: "경제 윤리론", ru: "Трактат по экономической этике", ar: "رسالة في أخلاقيات الاقتصاد"
	},
	"Tratado de pintura": {
		en: "Treatise on painting", fr: "Traité de peinture", pt: "Tratado de pintura", it: "Trattato di pittura", de: "Abhandlung über Malerei", zh: "绘画论著", ja: "絵画論", ko: "회화론", ru: "Трактат о живописи", ar: "رسالة في فن الرسم"
	},
	"Tratado de poética": {
		en: "Treatise on poetics", fr: "Traité de poétique", pt: "Tratado de poética", it: "Trattato di poetica", de: "Abhandlung über Poetik", zh: "诗学论著", ja: "詩学論", ko: "시학 논고", ru: "Трактат по поэтике", ar: "رسالة في فن الشعر"
	},
	"Tratado de poética y retórica": {
		en: "Treatise on poetics and rhetoric", fr: "Traité de poétique et de rhétorique", pt: "Tratado de poética e retórica", it: "Trattato di poetica e retorica", de: "Abhandlung über Poetik und Rhetorik", zh: "诗学与修辞学论著", ja: "詩学と修辞学に関する論考", ko: "시학·수사학 논고", ru: "Трактат по поэтике и риторике", ar: "رسالة في فن الشعر والبلاغة"
	},
	"Tratado de retórica": {
		en: "Treatise on rhetoric", fr: "Traité de rhétorique", pt: "Tratado de retórica", it: "Trattato di retorica", de: "Abhandlung über Rhetorik", zh: "修辞学论著", ja: "修辞学論", ko: "수사학 논고", ru: "Трактат по риторике", ar: "رسالة في البلاغة"
	},
	"Tratado de teología moral": {
		en: "Treatise on moral theology", fr: "Traité de théologie morale", pt: "Tratado de teologia moral", it: "Trattato di teologia morale", de: "Abhandlung über Moraltheologie", zh: "道德神学论著", ja: "倫理神学論", ko: "윤리신학 논고", ru: "Трактат по нравственному богословию", ar: "رسالة في اللاهوت الأخلاقي"
	},
	"Tratado de teología política": {
		en: "Treatise on political theology", fr: "Traité de théologie politique", pt: "Tratado de teologia política", it: "Trattato di teologia politica", de: "Abhandlung über politische Theologie", zh: "政治神学论著", ja: "政治神学論", ko: "정치신학 논고", ru: "Трактат по политической теологии", ar: "رسالة في اللاهوت السياسي"
	},
	"Tratado doctrinal": {
		en: "Doctrinal treatise", fr: "Traité doctrinal", pt: "Tratado doutrinal", it: "Trattato dottrinale", de: "Lehrschrift", zh: "教义论著", ja: "教義論", ko: "교리 논고", ru: "Вероучительный трактат", ar: "رسالة عقائدية"
	},
	"Tratado epistolar": {
		en: "Epistolary treatise", fr: "Traité épistolaire", pt: "Tratado epistolar", it: "Trattato epistolare", de: "Abhandlung in Briefform", zh: "书信体论著", ja: "書簡形式の論考", ko: "서간체 논고", ru: "Эпистолярный трактат", ar: "مؤلَّف في صيغة رسائل"
	},
	"Tratado espiritual": {
		en: "Spiritual treatise", fr: "Traité spirituel", pt: "Tratado espiritual", it: "Trattato spirituale", de: "Geistliche Abhandlung", zh: "灵修论著", ja: "霊性論", ko: "영성 논고", ru: "Духовный трактат", ar: "رسالة روحية"
	},
	"Tratado geográfico": {
		en: "Geographical treatise", fr: "Traité géographique", pt: "Tratado geográfico", it: "Trattato geografico", de: "Geografische Abhandlung", zh: "地理论著", ja: "地理学書", ko: "지리학 논고", ru: "Географический трактат", ar: "رسالة جغرافية"
	},
	"Tratado gramatical": {
		en: "Grammatical treatise", fr: "Traité grammatical", pt: "Tratado gramatical", it: "Trattato grammaticale", de: "Grammatische Abhandlung", zh: "语法论著", ja: "文法書", ko: "문법론", ru: "Грамматический трактат", ar: "رسالة نحوية"
	},
	"Tratado histórico": {
		en: "Historical treatise", fr: "Traité historique", pt: "Tratado histórico", it: "Trattato storico", de: "Historische Abhandlung", zh: "历史论著", ja: "歴史論考", ko: "역사 논고", ru: "Исторический трактат", ar: "رسالة تاريخية"
	},
	"Tratado histórico y religioso": {
		en: "Historical and religious treatise", fr: "Traité historique et religieux", pt: "Tratado histórico e religioso", it: "Trattato storico e religioso", de: "Historische und religiöse Abhandlung", zh: "历史与宗教论著", ja: "歴史と宗教に関する論考", ko: "역사·종교 논고", ru: "Историко-религиозный трактат", ar: "رسالة تاريخية ودينية"
	},
	"Tratado médico": {
		en: "Medical treatise", fr: "Traité médical", pt: "Tratado médico", it: "Trattato medico", de: "Medizinische Abhandlung", zh: "医学专论", ja: "医学書", ko: "의학 논고", ru: "Медицинский трактат", ar: "رسالة طبية"
	},
	"Tratado militar": {
		en: "Military treatise", fr: "Traité militaire", pt: "Tratado militar", it: "Trattato militare", de: "Militärische Abhandlung", zh: "军事论著", ja: "兵学書", ko: "군사론", ru: "Военный трактат", ar: "رسالة عسكرية"
	},
	"Tratado místico": {
		en: "Mystical treatise", fr: "Traité mystique", pt: "Tratado místico", it: "Trattato mistico", de: "Mystische Abhandlung", zh: "神秘主义论著", ja: "神秘主義論", ko: "신비주의 논고", ru: "Мистический трактат", ar: "رسالة صوفية"
	},
	"Tratado moral y político": {
		en: "Moral and political treatise", fr: "Traité moral et politique", pt: "Tratado moral e político", it: "Trattato morale e politico", de: "Moralische und politische Abhandlung", zh: "道德与政治论著", ja: "道徳と政治に関する論考", ko: "도덕·정치 논고", ru: "Нравственно-политический трактат", ar: "رسالة أخلاقية وسياسية"
	},
	"Tratado pedagógico": {
		en: "Pedagogical treatise", fr: "Traité pédagogique", pt: "Tratado pedagógico", it: "Trattato pedagogico", de: "Pädagogische Abhandlung", zh: "教育学论著", ja: "教育論", ko: "교육학 논고", ru: "Педагогический трактат", ar: "رسالة تربوية"
	},
	"Tratado teológico": {
		en: "Theological treatise", fr: "Traité théologique", pt: "Tratado teológico", it: "Trattato teologico", de: "Theologische Abhandlung", zh: "神学论著", ja: "神学論考", ko: "신학 논고", ru: "Богословский трактат", ar: "رسالة لاهوتية"
	},
	"Vejamen": {
		en: "Vejamen", fr: "Vejamen", pt: "Vejamen", it: "Vejamen", de: "Vejamen", zh: "Vejamen", ja: "Vejamen", ko: "Vejamen", ru: "Vejamen", ar: "Vejamen"
	},
	"Vejamen en prosa y verso": {
		en: "Vejamen in prose and verse", fr: "Vejamen en prose et en vers", pt: "Vejamen em prosa e verso", it: "Vejamen in prosa e in versi", de: "Vejamen in Prosa und Versen", zh: "Vejamen（散文体与韵文体）", ja: "散文と韻文によるVejamen", ko: "산문과 운문으로 쓴 Vejamen", ru: "Vejamen (в прозе и стихах)", ar: "Vejamen نثرًا ونظمًا"
	},
	"Voto religioso": {
		en: "Religious vow", fr: "Vœu religieux", pt: "Voto religioso", it: "Voto religioso", de: "Religiöses Gelübde", zh: "宗教誓愿", ja: "修道誓願", ko: "종교적 서원", ru: "Религиозный обет", ar: "نذر ديني"
	},
	"Zarzuela": {
		en: "Zarzuela", fr: "Zarzuela", pt: "Zarzuela", it: "Zarzuela", de: "Zarzuela", zh: "Zarzuela", ja: "Zarzuela", ko: "Zarzuela", ru: "Zarzuela", ar: "Zarzuela"
	},
	"Consulta": {
		en: "Consultative opinion", fr: "Avis consultatif", pt: "Consulta", it: "Parere consultivo", de: "Gutachten", zh: "咨询意见", ja: "答申", ko: "자문서", ru: "Заключение", ar: "رأي استشاري"
	},
	"Informe": {
		en: "Report", fr: "Rapport", pt: "Relatório", it: "Relazione", de: "Bericht", zh: "报告", ja: "報告書", ko: "보고서", ru: "Доклад", ar: "تقرير"
	},
};

export function translateGenre(locale: Locale, value: string): string {
	if (locale === 'es') return value;
	return Object.hasOwn(genres, value) ? genres[value][locale] : translateText(locale, value);
}
