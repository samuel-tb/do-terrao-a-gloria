// ===== DADOS: ENTREVISTAS COLETIVAS PÓS-JOGO =====
// Estrutura de perguntas, opções e efeitos; textos traduzidos via i18n (ent.<ctx>.*).

const ENTREVISTA_REPORTERES = [
  { nome: 'Mauro Betingue', veiculo: 'Arena TV' },
  { nome: 'Clara Vasconcelos', veiculo: 'Esporte Total' },
  { nome: 'Renato Prado Jr.', veiculo: 'Rádio Bola Cheia' },
  { nome: 'Tati Motta', veiculo: 'Portal Arquibancada' },
  { nome: 'André Lemos', veiculo: 'Canal Resenha FC' },
  { nome: 'Lucas Nogueira', veiculo: 'Jornal Lance Livre' },
  { nome: 'Bia Cavalcanti', veiculo: 'Rede Camisa 10' },
  { nome: 'Fábio Sormani Jr.', veiculo: 'Mesa Redonda FM' }
];

function _entKeys(ctx, est, tipo, n) {
  return Array.from({ length: n }, (_, i) => (est ? `ent.${ctx}.${est}.${tipo}.${i}` : `ent.${ctx}.${tipo}.${i}`));
}

function _entOp(ctx, estilo, efeitos, multaChance) {
  return {
    estilo,
    rotulo: `ent.${ctx}.${estilo}.rot`,
    dica: `ent.${ctx}.${estilo}.dic`,
    efeitos,
    multaChance,
    frases: _entKeys(ctx, estilo, 'f', 4),
    posts: _entKeys(ctx, estilo, 't', 3)
  };
}

const BANCO_ENTREVISTAS = {
  vitoria: {
    perguntas: _entKeys('vitoria', null, 'p', 5),
    opcoes: [
      _entOp('vitoria', 'humilde', { vest: 3, tec: 3, mid: 1 }, 0),
      _entOp('vitoria', 'sincerao', { vest: -1, tec: 1, mid: 5 }, 0.1),
      _entOp('vitoria', 'marrento', { vest: -2, tec: -3, mid: 8 }, 0.2)
    ]
  },
  goleada_show: {
    perguntas: _entKeys('goleada_show', null, 'p', 5),
    opcoes: [
      _entOp('goleada_show', 'humilde', { vest: 4, tec: 3, mid: 2 }, 0),
      _entOp('goleada_show', 'sincerao', { vest: 1, tec: 0, mid: 6 }, 0.15),
      _entOp('goleada_show', 'marrento', { vest: -2, tec: -4, mid: 9 }, 0.25)
    ]
  },
  empate: {
    perguntas: _entKeys('empate', null, 'p', 5),
    opcoes: [
      _entOp('empate', 'humilde', { vest: 3, tec: 2, mid: 1 }, 0),
      _entOp('empate', 'sincerao', { vest: -2, tec: -1, mid: 5 }, 0.25),
      _entOp('empate', 'marrento', { vest: -1, tec: -3, mid: 7 }, 0.3)
    ]
  },
  derrota: {
    perguntas: _entKeys('derrota', null, 'p', 5),
    opcoes: [
      _entOp('derrota', 'humilde', { vest: 3, tec: 3, mid: 1 }, 0),
      _entOp('derrota', 'sincerao', { vest: -3, tec: -2, mid: 6 }, 0.5),
      _entOp('derrota', 'marrento', { vest: 0, tec: -2, mid: 7 }, 0.25)
    ]
  },
  goleada_sofrida: {
    perguntas: _entKeys('goleada_sofrida', null, 'p', 5),
    opcoes: [
      _entOp('goleada_sofrida', 'humilde', { vest: 3, tec: 3, mid: 1 }, 0),
      _entOp('goleada_sofrida', 'sincerao', { vest: -4, tec: -3, mid: 7 }, 0.55),
      _entOp('goleada_sofrida', 'marrento', { vest: -1, tec: -3, mid: 8 }, 0.35)
    ]
  },
  expulsao: {
    perguntas: _entKeys('expulsao', null, 'p', 5),
    opcoes: [
      _entOp('expulsao', 'humilde', { vest: 4, tec: 3, mid: 1 }, 0),
      _entOp('expulsao', 'sincerao', { vest: -1, tec: -2, mid: 7 }, 0.65),
      _entOp('expulsao', 'marrento', { vest: -2, tec: -4, mid: 8 }, 0.6)
    ]
  }
};
