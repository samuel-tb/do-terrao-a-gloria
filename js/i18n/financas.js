// =====================================================================
// TRADUÇÕES DE FINANÇAS (CATEGORIAS & ITENS)
// =====================================================================
const FINANCAS_CAT_TRAD = {
  staff: {
    'pt-BR': { nome: 'Staff & Performance', sub: 'Equipe particular que protege seu corpo, acelera sua evolução e abre portas' },
    'pt-PT': { nome: 'Staff & Performance', sub: 'Equipa particular que protege o corpo, acelera a evolução e abre portas' },
    es: { nome: 'Staff y Rendimiento', sub: 'Equipo privado que cuida tu físico, acelera tu mejora y abre puertas' },
    en: { nome: 'Staff & Performance', sub: 'Private team protecting your body, speeding up growth and opening doors' },
    it: { nome: 'Staff e Performance', sub: 'Team privato che protegge il fisico, accelera la crescita e apre porte' },
    de: { nome: 'Stab & Leistung', sub: 'Privates Team für Gesundheit, schnellere Entwicklung und bessere Deals' },
    fr: { nome: 'Staff & Performance', sub: 'Équipe privée qui protège votre corps, accélère vos progrès et ouvre des portes' },
    nl: { nome: 'Staf & Prestaties', sub: 'Privéteam dat je lichaam beschermt, groei versnelt en deuren opent' },
    tr: { nome: 'Ekip ve Performans', sub: 'Vücudunu koruyan, gelişimini hızlandıran ve kapılar açan özel ekip' },
    ja: { nome: 'スタッフ＆強化', sub: '怪我を防ぎ、成長とキャリア交渉を後押しする専属チーム' },
    ar: { nome: 'الطاقم والأداء', sub: 'فريق خاص يحمي لياقتك ويسرّع تطورك ويفتح لك الأبواب' }
  },
  patrimonio: {
    'pt-BR': { nome: 'Patrimônio & Estilo de Vida', sub: 'Da casa pra família aos luxos de estrela mundial' },
    'pt-PT': { nome: 'Património & Estilo de Vida', sub: 'Da casa para a família aos luxos de estrela mundial' },
    es: { nome: 'Patrimonio y Estilo de Vida', sub: 'De la casa familiar a los lujos de una estrella mundial' },
    en: { nome: 'Wealth & Lifestyle', sub: 'From a family home to world-class star luxuries' },
    it: { nome: 'Patrimonio e Stile di Vita', sub: 'Dalla casa per la famiglia ai lussi da stella mondiale' },
    de: { nome: 'Besitz & Lebensstil', sub: 'Vom Haus für die Familie bis zum Weltstar-Luxus' },
    fr: { nome: 'Patrimoine & Style de Vie', sub: 'De la maison familiale aux luxes d\'une star mondiale' },
    nl: { nome: 'Bezit & Levensstijl', sub: 'Van een huis voor je familie tot luxe van wereldklasse' },
    tr: { nome: 'Servet ve Yaşam Tarzı', sub: 'Aile evinden dünya yıldızı lükslerine' },
    ja: { nome: '資産＆ライフスタイル', sub: '家族のためのマイホームから世界的スターの豪邸まで' },
    ar: { nome: 'الممتلكات ونمط الحياة', sub: 'من منزل العائلة إلى رفاهية نجوم العالم' }
  },
  negocios: {
    'pt-BR': { nome: 'Negócios & Investimentos', sub: 'Renda passiva, investimentos de risco e gestão fora das quatro linhas' },
    'pt-PT': { nome: 'Negócios & Investimentos', sub: 'Rendimento passivo, investimentos de risco e gestão fora de campo' },
    es: { nome: 'Negocios e Inversiones', sub: 'Ingresos pasivos, inversiones de riesgo y gestión fuera del campo' },
    en: { nome: 'Business & Investments', sub: 'Passive income, risky ventures and off-pitch management' },
    it: { nome: 'Affari e Investimenti', sub: 'Rendite passive, investimenti di rischio e gestione fuori dal campo' },
    de: { nome: 'Geschäfte & Investments', sub: 'Passives Einkommen, Risikokapital und Management abseits des Platzes' },
    fr: { nome: 'Affaires & Investissements', sub: 'Revenus passifs, placements risqués et gestion hors terrain' },
    nl: { nome: 'Zaken & Investeringen', sub: 'Passief inkomen, risicovolle kansen en ondernemen naast het veld' },
    tr: { nome: 'İş ve Yatırımlar', sub: 'Pasif gelir, riskli yatırımlar ve saha dışı girişimler' },
    ja: { nome: 'ビジネス＆投資', sub: '不労所得、ハイリスク投資、クラブ経営などの事業展開' },
    ar: { nome: 'الأعمال والاستثمارات', sub: 'دخل سلبي واستثمارات متنوعة وإدارة أعمال خارج الملعب' }
  },
  legado: {
    'pt-BR': { nome: 'Raízes & Legado', sub: 'Projetos que devolvem pro bairro e eternizam seu nome fora de campo' },
    'pt-PT': { nome: 'Raízes & Legado', sub: 'Projetos que retribuem ao bairro e eternizam o teu nome fora de campo' },
    es: { nome: 'Raíces y Legado', sub: 'Proyectos que devuelven al barrio y eternizan tu nombre fuera del campo' },
    en: { nome: 'Roots & Legacy', sub: 'Projects giving back to your community and cementing your off-pitch name' },
    it: { nome: 'Radici ed Eredità', sub: 'Progetti per il quartiere che rendono eterno il tuo nome fuori dal campo' },
    de: { nome: 'Wurzeln & Vermächtnis', sub: 'Projekte für deine Heimat, die deinen Namen unsterblich machen' },
    fr: { nome: 'Racines & Héritage', sub: 'Projets pour votre quartier qui inscrivent votre nom dans l\'histoire' },
    nl: { nome: 'Wortels & Nalatenschap', sub: 'Projecten voor je wijk die jouw naam vereeuwigen buiten het veld' },
    tr: { nome: 'Kökler ve Miras', sub: 'Mahallene geri veren ve adını saha dışında ölümsüzleştiren projeler' },
    ja: { nome: 'ルーツ＆レガシー', sub: '地元への恩返しとピッチ外での名声を永遠に残す活動' },
    ar: { nome: 'الجذور والإرث', sub: 'مشاريع ترد الجميل للحي وتخلّد اسمك خارج الملعب' }
  }
};

