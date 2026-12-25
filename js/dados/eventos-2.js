// ===== DECISÕES (parte 2): vestiário, treinador, mídia e torcida =====
EVENTOS.push(
  // ================= VESTIÁRIO & ELENCO =================
  { id: 'capitao', cat: 'Vestiário', quem: 'Capitão do time', t: 'Bronca na frente de todos', d: 'Ele te cobra aos gritos por não voltar pra marcar.', op: [
    { t: 'Responder no mesmo tom', sorte: [{ p: 0.45, ef: { vest: 12, tec: -3 }, r: 'Silêncio. Depois ele riu e te abraçou. Ganhou respeito.' }, { p: 0.55, ef: { vest: -14, tec: -5 }, r: 'Teve empurrão. O grupo ficou com ele.' }] },
    { t: 'Ouvir e correr mais', ef: { vest: 5, tec: 7, rende: 0.04 }, r: 'No jogo seguinte você voltou em todas. Ele te cumprimentou no fim.' },
    { t: 'Reclamar com o técnico', ef: { vest: -12, tec: -2 }, r: 'O elenco descobriu antes do almoço.' }] },

  { id: 'atrasado', cat: 'Vestiário', quem: 'Líder do elenco', t: 'Salários atrasados', d: 'O grupo combina não treinar até o clube pagar. Querem saber se você está dentro.', op: [
    { t: 'Entrar na greve', ef: { vest: 14, tec: -7, mid: -2 }, r: 'Todos parados no meio do campo, braços cruzados. O dinheiro saiu na sexta.' },
    { t: 'Treinar mesmo assim', ef: { vest: -18, tec: 10 }, r: 'Você treinou com dois juniores e o preparador de goleiros. O técnico anotou. O grupo também.' },
    { t: 'Negociar com a diretoria', sorte: [{ p: 0.55, ef: { vest: 10, tec: 5, mid: 6 }, r: 'Você conseguiu uma data e ela foi cumprida.' }, { p: 0.45, ef: { vest: -7, tec: -4 }, r: 'Prometeram e não pagaram. Sobrou pra você.' }] }] },

  { id: 'novato', cat: 'Vestiário', se: () => E.j.idade >= 22, quem: 'Garoto da base', t: 'O menino quer sua posição', d: 'Um garoto de 17 anos subiu, joga onde você joga e pede dicas.', op: [
    { t: 'Ensinar tudo', ef: { vest: 10, tec: 5, jogar: -0.15 }, r: 'Ele evoluiu rápido. O grupo te vê como referência.' },
    { t: 'Dar só um oi', ef: {}, r: 'Ele se virou sozinho.' },
    { t: 'Apertar nos treinos', sorte: [{ p: 0.5, ef: { tec: 5, jogar: 0.3 }, r: 'Ele sentiu a pressão e voltou pra base.' }, { p: 0.5, ef: { vest: -12, tec: -6 }, r: 'A entrada foi feia. Ninguém gostou.' }] }] },

  { id: 'penalti', cat: 'Vestiário', se: () => !ehGoleiro(), quem: 'Camisa 10 do time', t: 'Quem bate o pênalti?', d: '44 do segundo tempo, clássico empatado. O batedor oficial já está com a bola na mão.', op: [
    { t: 'Tomar a bola e bater', sorte: [{ p: 0.68, ef: { mid: 12, vest: -6, rende: 0.05 }, r: 'No ângulo. A torcida grita seu nome, ele não comemora com você.' }, { p: 0.32, ef: { mid: -10, vest: -14, tec: -9 }, r: 'Na trave. O silêncio no vestiário durou uma semana.' }] },
    { t: 'Deixar com ele', ef: { vest: 7, tec: 4 }, r: 'Ele fez e correu pra te abraçar.' }] },

  { id: 'xis9', cat: 'Vestiário', se: jaJogou, quem: 'Repórter amigo', t: 'O X9 do vestiário', d: 'Ele quer saber das brigas internas. Em troca, só vai falar bem de você.', op: [
    { t: 'Contar tudo', sorte: [{ p: 0.5, ef: { mid: 14 }, r: 'Sua nota no jornal nunca foi tão alta.' }, { p: 0.5, ef: { mid: 6, vest: -26, tec: -10 }, r: 'Descobriram. Seu armário amanheceu do lado de fora.' }] },
    { t: 'Contar uma bobagem', ef: { mid: 4 }, r: 'Rendeu uma nota de rodapé e ninguém se machucou.' },
    { t: 'Dizer que vestiário é sagrado', ef: { vest: 8, mid: -3 }, r: 'A resposta chegou aos ouvidos do grupo.' }] },

  { id: 'churrasco', cat: 'Vestiário', quem: 'Grupo do elenco', t: 'Churrasco na véspera', d: 'Metade do time vai. Tem jogo no dia seguinte, às 16h.', op: [
    { t: 'Ir e ficar até o fim', sorte: [{ p: 0.55, ef: { vest: 10, rende: -0.05 }, r: 'Ninguém postou nada. Você jogou pesado, mas agora é da turma.' }, { p: 0.45, ef: { vest: 6, tec: -14, mid: -9 }, r: 'Um vizinho filmou. O técnico viu antes do café.' }] },
    { t: 'Passar rápido e ir dormir', ef: { vest: 4 }, r: 'Uma linguiça, dois abraços, cama às dez.' },
    { t: 'Nem aparecer', ef: { vest: -5, tec: 5, forma: 0.05 }, r: 'Você descansou. Rolou um apelido novo no grupo.' }] },

  { id: 'camisa-10', cat: 'Vestiário', peso: 1.1, se: () => jaJogou() && !ehGoleiro() && E.j.ovr >= 74, quem: 'Roupeiro do clube', t: 'A camisa 10 ficou vaga', d: 'O antigo camisa 10 foi vendido. O clube vai escolher quem herda o número mais pesado do elenco.', op: [
    { t: 'Pedir a 10 sem rodeios', sorte: [{ p: 0.65, ef: { mid: 12, forma: 0.12, vest: -3 }, r: 'A camisa caiu como uma luva. A loja bateu recorde de vendas com seu nome.' }, { p: 0.35, ef: { mid: -5, vest: -8, forma: -0.1 }, r: 'A cobrança triplicou e parte do elenco achou que você passou na frente.' }] },
    { t: 'Manter seu número atual', ef: { vest: 7, mid: 4 }, r: '"Quero fazer história com o meu número." A torcida curtiu a identidade.' },
    { t: 'Sugerir dar pra um veterano do elenco', ef: { vest: 12, tec: 5 }, r: 'O cara ficou emocionado e virou seu maior aliado em campo.' }] },

  { id: 'panelinha', cat: 'Vestiário', peso: 1.1, se: jaJogou, quem: 'Refeitório do CT', t: 'Elenco rachado em panelinhas', d: 'Metade do time almoça numa mesa, os estrangeiros noutra. Ninguém passa a bola pro outro lado.', op: [
    { t: 'Sentar na mesa dos estrangeiros pra integrar', ef: { vest: 11, clube: 1, tec: 6 }, r: 'Você quebrou o gelo. Em duas semanas o ambiente mudou da água pro vinho.' },
    { t: 'Ficar na sua panelinha de sempre', ef: { vest: -2, clube: -0.5 }, r: 'Mais confortável, mas o time continuou dividido em campo.' },
    { t: 'Puxar uma reunião franca só entre jogadores', sorte: [{ p: 0.65, ef: { vest: 14, clube: 1.4 }, r: 'Lavaram a roupa suja e o time embalou uma sequência invicta.' }, { p: 0.35, ef: { vest: -8 }, r: 'O papo esquentou demais e sobrou pra você.' }] }] },

  { id: 'colega-depressao', cat: 'Vestiário', peso: 1, se: jaJogou, quem: 'Armário ao lado', t: 'Companheiro em má fase', d: 'Um colega está sendo massacrado pela torcida, erra passes simples e mal fala com ninguém no CT.', op: [
    { t: 'Chamar pra jantar e dar apoio', ef: { vest: 12, clube: 0.9, forma: 0.08 }, r: 'Ele desabafou, recuperou a confiança e deu duas assistências no mês seguinte.' },
    { t: 'Defender ele na entrevista coletiva', ef: { vest: 10, mid: 6, tec: 5 }, r: 'A imprensa mudou o tom e o grupo fechou contigo.' },
    { t: 'Não se meter na vida dele', ef: {}, r: 'Cada um carrega seu peso, você pensou.' }] },

  { id: 'colega-virado', cat: 'Vestiário', peso: 1, se: jaJogou, quem: 'Treino das 9h', t: 'Titular chegou virado', d: 'Seu companheiro de quarto na concentração apareceu no treino quase sem dormir e cheirando a bebida.', op: [
    { t: 'Cobrir ele no aquecimento e dar um sermão', ef: { vest: 9, tec: -3 }, r: 'Ele escapou da multa e prometeu nunca mais pisar na bola.' },
    { t: 'Deixar o técnico perceber sozinho', ef: { tec: 5, vest: -4 }, r: 'Ele foi cortado do jogo. Ficou um clima estranho entre vocês.' },
    { t: 'Dedurar direto pro preparador', ef: { tec: 10, vest: -15 }, r: 'O elenco te olhou torto o mês inteiro.' }] },

  { id: 'rateio-bicho', cat: 'Vestiário', peso: 1, se: jaJogou, quem: 'Comissão dos jogadores', t: 'Divisão do bicho', d: 'O clube pagou premiação pela campanha. Alguns titulares querem excluir da divisão os reservas que pouco jogaram e os roupeiros.', op: [
    { t: 'Brigar pra dividir igual com todo mundo', ef: { vest: 15, sal: -0.5, mid: 5 }, r: 'Os roupeiros e reservas te aplaudiram de pé. Moral lá em cima.' },
    { t: 'Apoiar pagar proporcional aos jogos', ef: { sal: 1, vest: -6 }, r: 'Sobrou mais no seu bolso, mas o banco ficou magoado.' },
    { t: 'Me abster da votação', ef: { vest: -3 }, r: 'Você não se comprometeu e ninguém ficou fã disso.' }] },

  { id: 'zap-vazado', cat: 'Vestiário', peso: 1.1, se: jaJogou, quem: 'Notificação urgente', t: 'Áudio seu vazou', d: 'Um áudio privado seu reclamando do gramado e da rotina do clube foi parar nos perfis de fofoca.', op: [
    { t: 'Assumir o erro e pedir desculpa no vestiário', ef: { vest: 6, tec: 4, mid: 4 }, r: 'Você encarou de frente e o assunto morreu em 48 horas.' },
    { t: 'Dizer que foi tirado de contexto', ef: { mid: -7, tec: -6 }, r: 'Ninguém acreditou. Ficou rendendo a semana inteira.' },
    { t: 'Bater o pé e manter a crítica', sorte: [{ p: 0.45, ef: { vest: 11, mid: 9, tec: -8 }, r: 'A diretoria arrumou o gramado na semana seguinte. Você virou voz do elenco.' }, { p: 0.55, ef: { tec: -14, mid: -6, jogar: -0.2 }, r: 'A diretoria te multou e você esfriou no banco.' }] }] },

  { id: 'trote-base', cat: 'Vestiário', peso: 0.9, se: () => E.j.idade >= 23, quem: 'Veteranos do elenco', t: 'Trote pesado no garoto', d: 'Um menino de 16 anos subiu da base hoje. Os veteranos querem raspar o cabelo dele e jogar no lixo na frente da câmera.', op: [
    { t: 'Cortar o trote e acolher o garoto', ef: { tec: 8, mid: 5, vest: 4 }, r: 'O menino ganhou confiança e o técnico elogiou sua liderança.' },
    { t: 'Transformar num trote leve e engraçado', ef: { vest: 9, tec: 4 }, r: 'Ele só teve que cantar uma música em cima da cadeira. Todo mundo riu junto.' },
    { t: 'Entrar na zoeira pesada', ef: { vest: 5, mid: -10, tec: -8 }, r: 'O vídeo vazou e pegou muito mal na imprensa.' }] },

  { id: 'rachao-aposta', cat: 'Vestiário', peso: 1, quem: 'Sexta-feira no CT', t: 'Rachão valendo dinheiro', d: 'Os titulares propõem um rachão valendo um jantar caro — e os carrinhos já estão voando.', op: [
    { t: 'Entrar com tudo pra ganhar', sorte: [{ p: 0.65, ef: { vest: 9, forma: 0.12, sal: 0.5 }, r: 'Você fez gol de letra e comeu picanha de graça.' }, { p: 0.35, ef: { lesao: 0.08, tec: -6 }, r: 'Você torceu o pé num carrinho bobo. O técnico quase enfartou.' }] },
    { t: 'Jogar solto sem dividida forte', ef: { vest: 4, forma: 0.05 }, r: 'Resenha boa e pernas inteiras pro domingo.' },
    { t: 'Ficar fora fazendo regenerativo', ef: { tec: 5, lesao: -0.05, vest: -3 }, r: 'Te chamaram de Nutella, mas você voou no jogo.' }] },

  { id: 'veterano-ciumes', cat: 'Vestiário', peso: 1, se: () => E.j.idade <= 25 && chanceDeJogar() > 0.55, quem: 'Ídolo veterano', t: 'O antigo dono da posição', d: 'Você ganhou a vaga de um ídolo de 34 anos do clube. Ele mal te cumprimenta e solta indiretas no treino.', op: [
    { t: 'Chamar ele pra conversar com respeito', sorte: [{ p: 0.7, ef: { vest: 11, ovr: 0.4, tec: 5 }, r: 'A conversa baixou a guarda dele. Ele até passou a te dar dicas de posicionamento.' }, { p: 0.3, ef: { vest: -5 }, r: 'Ele disse que "quem resolve é o campo" e virou as costas.' }] },
    { t: 'Ignorar e manter o nível lá em cima', ef: { rende: 0.06, tec: 5 }, r: 'Seu futebol falou mais alto.' },
    { t: 'Devolver as indiretas na frente do grupo', ef: { vest: -12, mid: -4 }, r: 'A imprensa adorou a crise no vestiário.' }] },

  // ================= TREINADOR & TÁTICA =================
  { id: 'posicao', cat: 'Treinador', se: () => !ehGoleiro(), quem: 'Treinador', t: 'Fora de posição', d: 'Ele precisa de você improvisado em outro setor por uns meses.', op: [
    { t: 'Aceitar', sorte: [{ p: 0.6, ef: { tec: 14, ovr: 0.6, rende: -0.05 }, r: 'Não foi bonito, mas foi útil. Você ficou mais completo.' }, { p: 0.4, ef: { tec: 8, rende: -0.15 }, r: 'Não encaixou. Pelo menos ele sabe que pode contar com você.' }] },
    { t: 'Recusar', ef: { tec: -14, jogar: -0.4 }, r: '"Então senta." E você sentou.' }] },

  { id: 'banco', cat: 'Treinador', se: () => chanceDeJogar() < 0.6, quem: 'Treinador', t: 'Banco de novo', d: 'Terceiro jogo seguido sem entrar. Ele passa por você no corredor e não fala nada.', op: [
    { t: 'Perguntar o que falta', ef: { tec: 10, jogar: 0.35 }, r: 'Ele mostrou três vídeos. Você trabalhou os três pontos e ganhou chances.' },
    { t: 'Postar uma indireta', ef: { mid: 6, tec: -16 }, r: 'Uma foto preta e branca e um relógio. A internet entendeu. Ele também.' },
    { t: 'Pedir pra sair', ef: { querSair: true, tec: -8 }, r: 'Seu empresário começou a ligar pros clubes. A próxima janela vai ser cheia.' }] },

  { id: 'derruba', cat: 'Treinador', se: jaJogou, quem: 'Três titulares', t: 'Derrubar o técnico', d: 'Eles querem que o time corra menos até o treinador cair.', op: [
    { t: 'Entrar no plano', sorte: [{ p: 0.55, ef: { vest: 12, clube: -1.5, rende: -0.08, jogar: 0.3 }, r: 'Ele caiu em quatro rodadas. O novo técnico já chegou devendo ao grupo.' }, { p: 0.45, ef: { vest: 4, tec: -30, clube: -1.5 }, r: 'Ele ficou, e sabe quem estava no plano.' }] },
    { t: 'Ficar fora e calado', ef: { vest: -4 }, r: 'Você correu o de sempre.' },
    { t: 'Avisar o treinador', ef: { tec: 22, vest: -20 }, r: 'Ele te deu a faixa de capitão. Ninguém te passou a bola no treino.' }] },

  { id: 'extra', cat: 'Treinador', quem: 'Preparador físico', t: 'Treino às seis da manhã', d: 'Ele oferece um trabalho extra todo dia, antes do treino.', op: [
    { t: 'Topar o ano inteiro', ef: { ovr: 0.9, tec: 7, lesao: 0.06 }, r: 'Você odiou cada despertador e gostou de cada resultado.' },
    { t: 'Ir duas vezes por semana', ef: { ovr: 0.4, tec: 3 }, r: 'Um meio-termo honesto.' },
    { t: 'Prefiro dormir', ef: { forma: 0.08 }, r: 'Descanso também é treino, você disse.' }] },

  { id: 'substituido', cat: 'Treinador', se: () => chanceDeJogar() > 0.5, quem: 'Placa do quarto árbitro', t: 'Substituído aos 20', d: 'Você está bem no jogo e a placa sobe com o seu número.', op: [
    { t: 'Chutar o copo d\'água', ef: { tec: -13, mid: 5 }, r: 'O vídeo teve seis milhões de visualizações. Você treinou separado na segunda.' },
    { t: 'Cumprimentar e sentar', ef: { tec: 8, vest: 3 }, r: 'Ele te explicou depois. Fazia sentido, até.' }] },

  { id: 'sacrificio', cat: 'Treinador', quem: 'Departamento médico', t: 'Jogar no sacrifício', d: 'O tornozelo está inchado e a final é no domingo.', op: [
    { t: 'Tomar infiltração e jogar', sorte: [{ p: 0.6, ef: { tec: 14, vest: 9, mid: 6 }, r: 'Você jogou 90 minutos mancando. Virou história.' }, { p: 0.4, ef: { fora: 0.4, tec: 10, vest: 8 }, r: 'O ligamento não aguentou. Meses parado, mas ninguém esquece a entrega.' }] },
    { t: 'Ficar fora', ef: { tec: -4, lesao: -0.1 }, r: 'Você viu do camarote e voltou inteiro.' }] },

  { id: 'tecnico-novo', cat: 'Treinador', peso: 1.2, se: jaJogou, quem: 'Novo técnico estrangeiro', t: 'Duas horas de vídeo todo dia', d: 'O novo comandante trouxe prancheta eletrônica e sessões longas de análise tática. Metade do elenco boceja.', op: [
    { t: 'Anotar tudo e tirar dúvidas depois', ef: { tec: 13, ovr: 0.6, pot: 0.5, vest: -3 }, r: 'Você virou o tradutor tático dele dentro de campo. Seu jogo subiu de patamar.' },
    { t: 'Acompanhar sem exagerar', ef: { tec: 4, ovr: 0.2 }, r: 'Fez o feijão com arroz e não arrumou problema.' },
    { t: 'Reclamar que futebol é no campo, não no telão', ef: { vest: 8, tec: -14, jogar: -0.25 }, r: 'A resenha riu, mas você perdeu espaço nos treinos.' }] },

  { id: 'intervalo-2a0', cat: 'Treinador', peso: 1.1, se: jaJogou, quem: 'Vestiário no intervalo', t: 'Bronca injusta perdendo de 2x0', d: 'O time está levando 2x0 e o técnico escolhe justamente você pra levar o esporro na frente de todos.', op: [
    { t: 'Engolir seco e comer a grama no 2º tempo', ef: { tec: 11, vest: 7, rende: 0.08 }, r: 'Você quase virou o jogo sozinho. No fim ele te pediu desculpas no ouvido.' },
    { t: 'Rebater mostrando que a culpa não foi sua', sorte: [{ p: 0.4, ef: { vest: 8, tec: -4 }, r: 'Ele respeitou sua personalidade e mudou a tática.' }, { p: 0.6, ef: { tec: -16, jogar: -0.35 }, r: 'Você nem voltou pro segundo tempo.' }] },
    { t: 'Ficar quieto, mas abalado', ef: { forma: -0.16, tec: 2 }, r: 'Você sumiu na etapa final.' }] },

  { id: 'treino-faltas', cat: 'Treinador', peso: 1.1, se: () => !ehGoleiro(), quem: 'Auxiliar técnico', t: 'Especialista em bola parada', d: 'Ele percebeu que você bate bem na bola e quer ficar 40 minutos depois de todo treino batendo faltas e escanteios.', op: [
    { t: 'Ficar todo dia até escurecer', ef: { ovr: 0.7, rende: 0.1, tec: 6, lesao: 0.04 }, r: 'Cada falta na entrada da área virou meio gol.' },
    { t: 'Treinar só nas vésperas de jogo', ef: { ovr: 0.3, rende: 0.04, tec: 3 }, r: 'Evoluiu sem sobrecarregar a coxa.' },
    { t: 'Deixar pros batedores oficiais', ef: { forma: 0.05 }, r: 'Você economizou perna pra correr nos 90 minutos.' }] },

  { id: 'coletiva-tecnico', cat: 'Treinador', peso: 1, se: jaJogou, quem: 'Coletiva de imprensa', t: 'Cobrado em público pelo técnico', d: 'Na TV, o treinador diz que "você tem talento de sobra, mas precisa entregar mais nos treinos".', op: [
    { t: 'Chegar uma hora mais cedo no CT na segunda', ef: { tec: 12, ovr: 0.4, mid: 6 }, r: 'Na coletiva seguinte ele te citou como exemplo.' },
    { t: 'Conversar em particular pedindo pra não expor', ef: { tec: 6, vest: 6 }, r: 'Papo de homem pra homem. Ele prometeu resolver tudo internamente.' },
    { t: 'Responder na zona mista', ef: { mid: 8, tec: -14 }, r: 'A imprensa adorou a faísca. O clima no CT azedou.' }] },

  { id: 'barrado-decisao', cat: 'Treinador', peso: 1.1, se: () => jaJogou() && chanceDeJogar() > 0.45, quem: 'Preleção da semifinal', t: 'Barrado por opção tática', d: 'Você jogou o ano todo, mas na semifinal o técnico prefere um marcador no seu lugar pra segurar o adversário.', op: [
    { t: 'Aceitar e incentivar quem vai jogar', ef: { vest: 13, tec: 11, forma: 0.06 }, r: 'Você entrou aos 25 do 2º tempo voando e mudou o jogo.' },
    { t: 'Ficar de cara fechada no banco', ef: { vest: -6, tec: -9 }, r: 'A câmera te filmou o jogo inteiro. Virou pauta no debate esportivo.' },
    { t: 'Ameaçar pedir transferência se não jogar', ef: { querSair: true, tec: -14, jogar: -0.25 }, r: 'Ele não cedeu à pressão e o mercado já ficou sabendo.' }] },

  { id: 'capitania', cat: 'Treinador', peso: 1.1, se: () => jaJogou() && E.rep.vest >= 55 && E.j.idade >= 22, quem: 'Treinador', t: 'A faixa de capitão', d: 'Antes da temporada esquentar, o técnico te chama na sala e oferece a braçadeira de capitão do clube.', op: [
    { t: 'Aceitar a responsabilidade', ef: { vest: 10, tec: 10, mid: 9, clube: 1.1 }, r: 'Você cresceu com a faixa no braço e virou a cara do time.' },
    { t: 'Recusar pra focar só em jogar bola', ef: { forma: 0.12, tec: -4 }, r: 'Você preferiu jogar leve, sem precisar apagar incêndio no vestiário.' },
    { t: 'Dividir a liderança num conselho do elenco', ef: { vest: 14, tec: 6, clube: 0.8 }, r: 'O grupo inteiro comprou a ideia. Liderança compartilhada.' }] },

  { id: 'troca-preparador', cat: 'Treinador', peso: 0.9, se: jaJogou, quem: 'Sala de musculação', t: 'Preparação física no limite', d: 'O novo preparador físico dobrou a carga de treinos desde que chegou ao clube.', op: [
    { t: 'Cumprir a carga integral sem reclamar', sorte: [{ p: 0.6, ef: { ovr: 0.7, tec: 8, forma: 0.1 }, r: 'Você terminou os jogos sobrando fôlego enquanto os rivais travavam.' }, { p: 0.4, ef: { fora: 0.25, lesao: 0.08 }, r: 'Na terceira semana sua coxa fisgou. Meses no departamento médico.' }] },
    { t: 'Dosar esforço e fazer fisioterapia particular', ef: { sal: -1, lesao: -0.08, ovr: 0.3 }, r: 'Você investiu no próprio corpo e passou ileso.' },
    { t: 'Levar a reclamação do elenco ao técnico', ef: { vest: 10, tec: -5, lesao: -0.05 }, r: 'Eles reduziram a carga e as lesões pararam.' }] },

  // ================= MÍDIA, TORCIDA & PATROCÍNIO =================
  { id: 'entrevista', cat: 'Imprensa', quem: 'Repórter na beira do campo', t: 'Microfone depois da derrota', d: 'Derrota feia em casa. "O que aconteceu hoje?"', op: [
    { t: '"A culpa é minha"', ef: { vest: 9, mid: 4, tec: 4 }, r: 'Não era. O grupo sabe disso e agradeceu.' },
    { t: '"Falta vontade em alguns"', ef: { mid: 12, vest: -17 }, r: 'Manchete garantida. E uma reunião a portas fechadas.' },
    { t: 'Passar direto', ef: { mid: -7 }, r: 'Chamaram de arrogante no programa da tarde.' }] },

  { id: 'patrocinio', cat: 'Imprensa', quem: 'Marca de chuteiras', t: 'Garoto-propaganda', d: 'Bom dinheiro, mas a gravação cai na semana do clássico.', op: [
    { t: 'Assinar', ef: { sal: 6, mid: 9, tec: -6, rende: -0.04 }, r: 'Seu rosto está em todo ponto de ônibus.' },
    { t: 'Pedir outra data', sorte: [{ p: 0.6, ef: { sal: 5, mid: 7, tec: 2 }, r: 'Eles esperaram.' }, { p: 0.4, ef: {}, r: 'Fecharam com outro jogador.' }] },
    { t: 'Recusar', ef: { tec: 5, forma: 0.08 }, r: 'Foco total no clássico.' }] },

  { id: 'bet', cat: 'Imprensa', se: () => E.rep.mid > 30, quem: 'Casa de apostas', t: 'Publi de aposta', d: 'O maior cachê que já te ofereceram, só pra gravar três vídeos.', op: [
    { t: 'Gravar', ef: { sal: 10, mid: -10 }, r: 'O dinheiro veio na hora. As críticas também.' },
    { t: 'Recusar em público', ef: { mid: 11 }, r: 'Um post simples, milhões de curtidas.' },
    { t: 'Só recusar', ef: {}, r: 'Seu empresário ficou dois dias sem falar com você.' }] },

  { id: 'torcida', cat: 'Torcida', se: jaJogou, quem: 'Chefe da organizada', t: 'Cobrança no portão do CT', d: 'Trinta torcedores querem conversar. Os seguranças sugerem sair pelos fundos.', op: [
    { t: 'Descer e conversar', sorte: [{ p: 0.65, ef: { mid: 12, vest: 8 }, r: 'Teve grito, teve cobrança e terminou em foto.' }, { p: 0.35, ef: { mid: 4, forma: -0.3 }, r: 'Amassaram seu carro e te xingaram. Você mal dormiu.' }] },
    { t: 'Sair pelos fundos', ef: { mid: -9 }, r: 'Alguém filmou. Virou meme.' }] },

  { id: 'rival', cat: 'Mercado', se: () => jaJogou() && E.rep.mid > 35, quem: 'Seu empresário', t: 'Sondagem do maior rival', d: 'O rival quer você na próxima janela. Se vazar, a cidade para.', op: [
    { t: 'Mandar ouvir a proposta', ef: { querSair: true, mid: 6, vest: -8, tec: -6 }, r: 'Vazou em duas horas. Mas agora tem mais clube na fila.' },
    { t: 'Beijar o escudo no próximo gol', ef: { mid: 9, vest: 5 }, r: 'A torcida fez uma música. Agora aguenta.' },
    { t: 'Usar pra pedir aumento', sorte: [{ p: 0.5, ef: { sal: 5, tec: -3 }, r: 'Pagaram luvas pra você ficar.' }, { p: 0.5, ef: { tec: -12, vest: -5 }, r: '"A porta é ali." Ficou um clima.' }] }] },

  { id: 'rede', cat: 'Torcida', quem: 'Seu celular', t: 'Um torcedor te xingou', d: 'Comentário pesado, com a sua família no meio. Você está com o dedo na tela.', op: [
    { t: 'Responder à altura', ef: { mid: -9, forma: 0.1 }, r: 'Você lavou a alma. O print rodou o país.' },
    { t: 'Responder com humor', sorte: [{ p: 0.6, ef: { mid: 12 }, r: 'Viralizou do jeito bom.' }, { p: 0.4, ef: { mid: -4 }, r: 'Não entenderam a piada.' }] },
    { t: 'Largar o celular', ef: { forma: 0.08 }, r: 'Melhor decisão do ano.' }] },

  { id: 'podcast-polemico', cat: 'Imprensa', peso: 1.2, se: () => E.rep.mid >= 30, quem: 'Apresentador de podcast', t: 'Entrevista ao vivo sem filtro', d: 'O podcast esportivo mais assistido do momento te chama pra três horas de bate-papo ao vivo. Eles adoram arrancar polêmica.', op: [
    { t: 'Ir e falar sem papas na língua', sorte: [{ p: 0.55, ef: { mid: 16, vest: 4 }, r: 'Você foi autêntico, contou histórias hilárias e conquistou até torcedores rivais.' }, { p: 0.45, ef: { mid: 6, vest: -12, tec: -10 }, r: 'Um corte de 20 segundos viralizou fora de contexto e você precisou se explicar no CT.' }] },
    { t: 'Ir com assessoria e manter discurso seguro', ef: { mid: 6, tec: 3 }, r: 'Não rendeu nenhum corte explosivo, mas passou imagem profissional.' },
    { t: 'Recusar o convite', ef: { forma: 0.05 }, r: 'Você preferiu descansar em casa.' }] },

  { id: 'documentario', cat: 'Imprensa', peso: 1, se: () => E.rep.mid >= 55 && E.j.ovr >= 78, quem: 'Produtora de streaming', t: 'Série sobre a sua vida', d: 'Uma gigante do streaming oferece um cachê ótimo pra acompanhar seu dia a dia com câmeras o ano inteiro.', op: [
    { t: 'Aceitar as câmeras no CT e em casa', ef: { sal: 8, mid: 14, vest: -5, tec: -5, rende: -0.04 }, r: 'O documentário ficou no Top 1 mundial, mas os colegas reclamaram dos microfones.' },
    { t: 'Liberar só fora do CT', ef: { sal: 5, mid: 10, vest: 3 }, r: 'Sucesso sem invadir o vestiário.' },
    { t: 'Recusar: "só quando eu aposentar"', ef: { tec: 6, forma: 0.08 }, r: 'Foco total no campo.' }] },

  { id: 'rivalidade-midia', cat: 'Imprensa', peso: 1.1, se: () => jaJogou() && E.j.ovr >= 76, quem: 'Programa de debate', t: 'Comparado com outro craque', d: 'Todo programa esportivo coloca seu rosto ao lado do principal rival da posição: "Quem é melhor?"', op: [
    { t: 'Alimentar a disputa: "os números falam"', ef: { mid: 12, rende: 0.06, forma: 0.08 }, r: 'A rivalidade virou o assunto do campeonato e te motivou.' },
    { t: 'Elogiar o cara e dizer que joga pelo time', ef: { mid: 7, vest: 6, tec: 5 }, r: 'Ele retribuiu o elogio. Classe pura.' },
    { t: 'Desligar a TV e não comentar', ef: { forma: 0.08 }, r: 'Menos ego, mais bola.' }] },

  { id: 'fake-news', cat: 'Imprensa', peso: 1.1, se: jaJogou, quem: 'Perfil de fofoca', t: 'Mentira viral sobre você', d: 'Um perfil com milhões de seguidores postou uma foto antiga dizendo que você estava na balada na véspera da derrota.', op: [
    { t: 'Processar e publicar a prova com a data', ef: { mid: 11, tec: 7, sal: -1 }, r: 'O perfil teve que se retratar. A torcida te pediu desculpas.' },
    { t: 'Só explicar pro técnico e ignorar a internet', ef: { tec: 8, mid: -3 }, r: 'O clube sabia a verdade, mas parte da torcida ainda desconfiou.' },
    { t: 'Fazer live xingando o perfil', ef: { mid: -7, tec: -6, forma: -0.08 }, r: 'Você deu palco pro fofoqueiro e virou assunto por uma semana.' }] },

  { id: 'comentarista-tv', cat: 'Imprensa', peso: 1.1, se: jaJogou, quem: 'Ex-jogador comentarista', t: 'Detonado no programa esportivo', d: 'Um comentarista famoso disse ao vivo que você é "jogador de rede social que some em jogo grande".', op: [
    { t: 'Usar de motivação e fazer um golaço no domingo', ef: { rende: 0.11, mid: 10, forma: 0.12 }, r: 'Na segunda-feira ele teve que engolir as palavras ao vivo.' },
    { t: 'Rebater citando os números da carreira dele', sorte: [{ p: 0.55, ef: { mid: 13 }, r: 'A internet foi à loucura com a invertida.' }, { p: 0.45, ef: { mid: -8, tec: -5 }, r: 'Ele tinha Copa do Mundo no currículo. Você saiu menor da discussão.' }] },
    { t: 'Mandar mensagem privada convidando pro CT', ef: { mid: 8, tec: 5 }, r: 'Ele aceitou, viu seu treino e mudou completamente o discurso.' }] },

  { id: 'live-madrugada', cat: 'Torcida', peso: 1, se: () => E.j.idade <= 27, quem: 'Amigos no Discord', t: 'Live de videogame à meia-noite', d: 'Seus amigos streamers te chamam pra jogar ao vivo com 40 mil pessoas assistindo. Amanhã tem treino.', op: [
    { t: 'Entrar e ficar até duas da manhã', sorte: [{ p: 0.5, ef: { mid: 10, forma: 0.04 }, r: 'A garotada te amou. Você tomou dois energéticos e sobreviveu ao treino.' }, { p: 0.5, ef: { tec: -10, mid: -6, rende: -0.06 }, r: 'Você perdeu gol feito no domingo e a torcida só falava do videogame.' }] },
    { t: 'Jogar só uma partida e sair às 22h', ef: { mid: 6, forma: 0.05 }, r: 'Carisma garantido e sono em dia.' },
    { t: 'Deixar pro dia de folga', ef: { tec: 4, forma: 0.06 }, r: 'Profissionalismo primeiro.' }] },

  { id: 'marca-propria', cat: 'Imprensa', peso: 1, se: () => E.rep.mid >= 50, quem: 'Agência de marketing', t: 'Sua própria grife', d: 'Querem lançar bonés, camisas e chuteiras com sua assinatura. Exige investimento inicial e viagens pra eventos.', op: [
    { t: 'Investir forte e virar sócio majoritário', sorte: [{ p: 0.6, ef: { sal: 11, mid: 10, rende: -0.03 }, r: 'A marca estourou nas ruas e rendeu muito fora de campo.' }, { p: 0.4, ef: { sal: -5, mid: -3 }, r: 'Estoque encalhado. Você aprendeu que moda é difícil.' }] },
    { t: 'Só licenciar seu nome sem botar dinheiro', ef: { sal: 4, mid: 6 }, r: 'Dinheiro limpo sem dor de cabeça.' },
    { t: 'Recusar e focar na bola', ef: { tec: 4, forma: 0.06 }, r: 'Você deixou negócios pra depois.' }] },

  { id: 'post-errado', cat: 'Torcida', peso: 1, se: jaJogou, quem: 'Sua assessoria', t: 'Post infeliz depois da derrota', d: 'O estagiário da sua assessoria soltou um post agendado sorrindo com legenda "só alegria" minutos depois de uma goleada sofrida.', op: [
    { t: 'Apagar, pedir desculpas sinceras e assumir a falha', ef: { mid: 5, vest: 4 }, r: 'A torcida viu sinceridade e baixou a poeira.' },
    { t: 'Jogar a culpa na assessoria em nota oficial', ef: { mid: -7 }, r: 'Chamaram você de desconectado da realidade.' },
    { t: 'Assumir você mesmo suas redes dali em diante', ef: { mid: 8, forma: -0.03 }, r: 'Menos filtro corporativo, mais verdade.' }] },

  { id: 'torcedor-mirim', cat: 'Torcida', peso: 1, quem: 'Saída do estádio', t: 'Cartaz na chuva', d: 'Um menino de 8 anos esperou duas horas na chuva segurando um cartaz feito de papelão pedindo sua camisa.', op: [
    { t: 'Parar o carro, dar a camisa e tirar foto', ef: { mid: 11, forma: 0.14, vest: 4 }, r: 'A foto rodou o país. É por isso que você joga futebol.' },
    { t: 'Mandar o segurança entregar a camisa', ef: { mid: 4 }, r: 'O menino ficou feliz, embora quisesse o abraço.' },
    { t: 'Passar direto por causa do trânsito', ef: { mid: -6 }, r: 'Alguém gravou o menino chorando. Pegou mal.' }] },
);
