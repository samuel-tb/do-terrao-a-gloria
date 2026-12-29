// =====================================================================
// TABELAS DE TRADUÇÃO DE DOMÍNIO (PAÍSES, POSIÇÕES, COMPETIÇÕES, ETC.)
// =====================================================================
const PAISES_TRAD = {
  BRA: { 'pt-BR': 'Brasil', 'pt-PT': 'Brasil', es: 'Brasil', en: 'Brazil', it: 'Brasile', de: 'Brasilien', fr: 'Brésil', nl: 'Brazilië', tr: 'Brezilya', ja: 'ブラジル', ar: 'البرازيل' },
  ARG: { 'pt-BR': 'Argentina', 'pt-PT': 'Argentina', es: 'Argentina', en: 'Argentina', it: 'Argentina', de: 'Argentinien', fr: 'Argentine', nl: 'Argentinië', tr: 'Arjantin', ja: 'アルゼンチン', ar: 'الأرجنتين' },
  URU: { 'pt-BR': 'Uruguai', 'pt-PT': 'Uruguai', es: 'Uruguay', en: 'Uruguay', it: 'Uruguay', de: 'Uruguay', fr: 'Uruguay', nl: 'Uruguay', tr: 'Uruguay', ja: 'ウルグアイ', ar: 'الأوروغواي' },
  COL: { 'pt-BR': 'Colômbia', 'pt-PT': 'Colômbia', es: 'Colombia', en: 'Colombia', it: 'Colombia', de: 'Kolumbien', fr: 'Colombie', nl: 'Colombia', tr: 'Kolombiya', ja: 'コロンビア', ar: 'كولومبيا' },
  MEX: { 'pt-BR': 'México', 'pt-PT': 'México', es: 'México', en: 'Mexico', it: 'Messico', de: 'Mexiko', fr: 'Mexique', nl: 'Mexico', tr: 'Meksika', ja: 'メキシコ', ar: 'المكسيك' },
  EUA: { 'pt-BR': 'Estados Unidos', 'pt-PT': 'Estados Unidos', es: 'Estados Unidos', en: 'United States', it: 'Stati Uniti', de: 'USA', fr: 'États-Unis', nl: 'Verenigde Staten', tr: 'ABD', ja: 'アメリカ合衆国', ar: 'الولايات المتحدة' },
  POR: { 'pt-BR': 'Portugal', 'pt-PT': 'Portugal', es: 'Portugal', en: 'Portugal', it: 'Portogallo', de: 'Portugal', fr: 'Portugal', nl: 'Portugal', tr: 'Portekiz', ja: 'ポルトガル', ar: 'البرتغال' },
  ESP: { 'pt-BR': 'Espanha', 'pt-PT': 'Espanha', es: 'España', en: 'Spain', it: 'Spagna', de: 'Spanien', fr: 'Espagne', nl: 'Spanje', tr: 'İspanya', ja: 'スペイン', ar: 'إسبانيا' },
  ING: { 'pt-BR': 'Inglaterra', 'pt-PT': 'Inglaterra', es: 'Inglaterra', en: 'England', it: 'Inghilterra', de: 'England', fr: 'Angleterre', nl: 'Engeland', tr: 'İngiltere', ja: 'イングランド', ar: 'إنجلترا' },
  ITA: { 'pt-BR': 'Itália', 'pt-PT': 'Itália', es: 'Italia', en: 'Italy', it: 'Italia', de: 'Italien', fr: 'Italie', nl: 'Italië', tr: 'İtalya', ja: 'イタリア', ar: 'إيطاليا' },
  ALE: { 'pt-BR': 'Alemanha', 'pt-PT': 'Alemanha', es: 'Alemania', en: 'Germany', it: 'Germania', de: 'Deutschland', fr: 'Allemagne', nl: 'Duitsland', tr: 'Almanya', ja: 'ドイツ', ar: 'ألمانيا' },
  FRA: { 'pt-BR': 'França', 'pt-PT': 'França', es: 'Francia', en: 'France', it: 'Francia', de: 'Frankreich', fr: 'France', nl: 'Frankrijk', tr: 'Fransa', ja: 'フランス', ar: 'فرنسا' },
  HOL: { 'pt-BR': 'Holanda', 'pt-PT': 'Países Baixos', es: 'Países Bajos', en: 'Netherlands', it: 'Paesi Bassi', de: 'Niederlande', fr: 'Pays-Bas', nl: 'Nederland', tr: 'Hollanda', ja: 'オランダ', ar: 'هولندا' },
  TUR: { 'pt-BR': 'Turquia', 'pt-PT': 'Turquia', es: 'Turquía', en: 'Turkey', it: 'Turchia', de: 'Türkei', fr: 'Turquie', nl: 'Turkije', tr: 'Türkiye', ja: 'トルコ', ar: 'تركيا' },
  ARA: { 'pt-BR': 'Arábia Saudita', 'pt-PT': 'Arábia Saudita', es: 'Arabia Saudita', en: 'Saudi Arabia', it: 'Arabia Saudita', de: 'Saudi-Arabien', fr: 'Arabie saoudite', nl: 'Saoedi-Arabië', tr: 'Suudi Arabistan', ja: 'サウジアラビア', ar: 'المملكة العربية السعودية' },
  JAP: { 'pt-BR': 'Japão', 'pt-PT': 'Japão', es: 'Japón', en: 'Japan', it: 'Giappone', de: 'Japan', fr: 'Japon', nl: 'Japan', tr: 'Japonya', ja: '日本', ar: 'اليابان' },
  // Seleções extras
  EQU: { 'pt-BR': 'Equador', es: 'Ecuador', en: 'Ecuador', it: 'Ecuador', de: 'Ecuador', fr: 'Équateur', nl: 'Ecuador', tr: 'Ekvador', ja: 'エクアドル', ar: 'الإكوادور' },
  PAR: { 'pt-BR': 'Paraguai', es: 'Paraguay', en: 'Paraguay', it: 'Paraguay', de: 'Paraguay', fr: 'Paraguay', nl: 'Paraguay', tr: 'Paraguay', ja: 'パラグアイ', ar: 'باراغواي' },
  CHI: { 'pt-BR': 'Chile', es: 'Chile', en: 'Chile', it: 'Cile', de: 'Chile', fr: 'Chili', nl: 'Chili', tr: 'Şili', ja: 'チリ', ar: 'تشيلي' },
  PER: { 'pt-BR': 'Peru', es: 'Perú', en: 'Peru', it: 'Perù', de: 'Peru', fr: 'Pérou', nl: 'Peru', tr: 'Peru', ja: 'ペルー', ar: 'بيرو' },
  VEN: { 'pt-BR': 'Venezuela', es: 'Venezuela', en: 'Venezuela', it: 'Venezuela', de: 'Venezuela', fr: 'Venezuela', nl: 'Venezuela', tr: 'Venezuela', ja: 'ベネズエラ', ar: 'فنزويلا' },
  BOL: { 'pt-BR': 'Bolívia', es: 'Bolivia', en: 'Bolivia', it: 'Bolivia', de: 'Bolivien', fr: 'Bolivie', nl: 'Bolivia', tr: 'Bolivya', ja: 'ボリビア', ar: 'بوليفيا' },
  BEL: { 'pt-BR': 'Bélgica', es: 'Bélgica', en: 'Belgium', it: 'Belgio', de: 'Belgien', fr: 'Belgique', nl: 'België', tr: 'Belçika', ja: 'ベルギー', ar: 'بلجيكا' },
  CRO: { 'pt-BR': 'Croácia', es: 'Croacia', en: 'Croatia', it: 'Croazia', de: 'Kroatien', fr: 'Croatie', nl: 'Kroatië', tr: 'Hırvatistan', ja: 'クロアチア', ar: 'كرواتيا' },
  NOR: { 'pt-BR': 'Noruega', es: 'Noruega', en: 'Norway', it: 'Norvegia', de: 'Norwegen', fr: 'Norvège', nl: 'Noorwegen', tr: 'Norveç', ja: 'ノルウェー', ar: 'النرويج' },
  SUE: { 'pt-BR': 'Suécia', es: 'Suecia', en: 'Sweden', it: 'Svezia', de: 'Schweden', fr: 'Suède', nl: 'Zweden', tr: 'İsveç', ja: 'スウェーデン', ar: 'السويد' },
  SUI: { 'pt-BR': 'Suíça', es: 'Suiza', en: 'Switzerland', it: 'Svizzera', de: 'Schweiz', fr: 'Suisse', nl: 'Zwitserland', tr: 'İsviçre', ja: 'スイス', ar: 'سويسرا' },
  POL: { 'pt-BR': 'Polônia', 'pt-PT': 'Polónia', es: 'Polonia', en: 'Poland', it: 'Polonia', de: 'Polen', fr: 'Pologne', nl: 'Polen', tr: 'Polonya', ja: 'ポーランド', ar: 'بولندا' },
  UCR: { 'pt-BR': 'Ucrânia', es: 'Ucrania', en: 'Ukraine', it: 'Ucraina', de: 'Ukraine', fr: 'Ukraine', nl: 'Oekraïne', tr: 'Ukrayna', ja: 'ウクライナ', ar: 'أوكرانيا' },
  CAN: { 'pt-BR': 'Canadá', es: 'Canadá', en: 'Canada', it: 'Canada', de: 'Kanada', fr: 'Canada', nl: 'Canada', tr: 'Kanada', ja: 'カナダ', ar: 'كندا' },
  MAR: { 'pt-BR': 'Marrocos', es: 'Marruecos', en: 'Morocco', it: 'Marocco', de: 'Marokko', fr: 'Maroc', nl: 'Marokko', tr: 'Fas', ja: 'モロッコ', ar: 'المغرب' },
  SEN: { 'pt-BR': 'Senegal', es: 'Senegal', en: 'Senegal', it: 'Senegal', de: 'Senegal', fr: 'Sénégal', nl: 'Senegal', tr: 'Senegal', ja: 'セネガル', ar: 'السنغال' },
  NGA: { 'pt-BR': 'Nigéria', es: 'Nigeria', en: 'Nigeria', it: 'Nigeria', de: 'Nigeria', fr: 'Nigeria', nl: 'Nigeria', tr: 'Nijerya', ja: 'ナイジェリア', ar: 'نيجيريا' },
  CMR: { 'pt-BR': 'Camarões', es: 'Camerún', en: 'Cameroon', it: 'Camerun', de: 'Kamerun', fr: 'Cameroun', nl: 'Kameroen', tr: 'Kamerun', ja: 'カメルーン', ar: 'الكاميرون' },
  EGI: { 'pt-BR': 'Egito', es: 'Egipto', en: 'Egypt', it: 'Egitto', de: 'Ägypten', fr: 'Égypte', nl: 'Egypte', tr: 'Mısır', ja: 'エジプト', ar: 'مصر' },
  CIV: { 'pt-BR': 'Costa do Marfim', es: 'Costa de Marfil', en: 'Ivory Coast', it: 'Costa d\'Avorio', de: 'Elfenbeinküste', fr: 'Côte d\'Ivoire', nl: 'Ivoorkust', tr: 'Fildişi Sahili', ja: 'コートジボワール', ar: 'ساحل العاج' },
  ANG: { 'pt-BR': 'Angola', es: 'Angola', en: 'Angola', it: 'Angola', de: 'Angola', fr: 'Angola', nl: 'Angola', tr: 'Angola', ja: 'アンゴラ', ar: 'أنغولا' },
  COR: { 'pt-BR': 'Coreia do Sul', es: 'Corea del Sur', en: 'South Korea', it: 'Corea del Sud', de: 'Südkorea', fr: 'Corée du Sud', nl: 'Zuid-Korea', tr: 'Güney Kore', ja: '韓国', ar: 'كوريا الجنوبية' },
  AUS: { 'pt-BR': 'Austrália', es: 'Australia', en: 'Australia', it: 'Australia', de: 'Australien', fr: 'Australie', nl: 'Australië', tr: 'Avustralya', ja: 'オーストラリア', ar: 'أستراليا' }
};