const FINANCAS_RISCO_TRAD = {
  'Baixo risco': { es: 'Bajo riesgo', en: 'Low risk', it: 'Basso rischio', de: 'Geringes Risiko', fr: 'Risque faible', nl: 'Laag risico', tr: 'Düşük risk', ja: '低リスク', ar: 'مخاطرة منخفضة' },
  'Risco baixo': { es: 'Riesgo bajo', en: 'Low risk', it: 'Rischio basso', de: 'Geringes Risiko', fr: 'Risque faible', nl: 'Laag risico', tr: 'Düşük risk', ja: '低リスク', ar: 'مخاطرة منخفضة' },
  'Risco moderado': { es: 'Riesgo moderado', en: 'Moderate risk', it: 'Rischio moderato', de: 'Mittleres Risiko', fr: 'Risque modéré', nl: 'Gemiddeld risico', tr: 'Orta risk', ja: '中リスク', ar: 'مخاطرة متوسطة' },
  'Alto risco': { es: 'Alto riesgo', en: 'High risk', it: 'Alto rischio', de: 'Hohes Risiko', fr: 'Risque élevé', nl: 'Hoog risico', tr: 'Yüksek risk', ja: '高リスク', ar: 'مخاطرة عالية' },
  'Depende da mídia': { 'pt-PT': 'Depende da imprensa', es: 'Depende de la prensa', en: 'Media-driven', it: 'Dipende dai media', de: 'Medienabhängig', fr: 'Dépend des médias', nl: 'Media-afhankelijk', tr: 'Medyaya bağlı', ja: '知名度連動', ar: 'يعتمد على الإعلام' },
  'Risco moderado-alto': { es: 'Riesgo medio-alto', en: 'Medium-high risk', it: 'Rischio medio-alto', de: 'Mittelhohes Risiko', fr: 'Risque modéré-élevé', nl: 'Middel-hoog risico', tr: 'Orta-yüksek risk', ja: '中高リスク', ar: 'مخاطرة متوسطة-عالية' }
};

