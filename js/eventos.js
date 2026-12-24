// ===== DECISÕES =====
// Todas as situações são inventadas.
// cat: categoria exibida no card | quem: quem fala com você | se: condição pra aparecer | peso: chance de sair no sorteio
// ef (efeitos): vest, tec, mid = fama no vestiário, com o treinador e na mídia | sal = dinheiro, em salários
//   rende = desempenho no ano | jogar = chance de ser escalado | clube = força do time | fora = parte do ano sem jogar
//   sujo = rastro que pode virar investigação | ovr, pot, forma, lesao, juiz, querSair
// sorte: resultado incerto, p = probabilidade

const jaJogou = () => E.hist.length > 0;
const EVENTOS = [
  // ================= DINHEIRO SUJO & ESQUEMAS =================
  { id: 'entregar', cat: 'Esquema', peso: 1.3, se: jaJogou, quem: 'Desconhecido no estacionamento', t: 'Dinheiro para jogar mal', d: 'Um homem encosta do seu carro com um envelope. Ele quer que você suma em dois jogos. Ninguém ia perceber.', op: [
    { t: 'Pegar o dinheiro e jogar mal', ef: { sal: 9, rende: -0.28, tec: -10, clube: -1.2, sujo: 2.2 }, r: 'Você errou gols, passes e o caminho de casa. O dinheiro caiu, mas o técnico ficou de olho em você.' },
    { t: 'Pegar o dinheiro e jogar normal', sorte: [{ p: 0.45, ef: { sal: 9, sujo: 1.4 }, r: 'Eles engoliram o prejuízo. Mas agora têm seu nome anotado.' }, { p: 0.55, ef: { sal: 2, fora: 0.2, forma: -0.3, sujo: 1.4 }, r: 'Vieram cobrar. Você devolveu quase tudo e ficou semanas sem cabeça pra jogar.' }] },
    { t: 'Recusar e ir embora', ef: { forma: 0.1, tec: 3 }, r: 'Você arrancou com o carro e não contou pra ninguém. Dormiu bem.' },
    { t: 'Recusar e denunciar', ef: { mid: 14, tec: 6, vest: -5 }, r: 'Virou manchete e exemplo. Uma parte do elenco achou que você falou demais.' }] },

  { id: 'juiz', cat: 'Esquema', peso: 1.2, se: jaJogou, quem: 'Dirigente do clube', t: 'O árbitro está comprado', d: 'Um dirigente conta que vai pagar o árbitro nos jogos decisivos. Quer que os líderes do elenco saibam e fiquem quietos.', op: [
    { t: 'Topar e ficar quieto', ef: { clube: 3.2, vest: 8, sujo: 1.8, juiz: true, sal: 3 }, r: 'Os pênaltis começaram a aparecer. O bicho também. Se isso vazar, os títulos do ano vão junto.' },
    { t: 'Fingir que não ouviu', ef: { clube: 1.4, sujo: 0.5, juiz: true, forma: -0.1 }, r: 'Você saiu da sala. O esquema seguiu sem você, mas seu nome estava na reunião.' },
    { t: 'Bater de frente com ele', sorte: [{ p: 0.5, ef: { vest: 10, tec: 8 }, r: 'O grupo ficou do seu lado e o plano morreu ali.' }, { p: 0.5, ef: { jogar: -0.9, tec: -12, vest: 5 }, r: 'Ele não esqueceu. De repente você virou opção no banco.' }] },
    { t: 'Denunciar à federação', ef: { mid: 16, vest: -14, tec: -6, clube: -1 }, r: 'O caso explodiu. A torcida se dividiu e o vestiário gelou.' }] },

  { id: 'cartao', cat: 'Esquema', peso: 1.2, se: () => jaJogou() && !ehGoleiro(), quem: 'Mensagem de um número novo', t: 'Um cartão amarelo por encomenda', d: 'Um apostador oferece dinheiro pra você levar amarelo no primeiro tempo. "É só um cartãozinho."', op: [
    { t: 'Aceitar', ef: { sal: 4, tec: -4, sujo: 1.6 }, r: 'Falta boba aos 12 minutos, amarelo, Pix. Casa de aposta guarda registro de tudo.' },
    { t: 'Bloquear o número', ef: { forma: 0.05 }, r: 'Bloqueado. Apareceu outro número no dia seguinte e você bloqueou também.' },
    { t: 'Printar e entregar ao clube', ef: { tec: 9, mid: 6 }, r: 'O jurídico assumiu o caso. O treinador elogiou sua atitude na frente do grupo.' }] },

  { id: 'mala', cat: 'Esquema', peso: 1.1, se: jaJogou, quem: 'Capitão do time', t: 'Mala branca', d: 'Um terceiro clube oferece um bônus pro elenco vencer a última rodada. É pra ganhar, não pra perder, mas é proibido.', op: [
    { t: 'Aceitar com o grupo', ef: { sal: 3, vest: 9, rende: 0.05, sujo: 0.8 }, r: 'O time correu dobrado e dividiu o dinheiro no churrasco.' },
    { t: 'Ficar de fora sozinho', ef: { vest: -9, tec: 4 }, r: 'Você abriu mão da sua parte. Teve gente que levou como indireta.' },
    { t: 'Convencer o grupo a recusar', sorte: [{ p: 0.5, ef: { vest: 12, tec: 8, mid: 5 }, r: 'O elenco te ouviu. Ali nasceu um líder.' }, { p: 0.5, ef: { vest: -14 }, r: 'Te chamaram de santo a semana toda. O grupo pegou o dinheiro mesmo assim.' }] }] },

  { id: 'doping', cat: 'Esquema', peso: 1, se: () => E.j.idade >= 20, quem: 'Médico particular', t: 'Uma ampola sem rótulo', d: 'Ele garante que acelera a recuperação e que não aparece em exame nenhum.', op: [
    { t: 'Tomar', sorte: [{ p: 0.6, ef: { rende: 0.2, ovr: 0.8, sujo: 1.2 }, r: 'Você voou em campo. E passou a suar frio em cada exame.' }, { p: 0.4, ef: { fora: 0.55, mid: -25, tec: -15 }, r: 'Caiu no antidoping. Meses de suspensão e o nome em todos os jornais.' }] },
    { t: 'Recusar', ef: { forma: 0.05 }, r: 'Você ficou com o gelo e a fisioterapia.' },
    { t: 'Avisar o médico do clube', ef: { tec: 8, vest: -3 }, r: 'O sujeito nunca mais apareceu no CT.' }] },

  { id: 'gato', cat: 'Esquema', se: () => jaJogou() && E.contrato.sal > 60000, quem: 'Seu empresário', t: 'Contrato por fora', d: 'Metade do salário iria pra uma empresa no exterior. Menos imposto, mais dinheiro, papelada esquisita.', op: [
    { t: 'Assinar', ef: { sal: 5, sujo: 1.2 }, r: 'O dinheiro rendeu. O contador pediu pra não falar disso por telefone.' },
    { t: 'Manter tudo certo', ef: { forma: 0.05 }, r: 'Você pagou o imposto e dormiu.' },
    { t: 'Trocar de empresário', ef: { sal: -2, mid: 5, tec: 3 }, r: 'Custou a multa, mas a notícia pegou bem.' }] },

  // Esquema de pirâmide oferecido por um colega de elenco (nome e confiança sorteados em sortearDecisoes)
  { id: 'piramide', cat: 'Esquema', peso: 0.9, se: () => jaJogou() && E.j.idade >= 19,
    get quem() { const c = E.piramide; return c ? `${c.nome} · ${c.papel}` : 'Companheiro de elenco'; },
    t: 'Investimento que rende 5% por semana',
    get d() {
      const c = E.piramide;
      if (!c) return 'Um companheiro apresenta uma plataforma de investimento que promete 5% por semana. Metade do elenco já entrou.';
      return `${c.nome}, ${c.papel.toLowerCase()} do elenco, chama você no canto do vestiário. Ele mostra uma plataforma que promete 5% de retorno por semana e diz que já colocou o dinheiro da família lá. Quem trouxer mais gente ganha comissão. Status no elenco: ${c.status} (confiança ${c.confianca}%). ${c.confiavel ? 'Ninguém no grupo imagina que ele faria algo errado.' : 'Uma parte do grupo já desconfia das conversas dele.'}`;
    },
    op: [
      { t: 'Investir parte do salário', sorte: [
        { p: 0.35, ef: { sal: 5, vest: 3 }, r: 'Os rendimentos caíram certinho por meses. Você sacou a tempo, antes de alguém fazer perguntas.' },
        { p: 0.65, ef: { sal: -6, vest: -16, tec: -8, mid: -10, clube: -1.2, forma: -0.15, saidaForcada: true }, r: 'A plataforma sumiu do ar numa segunda-feira. Quem entrou por indicação de {colega} perdeu tudo, o elenco rachou entre quem trouxe e quem foi trazido, e a diretoria decidiu negociar você na próxima janela.' }] },
      { t: 'Investir pesado e chamar outros colegas', sorte: [
        { p: 0.3, ef: { sal: 14, vest: 6 }, r: 'As comissões choveram. Você virou o cara do dinheiro no vestiário, por enquanto.' },
        { p: 0.7, ef: { sal: -12, vest: -30, tec: -14, mid: -20, clube: -2, rende: -0.08, forma: -0.25, saidaForcada: true, sujo: 0.6 }, r: 'A pirâmide desabou. Os colegas que você levou perderam as economias, a polícia chamou você e {colega} para depor e o vestiário se dividiu. Sem clima pra continuar, a diretoria colocou você à venda.' }] },
      { t: 'Recusar sem fazer alarde', ef: { vest: -2, forma: 0.03 }, r: '{colega} ficou meio sem graça, mas seguiu oferecendo para outros. Seu dinheiro ficou onde estava.' },
      { t: 'Alertar o grupo e a diretoria', get sorte() {
        const conf = E.piramide?.confiavel !== false;
        return [
          { p: conf ? 0.4 : 0.7, ef: { vest: 10, tec: 8, mid: 6 }, r: 'Você mostrou que a conta não fechava. O grupo tirou o dinheiro a tempo e passou a ouvir mais você.' },
          { p: conf ? 0.6 : 0.3, ef: { vest: -12, tec: 4 }, r: '{colega} é muito querido e o grupo ficou do lado dele. Você virou o desconfiado do vestiário, até a plataforma começar a atrasar os pagamentos.' }];
      } }] },

  { id: 'lateral-combinado', cat: 'Esquema', peso: 1, se: () => jaJogou() && !ehGoleiro(), quem: 'Amigo de infância', t: 'A primeira bola pra fora', d: 'Ele diz que precisa pagar uma dívida e só pede pra você chutar a primeira bola do 2º tempo pela lateral.', op: [
    { t: 'Fazer o favor por ele', ef: { sal: 2, sujo: 1.5, forma: -0.05 }, r: 'Você chutou torto aos 10 segundos. Três contas novas acertaram a aposta com odd 40.' },
    { t: 'Emprestar do seu bolso e recusar', ef: { sal: -1, forma: 0.1 }, r: 'Você ajudou sem sujar sua carreira. Ele prometeu nunca mais misturar futebol nisso.' },
    { t: 'Cortar contato na hora', ef: { forma: 0.04 }, r: 'Doeu perder a amizade, mas você não colocou tudo a perder.' }] },

  { id: 'bicho-quebrar', cat: 'Esquema', peso: 0.9, se: () => jaJogou() && !ehGoleiro(), quem: 'Conselheiro exaltado', t: 'Tirar o craque rival de jogo', d: 'Antes da semifinal, um dirigente sussurra que tem bicho dobrado se o camisa 10 adversário sair de maca cedo.', op: [
    { t: 'Chegar duro logo no começo', sorte: [{ p: 0.45, ef: { sal: 3, clube: 1.2, vest: 6, mid: -10, sujo: 0.9 }, r: 'Ele sentiu o tornozelo e saiu aos 18. A imprensa te chamou de desleal.' }, { p: 0.55, ef: { fora: 0.12, mid: -14, tec: -10 }, r: 'VAR chamou, vermelho direto e gancho no tribunal.' }] },
    { t: 'Marcar limpo e na bola', ef: { tec: 6, mid: 5, forma: 0.06 }, r: 'Você anulou o cara na bola e saiu aplaudido.' },
    { t: 'Expor o pedido pro treinador', ef: { tec: 10, vest: 4 }, r: 'O técnico proibiu o conselheiro de entrar no vestiário.' }] },

  { id: 'vazar-escalacao', cat: 'Esquema', peso: 0.9, se: jaJogou, quem: 'Contato misterioso', t: 'A escalação secreta', d: 'O técnico treinou com portões fechados a semana toda. Um olheiro rival oferece dinheiro pela escalação.', op: [
    { t: 'Passar a escalação', sorte: [{ p: 0.5, ef: { sal: 4, clube: -1, sujo: 1.5 }, r: 'O rival anulou cada jogada do seu time. O técnico ficou maluco procurando o traidor.' }, { p: 0.5, ef: { vest: -28, tec: -26, mid: -18, jogar: -0.7 }, r: 'O técnico armou uma isca com escalação falsa. Só você recebeu aquela versão.' }] },
    { t: 'Ignorar a mensagem', ef: { vest: 3 }, r: 'Você apagou a conversa e focou no jogo.' },
    { t: 'Avisar a comissão técnica', ef: { tec: 11, vest: 5 }, r: 'Eles mudaram o esquema na hora do jogo e surpreenderam o adversário.' }] },

  // ================= CORRUPÇÃO (eventos raros, todos fictícios) =================
  // banimento imediato quando o caso é grave e comprovado na hora (usa o mesmo fluxo de fim de carreira tipo 'banido')
  { id: 'rede-apostas', cat: 'Corrupção', peso: 0.6, se: () => E.hist.length >= 2 && E.j.idade >= 20, quem: 'Aliciador de apostas', t: 'Recrutar o elenco para as apostas', d: 'Um aliciador quer montar uma rede no seu time: cartões, escanteios e pênaltis combinados. Você ganharia comissão por cada colega que trouxer.', op: [
    { t: 'Entrar e recrutar colegas', sorte: [
      { p: 0.3, ef: { sal: 12, vest: 4, sujo: 2.6 }, r: 'O esquema rodou a temporada inteira. A comissão entrou, mas as casas de aposta guardam cada lance suspeito.' },
      { p: 0.5, ef: { sal: -6, fora: 0.6, mid: -30, tec: -20, vest: -18, sujo: 2, pego: 1, saidaForcada: 'apostas' }, r: 'A polícia deflagrou uma operação e seu nome apareceu nas conversas. Multa, gancho longo e a diretoria colocou você à venda.' },
      { p: 0.2, ef: { mid: -40, tec: -25, fimCarreira: { tipo: 'banido', titulo: 'Banido do futebol', nomeReal: 'Banimento por manipulação de resultados', motivo: 'Liderou uma rede de manipulação de apostas dentro do elenco.', desfecho: 'Banimento permanente do futebol profissional.' } }, r: 'Os áudios em que você aliciava colegas vazaram. O tribunal tratou você como líder do esquema e aplicou banimento definitivo.' }] },
    { t: 'Topar só pra você, sem envolver ninguém', sorte: [
      { p: 0.45, ef: { sal: 4, sujo: 1.7 }, r: 'Dois cartões combinados, dois Pix. Ninguém percebeu por enquanto.' },
      { p: 0.55, ef: { sal: -3, fora: 0.35, mid: -18, tec: -12, sujo: 1, pego: 1 }, r: 'O padrão de apostas disparou o alerta da integridade. Suspensão de meses e multa pesada.' }] },
    { t: 'Recusar e cortar contato', ef: { forma: 0.04, vest: -2 }, r: 'Você bloqueou o número. Semanas depois, ouviu que ele tentou outro colega.' },
    { t: 'Denunciar à unidade de integridade', sorte: [
      { p: 0.6, ef: { mid: 16, tec: 8, vest: 4 }, r: 'Sua denúncia derrubou a rede antes de começar. Virou exemplo nas palestras da federação.' },
      { p: 0.4, ef: { mid: 8, vest: -14, forma: -0.15, jogar: -0.3 }, r: 'A operação pegou dois colegas e o vestiário te tratou como dedo-duro. Você passou a ser escanteado.' }] }] },

  { id: 'propina-escalacao', cat: 'Corrupção', peso: 0.6, se: () => jaJogou() && E.j.idade >= 19 && E.contrato.sal > 5000, quem: 'Diretor de futebol', t: 'Pedágio para jogar', d: 'O diretor de futebol fecha a porta da sala e diz que, se 20% do seu salário cair na conta de um "consultor", você vira titular e ganha renovação garantida.', op: [
    { t: 'Pagar o pedágio', sorte: [
      { p: 0.55, ef: { sal: -2.4, jogar: 0.6, tec: 4, sujo: 1.2 }, r: 'Você passou a ser escalado toda rodada. O comprovante das transferências ficou guardado no banco.' },
      { p: 0.45, ef: { sal: -2.4, jogar: 0.3, mid: -18, vest: -12, fora: 0.15, sujo: 0.8, pego: 1 }, r: 'Uma auditoria achou o "consultor". Você virou corruptor confesso na imprensa e pegou gancho da federação.' }] },
    { t: 'Recusar educadamente', sorte: [
      { p: 0.5, ef: { forma: 0.05 }, r: 'Ele sorriu, disse que era brincadeira, e a vida seguiu.' },
      { p: 0.5, ef: { jogar: -0.4, tec: -6 }, r: 'Coincidência ou não, você foi parar no banco nas semanas seguintes.' }] },
    { t: 'Gravar a conversa e denunciar ao conselho', sorte: [
      { p: 0.55, ef: { mid: 18, vest: 8, tec: 6 }, r: 'O áudio derrubou o diretor. A torcida fez faixa com seu nome.' },
      { p: 0.45, ef: { mid: 10, tec: -12, jogar: -0.5, saidaForcada: 'retaliacao' }, r: 'O conselho abafou o caso e a diretoria fechou as portas para você. Na próxima janela, você está fora.' }] }] },

  { id: 'lavagem-imagem', cat: 'Corrupção', peso: 0.55, se: () => jaJogou() && E.j.idade >= 21 && E.contrato.sal > 20000, quem: 'Presidente do clube', t: 'Contrato de imagem de fachada', d: 'A diretoria quer passar dinheiro de origem duvidosa por um contrato de direitos de imagem no seu nome. Você fica com uma fatia, eles com o resto.', op: [
    { t: 'Assinar e ficar com a fatia', sorte: [
      { p: 0.4, ef: { sal: 8, sujo: 2.2 }, r: 'O dinheiro entrou limpinho no papel. Seu contador pediu pra você não comentar com ninguém.' },
      { p: 0.45, ef: { sal: -8, mid: -24, tec: -10, fora: 0.25, sujo: 1.5, pego: 1 }, r: 'A Receita e o Ministério Público bateram no clube. Você teve bens bloqueados, multa e ficou afastado enquanto respondia ao processo.' },
      { p: 0.15, ef: { mid: -40, tec: -25, fimCarreira: { tipo: 'banido', titulo: 'Banido do futebol', nomeReal: 'Banimento por lavagem de dinheiro', motivo: 'Emprestou o nome para lavagem de dinheiro via contrato de imagem falso.', desfecho: 'Condenação e banimento permanente do futebol profissional.' } }, r: 'A investigação provou que você sabia de tudo. A condenação veio junto com o banimento definitivo do futebol.' }] },
    { t: 'Recusar e manter distância', ef: { tec: -3, forma: 0.03 }, r: 'O presidente ficou frio com você, mas seu nome ficou fora dos papéis.' },
    { t: 'Entregar os documentos à polícia', sorte: [
      { p: 0.5, ef: { mid: 20, vest: 6 }, r: 'A operação levou a diretoria inteira. Você foi chamado de herói na capa dos jornais.' },
      { p: 0.5, ef: { mid: 8, vest: -10, tec: -10, forma: -0.2, saidaForcada: 'retaliacao' }, r: 'Os aliados do presidente ainda mandam no clube. Você foi isolado do grupo e colocado à venda.' }] }] },

  { id: 'gato-idade', cat: 'Corrupção', peso: 0.5, se: () => E.j.idade <= 20, quem: 'Empresário da base', t: 'Dois anos a menos na certidão', d: 'Um empresário oferece uma certidão nova com dois anos a menos. "Mais jovem vale mais. Todo mundo faz."', op: [
    { t: 'Aceitar o documento falso', sorte: [
      { p: 0.4, ef: { pot: 1.5, mid: 6, sujo: 2 }, r: 'Os clubes passaram a te ver como joia rara. O documento ficou na gaveta, esperando alguém comparar.' },
      { p: 0.6, ef: { pot: -1, mid: -25, tec: -15, fora: 0.5, sujo: 1, pego: 1 }, r: 'A federação cruzou dados do cartório e da escola. Fraude comprovada: suspensão longa e o apelido de "gato" pra sempre.' }] },
    { t: 'Recusar', ef: { forma: 0.04 }, r: 'Sua idade é a sua idade. Você seguiu treinando.' },
    { t: 'Contar tudo para a família e o clube', sorte: [
      { p: 0.6, ef: { tec: 8, mid: 6 }, r: 'O clube afastou o empresário e elogiou sua maturidade.' },
      { p: 0.4, ef: { tec: 4, vest: -6, forma: -0.08 }, r: 'Descobriram que outros garotos da base tinham aceitado. Sobrou cara feia pra você.' }] }] },

  { id: 'depor-arbitragem', cat: 'Corrupção', peso: 0.55, se: () => E.hist.length >= 2, quem: 'Tribunal desportivo', t: 'Intimado a depor sobre arbitragem', d: 'A federação investiga um árbitro que teria favorecido seu clube. Você foi intimado. O dirigente pede que você diga que nunca viu nada.', op: [
    { t: 'Mentir para proteger o clube', sorte: [
      { p: 0.5, ef: { vest: 6, tec: 4, sujo: 1.5 }, r: 'O caso foi arquivado por falta de provas. O dirigente ficou te devendo uma.' },
      { p: 0.5, ef: { mid: -20, tec: -6, fora: 0.25, sujo: 1, pego: 1 }, r: 'Mensagens do dirigente desmentiram seu depoimento. Falso testemunho: suspensão e multa.' }] },
    { t: 'Dizer que não sabe de nada', ef: { mid: -3, forma: -0.03 }, r: 'Resposta curta e advogado do lado. Saiu do tribunal sem compromisso com ninguém.' },
    { t: 'Contar tudo o que viu', sorte: [
      { p: 0.5, ef: { mid: 18, tec: 6 }, r: 'Seu depoimento foi decisivo. A imprensa te chamou de jogador íntegro.' },
      { p: 0.5, ef: { mid: 10, vest: -16, jogar: -0.4, saidaForcada: 'retaliacao' }, r: 'O clube perdeu pontos e a culpa caiu em você. A diretoria decidiu que você não fica.' }] }] },

  { id: 'marmelada', cat: 'Corrupção', peso: 0.55, se: () => jaJogou() && E.j.idade >= 22, quem: 'Capitão adversário', t: 'Empate combinado na última rodada', d: 'Um empate salva os dois times. O capitão rival propõe tocar a bola sem atacar e dividir uma premiação "por fora".', op: [
    { t: 'Topar e convencer o grupo', sorte: [
      { p: 0.45, ef: { sal: 4, vest: 8, clube: 0.6, sujo: 1.8 }, r: 'Noventa minutos de passe pro lado. Vaias, mas os dois se salvaram.' },
      { p: 0.55, ef: { sal: -2, mid: -22, tec: -10, fora: 0.3, clube: -1, sujo: 1.2, pego: 1 }, r: 'Os dados do jogo e uma conversa vazada abriram processo. Os capitães foram suspensos e o clube perdeu pontos.' }] },
    { t: 'Jogar pra ganhar mesmo assim', sorte: [
      { p: 0.6, ef: { mid: 10, tec: 6, rende: 0.04 }, r: 'Você fez o gol da vitória e todo mundo entendeu o recado.' },
      { p: 0.4, ef: { vest: -10, mid: 4 }, r: 'Perderam o jogo e parte do grupo te culpou por não aceitar.' }] },
    { t: 'Denunciar a proposta à federação', ef: { mid: 14, vest: -8, tec: 4 }, r: 'O jogo teve fiscalização extra. O grupo não gostou, a torcida sim.' }] },

  { id: 'passaporte-falso', cat: 'Corrupção', peso: 0.55, se: () => jaJogou() && meuClube().pais !== E.j.nac, quem: 'Despachante do clube', t: 'Passaporte comunitário de fachada', d: 'O clube precisa liberar vaga de estrangeiro. Um despachante garante um passaporte de outro país com um bisavô inventado.', op: [
    { t: 'Aceitar o passaporte', sorte: [
      { p: 0.4, ef: { jogar: 0.4, tec: 6, sujo: 2 }, r: 'Vaga liberada e você entre os titulares. O cartório lá fora nunca ouviu falar do seu bisavô.' },
      { p: 0.45, ef: { mid: -22, tec: -8, fora: 0.45, sujo: 1, pego: 1, saidaForcada: 'documento' }, r: 'A polícia de fronteira apreendeu o documento. Suspensão, multa e a diretoria quer distância do caso.' },
      { p: 0.15, ef: { mid: -40, tec: -20, fimCarreira: { tipo: 'banido', titulo: 'Banido do futebol', nomeReal: 'Banimento por falsificação de documento', motivo: 'Usou passaporte falsificado para burlar a regra de estrangeiros.', desfecho: 'Banimento permanente do futebol profissional.' } }, r: 'A rede de passaportes falsos caiu e você era um dos casos mais graves. A federação aplicou banimento definitivo.' }] },
    { t: 'Recusar e esperar a vaga normal', ef: { jogar: -0.15, forma: 0.03 }, r: 'Você ficou umas rodadas fora da lista, mas sem nenhum papel estranho no seu nome.' },
    { t: 'Denunciar o despachante', sorte: [
      { p: 0.55, ef: { mid: 14, tec: 4 }, r: 'O esquema caiu e seu nome saiu limpo de toda a história.' },
      { p: 0.45, ef: { mid: 6, tec: -10, jogar: -0.3 }, r: 'O clube foi multado e o técnico te deixou de lado.' }] }] },

  // ================= BASE & JOVEM PROMESSA =================
  { id: 'primeiro-carro', cat: 'Base & Início', peso: 1.4, se: () => E.j.idade <= 21, quem: 'Concessionária de luxo', t: 'O primeiro carrão', d: 'Seu salário subiu e todos os amigos mandam foto de um esportivo importado. Dá pra comprar, mas come boa parte da reserva.', op: [
    { t: 'Comprar o esportivo', ef: { sal: -4, mid: 8, vest: 4, tec: -5 }, r: 'Você chegou no CT roncando o motor. O treinador torceu o nariz; a garotada adorou.' },
    { t: 'Comprar uma casa pra família', ef: { sal: -3, forma: 0.2, mid: 6, tec: 5 }, r: 'Sua mãe chorou com a chave na mão. Você jogou o resto do ano leve.' },
    { t: 'Guardar e andar de carro popular', ef: { sal: 1, tec: 6, forma: 0.08 }, r: 'Te zoaram no estacionamento, mas sua conta bancária agradeceu.' }] },

  { id: 'olheiro-europa', cat: 'Base & Início', peso: 1.4, se: () => E.j.idade <= 21 && jaJogou(), quem: 'Seu empresário', t: 'Olheiro europeu na arquibancada', d: 'Tem representante de clube grande europeu assistindo ao jogo de domingo só pra te ver.', op: [
    { t: 'Jogar pro time sem inventar', ef: { tec: 9, rende: 0.08, mid: 5 }, r: 'Você jogou simples e eficiente. O relatório do olheiro destacou sua maturidade.' },
    { t: 'Partir pra cima e tentar jogada de efeito', sorte: [{ p: 0.5, ef: { mid: 14, rende: 0.12, ovr: 0.5 }, r: 'Chapéu, caneta e gol. O vídeo rodou a Europa na mesma noite.' }, { p: 0.5, ef: { tec: -9, vest: -6, rende: -0.1 }, r: 'Você prendeu demais a bola, errou tudo e saiu vaiado no segundo tempo.' }] },
    { t: 'Pedir pro empresário não contar mais antes dos jogos', ef: { forma: 0.12, tec: 4 }, r: 'Cabeça limpa, atuação sólida.' }] },

  { id: 'empresario-tubarao', cat: 'Base & Início', peso: 1.3, se: () => E.j.idade <= 22 && jaJogou(), quem: 'Megaempresário famoso', t: 'Trocar quem te revelou', d: 'Um dos maiores agentes do país te promete vitrine, seleção e Europa — se você romper com o empresário simples que te tirou do terrão.', op: [
    { t: 'Fechar com o tubarão', ef: { mid: 12, sal: 2, querSair: true, vest: -4 }, r: 'Seu nome começou a aparecer em toda coluna de mercado. Seu antigo agente nem te respondeu.' },
    { t: 'Continuar fiel a quem te ajudou', ef: { vest: 8, forma: 0.12, mid: 3 }, r: 'Você não esqueceu quem pagou sua primeira chuteira. O vestiário respeitou.' },
    { t: 'Propor uma parceria entre os dois', sorte: [{ p: 0.55, ef: { mid: 8, sal: 2, forma: 0.06 }, r: 'Eles toparam dividir comissão. Você ganhou força sem trair ninguém.' }, { p: 0.45, ef: { mid: -3 }, r: 'O tubarão riu da ideia e foi atrás de outro garoto.' }] }] },

  { id: 'novo-fenomeno', cat: 'Base & Início', peso: 1.3, se: () => E.j.idade <= 20, quem: 'Capa do jornal esportivo', t: 'Apelidado de "Novo Fenômeno"', d: 'Depois de duas boas atuações, a capa do jornal te compara a uma lenda histórica. O celular não para.', op: [
    { t: 'Entrar na onda e bancar a marra', sorte: [{ p: 0.45, ef: { mid: 15, forma: 0.15 }, r: 'A torcida comprou a personalidade e você correspondeu em campo.' }, { p: 0.55, ef: { mid: -6, vest: -10, tec: -8, forma: -0.15 }, r: 'No primeiro jogo ruim, a capa virou piada no Brasil inteiro.' }] },
    { t: 'Dar entrevista pés no chão', ef: { tec: 8, vest: 7, mid: 5 }, r: '"Não ganhei nada ainda." O técnico aplaudiu na preleção.' },
    { t: 'Desativar as redes por um mês', ef: { forma: 0.15, ovr: 0.4 }, r: 'Menos barulho, mais treino. Seu futebol cresceu em silêncio.' }] },

  { id: 'festa-sub20', cat: 'Base & Início', peso: 1.1, se: () => E.j.idade <= 21, quem: 'Parceiro da base', t: 'Aniversário na madrugada', d: 'Seu melhor amigo da base faz festa numa casa de shows na quinta-feira. Sexta tem treino tático às 9h.', op: [
    { t: 'Ir e curtir sem olhar o relógio', sorte: [{ p: 0.5, ef: { vest: 9, forma: 0.05 }, r: 'Noite boa, ninguém filmou e você correu no treino na base do café.' }, { p: 0.5, ef: { tec: -12, mid: -8, lesao: 0.04 }, r: 'Vazou vídeo seu às 4h da manhã. Multa no salário e banco.' }] },
    { t: 'Passar cedo, dar o presente e ir dormir', ef: { vest: 5, tec: 4 }, r: 'Ficou bem com o amigo e chegou voando no treino.' },
    { t: 'Ficar em casa no gelo', ef: { tec: 6, ovr: 0.3, vest: -3 }, r: 'O amigo ficou chateado, mas seu corpo agradeceu.' }] },

  { id: 'parentes-dinheiro', cat: 'Base & Início', peso: 1.1, se: () => E.j.idade <= 23 && jaJogou(), quem: 'Tio que você não via há anos', t: 'A fila da família', d: 'De repente parentes distantes aparecem pedindo dinheiro pra abrir lava-jato, pagar carro e quitar dívidas.', op: [
    { t: 'Ajudar todo mundo', ef: { sal: -4, forma: -0.08 }, r: 'No mês seguinte a fila dobrou de tamanho.' },
    { t: 'Ajudar só os pais e colocar limite', ef: { sal: -1, forma: 0.1 }, r: 'Rolou fofoca no grupo da família, mas você protegeu seu futuro.' },
    { t: 'Contratar um gestor financeiro pra dizer "não"', ef: { sal: 1, forma: 0.12 }, r: '"Fala com meu contador." Melhor frase que você aprendeu.' }] },

  // ================= CLÁSSICOS & DENTRO DE CAMPO =================
  { id: 'zagueiro-provoca', cat: 'Clássico', peso: 1.3, se: () => jaJogou() && !ehGoleiro(), quem: 'Zagueiro do maior rival', t: 'Provocação antes do clássico', d: 'Na coletiva de sexta, o zagueiro rival diz que "você só joga bem contra time pequeno e vai ficar no bolso dele".', op: [
    { t: 'Responder em campo, calado', ef: { tec: 7, rende: 0.08, forma: 0.1 }, r: 'Você deixou ele falando sozinho e deu a resposta com a bola no pé.' },
    { t: 'Devolver a provocação nas redes', sorte: [{ p: 0.55, ef: { mid: 14, rende: 0.1, vest: 6 }, r: 'Você cumpriu o que prometeu e o clássico virou seu palco.' }, { p: 0.45, ef: { mid: -10, vest: -5, forma: -0.18 }, r: 'Você não viu a cor da bola e virou figurinha de WhatsApp.' }] },
    { t: 'Rir e elogiar o zagueiro na entrevista', ef: { mid: 7, tec: 5 }, r: 'A ironia fina desmontou o clima de guerra e te fez parecer gigante.' }] },

  { id: 'comemoracao-rival', cat: 'Clássico', peso: 1.2, se: () => jaJogou() && !ehGoleiro(), quem: 'Estádio lotado do rival', t: 'Gol na casa deles', d: 'Você cala 50 mil pessoas com um golaço no clássico fora de casa. A torcida rival te xinga atrás da placa.', op: [
    { t: 'Fazer sinal de silêncio pra arquibancada', sorte: [{ p: 0.6, ef: { mid: 15, vest: 8 }, r: 'Foto icônica. Sua torcida transformou em bandeirão.' }, { p: 0.4, ef: { mid: 8, tec: -8, fora: 0.08 }, r: 'Começou confusão, choveu copo no campo e você levou gancho no tribunal.' }] },
    { t: 'Correr pro banco e abraçar os reservas', ef: { vest: 13, tec: 8, mid: 4 }, r: 'O grupo inteiro pulou em cima de você. Vestiário fechado.' },
    { t: 'Beijar o escudo apontando pra câmera', ef: { mid: 11, vest: 5 }, r: 'A torcida do seu clube foi à loucura.' }] },

  { id: 'falta-47', cat: 'Clássico', peso: 1.2, se: () => jaJogou() && !ehGoleiro(), quem: '47 do segundo tempo', t: 'Falta na meia-lua', d: 'Jogo empatado, último lance. Falta frontal. O especialista do time olha pra você esperando decidir.', op: [
    { t: 'Chamar a responsabilidade e bater', sorte: [{ p: 0.55, ef: { mid: 14, rende: 0.1, forma: 0.15, tec: 6 }, r: 'Na gaveta! O estádio quase veio abaixo.' }, { p: 0.45, ef: { mid: -6, vest: -6, forma: -0.1 }, r: 'Isolou na arquibancada. O batedor oficial balançou a cabeça.' }] },
    { t: 'Ajeitar a bola e deixar ele bater', ef: { vest: 8, tec: 5 }, r: 'Respeito à hierarquia. Quase saiu gol no rebote.' },
    { t: 'Combinar jogada ensaiada rápida', sorte: [{ p: 0.6, ef: { tec: 11, vest: 7, clube: 0.8 }, r: 'Pegou a barreira dormindo! O técnico vibrou como nunca.' }, { p: 0.4, ef: { tec: -5, mid: -4 }, r: 'Ninguém entendeu o passe e o juiz apitou o fim.' }] }] },

  { id: 'simular-penalti', cat: 'Clássico', peso: 1.1, se: () => !ehGoleiro(), quem: 'Dentro da área rival', t: 'Se jogar ou seguir de pé?', d: 'Aos 40 do 2º tempo, você sente um toque mínimo no calcanhar dentro da área. Dá pra valorizar a queda.', op: [
    { t: 'Cair gritando pedindo pênalti', sorte: [{ p: 0.4, ef: { clube: 1, rende: 0.05, mid: -5 }, r: 'O juiz caiu na sua! A imprensa rival ficou furiosa a semana toda.' }, { p: 0.6, ef: { mid: -11, tec: -6 }, r: 'O VAR mostrou que não foi nada. Amarelo por simulação e chuva de memes.' }] },
    { t: 'Ficar de pé e finalizar a jogada', sorte: [{ p: 0.6, ef: { mid: 10, tec: 8, rende: 0.08 }, r: 'Você limpou o zagueiro e fez um lance de placa. Elogiado pelo fair play.' }, { p: 0.4, ef: { tec: 4, mid: 3 }, r: 'O goleiro pegou, mas ninguém te chamou de cai-cai.' }] }] },

  { id: 'briga-campo', cat: 'Clássico', peso: 1.1, se: jaJogou, quem: 'Meio de campo fervendo', t: 'Confusão generalizada', d: 'Um rival deu uma entrada criminosa no seu lateral. O tempo fechou e todo mundo correu pro bolo.', op: [
    { t: 'Entrar pra defender o companheiro', sorte: [{ p: 0.5, ef: { vest: 15, mid: 6, tec: -4 }, r: 'Você segurou a onda sem dar soco e virou herói do vestiário.' }, { p: 0.5, ef: { vest: 10, tec: -10, fora: 0.14, mid: -8 }, r: 'Teve empurrão na cara do juiz. Vermelho e quatro jogos de suspensão.' }] },
    { t: 'Separar os mais exaltados', ef: { tec: 9, vest: 6, mid: 7 }, r: 'Você evitou que seu time perdesse dois titulares expulsos.' },
    { t: 'Ficar longe da confusão', ef: { tec: 3, vest: -7 }, r: 'Você não tomou cartão, mas no vestiário cobraram mais sangue.' }] },

  { id: 'catimba-fora', cat: 'Clássico', peso: 1.1, se: jaJogou, quem: 'Concentração fora de casa', t: 'Foguetório às três da manhã', d: 'A torcida adversária soltou fogos a madrugada toda na porta do hotel antes da decisão continental.', op: [
    { t: 'Transformar a raiva em combustível', ef: { rende: 0.1, vest: 7, forma: 0.08 }, r: 'Você reuniu o grupo no café e inflamou todo mundo. Entraram mordendo.' },
    { t: 'Gravar vídeo zoando os fogos na janela', sorte: [{ p: 0.55, ef: { mid: 12, vest: 6 }, r: 'Viralizou e a torcida adversária perdeu a linha no estádio.' }, { p: 0.45, ef: { tec: -8, mid: -6, forma: -0.1 }, r: 'O técnico achou falta de foco e o rival usou seu vídeo na preleção.' }] },
    { t: 'Colocar protetor de ouvido e dormir', ef: { forma: 0.12, tec: 4 }, r: 'Você descansou melhor que todo mundo e sobrou fisicamente.' }] },

  { id: 'cavadinha-final', cat: 'Clássico', peso: 1.1, se: () => jaJogou() && !ehGoleiro(), quem: 'Marca da cal', t: 'Pênalti decisivo no mata-mata', d: 'Estádio em silêncio absoluto. O goleiro rival sempre cai antes pro canto direito.', op: [
    { t: 'Dar uma cavadinha histórica', sorte: [{ p: 0.42, ef: { mid: 18, forma: 0.22, vest: 8, rende: 0.08 }, r: 'Bola mansa no meio da rede! Vai passar nos melhores momentos por décadas.' }, { p: 0.58, ef: { mid: -16, tec: -14, vest: -12, forma: -0.25 }, r: 'O goleiro ficou parado e encaixou no peito. Pesadelo em rede nacional.' }] },
    { t: 'Soltar uma bomba no canto alto', sorte: [{ p: 0.78, ef: { mid: 8, tec: 7, vest: 6 }, r: 'Sem chance pro goleiro. Frieza pura.' }, { p: 0.22, ef: { forma: -0.12, mid: -5 }, r: 'Bateu no travessão. Faz parte, ninguém questionou a coragem.' }] },
    { t: 'Bater rasteiro e seguro no canto', sorte: [{ p: 0.84, ef: { tec: 6, forma: 0.08 }, r: 'Goleiro de um lado, bola do outro. Classificados.' }, { p: 0.16, ef: { forma: -0.08 }, r: 'Ele acertou o canto na ponta dos dedos.' }] }] },

  { id: 'troca-camisa', cat: 'Clássico', peso: 0.9, se: jaJogou, quem: 'Túnel do intervalo', t: 'Trocar camisa perdendo de 2x0', d: 'Vocês estão tomando um baile no 1º tempo. No túnel, um craque mundial do adversário pede sua camisa.', op: [
    { t: 'Trocar ali mesmo na frente das câmeras', ef: { mid: -12, vest: -10, tec: -8 }, r: 'A torcida explodiu de raiva vendo você sorrindo no intervalo perdendo.' },
    { t: 'Dizer "só depois do apito final"', ef: { vest: 8, tec: 7, mid: 6 }, r: 'Postura de vencedor. Ele entendeu e trocou no vestiário depois.' },
    { t: 'Recusar seco e voltar pro vestiário', ef: { vest: 10, forma: 0.08 }, r: 'Sangue nos olhos. O time voltou outro pro segundo tempo.' }] },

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

  // ================= MERCADO & FINANÇAS =================
  { id: 'sondagem-arabia', cat: 'Mercado', peso: 1.1, se: () => jaJogou() && E.j.ovr >= 75 && meuClube().pais !== 'ARA', quem: 'Intermediário internacional', t: 'Caminhão de dinheiro do exterior', d: 'Um intermediário acena com proposta milionária na próxima janela — mas quer que você já diga publicamente que pensa em novos ares.', op: [
    { t: 'Dar entrevista deixando a porta aberta', ef: { querSair: true, mid: 5, vest: -7, tec: -8 }, r: 'O telefone do seu agente explodiu. A torcida começou a pegar no seu pé.' },
    { t: 'Reafirmar compromisso com o clube atual', ef: { vest: 9, tec: 8, mid: 7 }, r: 'Ganhou aplausos no CT e manteve moral lá em cima.' },
    { t: 'Ouvir em sigilo total sem vazar nada', ef: { querSair: true, forma: 0.04 }, r: 'Você guardou a carta na manga pra janela.' }] },

  { id: 'promessa-presidente', cat: 'Mercado', peso: 1.1, se: () => jaJogou() && E.contrato.anos >= 1, quem: 'Presidente do clube', t: 'Promessa só de boca', d: 'Ele te pede pra recusar sondagens agora e promete dobrar seu salário "assim que entrar o dinheiro da TV".', op: [
    { t: 'Exigir tudo no papel agora', sorte: [{ p: 0.55, ef: { sal: 5, tec: 2 }, r: 'Ele bufou, mas assinou um bônus de permanência na hora.' }, { p: 0.45, ef: { tec: -7, querSair: true }, r: 'Ele se ofendeu e disse que ninguém é maior que o clube.' }] },
    { t: 'Confiar na palavra dele', sorte: [{ p: 0.4, ef: { sal: 6, vest: 6, tec: 7 }, r: 'Surpresa: ele cumpriu cada centavo e você virou xodó da diretoria.' }, { p: 0.6, ef: { forma: -0.14, querSair: true }, r: 'O dinheiro entrou e ele fingiu amnésia. Você decidiu sair.' }] },
    { t: 'Agradecer e deixar pro empresário resolver', ef: { forma: 0.05 }, r: 'Cabeça no campo, contrato na mão de profissional.' }] },

  { id: 'forcar-saida', cat: 'Mercado', peso: 1, se: () => jaJogou() && E.contrato.anos >= 2, quem: 'Seu empresário', t: 'Forçar transferência', d: 'Um clube maior te quer, mas seu clube atual faz jogo duro. Seu agente sugere você alegar "dor muscular" e faltar aos treinos.', op: [
    { t: 'Sumir dos treinos pra forçar a venda', ef: { querSair: true, tec: -20, vest: -18, mid: -14, fora: 0.15 }, r: 'O clima ficou insustentável. O mercado ferveu, mas você saiu pela porta dos fundos.' },
    { t: 'Pedir liberação olho no olho, mas continuar treinando', ef: { querSair: true, vest: 5, tec: 2 }, r: 'A diretoria respeitou sua postura e prometeu ouvir propostas.' },
    { t: 'Cumprir o contrato até o fim com raça', ef: { vest: 10, tec: 10, mid: 8 }, r: 'Você virou exemplo de profissionalismo.' }] },

  { id: 'direitos-imagem', cat: 'Mercado', peso: 1, se: () => jaJogou() && E.contrato.sal > 25000, quem: 'Seu advogado', t: 'Direitos de imagem atrasados', d: 'O clube paga o registro em carteira, mas está há quatro meses sem pagar seus direitos de imagem. Dá pra acionar a justiça.', op: [
    { t: 'Notificar o clube formalmente', sorte: [{ p: 0.65, ef: { sal: 4, tec: -4 }, r: 'O clube correu pra pagar antes de virar processo público.' }, { p: 0.35, ef: { sal: 3, mid: -7, tec: -10, querSair: true }, r: 'Vazou pra imprensa e te chamaram de mercenário.' }] },
    { t: 'Parcelar amigavelmente com a diretoria', ef: { sal: 2, vest: 5, tec: 6 }, r: 'A diretoria te agradeceu pela parceria num momento difícil.' },
    { t: 'Esperar sem cobrar', ef: { sal: -2, forma: -0.08 }, r: 'Os meses passaram e a dívida só cresceu.' }] },

  { id: 'restaurante-ex', cat: 'Vida Pessoal', peso: 1, se: () => E.j.fortuna > 500000, quem: 'Ex-craque famoso', t: 'Sócio de restaurante chique', d: 'Um ídolo aposentado te convida pra investir num restaurante badalado na área nobre da cidade.', op: [
    { t: 'Entrar com uma bolada', sorte: [{ p: 0.55, ef: { sal: 10, mid: 7 }, r: 'Virou o ponto mais disputado da cidade. Lucro todo mês.' }, { p: 0.45, ef: { sal: -7, forma: -0.06 }, r: 'Abriu, lotou dois meses e fechou cheio de dívida trabalhista.' }] },
    { t: 'Só ir inaugurar e fazer foto', ef: { mid: 5 }, r: 'Jantou de graça e não arriscou seu patrimônio.' },
    { t: 'Investir em renda fixa mesmo', ef: { sal: 2, forma: 0.05 }, r: 'Menos glamour, mais tranquilidade.' }] },

  { id: 'campinho-terrao', cat: 'Vida Pessoal', peso: 1.1, se: () => E.j.fortuna > 400000, quem: 'Seu primeiro treinador de bairro', t: 'Salvar o terrão da infância', d: 'O campinho de terra onde você deu os primeiros chutes vai virar estacionamento. Com uma grana sua, dá pra comprar e reformar.', op: [
    { t: 'Comprar o terreno e botar grama e iluminação', ef: { sal: -5, mid: 16, forma: 0.2, vest: 6 }, r: 'O bairro inteiro parou na inauguração. Seu nome ficou eterno na comunidade.' },
    { t: 'Organizar jogo beneficente pra arrecadar', ef: { sal: -1, mid: 10, vest: 7 }, r: 'Vários jogadores participaram e salvaram o campinho.' },
    { t: 'Não entrar nessa agora', ef: { mid: -4 }, r: 'Você ficou triste vendo o muro subir, mas segurou o caixa.' }] },

  // ================= VIDA PESSOAL & CARREIRA =================
  { id: 'primo', cat: 'Vida Pessoal', quem: 'Seu primo', t: 'O negócio do século', d: 'Ele jura que vai triplicar o seu dinheiro com importação de relógios.', op: [
    { t: 'Investir pesado', sorte: [{ p: 0.4, ef: { sal: 12 }, r: 'Não é que deu certo?' }, { p: 0.6, ef: { sal: -8, forma: -0.1 }, r: 'O primo sumiu. O dinheiro também.' }] },
    { t: 'Dar um pouco e esquecer', ef: { sal: -1 }, r: 'Você nunca mais viu esse dinheiro, e tudo bem.' },
    { t: 'Dizer não', ef: {}, r: 'O almoço de domingo ficou quieto.' }] },

  { id: 'escolinha', cat: 'Vida Pessoal', quem: 'Associação do bairro', t: 'Escolinha com o seu nome', d: 'O bairro onde você cresceu quer abrir uma escolinha e precisa de alguém que banque.', op: [
    { t: 'Bancar tudo', ef: { sal: -4, mid: 12, vest: 4, forma: 0.15 }, r: 'Cem crianças no terrão, todas com o seu número.' },
    { t: 'Mandar material', ef: { sal: -1, mid: 5 }, r: 'As bolas duraram o ano inteiro.' },
    { t: 'Agora não dá', ef: { mid: -3 }, r: 'Entenderam, mais ou menos.' }] },

  { id: 'idolo', cat: 'Carreira', se: () => E.j.idade <= 27, quem: 'Ídolo aposentado do clube', t: 'Aula depois do treino', d: 'Ele viu você jogar e quer te mostrar uns atalhos, sem câmera e sem cobrar nada.', op: [
    { t: 'Ir toda semana', ef: { ovr: 0.7, pot: 1.2, tec: 4 }, r: 'Você aprendeu em meses o que ele levou quinze anos pra descobrir.' },
    { t: 'Chamar a imprensa junto', ef: { mid: 10, ovr: 0.2 }, r: 'Ficou uma matéria linda. Ele não te chamou de novo.' }] },

  { id: 'nutricionista', cat: 'Carreira', peso: 1.1, quem: 'Nutricionista particular', t: 'Dieta de atleta de elite', d: 'Um especialista top oferece montar chef particular, exame de sono e dieta sob medida — custa caro e acaba com a pizza de domingo.', op: [
    { t: 'Contratar o pacote completo', ef: { sal: -3, ovr: 0.6, lesao: -0.09, forma: 0.1 }, r: 'Seu percentual de gordura despencou e você terminou os jogos voando.' },
    { t: 'Seguir só a cartilha básica do clube', ef: { lesao: -0.02 }, r: 'Deu pro gasto sem mexer no bolso.' },
    { t: 'Continuar no prato feito e feijoada', ef: { forma: 0.04, lesao: 0.03 }, r: 'Feliz na mesa, um pouco mais pesado no sprint.' }] },

  { id: 'psicologo', cat: 'Carreira', peso: 1, se: jaJogou, quem: 'Departamento de saúde', t: 'Treino mental', d: 'A pressão da torcida e das cobranças está pesando. O clube oferece acompanhamento com psicólogo esportivo.', op: [
    { t: 'Fazer sessões toda semana', ef: { forma: 0.22, rende: 0.07, tec: 4 }, r: 'Sua frieza nos jogos decisivos virou seu maior diferencial.' },
    { t: 'Ir só antes de finais', ef: { forma: 0.08 }, r: 'Ajudou a baixar a ansiedade nos jogos grandes.' },
    { t: 'Recusar: "eu me resolvo sozinho"', ef: {}, r: 'Você guardou tudo pra dentro.' }] },

  { id: 'idioma-fora', cat: 'Carreira', peso: 1.3, se: () => meuClube().pais !== E.j.nac && jaJogou(), quem: 'Professor de idiomas', t: 'Aprender a língua local', d: 'Você está jogando no exterior e ainda depende de tradutor nas preleções e entrevistas.', op: [
    { t: 'Estudar sério 3 vezes por semana', ef: { vest: 11, tec: 10, mid: 10, forma: 0.1 }, r: 'Na primeira entrevista falando a língua local, você ganhou a torcida e o vestiário.' },
    { t: 'Aprender só os termos de campo', ef: { tec: 4, vest: 3 }, r: '"Marca!", "Passa!", "Boa!" — já quebrou o galho.' },
    { t: 'Só andar com os compatriotas', ef: { vest: -5, mid: -4 }, r: 'Ficou mais fácil fora de campo, mas você seguiu meio isolado no elenco.' }] },

  { id: 'saudade-casa', cat: 'Vida Pessoal', peso: 1.1, se: () => meuClube().pais !== E.j.nac, quem: 'Ligação de vídeo', t: 'Saudade de casa no exterior', d: 'Fuso horário, inverno cinzento e meses longe da família. A cabeça começa a pesar fora de campo.', op: [
    { t: 'Trazer a família pra morar com você', ef: { sal: -3, forma: 0.24, rende: 0.08 }, r: 'Casa cheia de novo, comida de mãe e futebol leve.' },
    { t: 'Mergulhar nos treinos pra distrair', ef: { ovr: 0.5, forma: -0.05 }, r: 'Você virou máquina no CT, mesmo sentindo falta de casa.' },
    { t: 'Pedir pro agente olhar clubes do seu país', ef: { querSair: true, forma: 0.04 }, r: 'Voltar pra casa entrou no radar pra próxima janela.' }] },

  // ================= SELEÇÃO & PRESTÍGIO =================
  { id: 'data-fifa-cansado', cat: 'Seleção', peso: 1.3, se: () => E.j.jogosSel > 0 || E.j.ovr >= 78, quem: 'Comissão da Seleção', t: 'Amistosos do outro lado do mundo', d: 'Data FIFA com 24 horas de voo bem no meio da reta decisiva do seu clube. O técnico do clube sugere pedir dispensa por desgaste.', op: [
    { t: 'Ir pra seleção de qualquer jeito', ef: { mid: 12, tec: -5, lesao: 0.06, forma: 0.1 }, r: 'Você representou seu país com orgulho e voltou morto de cansado.' },
    { t: 'Pedir dispensa pra ficar no clube', ef: { tec: 10, vest: 6, mid: -10, lesao: -0.05 }, r: 'A torcida do clube adorou; a imprensa nacional te chamou de descompromissado.' },
    { t: 'Ir, mas combinar minutagem reduzida', ef: { tec: 4, mid: 6 }, r: 'Solução diplomática que agradou os dois lados.' }] },

  { id: 'foto-idolo-rival', cat: 'Seleção', peso: 1.1, se: () => E.j.jogosSel > 0, quem: 'Estádio após derrota da seleção', t: 'Foto com ídolo adversário', d: 'Sua seleção perdeu um clássico duro. Na saída do vestiário, um craque lendário do rival te elogia e pede pra tirar foto.', op: [
    { t: 'Tirar a foto e postar com respeito', sorte: [{ p: 0.45, ef: { mid: 10 }, r: 'O mundo inteiro elogiou a elegância entre craques.' }, { p: 0.55, ef: { mid: -11 }, r: 'A torcida do seu país ficou furiosa vendo você sorrindo depois da derrota.' }] },
    { t: 'Conversar nos bastidores sem foto', ef: { forma: 0.1, mid: 4 }, r: 'Ele te deu conselhos valiosos e ninguém chiou.' },
    { t: 'Passar reto de cara fechada', ef: { mid: 3 }, r: 'Mostrou que sentiu a derrota.' }] },

  { id: 'disputa-selecao', cat: 'Seleção', peso: 1.1, se: () => E.j.jogosSel > 0, quem: 'Repórter na Granja / CT', t: 'Briga pela camisa titular na seleção', d: 'O titular da sua posição na seleção vive má fase e a imprensa faz campanha pesada pra você entrar.', op: [
    { t: 'Dizer que está pronto pra ser titular', sorte: [{ p: 0.55, ef: { mid: 11, forma: 0.12 }, r: 'A confiança pegou bem e você cresceu na briga.' }, { p: 0.45, ef: { mid: -6, vest: -5 }, r: 'Achou-se demais, disseram os comentaristas.' }] },
    { t: 'Elogiar o companheiro e respeitar o técnico', ef: { mid: 7, vest: 6, tec: 5 }, r: 'Postura de grupo que abriu ainda mais portas.' }] },

  // ================= VETERANO & LEGADO =================
  { id: 'aceitar-banco-lider', cat: 'Veterano', peso: 1.5, se: () => E.j.idade >= 30, quem: 'Treinador', t: 'O super-reserva experiente', d: 'Ele diz que você não aguenta mais 90 minutos toda semana, mas quer você entrando no 2º tempo pra decidir e liderar os jovens.', op: [
    { t: 'Abraçar o novo papel com grandeza', ef: { vest: 14, tec: 12, lesao: -0.1, rende: 0.08 }, r: 'Entrando descansado aos 60 minutos, você virou o talismã do time.' },
    { t: 'Bater o pé que ainda é titular', sorte: [{ p: 0.45, ef: { jogar: 0.3, forma: 0.1, lesao: 0.08 }, r: 'Você provou que ainda tem lenha pra queimar.' }, { p: 0.55, ef: { tec: -12, vest: -6, querSair: true }, r: 'O desgaste abriu brecha pra sair no fim do ano.' }] },
    { t: 'Procurar um clube menor onde seja titular absoluto', ef: { querSair: true, forma: 0.06 }, r: 'Você ainda quer jogar todos os jogos antes de parar.' }] },

  { id: 'cirurgia-preventiva', cat: 'Veterano', peso: 1.4, se: () => E.j.idade >= 29, quem: 'Médico ortopedista', t: 'Limpeza no joelho', d: 'A cartilagem está desgastada. Uma artroscopia agora te tira 3 meses, mas pode te dar mais três anos de carreira em alto nível.', op: [
    { t: 'Operar agora e voltar zerado', ef: { fora: 0.28, ovr: 0.8, lesao: -0.15, tec: 4 }, r: 'Você perdeu parte do ano, mas voltou parecendo cinco anos mais novo.' },
    { t: 'Segurar no gelo até o fim da temporada', ef: { lesao: 0.1, rende: -0.05 }, r: 'Você jogou no limite da dor o ano inteiro.' }] },

  { id: 'curso-tecnico', cat: 'Veterano', peso: 1.3, se: () => E.j.idade >= 30, quem: 'Federação de futebol', t: 'Licença de treinador', d: 'Abriu turma da licença de treinador nas folgas. Ajuda a entender ainda melhor o jogo e prepara o pós-carreira.', op: [
    { t: 'Fazer o curso completo', ef: { sal: -1, tec: 10, ovr: 0.5, vest: 7 }, r: 'Você passou a enxergar espaços no campo que antes não via.' },
    { t: 'Deixar pra depois de aposentar', ef: { forma: 0.05 }, r: 'Um passo de cada vez.' }] },

  { id: 'mudar-estilo', cat: 'Veterano', peso: 1.4, se: () => E.j.idade >= 30 && !ehGoleiro(), quem: 'Preparador e analista', t: 'Reinventar o próprio jogo', d: 'A arrancada já não é a dos 20 anos. Eles propõem adaptar seu posicionamento pra jogar mais de primeira e com a cabeça.', op: [
    { t: 'Mudar o estilo e treinar passe curto', ef: { ovr: 1.1, tec: 8, forma: 0.12 }, r: 'Você desacelerou o corpo e acelerou a mente. Masterclass de longevidade.' },
    { t: 'Continuar jogando no meu jeito de sempre', ef: { lesao: 0.06, forma: 0.04 }, r: 'O coração ainda corre igual, o músculo nem sempre.' }] },

  // ================= GOLEIRO-ESPECÍFICOS =================
  { id: 'frango-rodada', cat: 'Goleiro', peso: 1.8, se: () => ehGoleiro() && jaJogou(), quem: 'Dia seguinte no CT', t: 'O frango que virou meme', d: 'Uma bola fácil escapou por baixo das suas pernas ontem. Seu nome está nos assuntos mais comentados do país.', op: [
    { t: 'Dar a cara na entrevista e rir da própria falha', ef: { mid: 10, vest: 8, forma: 0.14 }, r: 'Você desarmou a zoeira na hora e fechou o gol no domingo seguinte.' },
    { t: 'Treinar duas horas extras de encaixe todo dia', ef: { ovr: 0.7, tec: 10, forma: 0.08 }, r: 'Raiva transformada em reflexo. Mãos firmes.' },
    { t: 'Culpar o quique do gramado', ef: { mid: -10, vest: -4 }, r: 'Ninguém comprou a desculpa.' }] },

  { id: 'jogar-com-pes', cat: 'Goleiro', peso: 1.7, se: () => ehGoleiro(), quem: 'Treinador', t: 'Sair jogando com os pés', d: 'O técnico quer saída curta na pequena área, mesmo com dois atacantes pressionando você.', op: [
    { t: 'Treinar pesado e abraçar o estilo moderno', sorte: [{ p: 0.65, ef: { ovr: 0.9, pot: 0.8, tec: 12 }, r: 'Você virou quase um líbero e encantou olheiros do mundo todo.' }, { p: 0.35, ef: { tec: 6, mid: -8, rende: -0.08 }, r: 'Entregou um gol feio na saída, mas o técnico segurou a onda.' }] },
    { t: 'Dar chutão sempre que apertar', ef: { tec: -8, vest: 5, forma: 0.06 }, r: 'Os zagueiros respiraram aliviados. O treinador nem tanto.' }] },

  { id: 'goleiro-reserva', cat: 'Goleiro', peso: 1.6, se: () => ehGoleiro() && jaJogou(), quem: 'Imprensa local', t: 'Sombra do goleiro reserva', d: 'Você descansou na copa e o reserva pegou dois pênaltis. Agora a torcida debate quem deve ser o camisa 1.', op: [
    { t: 'Parabenizar o reserva e elevar o nível nos treinos', ef: { vest: 11, tec: 9, ovr: 0.5 }, r: 'Disputa sadia que fez os dois crescerem. A camisa 1 continuou sua.' },
    { t: 'Pedir garantia de titularidade ao treinador', ef: { tec: -9, vest: -6 }, r: '"Ninguém tem cadeira cativa aqui."' }] },

  // ================= BASTIDORES, NOITADA & INVESTIMENTOS DUVIDOSOS =================
  { id: 'fundo-cripto', cat: 'Vida Pessoal', peso: 1.0, se: () => E.j.fortuna > 300000, quem: 'Consultor de luxo', t: 'Fundo exclusivo de atletas', d: 'Um gestor que atende celebridades apresenta um fundo fechado prometendo dobrar sua reserva em poucos meses.', op: [
    { t: 'Aplicar tudo na gestora dele', sorte: [
      { p: 0.46, ef: { sal: 16, mid: 4 }, r: 'O retorno caiu certinho e você multiplicou seu patrimônio.' },
      { p: 0.36, ef: { perdeFortunaPct: 0.55, forma: -0.22 }, r: 'A gestora bloqueou saques e sumiu com boa parte do seu dinheiro.' },
      { p: 0.18, ef: { perdeTudo: true, forma: -0.35 }, r: 'Era golpe. O gestor desapareceu do país levando toda a sua fortuna e seus bens.' }
    ] },
    { t: 'Colocar apenas uma parcela pequena', sorte: [
      { p: 0.55, ef: { sal: 4 }, r: 'Rendeu um bom lucro sem comprometer seu futuro.' },
      { p: 0.45, ef: { sal: -3 }, r: 'O fundo quebrou meses depois. Ainda bem que você foi cauteloso.' }
    ] },
    { t: 'Recusar e manter tudo nos bancos tradicionais', ef: { forma: 0.06 }, r: 'Você agradeceu e deixou seu dinheiro onde consegue acompanhar.' }] },

  { id: 'noitada-vip', cat: 'Vida Pessoal', peso: 1.1, se: jaJogou, quem: 'Promoter de camarote', t: 'Festa fechada na cobertura', d: 'Depois de uma vitória em casa, um promoter te convida para uma festa privada cheia de famosos na madrugada. O treino seguinte é só à tarde.', op: [
    { t: 'Ir e aproveitar até o amanhecer', sorte: [
      { p: 0.45, ef: { mid: 12, vest: 6, forma: 0.08 }, r: 'Noite animada, ótimos contatos e você ainda apareceu bem no treino da tarde.' },
      { p: 0.35, ef: { lesao: 0.1, fora: 0.2, tec: -12, mid: -9 }, r: 'Você escorregou na saída da festa e torceu feio o tornozelo. As fotos vazaram e o clube aplicou multa.' },
      { p: 0.20, ef: { perdeFortunaPct: 0.35, fora: 0.15, forma: -0.25 }, r: 'Na saída da cobertura você sofreu uma emboscada no estacionamento. Prejuízo pesado e semanas abalado.' }
    ] },
    { t: 'Passar rápido e voltar cedo pra casa', ef: { mid: 5, forma: 0.05 }, r: 'Marcou presença, tirou foto e dormiu oito horas.' },
    { t: 'Ficar em casa descansando', ef: { tec: 4, forma: 0.06 }, r: 'Foco total na sequência de jogos.' }] },

  { id: 'procuracao-paralela', cat: 'Esquema', peso: 1.0, se: () => jaJogou() && E.j.ovr >= 68, quem: 'Intermediário influente', t: 'Acelerar sua vitrine', d: 'Um agente cheio de contatos promete colocar seu nome nos maiores clubes e liberar um bônus imediato se você assinar uma procuração paralela com o escritório dele.', op: [
    { t: 'Assinar a procuração e pegar o bônus', sorte: [
      { p: 0.45, ef: { sal: 8, mid: 13, querSair: true, sujo: 1.6 }, r: 'Seu nome explodiu nas colunas de mercado e o dinheiro entrou rápido. O papel ficou guardado a sete chaves.' },
      { p: 0.35, ef: { fora: 0.32, mid: -16, tec: -12, sujo: 1.1 }, r: 'A federação descobriu a dupla representação. Gancho pesado e chuva de críticas na imprensa.' },
      { p: 0.20, ef: { perdeFortunaPct: 0.45, mid: -10, forma: -0.2 }, r: 'Uma cláusula escondida na procuração drenou boa parte da sua conta antes do seu advogado barrar.' }
    ] },
    { t: 'Levar o contrato pro seu advogado revisar', ef: { tec: 4, forma: 0.06 }, r: 'Seu advogado achou cláusulas abusivas e mandou rasgar na hora.' },
    { t: 'Recusar na hora', ef: { vest: 4, forma: 0.05 }, r: 'Você preferiu construir seu nome só dentro de campo.' }] },

  { id: 'protocolo-medico-experimental', cat: 'Bastidores', raro: true, peso: 0.1, se: () => E.j.ovr < 99 && !E.remedioUsado && !E.j.ovrTravado99, quem: 'Médico do clube', tags: ['fisico', 'tecnico'], t: 'Protocolo metabólico de ponta', d: 'O chefe do departamento médico te chama reservadamente no laboratório do CT. Ele desenvolveu um composto metabólico experimental de última geração voltado à máxima eficiência de oxigenação celular, potência neuromuscular e tempo de reação — projetado para levar seu desempenho ao teto máximo (OVR 99).', op: [
    { t: 'Aderir ao protocolo experimental', tags: ['fisico', 'tecnico'], sorte: [
      { p: 0.72, ef: { ovrPara: 99, ovrTravado99: true, forma: 0.35, remedioUsado: true }, r: 'A resposta do seu organismo superou todas as projeções do laboratório. Em poucas semanas você atingiu potência física, fôlego inesgotável e precisão cirúrgica em cada lance — seu nível saltou direto para o teto máximo (OVR 99).' },
      { p: 0.28, ef: { remedioUsado: true, fimCarreira: 'remedio_fatal', falecido: true }, r: 'Poucos dias após iniciar o protocolo, você passou mal durante o treino e sofreu uma parada cardíaca súbita. A equipe médica tentou reanimá-lo imediatamente, mas você não resistiu. O futebol mundial se despede em luto.' }
    ] },
    { t: 'Recusar e seguir a preparação convencional', tags: ['fisico'], ef: { forma: 0.06, tec: 3 }, r: 'Você agradeceu e preferiu confiar apenas na rotina tradicional de treinos, fisioterapia e recuperação.' }] }
];