const PAIS_POR_NOME_PT = Object.fromEntries(
  Object.entries(PAISES_TRAD).map(([cod, m]) => [m['pt-BR'].toLowerCase(), cod])
);

const POSICOES_TRAD = {
  GOL: { 'pt-BR': 'Goleiro', 'pt-PT': 'Guarda-redes', es: 'Portero', en: 'Goalkeeper', it: 'Portiere', de: 'Torwart', fr: 'Gardien', nl: 'Doelman', tr: 'Kaleci', ja: 'ゴールキーパー', ar: 'حارس مرمى' },
  LE: { 'pt-BR': 'Lateral-esquerdo', 'pt-PT': 'Defesa-esquerdo', es: 'Lateral izquierdo', en: 'Left-back', it: 'Terzino sinistro', de: 'Linker Verteidiger', fr: 'Arrière gauche', nl: 'Linksback', tr: 'Sol bek', ja: '左サイドバック', ar: 'ظهير أيسر' },
  ZAG: { 'pt-BR': 'Zagueiro', 'pt-PT': 'Defesa-central', es: 'Defensa central', en: 'Centre-back', it: 'Difensore centrale', de: 'Innenverteidiger', fr: 'Défenseur central', nl: 'Centrale verdediger', tr: 'Stoper', ja: 'センターバック', ar: 'قلب دفاع' },
  LD: { 'pt-BR': 'Lateral-direito', 'pt-PT': 'Defesa-direito', es: 'Lateral derecho', en: 'Right-back', it: 'Terzino destro', de: 'Rechter Verteidiger', fr: 'Arrière droit', nl: 'Rechtsback', tr: 'Sağ bek', ja: '右サイドバック', ar: 'ظهير أيمن' },
  VOL: { 'pt-BR': 'Volante', 'pt-PT': 'Médio-defensivo', es: 'Mediocentro defensivo', en: 'Defensive midfielder', it: 'Mediano', de: 'Defensives Mittelfeld', fr: 'Milieu défensif', nl: 'Verdedigende middenvelder', tr: 'Ön libero', ja: '守備的MF', ar: 'محور دفاعي' },
  MC: { 'pt-BR': 'Meio-campista', 'pt-PT': 'Médio-centro', es: 'Mediocentro', en: 'Central midfielder', it: 'Centrocampista', de: 'Zentrales Mittelfeld', fr: 'Milieu central', nl: 'Centrale middenvelder', tr: 'Merkez orta saha', ja: 'センターMF', ar: 'وسط ميدان' },
  MEI: { 'pt-BR': 'Meia-atacante', 'pt-PT': 'Médio-ofensivo', es: 'Mediapunta', en: 'Attacking midfielder', it: 'Trequartista', de: 'Offensives Mittelfeld', fr: 'Milieu offensif', nl: 'Aanvallende middenvelder', tr: 'On numara', ja: '攻撃的MF', ar: 'صانع ألعاب' },
  PE: { 'pt-BR': 'Ponta-esquerda', 'pt-PT': 'Extremo-esquerdo', es: 'Extremo izquierdo', en: 'Left winger', it: 'Ala sinistra', de: 'Linksaußen', fr: 'Ailier gauche', nl: 'Linksbuiten', tr: 'Sol kanat', ja: '左ウイング', ar: 'جناح أيسر' },
  PD: { 'pt-BR': 'Ponta-direita', 'pt-PT': 'Extremo-direito', es: 'Extremo derecho', en: 'Right winger', it: 'Ala destra', de: 'Rechtsaußen', fr: 'Ailier droit', nl: 'Rechtsbuiten', tr: 'Sağ kanat', ja: '右ウイング', ar: 'جناح أيمن' },
  CA: { 'pt-BR': 'Centroavante', 'pt-PT': 'Ponta-de-lança', es: 'Delantero centro', en: 'Striker', it: 'Centravanti', de: 'Mittelstürmer', fr: 'Avant-centre', nl: 'Spits', tr: 'Santrafor', ja: 'センターフォワード', ar: 'مهاجم صريح' }
};

