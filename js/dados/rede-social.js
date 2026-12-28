// ===== DADOS: REDE SOCIAL (PERFIS, TEMPLATES DE TORCIDA, CLUBE, MERCADO, FOFOCAS E LEI DO EX) =====

const RS_CORES_AVATAR = [
  '#1656b8', '#0e7040', '#b41f28', '#9a4700', '#562c8f',
  '#0a685e', '#921b54', '#1d4ed8', '#b45309', '#334155'
];

const RS_PERFIS = {
  torcedor: [
    { nome: 'Central da Arquibancada', handle: '@centralarquib', verificado: false, cor: '#1656b8' },
    { nome: 'Tião do Bar', handle: '@tiaodobar_fc', verificado: false, cor: '#0e7040' },
    { nome: 'Gabi da Bancada', handle: '@gabibancada', verificado: false, cor: '#921b54' },
    { nome: 'Vini da Geral', handle: '@vinidageral', verificado: false, cor: '#0a685e' },
    { nome: 'Dona Cleide Fut', handle: '@cleidefutebol', verificado: false, cor: '#9a4700' },
    { nome: 'Banda da Leste', handle: '@bandadaleste', verificado: false, cor: '#1d4ed8' },
    { nome: 'Zé do Radinho', handle: '@zedoradinho', verificado: false, cor: '#334155' },
    { nome: 'Resenha do Intervalo', handle: '@resenhaintervalo', verificado: false, cor: '#562c8f' },
    { nome: 'Camisa 12 Raiz', handle: '@camisa12raiz', verificado: false, cor: '#0e7040' },
    { nome: 'Mlk da Base', handle: '@mlkdabase_br', verificado: false, cor: '#b45309' }
  ],
  corneteiro: [
    { nome: 'Corneta Pura', handle: '@cornetapura_', verificado: false, cor: '#b41f28' },
    { nome: 'Fiscal de Bagre', handle: '@fiscaldebagre', verificado: false, cor: '#9a4700' },
    { nome: 'Léo Pistola', handle: '@leopistola99', verificado: false, cor: '#b41f28' },
    { nome: 'Tribunal da Bola', handle: '@tribunaldabola', verificado: false, cor: '#334155' },
    { nome: 'Olheiro de Sofá', handle: '@olheirodesofa', verificado: false, cor: '#562c8f' },
    { nome: 'Secador Profissional', handle: '@secadorpro', verificado: false, cor: '#921b54' },
    { nome: 'Paciência Zero FC', handle: '@pacienciazerofc', verificado: false, cor: '#b41f28' }
  ],
  rival: [
    { nome: 'Secador Profissional', handle: '@secadorpro', verificado: false, cor: '#921b54' },
    { nome: 'Zicador Oficial', handle: '@zicadoroficial', verificado: false, cor: '#b41f28' },
    { nome: 'Rival de Plantão', handle: '@rivaldeplantao', verificado: false, cor: '#9a4700' },
    { nome: 'Arquibancada Seca', handle: '@arquibancadaseca', verificado: false, cor: '#334155' }
  ],
  jornalista: [
    { nome: 'Fábio Setorista', handle: '@fabiosetorista', verificado: true, cor: '#1656b8' },
    { nome: 'Mariana Lopes · Esporte', handle: '@marianalopes_tv', verificado: true, cor: '#0a685e' },
    { nome: 'Renato Furo · Mercado', handle: '@renatofuro', verificado: true, cor: '#1d4ed8' },
    { nome: 'Portal da Bola', handle: '@portaldabola', verificado: true, cor: '#0e7040' },
    { nome: 'Central do Mercado', handle: '@centraldomercado', verificado: true, cor: '#b45309' },
    { nome: 'Placar & Bastidor', handle: '@placarebastidor', verificado: true, cor: '#334155' }
  ],
  fofoca: [
    { nome: 'Fofoca da Bola', handle: '@fofocadabola', verificado: true, cor: '#921b54' },
    { nome: 'Flagra VIP Sport', handle: '@flagravipsport', verificado: true, cor: '#562c8f' },
    { nome: 'Camarote & Bastidor', handle: '@camarotebastidor', verificado: false, cor: '#921b54' },
    { nome: 'Vazou no Vestiário', handle: '@vazounovestiario', verificado: false, cor: '#9a4700' },
    { nome: 'Paparazzi da Madrugada', handle: '@paparazzibola', verificado: false, cor: '#b41f28' }
  ]
};

