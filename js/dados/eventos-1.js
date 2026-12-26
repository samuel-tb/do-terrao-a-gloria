// ===== DECISÕES =====
// Todas as situações são inventadas.
// cat: categoria exibida no card | quem: quem fala com você | se: condição pra aparecer | peso: chance de sair no sorteio
// ef (efeitos): vest, tec, mid = fama no vestiário, com o treinador e na mídia | sal = dinheiro, em salários
//   rende = desempenho no ano | jogar = chance de ser escalado | clube = força do time | fora = parte do ano sem jogar
//   sujo = rastro que pode virar investigação | ovr, pot, forma, lesao, juiz, querSair
//   divida = conta que sobra depois do golpe, em salários | agiota = ver aplicarAgiota() em motor/divida.js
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

  { id: 'mala', cat: 'Esquema', peso: 1.1, se: jaJogou, get quem() { return E.malaNome ? `${E.malaNome} · Capitão do time` : 'Capitão do time'; }, t: 'Mala branca', d: 'Um terceiro clube oferece um bônus pro elenco vencer a última rodada. É pra ganhar, não pra perder, mas é proibido.', op: [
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
];