const POS_POR_NOME_PT = Object.fromEntries(
  Object.entries(POSICOES_TRAD).map(([cod, m]) => [m['pt-BR'].toLowerCase(), cod])
);

// Siglas curtas de posição no padrão oficial FIFA / EA FC para os 11 idiomas
const POSICOES_SIGLAS_TRAD = {
  GOL: { 'pt-BR': 'GOL', 'pt-PT': 'GR',  es: 'POR', en: 'GK',  it: 'POR', de: 'TW',  fr: 'G',   nl: 'DM',  tr: 'KL',  ja: 'GK',  ar: 'ح م' },
  LE:  { 'pt-BR': 'LE',  'pt-PT': 'DE',  es: 'LI',  en: 'LB',  it: 'TS',  de: 'LV',  fr: 'DG',  nl: 'LA',  tr: 'SLB', ja: 'LB',  ar: 'ظ أ' },
  ZAG: { 'pt-BR': 'ZAG', 'pt-PT': 'DC',  es: 'DFC', en: 'CB',  it: 'DC',  de: 'IV',  fr: 'DC',  nl: 'CV',  tr: 'STP', ja: 'CB',  ar: 'ق د' },
  LD:  { 'pt-BR': 'LD',  'pt-PT': 'DD',  es: 'LD',  en: 'RB',  it: 'TD',  de: 'RV',  fr: 'DD',  nl: 'RA',  tr: 'SĞB', ja: 'RB',  ar: 'ظ ي' },
  VOL: { 'pt-BR': 'VOL', 'pt-PT': 'MDC', es: 'MCD', en: 'CDM', it: 'CDC', de: 'ZDM', fr: 'MDC', nl: 'CVM', tr: 'MDO', ja: 'CDM', ar: 'و د' },
  MC:  { 'pt-BR': 'MC',  'pt-PT': 'MC',  es: 'MC',  en: 'CM',  it: 'CC',  de: 'ZM',  fr: 'MC',  nl: 'CM',  tr: 'MO',  ja: 'CM',  ar: 'و م' },
  MEI: { 'pt-BR': 'MEI', 'pt-PT': 'MOC', es: 'MCO', en: 'CAM', it: 'COC', de: 'ZOM', fr: 'MOC', nl: 'CAM', tr: 'MOO', ja: 'CAM', ar: 'و ه' },
  PE:  { 'pt-BR': 'PE',  'pt-PT': 'EE',  es: 'EI',  en: 'LW',  it: 'AS',  de: 'LF',  fr: 'AG',  nl: 'LB',  tr: 'SLK', ja: 'LW',  ar: 'ج أ' },
  PD:  { 'pt-BR': 'PD',  'pt-PT': 'ED',  es: 'ED',  en: 'RW',  it: 'AD',  de: 'RF',  fr: 'AD',  nl: 'RB',  tr: 'SĞK', ja: 'RW',  ar: 'ج ي' },
  CA:  { 'pt-BR': 'CA',  'pt-PT': 'PL',  es: 'DC',  en: 'ST',  it: 'ATT', de: 'ST',  fr: 'BU',  nl: 'SP',  tr: 'SNT', ja: 'ST',  ar: 'م ص' },
  ATA: { 'pt-BR': 'ATA', 'pt-PT': 'PL',  es: 'DC',  en: 'ST',  it: 'ATT', de: 'ST',  fr: 'BU',  nl: 'SP',  tr: 'SNT', ja: 'ST',  ar: 'م ص' }
};

const REP_TRAD = {
  vest: { 'pt-BR': 'Vestiário', 'pt-PT': 'Balneário', es: 'Vestuario', en: 'Dressing room', it: 'Spogliatoio', de: 'Kabine', fr: 'Vestiaire', nl: 'Kleedkamer', tr: 'Soyunma Odası', ja: 'ロッカー', ar: 'غرفة الملابس' },
  tec: { 'pt-BR': 'Treinador', 'pt-PT': 'Treinador', es: 'Entrenador', en: 'Manager', it: 'Allenatore', de: 'Trainer', fr: 'Entraîneur', nl: 'Trainer', tr: 'Teknik Direktör', ja: '監督', ar: 'المدرب' },
  mid: { 'pt-BR': 'Mídia', 'pt-PT': 'Imprensa', es: 'Prensa', en: 'Media', it: 'Media', de: 'Medien', fr: 'Médias', nl: 'Media', tr: 'Medya', ja: 'メディア', ar: 'الإعلام' }
};

