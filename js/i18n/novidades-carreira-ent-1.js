// ===== i18n: ENTREVISTAS COLETIVAS PÓS-JOGO (pt-BR, pt-PT, en, es) =====
(function () {
  function reg(lang, dados) {
    if (!DICIONARIO[lang]) DICIONARIO[lang] = {};
    const d = DICIONARIO[lang];
    for (const [ctx, b] of Object.entries(dados)) {
      b.p.forEach((txt, i) => { d[`ent.${ctx}.p.${i}`] = txt; });
      for (const [est, op] of Object.entries(b.o)) {
        d[`ent.${ctx}.${est}.rot`] = op.r;
        d[`ent.${ctx}.${est}.dic`] = op.d;
        op.f.forEach((txt, i) => { d[`ent.${ctx}.${est}.f.${i}`] = txt; });
        op.t.forEach((txt, i) => { d[`ent.${ctx}.${est}.t.${i}`] = txt; });
      }
    }
  }

  reg('pt-BR', {
    vitoria: {
      p: [
        'Vitória importante por {placar} sobre {adv}. O que pesou mais para o {clube} sair de campo com o resultado?',
        'Jogo duro contra {adv}, mas o {placar} ficou com vocês. Esse tipo de vitória muda o astral do elenco?',
        'A torcida saiu satisfeita com o {placar} diante de {adv}. Como você avalia a sua entrega em campo hoje?',
        'Três pontos pesados contra {adv} ({placar}). Dá para dizer que o time encontrou o caminho certo na temporada?',
        'Em partida pegada contra {adv}, o {clube} levou a melhor por {placar}. Qual foi a chave para segurar a vitória?'
      ],
      o: {
        humilde: {
          r: 'Pés no chão', d: '+Vestiário · +Técnico · seguro',
          f: [
            'Primeiro parabenizar o grupo todo. Sabíamos que enfrentar {adv} seria pedreira, mas a entrega coletiva garantiu esse {placar}.',
            'Agradecer a Deus e à torcida que empurrou do início ao fim. Vitória importante sobre {adv}, agora é descansar e pensar no próximo jogo.',
            'Sem euforia: fizemos o nosso dever contra {adv}, mas o campeonato é longo. É manter os pés no chão e trabalhar forte na semana.',
            'O mérito é da comissão e dos companheiros. Todo mundo correu pelo outro hoje contra {adv} e o {placar} premiou quem se dedicou mais.'
          ],
          t: [
            '{jogador} manteve o discurso "pés no chão" após o {placar} contra {adv}. Elenco e comissão elogiaram a maturidade.',
            'Sem oba-oba: {jogador} dividiu os méritos da vitória sobre {adv} com o grupo do {clube}.',
            'Postura elogiada na sala de imprensa! {jogador} valorizou o trabalho coletivo depois do {placar} diante de {adv}.'
          ]
        },
        sincerao: {
          r: 'Sincerão', d: '+Mídia · cobrança leve no grupo',
          f: [
            'Ganhamos de {adv}, ótimo, mas sendo sincero: demos mole em alguns lances e quase complicamos um jogo que estava na mão.',
            'Vitória boa pelo {placar}, só que a gente não pode baixar o ritmo no segundo tempo. Se quiser brigar em cima, tem que matar o jogo antes.',
            'Falar a verdade: não foi nossa atuação mais brilhante contra {adv}, mas time grande vence mesmo quando sofre. Precisamos ajustar a marcação.',
            'Resultado excelente, mas vou cobrar o que vi em campo: faltou caprichar no último passe. Contra rivais maiores esse vacilo custa caro.'
          ],
          t: [
            'MESMO NA VITÓRIA! {jogador} não passou pano, cobrou mais atenção do {clube} após o {placar} contra {adv} e repercutiu nas redes.',
            'Sincericídio na coletiva: {jogador} comemorou a vitória sobre {adv}, mas avisou que o time precisa corrigir falhas.',
            '{jogador} adotou o tom de cobrança mesmo depois de bater {adv} ({placar}). Parte da torcida aplaudiu a sinceridade.'
          ]
        },
        marrento: {
          r: 'Confiante / Marrento', d: '++Mídia · -Técnico · vira manchete',
          f: [
            'Com todo respeito a {adv}, mas quando a gente entra focado desse jeito fica difícil segurar. O {placar} saiu até barato pra eles.',
            'Muita gente duvidou da gente antes do jogo contra {adv}, né? Tá aí a resposta dentro de campo. Quem quiser acompanhar que corra atrás.',
            'Eu gosto de jogo assim, quente e valendo muito. Contra {adv} eu já sabia que a bola ia sobrar pra gente decidir.',
            'A arquibancada pode se acostumar: quando o {clube} impõe esse ritmo, {adv} só assiste. Mais uma vitória na conta.'
          ],
          t: [
            'SEGUROU A MARRA! {jogador} mandou recado após o {placar} sobre {adv} e agitou os comentários nas redes!',
            '"Saiu até barato!" Declaração confiante de {jogador} pós-{adv} já virou corte viral entre os torcedores.',
            '{jogador} inflamou o clima depois da vitória contra {adv} ({placar}) e dividiu opiniões na imprensa esportiva.'
          ]
        }
      }
    },
    goleada_show: {
      p: [
        'Atuação de gala no {placar} sobre {adv}! Essa exibição manda um recado direto para os rivais da competição?',
        'Você brilhou em campo diante de {adv} ({placar}). Dá para dizer que vive a melhor fase da sua carreira?',
        'O {clube} atropelou {adv} por {placar} sem dar chance de reação. O que funcionou tão bem hoje?',
        'Noite inesquecível contra {adv} ({placar})! Como segurar a empolgação depois de uma apresentação desse nível?',
        'A torcida pediu olé no {placar} contra {adv}. Você imaginava um domínio tão grande antes de a bola rolar?'
      ],
      o: {
        humilde: {
          r: 'Humilde / Coletivo', d: '+Vestiário · +Técnico · seguro',
          f: [
            'Fico feliz pela noite especial, mas ninguém faz nada sozinho. Os companheiros me colocaram na cara do gol e o {placar} é de todo o {clube}.',
            'Respeito total a {adv}, futebol tem dias em que tudo encaixa. Agora é virar a chave, porque no próximo jogo começa tudo do zero.',
            'Agradecer à comissão técnica pela confiança. A gente treinou muito durante a semana e hoje contra {adv} colheu o resultado.',
            'Noite mágica com a torcida, mas sem salto alto. Esse {placar} dá moral, porém ainda temos muita estrada pela frente.'
          ],
          t: [
            'CRAQUE HUMILDE! Mesmo após o baile por {placar} sobre {adv}, {jogador} dividiu os aplausos com o elenco do {clube}.',
            'Pés no chão depois do show: {jogador} respeitou {adv} na coletiva e ganhou ainda mais moral no vestiário.',
            '{jogador} brilhou no {placar} diante de {adv} e encantou a torcida com discurso sereno na entrevista.'
          ]
        },
        sincerao: {
          r: 'Ambicioso', d: '+Mídia · recado aos rivais',
          f: [
            'Hoje a gente mostrou o verdadeiro nível do {clube}. Quem achar que vai passear contra a gente pode assistir ao tape desse {placar}.',
            'Sendo bem direto: quando o time joga com essa fome, poucos conseguem bater de frente. {adv} sentiu o peso da nossa camisa hoje.',
            'Falar a real: a gente entrou mordido pelas críticas da semana e respondeu do único jeito que importa, metendo {placar} em {adv}.',
            'Não é soberba, é confiança. Esse {placar} prova que o {clube} tem elenco para brigar por coisa grande nesta temporada.'
          ],
          t: [
            'RECADO DADO! {jogador} mandou aviso aos rivais após o {placar} do {clube} sobre {adv}.',
            '{jogador} respondeu às críticas em campo e no microfone depois do atropelo por {placar} contra {adv}!',
            'Clima de ambição no {clube}: {jogador} exaltou a força do time após a grande atuação diante de {adv}.'
          ]
        },
        marrento: {
          r: 'Showman / Marrento', d: '++Mídia · -Técnico · viraliza',
          f: [
            'Quem me conhece sabe: jogo grande é meu quintal. Hoje contra {adv} eu entrei leve, sabia que ia dar show.',
            'A torcida pagou ingresso para ver espetáculo e entregamos {placar}. Se {adv} não gostou, na próxima marca mais de perto.',
            'Pode separar a música do Fantástico! Quando a fase é boa assim, eu nem preciso olhar para o gol que a bola entra.',
            'Falaram demais antes do jogo, mas na hora do vamos ver deu {placar}. O resto é choro na saída do estádio.'
          ],
          t: [
            'VIROU MEME! "Jogo grande é meu quintal": a declaração marrenta de {jogador} pós-{adv} ({placar}) explodiu nas redes!',
            'DEBOCHE PURO! {jogador} não perdoou {adv} na coletiva após o {placar} e dominou os assuntos do dia.',
            'Fala polêmica de {jogador} depois do {placar} sobre {adv} levou a torcida ao delírio, mas técnico fechou a cara.'
          ]
        }
      }
    },
    empate: {
      p: [
        'Empate por {placar} diante de {adv}. Fica o gosto de ponto somado ou de vitória que escapou?',
        'Jogo truncado e placar igual ({placar}) contra {adv}. O que faltou para o {clube} sair vencedor?',
        'O {placar} contra {adv} deixou a arquibancada dividida. Como você resume o que aconteceu em campo?',
        'Partida equilibrada contra {adv}, terminando em {placar}. Esse resultado atrapalha os planos do {clube}?',
        'Faltou pouco para desempatar contra {adv} ({placar}). Qual é o sentimento no vestiário agora?'
      ],
      o: {
        humilde: {
          r: 'Valorizar o ponto', d: '+Vestiário · +Técnico · equilibrado',
          f: [
            'Claro que queríamos vencer, mas {adv} também fez um jogo sério. Somar ponto em partida dura assim lá na frente faz diferença.',
            'O time lutou até o último minuto contra {adv}. Faltou um detalhe na finalização, mas o espírito do grupo me deixa tranquilo.',
            'Nem sempre dá para vencer, então o importante é não perder. Vamos corrigir os erros na semana e buscar a vitória no próximo jogo.',
            'Empate justo pelo que as duas equipes produziram. Agora é cabeça fria, recuperar o físico e focar na sequência do {clube}.'
          ],
          t: [
            '{jogador} valorizou o empate em {placar} com {adv} e pregou tranquilidade para a sequência do {clube}.',
            'Discurso equilibrado: {jogador} elogiou a entrega do elenco após o {placar} diante de {adv}.',
            '{jogador} minimizou o tropeço contra {adv} ({placar}) e destacou a importância de seguir pontuando.'
          ]
        },
        sincerao: {
          r: 'Frustrado / Cobrança', d: '+Mídia · risco de atrito',
          f: [
            'Vou ser sincero: esse {placar} tem gosto amargo de derrota. Criamos chances demais contra {adv} e desperdiçamos dois pontos.',
            'Sem hipocrisia, a gente não pode aceitar empatar um jogo desses. Faltou capricho e mais concentração na hora de matar a partida.',
            'O jogo ficou picotado o tempo todo, o juiz deixou {adv} fazer cera e a gente caiu na pilha. Saio bem irritado com esse {placar}.',
            'Precisamos ser mais frios na frente do gol. Empatar com {adv} jogando assim não serve para quem quer ser campeão.'
          ],
          t: [
            'SAÍU INCOMODADO! {jogador} chamou o {placar} contra {adv} de "empate com gosto de derrota" e cobrou eficiência.',
            'Sem filtro: {jogador} reclamou da cera de {adv} e do desperdício de chances no {placar} de hoje.',
            '{jogador} não escondeu a frustração na coletiva após o empate por {placar} diante de {adv}.'
          ]
        },
        marrento: {
          r: 'Provocador', d: '++Mídia · -Técnico · gera polêmica',
          f: [
            'Olha a festa que {adv} fez no apito final: comemoraram um {placar} como se fosse título. Isso mostra o tamanho do {clube}.',
            'Eles vieram para se defender o jogo inteiro e deram sorte de sair com o {placar}. Quando quiserem jogar bola de verdade, a gente conversa.',
            'Hoje a bola não quis entrar, paciência. Mas no próximo encontro contra {adv} eu garanto que não escapam.',
            'Só um time quis jogar futebol hoje. {adv} se fechou atrás e levou um pontinho achado no {placar}.'
          ],
          t: [
            'CLIMA QUENTE! {jogador} ironizou {adv} após o empate por {placar}: "Comemoraram como título!"',
            'Alfinetada pesada! {jogador} disse que só o {clube} quis jogar futebol no {placar} contra {adv}.',
            'Declaração provocadora de {jogador} pós-{adv} ({placar}) já rendeu resposta atravessada da torcida rival.'
          ]
        }
      }
    },
    derrota: {
      p: [
        'Derrota por {placar} para {adv}. O que deu errado hoje e como o elenco reage agora?',
        'Resultado duro diante de {adv} ({placar}). A torcida vai cobrar forte — o que você tem a dizer?',
        'O {clube} saiu derrotado por {placar} contra {adv}. Faltou perna, organização ou poder de decisão?',
        'Tropeço dolorido contra {adv} ({placar}). Quem assume a responsabilidade no vestiário depois de um jogo assim?',
        'Noite difícil para o {clube} no {placar} frente a {adv}. Qual é a principal lição que fica dessa derrota?'
      ],
      o: {
        humilde: {
          r: 'Triste / Autocrítico', d: '+Vestiário · +Técnico · assume a bronca',
          f: [
            'Dói demais sair de campo assim. A culpa é nossa, minha inclusive. Peço desculpas à torcida do {clube}, vamos trabalhar dobrado para responder.',
            'Não tem desculpa hoje: {adv} aproveitou melhor as chances e nós erramos na hora decisiva. É baixar a cabeça, ouvir as críticas e evoluir.',
            'Saio muito chateado pelo {placar}. A torcida merecia coisa melhor, mas o grupo está fechado e vai dar a resposta já na próxima rodada.',
            'Assumo a minha parcela de culpa. Faltou lucidez contra {adv}, agora é fechar o vestiário, treinar forte e corrigir o que falhou.'
          ],
          t: [
            '{jogador} deu a cara a tapa após a derrota por {placar} para {adv}, pediu desculpas à torcida e assumiu a responsabilidade.',
            'Autocrítica na coletiva: {jogador} lamentou o tropeço diante de {adv} e prometeu trabalho dobrado no {clube}.',
            'Sem terceirizar culpa, {jogador} segurou a bronca depois do {placar} contra {adv}. Elenco apoiou a postura.'
          ]
        },
        sincerao: {
          r: 'Puto / Revoltado', d: '+Mídia · risco no vestiário ou multa',
          f: [
            'Vou falar a real porque não tenho sangue de barata: a arbitragem condicionou o jogo contra {adv} e a gente também entrou desligado demais!',
            'Saio revoltado com esse {placar}. Não dá para vestir a camisa do {clube} e aceitar perder dividida como aconteceu hoje em campo.',
            'Sem hipocrisia: hoje deu para ver quem queria brigar pela bola e quem se escondeu. Contra {adv} essa apatia é inaceitável.',
            'É frustrante trabalhar a semana inteira para ser prejudicado por apito confuso e por vacilo bobo nosso. Tem que mudar a postura já!'
          ],
          t: [
            'CLIMA QUENTE! {jogador} saiu revoltado após o {placar} contra {adv}, disparou contra a arbitragem e cobrou o elenco!',
            'SOLTOU O VERBO! Irritado com a derrota para {adv}, {jogador} fez declarações pesadas na sala de imprensa.',
            'Desabafo explosivo de {jogador} depois do {placar} diante de {adv} agitou os bastidores do {clube}.'
          ]
        },
        marrento: {
          r: 'Confiante pro próximo jogo', d: '++Mídia · -Técnico · tom desafiador',
          f: [
            'Perdemos hoje, faz parte do futebol, mas ninguém aqui baixou a guarda. No próximo jogo a gente volta com tudo e vira essa página.',
            'Quem acha que esse {placar} abala a minha confiança não me conhece. {adv} aproveitou a noite, mas o campeonato ainda vai cobrar a conta.',
            'Derrota chata, mas eu gosto de responder em campo. Pode cobrar na próxima partida que a história vai ser bem diferente.',
            'Hoje deu {adv}, parabéns pra eles. Mas anota aí: na próxima vez que a gente se cruzar, quero ver segurar o {clube}.'
          ],
          t: [
            'CABEÇA ERGUIDA! Mesmo após perder por {placar} para {adv}, {jogador} prometeu resposta imediata no próximo jogo.',
            '{jogador} não se abateu com o revés diante de {adv} e já projetou revanche: "Quero ver segurar na próxima!"',
            'Tom desafiador de {jogador} na coletiva pós-derrota ({placar}) dividiu a torcida entre apoio e cobrança.'
          ]
        }
      }
    },
    goleada_sofrida: {
      p: [
        'Derrota pesada por {placar} para {adv}. Como explicar para o torcedor um placar tão elástico?',
        'Noite para esquecer no {placar} diante de {adv}. O vestiário está rachado ou o grupo consegue reagir?',
        'A arquibancada perdeu a paciência com o {placar} sofrido contra {adv}. O que precisa mudar imediatamente no {clube}?',
        'Goleada dura contra {adv} ({placar}). Você sente vergonha pela atuação coletiva de hoje?',
        'O {clube} foi dominado por {adv} no {placar}. Qual mensagem você passa para quem saiu arrasado do estádio?'
      ],
      o: {
        humilde: {
          r: 'Abalado / Pedir desculpas', d: '+Vestiário · +Técnico · contém a crise',
          f: [
            'Só posso pedir perdão à torcida do {clube}. Hoje foi uma noite vergonhosa contra {adv}, não estivemos à altura dessa camisa.',
            'Falar pouco e trabalhar muito. Esse {placar} machuca demais todo mundo no vestiário, mas vamos assumir a bronca juntos e reagir.',
            'Não há palavras que apaguem um {placar} desses. A torcida tem todo direito de vaiar; nossa obrigação agora é honrar o clube no próximo jogo.',
            'É o momento mais difícil da sequência. Peço desculpas a quem veio nos apoiar — vamos nos fechar no CT e dar a volta por cima.'
          ],
          t: [
            'PEDIU DESCULPAS: Abalado após o {placar} sofrido para {adv}, {jogador} reconheceu a atuação ruim e deu a cara a tapa.',
            'Contenção de crise no {clube}: {jogador} assumiu a vergonha pelo {placar} contra {adv} e prometeu reação.',
            '{jogador} enfrentou os microfones depois da goleada para {adv} e pediu perdão à torcida do {clube}.'
          ]
        },
        sincerao: {
          r: 'Explodir / Cobrança dura', d: '+Mídia · clima pesado e risco de multa',
          f: [
            'Isso hoje foi um papelão! Entramos sem alma contra {adv}, ninguém marcou, ninguém cobrou, e ainda teve apito caseiro o jogo inteiro.',
            'Se ninguém falar a verdade, nada muda: com a postura de hoje o {clube} não ganha de ninguém. Levar {placar} assim é humilhante!',
            'Chega de discurso pronto! Quem não aguenta a pressão de defender o {clube} precisa repensar. Hoje {adv} fez o que quis em campo.',
            'Eu tô engasgado com esse {placar}. Faltou vergonha na cara dentro de campo e a comissão também vai ter que rever muita coisa.'
          ],
          t: [
            'BOMBA NO CT! {jogador} detonou a postura do {clube} após levar {placar} de {adv}: "Foi um papelão!"',
            'CLIMA DE CRISE! Declaração explosiva de {jogador} depois da goleada sofrida para {adv} caiu como bomba no vestiário.',
            '{jogador} perdeu a paciência na coletiva pós-{adv} ({placar}) e incendiou o noticiário esportivo.'
          ]
        },
        marrento: {
          r: 'Peito aberto / Prometer revanche', d: '++Mídia · -Técnico · vira manchete',
          f: [
            'Eu não me escondo na derrota. Hoje {adv} riu com esse {placar}, mas futebol dá voltas — anota a data do próximo confronto.',
            'Podem bater, criticar e fazer meme à vontade. Eu sei o jogador que sou e vou responder dentro de campo já na próxima partida.',
            'Levamos um soco duro no {placar}, mas não caímos. Quem está comemorando nosso tropeço hoje vai ter que engolir nossa reação.',
            'Hoje tudo deu errado para o {clube} e certo para {adv}. Só não achem que isso define a temporada, porque eu vou buscar essa revanche.'
          ],
          t: [
            'PROMETEU REVANCHE! Mesmo após o {placar} para {adv}, {jogador} peitou as críticas e mandou recado quente.',
            '"Anota a data do próximo confronto!" {jogador} não abaixou a cabeça após a goleada sofrida e viralizou.',
            'Postura desafiadora de {jogador} depois do {placar} contra {adv} dividiu opiniões entre torcedores e comentaristas.'
          ]
        }
      }
    },
    expulsao: {
      p: [
        'Você deixou o {clube} com um a menos contra {adv} ({placar}). Faltou cabeça fria ou houve exagero da arbitragem?',
        'O cartão vermelho diante de {adv} mudou o rumo do jogo ({placar}). Você se arrepende do lance?',
        'Expulsão pesada em partida contra {adv} ({placar}). O que você falou para os companheiros no vestiário?',
        'A torcida ficou na bronca com a sua expulsão contra {adv} ({placar}). Como você explica o que aconteceu?',
        'Você saiu mais cedo de campo diante de {adv} ({placar}). O árbitro perdeu a mão ou você passou do ponto?'
      ],
      o: {
        humilde: {
          r: 'Assumir o erro', d: '+Vestiário · +Técnico · seguro',
          f: [
            'Errei feio e assumo. Deixei o {clube} na mão contra {adv}, já pedi desculpas no vestiário e prometo ter mais cabeça fria.',
            'Passei do ponto no lance, não tem como defender. Peço perdão aos companheiros e à torcida por prejudicar o time hoje.',
            'No calor do jogo acabei perdendo a calma. Fica a lição dura: não posso deixar o grupo com um a menos num jogo desse tamanho.',
            'Assumo 100% a responsabilidade pelo vermelho. O grupo correu dobrado por minha causa contra {adv} e eu devo essa a eles.'
          ],
          t: [
            'ASSUMIU A BRONCA! {jogador} reconheceu o erro pela expulsão contra {adv} ({placar}) e pediu desculpas ao elenco.',
            'Maturidade após o vermelho: {jogador} não culpou o árbitro e se desculpou com a torcida do {clube}.',
            'Vestiário aprovou: {jogador} assumiu a culpa pela expulsão diante de {adv} e prometeu mais controle emocional.'
          ]
        },
        sincerao: {
          r: 'Detonar a arbitragem', d: '+Mídia · alto risco de multa',
          f: [
            'Falar a verdade: essa expulsão foi uma piada! O árbitro deixou {adv} bater o jogo todo e na primeira dividida minha puxou o vermelho.',
            'Critério vergonhoso! Todo mundo no estádio viu que não era lance para expulsão contra {adv}. Assim fica impossível jogar futebol.',
            'Se isso é cartão vermelho, pode acabar com o futebol de contato. O juiz quis aparecer mais que o jogo entre {clube} e {adv}.',
            'Eu aceito crítica quando erro, mas hoje fui garfado. A arbitragem estava perdida desde o primeiro minuto contra {adv}.'
          ],
          t: [
            'RASGOU O VERBO! {jogador} detonou a arbitragem após a expulsão contra {adv} ({placar}) e pode ir a julgamento!',
            '"Essa expulsão foi uma piada!" Desabafo de {jogador} sobre o cartão vermelho diante de {adv} ferveu nas redes.',
            'Polêmica pesada: {jogador} acusou o árbitro de dois pesos e duas medidas no jogo contra {adv}.'
          ]
        },
        marrento: {
          r: 'Sangue quente', d: '++Mídia · -Técnico · vira meme',
          f: [
            'Futebol não é balé! O cara de {adv} me provocou o jogo inteiro e eu não levo desaforo pra casa. Se precisar dividir forte de novo, eu vou.',
            'Eu jogo no limite, com sangue no olho. Quem espera jogador quietinho vendo {adv} crescer pra cima do {clube} errou de endereço.',
            'Tomei o vermelho de cabeça erguida. Em jogo pegado assim eu não tiro o pé, e a torcida sabe que eu deixo tudo em campo.',
            'Eles queriam me tirar do sério e conseguiram o cartão, parabéns. Só não pensem que vou mudar meu jeito de jogar contra {adv}.'
          ],
          t: [
            '"FUTEBOL NÃO É BALÉ!" {jogador} não se arrependeu da expulsão contra {adv} ({placar}) e virou figurinha na web!',
            'SANGUE QUENTE! {jogador} assumiu o estilo brigador após o vermelho diante de {adv} e dividiu a torcida.',
            'Declaração marrenta de {jogador} depois da expulsão irritou a comissão técnica, mas bombou em engajamento.'
          ]
        }
      }
    }
  });

  reg('pt-PT', {
    vitoria: {
      p: ['Vitória importante por {placar} sobre {adv}. O que pesou mais para o {clube} sair vencedor?', 'Jogo duro contra {adv}, mas o {placar} ficou convosco. Isto muda o ânimo do plantel?', 'Os adeptos saíram satisfeitos com o {placar} frente a {adv}. Como avalias a tua entrega?', 'Três pontos de peso contra {adv} ({placar}). A equipa encontrou o rumo certo?', 'Num jogo disputado frente a {adv}, o {clube} venceu por {placar}. Qual foi a chave?'],
      o: {
        humilde: { r: 'Pés assentes na terra', d: '+Balneário · +Treinador · seguro', f: ['Parabéns ao grupo todo. Sabíamos que {adv} seria difícil, mas o coletivo garantiu este {placar}.', 'Obrigado aos adeptos pelo apoio. Vitória importante sobre {adv}, agora foco no próximo jogo.', 'Sem euforia: fizemos o nosso trabalho contra {adv}, mas a época é longa.', 'O mérito é da equipa técnica e dos colegas. Corremos todos uns pelos outros.'], t: ['{jogador} manteve os pés assentes na terra após o {placar} contra {adv}.', 'Sem euforia: {jogador} dividiu os méritos da vitória sobre {adv} com o plantel do {clube}.', 'Postura elogiada na sala de imprensa por {jogador} após o {placar} diante de {adv}.'] },
        sincerao: { r: 'Frontal', d: '+Imprensa · exigência no grupo', f: ['Vencemos {adv}, mas demos facilidades e quase complicámos o jogo.', 'Boa vitória por {placar}, mas não podemos abrandar na segunda parte.', 'Não foi a nossa melhor exibição contra {adv}, mas equipas grandes ganham mesmo a sofrer.', 'Bom resultado, mas faltou eficácia no último passe. Contra rivais fortes isso paga-se caro.'], t: ['MESMO A VENCER! {jogador} exigiu mais concentração ao {clube} após o {placar} contra {adv}.', 'Frontal na conferência: {jogador} festejou sobre {adv}, mas apontou falhas.', '{jogador} manteve o nível de exigência após bater {adv} ({placar}).'] },
        marrento: { r: 'Confiante / Arrogante', d: '++Imprensa · -Treinador · manchete', f: ['Com respeito a {adv}, quando entramos assim é difícil parar-nos. O {placar} até foi curto.', 'Muita gente duvidou antes de {adv}, não foi? A resposta foi dada em campo.', 'Adoro jogos quentes assim. Sabia que ia sobrar para nós decidirmos contra {adv}.', 'Os adeptos podem habituar-se: quando o {clube} impõe este ritmo, {adv} só vê jogar.'], t: ['CONFIANÇA TOTAL! {jogador} deixou recado após o {placar} sobre {adv}!', '"O resultado até foi curto!" Declaração de {jogador} pós-{adv} viralizou.', '{jogador} aqueceu o ambiente após bater {adv} ({placar}) e dividiu opiniões.'] }
      }
    },
    goleada_show: {
      p: ['Exibição de gala no {placar} sobre {adv}! Isto é um aviso direto aos rivais?', 'Brilhaste em campo frente a {adv} ({placar}). Estás na melhor fase da carreira?', 'O {clube} goleou {adv} por {placar}. O que funcionou tão bem hoje?', 'Noite memorável contra {adv} ({placar})! Como gerir a euforia?', 'Os adeptos gritaram olé no {placar} contra {adv}. Esperavas tamanho domínio?'],
      o: {
        humilde: { r: 'Humilde / Coletivo', d: '+Balneário · +Treinador · seguro', f: ['Feliz pela noite especial, mas ninguém joga sozinho. Este {placar} é de todo o {clube}.', 'Respeito total por {adv}. Hoje encaixou tudo, mas no próximo jogo começa do zero.', 'Agradeço ao treinador pela confiança. Trabalhámos muito na semana.', 'Noite mágica com os adeptos, mas sem deslumbramento. Ainda falta muito.'], t: ['HUMILDADE! Mesmo após o {placar} sobre {adv}, {jogador} dividiu aplausos com o {clube}.', 'Pés no chão após a goleada: {jogador} respeitou {adv} e ganhou moral no balneário.', '{jogador} brilhou no {placar} diante de {adv} com discurso sereno.'] },
        sincerao: { r: 'Ambicioso', d: '+Imprensa · aviso aos rivais', f: ['Hoje mostrámos o verdadeiro nível do {clube}. Quem duvidar que veja este {placar}.', 'Quando jogamos com esta fome, poucos aguentam. {adv} sentiu o peso da camisola.', 'Entrámos picados pelas críticas e respondemos em campo: {placar} em {adv}.', 'Não é arrogância, é confiança. O {clube} tem plantel para lutar por tudo.'], t: ['AVISO DEIXADO! {jogador} mandou recado aos rivais após o {placar} do {clube} sobre {adv}.', '{jogador} respondeu às críticas em campo após o {placar} frente a {adv}!', 'Ambição no {clube}: {jogador} exaltou a força da equipa diante de {adv}.'] },
        marrento: { r: 'Showman / Provocador', d: '++Imprensa · -Treinador · viral', f: ['Jogos grandes são o meu palco. Hoje contra {adv} sabia que ia dar espetáculo.', 'Os adeptos pagaram para ver espetáculo e demos {placar}. Que marquem melhor na próxima.', 'Quando estou nesta fase nem preciso de olhar para a baliza.', 'Falaram demais antes do jogo, mas no fim deu {placar}. O resto é desculpa.'], t: ['VIRAL! "Jogos grandes são o meu palco": {jogador} incendiou as redes após o {placar}!', 'PROVOCAÇÃO! {jogador} não poupou {adv} após o {placar} e dominou o noticiário.', 'Declaração polémica de {jogador} pós-{adv} animou adeptos, mas irritou o treinador.'] }
      }
    },
    empate: {
      p: ['Empate por {placar} frente a {adv}. Sabe a ponto ganho ou a dois perdidos?', 'Jogo fechado ({placar}) contra {adv}. O que faltou ao {clube} para vencer?', 'O {placar} frente a {adv} dividiu a bancada. Como resumes o jogo?', 'Partida equilibrada ({placar}) com {adv}. Isto complica os planos do {clube}?', 'Faltou pouco frente a {adv} ({placar}). Qual é o ambiente no balneário?'],
      o: {
        humilde: { r: 'Valorizar o ponto', d: '+Balneário · +Treinador · equilibrado', f: ['Queríamos vencer, mas {adv} jogou bem. Pontuar fora de apuros conta muito no fim.', 'Lutámos até ao último minuto contra {adv}. Faltou eficácia, mas o espírito está lá.', 'Quando não dá para ganhar, é importante não perder. Vamos corrigir na semana.', 'Empate justo. Agora é recuperar e focar na sequência do {clube}.'], t: ['{jogador} valorizou o empate ({placar}) com {adv} e pediu calma.', 'Discurso equilibrado: {jogador} elogiou a entrega após o {placar} diante de {adv}.', '{jogador} destacou a importância de continuar a pontuar após {adv}.'] },
        sincerao: { r: 'Frustrado / Exigente', d: '+Imprensa · risco de atrito', f: ['Sendo sincero, este {placar} sabe a derrota. Desperdiçámos demasiadas ocasiões contra {adv}.', 'Não podemos aceitar empatar um jogo destes. Faltou frieza para matar a partida.', 'O árbitro deixou {adv} queimar tempo o jogo todo. Saio muito irritado com este {placar}.', 'Temos de ser mais eficazes. Empatar assim com {adv} não chega para ser campeão.'], t: ['FRUSTRADO! {jogador} disse que o {placar} frente a {adv} sabe a derrota.', 'Sem filtro: {jogador} queixou-se das perdas de tempo de {adv} no {placar}.', '{jogador} não escondeu a irritação após o empate ({placar}) com {adv}.'] },
        marrento: { r: 'Provocador', d: '++Imprensa · -Treinador · polémica', f: ['Vejam a festa de {adv} por um {placar} como se fosse título. Mostra a grandeza do {clube}.', 'Vieram defender o jogo todo e tiveram sorte. Quando quiserem jogar futebol, falamos.', 'Hoje a bola não entrou, mas no próximo jogo contra {adv} não escapam.', 'Só uma equipa quis jogar futebol. {adv} fechou-se atrás por um pontinho.'], t: ['CLIMA QUENTE! {jogador} ironizou {adv} após o {placar}: "Festejaram como título!"', 'Alfinetada! {jogador} afirmou que só o {clube} quis jogar no {placar} com {adv}.', 'Provocação de {jogador} pós-{adv} já gerou resposta dos adeptos rivais.'] }
      }
    },
    derrota: {
      p: ['Derrota por {placar} frente a {adv}. O que correu mal hoje?', 'Resultado duro contra {adv} ({placar}). O que dizes aos adeptos?', 'O {clube} perdeu por {placar} com {adv}. Faltou pernas ou organização?', 'Desaire doloroso contra {adv} ({placar}). Quem assume responsabilidades?', 'Noite difícil para o {clube} ({placar}) ante {adv}. Que lição fica?'],
      o: {
        humilde: { r: 'Triste / Autocrítico', d: '+Balneário · +Treinador · assume culpa', f: ['Custa muito perder assim. A culpa é nossa, minha também. Peço desculpa aos adeptos do {clube}.', 'Sem desculpas: {adv} foi melhor e nós falhámos nos momentos decisivos.', 'Saio triste pelo {placar}. O grupo está unido e vai dar resposta já na próxima jornada.', 'Assumo a minha parte. Faltou lucidez contra {adv}; vamos trabalhar dobrado.'], t: ['{jogador} deu a cara após a derrota ({placar}) frente a {adv} e pediu desculpa.', 'Autocrítica: {jogador} lamentou o desaire ante {adv} e prometeu trabalho no {clube}.', 'Sem desculpas, {jogador} assumiu a culpa após o {placar} contra {adv}.'] },
        sincerao: { r: 'Indignado', d: '+Imprensa · risco no balneário ou multa', f: ['A arbitragem condicionou o jogo contra {adv} e nós também entrámos adormecidos!', 'Saio revoltado com este {placar}. Não se pode vestir a camisola do {clube} com esta apatia.', 'Hoje viu-se quem quis lutar e quem se escondeu. Inaceitável frente a {adv}.', 'Trabalhamos a semana toda para ser prejudicados pelo apito e por erros infantis.'], t: ['CLIMA TENSO! {jogador} disparou contra a arbitragem e cobrou o plantel após o {placar}!', 'DESABAFO! Irritado com a derrota ante {adv}, {jogador} falou grosso na imprensa.', 'Declarações duras de {jogador} após o {placar} agitaram o {clube}.'] },
        marrento: { r: 'Confiante para o próximo', d: '++Imprensa · -Treinador · desafiador', f: ['Perdemos hoje, faz parte, mas no próximo jogo voltamos com tudo.', 'Quem acha que este {placar} me abala não me conhece. A época ainda vai dar voltas.', 'Gosto de responder em campo. No próximo jogo a história será outra.', 'Parabéns a {adv} hoje, mas anotem: no próximo encontro quero ver segurar o {clube}.'], t: ['CABEÇA ERGUIDA! Mesmo após perder ({placar}) com {adv}, {jogador} prometeu resposta.', '{jogador} já aponta à desforra contra {adv}: "Quero ver segurar na próxima!"', 'Tom desafiador de {jogador} após derrota ({placar}) dividiu os adeptos.'] }
      }
    },
    goleada_sofrida: {
      p: ['Derrota pesada por {placar} frente a {adv}. Como explicar este resultado?', 'Noite para esquecer ({placar}) contra {adv}. O balneário aguenta?', 'Os adeptos perderam a paciência com o {placar} ante {adv}. O que tem de mudar no {clube}?', 'Goleada dura contra {adv} ({placar}). Sentes vergonha pela exibição?', 'O {clube} foi dominado por {adv} ({placar}). Que mensagem deixas?'],
      o: {
        humilde: { r: 'Abalado / Pedir desculpa', d: '+Balneário · +Treinador · contém crise', f: ['Só posso pedir perdão aos adeptos do {clube}. Foi uma noite vergonhosa contra {adv}.', 'Falar pouco e trabalhar muito. Este {placar} dói a todos, mas vamos reagir juntos.', 'Os adeptos têm direito a assobiar; temos de honrar o clube já no próximo jogo.', 'Momento muito duro. Peço desculpa a todos — vamos fechar o balneário e dar a volta.'], t: ['PEDIU PERDÃO: Abalado após o {placar} ante {adv}, {jogador} assumiu a exibição fraca.', 'Contenção no {clube}: {jogador} reconheceu a vergonha pelo {placar} e prometeu reação.', '{jogador} enfrentou os microfones após a goleada de {adv} e pediu desculpa.'] },
        sincerao: { r: 'Explodir / Crítica dura', d: '+Imprensa · clima pesado e risco de multa', f: ['Isto hoje foi uma vergonha! Entrámos sem alma contra {adv} e ainda com arbitragem caseira.', 'Se ninguém disser a verdade, nada muda: assim o {clube} não ganha a ninguém!', 'Quem não aguenta a pressão do {clube} tem de repensar. Hoje {adv} fez o que quis.', 'Estou revoltado com este {placar}. Faltou atitude e a equipa técnica também tem de rever tudo.'], t: ['BOMBA! {jogador} arrasou a postura do {clube} após levar {placar} de {adv}!', 'CRISE! Desabafo explosivo de {jogador} após goleada caiu como bomba no balneário.', '{jogador} perdeu a paciência pós-{adv} ({placar}) e incendiou o noticiário.'] },
        marrento: { r: 'Prometer desforra', d: '++Imprensa · -Treinador · manchete', f: ['Não me escondo na derrota. Hoje {adv} riu com o {placar}, mas o futebol dá voltas.', 'Podem criticar à vontade. Sei quem sou e respondo já no próximo jogo.', 'Levámos um murro duro no {placar}, mas não caímos. Vão engolir a nossa reação.', 'Hoje correu tudo mal ao {clube}. Mas vou buscar essa desforra contra {adv}.'], t: ['PROMETEU DESFORRA! Mesmo após o {placar} ante {adv}, {jogador} enfrentou as críticas.', '"Anotem o próximo jogo!" {jogador} não baixou a cabeça após a goleada.', 'Postura desafiadora de {jogador} após o {placar} dividiu opiniões.'] }
      }
    },
    expulsao: {
      p: ['Deixaste o {clube} com menos um frente a {adv} ({placar}). Faltou cabeça fria?', 'O vermelho ante {adv} mudou o jogo ({placar}). Arrependes-te do lance?', 'Expulsão pesada frente a {adv} ({placar}). O que disseste aos colegas?', 'Os adeptos estão irritados com a expulsão contra {adv} ({placar}). Como explicas?', 'Saíste mais cedo frente a {adv} ({placar}). Exagero do árbitro ou erro teu?'],
      o: {
        humilde: { r: 'Assumir o erro', d: '+Balneário · +Treinador · seguro', f: ['Errei e assumo. Deixei o {clube} em dificuldades contra {adv} e já pedi desculpa.', 'Passei do limite no lance. Peço perdão aos colegas e aos adeptos.', 'Perdi a calma no calor do jogo. Lição dura: não posso prejudicar o grupo assim.', 'Assumo 100% a culpa pelo vermelho. Os colegas correram por mim contra {adv}.'], t: ['ASSUMIU! {jogador} reconheceu o erro na expulsão ante {adv} ({placar}) e pediu desculpa.', 'Maturidade após o vermelho: {jogador} não culpou o árbitro e pediu perdão ao {clube}.', 'Balneário aprovou a postura de {jogador} após assumir a expulsão frente a {adv}.'] },
        sincerao: { r: 'Arrasar a arbitragem', d: '+Imprensa · alto risco de multa', f: ['Esta expulsão foi uma anedota! {adv} bateu o jogo todo e na minha primeira falta veio o vermelho.', 'Critério vergonhoso! Toda a gente viu que não era vermelho contra {adv}.', 'Se isto é expulsão, acabem com o futebol de contacto. O árbitro quis ser estrela.', 'Aceito críticas quando erro, mas hoje fomos roubados frente a {adv}.'], t: ['ARRASOU O ÁRBITRO! {jogador} atacou a arbitragem após expulsão ante {adv} e arrisca castigo!', '"Foi uma anedota!" Desabafo de {jogador} sobre o vermelho ferveu nas redes.', 'Polémica: {jogador} acusou o árbitro de dualidade de critérios contra {adv}.'] },
        marrento: { r: 'Sangue quente', d: '++Imprensa · -Treinador · viral', f: ['Futebol não é ballet! Provocaram-me o jogo todo contra {adv} e não levo desaforos.', 'Jogo no limite, com garra. Quem quer jogador manso enganou-se no endereço.', 'Saí de cabeça erguida. Em jogos assim não tiro o pé e os adeptos sabem disso.', 'Quiseram tirar-me do sério e conseguiram o cartão. Mas não vou mudar o meu estilo.'], t: ['"FUTEBOL NÃO É BALLET!" {jogador} não se arrependeu do vermelho ante {adv}!', 'SANGUE QUENTE! {jogador} assumiu o estilo aguerrido após expulsão e dividiu adeptos.', 'Declaração provocadora de {jogador} irritou o treinador, mas bombou nas redes.'] }
      }
    }
  });

  reg('en', {
    vitoria: {
      p: ['Big {placar} win over {adv}. What made the difference for {clube} today?', 'Tough battle against {adv}, yet {placar} went your way. Does this lift the squad?', 'Fans are buzzing after the {placar} win vs {adv}. How do you rate your shift?', 'Three huge points against {adv} ({placar}). Has the team found its groove?', 'In a tight clash vs {adv}, {clube} edged it {placar}. What was the key?'],
      o: {
        humilde: { r: 'Humble / Grounded', d: '+Locker Room · +Manager · safe', f: ['Full credit to the squad. We knew {adv} would be tough, and team spirit earned this {placar}.', 'Huge thanks to the fans who pushed us all game. Great win over {adv}, now onto the next one.', 'No getting carried away: we did our job against {adv}, but the season is long.', 'Credit to the staff and teammates. Everyone ran for each other today against {adv}.'], t: ['{jogador} kept it grounded after the {placar} win over {adv}. Staff praised the maturity.', 'Team first: {jogador} shared credit for beating {adv} with the whole {clube} squad.', 'Class act in the press room! {jogador} highlighted teamwork after {placar} vs {adv}.'] },
        sincerao: { r: 'Blunt / Honest', d: '+Media · slight squad pressure', f: ['We beat {adv}, great, but honestly we switched off and nearly threw away a comfortable game.', 'Nice {placar} win, though we cannot drop our tempo like that in the second half.', 'Truthfully it was not our cleanest display vs {adv}, but big clubs win ugly too.', 'Great result, yet our final pass was sloppy. Against stronger rivals that costs points.'], t: ['EVEN IN VICTORY! {jogador} demanded sharper focus from {clube} after {placar} vs {adv}.', 'Brutal honesty: {jogador} celebrated beating {adv} while warning mistakes must be fixed.', '{jogador} kept standards high after defeating {adv} ({placar}). Fans applauded the honesty.'] },
        marrento: { r: 'Cocky / Bold', d: '++Media · -Manager · headlines', f: ['No disrespect to {adv}, but when we lock in like this nobody stops us. {placar} flattered them.', 'Plenty of people doubted us before {adv}, right? There is your answer on the pitch.', 'I love intense games like this. Against {adv} I just knew the decisive moment was mine.', 'Fans can get used to this: when {clube} sets this pace, {adv} can only watch.'], t: ['SWAGGER! {jogador} sent a bold message after {placar} vs {adv} and lit up social media!', '"The score flattered them!" {jogador}\'s spicy quote after {adv} is going viral.', '{jogador} stirred the pot after beating {adv} ({placar}), splitting pundits.'] }
      }
    },
    goleada_show: {
      p: ['Statement {placar} demolition of {adv}! Is that a warning to every rival?', 'You ran the show against {adv} ({placar}). Are you in the form of your life?', '{clube} crushed {adv} {placar}. What clicked so well today?', 'Unforgettable night vs {adv} ({placar})! How do you stay grounded after that?', 'Fans were chanting olé during the {placar} rout of {adv}. Did you expect total dominance?'],
      o: {
        humilde: { r: 'Humble / Team First', d: '+Locker Room · +Manager · safe', f: ['Happy with a special night, but nobody does it alone. This {placar} belongs to all of {clube}.', 'Total respect for {adv}. Some days everything clicks; next match starts 0-0.', 'Big thanks to the manager for trusting me. Hard work on the training pitch paid off.', 'Magical night with our fans, no ego though. Plenty of football still left to play.'], t: ['CLASS ACT! Even after the {placar} rout of {adv}, {jogador} shared the spotlight with {clube}.', 'Grounded after a masterclass: {jogador} respected {adv} and earned extra locker room love.', '{jogador} starred in the {placar} win over {adv} and won fans over with humility.'] },
        sincerao: { r: 'Ambitious', d: '+Media · warning to rivals', f: ['Today we showed {clube}\'s true level. Anyone doubting us can watch the tape of this {placar}.', 'When we play with this hunger, few can match us. {adv} felt the weight of our badge.', 'We came in fired up by this week\'s critics and answered with {placar} against {adv}.', 'Not arrogance, just belief. This {placar} proves {clube} can fight for major silverware.'], t: ['STATEMENT MADE! {jogador} warned title rivals after {clube}\'s {placar} win over {adv}.', '{jogador} answered critics on the pitch and mic after dismantling {adv} {placar}!', 'Big ambition at {clube}: {jogador} hailed the squad\'s power against {adv}.'] },
        marrento: { r: 'Showman / Cocky', d: '++Media · -Manager · viral', f: ['Everyone knows big games are my playground. Against {adv} I knew a show was coming.', 'Fans paid for entertainment and got {placar}. If {adv} disliked it, mark tighter next time.', 'When form is this hot, I barely need to look at goal before it hits the net.', 'They talked plenty before kickoff, then it ended {placar}. Everything else is excuses.'], t: ['INSTANT MEME! "Big games are my playground": {jogador}\'s quote after {placar} vs {adv} went viral!', 'COLD-BLOODED! {jogador} showed zero mercy to {adv} on the mic after {placar}.', '{jogador}\'s cocky presser after {placar} thrilled fans but left the manager frowning.'] }
      }
    },
    empate: {
      p: ['A {placar} draw against {adv}. Point gained or two points dropped?', 'Tight {placar} stalemate vs {adv}. What did {clube} lack to win it?', 'The {placar} against {adv} split the stands. How do you sum up the match?', 'Even battle vs {adv} ending {placar}. Does this hurt {clube}\'s targets?', 'So close to a winner vs {adv} ({placar}). What is the mood in the dressing room?'],
      o: {
        humilde: { r: 'Value the point', d: '+Locker Room · +Manager · balanced', f: ['Of course we wanted to win, but {adv} played well. Every point matters in a tough season.', 'The squad fought until the final whistle vs {adv}. We just missed a clinical touch.', 'When you cannot win, make sure you do not lose. We will fix things and go again.', 'Fair draw overall. Cool heads now, recover well, and focus on {clube}\'s next test.'], t: ['{jogador} valued the {placar} draw vs {adv} and urged calm for {clube}.', 'Balanced take: {jogador} praised squad effort after the {placar} stalemate with {adv}.', '{jogador} played down the {placar} draw vs {adv}, stressing steady points.'] },
        sincerao: { r: 'Frustrated / Critical', d: '+Media · friction risk', f: ['Honestly, this {placar} feels like a defeat. We wasted way too many chances against {adv}.', 'No excuses, we cannot accept dropping points here. We lacked composure to kill the game.', 'The ref let {adv} waste time all night and we fell for it. I am furious with {placar}.', 'We must be ruthless in front of goal. Drawing like this vs {adv} will not win titles.'], t: ['NOT HAPPY! {jogador} called the {placar} vs {adv} a "draw that tastes like defeat."', 'Unfiltered: {jogador} slammed {adv}\'s time-wasting and missed chances in {placar}.', '{jogador} hid none of his frustration after the {placar} stalemate against {adv}.'] },
        marrento: { r: 'Provocative', d: '++Media · -Manager · controversy', f: ['Look at {adv} celebrating {placar} like a trophy. That shows how big {clube} is.', 'They parked the bus all match and got lucky with {placar}. Come back when you want to play.', 'The ball refused to go in today, fine. Next time we face {adv}, they will not escape.', 'Only one team wanted to play football today. {adv} stole a lucky point in {placar}.'], t: ['SPICY! {jogador} mocked {adv} after {placar}: "Celebrated like a trophy!"', 'Sharp dig! {jogador} claimed only {clube} played football in the {placar} vs {adv}.', '{jogador}\'s taunt after {adv} ({placar}) sparked fiery replies from rival fans.'] }
      }
    },
    derrota: {
      p: ['A {placar} loss to {adv}. What went wrong and how does the squad respond?', 'Tough {placar} setback against {adv}. Fans will demand answers — your message?', '{clube} fell {placar} to {adv}. Was it legs, tactics, or cutting edge?', 'Painful defeat to {adv} ({placar}). Who takes responsibility in the dressing room?', 'Hard night for {clube} in the {placar} vs {adv}. What is the main lesson?'],
      o: {
        humilde: { r: 'Accountable / Apologetic', d: '+Locker Room · +Manager · owns it', f: ['Hurts deeply to lose like this. It is on us, myself included. Sorry to {clube} fans, we will bounce back.', 'No excuses: {adv} took their chances and we blinked in big moments. Heads down and work harder.', 'Gutted by {placar}. Fans deserved better, and this group will respond next match.', 'I own my share of the blame. We lacked composure vs {adv} and must fix it fast.'], t: ['{jogador} fronted up after the {placar} loss to {adv}, apologizing to fans and owning the blame.', 'Accountability: {jogador} vowed double effort at {clube} after falling to {adv}.', 'No excuses from {jogador} after {placar} vs {adv}. Teammates respected the stance.'] },
        sincerao: { r: 'Furious / Explosive', d: '+Media · locker room or fine risk', f: ['I will speak plainly: the ref tilted the match for {adv}, and we came out half-asleep too!', 'I am furious about {placar}. Wearing the {clube} shirt means never pulling out of duels like that.', 'No sugarcoating: today showed who wanted to fight and who hid against {adv}. Unacceptable.', 'Working all week only to be undone by baffling officiating and silly errors is maddening!'], t: ['BOILING POINT! {jogador} blasted officiating and called out teammates after {placar} vs {adv}!', 'NO FILTER! Furious over losing to {adv}, {jogador} unloaded in the press room.', '{jogador}\'s explosive rant after {placar} shook up the {clube} dressing room.'] },
        marrento: { r: 'Defiant / Confident', d: '++Media · -Manager · defiant tone', f: ['We lost today, that is football, but nobody here is scared. Next match we come back flying.', 'Anyone thinking {placar} shakes my confidence does not know me. The season is long.', 'Annoying defeat, yet I love answering on the pitch. Watch us next matchday.', 'Fair play to {adv} tonight. Just mark the calendar — next time they will not hold {clube}.'], t: ['HEAD HELD HIGH! Even after {placar} vs {adv}, {jogador} promised an instant rebound.', '{jogador} brushed off the {adv} loss and called for a rematch: "Just wait for next time!"', '{jogador}\'s defiant post-loss presser ({placar}) split fan reactions.'] }
      }
    },
    goleada_sofrida: {
      p: ['Heavy {placar} thrashing by {adv}. How do you explain that scoreline to fans?', 'Night to forget in the {placar} vs {adv}. Is the locker room fractured?', 'Supporters lost patience during the {placar} loss to {adv}. What must change at {clube}?', 'Brutal {placar} defeat against {adv}. Are you embarrassed by the team display?', '{clube} were outclassed {placar} by {adv}. What do you say to devastated fans?'],
      o: {
        humilde: { r: 'Humbled / Apologize', d: '+Locker Room · +Manager · calms crisis', f: ['I can only beg forgiveness from {clube} fans. Tonight vs {adv} was unacceptable for this badge.', 'Talk less, work more. This {placar} stings everyone, and we must own it together.', 'No words erase {placar}. Fans have every right to boo; we must honor the shirt next game.', 'Toughest night of the run. Sorry to everyone who traveled — we will regroup and fight back.'], t: ['APOLOGY: Shaken after {placar} vs {adv}, {jogador} faced the cameras and owned the awful display.', 'Crisis control at {clube}: {jogador} admitted the {placar} humiliation and promised a response.', '{jogador} fronted the media after the {adv} thrashing to apologize to {clube} fans.'] },
        sincerao: { r: 'Explode / Harsh critique', d: '+Media · heavy tension & fine risk', f: ['Tonight was a disgrace! Zero heart against {adv}, nobody tracked back, plus terrible refereeing.', 'If nobody speaks up nothing changes: playing like that, {clube} beats nobody. {placar} is humiliating!', 'Enough clichés! Anyone who cannot handle {clube}\'s pressure should rethink. {adv} did as they pleased.', 'I am sick over {placar}. We showed no pride on the pitch, and tactics need a hard look too.'], t: ['BOMBSHELL! {jogador} tore into {clube}\'s display after {placar} vs {adv}: "A total disgrace!"', 'CRISIS MODE! {jogador}\'s fiery blast after the {adv} rout rocked the dressing room.', '{jogador} snapped in the press room after {placar} vs {adv}, dominating headlines.'] },
        marrento: { r: 'Vow revenge', d: '++Media · -Manager · headlines', f: ['I never hide in defeat. {adv} laughed with {placar} today, but football comes back around.', 'Criticize and meme all you want. I know who I am and I will answer on the pitch next game.', 'We took a heavy punch in {placar}, not a knockout. Enjoy it while it lasts.', 'Everything went wrong for {clube} and right for {adv}. This will not define our season — I want revenge.'], t: ['VOWED REVENGE! Despite {placar} vs {adv}, {jogador} faced critics head-on with a fiery warning.', '"Circle the next fixture!" {jogador} refused to back down after the heavy defeat.', '{jogador}\'s bold stance after {placar} vs {adv} divided fans and pundits alike.'] }
      }
    },
    expulsao: {
      p: ['You left {clube} down to ten against {adv} ({placar}). Lost your cool or harsh ref?', 'Your red card vs {adv} swung the match ({placar}). Do you regret the challenge?', 'Costly sending-off against {adv} ({placar}). What did you tell teammates inside?', 'Fans are furious about your red card vs {adv} ({placar}). How do you explain it?', 'Early bath against {adv} ({placar}). Did the ref lose control or did you cross the line?'],
      o: {
        humilde: { r: 'Own the mistake', d: '+Locker Room · +Manager · safe', f: ['Huge mistake and I own it. I let {clube} down against {adv}, apologized inside, and will keep cooler.', 'I crossed the line, no defense for it. Sorry to my teammates and the fans for hurting us.', 'Lost my head in the heat of battle. Harsh lesson: I cannot leave the team short-handed.', '100% my fault on the red card. The lads ran twice as hard vs {adv} and I owe them big.'], t: ['OWNED IT! {jogador} accepted blame for his red card vs {adv} ({placar}) and apologized.', 'Maturity after seeing red: {jogador} refused to blame the ref and apologized to {clube} fans.', 'Locker room backed {jogador} after owning his sending-off against {adv}.'] },
        sincerao: { r: 'Slam the referee', d: '+Media · high fine risk', f: ['Truthfully, that red card was a joke! The ref let {adv} kick us all game then sent me off on my first tackle.', 'Embarrassing standard! Everyone in the stadium saw that was never a red vs {adv}.', 'If that is a red card, ban tackling altogether. The ref wanted to be the star of {clube} vs {adv}.', 'I accept blame when I mess up, not when I get robbed. Officiating was clueless from minute one.'], t: ['BLASTED THE REF! {jogador} tore into officiating after his red vs {adv} and risks a ban!', '"That red card was a joke!" {jogador}\'s outburst after {adv} set social media ablaze.', 'Controversy: {jogador} accused the ref of double standards in the clash vs {adv}.'] },
        marrento: { r: 'Hot-headed', d: '++Media · -Manager · meme', f: ['Football is not ballet! {adv}\'s player provoked me all game and I do not back down.', 'I play on the edge with fire. Anyone expecting me to stay quiet while {adv} pushes {clube} around is wrong.', 'Took the red with my head high. In a war like that I never pull out of a tackle.', 'They tried to wind me up and got the card, congrats. I am not changing how I play against {adv}.'], t: ['"FOOTBALL IS NOT BALLET!" {jogador} showed zero regret for his red vs {adv} and became a meme!', 'FIERY! {jogador} embraced his enforcer image after seeing red vs {adv}, splitting fans.', '{jogador}\'s bold post-red quote annoyed the manager but exploded in engagement.'] }
      }
    }
  });

  reg('es', {
    vitoria: {
      p: ['Gran victoria por {placar} ante {adv}. ¿Qué inclinó la balanza para {clube}?', 'Partido duro ante {adv}, pero el {placar} fue vuestro. ¿Cambia el ánimo del grupo?', 'La afición salió feliz tras el {placar} frente a {adv}. ¿Cómo valoras tu entrega?', 'Tres puntos de oro ante {adv} ({placar}). ¿Encontró el equipo el camino?', 'En un duelo intenso ante {adv}, {clube} ganó {placar}. ¿Cuál fue la clave?'],
      o: {
        humilde: { r: 'Pies en la tierra', d: '+Vestuario · +Técnico · seguro', f: ['Felicitar a todo el grupo. Sabíamos que {adv} sería duro, pero el esfuerzo colectivo dio este {placar}.', 'Gracias a la afición que empujó siempre. Gran triunfo ante {adv}, ahora a pensar en el siguiente.', 'Sin euforia: cumplimos contra {adv}, pero la temporada es larga.', 'El mérito es del cuerpo técnico y compañeros. Todos corrieron por el equipo hoy.'], t: ['{jogador} mantuvo los pies en la tierra tras el {placar} ante {adv}.', 'Sin euforia: {jogador} repartió el mérito del triunfo ante {adv} con todo {clube}.', 'Actitud elogiada en sala de prensa: {jogador} destacó al grupo tras el {placar}.'] },
        sincerao: { r: 'Sincero', d: '+Prensa · exigencia leve al grupo', f: ['Ganamos a {adv}, genial, pero regalamos jugadas y casi complicamos el partido.', 'Buen {placar}, pero no podemos bajar el ritmo en la segunda mitad.', 'No fue nuestra noche más brillante ante {adv}, pero los grandes ganan sufriendo.', 'Gran resultado, aunque fallamos en el último pase. Ante rivales top eso cuesta caro.'], t: ['¡INCLUSO GANANDO! {jogador} pidió más concentración a {clube} tras el {placar} ante {adv}.', 'Sinceridad total: {jogador} celebró ante {adv}, pero avisó que hay errores que corregir.', '{jogador} mantuvo la exigencia tras vencer a {adv} ({placar}).'] },
        marrento: { r: 'Confiado / Chulo', d: '++Prensa · -Técnico · titular', f: ['Con respeto a {adv}, cuando entramos así nadie nos frena. El {placar} hasta les salió barato.', 'Muchos dudaban antes de {adv}, ¿verdad? Ahí está la respuesta en el césped.', 'Me encantan estos partidos calientes. Sabía que contra {adv} íbamos a decidirlo.', 'Que se acostumbre la grada: cuando {clube} impone este ritmo, {adv} solo mira.'], t: ['¡PURA CONFIANZA! {jogador} lanzó recado tras el {placar} ante {adv} y encendió redes.', '"¡Les salió barato!" La frase de {jogador} tras {adv} ya es viral.', '{jogador} calentó el ambiente tras ganar a {adv} ({placar}) y dividió opiniones.'] }
      }
    },
    goleada_show: {
      p: ['¡Exhibición en el {placar} ante {adv}! ¿Es un aviso directo a los rivales?', 'Brillaste frente a {adv} ({placar}). ¿Vives el mejor momento de tu carrera?', '{clube} arrolló a {adv} por {placar}. ¿Qué funcionó tan bien hoy?', '¡Noche inolvidable ante {adv} ({placar})! ¿Cómo frenar la euforia?', 'La grada cantó olé en el {placar} contra {adv}. ¿Esperabas tanto dominio?'],
      o: {
        humilde: { r: 'Humilde / Colectivo', d: '+Vestuario · +Técnico · seguro', f: ['Feliz por la noche, pero nadie gana solo. Este {placar} es de todo {clube}.', 'Máximo respeto a {adv}. Hoy salió todo, pero en el próximo se empieza de cero.', 'Gracias al técnico por la confianza. El trabajo semanal dio frutos ante {adv}.', 'Noche mágica con la afición, pero con humildad. Queda mucho camino.'], t: ['¡CRACK HUMILDE! Tras el {placar} a {adv}, {jogador} compartió los aplausos con {clube}.', 'Pies en la tierra tras el show: {jogador} respetó a {adv} y sumó puntos en el vestuario.', '{jogador} brilló en el {placar} ante {adv} con un discurso sereno.'] },
        sincerao: { r: 'Ambicioso', d: '+Prensa · aviso a rivales', f: ['Hoy mostramos el verdadero nivel de {clube}. Quien dude que vea este {placar}.', 'Cuando jugamos con esta hambre pocos aguantan. {adv} sintió nuestra camiseta.', 'Salimos picados por las críticas y respondimos metiendo {placar} a {adv}.', 'No es soberbia, es fe. Este {placar} prueba que {clube} pelea por todo.'], t: ['¡AVISO DADO! {jogador} mandó mensaje a los rivales tras el {placar} de {clube} a {adv}.', '{jogador} respondió a las críticas en el campo y al micro tras el {placar} a {adv}.', 'Ambición en {clube}: {jogador} exaltó la fuerza del equipo ante {adv}.'] },
        marrento: { r: 'Showman / Provocador', d: '++Prensa · -Técnico · viral', f: ['Los partidos grandes son mi jardín. Ante {adv} sabía que daría espectáculo.', 'La gente pagó por espectáculo y dimos {placar}. Que marquen más cerca la próxima.', 'Cuando estoy en racha ni necesito mirar la portería para que entre.', 'Hablaron mucho antes del partido y cayó {placar}. El resto son excusas.'], t: ['¡MEME VIRAL! "Los partidos grandes son mi jardín": {jogador} explotó redes tras el {placar}.', '¡SIN PIEDAD! {jogador} no perdonó a {adv} al micro tras el {placar}.', 'Frase polémica de {jogador} tras el {placar} encantó a la grada, pero disgustó al DT.'] }
      }
    },
    empate: {
      p: ['Empate {placar} ante {adv}. ¿Punto ganado o victoria escapada?', 'Partido trabado ({placar}) contra {adv}. ¿Qué faltó a {clube} para ganar?', 'El {placar} ante {adv} dividió a la grada. ¿Cómo resumes el duelo?', 'Choque parejo ({placar}) frente a {adv}. ¿Frena esto los planes de {clube}?', 'Faltó poco ante {adv} ({placar}). ¿Qué sensación queda en el vestuario?'],
      o: {
        humilde: { r: 'Valorar el punto', d: '+Vestuario · +Técnico · equilibrado', f: ['Queríamos ganar, pero {adv} compitió bien. Sumar en duelos duros vale oro.', 'Luchamos hasta el final ante {adv}. Faltó puntería, pero el espíritu es enorme.', 'Cuando no se puede ganar, hay que no perder. Corregiremos y a por el siguiente.', 'Empate justo. Cabeza fría, recuperar piernas y pensar en lo que viene para {clube}.'], t: ['{jogador} valoró el {placar} ante {adv} y pidió calma en {clube}.', 'Discurso equilibrado: {jogador} elogió la entrega tras el {placar} contra {adv}.', '{jogador} destacó la importancia de seguir sumando tras {adv}.'] },
        sincerao: { r: 'Frustrado / Exigente', d: '+Prensa · riesgo de roce', f: ['Sinceramente, este {placar} sabe a derrota. Desperdiciamos demasiado ante {adv}.', 'No podemos conformarnos con empatar así. Faltó contundencia para sentenciar.', 'El árbitro dejó a {adv} perder tiempo todo el partido. Me voy muy enfadado.', 'Hay que ser más fríos de cara a puerta. Empatar así con {adv} no vale para ser campeón.'], t: ['¡MOLESTIA! {jogador} dijo que el {placar} ante {adv} tiene sabor a derrota.', 'Sin filtro: {jogador} criticó las pérdidas de tiempo de {adv} en el {placar}.', '{jogador} no ocultó su frustración tras el empate ({placar}) contra {adv}.'] },
        marrento: { r: 'Provocador', d: '++Prensa · -Técnico · polémica', f: ['Mira cómo celebró {adv} el {placar}, como si fuera un título. Eso mide a {clube}.', 'Vinieron a encerrarse y tuvieron suerte. Cuando quieran jugar al fútbol, hablamos.', 'Hoy no quiso entrar, pero en el próximo duelo {adv} no se escapa.', 'Solo un equipo quiso jugar hoy. {adv} se llevó un punto regalado en el {placar}.'], t: ['¡TENSIÓN! {jogador} ironizó sobre {adv} tras el {placar}: "¡Lo celebraron como un título!"', 'Dardo duro: {jogador} dijo que solo {clube} jugó al fútbol en el {placar}.', 'Provocación de {jogador} tras {adv} desató respuestas de la afición rival.'] }
      }
    },
    derrota: {
      p: ['Derrota por {placar} ante {adv}. ¿Qué falló hoy y cómo reacciona el grupo?', 'Golpe duro frente a {adv} ({placar}). ¿Qué mensaje das a la afición?', '{clube} cayó {placar} ante {adv}. ¿Faltó físico, orden o pegada?', 'Tropiezo doloroso contra {adv} ({placar}). ¿Quién asume culpas en el vestuario?', 'Noche difícil para {clube} ({placar}) ante {adv}. ¿Qué lección queda?'],
      o: {
        humilde: { r: 'Autocrítico', d: '+Vestuario · +Técnico · asume culpa', f: ['Duele mucho perder así. Es culpa nuestra, mía incluida. Perdón a la afición de {clube}.', 'Sin excusas: {adv} acertó más y fallamos en lo decisivo. A bajar la cabeza y trabajar.', 'Triste por el {placar}. El grupo está unido y responderá en la próxima jornada.', 'Asumo mi parte. Faltó lucidez contra {adv}; toca entrenar fuerte y corregir.'], t: ['{jogador} dio la cara tras caer {placar} ante {adv} y pidió perdón a la afición.', 'Autocrítica: {jogador} prometió trabajo doble en {clube} tras perder con {adv}.', 'Sin excusas, {jogador} asumió responsabilidad tras el {placar} ante {adv}.'] },
        sincerao: { r: 'Furioso / Indignado', d: '+Prensa · riesgo de roce o multa', f: ['Hablando claro: el arbitraje condicionó el juego ante {adv} y entramos dormidos.', 'Salgo furioso con este {placar}. No se puede defender a {clube} perdiendo cada duelo.', 'Hoy se vio quién quiso pelear y quién se escondió ante {adv}. Inaceptable.', 'Frustra trabajar toda la semana para caer por pitos raros y errores tontos.'], t: ['¡ESTALLÓ! {jogador} cargó contra el arbitraje y exigió más al plantel tras el {placar}.', 'SIN FILTRO: Indignado tras caer con {adv}, {jogador} lanzó duras declaraciones.', 'Explosivo desahogo de {jogador} tras el {placar} sacudió el vestuario de {clube}.'] },
        marrento: { r: 'Desafiante', d: '++Prensa · -Técnico · reto', f: ['Perdimos hoy, así es el fútbol, pero nadie baja los brazos. Volveremos con todo.', 'Quien crea que este {placar} me frena no me conoce. La temporada es larga.', 'Derrota molesta, pero respondo en el campo. Miren el próximo partido.', 'Enhorabuena a {adv} hoy, pero anoten: en el próximo cruce no pararán a {clube}.'], t: ['¡CABEZA ALTA! Pese al {placar} ante {adv}, {jogador} prometió reacción inmediata.', '{jogador} ya piensa en la revancha contra {adv}: "¡A ver si nos frenan la próxima!"', 'Tono desafiante de {jogador} tras caer ({placar}) dividió a la afición.'] }
      }
    },
    goleada_sofrida: {
      p: ['Dura goleada {placar} ante {adv}. ¿Cómo explicar un marcador así?', 'Noche para olvidar ({placar}) contra {adv}. ¿Está roto el vestuario?', 'La grada perdió la paciencia con el {placar} ante {adv}. ¿Qué debe cambiar en {clube}?', 'Goleada dolorosa contra {adv} ({placar}). ¿Sientes vergüenza por el partido?', '{clube} fue superado {placar} por {adv}. ¿Qué dices al hincha abatido?'],
      o: {
        humilde: { r: 'Afectado / Pedir perdón', d: '+Vestuario · +Técnico · calma crisis', f: ['Solo puedo pedir perdón a la afición de {clube}. Fue una noche vergonzosa ante {adv}.', 'Hablar poco y trabajar mucho. Este {placar} nos duele a todos, reaccionaremos juntos.', 'La afición tiene derecho a pitar; toca honrar el escudo en el próximo partido.', 'Momento durísimo. Perdón a quienes vinieron — nos cerraremos y saldremos adelante.'], t: ['PIDIÓ PERDÓN: Afectado por el {placar} ante {adv}, {jogador} asumió el mal partido.', 'Contención en {clube}: {jogador} reconoció la vergüenza del {placar} y prometió reacción.', '{jogador} dio la cara tras la goleada de {adv} y pidió disculpas a {clube}.'] },
        sincerao: { r: 'Estallar / Crítica dura', d: '+Prensa · tensión alta y multa', f: ['¡Lo de hoy fue un papelón! Sin alma ante {adv}, nadie marcó y el árbitro ayudó en casa.', 'Si nadie dice la verdad nada cambia: así {clube} no gana a nadie. ¡{placar} es humillante!', 'Basta de excusas: quien no aguante la presión de {clube} que se lo piense.', 'Estoy furioso con este {placar}. Faltó orgullo y el cuerpo técnico también debe revisar cosas.'], t: ['¡BOMBA! {jogador} destrozó la actitud de {clube} tras el {placar}: "¡Un papelón!"', '¡CRISIS! Duras palabras de {jogador} tras la goleada cayeron como bomba en el vestuario.', '{jogador} perdió la paciencia tras {adv} ({placar}) e incendió los medios.'] },
        marrento: { r: 'Prometer revancha', d: '++Prensa · -Técnico · titular', f: ['No me escondo en la derrota. Hoy {adv} rió con {placar}, pero el fútbol da vueltas.', 'Critiquen y hagan memes. Sé quién soy y responderé en el césped ya mismo.', 'Recibimos un golpe duro en el {placar}, pero seguimos en pie. Verán nuestra reacción.', 'Todo salió mal hoy para {clube}. Pero buscaré la revancha contra {adv}.'], t: ['¡PROMETIÓ REVANCHA! Pese al {placar} ante {adv}, {jogador} desafió las críticas.', '"¡Anoten la fecha!" {jogador} no bajó la cabeza tras la goleada y se hizo viral.', 'Postura desafiante de {jogador} tras el {placar} dividió a hinchas y prensa.'] }
      }
    },
    expulsao: {
      p: ['Dejaste a {clube} con diez ante {adv} ({placar}). ¿Faltó calma o exageró el árbitro?', 'Tu roja frente a {adv} cambió el partido ({placar}). ¿Te arrepientes?', 'Expulsión dura contra {adv} ({placar}). ¿Qué dijiste en el vestuario?', 'La afición está molesta por tu roja ante {adv} ({placar}). ¿Cómo lo explicas?', 'Te fuiste antes ante {adv} ({placar}). ¿Error tuyo o del árbitro?'],
      o: {
        humilde: { r: 'Asumir el error', d: '+Vestuario · +Técnico · seguro', f: ['Fallé y lo asumo. Dejé solo a {clube} ante {adv}, pedí perdón y tendré más cabeza fría.', 'Me pasé en la entrada, no hay excusa. Perdón al equipo y a la afición.', 'Perdí la calma en caliente. Dura lección: no puedo perjudicar así al grupo.', 'Asumo el 100% de la roja. Mis compañeros corrieron el doble por mí ante {adv}.'], t: ['¡DIO LA CARA! {jogador} asumió el error en su expulsión ante {adv} ({placar}).', 'Madurez tras la roja: {jogador} no culpó al árbitro y pidió perdón a {clube}.', 'El vestuario respaldó a {jogador} por asumir la expulsión frente a {adv}.'] },
        sincerao: { r: 'Atacar al árbitro', d: '+Prensa · alto riesgo de multa', f: ['¡Esa roja fue un chiste! {adv} pegó todo el partido y en mi primera falta me echó.', '¡Criterio vergonzoso! Todo el estadio vio que no era expulsión ante {adv}.', 'Si eso es roja, que acaben con el fútbol de contacto. El árbitro quiso protagonismo.', 'Acepto críticas cuando fallo, pero hoy nos robaron contra {adv}.'], t: ['¡ESTALLÓ CONTRA EL ÁRBITRO! {jogador} criticó la roja ante {adv} y arriesga sanción.', '"¡Esa roja fue un chiste!" El descargo de {jogador} ardió en redes.', 'Polémica: {jogador} acusó al árbitro de doble rasero contra {adv}.'] },
        marrento: { r: 'Sangre caliente', d: '++Prensa · -Técnico · viral', f: ['¡El fútbol no es ballet! Me provocaron todo el partido ante {adv} y no me achico.', 'Juego al límite. Quien espere que me calle mientras {adv} nos pisa se equivoca.', 'Me voy con la cabeza alta. En duelos así nunca quito la pierna.', 'Me buscaron para sacarme la roja, felicidades. No cambiaré mi forma de jugar.'], t: ['"¡EL FÚTBOL NO ES BALLET!" {jogador} no se arrepintió de la roja y se volvió meme.', '¡SANGRE CALIENTE! {jogador} defendió su estilo duro tras la roja y dividió a la grada.', 'Frase provocadora de {jogador} irritó al técnico, pero arrasó en redes.'] }
      }
    }
  });
})();
