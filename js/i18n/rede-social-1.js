// ===== i18n: REDE SOCIAL — PERFIS E TEMPLATES (pt-PT, es, en) =====
(function () {
  if (typeof RS_PERFIS_I18N === 'undefined' || typeof RS_TEMPLATES_I18N === 'undefined') return;

  RS_PERFIS_I18N['pt-PT'] = {
    torcedor: [
      { nome: 'Bancada Central', handle: '@bancadacentral_pt', verificado: false, cor: '#1656b8' },
      { nome: 'Zé da Tasca', handle: '@zedatasca_fc', verificado: false, cor: '#0e7040' },
      { nome: 'Inês da Superior', handle: '@inessuperior', verificado: false, cor: '#921b54' },
      { nome: 'Rui do Estádio', handle: '@ruidoestadio', verificado: false, cor: '#0a685e' },
      { nome: 'Relato de Domingo', handle: '@relatodomingo', verificado: false, cor: '#562c8f' }
    ],
    corneteiro: [
      { nome: 'Bota-Abaixo FC', handle: '@botaabaixofc', verificado: false, cor: '#b41f28' },
      { nome: 'Tribunal da Bola PT', handle: '@tribunalbolapt', verificado: false, cor: '#334155' },
      { nome: 'Treinador de Bancada', handle: '@treinadorbancada', verificado: false, cor: '#9a4700' },
      { nome: 'Sem Filtros Desporto', handle: '@semfiltros_pt', verificado: false, cor: '#b41f28' }
    ],
    rival: [
      { nome: 'Azia do Rival', handle: '@aziadorival', verificado: false, cor: '#921b54' },
      { nome: 'Secador Oficial PT', handle: '@secador_pt', verificado: false, cor: '#b41f28' },
      { nome: 'Bancada Oposta', handle: '@bancadaoposta', verificado: false, cor: '#334155' }
    ],
    jornalista: [
      { nome: 'Diogo Mendes · Mercado', handle: '@diogomendes_merc', verificado: true, cor: '#1656b8' },
      { nome: 'Sofia Duarte · Desporto', handle: '@sofiaduarte_tv', verificado: true, cor: '#0a685e' },
      { nome: 'Diário da Bola', handle: '@diariodabola_pt', verificado: true, cor: '#0e7040' },
      { nome: 'Furo Desportivo', handle: '@furodesportivo', verificado: true, cor: '#1d4ed8' }
    ],
    fofoca: [
      { nome: 'Bastidores VIP', handle: '@bastidoresvip_pt', verificado: true, cor: '#921b54' },
      { nome: 'Balneário Aberto', handle: '@balnearioaberto', verificado: false, cor: '#9a4700' },
      { nome: 'Paparazzi da Noite', handle: '@paparazzinoite', verificado: false, cor: '#b41f28' }
    ]
  };

  RS_TEMPLATES_I18N['pt-PT'] = {
    elogio_show: [
      '{jogador} jogou de fato e gravata hoje! {placar} frente ao {adv} com uma exibição de encher o olho.',
      'Nota {nota} contra o {adv} — {jogador} está num momento de forma brutal! A seleção tem de estar atenta.',
      'Que jogão de {jogador} pelo {clube}. A continuar assim, vai ser impossível segurá-lo no próximo mercado.',
      '{jogador} calou todos os críticos hoje em {comp}. Quem duvidou já está a apagar os comentários.'
    ],
    elogio_show_gol: [
      'Muralha autêntica! {jogador} fechou a baliza frente ao {adv} e fez defesas do outro mundo. Nota {nota}!',
      'Exibição monumental de {jogador} entre os postes. Salvou o {clube} vezes sem conta contra o {adv}!'
    ],
    elogio_bom: [
      'Boa exibição de {jogador} hoje pelo {clube}. Seguro, disponível e sempre ligado ao jogo contra o {adv}.',
      'Mais um jogo muito consistente de {jogador} (nota {nota}). A evolução no {clube} salta à vista.',
      '{jogador} está a atravessar uma excelente fase com a camisola do {clube}.'
    ],
    corneta_pesada: [
      '{jogador} hoje foi menos um em campo frente ao {adv}. Passes falhados atrás de passes falhados!',
      'Inacreditável o que {jogador} falhou hoje pelo {clube}. Nota {nota} ainda foi simpática para esta exibição.',
      'Quando o jogo aperta, {jogador} desaparece. O {clube} precisa de muito mais compromisso!',
      'Mais um jogo para esquecer de {jogador}. Se chegar uma proposta razoável, é aproveitar já.'
    ],
    corneta_pesada_gol: [
      'Noite para esquecer de {jogador} na baliza! Cada remate do {adv} era um susto enorme.',
      'Não dá para defender {jogador} depois disto. Nota {nota} contra o {adv} diz tudo!'
    ],
    corneta_leve: [
      '{jogador} esteve abaixo do habitual hoje contra o {adv}. Faltou intensidade na primeira parte.',
      'Exibição algo cinzenta de {jogador} pelo {clube}. Em {comp} exige-se outra garra.'
    ],
    ausente_banco: [
      '{jogador} novamente no banco frente ao {adv}... perdeu espaço ou é opção tática do mister?',
      'Os adeptos pediam {jogador}, mas o treinador deixou-o no banco. O {clube} tem muito que explicar.'
    ],
    ausente_lesao: [
      'Que azar para o {clube} perder {jogador} por lesão nesta fase. Rápida recuperação!',
      'Notou-se bem a falta de {jogador} hoje contra o {adv}. Volta depressa!'
    ],
    temporada_elogio: [
      'Época histórica de {jogador} no {clube}! {gols} golos, média {nota} e os adeptos já pedem renovação vitalícia.',
      '{jogador} carregou o {clube} às costas em {ano}. Jogador de outro campeonato!'
    ],
    temporada_corneta: [
      'Balanço da época de {jogador} no {clube}: muita expectativa, pouco rendimento. Média {nota} muito curta.',
      'Época para esquecer de {jogador}. Os adeptos perderam a paciência à saída do centro de treinos.'
    ],
    clube_vitoria: [
      'Grande vitória do {clube}! {placar} frente ao {adv} para encher a bancada de orgulho!',
      'Triunfo categórico do {clube} em {comp} ({placar}). Assim vale a pena ir ao estádio!'
    ],
    clube_empate: [
      'Empate com sabor a derrota para o {clube} contra o {adv} ({placar}). Desperdiçámos demasiadas ocasiões.',
      'Um ponto frente ao {adv} ({placar}), mas o {clube} tem de ser mais eficaz na finalização.'
    ],
    clube_derrota: [
      'Vergonha este {placar} frente ao {adv}. A direção do {clube} tem de acordar antes que a época descambe!',
      'Crise instalada no {clube}! Perder assim contra o {adv} em {comp} é inaceitável.'
    ],
    rival_secando: [
      'Que maravilha ver o {clube} levar {placar} do {adv} 😂 continuem assim!',
      'Onde andam os adeptos do {clube} que ontem já festejavam? O {adv} tratou do assunto!'
    ],
    clube_titulo: [
      'É CAMPEÃO!! O {clube} ergue mais um troféu e a festa não vai ter hora para acabar!! 🏆',
      'História escrita! O {clube} conquista {comp} com toda a justiça!'
    ],
    clube_eliminacao: [
      'Eliminação duríssima para o {clube} frente ao {adv}. O balneário saiu cabisbaixo.',
      'Fim de linha para o {clube} em {comp}. Cair assim contra o {adv} vai gerar contestação forte.'
    ],
    clube_crise_ano: [
      'Época desastrosa do {clube}. Urge uma remodelação profunda no plantel e na direção!',
      'Adeptos do {clube} protestaram junto ao centro de treinos no fecho da época.'
    ],
    mundo_mercado: [
      '🚨 BOMBA NO MERCADO: {clubeDestino} abriu negociações para contratar {outroJogador} ao {clubeOrigem} por cerca de {valor}!',
      '✍️ AQUECEU: {outroJogador} já terá chegado a acordo salarial com o {clubeDestino}. Falta convencer o {clubeOrigem}.',
      '💰 PROPOSTA FORTE: {clubeDestino} prepara oferta na ordem dos {valor} por {outroJogador}, figura do {clubeOrigem}.',
      '🔄 NOVELA DE VERÃO: {clubeOrigem} e {clubeDestino} discutem pacote milionário por {outroJogador}.',
      '👀 OLHEIROS NA BANCADA: emissários do {clubeDestino} observaram {outroJogador} ({clubeOrigem}) e deram luz verde.',
      '💣 REVIRAVOLTA: {outroJogador} travou a renovação no {clubeOrigem} e o {clubeDestino} já tenta desviar o jogador.',
      '✈️ VISTO NO AEROPORTO: {outroJogador} embarcou em silêncio e dispararam os rumores de ida para o {clubeDestino}!'
    ],
    mundo_fofoca: [
      '🔥 ESCÂNDALO DE MADRUGADA: {outroJogador} ({clubeOrigem}) foi apanhado à saída de uma discoteca VIP e a polémica rebentou nas redes!',
      '💥 POLÉMICA FORA DE CAMPO: mensagens divulgadas apontam crise conjugal envolvendo {outroJogador}, do {clubeOrigem}.',
      '💔 NOVELA COMPLETA: a companheira de {outroJogador} apagou todas as fotos após flagra num camarote VIP.',
      '🎙️ ÁUDIO VAZADO: empresário de {outroJogador} criticou o treinador do {clubeOrigem} num grupo privado. Direção reuniu de urgência!',
      '🚁 CHEGADA POLÉMICA: {outroJogador} chegou 40 minutos atrasado ao treino do {clubeOrigem} de helicóptero. Veteranos indignados.',
      '🍾 FESTA PRIVADA: mesmo após derrota pesada do {clubeOrigem}, {outroJogador} deu festa até às 5h da manhã.',
      '🥊 TENSÃO NO TREINO: sessão do {clubeOrigem} terminou mais cedo após discussão acesa entre {outroJogador} e um colega.',
      '⚖️ BASTIDORES TENSOS: {outroJogador} ({clubeOrigem}) envolvido em processo judicial milionário fora das quatro linhas.',
      '📱 GAFE NAS REDES: {outroJogador} pôs gosto num post a criticar o treinador do {clubeOrigem} e alegou que a conta foi invadida.',
      '🚨 RECEÇÃO QUENTE: {outroJogador} trocou de camisola a rir após derrota do {clubeOrigem} e os adeptos cobraram no aeroporto.',
      '🤑 PROPOSTA MILIONÁRIA: clube da Arábia ofereceu o triplo do salário, mansão e avião privado para levar {outroJogador} do {clubeOrigem}.'
    ],
    lei_ex_comemorar_ex: [
      'Que falta de respeito de {jogador}! Festejou o golo frente ao {clubeEx} como se não tivesse história aqui!',
      'No {clubeEx}, {jogador} fechou as portas de vez. A bancada não esquece esta provocação!'
    ],
    lei_ex_comemorar_atual: [
      'ENORME {jogador}!! Marcou ao antigo clube ({clubeEx}) e apontou para o símbolo do {clubeAtual}!!',
      'É assim mesmo, {jogador}! Hoje defendes o {clubeAtual} e tens todo o direito de festejar!'
    ],
    lei_ex_respeito_ex: [
      'Classe pura de {jogador}! Marcou ao {clubeEx}, levantou as mãos e respeitou a nossa história. Aplausos merecidos.',
      'Mostrou caráter: {jogador} não festejou frente ao {clubeEx} e ganhou o respeito da bancada.'
    ],
    lei_ex_respeito_atual_ok: [
      'Postura madura de {jogador} frente ao {clubeEx}. O que interessa é que marcou pelo {clubeAtual}!',
      'Grande golo de {jogador} pelo {clubeAtual} e ainda deu uma lição de respeito contra o {clubeEx}.'
    ],
    lei_ex_respeito_atual_critica: [
      'Com pena do {clubeEx}, {jogador}? Quem te paga hoje é o {clubeAtual}! Festeja como deve ser!',
      'Pedir desculpa ao {clubeEx} com a camisola do {clubeAtual} vestida... a bancada não gostou nada!'
    ],
    lei_ex_reconciliou: [
      '🤝 PAZES FEITAS: {jogador} pediu desculpa publicamente aos adeptos do {clubeEx} e o ambiente serenou.',
      'Portas reabertas: a bancada do {clubeEx} aceitou o gesto de {jogador} após toda a polémica.'
    ],
    lei_ex_vetado: [
      '🚫 PORTAS FECHADAS: claque do {clubeEx} emitiu comunicado a vetar qualquer regresso de {jogador}.',
      'Não colou: os adeptos do {clubeEx} deixaram claro que {jogador} não é bem-vindo no estádio.'
    ],
    lei_ex_imprensa: [
      '⚡ LEI DO EX EM DESTAQUE: a atitude de {jogador} frente ao {clubeEx} dividiu opiniões e dominou os debates.',
      '📺 REPERCUSSÃO TOTAL: o reencontro entre {jogador}, {clubeAtual} e {clubeEx} é o tema do dia.'
    ],
    inicial_clube: ['Grandes expectativas para a época do {clube}! Se o plantel encaixar, dá para lutar por tudo.'],
    inicial_jogador: ['Atenção a {jogador} esta época pelo {clube}. Adeptos e imprensa acompanham de perto.'],
    resumo_clube_neutro: ['Balanço da fase no {clube}: {fasePos} e os adeptos já pedem reforços no mercado.']
  };

  RS_PERFIS_I18N.es = {
    torcedor: [
      { nome: 'Fondo Sur Oficial', handle: '@fondosur_ok', verificado: false, cor: '#1656b8' },
      { nome: 'Peña El Balón', handle: '@penaelbalon', verificado: false, cor: '#0e7040' },
      { nome: 'Camila de la Grada', handle: '@camilagrada', verificado: false, cor: '#921b54' },
      { nome: 'Mateo Futbolero', handle: '@mateofut_es', verificado: false, cor: '#0a685e' },
      { nome: 'Charla de Entretiempo', handle: '@charlaentretiempo', verificado: false, cor: '#562c8f' }
    ],
    corneteiro: [
      { nome: 'El Var del Sofá', handle: '@elvardelsofa', verificado: false, cor: '#b41f28' },
      { nome: 'Cero Paciencia FC', handle: '@ceropacienciafc', verificado: false, cor: '#9a4700' },
      { nome: 'Tribunal Futbolero', handle: '@tribunalfut', verificado: false, cor: '#334155' },
      { nome: 'Crítico de Turno', handle: '@criticodeturno', verificado: false, cor: '#b41f28' }
    ],
    rival: [
      { nome: 'Antifán Oficial', handle: '@antifan_ok', verificado: false, cor: '#921b54' },
      { nome: 'Rival de Guardia', handle: '@rivaldeguardia', verificado: false, cor: '#b41f28' },
      { nome: 'La Otra Vereda', handle: '@laotravereda', verificado: false, cor: '#334155' }
    ],
    jornalista: [
      { nome: 'Carlos Vega · Fichajes', handle: '@carlosvega_ok', verificado: true, cor: '#1656b8' },
      { nome: 'Lucía Morales · TV', handle: '@luciamorales_dep', verificado: true, cor: '#0a685e' },
      { nome: 'Diario del Gol', handle: '@diariodelgol', verificado: true, cor: '#0e7040' },
      { nome: 'Central Mercato ES', handle: '@centralmercato_es', verificado: true, cor: '#1d4ed8' }
    ],
    fofoca: [
      { nome: 'Salseo Futbolero', handle: '@salseofutbolero', verificado: true, cor: '#921b54' },
      { nome: 'Cámara Oculta VIP', handle: '@camaravip_fut', verificado: true, cor: '#562c8f' },
      { nome: 'Pasillos del Vestuario', handle: '@pasillosvestuario', verificado: false, cor: '#9a4700' }
    ]
  };

  RS_TEMPLATES_I18N.es = {
    elogio_show: [
      '¡Qué escándalo lo de {jogador}! {placar} ante {adv} y jugó en smoking de principio a fin. Crack total.',
      'Que llame el seleccionador ya: {jogador} sacó un {nota} contra {adv}. Partidazo de otro planeta.',
      'Lo que jugó hoy {jogador} con {clube} no tiene sentido. En el próximo mercado van a llover ofertas.',
      '{jogador} cerró bocas hoy en {comp}. Todos los que lo criticaron la semana pasada ahora están calladitos.'
    ],
    elogio_show_gol: [
      '¡Un muro infranqueable! {jogador} tapó absolutamente todo contra {adv}. Nota {nota} más que merecida.',
      'Exhibición descomunal de {jogador} bajo palos. Salvó a {clube} una y otra vez frente a {adv}!'
    ],
    elogio_bom: [
      'Gran partido de {jogador} hoy con {clube}. Firme, participativo y pidiendo el balón contra {adv}.',
      'Otra actuación muy sólida de {jogador} (nota {nota}). Su crecimiento en {clube} es evidente.',
      '{jogador} está en un momento dulce vistiendo la camiseta de {clube}.'
    ],
    corneta_pesada: [
      '{jogador} hoy restó más de lo que sumó ante {adv}. Impreciso, lento y perdido en el campo.',
      'Alguien que explique cómo {jogador} jugó todo el partido. Nota {nota} y {clube} pagando los platos rotos.',
      'En las citas grandes {jogador} desaparece. La afición de {clube} ya perdió la paciencia.',
      'Partido para el olvido de {jogador}. Si llega una buena oferta, hay que venderlo sin pensarlo.'
    ],
    corneta_pesada_gol: [
      '¡Manos de mantequilla hoy {jogador}! Cada disparo de {adv} fue un microinfarto en la grada.',
      'Imposible defender a {jogador} tras este partido. Nota {nota} ante {adv} y muchas dudas en la portería.'
    ],
    corneta_leve: [
      'Hoy {jogador} estuvo muy por debajo de su nivel frente a {adv}. Le faltó chispa.',
      'Partido demasiado plano de {jogador} en {clube}. En {comp} hay que meter otra marcha.'
    ],
    ausente_banco: [
      '{jogador} otra vez en el banquillo contra {adv}... ¿decisión técnica o lío interno en {clube}?',
      'La grada pedía a {jogador} y el míster ni lo sacó a calentar. Nadie entiende qué pasa en {clube}.'
    ],
    ausente_lesao: [
      'Qué mala suerte para {clube} perder a {jogador} por lesión justo ahora. ¡Mucho ánimo en la recuperación!',
      'Se notó muchísimo la ausencia de {jogador} hoy ante {adv}. ¡Vuelve pronto!'
    ],
    temporada_elogio: [
      '¡Temporada histórica de {jogador} en {clube}! {gols} goles, media de {nota} y la afición pide estatua.',
      '{jogador} se echó a {clube} a la espalda en {ano}. Futbolista generacional.'
    ],
    temporada_corneta: [
      'Resumen del año de {jogador} en {clube}: mucho ruido y pocas nueces. Media {nota} muy floja.',
      'Temporada para olvidar de {jogador}. La grada estalló a la salida de la ciudad deportiva.'
    ],
    clube_vitoria: [
      '¡Qué victoria de {clube}! {placar} sobre {adv} para hacer vibrar a toda la hinchada.',
      'Triunfo de autoridad de {clube} en {comp} ({placar}). ¡Así da gusto llenar el estadio!'
    ],
    clube_empate: [
      'Empate con sabor a poco para {clube} ante {adv} ({placar}). Perdonamos demasiado arriba.',
      'Un punto ante {adv} ({placar}), pero a {clube} le faltó colmillo en el área rival.'
    ],
    clube_derrota: [
      'Bochorno total este {placar} ante {adv}. ¡La directiva de {clube} tiene que reaccionar ya!',
      'Crisis abierta en {clube}. Caer así frente a {adv} en {comp} es inadmisible.'
    ],
    rival_secando: [
      'Qué maravilla ver a {clube} llevarse un {placar} de {adv} 😂 ¡que siga la racha!',
      '¿Dónde está la gente de {clube} que ayer sacaba pecho? {adv} los bajó de la nube.'
    ],
    clube_titulo: [
      '¡¡CAMPEONES!! {clube} levanta otro trofeo y esta noche no duerme nadie en la ciudad 🏆',
      '¡Historia pura! {clube} conquista {comp} con total merecimiento.'
    ],
    clube_eliminacao: [
      'Eliminación durísima para {clube} frente a {adv}. Vestuario hundido y grada furiosa.',
      'Se acabó el sueño de {clube} en {comp}. Caer así ante {adv} traerá cola toda la semana.'
    ],
    clube_crise_ano: [
      'Temporada desastrosa de {clube}. Hace falta una limpia urgente en la plantilla y en los despachos.',
      'Protestas de la afición de {clube} a las puertas del entrenamiento. Ambiente irrespirable.'
    ],
    mundo_mercado: [
      '🚨 BOMBAZO EN EL MERCADO: {clubeDestino} negocia para fichar a {outroJogador} de {clubeOrigem} por unos {valor}.',
      '✍️ MUY CALIENTE: {outroJogador} ya tendría acuerdo salarial con {clubeDestino}. Solo falta el OK de {clubeOrigem}.',
      '💰 OFERTÓN: {clubeDestino} prepara {valor} por {outroJogador}, estrella de {clubeOrigem}.',
      '🔄 CULEBRÓN DEL MERCADO: {clubeOrigem} y {clubeDestino} negocian un paquete millonario por {outroJogador}.',
      '👀 OJEADORES PRESENTES: emisarios de {clubeDestino} siguieron de cerca a {outroJogador} ({clubeOrigem}).',
      '💣 GIRO INESPERADO: {outroJogador} frena su renovación con {clubeOrigem} y {clubeDestino} acecha.',
      '✈️ CAZADO EN EL AEROPUERTO: {outroJogador} voló sin hacer declaraciones y crecen los rumores con {clubeDestino}.'
    ],
    mundo_fofoca: [
      '🔥 ESCÁNDALO DE MADRUGADA: {outroJogador} ({clubeOrigem}) fue cazado saliendo de un reservado VIP y estalló el lío en redes.',
      '💥 SALSEO TOTAL: capturas filtradas apuntan a una infidelidad de {outroJogador} ({clubeOrigem}) horas antes de concentrarse.',
      '💔 CULEBRÓN: la pareja de {outroJogador} borró todas sus fotos tras el escándalo en un palco VIP.',
      '🎙️ AUDIO FILTRADO: el agente de {outroJogador} cargó contra el técnico de {clubeOrigem} por WhatsApp. ¡Reunión urgente!',
      '🚁 LUJO Y RETRASO: {outroJogador} llegó 40 minutos tarde al entrenamiento de {clubeOrigem} en helicóptero.',
      '🍾 FIESTA SECRETA: pese a la dura derrota de {clubeOrigem}, {outroJogador} montó fiesta hasta las 5 de la mañana.',
      '🥊 TENSIÓN EN EL ENTRENO: discusión fuerte entre {outroJogador} y un compañero en {clubeOrigem}. Tuvieron que separarlos.',
      '⚖️ LÍO JUDICIAL: {outroJogador} ({clubeOrigem}) envuelto en una demanda millonaria fuera de los terrenos de juego.',
      '📱 METEDURA DE PATA: {outroJogador} dio "me gusta" a un post contra su entrenador en {clubeOrigem} y dijo que lo hackearon.',
      '🚨 RECIBIMIENTO CALIENTE: {outroJogador} cambió camiseta entre risas tras perder y la afición de {clubeOrigem} lo esperó en el aeropuerto.',
      '🤑 OFERTA DE ARABIA: aseguran que un club saudí ofrece el triple de sueldo, mansión y jet privado por {outroJogador}.'
    ],
    lei_ex_comemorar_ex: [
      '¡Qué falta de memoria, {jogador}! Celebrar así un gol contra {clubeEx} es tirar tu historia a la basura.',
      'En {clubeEx} no vuelves a pisar jamás, {jogador}. La grada no perdona una provocación así.'
    ],
    lei_ex_comemorar_atual: [
      '¡GRANDE {jogador}!! Gol a su ex ({clubeEx}) y besando el escudo de {clubeAtual}. ¡Ídolo absoluto!',
      'Así se hace, {jogador}. Hoy defiendes a {clubeAtual} y los goles se celebran con alma.'
    ],
    lei_ex_respeito_ex: [
      'Señorío puro de {jogador}. Marcó ante {clubeEx}, levantó las manos y respetó nuestra historia. Aplausos.',
      'Puede vestir otra camiseta, pero {jogador} demostró clase respetando a la grada de {clubeEx}.'
    ],
    lei_ex_respeito_atual_ok: [
      'Gestazo maduro de {jogador} ante {clubeEx}. Lo importante es que el gol sumó para {clubeAtual}.',
      'Golazo de {jogador} con {clubeAtual} y lección de respeto frente a {clubeEx}.'
    ],
    lei_ex_respeito_atual_critica: [
      '¿Te dio penita {clubeEx}, {jogador}? Hoy te paga {clubeAtual}, ¡celebra el gol como toca!',
      'Pidiendo perdón a {clubeEx} con la camiseta de {clubeAtual}... a la hinchada no le sentó nada bien.'
    ],
    lei_ex_reconciliou: [
      '🤝 PACES HECHAS: {jogador} pidió disculpas públicas a la afición de {clubeEx} y bajó la tensión.',
      'Tras tanta polémica, {jogador} vuelve a tener las puertas abiertas en {clubeEx}.'
    ],
    lei_ex_vetado: [
      '🚫 PUERTAS CERRADAS: la grada de {clubeEx} emitió comunicado vetando cualquier regreso de {jogador}.',
      'No coló: la afición de {clubeEx} dejó claro que {jogador} es persona non grata en el estadio.'
    ],
    lei_ex_imprensa: [
      '⚡ LEY DEL EX EN PORTADA: el gesto de {jogador} frente a {clubeEx} divide a las dos aficiones.',
      '📺 REPERCUSIÓN TOTAL: el reencuentro entre {jogador}, {clubeAtual} y {clubeEx} arrasa en redes.'
    ],
    inicial_clube: ['¡Ilusión por las nubes en {clube} esta temporada! Si el bloque carbura, se puede pelear por todo.'],
    inicial_jogador: ['Todos los focos puestos en {jogador} este año con {clube}. Grada y prensa no le quitan ojo.'],
    resumo_clube_neutro: ['Balance en {clube}: {fasePos} y la hinchada ya pide fichajes en la próxima ventana.']
  };

  RS_PERFIS_I18N.en = {
    torcedor: [
      { nome: 'North Stand Voice', handle: '@northstand_fc', verificado: false, cor: '#1656b8' },
      { nome: 'Dave at the Pub', handle: '@daveatthepub90', verificado: false, cor: '#0e7040' },
      { nome: 'Chloe Matchday', handle: '@chloematchday', verificado: false, cor: '#921b54' },
      { nome: 'Terrace Talk', handle: '@terracetalk_uk', verificado: false, cor: '#0a685e' },
      { nome: 'Half-Time Pint', handle: '@halftimepint', verificado: false, cor: '#562c8f' }
    ],
    corneteiro: [
      { nome: 'Armchair Pundit', handle: '@armchairpundit_', verificado: false, cor: '#b41f28' },
      { nome: 'Zero Patience FC', handle: '@zeropatiencefc', verificado: false, cor: '#9a4700' },
      { nome: 'Touchline Rant', handle: '@touchlinerant', verificado: false, cor: '#334155' },
      { nome: 'Cold Takes Football', handle: '@coldtakesftbl', verificado: false, cor: '#b41f28' }
    ],
    rival: [
      { nome: 'Banter Patrol', handle: '@banterpatrol_', verificado: false, cor: '#921b54' },
      { nome: 'Rival Watch Daily', handle: '@rivalwatch99', verificado: false, cor: '#b41f28' },
      { nome: 'Away End Tears', handle: '@awayendtears', verificado: false, cor: '#334155' }
    ],
    jornalista: [
      { nome: 'Liam Carter · Transfers', handle: '@liamcarter_sky', verificado: true, cor: '#1656b8' },
      { nome: 'Hannah Reed · Football', handle: '@hannahreed_tv', verificado: true, cor: '#0a685e' },
      { nome: 'The Back Page', handle: '@thebackpage_uk', verificado: true, cor: '#0e7040' },
      { nome: 'Transfer Desk Live', handle: '@transferdesklive', verificado: true, cor: '#1d4ed8' }
    ],
    fofoca: [
      { nome: 'Tunnel Whisperer', handle: '@tunnelwhisperer', verificado: true, cor: '#921b54' },
      { nome: 'VIP Paps Sport', handle: '@vippapssport', verificado: true, cor: '#562c8f' },
      { nome: 'Dressing Room Leak', handle: '@dressingroomleak', verificado: false, cor: '#9a4700' }
    ]
  };

  RS_TEMPLATES_I18N.en = {
    elogio_show: [
      '{jogador} ran the show today! {placar} against {adv} and he made it look effortless. Pure class.',
      'Someone call the national team boss — {jogador} dropped a {nota} against {adv}. Unplayable!',
      'Ridiculous display from {jogador} for {clube}. No chance they keep hold of him next window if this continues.',
      '{jogador} silenced every single doubter in {comp} today. Plenty of deleted tweets right now.'
    ],
    elogio_show_gol: [
      'An absolute brick wall! {jogador} kept {adv} out all night. That {nota} rating is fully earned!',
      'Superhuman performance from {jogador} between the sticks. Bailed {clube} out time and again vs {adv}!'
    ],
    elogio_bom: [
      'Really tidy shift from {jogador} for {clube} today. Composed, sharp and always demanding the ball vs {adv}.',
      'Another solid outing for {jogador} ({nota}). His development at {clube} is clear to see.',
      '{jogador} is in seriously good nick right now in a {clube} shirt.'
    ],
    corneta_pesada: [
      '{jogador} was a passenger out there against {adv}. Misplaced passes, zero urgency — nowhere near good enough.',
      'How does {jogador} stay on the pitch for that? A {nota} rating while {clube} drop points is unacceptable.',
      'Big game comes around and {jogador} goes missing again. {clube} fans have had enough.',
      'One to forget for {jogador}. If any bid comes in next window, drive him to the airport yourself.'
    ],
    corneta_pesada_gol: [
      'Calamity in goal from {jogador} today! Every shot from {adv} felt like a heart attack.',
      'Cannot defend {jogador} after that display. A {nota} vs {adv} — {clube} desperately need a new keeper.'
    ],
    corneta_leve: [
      '{jogador} was well off the pace against {adv}. Looked asleep in the first half.',
      'Pretty flat outing from {jogador} for {clube}. You need far more bite in {comp}.'
    ],
    ausente_banco: [
      '{jogador} left on the bench again vs {adv}... tactical tweak or falling out with the gaffer at {clube}?',
      'Fans chanting for {jogador} and he never even got stripped. Baffling call from {clube}.'
    ],
    ausente_lesao: [
      'Gutting blow for {clube} losing {jogador} to injury right now. Wishing him a speedy recovery!',
      '{clube} really missed {jogador} against {adv} today. Hurry back!'
    ],
    temporada_elogio: [
      'What a campaign from {jogador} at {clube}! {gols} goals, {nota} average — give him a lifetime deal already.',
      '{jogador} carried {clube} all through {ano}. Genuine generational talent.'
    ],
    temporada_corneta: [
      '{jogador} at {clube} this year: huge hype, minimal end product. A {nota} average says it all.',
      'A season to forget for {jogador}. Fans made their feelings heard outside the training ground.'
    ],
    clube_vitoria: [
      '{clube} are flying!! {placar} over {adv} — what a night for the supporters!',
      'Statement win for {clube} in {comp} ({placar}). Worth every penny of the season ticket!'
    ],
    clube_empate: [
      'Feels like two points dropped for {clube} against {adv} ({placar}). Far too wasteful in front of goal.',
      'A point away at {adv} ({placar}), though {clube} really need to sharpen up in the final third.'
    ],
    clube_derrota: [
      'Embarrassing {placar} defeat to {adv}. The {clube} board need to wake up before the season collapses!',
      'Full-blown crisis at {clube}. Losing like that to {adv} in {comp} is disgraceful.'
    ],
    rival_secando: [
      'Inject {clube} losing {placar} to {adv} straight into my veins 😂 long may it continue!',
      'Awfully quiet from {clube} fans tonight after all that talk yesterday. Fair play to {adv}!'
    ],
    clube_titulo: [
      'CHAMPIONS!! {clube} lift the trophy and the whole city is partying tonight!! 🏆',
      'History made! {clube} win {comp} and etch their names into club folklore.'
    ],
    clube_eliminacao: [
      'Heartbreaking exit for {clube} against {adv}. Heads on the floor in the dressing room.',
      'End of the road for {clube} in {comp}. Going out like that to {adv} will sting all week.'
    ],
    clube_crise_ano: [
      'Disaster of a season for {clube}. Full squad clear-out needed from top to bottom!',
      'Angry {clube} supporters gathered outside the training ground at full-time. Toxic atmosphere.'
    ],
    mundo_mercado: [
      '🚨 BREAKING: {clubeDestino} have opened talks to sign {outroJogador} from {clubeOrigem} in a {valor} deal!',
      '✍️ PERSONAL TERMS CLOSE: {outroJogador} is understood to have agreed wages with {clubeDestino}. Club-to-club talks next.',
      '💰 BIG BID INCOMING: {clubeDestino} preparing a {valor} offer for {clubeOrigem} standout {outroJogador}.',
      '🔄 TRANSFER SAGA: {clubeOrigem} and {clubeDestino} locked in negotiations over a blockbuster package for {outroJogador}.',
      '👀 SCOUTS IN ATTENDANCE: {clubeDestino} watched {outroJogador} ({clubeOrigem}) closely and gave the green light.',
      '💣 LATE TWIST: {outroJogador} has stalled on a new {clubeOrigem} deal as {clubeDestino} circle to hijack.',
      '✈️ AIRPORT WATCH: {outroJogador} spotted boarding without comment as {clubeDestino} rumours go into overdrive!'
    ],
    mundo_fofoca: [
      '🔥 LATE-NIGHT DRAMA: {outroJogador} ({clubeOrigem}) was snapped leaving a VIP club at 3am — social media is in meltdown!',
      '💥 OFF-PITCH SCANDAL: leaked screenshots spark uproar around {outroJogador} ({clubeOrigem}) hours before team camp.',
      '💔 TABLOID STORM: {outroJogador}’s partner wiped every photo together after a VIP booth sighting.',
      '🎙️ LEAKED VOICE NOTE: {outroJogador}’s agent slammed the {clubeOrigem} manager in a private chat. Emergency board meeting called!',
      '🚁 CHOPPER CHAOS: {outroJogador} turned up 40 minutes late to {clubeOrigem} training by helicopter. Senior pros furious.',
      '🍾 SECRET PARTY: hours after a heavy {clubeOrigem} defeat, {outroJogador} hosted a party until 5am. Neighbours called police.',
      '🥊 TRAINING GROUND BUST-UP: {clubeOrigem} session cut short after {outroJogador} clashed with a defender.',
      '⚖️ LEGAL TROUBLE: {outroJogador} ({clubeOrigem}) making headlines off the pitch over a multimillion-pound court dispute.',
      '📱 SOCIAL SLIP-UP: {outroJogador} accidentally liked a post roasting his own {clubeOrigem} boss, then claimed he was "hacked".',
      '🚨 AIRPORT CONFRONTATION: {outroJogador} swapped shirts laughing after a {clubeOrigem} loss — furious fans waited at arrivals.',
      '🤑 MEGA SAUDI BID: sources say a Saudi club offered triple wages, a mansion and a private jet to lure {outroJogador} from {clubeOrigem}.'
    ],
    lei_ex_comemorar_ex: [
      'Zero class from {jogador}! Celebrating like that against {clubeEx} after everything this club did for him.',
      'Never set foot in {clubeEx} again, {jogador}. The fans will never forget that disrespect!'
    ],
    lei_ex_comemorar_atual: [
      'YES {jogador}!! Scored against his old club ({clubeEx}) and pointed straight at the {clubeAtual} badge!!',
      'Love that passion, {jogador}! You wear {clubeAtual} colours now — celebrate every single goal!'
    ],
    lei_ex_respeito_ex: [
      'Pure class from {jogador}. Scored against {clubeEx}, hands up, total respect. Always welcome back here.',
      'Different shirt now, same respect: {jogador} refused to celebrate vs {clubeEx} and earned applause.'
    ],
    lei_ex_respeito_atual_ok: [
      'Mature touch from {jogador} not going overboard vs {clubeEx}. All that matters is the goal for {clubeAtual}!',
      'Cracking finish from {jogador} for {clubeAtual}, plus real class towards {clubeEx}.'
    ],
    lei_ex_respeito_atual_critica: [
      'Feeling sorry for {clubeEx}, {jogador}? {clubeAtual} pay your wages now — celebrate properly!',
      'Apologising to {clubeEx} while wearing a {clubeAtual} shirt... that did not go down well in the stands!'
    ],
    lei_ex_reconciliou: [
      '🤝 BRIDGES REBUILT: {jogador} issued a public apology to {clubeEx} supporters and buried the hatchet.',
      'All forgiven: {clubeEx} fans praised {jogador} for owning up and making peace.'
    ],
    lei_ex_vetado: [
      '🚫 DOOR SLAMMED SHUT: {clubeEx} supporters’ group released a statement ruling out any return for {jogador}.',
      'Too little, too late: the {clubeEx} faithful made clear {jogador} is persona non grata.'
    ],
    lei_ex_imprensa: [
      '⚡ FORMER CLUB FALLOUT: {jogador}’s reaction against {clubeEx} has split both fanbases wide open.',
      '📺 TALKING POINT: the reunion between {jogador}, {clubeAtual} and {clubeEx} is dominating every sports show today.'
    ],
    inicial_clube: ['Sky-high expectations around {clube} this season! If the squad clicks, silverware is on the table.'],
    inicial_jogador: ['All eyes on {jogador} at {clube} this campaign. Fans and pundits are watching closely.'],
    resumo_clube_neutro: ['Mid-point check at {clube}: {fasePos}, and supporters are already demanding reinforcements.']
  };
})();