const NIVEIS_TRAD = {
  vest: {
    'pt-BR': ['Isolado', 'Poucos amigos', 'Do grupo', 'Querido', 'Líder'],
    'pt-PT': ['Isolado', 'Poucos amigos', 'Do grupo', 'Querido', 'Líder'],
    es: ['Aislado', 'Pocos amigos', 'Del grupo', 'Querido', 'Líder'],
    en: ['Isolated', 'Few friends', 'Part of squad', 'Well liked', 'Leader'],
    it: ['Isolato', 'Pochi amici', 'Del gruppo', 'Amato', 'Leader'],
    de: ['Isoliert', 'Wenig Freunde', 'Im Team', 'Beliebt', 'Anführer'],
    fr: ['Isolé', 'Peu d\'amis', 'Intégré', 'Apprécié', 'Leader'],
    nl: ['Geïsoleerd', 'Weinig vrienden', 'In de groep', 'Geliefd', 'Leider'],
    tr: ['Yalnız', 'Az arkadaş', 'Takımdan', 'Sevilen', 'Lider'],
    ja: ['孤立', '仲間が少ない', 'チームの一員', '人気者', 'リーダー'],
    ar: ['معزول', 'أصدقاء قلائل', 'ضمن المجموعة', 'محبوب', 'قائد']
  },
  tec: {
    'pt-BR': ['Encostado', 'Desconfia', 'Te observa', 'Confia em você', 'Homem de confiança'],
    'pt-PT': ['Encostado', 'Desconfia', 'Observa-te', 'Confia em ti', 'Homem de confiança'],
    es: ['Apartado', 'Desconfía', 'Te observa', 'Confía en ti', 'Hombre de confianza'],
    en: ['Frozen out', 'Skeptical', 'Watching you', 'Trusts you', 'Key lieutenant'],
    it: ['Ai margini', 'Diffidente', 'Ti osserva', 'Si fida di te', 'Uomo di fiducia'],
    de: ['Aussortiert', 'Skeptisch', 'Beobachtet dich', 'Vertraut dir', 'Vertrauensmann'],
    fr: ['Écarté', 'Méfiant', 'Vous observe', 'Vous fait confiance', 'Homme de confiance'],
    nl: ['Buitenspel', 'Wantrouwig', 'Volgt je', 'Vertrouwt je', 'Vertrouweling'],
    tr: ['Kadro dışı', 'Şüpheci', 'Seni izliyor', 'Sana güveniyor', 'Sağ kolu'],
    ja: ['構想外', '懐疑的', '注目中', '信頼している', '絶対的信頼'],
    ar: ['مستبعد', 'متشكك', 'يراقبك', 'يثق بك', 'رجل الثقة']
  },
  mid: {
    'pt-BR': ['Desconhecido', 'Pouco falado', 'Conhecido', 'Famoso', 'Estrela global'],
    'pt-PT': ['Desconhecido', 'Pouco falado', 'Conhecido', 'Famoso', 'Estrela global'],
    es: ['Desconocido', 'Poco conocido', 'Conocido', 'Famoso', 'Estrella global'],
    en: ['Unknown', 'Low profile', 'Recognized', 'Famous', 'Global star'],
    it: ['Sconosciuto', 'Poco noto', 'Conosciuto', 'Famoso', 'Stella globale'],
    de: ['Unbekannt', 'Kaum bekannt', 'Bekannt', 'Berühmt', 'Weltstar'],
    fr: ['Inconnu', 'Discret', 'Connu', 'Célèbre', 'Star mondiale'],
    nl: ['Onbekend', 'Weinig bekend', 'Bekend', 'Beroemd', 'Wereldster'],
    tr: ['Tanınmıyor', 'Az konuşulan', 'Tanınan', 'Ünlü', 'Dünya yıldızı'],
    ja: ['無名', '注目度低', '知名度あり', '有名選手', '世界的スター'],
    ar: ['مجهول', 'قليل الظهور', 'معروف', 'مشهور', 'نجم عالمي']
  }
};

const CAT_EVENTO_TRAD = {
  Esquema: { 'pt-BR': 'Bastidores', 'pt-PT': 'Bastidores', es: 'Tramas', en: 'Backroom', it: 'Retroscena', de: 'Kulissen', fr: 'Coulisses', nl: 'Achterkamertjes', tr: 'Kulis', ja: '裏話', ar: 'كواليس' },
  Bastidores: { 'pt-BR': 'Bastidores', 'pt-PT': 'Bastidores', es: 'Bastidores', en: 'Backstage', it: 'Retroscena', de: 'Hinter den Kulissen', fr: 'Coulisses', nl: 'Achter de schermen', tr: 'Kulis', ja: '舞台裏', ar: 'الكواليس' },
  'Base & Início': { 'pt-BR': 'Base & Início', 'pt-PT': 'Formação & Início', es: 'Cantera e Inicio', en: 'Youth & Early Days', it: 'Vivaio & Inizio', de: 'Jugend & Start', fr: 'Formation & Débuts', nl: 'Jeugd & Start', tr: 'Altyapı ve Başlangıç', ja: '若手・黎明期', ar: 'البدايات والناشئين' },
  'Clássico': { 'pt-BR': 'Clássico', 'pt-PT': 'Clássico', es: 'Clásico', en: 'Derby', it: 'Derby', de: 'Derby', fr: 'Derby', nl: 'Derby', tr: 'Derbi', ja: 'ダービー', ar: 'ديربي' },
  'Vestiário': { 'pt-BR': 'Vestiário', 'pt-PT': 'Balneário', es: 'Vestuario', en: 'Dressing Room', it: 'Spogliatoio', de: 'Kabine', fr: 'Vestiaire', nl: 'Kleedkamer', tr: 'Soyunma Odası', ja: 'ロッカー', ar: 'غرفة الملابس' },
  'Treinador': { 'pt-BR': 'Treinador', 'pt-PT': 'Treinador', es: 'Entrenador', en: 'Manager', it: 'Allenatore', de: 'Trainer', fr: 'Entraîneur', nl: 'Trainer', tr: 'Teknik Direktör', ja: '監督', ar: 'المدرب' },
  'Imprensa': { 'pt-BR': 'Imprensa', 'pt-PT': 'Imprensa', es: 'Prensa', en: 'Media', it: 'Stampa', de: 'Presse', fr: 'Presse', nl: 'Pers', tr: 'Basın', ja: 'メディア', ar: 'الصحافة' },
  'Torcida': { 'pt-BR': 'Torcida', 'pt-PT': 'Adeptos', es: 'Afición', en: 'Fans', it: 'Tifosi', de: 'Fans', fr: 'Supporters', nl: 'Supporters', tr: 'Taraftar', ja: 'サポーター', ar: 'الجماهير' },
  'Mercado': { 'pt-BR': 'Mercado', 'pt-PT': 'Mercado', es: 'Mercado', en: 'Transfers', it: 'Mercato', de: 'Transfermarkt', fr: 'Mercato', nl: 'Transfermarkt', tr: 'Transfer', ja: '移籍市場', ar: 'الانتقالات' },
  'Vida Pessoal': { 'pt-BR': 'Vida Pessoal', 'pt-PT': 'Vida Pessoal', es: 'Vida Personal', en: 'Personal Life', it: 'Vita Privata', de: 'Privatleben', fr: 'Vie Privée', nl: 'Privéleven', tr: 'Özel Hayat', ja: 'プライベート', ar: 'الحياة الشخصية' },
  'Carreira': { 'pt-BR': 'Carreira', 'pt-PT': 'Carreira', es: 'Carrera', en: 'Career', it: 'Carriera', de: 'Karriere', fr: 'Carrière', nl: 'Carrière', tr: 'Kariyer', ja: 'キャリア', ar: 'المسيرة' },
  'Seleção': { 'pt-BR': 'Seleção', 'pt-PT': 'Seleção', es: 'Selección', en: 'National Team', it: 'Nazionale', de: 'Nationalteam', fr: 'Sélection', nl: 'Nationaal Elftal', tr: 'Millî Takım', ja: '代表', ar: 'المنتخب' },
  'Veterano': { 'pt-BR': 'Veterano', 'pt-PT': 'Veterano', es: 'Veterano', en: 'Veteran', it: 'Veterano', de: 'Veteran', fr: 'Vétéran', nl: 'Veteraan', tr: 'Tecrübeli', ja: 'ベテラン', ar: 'مخضرم' },
  'Goleiro': { 'pt-BR': 'Goleiro', 'pt-PT': 'Guarda-redes', es: 'Portero', en: 'Goalkeeper', it: 'Portiere', de: 'Torwart', fr: 'Gardien', nl: 'Doelman', tr: 'Kaleci', ja: 'GK', ar: 'حراسة المرمى' }
};

