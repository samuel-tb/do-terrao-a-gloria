// ===== DECISÕES (parte 3): mercado, vida pessoal, seleção, veteranos, goleiros e bastidores =====
EVENTOS.push(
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
      { p: 0.18, ef: { perdeTudo: true, divida: 8, forma: -0.35 }, r: 'Era golpe. O gestor desapareceu do país levando toda a sua fortuna e seus bens. Ele ainda usou os seus documentos para fazer empréstimos: a conta chegou no seu nome.' }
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
    { t: 'Recusar e seguir a preparação convencional', tags: ['fisico'], ef: { forma: 0.06, tec: 3 }, r: 'Você agradeceu e preferiu confiar apenas na rotina tradicional de treinos, fisioterapia e recuperação.' }] },

  { id: 'salario-atrasado', cat: 'Bastidores',
    get peso() { const c = meuClube(); return !c ? 0.5 : (c.f < 62 || c.div >= 2) ? 2.2 : (c.f <= 73 || c.div === 1) ? 0.85 : 0.18; },
    se: () => !E.atrasoSalario && !E.dono,
    quem: 'Diretoria em crise',
    t: 'Salários atrasados no clube',
    get d() {
      const ev = E.atrasoEvento, cl = meuClube()?.nome || 'O clube';
      const prazo = ev?.textoPrazo || 'alguns meses';
      return `${cl} entrou em crise financeira pesada e avisou no vestiário que vai atrasar os salários pelos próximos ${prazo}. Metade do elenco ameaça cruzar os braços. O que você faz?`;
    },
    op: [
      { t: 'Jogar mesmo sem receber', ef: { atrasoAcao: 'jogar', vest: 12, tec: 10, mid: 6, forma: -0.08 }, r: 'Você seguiu em campo mesmo sem ver a cor do salário.' },
      { t: 'Não jogar até pagarem (greve)', ef: { atrasoAcao: 'greve', vest: -6, tec: -14, mid: -4 }, r: 'Você se recusou a entrar em campo durante o atraso.' },
      { t: 'Entrar na Justiça e pedir rescisão', ef: { atrasoAcao: 'justica', querSair: true, saidaForcada: 'salario', mid: 2, tec: -12 }, r: 'Você acionou a Justiça do Trabalho pra cobrar os atrasados e sair do clube.' }
    ] },

  { id: 'investigacao-clube', cat: 'Corrupção',
    get peso() { const c = meuClube(); return (c && (c.f >= 78 || E.titulos.some(t => !t.ind && t.onde === c.nome))) ? 0.75 : 0.4; },
    se: () => jaJogou() && (meuClube().f >= 70 || E.titulos.some(t => !t.ind && t.onde === meuClube().nome)),
    quem: 'Tribunal & Imprensa',
    t: 'Clube investigado por corrupção',
    get d() {
      const cl = meuClube()?.nome || 'Seu clube';
      return `O Ministério Público e a federação abriram investigação contra o ${cl} por fraude contábil e pagamentos suspeitos ligados à arbitragem em temporadas anteriores. O clube corre risco real de perder títulos já conquistados — a menos que a diretoria consiga "resolver" nos bastidores.`;
    },
    op: [
      { t: 'Ficar quieto e esperar o julgamento', sorte: [
        { p: 0.70, ef: { condenaClube: 'culpado', mid: -4, forma: -0.08 }, r: 'O tribunal condenou o clube e cassou títulos anteriores.' },
        { p: 0.30, ef: { condenaClube: 'juiz', mid: -2 }, r: 'O clube comprou o juiz nos bastidores e o processo foi arquivado.' }
      ] },
      { t: 'Defender a diretoria publicamente', sorte: [
        { p: 0.55, ef: { condenaClube: 'culpado', mid: -14, vest: 4, tec: 6 }, r: 'Mesmo com a sua defesa, o tribunal condenou o clube e cassou títulos anteriores.' },
        { p: 0.45, ef: { condenaClube: 'juiz', vest: 8, tec: 8, mid: -6 }, r: 'Nos bastidores a diretoria "resolveu" com o juiz e salvou todos os títulos.' }
      ] },
      { t: 'Pular fora do barco (pedir saída)', sorte: [
        { p: 0.65, ef: { condenaClube: 'culpado', querSair: true, mid: 6, vest: -6 }, r: 'Você pediu saída antes da bomba explodir. O clube foi condenado e perdeu títulos anteriores.' },
        { p: 0.35, ef: { condenaClube: 'juiz', querSair: true, tec: -14, vest: -10 }, r: 'O clube comprou o juiz, escapou ileso e a diretoria ficou furiosa porque você tentou abandonar o barco.' }
      ] }
    ] }
);
