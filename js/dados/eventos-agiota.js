// ===== DECISÕES: DÍVIDA E AGIOTA =====
// Não entram no sorteio comum (raro: true). Quem chama é eventoDeDivida(), em motor/divida.js.
// Todas as pessoas e situações são inventadas.

const PERFIS_AGIOTA = [
  { papel: 'dono de um depósito de material de construção', jeito: 'Anota tudo num caderno de capa dura e nunca levanta a voz.' },
  { papel: 'ex-segurança de bingo clandestino', jeito: 'Anda sempre com dois rapazes que não dizem o nome.' },
  { papel: 'dono de uma revenda de carros usados', jeito: 'Serve café, pergunta da sua família e decora o nome de cada parente.' },
  { papel: 'empresário da noite, sócio de três boates', jeito: 'Diz que dinheiro emprestado é amizade com data para acabar.' }
];

const PARENTES = [
  { id: 'irmao', quem: 'seu irmão mais velho' },
  { id: 'primo', quem: 'seu primo de infância' },
  { id: 'tio', quem: 'seu tio, que te levava para os treinos' },
  { id: 'pai', quem: 'seu pai' },
  { id: 'cunhado', quem: 'seu cunhado' },
  { id: 'padrinho', quem: 'seu padrinho' }
];

// {agiota}, {deve}, {quem} e {nome} são trocados por textoAgiota()
const HISTORIAS_PARENTE = [
  'Terça-feira, 21h40. {nome}, {quem}, parou no semáforo a duas quadras de casa. Uma moto encostou do lado do motorista e o garupa atirou três vezes. Ele morreu a caminho do hospital. No bolso da camisa, a polícia achou um papel dobrado com o valor exato da sua dívida: {deve}. No velório chegou uma coroa de flores sem nome, com um cartão: "Conta encerrada".',
  '{nome}, {quem}, saiu às 5h15 para abrir a padaria e não chegou. O carro apareceu queimado numa estrada de terra a 30 quilômetros da cidade, com o corpo no banco de trás. Dois dias depois, {agiota} ligou só para dizer que não havia mais nada a acertar entre vocês.',
  'O interfone tocou no domingo, na hora do almoço. {nome}, {quem}, desceu achando que era a entrega do refrigerante. Dois homens de capacete atiraram no portão e fugiram a pé. A câmera do prédio gravou um deles dizendo: "É pelos {deve}". O caderno de {agiota} ganhou um risco em cima do seu nome.',
  '{nome}, {quem}, foi levado na saída do trabalho, numa quinta-feira. Ligaram do celular dele pedindo {deve} até a meia-noite. Você conseguiu juntar uma parte e deixou a mochila no ponto de ônibus combinado, mas ele foi encontrado morto na manhã seguinte, na beira da represa. Ninguém mais ligou para cobrar.'
];
const HISTORIAS_MORTE = [
  { causa: 'Emboscada na saída do centro de treinamento', r: 'Você saiu do CT às 19h10, depois do treino de finalização. Um carro prata fechou o seu na alça de acesso da rodovia e dois homens atiraram contra a janela do motorista. O socorro chegou em onze minutos, mas você já não tinha pulso. No banco do carona estava a sacola com as chuteiras do jogo de domingo.' },
  { causa: 'Execução em encontro para negociar a dívida', r: '{agiota} marcou uma conversa num galpão perto do ceasa, às 22h, "só para acertar o prazo". Você foi sozinho e deixou o celular no carro, como ele pediu. Um vigia ouviu dois tiros. Seu corpo foi achado às 6h da manhã, ao lado de um caderno aberto na página com o seu nome e o valor de {deve}.' },
  { causa: 'Ataque a tiros na porta de casa', r: 'Eram 23h30 quando você desceu do carro para abrir a garagem. Dois homens esperavam atrás do muro do vizinho desde as nove da noite. Foram quatro disparos. Sua família ouviu da sala. A investigação ligou o crime aos {deve} que você devia a {agiota}.' }
];
const HISTORIAS_SURRA = [
  'Três homens te esperavam na garagem do prédio, com a luz do segundo subsolo apagada. Saldo: duas costelas trincadas, um corte no supercílio e o recado de que da próxima vez será o joelho. Para o clube, você disse que caiu da escada.',
  'Fecharam seu carro na volta do treino e te levaram para um terreno baldio. Quebraram dois dedos da sua mão esquerda com uma chave de roda e te deixaram a pé, sem telefone. O departamento médico não acreditou na história da porta do carro.',
  'Entraram na sua casa enquanto você dormia. Não levaram nada: te acordaram, te bateram por dez minutos e saíram pela porta da frente. Você perdeu semanas de treino e trocou a fechadura três vezes.'
];
const HISTORIAS_POLICIA = [
  'A delegacia grampeou o telefone dele por três semanas. Na quarta de manhã, {agiota} foi preso com o caderno de dívidas, duas armas e {deve} anotados ao lado do seu nome. O caderno virou prova, e a sua dívida acabou ali.',
  'Você aceitou usar uma escuta. {agiota} repetiu a ameaça palavra por palavra, sentado à sua frente, e a equipe entrou antes de o café esfriar. Ele pegou nove anos e a dívida foi junto com ele.'
];