const LEGADO_TRAD = {
  'Maior de todos os tempos': { 'pt-PT': 'O maior de todos os tempos', es: 'El más grande de todos los tiempos', en: 'Greatest of All Time', it: 'Il più grande di tutti i tempi', de: 'Der Größte aller Zeiten', fr: 'Le plus grand de tous les temps', nl: 'De beste aller tijden', tr: 'Tüm zamanların en iyisi', ja: '史上最高の選手', ar: 'الأعظم في التاريخ' },
  'Lenda mundial': { 'pt-PT': 'Lenda mundial', es: 'Leyenda mundial', en: 'World Legend', it: 'Leggenda mondiale', de: 'Weltlegende', fr: 'Légende mondiale', nl: 'Wereldlegende', tr: 'Dünya efsanesi', ja: '世界のレジェンド', ar: 'أسطورة عالمية' },
  'Craque de uma geração': { 'pt-PT': 'Craque de uma geração', es: 'Crack de una generación', en: 'Generational Talent', it: 'Fuoriclasse di una generazione', de: 'Ausnahmespieler einer Generation', fr: 'Prodige d\'une génération', nl: 'Fenomeen van een generatie', tr: 'Bir kuşağın yıldızı', ja: '世代を代表する名手', ar: 'نجم جيل كامل' },
  'Ídolo por onde passou': { 'pt-PT': 'Ídolo por onde passou', es: 'Ídolo donde jugó', en: 'Club Icon Everywhere', it: 'Idolo ovunque sia andato', de: 'Überall ein Idol', fr: 'Idole partout où il est passé', nl: 'Idool bij elke club', tr: 'Gittiği her yerde efsane', ja: '各地で愛されたアイドル', ar: 'أيقونة أينما لعب' },
  'Jogador respeitado': { 'pt-PT': 'Jogador respeitado', es: 'Jugador respetado', en: 'Respected Professional', it: 'Giocatore rispettato', de: 'Angesehener Profi', fr: 'Joueur respecté', nl: 'Gerespecteerd prof', tr: 'Saygın futbolcu', ja: '尊敬されたプロ選手', ar: 'لاعب محترم' },
  'Operário da bola': { 'pt-PT': 'Operário da bola', es: 'Obrero del fútbol', en: 'Journeyman', it: 'Operaio del pallone', de: 'Arbeiter auf dem Platz', fr: 'Travailleur du ballon', nl: 'Hardwerkende prof', tr: 'Saha emekçisi', ja: 'ピッチの職人', ar: 'مقاتل في الميدان' },
  'Sonho que ficou no terrão': { 'pt-PT': 'Sonho que ficou no pelado', es: 'Un sueño que quedó en el potrero', en: 'A Dream Left on the Dirt Pitch', it: 'Un sogno rimasto al campetto', de: 'Ein Traum vom Bolzplatz', fr: 'Un rêve resté sur le terrain vague', nl: 'Een droom op het pleintje', tr: 'Toprak sahada kalan hayal', ja: '土のグラウンドに残った夢', ar: 'حلم بقي في الملاعب الترابية' },
  'Lenda eternizada em campo': { 'pt-PT': 'Lenda eternizada em campo', es: 'Leyenda eternizada en el campo', en: 'Legend Immortalized on the Pitch', it: 'Leggenda eternata sul campo', de: 'Auf dem Platz unsterblich', fr: 'Légende éternisée sur le terrain', nl: 'Legende vereeuwigd op het veld', tr: 'Sahada ölümsüzleşen efsane', ja: 'ピッチで永遠となった伝説', ar: 'أسطورة خالدة في الملاعب' },
  'Banido do futebol': { 'pt-PT': 'Banido do futebol', es: 'Suspendido de por vida', en: 'Banned from football', it: 'Radiato dal calcio', de: 'Lebenslang gesperrt', fr: 'Radié du football', nl: 'Levenslang geschorst', tr: 'Futboldan men edildi', ja: 'サッカー界から永久追放', ar: 'موقوف مدى الحياة' }
};

const LEGADO_SUFIXOS = {
  'Vida interrompida': { 'pt-PT': 'Vida interrompida', es: 'Vida interrumpida', en: 'Life cut short', it: 'Vita spezzata', de: 'Jäh beendetes Leben', fr: 'Vie brisée', nl: 'Leven afgebroken', tr: 'Yarım kalan hayat', ja: '断たれた人生', ar: 'حياة انقطعت' },
  'Eternizado em campo': { 'pt-PT': 'Eternizado em campo', es: 'Eternizado en el campo', en: 'Immortalized on the pitch', it: 'Eternato sul campo', de: 'Auf dem Platz unvergessen', fr: 'Éternisé sur le terrain', nl: 'Vereeuwigd op het veld', tr: 'Sahada ölümsüzleşti', ja: 'ピッチに永遠に刻まれた', ar: 'خالد في الملاعب' },
  'Interrompido pelo coração': { 'pt-PT': 'Interrompido pelo coração', es: 'Interrumpido por el corazón', en: 'Cut short by heart condition', it: 'Interrotto dal cuore', de: 'Vom Herzen gestoppt', fr: 'Arrêté par le cœur', nl: 'Gestopt door hartprobleem', tr: 'Kalp nedeniyle yarım kaldı', ja: '心臓の病で中断', ar: 'أوقفته أزمة قلبية' },
  'Aposentadoria médica': { 'pt-PT': 'Retirada médica', es: 'Retiro médico', en: 'Medical retirement', it: 'Ritiro medico', de: 'Medizinischer Rücktritt', fr: 'Retraite médicale', nl: 'Medisch pensioen', tr: 'Tıbbi emeklilik', ja: '医学的引退', ar: 'اعتزال طبي' }
};