const FINANCAS_ITENS_TRAD = {
  fisio: {
    es: ['Fisioterapeuta Privado', 'Sesiones diarias de prevención muscular y recuperación pospartido.'],
    en: ['Private Physiotherapist', 'Daily injury prevention and post-match muscle recovery.'],
    it: ['Fisioterapista Privato', 'Sedute quotidiane di prevenzione muscolare e recupero.'],
    de: ['Privater Physiotherapeut', 'Tägliche Muskelprävention und Regeneration nach dem Spiel.'],
    fr: ['Kinésithérapeute Privé', 'Séances quotidiennes de prévention et de récupération.'],
    nl: ['Privé-fysiotherapeut', 'Dagelijkse blessurepreventie en spierherstel.'],
    tr: ['Özel Fizyoterapist', 'Günlük kas koruma ve maç sonrası toparlanma seansları.'],
    ja: ['専属フィジオセラピスト', '日々の怪我予防と試合後の筋肉リカバリー。'],
    ar: ['أخصائي علاج طبيعي خاص', 'جلسات يومية للوقاية العضلية والاستشفاء بعد المباريات.']
  },
  nutri: {
    es: ['Nutricionista y Chef', 'Dieta a medida para energía, peso ideal y recuperación rápida.'],
    en: ['Nutritionist & Private Chef', 'Tailored meal plans for peak energy and fast recovery.'],
    it: ['Nutrizionista e Chef', 'Dieta su misura per energia, forma ideale e recupero rapido.'],
    de: ['Ernährungsberater & Koch', 'Maßgeschneiderte Ernährung für Energie und schnelle Erholung.'],
    fr: ['Nutritionniste & Chef', 'Menus sur mesure pour l\'énergie et une récupération rapide.'],
    nl: ['Voedingsdeskundige & Chef', 'Menu op maat voor energie, ideaal gewicht en snel herstel.'],
    tr: ['Beslenme Uzmanı ve Şef', 'Enerji, ideal kilo ve hızlı toparlanma için özel menü.'],
    ja: ['専属栄養士＆シェフ', '最適なコンディションと疲労回復のための専用メニュー。'],
    ar: ['أخصائي تغذية وطاهٍ خاص', 'نظام غذائي مخصص للطاقة والوزن المثالي والاستشفاء السريع.']
  },
  psico: {
    es: ['Psicólogo Deportivo', 'Fortaleza mental para clásicos, críticas y presión.'],
    en: ['Sports Psychologist', 'Mental resilience for derbies, criticism and pressure.'],
    it: ['Psicologo Sportivo', 'Solidità mentale per derby, critiche e pressione.'],
    de: ['Sportpsychologe', 'Mentale Stärke für Derbys, Kritik und Drucksituationen.'],
    fr: ['Psychologue du Sport', 'Solidité mentale face aux derbys, critiques et pression.'],
    nl: ['Sportpsycholoog', 'Mentale weerbaarheid voor topduels, kritiek en druk.'],
    tr: ['Spor Psikoloğu', 'Derbi baskısı, eleştiriler ve iniş çıkışlar için zihinsel destek.'],
    ja: ['スポーツ心理学者', 'ダービーの重圧や批判に負けないメンタル強化。'],
    ar: ['أخصائي نفسي رياضي', 'صلابة ذهنية لمواجهة ضغوط المباريات الكبرى والانتقادات.']
  },
  personal: {
    es: ['Preparador y Analista Táctico', 'Entrenamiento individual y análisis en video de rivales.'],
    en: ['Personal Coach & Video Analyst', 'Individual drills and tactical video breakdown.'],
    it: ['Personal Trainer e Match Analyst', 'Allenamenti individuali e analisi video dei rivali.'],
    de: ['Personal- & Taktiktrainer', 'Einzeltraining und Videoanalyse deiner Spiele und Gegner.'],
    fr: ['Coach Perso & Analyste Vidéo', 'Séances individuelles et analyse vidéo tactique.'],
    nl: ['Personal Trainer & Videoanalist', 'Individuele training en tactische videoanalyse.'],
    tr: ['Kişisel Antrenör ve Taktik Analist', 'Bireysel idmanlar ve maç/rakip video analizleri.'],
    ja: ['パーソナルコーチ＆分析官', '個別トレーニングと試合・対戦相手の映像分析。'],
    ar: ['مدرب شخصي ومحلل تكتيكي', 'تدريبات فردية وتحليل فيديو لمبارياتك ومنافسيك.']
  },
  assessoria: {
    es: ['Agencia de Prensa', 'Gestión de imagen, redes sociales y patrocinios.'],
    en: ['PR & Media Agency', 'Image management, social media and endorsement deals.'],
    it: ['Ufficio Stampa e Immagine', 'Gestione immagine, social media e sponsorizzazioni.'],
    de: ['PR- & Medienagentur', 'Imagemanagement, Social Media und Sponsorenverträge.'],
    fr: ['Agence de Presse & Image', 'Gestion d\'image, réseaux sociaux et sponsors.'],
    nl: ['PR- & Mediabureau', 'Imagobeheer, sociale media en sponsorcontracten.'],
    tr: ['Basın ve İmaj Danışmanlığı', 'İmaj yönetimi, sosyal medya ve sponsorluk görüşmeleri.'],
    ja: ['広報・PRエージェンシー', 'イメージ戦略、SNS運用、スポンサー交渉。'],
    ar: ['وكالة علاقات عامة وإعلام', 'إدارة الصورة الذهنية ومنصات التواصل وعقود الرعاية.']
  },
  empresario: {
    es: ['Superagente de Élite', 'Acceso directo a grandes clubes y fuerza en negociaciones.'],
    en: ['Elite Super-Agent', 'Direct access to top clubs and stronger bargaining power.'],
    it: ['Super-Agente d\'Élite', 'Accesso diretto ai top club e potere negoziale sul mercato.'],
    de: ['Top-Spielerberater', 'Direkter Draht zu Topklubs und starke Verhandlungsposition.'],
    fr: ['Super-Agent d\'Élite', 'Accès direct aux grands clubs et meilleur pouvoir de négociation.'],
    nl: ['Top-zaakwaarnemer', 'Directe lijn met topclubs en sterke onderhandelingspositie.'],
    tr: ['Elit Menajer', 'Dev kulüplere doğrudan erişim ve transfer pazarlığında güç.'],
    ja: ['敏腕スーパーエージェント', 'ビッグクラブへのパイプと移籍交渉での強い発言力。'],
    ar: ['وكيل أعمال نخبوي', 'وصول مباشر لكبرى الأندية وقوة تفاوضية عالية في السوق.']
  },
  hiperbarica: {
    es: ['Cámara Hiperbárica y Lab', 'Recuperación celular avanzada y fisiología de punta.'],
    en: ['Hyperbaric Chamber & Lab', 'Private cellular recovery and cutting-edge sports science.'],
    it: ['Camera Iperbarica e Lab', 'Recupero cellulare avanzato e fisiologia d\'élite.'],
    de: ['Hyperbarkammer & Labor', 'Private Spitzenmedizin für Regeneration und Physiologie.'],
    fr: ['Caisson Hyperbare & Labo', 'Récupération cellulaire et physiologie de pointe à domicile.'],
    nl: ['Hyperbare Kamer & Lab', 'Privéfaciliteit voor topregeneratie en sportwetenschap.'],
    tr: ['Hiperbarik Oda ve Laboratuvar', 'İleri düzey hücresel toparlanma ve spor fizyolojisi tesisi.'],
    ja: ['高圧酸素カプセル＆ラボ', '自宅に最先端の回復設備とスポーツ科学ラボを導入。'],
    ar: ['غرفة ضغط عالٍ ومختبر خاص', 'تقنيات متقدمة للاستشفاء الخلوي وعلوم الرياضة.']
  },
  carro_pop: {
    es: ['Auto Compacto Usado', 'Adiós al autobús para llegar temprano al entrenamiento.'],
    en: ['Used Compact Car', 'No more taking the bus to reach training on time.'],
    it: ['Utilitaria Usata', 'Addio autobus per arrivare presto al centro sportivo.'],
    de: ['Gebrauchter Kleinwagen', 'Endlich unabhängig vom Bus pünktlich beim Training.'],
    fr: ['Citadine d\'Occasion', 'Fini le bus pour arriver tôt à l\'entraînement.'],
    nl: ['Tweedehands Stadsauto', 'Niet meer met de bus naar de training.'],
    tr: ['İkinci El Ekonomik Araç', 'Antrenmana erken gitmek için otobüse veda.'],
    ja: ['中古のコンパクトカー', 'バス通いを卒業して練習場へ快適に通勤。'],
    ar: ['سيارة اقتصادية مستعملة', 'وداعًا للحافلة للوصول مبكرًا إلى التدريبات.']
  },
  casa_familia: {
    es: ['Casa Familiar en el Barrio', 'El primer gran sueño: darle hogar propio a tus padres.'],
    en: ['Family Home', 'The first big dream: buying your parents a home of their own.'],
    it: ['Casa per la Famiglia', 'Il primo grande sogno: comprare casa ai tuoi genitori.'],
    de: ['Haus für die Familie', 'Der erste große Traum: ein eigenes Zuhause für die Eltern.'],
    fr: ['Maison pour la Famille', 'Le premier grand rêve : offrir une maison à ses parents.'],
    nl: ['Huis voor de Familie', 'De eerste grote droom: een eigen huis voor je ouders.'],
    tr: ['Aile İçin Ev', 'İlk büyük hayal: aileni kiradan kurtarmak.'],
    ja: ['家族のためのマイホーム', '最初の大きな夢：両親に自分の家を贈る。'],
    ar: ['منزل للعائلة', 'أول حلم كبير: تأمين بيت ملك لوالديك.']
  },
  suv_luxo: {
    es: ['SUV Importada', 'Comodidad, blindaje y presencia en el estacionamiento del club.'],
    en: ['Luxury Imported SUV', 'Comfort, security and presence in the club car park.'],
    it: ['SUV di Lusso', 'Comfort, sicurezza e presenza nel parcheggio del club.'],
    de: ['Import-Luxus-SUV', 'Komfort, Sicherheit und Auftritt auf dem Klubparkplatz.'],
    fr: ['SUV de Luxe Importé', 'Confort, sécurité et prestige au parking du club.'],
    nl: ['Luxe Geïmporteerde SUV', 'Comfort, veiligheid en uitstraling bij de club.'],
    tr: ['Lüks İthal SUV', 'Konfor, güvenlik ve kulüp otoparkında güçlü duruş.'],
    ja: ['高級輸入SUV', '快適さと安全性、練習場で目を引く存在感。'],
    ar: ['سيارة دفع رباعي فاخرة', 'راحة وأمان وحضور لافت في موقف النادي.']
  },
  apto_alto: {
    es: ['Apartamento de Lujo', 'Ático moderno con gimnasio, vistas y privacidad.'],
    en: ['Luxury Penthouse', 'Modern apartment with private gym, panoramic views and privacy.'],
    it: ['Attico di Lusso', 'Appartamento moderno con palestra, vista e privacy.'],
    de: ['Luxus-Penthouse', 'Modernes Apartment mit Fitnessraum, Ausblick und Privatsphäre.'],
    fr: ['Appartement Haut Standing', 'Penthouse moderne avec salle de sport et intimité.'],
    nl: ['Luxe Penthouse', 'Modern appartement met sportschool, uitzicht en privacy.'],
    tr: ['Lüks Rezidans Dairesi', 'Spor salonlu, manzaralı ve mahremiyet sunan modern daire.'],
    ja: ['高級ペントハウス', 'ジム付き・絶景とプライバシーを備えた高級マンション。'],
    ar: ['شقة فاخرة', 'بنتهاوس حديث بإطلالة بانورامية وخصوصية تامة.']
  },
  supercarro: {
    es: ['Superdeportivo Italiano', 'Un V12 que es noticia cada vez que entra al predio.'],
    en: ['Italian Supercar', 'A V12 engine that makes headlines at the training ground.'],
    it: ['Supercar Italiana', 'Un V12 che fa notizia ogni volta che entra al centro sportivo.'],
    de: ['Italienischer Supersportwagen', 'Ein V12, der auf dem Trainingsgelände für Schlagzeilen sorgt.'],
    fr: ['Supercar Italienne', 'Un moteur V12 qui fait parler dès votre arrivée au centre.'],
    nl: ['Italiaanse Supercar', 'Een V12 die elke dag nieuws is bij het trainingscomplex.'],
    tr: ['İtalyan Süper Spor Araç', 'Tesis kapısından her girişinde gündem olan V12 motor.'],
    ja: ['イタリア製スーパーカー', '練習場に入るたびに話題になるV12マシン。'],
    ar: ['سيارة رياضية إيطالية خارقة', 'محرك V12 يتصدر الأخبار كلما دخلت مقر النادي.']
  },
  mansao: {
    es: ['Mansión Privada', 'Cancha propia, piscina y asado oficial del plantel.'],
    en: ['Private Mansion', 'Private pitch, pool and host of team gatherings.'],
    it: ['Villa Privata', 'Campetto privato, piscina e feste della squadra.'],
    de: ['Luxusvilla', 'Eigener Bolzplatz, Pool und Treffpunkt für das Team.'],
    fr: ['Villa de Luxe', 'Terrain privé, piscine et barbecue officiel de l\'équipe.'],
    nl: ['Privévilla', 'Eigen voetbalveldje, zwembad en team-barbecues.'],
    tr: ['Özel Malikâne', 'Özel saha, havuz ve takım buluşmalarının adresi.'],
    ja: ['プライベート豪邸', '専用ピッチとプール付き、チームメイトが集う大邸宅。'],
    ar: ['قصر خاص', 'ملعب خاص ومسبح ومكان تجمعات الفريق في أيام الراحة.']
  },
  iate: {
    es: ['Yate de Lujo', 'Vacaciones en alta mar y portadas de revista cada verano.'],
    en: ['Luxury Yacht', 'Off-season cruises that make magazine covers every year.'],
    it: ['Yacht di Lusso', 'Vacanze in alto mare da copertina a fine stagione.'],
    de: ['Luxusyacht', 'Urlaub auf hoher See, der jedes Jahr für Schlagzeilen sorgt.'],
    fr: ['Yacht de Luxe', 'Vacances en haute mer qui font la une chaque été.'],
    nl: ['Luxe Jacht', 'Zomervakanties op zee die elk jaar de bladen halen.'],
    tr: ['Lüks Yat', 'Her sezon sonu dergi kapağı olan açık deniz tatilleri.'],
    ja: ['豪華ヨット', '毎オフに雑誌の表紙を飾る洋上バカンス。'],
    ar: ['يخت فاخر', 'عطلات بحرية تتصدر أغلفة المجلات نهاية كل موسم.']
  },
  jatinho: {
    es: ['Jet Privado', 'Menos desgaste en viajes con la selección y total libertad.'],
    en: ['Private Jet', 'Less travel fatigue on international duty and total flexibility.'],
    it: ['Jet Privato', 'Meno stress nei viaggi in nazionale e massima libertà.'],
    de: ['Privatjet', 'Weniger Reisestress bei Länderspielen und maximale Freiheit.'],
    fr: ['Jet Privé', 'Moins de fatigue en sélection et liberté totale de déplacement.'],
    nl: ['Privéjet', 'Minder reisvermoeidheid bij interlands en volledige vrijheid.'],
    tr: ['Özel Jet', 'Millî takım uçuşlarında daha az yorgunluk ve tam özgürlük.'],
    ja: ['プライベートジェット', '代表戦の移動負担を減らし思い通りのスケジュールを実現。'],
    ar: ['طائرة خاصة', 'إرهاق أقل في رحلات المنتخب وحرية كاملة في التنقل.']
  },
  ilha: {
    es: ['Isla Privada', 'Un refugio exclusivo digno de una leyenda mundial.'],
    en: ['Private Island', 'An exclusive retreat worthy of a global football legend.'],
    it: ['Isola Privata', 'Un rifugio esclusivo degno di una leggenda del calcio.'],
    de: ['Privatinsel', 'Ein exklusiver Rückzugsort würdig einer Fußballlegende.'],
    fr: ['Île Privée', 'Un refuge exclusif digne d\'une légende du football.'],
    nl: ['Privé-eiland', 'Een exclusief toevluchtsoord voor een echte voetballegende.'],
    tr: ['Özel Ada', 'Bir futbol efsanesine yakışır benzersiz sığınak.'],
    ja: ['プライベートアイランド', '世界のレジェンドにふさわしい完全な隠れ家。'],
    ar: ['جزيرة خاصة', 'ملاذ حصري يليق بأسطورة من أساطير كرة القدم.']
  },
  renda_fixa: {
    es: ['Cartera de Renta Fija', 'Bonos conservadores con retorno estable y alta liquidez.'],
    en: ['Fixed-Income Portfolio', 'Conservative bonds with steady returns and fast liquidity.'],
    it: ['Portafoglio a Reddito Fisso', 'Titoli sicuri con rendimento stabile e alta liquidità.'],
    de: ['Festverzinsliches Depot', 'Konservative Anleihen mit planbarer Rendite und Liquidität.'],
    fr: ['Portefeuille Revenu Fixe', 'Placements prudents à rendement stable et liquide.'],
    nl: ['Vastrentende Portefeuille', 'Veilige obligaties met stabiel rendement en hoge liquiditeit.'],
    tr: ['Sabit Getirili Portföy', 'Öngörülebilir getiri ve yüksek likidite sunan güvenli yatırım.'],
    ja: ['債券ポートフォリオ', '安定した利回りと高い換金性を持つ堅実投資。'],
    ar: ['محفظة دخل ثابت', 'سندات آمنة بعائد مستقر وسيولة سريعة.']
  },
  imoveis_aluguel: {
    es: ['Inmuebles en Alquiler', 'Locales y pisos que generan renta pasiva cada mes.'],
    en: ['Rental Properties', 'Commercial units and apartments generating monthly income.'],
    it: ['Immobili in Affitto', 'Negozi e appartamenti che generano rendita mensile.'],
    de: ['Mietimmobilien', 'Wohnungen und Gewerbe für monatliches passives Einkommen.'],
    fr: ['Immobilier Locatif', 'Locaux et appartements générant des loyers chaque mois.'],
    nl: ['Huurvastgoed', 'Appartementen en panden voor maandelijks passief inkomen.'],
    tr: ['Kiralık Gayrimenkuller', 'Her ay düzenli pasif gelir getiren daire ve iş yerleri.'],
    ja: ['賃貸不動産', '毎月安定した家賃収入を生む商業・住宅物件。'],
    ar: ['عقارات للإيجار', 'شقق ومحلات تجارية تدر دخلًا شهريًا مستقرًا.']
  },
  barbearia_acad: {
    es: ['Red de Barberías y Gimnasios', 'Franquicias con tu marca en barrios futboleros.'],
    en: ['Barbershop & Gym Chain', 'Franchises carrying your name in football neighbourhoods.'],
    it: ['Catena di Barberie e Palestre', 'Franchising con il tuo marchio nei quartieri popolari.'],
    de: ['Barbershop- & Fitnesskette', 'Franchise-Filialen mit deinem Namen in Fußballvierteln.'],
    fr: ['Chaîne Barbiers & Salles de Sport', 'Franchises à votre image dans les quartiers de foot.'],
    nl: ['Keten van Barbershops & Gyms', 'Franchises met jouw naam in echte voetbalwijken.'],
    tr: ['Berber ve Spor Salonu Zinciri', 'Futbol mahallelerinde senin adını taşıyan şubeler.'],
    ja: ['理髪店＆ジムチェーン', 'あなたのブランドを冠したフランチャイズ展開。'],
    ar: ['سلسلة صالونات ونوادٍ رياضية', 'فروع تجارية تحمل علامتك في الأحياء الشعبية.']
  },
  startup: {
    es: ['Fondo de Startups', 'Apuesta en tecnología y deporte: puede despegar o quebrar.'],
    en: ['Startup Venture Fund', 'Back tech and sports startups: huge upside or total bust.'],
    it: ['Fondo Startup', 'Scommetti su tech e sport: grande crescita o perdita.'],
    de: ['Startup-Fonds', 'Tech- und Sport-Startups: vervielfachen oder scheitern.'],
    fr: ['Fonds de Startups', 'Misez sur la tech et le sport : gros gains ou faillite.'],
    nl: ['Startup-fonds', 'Investeer in tech en sport: kans op klapper of verlies.'],
    tr: ['Startup Fonu', 'Teknoloji ve spor girişimleri: büyük kazanç veya batış riski.'],
    ja: ['スタートアップファンド', 'スポーツ＆テック新興企業へ投資：大化けか損失か。'],
    ar: ['صندوق شركات ناشئة', 'استثمار في التقنية والرياضة بين أرباح ضخمة أو خسارة.']
  },
  marca_propria: {
    es: ['Marca Deportiva Propia', 'Ropa y botas cuyas ventas crecen con tu fama mediática.'],
    en: ['Own Sports Brand', 'Apparel and boots whose revenue scales with your fame.'],
    it: ['Brand Sportivo Proprio', 'Abbigliamento e scarpe che crescono con la tua fama.'],
    de: ['Eigene Sportmarke', 'Kleidung und Schuhe, deren Umsatz mit deinem Ruhm wächst.'],
    fr: ['Propre Marque Sportive', 'Vêtements et crampons dont les ventes suivent votre notoriété.'],
    nl: ['Eigen Sportmerk', 'Kleding en schoenen die meegroeien met jouw bekendheid.'],
    tr: ['Kendi Spor Markan', 'Şöhretinle birlikte geliri katlanan giyim ve krampon serisi.'],
    ja: ['独自スポーツブランド', 'メディア露出に連動して売上が伸びる自社ブランド。'],
    ar: ['علامة رياضية خاصة', 'خط ملابس وأحذية تتضاعف عوائده مع شهرتك الإعلامية.']
  },
  clube_saf: {
    es: ['Comprar un Club Formador', 'Conviértete en dueño de un club: ganancias o déficit anual.'],
    en: ['Buy a Small Club', 'Own a development club: profit from wonderkids or absorb losses.'],
    it: ['Acquista un Piccolo Club', 'Diventa proprietario di un club formatore tra utili e rischi.'],
    de: ['Kleinen Verein kaufen', 'Werde Klubeigentümer: Talente verkaufen oder Defizite tragen.'],
    fr: ['Racheter un Petit Club', 'Devenez propriétaire d\'un club formateur avec gains ou risques.'],
    nl: ['Kleine Club Kopen', 'Word eigenaar van een opleidingsclub met winst of verlies.'],
    tr: ['Küçük Kulüp Satın Al', 'Altyapı kulübü sahibi ol: oyuncu satışından kâr veya zarar riski.'],
    ja: ['育成クラブを買収', 'クラブオーナーに就任：若手売却益か赤字かの経営挑戦。'],
    ar: ['شراء نادٍ صغير', 'امتلك ناديًا لتكوين المواهب بين أرباح البيع ومخاطر العجز.']
  },
  patrocinar_varzea: {
    es: ['Patrocinar Equipo del Barrio', 'Equipaciones y botas para el club donde empezó todo.'],
    en: ['Sponsor Grassroots Team', 'Full kits and boots for the local side where it all began.'],
    it: ['Sponsorizza Squadra di Quartiere', 'Divise e scarpini per il team dove tutto è iniziato.'],
    de: ['Amateurteam sponsern', 'Trikots und Schuhe für den Klub aus deiner Heimat.'],
    fr: ['Sponsoriser le Club du Quartier', 'Maillots et crampons pour l\'équipe de vos débuts.'],
    nl: ['Buurtteam Sponsoren', 'Tenues en schoenen voor de club waar het begon.'],
    tr: ['Mahalle Takımına Sponsor Ol', 'Her şeyin başladığı mahalle takımına forma ve krampon desteği.'],
    ja: ['地元の草サッカーチーム支援', '原点の地元チームへユニフォームとスパイクを寄付。'],
    ar: ['رعاية فريق الحي', 'أطقم وأحذية رياضية للفريق الذي بدأت منه رحلتك.']
  },
  evento_beneficente: {
    es: ['Partido Benéfico de Estrellas', 'Encuentro anual solidario con amigos y afición.'],
    en: ['All-Star Charity Match', 'Annual festive match raising food and funds with fans.'],
    it: ['Partita Benefica delle Stelle', 'Sfida annuale solidale con amici e tifosi.'],
    de: ['Benefizspiel der Stars', 'Jährliches Freundschaftsspiel für den guten Zweck.'],
    fr: ['Match Caritatif des Étoiles', 'Rencontre annuelle solidaire avec amis et supporters.'],
    nl: ['Benefietwedstrijd der Sterren', 'Jaarlijkse liefdadigheidswedstrijd met vrienden en fans.'],
    tr: ['Yıldızlar Yardım Maçı', 'Taraftar ve arkadaşlarla yıllık yardım organizasyonu.'],
    ja: ['チャリティ・オールスター戦', '仲間とファンが集う年に一度の慈善試合。'],
    ar: ['مباراة خيرية للنجوم', 'مباراة احتفالية سنوية لجمع التبرعات بمشاركة الجماهير.']
  },
  reformar_terrao: {
    es: ['Renovar la Cancha del Barrio', 'Césped sintético, focos y vestuarios donde diste tus primeros pasos.'],
    en: ['Rebuild the Old Dirt Pitch', 'Artificial turf, floodlights and changing rooms where you started.'],
    it: ['Riqualifica il Campetto', 'Erba sintetica, luci e spogliatoi dove hai iniziato.'],
    de: ['Den alten Bolzplatz sanieren', 'Kunstrasen, Flutlicht und Kabinen an deinem alten Platz.'],
    fr: ['Rénover le Terrain du Quartier', 'Synthétique, projecteurs et vestiaires sur votre ancien terrain.'],
    nl: ['Het Oude Pleintje Vernieuwen', 'Kunstgras, verlichting en kleedkamers waar je begon.'],
    tr: ['Eski Toprak Sahayı Yenile', 'İlk şutlarını attığın sahaya suni çim, ışık ve soyunma odası.'],
    ja: ['思い出の土グラウンド改修', '原点の空き地に人工芝・照明・更衣室を整備。'],
    ar: ['تطوير الملعب الترابي القديم', 'عشب صناعي وإنارة وغرف ملابس في ملعب طفولتك.']
  },
  instituto_social: {
    es: ['Instituto Social en el Barrio', 'Fondo perpetuo con educación, deporte y comida para cientos de niños.'],
    en: ['Community Social Institute', 'Endowment providing school, sport and meals for hundreds of kids.'],
    it: ['Istituto Sociale di Quartiere', 'Fondo per scuola, sport e pasti per centinaia di bambini.'],
    de: ['Sozialinstitut im Viertel', 'Stiftung für Bildung, Sport und Mahlzeiten für Kinder.'],
    fr: ['Institut Social de Quartier', 'Fonds durable offrant école, sport et repas aux enfants.'],
    nl: ['Sociaal Instituut in de Wijk', 'Fonds voor onderwijs, sport en maaltijden voor kinderen.'],
    tr: ['Mahalle Sosyal Enstitüsü', 'Yüzlerce çocuğa okul, spor ve beslenme sağlayan vakıf.'],
    ja: ['地域社会財団の設立', '子どもたちに教育・スポーツ・食事を届ける永続基金。'],
    ar: ['مؤسسة اجتماعية في الحي', 'وقف دائم يوفر التعليم والرياضة والغذاء لمئات الأطفال.']
  },
  ct_base: {
    es: ['Centro de Formación Juvenil', 'Estructura profesional para pulir a la próxima generación.'],
    en: ['Youth Training Academy', 'Professional facility to shape the next generation of talent.'],
    it: ['Centro di Formazione Giovanile', 'Struttura professionale per forgiare la nuova generazione.'],
    de: ['Nachwuchsleistungszentrum', 'Professionelle Akademie für die nächste Generation.'],
    fr: ['Centre de Formation des Jeunes', 'Structure professionnelle pour former la relève.'],
    nl: ['Jeugdopleidingscentrum', 'Professionele academie voor de volgende generatie talenten.'],
    tr: ['Gençlik Gelişim Merkezi', 'Gelecek nesli yetiştirecek profesyonel altyapı tesisi.'],
    ja: ['ユース育成センター建設', '次世代の才能を磨くプロ仕様の育成施設。'],
    ar: ['مركز لتكوين المواهب الشابة', 'منشأة احترافية لصقل الجيل القادم من اللاعبين.']
  }
};
