// ===== i18n: REDE SOCIAL — PERFIS E TEMPLATES (it, de, fr) =====
(function () {
  if (typeof RS_PERFIS_I18N === 'undefined' || typeof RS_TEMPLATES_I18N === 'undefined') return;

  RS_PERFIS_I18N.it = {
    torcedor: [
      { nome: 'Curva Sud Live', handle: '@curvasud_live', verificado: false, cor: '#1656b8' },
      { nome: 'Bar dello Sport', handle: '@bardellosport_it', verificado: false, cor: '#0e7040' },
      { nome: 'Giulia allo Stadio', handle: '@giuliastadio', verificado: false, cor: '#921b54' },
      { nome: 'Marco Tifoso', handle: '@marcotifoso90', verificado: false, cor: '#0a685e' }
    ],
    corneteiro: [
      { nome: 'Processo del Lunedì', handle: '@processolunedi', verificado: false, cor: '#b41f28' },
      { nome: 'Mister da Divano', handle: '@misterdadivano', verificado: false, cor: '#9a4700' },
      { nome: 'Zero Pazienza FC', handle: '@zeropazienzafc', verificado: false, cor: '#334155' }
    ],
    rival: [
      { nome: 'Gufo Professionista', handle: '@gufopro_it', verificado: false, cor: '#921b54' },
      { nome: 'Curva Avversaria', handle: '@curvaavversaria', verificado: false, cor: '#b41f28' }
    ],
    jornalista: [
      { nome: 'Lorenzo Conti · Mercato', handle: '@lorenzoconti_merc', verificado: true, cor: '#1656b8' },
      { nome: 'Chiara Bellini · Sport', handle: '@chiarabellini_tv', verificado: true, cor: '#0a685e' },
      { nome: 'Gazzetta del Campo', handle: '@gazzettacampo', verificado: true, cor: '#0e7040' }
    ],
    fofoca: [
      { nome: 'Gossip & Pallone', handle: '@gossippallone', verificado: true, cor: '#921b54' },
      { nome: 'Spogliatoio Caldo', handle: '@spogliatoiocaldo', verificado: false, cor: '#9a4700' },
      { nome: 'Flash Notturno VIP', handle: '@flashnotturno', verificado: false, cor: '#b41f28' }
    ]
  };

  RS_TEMPLATES_I18N.it = {
    elogio_show: [
      '{jogador} oggi in frac e papillon! {placar} contro {adv} e una lezione di calcio pura.',
      'Qualcuno avvisi il CT: {jogador} da {nota} contro {adv}, prestazione da cineteca!',
      'Mostruoso {jogador} con {clube}. A questi livelli sarà durissima trattenerlo a giugno.',
      '{jogador} ha zittito tutti gli scettici in {comp}. Adesso tutti sul carro!'
    ],
    elogio_show_gol: [
      'Saracinesca abbassata! {jogador} ha parato anche i pensieri contro {adv}. Voto {nota} strameritato!',
      'Serata monumentale di {jogador} tra i pali: ha tenuto in piedi {clube} contro {adv}!'
    ],
    elogio_bom: [
      'Gran bella partita di {jogador} oggi con {clube}. Ordinato, grintoso e decisivo contro {adv}.',
      'Altra prova di spessore per {jogador} (voto {nota}). La crescita a {clube} è evidente.'
    ],
    corneta_pesada: [
      '{jogador} oggi un fantasma contro {adv}. Sbagliato tutto lo sbagliabile, così non si può!',
      'Incredibile tenere in campo {jogador} con questo rendimento. Voto {nota} e {clube} nei guai.',
      'Quando la partita conta davvero, {jogador} sparisce. La curva di {clube} è stufa!'
    ],
    corneta_pesada_gol: [
      'Serata horror per {jogador} in porta! Ogni tiro di {adv} era un brivido gelido.',
      'Impossibile difendere {jogador} oggi: voto {nota} contro {adv}, serve un portiere affidabile!'
    ],
    corneta_leve: [
      '{jogador} sottotono oggi contro {adv}. Primo tempo davvero troppo molle.',
      'Gara anonima di {jogador} con {clube}. In {comp} serve ben altra cattiveria.'
    ],
    ausente_banco: [
      '{jogador} ancora in panchina contro {adv}... scelta tecnica o aria tesa a {clube}?',
      'La curva chiamava {jogador}, ma il mister lo ha lasciato fuori. Mistero in casa {clube}.'
    ],
    ausente_lesao: [
      'Che sfortuna per {clube} perdere {jogador} per infortunio proprio ora. Torna presto!',
      'Si è sentita eccome l’assenza di {jogador} oggi contro {adv}. Forza!'
    ],
    temporada_elogio: [
      'Stagione da incorniciare per {jogador} a {clube}! {gols} gol, media {nota} e tifosi in delirio.',
      '{jogador} ha trascinato {clube} per tutto il {ano}. Fuoriclasse vero!'
    ],
    temporada_corneta: [
      'Bilancio di {jogador} a {clube}: tanta stampa, poca sostanza. Media {nota} insufficiente.',
      'Anno da cancellare per {jogador}. Contestazione accesa fuori dal centro sportivo.'
    ],
    clube_vitoria: [
      '{clube} scatenato! {placar} contro {adv} e la curva esplode di gioia!',
      'Vittoria pesantissima di {clube} in {comp} ({placar}). Così si lotta per vincere!'
    ],
    clube_empate: [
      'Pareggio amaro per {clube} contro {adv} ({placar}). Troppe occasioni sprecate sottoporta.',
      'Un punto contro {adv} ({placar}), ma {clube} deve essere più cinico davanti alla porta.'
    ],
    clube_derrota: [
      'Che figuraccia questo {placar} contro {adv}. La dirigenza di {clube} deve svegliarsi subito!',
      'Crisi nera in casa {clube}! Perdere così contro {adv} in {comp} è inaccettabile.'
    ],
    rival_secando: [
      'Che goduria vedere {clube} prendere {placar} da {adv} 😂 avanti così!',
      'Dove sono i tifosi di {clube} che ieri facevano i fenomeni? Ci ha pensato {adv}!'
    ],
    clube_titulo: [
      'SIAMO CAMPIONI!! {clube} alza il trofeo e stanotte la città non dorme!! 🏆',
      'Storia scritta! {clube} conquista {comp} con pieno merito!'
    ],
    clube_eliminacao: [
      'Eliminazione amarissima per {clube} contro {adv}. Spogliatoio a testa bassa.',
      'Fine della corsa per {clube} in {comp}. Uscire così contro {adv} farà discutere per giorni.'
    ],
    clube_crise_ano: [
      'Stagione disastrosa di {clube}. Serve una rivoluzione totale in rosa e in società!',
      'Striscioni e protesta dei tifosi di {clube} fuori dal centro sportivo. Clima pesantissimo.'
    ],
    mundo_mercado: [
      '🚨 BOMBA DI MERCATO: {clubeDestino} tratta con {clubeOrigem} per {outroJogador} sulla base di {valor}!',
      '✍️ CI SIAMO QUASI: {outroJogador} ha già l’intesa sull’ingaggio con {clubeDestino}. Manca il sì di {clubeOrigem}.',
      '💰 OFFERTA PESANTE: {clubeDestino} prepara {valor} per strappare {outroJogador} a {clubeOrigem}.',
      '🔄 TELENOVELA ESTIVA: {clubeOrigem} e {clubeDestino} discutono un pacchetto milionario per {outroJogador}.',
      '👀 OSSERVATORI IN TRIBUNA: emissari di {clubeDestino} hanno promosso {outroJogador} ({clubeOrigem}).',
      '💣 COLPO DI SCENA: {outroJogador} frena il rinnovo con {clubeOrigem} e {clubeDestino} prova l’inserimento.',
      '✈️ AVVISTATO IN AEROPORTO: {outroJogador} parte senza rilasciare dichiarazioni, esplodono le voci su {clubeDestino}!'
    ],
    mundo_fofoca: [
      '🔥 SCANDALO NELLA NOTTE: {outroJogador} ({clubeOrigem}) paparazzato all’uscita di un locale VIP alle 3 del mattino!',
      '💥 GOSSIP ROVENTE: chat trapelate mettono nei guai {outroJogador} ({clubeOrigem}) prima del ritiro.',
      '💔 ROTTURA SOCIAL: la compagna di {outroJogador} cancella tutte le foto dopo lo scatto in discoteca.',
      '🎙️ AUDIO RUBATO: l’agente di {outroJogador} attacca il tecnico di {clubeOrigem}. Vertice d’urgenza in sede!',
      '🚁 ARRIVO SHOW: {outroJogador} arriva con 40 minuti di ritardo in elicottero all’allenamento di {clubeOrigem}.',
      '🍾 FESTA SEGRETA: dopo il ko di {clubeOrigem}, {outroJogador} festeggia fino all’alba. Intervengono i vicini.',
      '🥊 LITE AL CAMPO: seduta di {clubeOrigem} interrotta dopo uno scontro duro tra {outroJogador} e un compagno.',
      '⚖️ GUAI FUORI DAL CAMPO: {outroJogador} ({clubeOrigem}) coinvolto in una causa milionaria.',
      '📱 SCIVOLONE SOCIAL: {outroJogador} mette like a un post contro il mister di {clubeOrigem} e parla di "hacker".',
      '🚨 CONTESTAZIONE IN AEROPORTO: {outroJogador} ride scambiando la maglia dopo la sconfitta e i tifosi di {clubeOrigem} insorgono.',
      '🤑 OFFERTA DALL’ARABIA: pronti ingaggio triplicato, villa e jet privato per portare {outroJogador} via da {clubeOrigem}.'
    ],
    lei_ex_comemorar_ex: [
      'Che mancanza di rispetto di {jogador}! Esultare così contro {clubeEx} cancella tutto il passato.',
      'A {clubeEx} {jogador} ha chiuso per sempre. La curva non dimentica!'
    ],
    lei_ex_comemorar_atual: [
      'GRANDE {jogador}!! Gol all’ex ({clubeEx}) e mano sullo stemma di {clubeAtual}! Idolo!',
      'Giusto così, {jogador}! Oggi difendi {clubeAtual} e i gol vanno festeggiati!'
    ],
    lei_ex_respeito_ex: [
      'Signore vero {jogador}: segna contro {clubeEx}, alza le mani e non esulta. Applausi meritati.',
      'Grande classe di {jogador} verso la curva di {clubeEx}. Il rispetto resta.'
    ],
    lei_ex_respeito_atual_ok: [
      'Atteggiamento maturo di {jogador} contro {clubeEx}. L’importante è aver segnato per {clubeAtual}!',
      'Gran gol di {jogador} per {clubeAtual} e lezione di stile verso {clubeEx}.'
    ],
    lei_ex_respeito_atual_critica: [
      'Dispiaciuto per {clubeEx}, {jogador}? Ora giochi per {clubeAtual}, esulta come si deve!',
      'Chiedere scusa a {clubeEx} con la maglia di {clubeAtual}... la curva non ha gradito!'
    ],
    lei_ex_reconciliou: [
      '🤝 PACE FATTA: {jogador} chiede scusa ai tifosi di {clubeEx} e riporta il sereno.',
      'Porte riaperte a {clubeEx}: apprezzato il gesto di distensione di {jogador}.'
    ],
    lei_ex_vetado: [
      '🚫 PORTE CHIUSE: comunicato della curva di {clubeEx} che esclude qualsiasi ritorno di {jogador}.',
      'Non basta: per i tifosi di {clubeEx} {jogador} resta indesiderato.'
    ],
    lei_ex_imprensa: [
      '⚡ GOL DELL’EX IN PRIMA PAGINA: il gesto di {jogador} contro {clubeEx} spacca in due i tifosi.',
      '📺 BUFERA SOCIAL: il faccia a faccia tra {jogador}, {clubeAtual} e {clubeEx} domina i talk show.'
    ],
    inicial_clube: ['Grande entusiasmo per la stagione di {clube}! Se la squadra gira, si può sognare in grande.'],
    inicial_jogador: ['Riflettori puntati su {jogador} quest’anno con {clube}. Tifosi e stampa osservano da vicino.'],
    resumo_clube_neutro: ['Bilancio in casa {clube}: {fasePos} e la tifoseria chiede già rinforzi sul mercato.']
  };

  RS_PERFIS_I18N.de = {
    torcedor: [
      { nome: 'Südkurve Direkt', handle: '@suedkurve_direkt', verificado: false, cor: '#1656b8' },
      { nome: 'Stammtisch 90', handle: '@stammtisch90', verificado: false, cor: '#0e7040' },
      { nome: 'Lena im Block', handle: '@lenaimblock', verificado: false, cor: '#921b54' },
      { nome: 'Stadionwurst FC', handle: '@stadionwurst_fc', verificado: false, cor: '#0a685e' }
    ],
    corneteiro: [
      { nome: 'Sofa-Bundestrainer', handle: '@sofabundestrainer', verificado: false, cor: '#b41f28' },
      { nome: 'Doppelpass-Kritik', handle: '@kritikrunde_de', verificado: false, cor: '#9a4700' },
      { nome: 'Null Geduld FC', handle: '@nullgeduldfc', verificado: false, cor: '#334155' }
    ],
    rival: [
      { nome: 'Schadenfreude Pur', handle: '@schadenfreude_ft', verificado: false, cor: '#921b54' },
      { nome: 'Gästeblock Spott', handle: '@gaesteblock_de', verificado: false, cor: '#b41f28' }
    ],
    jornalista: [
      { nome: 'Lukas Brandt · Transfer', handle: '@lukasbrandt_sky', verificado: true, cor: '#1656b8' },
      { nome: 'Katrin Weber · Sport', handle: '@katrinweber_tv', verificado: true, cor: '#0a685e' },
      { nome: 'Kicker-Ticker Live', handle: '@kickerticker_de', verificado: true, cor: '#0e7040' }
    ],
    fofoca: [
      { nome: 'Kabinen-Flüsterer', handle: '@kabinenfluesterer', verificado: true, cor: '#921b54' },
      { nome: 'Boulevard Sport', handle: '@boulevardsport_de', verificado: true, cor: '#562c8f' },
      { nome: 'Nacht-Paparazzi', handle: '@nachtpaparazzi', verificado: false, cor: '#b41f28' }
    ]
  };

  RS_TEMPLATES_I18N.de = {
    elogio_show: [
      '{jogador} heute einfach Weltklasse! {placar} gegen {adv} — eine absolute Fußball-Gala.',
      'Bundestrainer, bitte hinschauen: {jogador} holt sich eine {nota} gegen {adv}. Unfassbar stark!',
      'Was für ein Auftritt von {jogador} für {clube}! So wird er im nächsten Fenster kaum zu halten sein.',
      '{jogador} hat heute in {comp} allen Kritikern das Maul gestopft.'
    ],
    elogio_show_gol: [
      'Unüberwindbare Wand! {jogador} hat gegen {adv} wirklich alles rausgefischt. Note {nota}!',
      'Monster-Leistung von {jogador} im Tor — hat {clube} gegen {adv} mehrfach gerettet!'
    ],
    elogio_bom: [
      'Sehr starkes Spiel von {jogador} heute für {clube}. Ruhig am Ball und voll präsent gegen {adv}.',
      'Wieder ein grundsolider Auftritt von {jogador} (Note {nota}). Die Entwicklung bei {clube} passt.'
    ],
    corneta_pesada: [
      '{jogador} war heute gegen {adv} ein Totalausfall. Fehlpässe ohne Ende — so geht es nicht!',
      'Unfassbar, wie {jogador} das ganze Spiel auf dem Platz blieb. Note {nota} und {clube} blamiert sich.',
      'In wichtigen Spielen taucht {jogador} immer ab. Die Geduld bei {clube} ist am Ende!'
    ],
    corneta_pesada_gol: [
      'Rabenschwarzer Abend für {jogador} im Tor! Jeder Schuss von {adv} war brandgefährlich.',
      'Nach dieser Leistung (Note {nota}) gegen {adv} braucht {clube} dringend Konkurrenz im Tor.'
    ],
    corneta_leve: [
      '{jogador} blieb heute gegen {adv} klar unter seinen Möglichkeiten. Erste Hälfte verschlafen.',
      'Ziemlich blasser Auftritt von {jogador} bei {clube}. In {comp} braucht es mehr Biss.'
    ],
    ausente_banco: [
      '{jogador} schon wieder nur auf der Bank gegen {adv}... Taktik oder Ärger hinter den Kulissen bei {clube}?',
      'Die Kurve fordert {jogador}, aber der Trainer lässt ihn draußen. Schwer verständlich!'
    ],
    ausente_lesao: [
      'Bitteres Verletzungspech für {clube} — {jogador} fehlt genau jetzt. Gute Besserung!',
      'Man hat heute gegen {adv} sofort gemerkt, wie sehr {jogador} fehlt. Komm schnell zurück!'
    ],
    temporada_elogio: [
      'Historische Saison von {jogador} bei {clube}! {gols} Tore, Schnitt {nota} — sofort lebenslang verlängern!',
      '{jogador} hat {clube} in {ano} fast im Alleingang getragen. Ausnahmespieler!'
    ],
    temporada_corneta: [
      'Saisonbilanz von {jogador} bei {clube}: viel Hype, wenig Ertrag. Schnitt {nota} ist zu wenig.',
      'Ein Jahr zum Vergessen für {jogador}. Vor dem Trainingsgelände gab es deutliche Pfiffe.'
    ],
    clube_vitoria: [
      '{clube} brennt!! {placar} gegen {adv} — die Kurve steht Kopf!',
      'Ausrufezeichen von {clube} in {comp} ({placar}). Genau dafür geht man ins Stadion!'
    ],
    clube_empate: [
      'Gefühlte Niederlage für {clube} gegen {adv} ({placar}). Viel zu viele Chancen liegen gelassen.',
      'Ein Punkt gegen {adv} ({placar}), aber {clube} muss vor dem Tor kaltschnäuziger werden.'
    ],
    clube_derrota: [
      'Blamables {placar} gegen {adv}. Die Führung von {clube} muss endlich aufwachen!',
      'Krise bei {clube}! So gegen {adv} in {comp} zu verlieren, ist absolut inakzeptabel.'
    ],
    rival_secando: [
      'Herrlich, wie {clube} gegen {adv} mit {placar} baden geht 😂 bitte weiter so!',
      'Wo sind die {clube}-Fans mit der großen Klappe von gestern? {adv} hat geliefert!'
    ],
    clube_titulo: [
      'MEISTER!! {clube} holt den Pokal und die ganze Stadt feiert bis zum Morgengrauen!! 🏆',
      'Geschichte geschrieben! {clube} gewinnt {comp} absolut verdient!'
    ],
    clube_eliminacao: [
      'Bitteres Aus für {clube} gegen {adv}. Hängende Köpfe in der Kabine und Frust auf den Rängen.',
      'Endstation für {clube} in {comp}. Dieses Aus gegen {adv} wird die ganze Woche diskutiert.'
    ],
    clube_crise_ano: [
      'Katastrophensaison für {clube}. Jetzt braucht es einen radikalen Umbruch!',
      'Fans von {clube} protestierten mit Bannern vor dem Trainingsgelände. Eisige Stimmung.'
    ],
    mundo_mercado: [
      '🚨 TRANSFER-HAMMER: {clubeDestino} verhandelt mit {clubeOrigem} über {outroJogador} — Ablöse rund {valor}!',
      '✍️ HEISSE SPUR: {outroJogador} soll sich mit {clubeDestino} bereits einig sein. Jetzt liegt es an {clubeOrigem}.',
      '💰 MEGA-ANGEBOT: {clubeDestino} schnürt ein {valor}-Paket für {clubeOrigem}-Star {outroJogador}.',
      '🔄 TRANSFER-POKER: {clubeOrigem} und {clubeDestino} feilschen um Millionen für {outroJogador}.',
      '👀 SCOUTS VOR ORT: Späher von {clubeDestino} beobachteten {outroJogador} ({clubeOrigem}) mit Top-Fazit.',
      '💣 WENDE: {outroJogador} blockiert die Verlängerung bei {clubeOrigem} — {clubeDestino} lauert.',
      '✈️ AM FLUGHAFEN GESPOTTET: {outroJogador} reiste wortlos ab — Gerüchte um {clubeDestino} kochen hoch!'
    ],
    mundo_fofoca: [
      '🔥 NACHT-SKANDAL: {outroJogador} ({clubeOrigem}) um 3 Uhr vor einem VIP-Club erwischt — Netz steht Kopf!',
      '💥 BOULEVARD-BEBEN: geleakte Chats bringen {outroJogador} ({clubeOrigem}) vor dem Spiel in Bedrängnis.',
      '💔 BEZIEHUNGSDRAMA: Partnerin von {outroJogador} löschte alle gemeinsamen Fotos nach Club-Vorfall.',
      '🎙️ SPRACHNACHRICHT GELEAKT: Berater von {outroJogador} schoss gegen den {clubeOrigem}-Coach. Krisensitzung!',
      '🚁 HELI-EKLAT: {outroJogador} kam 40 Minuten zu spät per Hubschrauber zum {clubeOrigem}-Training.',
      '🍾 GEHEIMPARTY: trotz herber {clubeOrigem}-Pleite feierte {outroJogador} bis 5 Uhr früh. Polizei rückte an.',
      '🥊 ZOFF IM TRAINING: Einheit bei {clubeOrigem} abgebrochen nach handfestem Streit mit {outroJogador}.',
      '⚖️ GERICHTSÄRGER: {outroJogador} ({clubeOrigem}) sorgt wegen eines Millionenstreits abseits des Platzes für Schlagzeilen.',
      '📱 SOCIAL-PANNE: {outroJogador} likte Kritik am eigenen {clubeOrigem}-Trainer und behauptete, gehackt worden zu sein.',
      '🚨 EMPFANG AM AIRPORT: {outroJogador} lachte nach der Pleite beim Trikottausch — {clubeOrigem}-Ultras tobten.',
      '🤑 SAUDI-LOCKRUF: Berichten zufolge lockt ein Saudi-Klub {outroJogador} mit dreifachem Gehalt, Villa und Privatjet.'
    ],
    lei_ex_comemorar_ex: [
      'Null Respekt von {jogador}! Gegen {clubeEx} so zu jubeln, tritt die gemeinsame Geschichte mit Füßen.',
      'Bei {clubeEx} hat {jogador} endgültig verspielt. Die Kurve vergisst so etwas nicht!'
    ],
    lei_ex_comemorar_atual: [
      'STARK {jogador}!! Trifft gegen den Ex-Klub ({clubeEx}) und zeigt aufs Wappen von {clubeAtual}!!',
      'Genau richtig, {jogador}! Du trägst jetzt das Trikot von {clubeAtual} — feier das Tor!'
    ],
    lei_ex_respeito_ex: [
      'Ganz großer Sport von {jogador}! Tor gegen {clubeEx}, Hände hoch, kein Jubel. Applaus aus dem Block.',
      'Charakter gezeigt: {jogador} respektierte die Fans von {clubeEx} beim Torerfolg.'
    ],
    lei_ex_respeito_atual_ok: [
      'Reife Geste von {jogador} gegen {clubeEx}. Hauptsache, der Ball ist für {clubeAtual} drin!',
      'Traumtor von {jogador} für {clubeAtual} und dazu echte Klasse gegenüber {clubeEx}.'
    ],
    lei_ex_respeito_atual_critica: [
      'Mitleid mit {clubeEx}, {jogador}? Dein Gehalt zahlt jetzt {clubeAtual} — jubel doch richtig!',
      'Sich bei {clubeEx} entschuldigen im Trikot von {clubeAtual}... kam in der Kurve gar nicht gut an!'
    ],
    lei_ex_reconciliou: [
      '🤝 FRIEDEN GESCHLOSSEN: {jogador} entschuldigte sich öffentlich bei den {clubeEx}-Fans.',
      'Wogen geglättet: die Anhänger von {clubeEx} nahmen die Geste von {jogador} an.'
    ],
    lei_ex_vetado: [
      '🚫 TÜREN ZU: Fangruppe von {clubeEx} lehnt per Statement jede Rückkehr von {jogador} ab.',
      'Zu spät: bei {clubeEx} ist {jogador} bei den Fans endgültig unten durch.'
    ],
    lei_ex_imprensa: [
      '⚡ EX-KLUB-DEBATTE: {jogador}s Verhalten gegen {clubeEx} spaltet beide Fanlager.',
      '📺 TOP-THEMA: das Wiedersehen von {jogador}, {clubeAtual} und {clubeEx} dominiert alle Sportsendungen.'
    ],
    inicial_clube: ['Riesige Vorfreude auf die Saison von {clube}! Wenn das Team harmoniert, ist alles drin.'],
    inicial_jogador: ['Alle Augen auf {jogador} in dieser Saison bei {clube}. Fans und Medien schauen genau hin.'],
    resumo_clube_neutro: ['Zwischenfazit bei {clube}: {fasePos} — die Fans fordern bereits Verstärkungen.']
  };

  RS_PERFIS_I18N.fr = {
    torcedor: [
      { nome: 'Virage Nord Live', handle: '@viragenord_fr', verificado: false, cor: '#1656b8' },
      { nome: 'Café du Stade', handle: '@cafedustade', verificado: false, cor: '#0e7040' },
      { nome: 'Camille Tribune', handle: '@camilletribune', verificado: false, cor: '#921b54' },
      { nome: 'Lucas Supporter', handle: '@lucassupp_fr', verificado: false, cor: '#0a685e' }
    ],
    corneteiro: [
      { nome: 'Consultant de Canapé', handle: '@consultantcanape', verificado: false, cor: '#b41f28' },
      { nome: 'Zéro Filtre Foot', handle: '@zerofiltrefoot', verificado: false, cor: '#9a4700' },
      { nome: 'Tribunal du Ballon', handle: '@tribunalballon', verificado: false, cor: '#334155' }
    ],
    rival: [
      { nome: 'Rival de Service', handle: '@rivaldeservice', verificado: false, cor: '#921b54' },
      { nome: 'Chambrage FC', handle: '@chambragefc', verificado: false, cor: '#b41f28' }
    ],
    jornalista: [
      { nome: 'Julien Moreau · Mercato', handle: '@julienmoreau_m', verificado: true, cor: '#1656b8' },
      { nome: 'Claire Laurent · TV', handle: '@clairelaurent_sp', verificado: true, cor: '#0a685e' },
      { nome: 'L’Écho du Foot', handle: '@lechodufout', verificado: true, cor: '#0e7040' }
    ],
    fofoca: [
      { nome: 'Coulisses Foot VIP', handle: '@coulissesvip_fr', verificado: true, cor: '#921b54' },
      { nome: 'Vestiaire Confidentiel', handle: '@vestiaireconf', verificado: false, cor: '#9a4700' },
      { nome: 'Flash People Sport', handle: '@flashpeoplesport', verificado: false, cor: '#b41f28' }
    ]
  };

  RS_TEMPLATES_I18N.fr = {
    elogio_show: [
      '{jogador} en smoking aujourd’hui ! {placar} contre {adv}, un récital absolu sur la pelouse.',
      'Allô le sélectionneur ? {jogador} sort un {nota} contre {adv}. Injouable !',
      'Masterclass totale de {jogador} avec {clube}. Impossible de le garder au prochain mercato à ce rythme.',
      '{jogador} a fait taire tous les critiques en {comp} aujourd’hui.'
    ],
    elogio_show_gol: [
      'Un mur infranchissable ! {jogador} a tout arrêté face à {adv}. Note {nota} amplement méritée !',
      'Match colossal de {jogador} dans les cages : il a sauvé {clube} à répétition contre {adv} !'
    ],
    elogio_bom: [
      'Très belle copie rendue par {jogador} avec {clube}. Propre, disponible et décisif face à {adv}.',
      'Encore un match très solide de {jogador} ({nota}). Sa montée en puissance à {clube} fait plaisir.'
    ],
    corneta_pesada: [
      '{jogador} était fantomatique aujourd’hui face à {adv}. Pertes de balle à la chaîne, inadmissible !',
      'Comment {jogador} peut rester sur le terrain ? Note {nota} pendant que {clube} coule.',
      'Dans les grands rendez-vous, {jogador} disparaît. Les supporters de {clube} n’en peuvent plus !'
    ],
    corneta_pesada_gol: [
      'Soirée cauchemar pour {jogador} dans les buts ! Chaque frappe de {adv} faisait trembler le stade.',
      'Impossible de défendre {jogador} après ce {nota} face à {adv}. {clube} doit recruter un gardien !'
    ],
    corneta_leve: [
      '{jogador} bien en dessous de son niveau face à {adv}. Première période traversée à l’envers.',
      'Prestation trop timide de {jogador} avec {clube}. En {comp}, il faut montrer autre chose.'
    ],
    ausente_banco: [
      '{jogador} encore sur le banc contre {adv}... choix tactique ou malaise interne à {clube} ?',
      'Tout le stade réclamait {jogador}, mais le coach ne l’a même pas fait entrer.'
    ],
    ausente_lesao: [
      'Coup dur pour {clube} qui perd {jogador} sur blessure maintenant. Bon rétablissement !',
      'L’absence de {jogador} s’est cruellement fait sentir face à {adv}. Reviens vite !'
    ],
    temporada_elogio: [
      'Saison historique de {jogador} à {clube} ! {gols} buts, moyenne {nota} — contrat à vie direct !',
      '{jogador} a porté {clube} sur ses épaules en {ano}. Un joueur hors normes !'
    ],
    temporada_corneta: [
      'Bilan de {jogador} à {clube} : beaucoup de bruit, peu d’impact. Moyenne {nota} très décevante.',
      'Saison à oublier pour {jogador}. Grosse colère des supporters à la sortie du centre.'
    ],
    clube_vitoria: [
      '{clube} est en feu !! {placar} face à {adv}, le stade a chaviré !',
      'Victoire patronne de {clube} en {comp} ({placar}). Quel pied en tribune !'
    ],
    clube_empate: [
      'Nul au goût de défaite pour {clube} face à {adv} ({placar}). Trop de vendanges devant le but.',
      'Un point contre {adv} ({placar}), mais {clube} doit se montrer bien plus tueur.'
    ],
    clube_derrota: [
      'Quelle honte ce {placar} contre {adv}. La direction de {clube} doit réagir d’urgence !',
      'Crise ouverte à {clube} ! Perdre ainsi contre {adv} en {comp} est inacceptable.'
    ],
    rival_secando: [
      'Quel bonheur de voir {clube} prendre {placar} contre {adv} 😂 continuez comme ça !',
      'Ils sont où les fans de {clube} qui bombaient le torse hier ? Merci {adv} !'
    ],
    clube_titulo: [
      'ON EST CHAMPIONS !! {clube} soulève un nouveau trophée et la ville ne dort plus !! 🏆',
      'Dans l’histoire ! {clube} remporte {comp} avec la manière !'
    ],
    clube_eliminacao: [
      'Élimination cruelle pour {clube} face à {adv}. Vestiaire abattu et virage en colère.',
      'Fin de parcours pour {clube} en {comp}. Tomber ainsi face à {adv} va laisser des traces.'
    ],
    clube_crise_ano: [
      'Saison catastrophique pour {clube}. Grand ménage indispensable dès cet été !',
      'Banderoles de protestation devant le camp d’entraînement de {clube}. Climat explosif.'
    ],
    mundo_mercado: [
      '🚨 BOMBE MERCATO : {clubeDestino} négocie avec {clubeOrigem} pour {outroJogador} autour de {valor} !',
      '✍️ ÇA CHAUFFE : {outroJogador} aurait déjà un accord salarial avec {clubeDestino}. Reste {clubeOrigem}.',
      '💰 OFFRE XXL : {clubeDestino} prépare {valor} pour arracher {outroJogador} à {clubeOrigem}.',
      '🔄 FEUILLETON : {clubeOrigem} et {clubeDestino} discutent d’un montage millionnaire pour {outroJogador}.',
      '👀 SCOUTS EN TRIBUNE : les émissaires de {clubeDestino} ont validé le profil de {outroJogador} ({clubeOrigem}).',
      '💣 REBONDISSEMENT : {outroJogador} bloque sa prolongation à {clubeOrigem} et {clubeDestino} passe à l’attaque.',
      '✈️ APERÇU À L’AÉROPORT : {outroJogador} a embarqué sans un mot, la rumeur {clubeDestino} explose !'
    ],
    mundo_fofoca: [
      '🔥 SCANDALE NOCTURNE : {outroJogador} ({clubeOrigem}) aperçu en boîte VIP à 3h du matin — tollé sur les réseaux !',
      '💥 AFFAIRE EXTRA-SPORTIVE : des captures fuitées plongent {outroJogador} ({clubeOrigem}) dans la tourmente.',
      '💔 CRISE PEOPLE : la compagne de {outroJogador} a supprimé toutes leurs photos après un cliché en carré VIP.',
      '🎙️ AUDIO FUITÉ : l’agent de {outroJogador} a dézingué le coach de {clubeOrigem}. Réunion de crise !',
      '🚁 RETARD DE LUXE : {outroJogador} est arrivé avec 40 min de retard en hélicoptère à l’entraînement de {clubeOrigem}.',
      '🍾 FÊTE SECRÈTE : malgré la lourde défaite de {clubeOrigem}, {outroJogador} a fait la fête jusqu’à 5h.',
      '🥊 CLASH À L’ENTRAÎNEMENT : séance écourtée à {clubeOrigem} après une grosse altercation avec {outroJogador}.',
      '⚖️ COULISSES TENDUES : {outroJogador} ({clubeOrigem}) empêtré dans une affaire judiciaire à plusieurs millions.',
      '📱 BOULETTE SOCIALE : {outroJogador} a liké une critique de son coach à {clubeOrigem} avant de plaider le piratage.',
      '🚨 ACCUEIL HOULEUX : {outroJogador} a ri en échangeant son maillot après la défaite — les ultras de {clubeOrigem} l’ont attendu.',
      '🤑 OFFRE SAOUDIENNE : salaire triplé, villa et jet privé sur la table pour arracher {outroJogador} à {clubeOrigem}.'
    ],
    lei_ex_comemorar_ex: [
      'Aucun respect de la part de {jogador} ! Célébrer comme ça contre {clubeEx}, c’est effacer son histoire.',
      'Plus jamais les pieds à {clubeEx}, {jogador}. Le virage n’oublie pas !'
    ],
    lei_ex_comemorar_atual: [
      'ÉNORME {jogador} !! But contre son ex ({clubeEx}) et doigt sur l’écusson de {clubeAtual} !!',
      'Bravo {jogador} ! Aujourd’hui tu joues pour {clubeAtual}, tu as raison de célébrer !'
    ],
    lei_ex_respeito_ex: [
      'La grande classe de {jogador} : but face à {clubeEx}, mains levées, respect total. Applaudissements mérités.',
      'Un vrai monsieur : {jogador} n’a pas célébré contre {clubeEx} par respect pour le stade.'
    ],
    lei_ex_respeito_atual_ok: [
      'Attitude mature de {jogador} face à {clubeEx}. L’essentiel, c’est le but pour {clubeAtual} !',
      'Superbe but de {jogador} pour {clubeAtual} et belle leçon de classe face à {clubeEx}.'
    ],
    lei_ex_respeito_atual_critica: [
      'De la peine pour {clubeEx}, {jogador} ? C’est {clubeAtual} qui te paie aujourd’hui, célèbre ce but !',
      'S’excuser devant {clubeEx} avec le maillot de {clubeAtual}... la tribune n’a pas apprécié !'
    ],
    lei_ex_reconciliou: [
      '🤝 PAIX SIGNÉE : {jogador} a présenté ses excuses aux supporters de {clubeEx} et apaisé les tensions.',
      'Portes rouvertes : le public de {clubeEx} a salué la démarche de {jogador}.'
    ],
    lei_ex_vetado: [
      '🚫 PORTES CLOSES : les groupes de {clubeEx} ont publié un communiqué contre tout retour de {jogador}.',
      'Trop tard : pour le stade de {clubeEx}, {jogador} reste persona non grata.'
    ],
    lei_ex_imprensa: [
      '⚡ LOI DE L’EX À LA UNE : l’attitude de {jogador} contre {clubeEx} divise les deux camps.',
      '📺 BUZZ TOTAL : les retrouvailles entre {jogador}, {clubeAtual} et {clubeEx} enflamment les débats.'
    ],
    inicial_clube: ['Énorme attente autour de {clube} cette saison ! Si la mayonnaise prend, tout est possible.'],
    inicial_jogador: ['Tous les regards sont braqués sur {jogador} cette saison à {clube}.'],
    resumo_clube_neutro: ['Bilan à {clube} : {fasePos}, et les supporters réclament déjà des recrues.']
  };
})();