const COMPETICOES_TRAD = {
  'Liga dos Campeões': { 'pt-PT': 'Liga dos Campeões', es: 'Liga de Campeones', en: 'UEFA Champions League', it: 'UEFA Champions League', de: 'UEFA Champions League', fr: 'Ligue des champions', nl: 'UEFA Champions League', tr: 'UEFA Şampiyonlar Ligi', ja: 'UEFAチャンピオンズリーグ', ar: 'دوري أبطال أوروبا' },
  'Liga Europa': { 'pt-PT': 'Liga Europa', es: 'Liga Europa', en: 'UEFA Europa League', it: 'UEFA Europa League', de: 'UEFA Europa League', fr: 'Ligue Europa', nl: 'UEFA Europa League', tr: 'UEFA Avrupa Ligi', ja: 'UEFAヨーロッパリーグ', ar: 'الدوري الأوروبي' },
  'Liga Conferência': { 'pt-PT': 'Liga Conferência', es: 'Liga Conferencia', en: 'UEFA Conference League', it: 'UEFA Conference League', de: 'UEFA Conference League', fr: 'Ligue Conférence', nl: 'UEFA Conference League', tr: 'UEFA Konferans Ligi', ja: 'UEFAカンファレンスリーグ', ar: 'دوري المؤتمر الأوروبي' },
  'Supercopa da UEFA': { 'pt-PT': 'Supertaça Europeia', es: 'Supercopa de la UEFA', en: 'UEFA Super Cup', it: 'Supercoppa UEFA', de: 'UEFA-Supercup', fr: 'Supercoupe de l\'UEFA', nl: 'UEFA Super Cup', tr: 'UEFA Süper Kupası', ja: 'UEFAスーパーカップ', ar: 'كأس السوبر الأوروبي' },
  'Copa Libertadores': { es: 'Copa Libertadores', en: 'Copa Libertadores', it: 'Copa Libertadores', de: 'Copa Libertadores', fr: 'Copa Libertadores', nl: 'Copa Libertadores', tr: 'Copa Libertadores', ja: 'コパ・リベルタドーレス', ar: 'كوبا ليبرتادوريس' },
  'Copa Sul-Americana': { es: 'Copa Sudamericana', en: 'Copa Sudamericana', it: 'Copa Sudamericana', de: 'Copa Sudamericana', fr: 'Copa Sudamericana', nl: 'Copa Sudamericana', tr: 'Copa Sudamericana', ja: 'コパ・スダメリカーナ', ar: 'كوبا سودأمريكانا' },
  'Recopa Sul-Americana': { es: 'Recopa Sudamericana', en: 'Recopa Sudamericana', it: 'Recopa Sudamericana', de: 'Recopa Sudamericana', fr: 'Recopa Sudamericana', nl: 'Recopa Sudamericana', tr: 'Recopa Sudamericana', ja: 'レコパ・スダメリカーナ', ar: 'ريكوبا سودأمريكانا' },
  'Copa dos Campeões da Concacaf': { es: 'Copa de Campeones de la Concacaf', en: 'Concacaf Champions Cup', it: 'Concacaf Champions Cup', de: 'CONCACAF Champions Cup', fr: 'Coupe des champions de la Concacaf', nl: 'CONCACAF Champions Cup', tr: 'CONCACAF Şampiyonlar Kupası', ja: 'CONCACAFチャンピオンズカップ', ar: 'كأس أبطال الكونكاكاف' },
  'Liga dos Campeões da Ásia Elite': { es: 'Liga de Campeones de Élite de la AFC', en: 'AFC Champions League Elite', it: 'AFC Champions League Elite', de: 'AFC Champions League Elite', fr: 'Ligue des champions Élite de l\'AFC', nl: 'AFC Champions League Elite', tr: 'AFC Şampiyonlar Ligi Elit', ja: 'AFCチャンピオンズリーグエリート', ar: 'دوري أبطال آسيا للنخبة' },
  'Copa do Mundo de Clubes': { 'pt-PT': 'Mundial de Clubes', es: 'Mundial de Clubes', en: 'FIFA Club World Cup', it: 'Mondiale per Club', de: 'FIFA-Klub-Weltmeisterschaft', fr: 'Coupe du monde des clubs', nl: 'WK voor clubs', tr: 'FIFA Kulüpler Dünya Kupası', ja: 'FIFAクラブワールドカップ', ar: 'كأس العالم للأندية' },
  'Copa Intercontinental': { 'pt-PT': 'Taça Intercontinental', es: 'Copa Intercontinental', en: 'Intercontinental Cup', it: 'Coppa Intercontinentale', de: 'Interkontinental-Pokal', fr: 'Coupe intercontinentale', nl: 'Intercontinental Cup', tr: 'Kıtalararası Kupa', ja: 'インターコンチネンタルカップ', ar: 'كأس القارات للأندية' },
  'Copa África-Ásia-Pacífico': { 'pt-PT': 'Taça África-Ásia-Pacífico', es: 'Copa África-Asia-Pacífico', en: 'African-Asian-Pacific Cup', it: 'Coppa Africa-Asia-Pacifico', de: 'Afrika-Asien-Pazifik-Pokal', fr: 'Coupe Afrique-Asie-Pacifique', nl: 'Afrika-Azië-Pacific Cup', tr: 'Afrika-Asya-Pasifik Kupası', ja: 'アフリカ・アジア・パシフィックカップ', ar: 'كأس أفريقيا وآسيا والمحيط الهادئ' },
  'Dérbi das Américas': { 'pt-PT': 'Dérbi das Américas', es: 'Derbi de las Américas', en: 'Derby of the Americas', it: 'Derby delle Americhe', de: 'Derby of the Americas', fr: 'Derby des Amériques', nl: 'Derby van de Amerika\'s', tr: 'Amerika Derbisi', ja: 'ダービー・オブ・ジ・アメリカス', ar: 'ديربي الأمريكتين' },
  'Copa Challenger': { 'pt-PT': 'Taça Challenger', es: 'Copa Challenger', en: 'Challenger Cup', it: 'Coppa Challenger', de: 'Challenger Cup', fr: 'Coupe Challenger', nl: 'Challenger Cup', tr: 'Challenger Kupası', ja: 'チャレンジャーカップ', ar: 'كأس التحدي' },
  'Copa do Mundo': { 'pt-PT': 'Campeonato do Mundo', es: 'Copa del Mundo', en: 'FIFA World Cup', it: 'Coppa del Mondo', de: 'Fußball-Weltmeisterschaft', fr: 'Coupe du monde', nl: 'WK Voetbal', tr: 'FIFA Dünya Kupası', ja: 'FIFAワールドカップ', ar: 'كأس العالم' },
  'Copa do Mundo Sub-20': { 'pt-PT': 'Mundial Sub-20', es: 'Mundial Sub-20', en: 'U-20 World Cup', it: 'Mondiale Under-20', de: 'U-20-Weltmeisterschaft', fr: 'Coupe du monde U20', nl: 'WK Onder-20', tr: 'U-20 Dünya Kupası', ja: 'U-20ワールドカップ', ar: 'كأس العالم تحت 20 سنة' },
  'Jogos Olímpicos': { es: 'Juegos Olímpicos', en: 'Olympic Games', it: 'Giochi Olimpici', de: 'Olympische Spiele', fr: 'Jeux Olympiques', nl: 'Olympische Spelen', tr: 'Olimpiyat Oyunları', ja: 'オリンピック', ar: 'الألعاب الأولمبية' },
  'Eurocopa': { 'pt-PT': 'Campeonato Europeu', es: 'Eurocopa', en: 'UEFA Euro', it: 'Campionato Europeo', de: 'Europameisterschaft', fr: 'Euro', nl: 'EK Voetbal', tr: 'Avrupa Şampiyonası', ja: 'UEFAユーロ', ar: 'كأس أمم أوروبا' },
  'Copa América': { es: 'Copa América', en: 'Copa América', it: 'Copa América', de: 'Copa América', fr: 'Copa América', nl: 'Copa América', tr: 'Copa América', ja: 'コパ・アメリカ', ar: 'كوبا أمريكا' },
  'Copa Africana de Nações': { 'pt-PT': 'Taça das Nações Africanas', es: 'Copa Africana de Naciones', en: 'Africa Cup of Nations', it: 'Coppa d\'Africa', de: 'Afrika-Cup', fr: 'Coupe d\'Afrique des nations', nl: 'Afrika Cup', tr: 'Afrika Uluslar Kupası', ja: 'アフリカネイションズカップ', ar: 'كأس الأمم الأفريقية' },
  'Copa da Ásia': { 'pt-PT': 'Taça da Ásia', es: 'Copa Asiática', en: 'AFC Asian Cup', it: 'Coppa d\'Asia', de: 'Asienmeisterschaft', fr: 'Coupe d\'Asie', nl: 'Azië Cup', tr: 'Asya Kupası', ja: 'AFCアジアカップ', ar: 'كأس آسيا' },
  'Amistoso internacional': { 'pt-PT': 'Jogo particular internacional', es: 'Amistoso internacional', en: 'International friendly', it: 'Amichevole internazionale', de: 'Länderspiel', fr: 'Match amical international', nl: 'Oefeninterland', tr: 'Uluslararası hazırlık maçı', ja: '国際親善試合', ar: 'مباراة دولية ودية' },
  'Copa Ouro': { 'pt-PT': 'Taça Ouro', es: 'Copa Oro', en: 'CONCACAF Gold Cup', it: 'Gold Cup', de: 'Gold Cup', fr: 'Gold Cup', nl: 'Gold Cup', tr: 'Altın Kupa', ja: 'ゴールドカップ', ar: 'الكأس الذهبية' },
  'Copa do Brasil': { 'pt-PT': 'Taça do Brasil', es: 'Copa de Brasil', en: 'Copa do Brasil', it: 'Coppa del Brasile', de: 'Copa do Brasil', fr: 'Coupe du Brésil', nl: 'Copa do Brasil', tr: 'Brezilya Kupası', ja: 'コパ・ド・ブラジル', ar: 'كأس البرازيل' },
  'Copa da Inglaterra (FA Cup)': { 'pt-PT': 'Taça de Inglaterra (FA Cup)', es: 'FA Cup', en: 'FA Cup', it: 'FA Cup', de: 'FA Cup', fr: 'FA Cup', nl: 'FA Cup', tr: 'FA Cup', ja: 'FAカップ', ar: 'كأس الاتحاد الإنجليزي' },
  'Copa do Rei': { 'pt-PT': 'Taça do Rei', es: 'Copa del Rey', en: 'Copa del Rey', it: 'Coppa del Re', de: 'Copa del Rey', fr: 'Coupe du Roi', nl: 'Copa del Rey', tr: 'İspanya Kral Kupası', ja: 'コパ・デル・レイ', ar: 'كأس ملك إسبانيا' },
  'Copa da Itália': { 'pt-PT': 'Taça de Itália', es: 'Copa Italia', en: 'Coppa Italia', it: 'Coppa Italia', de: 'Coppa Italia', fr: 'Coupe d\'Italie', nl: 'Coppa Italia', tr: 'İtalya Kupası', ja: 'コッパ・イタリア', ar: 'كأس إيطاليا' },
  'Copa da Alemanha (DFB-Pokal)': { 'pt-PT': 'Taça da Alemanha (DFB-Pokal)', es: 'Copa de Alemania (DFB-Pokal)', en: 'DFB-Pokal', it: 'Coppa di Germania (DFB-Pokal)', de: 'DFB-Pokal', fr: 'Coupe d\'Allemagne', nl: 'DFB-Pokal', tr: 'Almanya Kupası (DFB-Pokal)', ja: 'DFBポカール', ar: 'كأس ألمانيا' },
  'Copa da França': { 'pt-PT': 'Taça de França', es: 'Copa de Francia', en: 'Coupe de France', it: 'Coppa di Francia', de: 'Coupe de France', fr: 'Coupe de France', nl: 'Coupe de France', tr: 'Fransa Kupası', ja: 'クープ・ドゥ・フランス', ar: 'كأس فرنسا' },
  'Copa da Holanda (KNVB)': { 'pt-PT': 'Taça dos Países Baixos', es: 'Copa de los Países Bajos', en: 'KNVB Cup', it: 'Coppa d\'Olanda', de: 'KNVB-Pokal', fr: 'Coupe des Pays-Bas', nl: 'KNVB Beker', tr: 'Hollanda Kupası', ja: 'KNVBカップ', ar: 'كأس هولندا' },
  'Copa da Turquia': { 'pt-PT': 'Taça da Turquia', es: 'Copa de Turquía', en: 'Turkish Cup', it: 'Coppa di Turchia', de: 'Türkischer Pokal', fr: 'Coupe de Turquie', nl: 'Turkse Beker', tr: 'Türkiye Kupası', ja: 'トルコカップ', ar: 'كأس تركيا' },
  'Copa do Rei Saudita': { 'pt-PT': 'Taça do Rei Saudita', es: 'Copa del Rey de Campeones', en: 'King\'s Cup', it: 'Coppa del Re Saudita', de: 'King\'s Cup', fr: 'Coupe du Roi d\'Arabie saoudite', nl: 'Saudi King\'s Cup', tr: 'Suudi Kral Kupası', ja: 'サウジ国王杯', ar: 'كأس خادم الحرمين الشريفين' },
  'Copa do Imperador': { 'pt-PT': 'Taça do Imperador', es: 'Copa del Emperador', en: 'Emperor\'s Cup', it: 'Coppa dell\'Imperatore', de: 'Kaiserpokal', fr: 'Coupe de l\'Empereur', nl: 'Keizerbeker', tr: 'İmparatorluk Kupası', ja: '天皇杯', ar: 'كأس الإمبراطور' },
  'Liga Profissional Saudita': { es: 'Liga Profesional Saudí', en: 'Saudi Pro League', it: 'Saudi Pro League', de: 'Saudi Pro League', fr: 'Saudi Pro League', nl: 'Saudi Pro League', tr: 'Suudi Pro Ligi', ja: 'サウジ・プロリーグ', ar: 'دوري روشن السعودي' },
  'Bola de Ouro (Ballon d\'Or)': { es: 'Balón de Oro (Ballon d\'Or)', en: 'Ballon d\'Or', it: 'Pallone d\'Oro', de: 'Ballon d\'Or', fr: 'Ballon d\'Or', nl: 'Ballon d\'Or', tr: 'Ballon d\'Or', ja: 'バロンドール', ar: 'الكرة الذهبية' },
  'Chuteira de Ouro Europeia': { 'pt-PT': 'Bota de Ouro Europeia', es: 'Bota de Oro Europea', en: 'European Golden Shoe', it: 'Scarpa d\'Oro Europea', de: 'Goldener Schuh Europas', fr: 'Soulier d\'or européen', nl: 'Europese Gouden Schoen', tr: 'Avrupa Altın Ayakkabı', ja: 'ヨーロッパ・ゴールデンシュー', ar: 'الحذاء الذهبي الأوروبي' },
  'Seleção do Ano (FIFPRO World 11)': { es: 'Once Ideal (FIFPRO World 11)', en: 'FIFPRO World 11', it: 'FIFPRO World 11', de: 'FIFPRO World 11', fr: 'FIFPRO World 11', nl: 'FIFPRO World 11', tr: 'FIFPRO Yılın 11\'i', ja: 'FIFPROワールド11', ar: 'تشكيلة العالم FIFPRO' },
  'Prêmio Puskás (gol mais bonito do ano)': { 'pt-PT': 'Prémio Puskás', es: 'Premio Puskás', en: 'FIFA Puskás Award', it: 'Premio Puskás', de: 'FIFA-Puskás-Preis', fr: 'Prix Puskás', nl: 'FIFA Puskás Award', tr: 'FIFA Puskás Ödülü', ja: 'FIFAプスカシュ賞', ar: 'جائزة بوشكاش' },
  'Troféu Yashin (melhor goleiro do mundo)': { 'pt-PT': 'Troféu Yashin', es: 'Trofeo Yashin', en: 'Yashin Trophy', it: 'Trofeo Yashin', de: 'Jaschin-Trophäe', fr: 'Trophée Yachine', nl: 'Jasjin Trofee', tr: 'Yashin Ödülü', ja: 'ヤシン・トロフィー', ar: 'جائزة ياشين' },
  'Troféu Kopa (melhor jovem do mundo)': { es: 'Trofeo Kopa', en: 'Kopa Trophy', it: 'Trofeo Kopa', de: 'Kopa-Trophäe', fr: 'Trophée Kopa', nl: 'Kopa Trofee', tr: 'Kopa Ödülü', ja: 'コパ・トロフィー', ar: 'جائزة كوبا' }
};