const RS_TEMPLATES = {
  elogio_show: [
    '{jogador} joga de terno, gravata e sapato social. {placar} contra {adv} e o homem simplesmente deu aula! Craque demais.',
    'Alguém avisa a seleção que {jogador} tá sobrando muito! Nota {nota} hoje contra {adv}, atuação de cinema.',
    'Que absurdo o que {jogador} jogou hoje pelo {clube}. Se manter esse nível, não segura na próxima janela nem a pau.',
    'Já pode levantar a estátua de {jogador} na porta do CT. Decidiu contra {adv} sem nem parecer que suou.',
    'Paguei o ingresso só pra ver {jogador} desfilar em campo. Hoje foi aula particular de futebol em {comp}.',
    '{jogador} calou a boca de todo corneteiro hoje. Quem falou mal na semana passada tá correndo pra apagar o post.',
    'Bota {jogador} numa moldura e pendura no museu do {clube}. Nota {nota} contra {adv}, absurdo completo!',
    'Que jogador diferente é {jogador}. Quando a bola cai no pé dele contra {adv}, o estádio inteiro levanta.'
  ],
  elogio_show_gol: [
    'Muralha humana! {jogador} fechou o gol contra {adv} e catou até pensamento hoje. Nota {nota} merecidíssima!',
    'Alguém checa as luvas de {jogador}, porque hoje tinha cola! Salvou o {clube} várias vezes contra {adv}.',
    'Atuação monstruosa de {jogador} debaixo das traves. Com esse goleiro, a torcida do {clube} dorme tranquila.',
    'Pode dar o prêmio de melhor em campo pra {jogador}. Fez milagre atrás de milagre contra {adv}!'
  ],
  elogio_bom: [
    'Baita partida de {jogador} hoje pelo {clube}. Seguro, participativo e chamando a responsa contra {adv}.',
    'Gosto demais do futebol de {jogador}. Não se esconde do jogo nem quando aperta contra {adv}.',
    'Mais uma atuação muito sólida de {jogador} (nota {nota}). A evolução no {clube} tá visível demais.',
    'Se o elenco inteiro do {clube} corresse o que {jogador} correu hoje, a taça já era nossa.',
    '{jogador} tá jogando o fino da bola! Que fase boa vestindo a camisa do {clube}.',
    'Regularidade absurda de {jogador}. Todo jogo entrega nota alta e ajuda o {clube} a somar ponto.'
  ],
  corneta_pesada: [
    '{jogador} hoje foi um a menos em campo. Perna de pau total, não acertou um domínio contra {adv}. Some do meu time!',
    'Alguém explica como {jogador} ganha salário pra jogar essa bolinha? Pipoqueiro demais quando o jogo vale alguma coisa!',
    'Acabou o futebol de {jogador}. Bagre caro do caramba, andando em campo enquanto o {clube} passa vergonha.',
    'Tira {jogador} e coloca um cone que pelo menos não erra passe bobo. Nota {nota} foi elogio pro horror de hoje!',
    'Inacreditável a comissão técnica insistir em {jogador}. Contra {adv} ele sumiu igual fumaça. Acorda, {clube}!',
    'Eu vendo {jogador} dominar a bola de canela contra {adv}: meu Deus, que crime contra o futebol brasileiro.',
    'Na moral, {jogador} tá de sacanagem com a torcida do {clube}. Salário na conta e futebol de pelada de domingo!',
    'Mais um jogo pra esquecer de {jogador}. Se aparecer qualquer proposta, eu mesmo levo a mala no aeroporto.'
  ],
  corneta_pesada_gol: [
    'Mão de alface demais {jogador} hoje! Cada chute de {adv} era um infarto diferente na arquibancada, pelo amor de Deus.',
    'Não dá pra defender {jogador} depois de hoje. Goleiro chama-gol total contra {adv}, nota {nota} é muito ainda!',
    'O {clube} precisa contratar outro goleiro pra ontem. {jogador} espalma tudo pro meio da área, que desespero!'
  ],
  corneta_leve: [
    'Hoje {jogador} foi bem abaixo do normal. Dormiu em campo no primeiro tempo contra {adv}.',
    'Cadê o {jogador} que jogava bola? Hoje contra {adv} só tocou de lado e fugiu da dividida.',
    'Até gosto de {jogador}, mas precisa acordar. Atuação bem burocrática hoje pelo {clube}.',
    'Faltou sangue no olho pra {jogador} hoje. Em {comp} não dá pra jogar nessa marcha lenta.'
  ],
  ausente_banco: [
    '{jogador} no banco de novo contra {adv}... será que perdeu espaço ou o técnico tá inventando moda?',
    'A torcida pedindo {jogador} em campo e o treinador deixando esquentando banco. Difícil entender o {clube}.',
    'Situação curiosa: {jogador} nem entrou contra {adv}. Bastidores do {clube} devem estar quentes.'
  ],
  ausente_lesao: [
    'Que azar do {clube} perder {jogador} por lesão logo nessa sequência. Departamento médico trabalhando dobrado.',
    'Força na recuperação, {jogador}! O {clube} sentiu demais a sua falta hoje contra {adv}.',
    'Sem {jogador} em campo o time perde muito poder de fogo. Volta logo que a torcida tá contando os dias.'
  ],
  temporada_elogio: [
    'Temporada histórica de {jogador} no {clube}! {gols} gols, média {nota} e a torcida já pede contrato vitalício.',
    '{jogador} carregou o {clube} nas costas em {ano}. Jogador de outro patamar, craque geracional!',
    'Pode colocar {jogador} na prateleira dos grandes nomes da história recente do {clube}. Ano inesquecível!',
    'Média {nota} na temporada inteira pelo {clube}. {jogador} virou referência absoluta e a imprensa internacional já tá de olho.'
  ],
  temporada_corneta: [
    'Resumo do ano de {jogador} no {clube}: muita mídia, pouca bola. Torcida perdeu a paciência de vez.',
    'Temporada pra esquecer de {jogador} (média {nota}). Salário alto demais pra entrega tão baixa!',
    'Ano pavoroso do {clube} e {jogador} passou longe de resolver. Torcida tá certa em cobrar pesado na saída do CT.'
  ],
  clube_vitoria: [
    'O {clube} tá on fire!! {placar} em cima de {adv} pra lavar a alma da arquibancada!',
    'Vitória gigante do {clube} em {comp}! Assim dá gosto de pagar sócio-torcedor e ir pro estádio.',
    'Pode entregar as taças que o {clube} embalou! Atuação muito madura e dominante contra {adv}.',
    'Que delícia ganhar de {adv}! O {clube} sobrou em campo e a torcida fez um inferno na arquibancada.',
    'Três pontos na conta do {clube} com autoridade ({placar}). Quem não acreditou que morda a língua!'
  ],
  clube_empate: [
    'Empate com gosto de derrota pro {clube} contra {adv} ({placar}). Perdemos chance demais na frente do gol.',
    'Um ponto contra {adv} não é tragédia, mas o {clube} precisa caprichar bem mais na finalização.',
    'Jogo truncado e nervoso ({placar}). O {clube} correu muito, mas faltou calma no último passe.'
  ],
  clube_derrota: [
    'Vergonha total esse {placar} contra {adv}. Diretoria do {clube} precisa acordar antes que o ano vá pro ralo!',
    'Todo jogo o {clube} me faz passar raiva. Defesa uma mãe contra {adv}, time sem sangue nenhum!',
    'Crise instalada no {clube}! Perder desse jeito pra {adv} em {comp} é inaceitável.',
    'Alô diretoria do {clube}, acorda! Desse jeito vai brigar lá embaixo e a arquibancada não vai perdoar.'
  ],
  rival_secando: [
    'Adorei ver o {clube} levando {placar} de {adv} kkkkk continua assim que tá lindo de assistir!',
    'Cadê o pessoal do {clube} que tava se achando ontem? {adv} deu um choque de realidade bonito hoje 😂',
    'Mais um dia maravilhoso vendo o {clube} tropeçar contra {adv}. O futebol respira!'
  ],
  clube_titulo: [
    'É CAMPEÃO!! O {clube} levanta mais uma taça e a cidade inteira não dorme hoje!! 🏆',
    'Chupa secadores!! {clube} campeão com autoridade! Que festa absurda da torcida nas ruas!',
    'História escrita! O {clube} conquista {comp} e entra pra galeria eterna do clube. Merecido demais!'
  ],
  clube_eliminacao: [
    'Eliminação dolorosa demais pro {clube} diante de {adv}. O vestiário saiu de cabeça baixa e a torcida cobrou forte.',
    'Fim da linha pro {clube} em {comp}. Cair assim contra {adv} vai render cobrança a semana inteira.'
  ],
  clube_crise_ano: [
    'Temporada desastrosa do {clube}. Reformulação urgente nesse elenco e na diretoria pra ontem!',
    'Torcida do {clube} fez protesto na porta do CT no fechamento do ano. Clima pesadíssimo nos bastidores.'
  ],
  mundo_mercado: [
    '🚨 BOMBA NO MERCADO: {clubeDestino} abriu conversas pra tirar {outroJogador} do {clubeOrigem} por cerca de {valor}! Negociação esquentou nas últimas horas.',
    '✍️ ESQUENTOU: segundo apuração, {outroJogador} já alinhou bases salariais com o {clubeDestino}. Falta só convencer o {clubeOrigem} a liberar.',
    '💰 PROPOSTA PESADA: {clubeDestino} prepara oferta na casa de {valor} por {outroJogador}, destaque do {clubeOrigem}.',
    '🔄 NOVELA DA JANELA: {clubeOrigem} e {clubeDestino} discutem pacote milionário envolvendo {outroJogador}. Empresário desembarcou hoje.',
    '👀 OLHEIROS NA ÁREA: representantes do {clubeDestino} observaram {outroJogador} ({clubeOrigem}) de perto e aprovaram o nome pra próxima janela.',
    '💣 REVIRAVOLTA: {outroJogador} travou a renovação com o {clubeOrigem} e o {clubeDestino} já monitora pra atravessar o negócio.',
    '✈️ FLAGRA NO AEROPORTO: {outroJogador} embarcou sem dar entrevista e cresceu o rumor de acerto com o {clubeDestino}. Torcida do {clubeOrigem} tá na bronca!'
  ],
  mundo_fofoca: [
    '🔥 VAZOU NA MADRUGADA: {outroJogador}, do {clubeOrigem}, foi flagrado saindo de balada VIP e a esposa descobriu traição pelos stories. Internet pegou fogo!',
    '💥 ESCÂNDALO EXTRACAMPO: prints vazados apontam que {outroJogador} ({clubeOrigem}) traiu a esposa com influenciadora horas antes da concentração.',
    '💔 NOVELA COMPLETA: esposa de {outroJogador} apagou todas as fotos com o jogador do {clubeOrigem} após flagra em camarote. Assessoria sumiu!',
    '🎙️ ÁUDIO VAZADO: empresário de {outroJogador} detonou o técnico do {clubeOrigem} no WhatsApp: "só escala os amigos dele". Diretoria marcou reunião urgente!',
    '🚁 LUXO E ATRASO: {outroJogador} chegou 40 minutos atrasado no treino do {clubeOrigem} de helicóptero e ainda saiu rindo. Veteranos fecharam a cara.',
    '🍾 FESTA SECRETA: mesmo após derrota feia do {clubeOrigem}, {outroJogador} bancou pagode até 5h da manhã. Vizinhos chamaram a polícia pelo barulho.',
    '🥊 CLIMA QUENTE NO CT: treino do {clubeOrigem} acabou mais cedo após discussão pesada entre {outroJogador} e um colega de defesa. Turma do deixa-disso separou!',
    '⚖️ BASTIDOR TENSO: {outroJogador} ({clubeOrigem}) virou assunto fora de campo por processo de pensão milionária e bloqueio de carros de luxo.',
    '📱 GAFE NAS REDES: {outroJogador} curtiu sem querer um post detonando o próprio treinador do {clubeOrigem} e depois jurou que "foi hackeado". Ninguém engoliu.',
    '🚨 COBRANÇA NO DESEMBARQUE: {outroJogador} trocou camisa dando risada após derrota do {clubeOrigem} e a organizada já marcou recepção quente no aeroporto.',
    '🤑 PROPOSTA DAS ARÁBIAS: bastidores garantem que fundo saudita ofereceu o triplo do salário, mansão e jatinho pra tirar {outroJogador} do {clubeOrigem}.'
  ],
  lei_ex_comemorar_ex: [
    'Traíra demais esse {jogador}! Jogou a história no {clubeEx} no lixo só pra fazer média comemorando gol em cima da gente!',
    'Aqui no {clubeEx} o {jogador} não pisa nunca mais! Falta de respeito absurda com quem abriu as portas pra ele.',
    'Que nojo ver {jogador} provocando a torcida do {clubeEx}. Ingrato, a arquibancada não esquece!'
  ],
  lei_ex_comemorar_atual: [
    'RESPEITA {jogador}!! Meteu gol no ex-time ({clubeEx}) e ainda apontou pro escudo do {clubeAtual}! Ídolo demais!!',
    'É assim que se faz, {jogador}! Hoje você veste a camisa do {clubeAtual}, tem que comemorar mesmo e deixar o {clubeEx} chorando!',
    'O vídeo de {jogador} comemorando contra o {clubeEx} já bateu milhões de views. A torcida do {clubeAtual} foi à loucura!'
  ],
  lei_ex_respeito_ex: [
    'Classe pura de {jogador}! Marcou contra o {clubeEx}, levantou as mãos e respeitou a nossa história. Sempre terá aplauso aqui.',
    'Pode jogar em outro clube, mas {jogador} mostrou caráter respeitando a torcida do {clubeEx} na hora do gol.'
  ],
  lei_ex_respeito_atual_ok: [
    'Postura madura de {jogador} ao não exagerar contra o {clubeEx}. O importante é que a bola entrou pro {clubeAtual}!',
    'Golaço de {jogador} pelo {clubeAtual} e ainda deu aula de respeito contra o {clubeEx}. Jogador grande.'
  ],
  lei_ex_respeito_atual_critica: [
    'Ficou com peninha do {clubeEx}, {jogador}? Quem paga teu salário agora é o {clubeAtual}, pô! Comemora esse gol direito!',
    'Ah não, {jogador} pedindo desculpa pro {clubeEx} vestindo a camisa do {clubeAtual}... torcida aqui não gostou nem um pouco!'
  ],
  lei_ex_reconciliou: [
    '🤝 PAZES FEITAS: {jogador} se reaproximou da torcida do {clubeEx}, pediu desculpas públicas e o clima de guerra finalmente baixou.',
    'Depois de tanta treta, {jogador} voltou a ter as portas abertas no {clubeEx}. Torcida reconheceu a atitude de homem.'
  ],
  lei_ex_vetado: [
    '🚫 PORTAS FECHADAS: torcida organizada do {clubeEx} soltou nota oficial vetando qualquer chance de volta de {jogador}. "A gente não esquece."',
    'Tentou fazer média, mas não colou: a arquibancada do {clubeEx} deixou claro que {jogador} é persona non grata no estádio.'
  ],
  lei_ex_imprensa: [
    '⚡ LEI DO EX NA PAUTA: a postura de {jogador} no reencontro com o {clubeEx} dividiu opiniões entre as duas torcidas e dominou os debates pós-jogo.',
    '📺 REPERCUSSÃO TOTAL: o episódio envolvendo {jogador}, {clubeAtual} e {clubeEx} virou o assunto mais comentado das redes esportivas hoje.'
  ],
  inicial_clube: [
    'Expectativa lá em cima pra temporada do {clube}! Se o elenco encaixar, dá pra brigar forte em todas as frentes.'
  ],
  inicial_jogador: [
    'Olho em {jogador} nesta temporada pelo {clube}. Torcida e imprensa acompanham de perto se vai corresponder em campo.'
  ],
  resumo_clube_neutro: [
    'Balanço da fase no {clube}: {fasePos} e a torcida já cobra reforços na janela.'
  ]
};

const RS_PERFIS_I18N = { 'pt-BR': RS_PERFIS };
const RS_TEMPLATES_I18N = { 'pt-BR': RS_TEMPLATES };