const agValor = v => fmtReaisMotor(v);
function textoAgiota(txt, ag = agiotaAtivo()) {
  const p = ag?.sorteio?.parente;
  const s = txt.replace(/{agiota}/g, ag?.nome || 'O agiota').replace(/{deve}/g, agValor(ag?.deve || 0))
    .replace(/{quem}/g, p?.quem || 'alguém da sua família').replace(/{nome}/g, p?.nome || 'Ele');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const historiaAgiota = (lista, chave) => { const ag = agiotaAtivo(); return lista[ag?.sorteio?.[chave] || 0]; };

// desfechos usados em mais de uma cobrança
const desfechoParente = p => ({ p, ef: { agiota: { luto: true, some: true }, agiotaRisco: true, forma: -0.6, fora: 0.35, rende: -0.12, vest: 8 }, r: textoAgiota(historiaAgiota(HISTORIAS_PARENTE, 'hp')) });
const desfechoSurra = (p, fase = 1) => ({ p, ef: { agiota: { fase }, agiotaRisco: true, forma: -0.25, fora: 0.25, tec: -5 }, r: historiaAgiota(HISTORIAS_SURRA, 'hs') });
const desfechoPolicia = p => ({ p, ef: { agiota: { some: true }, forma: 0.15, mid: 5 }, r: textoAgiota(historiaAgiota(HISTORIAS_POLICIA, 'hl')) });
function desfechoMorte(p) {
  const h = historiaAgiota(HISTORIAS_MORTE, 'hm'), texto = textoAgiota(h.r);
  return {
    p, r: texto,
    ef: {
      falecido: true, agiotaRisco: true,
      fimCarreira: { tipo: 'agiota', causa: 'agiota', titulo: 'Morto por dívida com agiota', nomeReal: h.causa, falecido: true, texto,
        motivo: textoAgiota('Dívida de {deve} com {agiota}, que você não conseguiu pagar no prazo.'),
        desfecho: 'Você morreu com a carreira em andamento. O clube decretou luto e aposentou a sua camisa por uma temporada.' }
    }
  };
}
// saídas que dependem do dinheiro que você tem na hora
function saidasPagando(ag) {
  const ops = [], caixa = Math.floor(E.j.fortuna);
  if (caixa >= ag.deve) ops.push({ t: `Pagar tudo: ${agValor(ag.deve)}`, ef: { agiota: { pagar: ag.deve }, forma: 0.1 }, r: `${ag.nome} contou as notas duas vezes, riscou o seu nome e apertou a sua mão. "Foi um prazer. Espero não te ver mais." Você dormiu a noite inteira pela primeira vez em meses.` });
  else if (caixa >= ag.juros) ops.push({ t: `Pagar só os juros: ${agValor(ag.juros)}`, ef: { agiota: { pagar: ag.juros, fase: -1 }, forma: -0.05 }, r: `${ag.nome} aceitou, com cara de quem preferia o resto. A dívida não diminuiu, mas o próximo encontro ficou para daqui a seis meses.` });
  if (caixa < ag.deve && valorDosBens() > 0) ops.push({ t: 'Vender seus bens e entregar o dinheiro', ef: { agiota: { bens: true, fase: -1 }, forma: -0.12 }, r: `Foi tudo vendido em quatro dias, bem abaixo do que valia. ${ag.nome} recebeu a parte dele e avisou que confere cada centavo.` });
  return ops;
}
const entregarJogo = abate => ({ t: 'Entregar um jogo para abater a dívida', ef: { agiota: { abate, fase: -1 }, sujo: 2.2, clube: -1.2, rende: -0.08, tec: -8 }, r: 'Você errou o que nunca erra: um recuo curto no primeiro tempo e um pênalti bobo no segundo. O apostador dele ganhou alto e metade da conta sumiu do caderno. O vídeo do lance continua na internet.' });

EVENTOS.push(
  { id: 'agiota-oferta', raro: true, cat: 'Vida Pessoal', t: 'Nome sujo e conta no vermelho',
    se: () => !agiotaAtivo() && dividaBanco() > 0,
    get quem() { const c = E.fin?.contatoAgiota; return c ? c.nome : 'Um conhecido'; },
    get d() {
      const deve = dividaBanco();
      if (agiotaAtivo() || !(deve > 0)) return '';
      const c = E.fin?.contatoAgiota;
      return `Você está devendo ${agValor(deve)} e o banco já ligou onze vezes esta semana. Um conhecido te passou o contato de ${c?.nome || 'um agiota'}, ${c?.papel || 'que empresta por fora'}. ${c?.jeito || ''} Ele empresta na hora, sem consultar nada, a 30% por semestre. "Só não me faz ir atrás de você."`;
    },
    get op() {
      if (agiotaAtivo() || !dividaBanco()) return [];
      const v = valorEmprestimo(), dobro = v * 2, nome = E.fin.contatoAgiota?.nome || 'Ele';
      return [
        { t: `Pegar ${agValor(v)} e limpar o nome`, ef: { agiota: { pegar: v }, forma: 0.05 }, r: `${nome} tirou o dinheiro de uma sacola de supermercado e não pediu assinatura nenhuma. "Eu sei onde a sua família mora, isso basta." O banco parou de ligar. O relógio dele começou a contar.` },
        { t: `Pegar ${agValor(dobro)} e tentar multiplicar`, sorte: [
          { p: 0.4, ef: { agiota: { pegar: dobro, lucro: Math.round(v * 1.4) }, forma: 0.12 }, r: 'Você limpou o nome e comprou, com o resto, um lote de caminhonetes de leilão. Vendeu todas em cinco semanas. Tem caixa para pagar o agiota e ainda sobra, se não gastar antes.' },
          { p: 0.6, ef: { agiota: { pegar: dobro, lucro: -v }, forma: -0.2 }, r: 'Você limpou o nome e pôs o resto num lote de caminhonetes de leilão. Os documentos eram falsos e a polícia apreendeu todas no pátio. O dinheiro sumiu, mas a dívida com o agiota é do valor inteiro.' }] },
        { t: 'Renegociar com o banco', sorte: [
          { p: 0.55, ef: { agiota: { perdoaBanco: 0.3 }, mid: -2 }, r: 'Três horas de sala de espera e um gerente torcedor do rival. No fim, cortaram 30% da dívida e parcelaram o resto.' },
          { p: 0.45, ef: { mid: -7, forma: -0.12 }, r: 'O banco recusou e protestou a dívida em cartório. Na manhã seguinte seu nome estava numa página de fofoca: "Craque do calote".' }] },
        { t: 'Pedir adiantamento ao clube', ef: { sal: 3, tec: -7, vest: -3 }, r: 'O financeiro liberou três salários adiantados. O treinador soube antes de você sair da sala e te olhou diferente no treino.' }
      ];
    } },

  { id: 'agiota-cobranca', raro: true, cat: 'Vida Pessoal', t: 'O cobrador apareceu no treino',
    se: () => !!(agiotaAtivo()?.deve > 0),
    get quem() { return agiotaAtivo()?.nome || 'Agiota'; },
    get d() {
      const ag = agiotaAtivo();
      return ag ? `${ag.nome} estava encostado no seu carro, no estacionamento do CT, comendo uma maçã. Com os juros, a conta fechou em ${agValor(ag.deve)}. Ele elogiou o seu último jogo, perguntou por ${ag.sorteio.parente.nome}, ${ag.sorteio.parente.quem}, e disse que está "só passando para lembrar".` : '';
    },
    get op() {
      const ag = agiotaAtivo();
      if (!ag) return [];
      return [...saidasPagando(ag),
        { t: 'Pedir mais seis meses', sorte: [
          { p: 0.6, ef: { agiota: { fase: 1 }, forma: -0.08 }, r: `${ag.nome} jogou o miolo da maçã no chão e sorriu. "Seis meses. Os juros continuam correndo e a minha paciência, não."` },
          desfechoSurra(0.4)] },
        entregarJogo(0.5),
        { t: 'Denunciar à polícia', sorte: [
          desfechoPolicia(0.35),
          { p: 0.65, ef: { agiota: { fase: 2 }, agiotaRisco: true, forma: -0.2 }, r: `O escrivão que anotou o seu depoimento almoça com o cunhado de ${ag.nome}. Na mesma noite deixaram na sua porta uma cópia do boletim de ocorrência, com o seu endereço circulado de vermelho.` }] }
      ];
    } },

  { id: 'agiota-ameaca', raro: true, cat: 'Vida Pessoal', t: 'Uma foto da sua família no para-brisa',
    se: () => !!(agiotaAtivo()?.deve > 0),
    get quem() { return agiotaAtivo()?.nome || 'Agiota'; },
    get d() {
      const ag = agiotaAtivo();
      return ag ? `Debaixo do limpador do carro havia um envelope com uma foto tirada ontem: ${ag.sorteio.parente.nome}, ${ag.sorteio.parente.quem}, saindo de casa às 7h12. No verso, escrito a caneta: ${agValor(ag.deve)} e um prazo de sete dias. À noite, dois tiros acertaram o seu portão.` : '';
    },
    get op() {
      const ag = agiotaAtivo();
      if (!ag) return [];
      return [...saidasPagando(ag),
        { t: 'Implorar por mais prazo', sorte: [
          { p: 0.4, ef: { agiota: { fase: 1 }, forma: -0.15 }, r: `Você ficou quarenta minutos de pé na sala dele. ${ag.nome} concordou com mais um semestre, "o último", e fez você repetir o valor em voz alta.` },
          desfechoSurra(0.42), desfechoParente(0.18)] },
        entregarJogo(0.45),
        { t: 'Denunciar e pedir proteção', sorte: [
          desfechoPolicia(0.5),
          { p: 0.3, ef: { agiota: { fase: 1 }, agiotaRisco: true, forma: -0.25 }, r: `A viatura ficou três noites na sua rua e foi embora por falta de efetivo. Na quarta noite, ${ag.nome} ligou: "Já acabou a brincadeira?"` },
          desfechoParente(0.2)] }
      ];
    } },

  { id: 'agiota-ultimato', raro: true, cat: 'Vida Pessoal', t: 'O último prazo',
    se: () => !!(agiotaAtivo()?.deve > 0),
    get quem() { return agiotaAtivo()?.nome || 'Agiota'; },
    get d() {
      const ag = agiotaAtivo();
      return ag ? `A ligação veio às 3h07. ${ag.nome} não levantou a voz: "São ${agValor(ag.deve)} até sexta, meio-dia. Depois disso eu não quero mais o dinheiro." Ele desligou. Um carro prata passou a noite parado em frente à sua casa, de farol apagado. Alguém pode morrer.` : '';
    },
    get op() {
      const ag = agiotaAtivo();
      if (!ag) return [];
      return [...saidasPagando(ag),
        { t: 'Ignorar o prazo e seguir a vida', sorte: [
          desfechoMorte(0.35), desfechoParente(0.4),
          { p: 0.25, ef: { agiota: { some: true }, forma: 0.05 }, r: `Sexta-feira, meio-dia, e nada aconteceu. No sábado o jornal explicou: ${ag.nome} foi morto na quinta à noite por um rival, na porta de um restaurante. Ninguém herdou o caderno dele.` }] },
        { t: 'Entregar tudo à polícia e se esconder', sorte: [
          desfechoPolicia(0.55), desfechoParente(0.3), desfechoMorte(0.15)] },
        entregarJogo(0.4)
      ];
    } }
);