const PREFIXOS_PREMIO = {
  'Artilheiro: ': { 'pt-PT': 'Melhor marcador: ', es: 'Goleador: ', en: 'Top Scorer: ', it: 'Capocannoniere: ', de: 'Torschützenkönig: ', fr: 'Meilleur buteur : ', nl: 'Topscorer: ', tr: 'Gol Kralı: ', ja: '得点王: ', ar: 'الهداف: ' },
  'Artilheiro da ': { 'pt-PT': 'Melhor marcador: ', es: 'Goleador: ', en: 'Top Scorer: ', it: 'Capocannoniere: ', de: 'Torschützenkönig: ', fr: 'Meilleur buteur : ', nl: 'Topscorer: ', tr: 'Gol Kralı: ', ja: '得点王: ', ar: 'الهداف: ' },
  'Líder de assistências: ': { 'pt-PT': 'Rei das assistências: ', es: 'Líder de asistencias: ', en: 'Top Assister: ', it: 'Miglior assistman: ', de: 'Top-Vorlagengeber: ', fr: 'Meilleur passeur : ', nl: 'Assistkoning: ', tr: 'Asist Kralı: ', ja: 'アシスト王: ', ar: 'صانع الأهداف الأول: ' },
  'Luva de Ouro: ': { es: 'Guante de Oro: ', en: 'Golden Glove: ', it: 'Guanto d\'Oro: ', de: 'Goldener Handschuh: ', fr: 'Gant d\'Or : ', nl: 'Gouden Handschoen: ', tr: 'Altın Eldiven: ', ja: 'ゴールデングローブ: ', ar: 'القفاز الذهبي: ' },
  'Revelação: ': { es: 'Revelación: ', en: 'Young Player: ', it: 'Rivelazione: ', de: 'Newcomer: ', fr: 'Révélation : ', nl: 'Talent van het Jaar: ', tr: 'Yılın Genç Oyuncusu: ', ja: '最優秀若手賞: ', ar: 'أفضل لاعب شاب: ' }
};

