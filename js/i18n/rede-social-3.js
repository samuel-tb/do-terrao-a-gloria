// ===== i18n: REDE SOCIAL — PERFIS E TEMPLATES (nl, tr) =====
(function () {
  if (typeof RS_PERFIS_I18N === 'undefined' || typeof RS_TEMPLATES_I18N === 'undefined') return;

  RS_PERFIS_I18N.nl = {
    torcedor: [
      { nome: 'Vak Noord Live', handle: '@vaknoord_nl', verificado: false, cor: '#1656b8' },
      { nome: 'Kantinepraat FC', handle: '@kantinepraat', verificado: false, cor: '#0e7040' },
      { nome: 'Sanne op de Tribune', handle: '@sannetribune', verificado: false, cor: '#921b54' },
      { nome: 'Bram Voetbal', handle: '@bramvoetbal90', verificado: false, cor: '#0a685e' }
    ],
    corneteiro: [
      { nome: 'Bankzitter Analist', handle: '@bankzitter_nl', verificado: false, cor: '#b41f28' },
      { nome: 'Nul Geduld FC', handle: '@nulgeduldfc', verificado: false, cor: '#9a4700' },
      { nome: 'Voetbaltribunaal', handle: '@voetbaltribunaal', verificado: false, cor: '#334155' }
    ],
    rival: [
      { nome: 'Leedvermaak FC', handle: '@leedvermaakfc', verificado: false, cor: '#921b54' },
      { nome: 'Uitvak Spotter', handle: '@uitvakspotter', verificado: false, cor: '#b41f28' }
    ],
    jornalista: [
      { nome: 'Daan Vermeer · Transfer', handle: '@daanvermeer_nl', verificado: true, cor: '#1656b8' },
      { nome: 'Lotte Visser · Sport', handle: '@lottevisser_tv', verificado: true, cor: '#0a685e' },
      { nome: 'Voetbal Flits', handle: '@voetbalflits_nl', verificado: true, cor: '#0e7040' }
    ],
    fofoca: [
      { nome: 'Kleedkamer Lek', handle: '@kleedkamerlek', verificado: true, cor: '#921b54' },
      { nome: 'Nachtleven Sport', handle: '@nachtlevensport', verificado: false, cor: '#562c8f' },
      { nome: 'Roddel & Bal', handle: '@roddelenbal', verificado: false, cor: '#b41f28' }
    ]
  };

  RS_TEMPLATES_I18N.nl = {
    elogio_show: [
      '{jogador} was vandaag van een andere planeet! {placar} tegen {adv} — pure voetbalshow.',
      'Bondscoach, kijk je mee? {jogador} scoort een {nota} tegen {adv}. Niet te stoppen!',
      'Wat een optreden van {jogador} voor {clube}. Die houden ze volgende window nooit binnenboord.',
      '{jogador} snoerde vandaag alle critici in {comp} de mond.'
    ],
    elogio_show_gol: [
      'Een onneembare muur! {jogador} pakte elke bal tegen {adv}. Een dikverdiende {nota}!',
      'Buitenaardse avond van {jogador} onder de lat — redde {clube} keer op keer tegen {adv}!'
    ],
    elogio_bom: [
      'Puike pot van {jogador} vandaag bij {clube}. Rustig aan de bal en scherp tegen {adv}.',
      'Weer een sterke wedstrijd van {jogador} ({nota}). De groei bij {clube} is duidelijk zichtbaar.'
    ],
    corneta_pesada: [
      '{jogador} liep er vandaag verloren bij tegen {adv}. Fout op fout — dit kan echt niet!',
      'Onbegrijpelijk dat {jogador} bleef staan. Een {nota} terwijl {clube} door het ijs zakt.',
      'Als het erom spant, geeft {jogador} niet thuis. Het geduld bij {clube} is op!'
    ],
    corneta_pesada_gol: [
      'Drama-avond voor {jogador} op doel! Elk schot van {adv} leek een goal.',
      'Niet te verdedigen na die {nota} tegen {adv}. {clube} heeft dringend een betere keeper nodig!'
    ],
    corneta_leve: [
      '{jogador} zat er vandaag totaal niet in tegen {adv}. Slappe eerste helft.',
      'Erg matig optreden van {jogador} bij {clube}. In {comp} moet er veel meer gif in.'
    ],
    ausente_banco: [
      '{jogador} alweer op de bank tegen {adv}... tactische keuze of rommelt het bij {clube}?',
      'Het publiek riep om {jogador}, maar de trainer liet hem zitten. Vreemd bij {clube}.'
    ],
    ausente_lesao: [
      'Zware domper voor {clube}: {jogador} geblesseerd uitgevallen. Beterschap!',
      'Het gemis van {jogador} was tegen {adv} direct voelbaar. Kom snel terug!'
    ],
    temporada_elogio: [
      'Historisch seizoen van {jogador} bij {clube}! {gols} goals, gemiddeld {nota} — geef hem een standbeeld!',
      '{jogador} droeg {clube} heel {ano} op zijn schouders. Fenomeen!'
    ],
    temporada_corneta: [
      'Jaaroverzicht van {jogador} bij {clube}: grote praatjes, weinig daden. Gemiddeld {nota} is te mager.',
      'Seizoen om snel te vergeten voor {jogador}. Boze supporters wachtten de spelers op.'
    ],
    clube_vitoria: [
      '{clube} vliegt!! {placar} tegen {adv} — het stadion ging compleet uit zijn dak!',
      'Knappe overwinning van {clube} in {comp} ({placar}). Heerlijk voetbalavondje!'
    ],
    clube_empate: [
      'Gelijkspel dat voelt als verlies voor {clube} tegen {adv} ({placar}). Zoveel kansen gemist.',
      'Een punt tegen {adv} ({placar}), maar {clube} moet veel scherper zijn voor het doel.'
    ],
    clube_derrota: [
      'Schandalige {placar} tegen {adv}. Het bestuur van {clube} moet nu ingrijpen!',
      'Volledige crisis bij {clube}! Zo verliezen van {adv} in {comp} is onacceptabel.'
    ],
    rival_secando: [
      'Heerlijk om {clube} met {placar} onderuit te zien gaan tegen {adv} 😂 ga zo door!',
      'Opvallend stil vanuit {clube} vanavond na al die grote woorden gisteren. Bedankt {adv}!'
    ],
    clube_titulo: [
      'KAMPIOENEN!! {clube} pakt de beker en de hele stad staat op zijn kop!! 🏆',
      'Geschiedenis geschreven! {clube} wint {comp} op overtuigende wijze!'
    ],
    clube_eliminacao: [
      'Pijnlijke uitschakeling voor {clube} tegen {adv}. Verslagen gezichten in de kleedkamer.',
      'Einde verhaal voor {clube} in {comp}. Dit verlies tegen {adv} dreunt nog lang na.'
    ],
    clube_crise_ano: [
      'Rampseizoen voor {clube}. De hele selectie en leiding moeten op de schop!',
      'Protestspandoeken bij het trainingscomplex van {clube}. De sfeer is om te snijden.'
    ],
    mundo_mercado: [
      '🚨 TRANSFERBOM: {clubeDestino} praat met {clubeOrigem} over {outroJogador} voor ongeveer {valor}!',
      '✍️ PERSOONLIJK AKKOORD DICHTBIJ: {outroJogador} is er bijna uit met {clubeDestino}. Nu {clubeOrigem} nog.',
      '💰 MILJOENENBOD: {clubeDestino} bereidt {valor} voor om {outroJogador} los te weken bij {clubeOrigem}.',
      '🔄 TRANSFERSOAP: {clubeOrigem} en {clubeDestino} onderhandelen over een megapakket voor {outroJogador}.',
      '👀 SCOUTS OP DE TRIBUNE: delegatie van {clubeDestino} zag {outroJogador} ({clubeOrigem}) overtuigen.',
      '💣 WENDING: {outroJogador} vertraagt verlenging bij {clubeOrigem} terwijl {clubeDestino} toeslaat.',
      '✈️ GESPOT OP SCHIPHOL: {outroJogador} vertrok zonder commentaar — geruchten over {clubeDestino} exploderen!'
    ],
    mundo_fofoca: [
      '🔥 NACHTELIJK SCHANDAAL: {outroJogador} ({clubeOrigem}) om 3 uur gespot bij een VIP-club — rel op social media!',
      '💥 RODDELBOM: uitgelekte screenshots zetten {outroJogador} ({clubeOrigem}) onder vuur vlak voor de wedstrijd.',
      '💔 RELATIEDRAMA: partner van {outroJogador} verwijderde alle foto’s na een nachtelijke foto in een club.',
      '🎙️ AUDIO GELEKT: zaakwaarnemer van {outroJogador} haalde hard uit naar de coach van {clubeOrigem}. Spoedoverleg!',
      '🚁 HELIKOPTER-REL: {outroJogador} kwam 40 minuten te laat per helikopter op de training van {clubeOrigem}.',
      '🍾 GEHEIM FEESTJE: ondanks een dikke nederlaag van {clubeOrigem} vierde {outroJogador} feest tot 5 uur.',
      '🥊 OPSTAPJE OP TRAINING: sessie bij {clubeOrigem} stilgelegd na ruzie tussen {outroJogador} en een teamgenoot.',
      '⚖️ RECHTSZAAK: {outroJogador} ({clubeOrigem}) in het nieuws door een miljoenenconflict buiten het veld.',
      '📱 SOCIAL-BLUNDER: {outroJogador} likete kritiek op zijn eigen {clubeOrigem}-trainer en riep "gehackt".',
      '🚨 BOZE FANS: {outroJogador} lachte bij het shirtje ruilen na verlies — aanhang van {clubeOrigem} woedend.',
      '🤑 SAUDISCH TOPBOD: drievoudig salaris, villa en privéjet op tafel om {outroJogador} weg te kapen bij {clubeOrigem}.'
    ],
    lei_ex_comemorar_ex: [
      'Geen greintje respect van {jogador}! Zo juichen tegen {clubeEx} veegt alle mooie herinneringen weg.',
      'Bij {clubeEx} hoeft {jogador} nooit meer aan te kloppen. De tribune vergeet dit niet!'
    ],
    lei_ex_comemorar_atual: [
      'HELD {jogador}!! Scoort tegen zijn oude club ({clubeEx}) en wijst trots naar het logo van {clubeAtual}!!',
      'Groot gelijk, {jogador}! Je speelt nu voor {clubeAtual}, vier die goal met alles wat je hebt!'
    ],
    lei_ex_respeito_ex: [
      'Pure klasse van {jogador}: scoort tegen {clubeEx}, handen omhoog, geen gejuich. Applaus!',
      'Respect verdiend: {jogador} toonde karakter richting de fans van {clubeEx}.'
    ],
    lei_ex_respeito_atual_ok: [
      'Volwassen houding van {jogador} tegen {clubeEx}. Het belangrijkste is de goal voor {clubeAtual}!',
      'Prachtige goal van {jogador} voor {clubeAtual} én stijlvol tegenover {clubeEx}.'
    ],
    lei_ex_respeito_atual_critica: [
      'Medelijden met {clubeEx}, {jogador}? {clubeAtual} betaalt je salaris — juich gewoon!',
      'Excuses aan {clubeEx} in het shirt van {clubeAtual}... viel totaal verkeerd op de tribune!'
    ],
    lei_ex_reconciliou: [
      '🤝 VREDE GETEKEND: {jogador} bood publiekelijk excuses aan bij de fans van {clubeEx}.',
      'Kou uit de lucht: de aanhang van {clubeEx} waardeerde het gebaar van {jogador}.'
    ],
    lei_ex_vetado: [
      '🚫 DEUR DICHT: supportersvereniging van {clubeEx} verklaart {jogador} voorgoed ongewenst.',
      'Te laat: op de tribunes van {clubeEx} is {jogador} niet meer welkom.'
    ],
    lei_ex_imprensa: [
      '⚡ OUDE CLUB IN HET NIEUWS: het gebaar van {jogador} tegen {clubeEx} verdeelt beide achterbannen.',
      '📺 GESPREK VAN DE DAG: het weerzien tussen {jogador}, {clubeAtual} en {clubeEx} domineert alle talkshows.'
    ],
    inicial_clube: ['Hoge verwachtingen rond {clube} dit seizoen! Als het team draait, is er veel mogelijk.'],
    inicial_jogador: ['Alle ogen gericht op {jogador} dit seizoen bij {clube}. Fans en pers kijken mee.'],
    resumo_clube_neutro: ['Tussenstand bij {clube}: {fasePos} — supporters roepen nu al om versterkingen.']
  };

  RS_PERFIS_I18N.tr = {
    torcedor: [
      { nome: 'Kale Arkası Sesi', handle: '@kalearkasisesi', verificado: false, cor: '#1656b8' },
      { nome: 'Mahalle Kıraathanesi', handle: '@mahallefut_tr', verificado: false, cor: '#0e7040' },
      { nome: 'Elif Tribünde', handle: '@eliftribunde', verificado: false, cor: '#921b54' },
      { nome: 'Mert Taraftar', handle: '@merttaraftar90', verificado: false, cor: '#0a685e' }
    ],
    corneteiro: [
      { nome: 'Koltuk Teknik Direktörü', handle: '@koltuktd_tr', verificado: false, cor: '#b41f28' },
      { nome: 'Sabır Sıfır FC', handle: '@sabirsifirfc', verificado: false, cor: '#9a4700' },
      { nome: 'Futbol Mahkemesi', handle: '@futbolmahkeme', verificado: false, cor: '#334155' }
    ],
    rival: [
      { nome: 'Rakip Takip', handle: '@rakiptakip_tr', verificado: false, cor: '#921b54' },
      { nome: 'Deplasman Keyfi', handle: '@deplasmankeyfi', verificado: false, cor: '#b41f28' }
    ],
    jornalista: [
      { nome: 'Kerem Yılmaz · Transfer', handle: '@keremyilmaz_tr', verificado: true, cor: '#1656b8' },
      { nome: 'Selin Kaya · Spor', handle: '@selinkaya_tv', verificado: true, cor: '#0a685e' },
      { nome: 'Transfer Masası', handle: '@transfermasasi', verificado: true, cor: '#0e7040' }
    ],
    fofoca: [
      { nome: 'Kulis & Magazin', handle: '@kulismagazin_tr', verificado: true, cor: '#921b54' },
      { nome: 'Soyunma Odası Sızıntı', handle: '@odadansizinti', verificado: false, cor: '#9a4700' },
      { nome: 'Gece Flaş Spor', handle: '@geceflasspor', verificado: false, cor: '#b41f28' }
    ]
  };

  RS_TEMPLATES_I18N.tr = {
    elogio_show: [
      '{jogador} bugün resmen resital sundu! {adv} karşısında {placar} — ayaklarına sağlık kral!',
      'Milli takım hocası izliyor mu? {jogador} {adv} maçında {nota} puanla şov yaptı!',
      '{clube} formasıyla {jogador} durdurulamıyor. Bu gidişle gelecek transfer döneminde tutamayız.',
      '{jogador} bugün {comp} sahnesinde tüm eleştirenleri susturdu!'
    ],
    elogio_show_gol: [
      'Kalede devleşti! {jogador} {adv} karşısında kuş uçurtmadı. {nota} puan sonuna kadar helal!',
      'Olağanüstü performans! {jogador} bugün {clube} adına {adv} önünde maçı tek başına kurtardı!'
    ],
    elogio_bom: [
      '{jogador} bugün {clube} için çok temiz oynadı. {adv} karşısında sakin ve sorumluluk aldı.',
      '{jogador} istikrarını koruyor ({nota}). {clube} formasıyla gelişimi göz kamaştırıyor.'
    ],
    corneta_pesada: [
      '{jogador} bugün {adv} karşısında sahada yoktu. Üst üste pas hatası, böyle olmaz!',
      '{jogador} nasıl 90 dakika sahada kaldı? {nota} puan ve {clube} puan kaybetti!',
      'Büyük maçlarda {jogador} ortadan kayboluyor. {clube} taraftarının sabrı taştı!'
    ],
    corneta_pesada_gol: [
      '{jogador} kalede kabus gibiydi! {adv} her şutta yüreğimizi ağzımıza getirdi.',
      '{adv} karşısında {nota} puan... {clube} acilen yeni kaleci bakmalı!'
    ],
    corneta_leve: [
      '{jogador} bugün {adv} karşısında beklentinin altındaydı. İlk yarı oyuna hiç giremedi.',
      '{clube} adına {jogador} çok tutuktu. {comp} seviyesinde daha fazla mücadele şart.'
    ],
    ausente_banco: [
      '{jogador} {adv} karşısında yine yedek... taktik mi yoksa {clube} içinde sorun mu var?',
      'Tribün {jogador} diye inledi ama hoca oyuna bile almadı. Akıl alır gibi değil!'
    ],
    ausente_lesao: [
      '{clube} için büyük talihsizlik: {jogador} sakatlandı. Geçmiş olsun, çabuk dön!',
      '{adv} karşısında {jogador} eksikliği çok hissedildi. Bir an önce sahalara!'
    ],
    temporada_elogio: [
      '{jogador} {clube} formasıyla tarih yazdı! {gols} gol, {nota} ortalama — ömürlük sözleşme verin!',
      '{ano} sezonunda {clube} takımını sırtında taşıdı. {jogador} başka bir seviye!'
    ],
    temporada_corneta: [
      '{jogador} sezon özeti: bol gündem, az katkı. {nota} ortalama {clube} için yetersiz.',
      '{jogador} için unutulması gereken bir yıl. Tesis çıkışında taraftar tepkiliydi.'
    ],
    clube_vitoria: [
      '{clube} alev aldı!! {adv} karşısında {placar} — tribünler yıkılıyor!',
      '{clube} {comp} arenasında gövde gösterisi yaptı ({placar}). Helal olsun takıma!'
    ],
    clube_empate: [
      '{clube} için mağlubiyet gibi beraberlik ({placar}). {adv} önünde çok gol kaçırdık.',
      '{adv} deplasmanında bir puan ({placar}) ama {clube} bitiricilikte daha keskin olmalı.'
    ],
    clube_derrota: [
      '{adv} karşısında {placar} rezalet! {clube} yönetimi artık uyanmalı!',
      '{clube} resmen krizde! {comp} maçında {adv} karşısında bu yenilgi kabul edilemez.'
    ],
    rival_secando: [
      '{clube} takımının {adv} karşısında {placar} yenilmesini izlemek paha biçilemez 😂 devam!',
      'Dün büyük konuşan {clube} taraftarı nerede? {adv} gereken cevabı verdi!'
    ],
    clube_titulo: [
      'ŞAMPİYON {clube}!! Kupa bizim, bu gece şehir uyumayacak!! 🏆',
      'Tarih yazıldı! {clube} {comp} kupasını sonuna kadar hak ederek kaldırdı!'
    ],
    clube_eliminacao: [
      '{clube} için {adv} karşısında çok acı veda. Soyunma odası yıkıldı.',
      '{clube} {comp} defterini kapattı. {adv} mağlubiyeti hafta boyu konuşulur.'
    ],
    clube_crise_ano: [
      '{clube} için felaket bir sezon. Kadroda ve yönetimde köklü temizlik şart!',
      '{clube} taraftarı tesis önünde pankartlarla protesto düzenledi. Ortam gergin.'
    ],
    mundo_mercado: [
      '🚨 TRANSFER BOMBASI: {clubeDestino}, {clubeOrigem} yıldızı {outroJogador} için yaklaşık {valor} görüşüyor!',
      '✍️ İMZAYA YAKIN: {outroJogador} maaş konusunda {clubeDestino} ile anlaştı. Gözler {clubeOrigem} kararında.',
      '💰 DEV TEKLİF: {clubeDestino}, {clubeOrigem} forması giyen {outroJogador} için {valor} hazırladı.',
      '🔄 TRANSFER DİZİSİ: {clubeOrigem} ve {clubeDestino} arasında {outroJogador} pazarlığı kızıştı.',
      '👀 SCOUTLAR TRİBÜNDE: {clubeDestino} ekibi {outroJogador} ({clubeOrigem}) için tam not verdi.',
      '💣 SON DAKİKA: {outroJogador} {clubeOrigem} ile sözleşme yenilemeyi durdurdu, {clubeDestino} devrede!',
      '✈️ HAVALİMANINDA GÖRÜNTÜLENDİ: {outroJogador} sessizce uçağa bindi, {clubeDestino} iddiaları patladı!'
    ],
    mundo_fofoca: [
      '🔥 GECE SKANDALI: {outroJogador} ({clubeOrigem}) sabaha karşı VIP mekandan çıkarken yakalandı — sosyal medya karıştı!',
      '💥 MAGAZİN BOMBASI: sızan yazışmalar kamp öncesi {outroJogador} ({clubeOrigem}) için krize yol açtı.',
      '💔 AYRILIK KRİZİ: {outroJogador} eşi VIP loca görüntüleri sonrası tüm fotoğrafları sildi.',
      '🎙️ SES KAYDI SIZDI: {outroJogador} menajeri {clubeOrigem} hocasını sert eleştirdi. Acil toplantı!',
      '🚁 HELİKOPTER KRİZİ: {outroJogador} {clubeOrigem} idmanına helikopterle 40 dakika geç geldi.',
      '🍾 GİZLİ PARTİ: {clubeOrigem} yenilgisinin ardından {outroJogador} sabaha kadar parti verdi. Komşular şikayet etti.',
      '🥊 İDMANDA GERGİNLİK: {clubeOrigem} antrenmanı {outroJogador} ile takım arkadaşı arasındaki tartışma yüzünden erken bitti.',
      '⚖️ HUKUKİ KRİZ: {outroJogador} ({clubeOrigem}) saha dışında milyonluk bir dava ile gündemde.',
      '📱 SOSYAL MEDYA GAFI: {outroJogador} kendi hocasını eleştiren gönderiyi beğenip "hesabım çalındı" dedi.',
      '🚨 HAVALİMANINDA TEPKİ: {outroJogador} mağlubiyet sonrası gülerek forma değiştirince {clubeOrigem} taraftarı tepki gösterdi.',
      '🤑 ARABİSTAN TEKLİFİ: {outroJogador} için üç kat maaş, villa ve özel jet teklif edildiği konuşuluyor.'
    ],
    lei_ex_comemorar_ex: [
      'Yakışmadı {jogador}! {clubeEx} karşısında böyle sevinmek tüm emeğe saygısızlık.',
      '{clubeEx} kapıları {jogador} için sonsuza kadar kapandı. Tribün bunu unutmaz!'
    ],
    lei_ex_comemorar_atual: [
      'HELAL {jogador}!! Eski takımına ({clubeEx}) golünü attı, {clubeAtual} armasını gösterdi!!',
      'İşte ruh budur {jogador}! Bugün {clubeAtual} forması giyiyorsun, istediğin gibi sevin!'
    ],
    lei_ex_respeito_ex: [
      'Büyük karakter {jogador}! {clubeEx} ağlarına golü attı ama sevinmedi. Alkışlar seninle.',
      'Saygı böyle olur: {jogador} eski taraftarına ({clubeEx}) karşı büyük olgunluk gösterdi.'
    ],
    lei_ex_respeito_atual_ok: [
      '{jogador} {clubeEx} önünde olgun davrandı. Önemli olan {clubeAtual} için atılan gol!',
      '{clubeAtual} adına harika gol, {clubeEx} adına büyük saygı. Helal {jogador}!'
    ],
    lei_ex_respeito_atual_critica: [
      '{clubeEx} için mi üzüldün {jogador}? Bugün {clubeAtual} için oynuyorsun, düzgün sevin!',
      '{clubeAtual} formasıyla {clubeEx} tribününden özür dilemek... bizim taraftar hiç hoşlanmadı!'
    ],
    lei_ex_reconciliou: [
      '🤝 BUZLAR ERİDİ: {jogador} {clubeEx} taraftarından açıkça özür diledi, gerginlik bitti.',
      'Barış sağlandı: {clubeEx} tribünleri {jogador} özrünü olumlu karşıladı.'
    ],
    lei_ex_vetado: [
      '🚫 KAPILAR KAPALI: {clubeEx} taraftar grubu {jogador} dönüşüne kesin olarak karşı çıktı.',
      'Artık çok geç: {clubeEx} tribünü {jogador} ismini defterden sildi.'
    ],
    lei_ex_imprensa: [
      '⚡ ESKİ TAKIM GÜNDEMİ: {jogador} hareketi {clubeEx} ve {clubeAtual} taraftarlarını ikiye böldü.',
      '📺 MANŞETLERDE: {jogador}, {clubeAtual} ve {clubeEx} buluşması tüm spor programlarında konuşuluyor.'
    ],
    inicial_clube: ['{clube} için bu sezon beklenti tavan! Kadro tutarsa tüm kupalara talibiz.'],
    inicial_jogador: ['Bu sezon {clube} formasıyla tüm gözler {jogador} üzerinde olacak.'],
    resumo_clube_neutro: ['{clube} değerlendirmesi: {fasePos} — taraftar şimdiden transfer bekliyor.']
  };
})();
