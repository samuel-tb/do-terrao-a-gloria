// =====================================================================
// TRADUÇÕES DE EVENTOS PRINCIPAIS (INCLUINDO PROTOCOLO MÉDICO EXPERIMENTAL)
// =====================================================================
const EVENTOS_TRAD = {
  'protocolo-medico-experimental': {
    'pt-BR': {
      quem: 'Médico do clube',
      t: 'Protocolo metabólico de ponta',
      d: 'O chefe do departamento médico te chama reservadamente no laboratório do CT. Ele desenvolveu um composto metabólico experimental voltado à oxigenação celular, potência neuromuscular e tempo de reação — projetado para elevar seu desempenho de forma permanente ao teto máximo (OVR 99), com um pequeno risco clínico tardio.',
      op: ['Aderir ao protocolo experimental', 'Recusar e seguir a preparação convencional']
    },
    'pt-PT': {
      quem: 'Médico do clube',
      t: 'Protocolo metabólico de ponta',
      d: 'O chefe do departamento médico chama-te reservadamente ao laboratório. Desenvolveu um composto metabólico experimental concebido para elevar o teu desempenho de forma permanente ao teto máximo (OVR 99), embora envolva um pequeno risco clínico tardio.',
      op: ['Aderir ao protocolo experimental', 'Recusar e seguir a preparação convencional']
    },
    es: {
      quem: 'Médico del club',
      t: 'Protocolo metabólico de vanguardia',
      d: 'El jefe médico te cita en privado en el laboratorio. Desarrolló un compuesto metabólico experimental diseñado para elevar tu rendimiento de forma permanente al techo máximo (OVR 99), aunque conlleva un pequeño riesgo clínico tardío.',
      op: ['Aceptar el protocolo experimental', 'Rechazar y seguir la preparación convencional']
    },
    en: {
      quem: 'Club doctor',
      t: 'Cutting-edge metabolic protocol',
      d: 'The head of the medical department calls you privately into the lab. He developed an experimental metabolic compound designed to raise your performance permanently to the maximum ceiling (OVR 99), though it carries a small late clinical risk.',
      op: ['Join the experimental protocol', 'Decline and stick to standard training']
    },
    it: {
      quem: 'Medico del club',
      t: 'Protocollo metabolico sperimentale',
      d: 'Il responsabile medico ti convoca in privato in laboratorio. Ha sviluppato un composto metabolico sperimentale progettato per portare il tuo rendimento in modo permanente al tetto massimo (OVR 99), pur comportando un piccolo rischio clinico tardivo.',
      op: ['Accettare il protocollo sperimentale', 'Rifiutare e seguire la preparazione classica']
    },
    de: {
      quem: 'Vereinsarzt',
      t: 'Experimentelles Stoffwechsel-Protokoll',
      d: 'Der Mannschaftsarzt ruft dich vertraulich ins Labor. Er hat einen experimentellen Wirkstoff entwickelt, der dein Leistungsniveau dauerhaft auf das Maximum (GES 99) anheben soll, jedoch ein kleines klinisches Spätrisiko birgt.',
      op: ['Am experimentellen Protokoll teilnehmen', 'Ablehnen und konventionell trainieren']
    },
    fr: {
      quem: 'Médecin du club',
      t: 'Protocole métabolique de pointe',
      d: 'Le médecin-chef vous convoque en privé au laboratoire. Il a conçu un composé métabolique expérimental destiné à porter votre niveau de façon permanente au plafond maximal (GEN 99), avec toutefois un faible risque clinique tardif.',
      op: ['Suivre le protocole expérimental', 'Refuser et garder la préparation classique']
    },
    nl: {
      quem: 'Clubarts',
      t: 'Experimenteel stofwisselingsprotocol',
      d: 'De clubarts roept je apart in het lab. Hij ontwikkelde een experimenteel metabolisch middel dat je niveau permanent naar het absolute plafond (ALG 99) tilt, maar wel een klein klinisch risico op latere termijn inhoudt.',
      op: ['Meedoen aan het experimentele protocol', 'Weigeren en normaal blijven trainen']
    },
    tr: {
      quem: 'Kulüp doktoru',
      t: 'Deneysel metabolik protokol',
      d: 'Sağlık ekibi başkanı seni gizlice laboratuvara çağırıyor. Geliştirdiği deneysel metabolik bileşik performansını kalıcı olarak en üst sınıra (GÜÇ 99) taşımak üzere tasarlandı, ancak düşük bir geç dönem klinik riski barındırıyor.',
      op: ['Deneysel protokole katıl', 'Reddet ve klasik hazırlığa devam et']
    },
    ja: {
      quem: 'クラブドクター',
      t: '最先端メタボリック・プロトコル',
      d: 'メディカル主任が極秘にラボへ呼び出した。開発中の実験的メタボリック化合物は、パフォーマンスを恒久的に上限値（OVR 99）へ引き上げる設計だが、わずかながら遅発性の臨床リスクを伴うという。',
      op: ['実験的プロトコルを受ける', '断って通常のトレーニングを続ける']
    },
    ar: {
      quem: 'طبيب النادي',
      t: 'بروتوكول أيضي تجريبي متطور',
      d: 'يستدعيك رئيس الجهاز الطبي سرًا إلى المختبر. طوّر مركبًا أيضيًا تجريبيًا مصممًا لرفع مستواك بشكل دائم إلى السقف الأقصى (تقييم 99)، مع وجود خطر سريري متأخر محدود.',
      op: ['الموافقة على البروتوكول التجريبي', 'الرفض والاستمرار في الإعداد التقليدي']
    }
  },
  entregar: {
    es: { quem: 'Desconocido en el estacionamiento', t: 'Dinero por jugar mal', d: 'Un hombre se acerca a tu auto con un sobre. Quiere que desaparezcas en dos partidos.', op: ['Tomar el dinero y jugar mal', 'Tomar el dinero y jugar normal', 'Rechazar e irte', 'Rechazar y denunciar'] },
    en: { quem: 'Stranger in the car park', t: 'Money to throw a match', d: 'A man approaches your car with an envelope. He wants you to underperform in two matches.', op: ['Take the money and play badly', 'Take the money and play normally', 'Refuse and walk away', 'Refuse and report it'] },
    it: { quem: 'Sconosciuto nel parcheggio', t: 'Soldi per giocare male', d: 'Un uomo ti avvicina con una busta e ti chiede di sparire per due partite.', op: ['Prendere i soldi e giocare male', 'Prendere i soldi e giocare normale', 'Rifiutare e andarsene', 'Rifiutare e denunciare'] },
    de: { quem: 'Fremder auf dem Parkplatz', t: 'Geld für schlechte Leistung', d: 'Ein Mann hält dir einen Umschlag hin. Du sollst in zwei Spielen abtauchen.', op: ['Geld nehmen und schlecht spielen', 'Geld nehmen und normal spielen', 'Ablehnen und gehen', 'Ablehnen und melden'] },
    fr: { quem: 'Inconnu sur le parking', t: 'Argent pour mal jouer', d: 'Un homme vous tend une enveloppe pour lever le pied sur deux matchs.', op: ['Prendre l\'argent et mal jouer', 'Prendre l\'argent et jouer normal', 'Refuser et partir', 'Refuser et dénoncer'] },
    nl: { quem: 'Onbekende op de parkeerplaats', t: 'Geld om slecht te spelen', d: 'Een man biedt je een envelop aan om twee wedstrijden te verzaken.', op: ['Geld pakken en slecht spelen', 'Geld pakken en normaal spelen', 'Weigeren en weggaan', 'Weigeren en melden'] },
    tr: { quem: 'Otoparktaki yabancı', t: 'Kötü oynamak için para', d: 'Bir adam elinde zarfla yaklaşıp iki maçta düşük performans göstermenizi istiyor.', op: ['Parayı al ve kötü oyna', 'Parayı al ve normal oyna', 'Reddet ve git', 'Reddet ve ihbar et'] },
    ja: { quem: '駐車場の見知らぬ男', t: '八百長の誘い', d: '封筒を持った男が車に近づき、2試合だけ手を抜いてほしいと持ちかけてきた。', op: ['金を受け取り手を抜く', '金を受け取り普通にプレーする', '断って立ち去る', '断って通報する'] },
    ar: { quem: 'مجهول في موقف السيارات', t: 'مال مقابل التخاذل', d: 'يقترب رجل من سيارتك ومعه ظرف، ويطلب منك التراجع في مستواك خلال مباراتين.', op: ['أخذ المال واللعب بسوء', 'أخذ المال واللعب بشكل طبيعي', 'الرفض والمغادرة', 'الرفض والإبلاغ'] }
  },
  juiz: {
    es: { quem: 'Directivo del club', t: 'El árbitro está comprado', d: 'Un directivo revela que pagará al árbitro en partidos clave y pide silencio al vestuario.', op: ['Aceptar y callar', 'Fingir que no oíste', 'Enfrentarlo', 'Denunciar a la federación'] },
    en: { quem: 'Club executive', t: 'The referee is bought', d: 'A club official reveals the referee will be bribed in decisive games and expects silence.', op: ['Agree and stay quiet', 'Pretend you heard nothing', 'Confront him', 'Report to the federation'] },
    it: { quem: 'Dirigente del club', t: 'L\'arbitro è comprato', d: 'Un dirigente confessa che pagherà l\'arbitro nelle gare decisive e chiede silenzio.', op: ['Accettare e tacere', 'Fingere di non aver sentito', 'Affrontarlo', 'Denunciare alla federazione'] },
    de: { quem: 'Vereinsfunktionär', t: 'Der Schiedsrichter ist gekauft', d: 'Ein Funktionär verrät, dass der Schiedsrichter bestochen wird, und verlangt Schweigen.', op: ['Mitmachen und schweigen', 'So tun als hättest du nichts gehört', 'Ihn konfrontieren', 'Dem Verband melden'] },
    fr: { quem: 'Dirigeant du club', t: 'L\'arbitre est acheté', d: 'Un dirigeant avoue payer l\'arbitre lors des matchs clés et demande le silence.', op: ['Accepter et se taire', 'Faire semblant de rien', 'Lui tenir tête', 'Dénoncer à la fédération'] },
    nl: { quem: 'Clubbestuurder', t: 'De scheidsrechter is omgekocht', d: 'Een bestuurder onthult dat de scheidsrechter wordt betaald en vraagt om stilzwijgen.', op: ['Meedoen en zwijgen', 'Doen alsof je niets hoorde', 'Hem confronteren', 'Melden bij de bond'] },
    tr: { quem: 'Kulüp yöneticisi', t: 'Hakem satın alınmış', d: 'Bir yönetici kritik maçlarda hakeme para verileceğini söyleyip sessiz kalmanı istiyor.', op: ['Kabul et ve sus', 'Duymamış gibi yap', 'Karşı çık', 'Federasyona bildir'] },
    ja: { quem: 'クラブ幹部', t: '買収された審判', d: '幹部が大事な試合で審判を買収すると打ち明け、口止めを求めてきた。', op: ['黙認する', '聞かなかったことにする', '真っ向から反対する', '連盟に通報する'] },
    ar: { quem: 'مسؤول في النادي', t: 'الحكم مرتشٍ', d: 'يكشف مسؤول عن رشوة الحكم في المباريات الحاسمة ويطلب من اللاعبين الصمت.', op: ['الموافقة والصمت', 'التظاهر بعدم السماع', 'مواجهته', 'إبلاغ الاتحاد'] }
  },
  doping: {
    es: { quem: 'Médico particular', t: 'Una ampolla sin etiqueta', d: 'Asegura que acelera la recuperación y no aparece en ningún control.', op: ['Tomarla', 'Rechazarla', 'Avisar al médico del club'] },
    en: { quem: 'Private doctor', t: 'An unlabelled vial', d: 'He claims it speeds up recovery and never shows up on any doping test.', op: ['Take it', 'Refuse', 'Alert the club doctor'] },
    it: { quem: 'Medico privato', t: 'Una fiala senza etichetta', d: 'Garantisce recupero lampo e invisibilità ai controlli antidoping.', op: ['Assumerla', 'Rifiutare', 'Avvisare il medico del club'] },
    de: { quem: 'Privatarzt', t: 'Ampulle ohne Etikett', d: 'Er verspricht schnelle Regeneration und dass kein Dopingtest anschlägt.', op: ['Einnehmen', 'Ablehnen', 'Vereinsarzt informieren'] },
    fr: { quem: 'Médecin privé', t: 'Une ampoule sans étiquette', d: 'Il promet une récupération express indétectable aux contrôles.', op: ['La prendre', 'Refuser', 'Prévenir le médecin du club'] },
    nl: { quem: 'Privéarts', t: 'Een ampul zonder etiket', d: 'Hij beweert dat het herstel versnelt en onzichtbaar blijft bij controles.', op: ['Innemen', 'Weigeren', 'Clubarts waarschuwen'] },
    tr: { quem: 'Özel doktor', t: 'Etiketsiz ampul', d: 'Toparlanmayı hızlandırdığını ve hiçbir testte çıkmadığını iddia ediyor.', op: ['Kullan', 'Reddet', 'Kulüp doktoruna bildir'] },
    ja: { quem: '個人ドクター', t: 'ラベルのないアンプル', d: '回復を劇的に早め、検査にも一切引っかからないと断言する。', op: ['使用する', '断る', 'クラブ医師に知らせる'] },
    ar: { quem: 'طبيب خاص', t: 'أمبول بلا ملصق', d: 'يؤكد أنه يسرّع الاستشفاء ولا يظهر في أي فحص منشطات.', op: ['تناوله', 'الرفض', 'إبلاغ طبيب النادي'] }
  },
  'sondagem-arabia': {
    es: { quem: 'Intermediario internacional', t: 'Lluvia de millones del exterior', d: 'Un intermediario promete una oferta millonaria si declaras que buscas nuevos aires.', op: ['Dejar la puerta abierta', 'Reafirmar compromiso con el club', 'Escuchar en secreto'] },
    en: { quem: 'International broker', t: 'Truckload of cash from abroad', d: 'A broker hints at a mega offer next window if you publicly say you are open to a move.', op: ['Leave the door open publicly', 'Reaffirm commitment to your club', 'Listen quietly in private'] },
    it: { quem: 'Intermediario internazionale', t: 'Valanga di milioni dall\'estero', d: 'Un intermediario promette un\'offerta faraonica se apri pubblicamente all\'addio.', op: ['Lasciare la porta aperta', 'Confermare l\'impegno col club', 'Ascoltare in segreto'] },
    de: { quem: 'Internationaler Vermittler', t: 'Millionenregen aus dem Ausland', d: 'Ein Vermittler lockt mit einem Mega-Angebot, wenn du öffentlich Wechselbereitschaft zeigst.', op: ['Tür öffentlich offenlassen', 'Treue zum Klub betonen', 'Im Geheimen zuhören'] },
    fr: { quem: 'Intermédiaire international', t: 'Pluie de millions de l\'étranger', d: 'Un intermédiaire évoque une offre record si vous ouvrez la porte publiquement.', op: ['Laisser la porte ouverte', 'Réaffirmer votre fidélité au club', 'Écouter en toute discrétion'] },
    nl: { quem: 'Internationale makelaar', t: 'Miljoenenbod uit het buitenland', d: 'Een tussenpersoon lokt met een topbod als je publiekelijk hint op een vertrek.', op: ['Deur openhouden in de media', 'Trouw aan je club uitspreken', 'In stilte luisteren'] },
    tr: { quem: 'Uluslararası aracı', t: 'Yurt dışından dev para teklifi', d: 'Bir aracı, ayrılığa açık olduğunu söylersen gelecek dönem rekor teklif geleceğini belirtiyor.', op: ['Kapıyı açık bırak', 'Kulübe bağlılığını vurgula', 'Gizlice dinle'] },
    ja: { quem: '国際仲介人', t: '海外からの巨額マネー', d: '移籍に前向きと公言すれば次の市場で巨額オファーが届くと持ちかけられた。', op: ['含みを持たせる発言をする', '現クラブへの忠誠を誓う', '極秘で話だけ聞く'] },
    ar: { quem: 'وسيط دولي', t: 'عرض مليوني ضخم من الخارج', d: 'يلوّح وسيط بعرض خرافي في السوق المقبل إذا ألمحت علنًا لرغبتك في تجربة جديدة.', op: ['ترك الباب مفتوحًا في الإعلام', 'تأكيد الالتزام مع النادي الحالي', 'الاستماع بسرية تامة'] }
  },
  capitania: {
    es: { quem: 'Entrenador', t: 'El brazalete de capitán', d: 'Antes de la temporada decisiva, el técnico te ofrece ser el capitán del club.', op: ['Aceptar la responsabilidad', 'Rechazar y enfocarte en jugar', 'Compartir el liderazgo'] },
    en: { quem: 'Manager', t: 'The captain\'s armband', d: 'Before the season heats up, the manager calls you in and offers you the captaincy.', op: ['Accept the armband', 'Decline to focus on football', 'Share leadership in a council'] },
    it: { quem: 'Allenatore', t: 'La fascia di capitano', d: 'Prima del via alla stagione, il mister ti offre la fascia da capitano.', op: ['Accettare la responsabilità', 'Rifiutare per pensare solo al campo', 'Condividere la leadership'] },
    de: { quem: 'Trainer', t: 'Die Kapitänsbinde', d: 'Vor dem Saisonstart bietet dir der Trainer die Kapitänsbinde an.', op: ['Verantwortung annehmen', 'Ablehnen und aufs Spiel fokussieren', 'Führung im Mannschaftsrat teilen'] },
    fr: { quem: 'Entraîneur', t: 'Le brassard de capitaine', d: 'Avant le début de la saison, le coach vous propose le brassard de capitaine.', op: ['Accepter la responsabilité', 'Refuser pour vous concentrer sur le jeu', 'Partager le leadership'] },
    nl: { quem: 'Trainer', t: 'De aanvoerdersband', d: 'Voor de start van het seizoen biedt de trainer jou de aanvoerdersband aan.', op: ['Verantwoordelijkheid nemen', 'Weigeren en focussen op voetbal', 'Leiderschap delen'] },
    tr: { quem: 'Teknik Direktör', t: 'Kaptanlık pazubandı', d: 'Sezon öncesi teknik direktör sana takım kaptanlığını teklif ediyor.', op: ['Sorumluluğu kabul et', 'Sadece futbola odaklanmak için reddet', 'Liderliği paylaş'] },
    ja: { quem: '監督', t: 'キャプテンマーク', d: 'シーズン本番を前に、監督からクラブの主将を打診された。', op: ['責任を引き受ける', 'プレーに集中するため辞退する', '複数リーダー制を提案する'] },
    ar: { quem: 'المدرب', t: 'شارة القيادة', d: 'قبل انطلاق الموسم، يستدعيك المدرب ويعرض عليك شارة قيادة الفريق.', op: ['قبول المسؤولية', 'الرفض للتركيز على اللعب فقط', 'تقاسم القيادة مع مجموعة قادة'] }
  }
};