const FASES_TRAD = {
  'Campeão': { es: 'Campeón', en: 'Champion', it: 'Campione', de: 'Meister', fr: 'Champion', nl: 'Kampioen', tr: 'Şampiyon', ja: '優勝', ar: 'البطل' },
  'Campeão (sem jogar)': { es: 'Campeón (sin jugar)', en: 'Champion (unused)', it: 'Campione (0 pres.)', de: 'Meister (ohne Einsatz)', fr: 'Champion (non utilisé)', nl: 'Kampioen (geen duels)', tr: 'Şampiyon (oynamadı)', ja: '優勝（出場なし）', ar: 'البطل (دون مشاركة)' },
  'Vice': { es: 'Subcampeón', en: 'Runner-up', it: 'Finalista', de: 'Finalist', fr: 'Finaliste', nl: 'Runner-up', tr: 'İkinci', ja: '準優勝', ar: 'الوصيف' },
  'Final': { es: 'Final', en: 'Final', it: 'Finale', de: 'Finale', fr: 'Finale', nl: 'Finale', tr: 'Final', ja: '決勝', ar: 'النهائي' },
  'Semifinal': { es: 'Semifinal', en: 'Semi-finals', it: 'Semifinale', de: 'Halbfinale', fr: 'Demi-finale', nl: 'Halve finale', tr: 'Yarı final', ja: 'ベスト4', ar: 'نصف النهائي' },
  'Quartas': { 'pt-PT': 'Quartos', es: 'Cuartos', en: 'Quarter-finals', it: 'Quarti', de: 'Viertelfinale', fr: 'Quarts', nl: 'Kwartfinale', tr: 'Çeyrek final', ja: 'ベスト8', ar: 'ربع النهائي' },
  'Oitavas': { 'pt-PT': 'Oitavos', es: 'Octavos', en: 'Round of 16', it: 'Ottavi', de: 'Achtelfinale', fr: 'Huitièmes', nl: 'Achtste finale', tr: 'Son 16', ja: 'ベスト16', ar: 'دور الـ16' },
  '1ª fase': { es: '1.ª ronda', en: '1st round', it: '1º turno', de: '1. Runde', fr: '1er tour', nl: '1e ronde', tr: '1. tur', ja: '1回戦', ar: 'الدور الأول' },
  'Fase de grupos': { es: 'Fase de grupos', en: 'Group stage', it: 'Fase a gironi', de: 'Gruppenphase', fr: 'Phase de groupes', nl: 'Groepsfase', tr: 'Grup aşaması', ja: 'グループステージ', ar: 'دور المجموعات' },
  'Em andamento': { es: 'En curso', en: 'In progress', it: 'In corso', de: 'Laufend', fr: 'En cours', nl: 'Lopend', tr: 'Devam ediyor', ja: '進行中', ar: 'جارٍ' },
  'Não se classificou': { 'pt-PT': 'Não se qualificou', es: 'No clasificó', en: 'Did not qualify', it: 'Non qualificato', de: 'Nicht qualifiziert', fr: 'Non qualifié', nl: 'Niet geplaatst', tr: 'Katılamadı', ja: '予選敗退', ar: 'لم يتأهل' },
  '1º semestre': { es: '1.er semestre', en: '1st half', it: '1º semestre', de: 'Hinrunde', fr: '1er semestre', nl: '1e helft', tr: '1. yarı', ja: '前半戦', ar: 'النصف الأول' }
};
