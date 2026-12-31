// ===== DADOS: ZOEIRA & BASTIDORES (PAGODE, VESTIÁRIO, EMPRESÁRIO 171 & CPI) =====
// Textos exibidos ao jogador resolvidos via i18n (zb.cat.* e zb.ev.*).

const ZOEIRA_CATEGORIAS = {
  pagode: { id: 'pagode', nome: 'zb.cat.pagode.nome', cracha: 'zb.cat.pagode.cracha', icone: '', cor: '#c98f06' },
  vestiario: { id: 'vestiario', nome: 'zb.cat.vestiario.nome', cracha: 'zb.cat.vestiario.cracha', icone: '', cor: '#b41f28' },
  empresario: { id: 'empresario', nome: 'zb.cat.empresario.nome', cracha: 'zb.cat.empresario.cracha', icone: '', cor: '#562c8f' },
  cpi: { id: 'cpi', nome: 'zb.cat.cpi.nome', cracha: 'zb.cat.cpi.cracha', icone: '', cor: '#b41f28' }
};

const ZOEIRA_TECNICOS_NOVOS = [
  'Prof. Vanderlei "Pofexô" Mourão', 'Lisca "Doido" Vasconcelos', 'Celso "Retranca" Bastos',
  'Mister Tiago Portela', 'Guto "Gordiola" Nogueira', 'Dorivaldo Paixão',
  'Argel "Faca nos Dentes" Fucks Jr.', 'Renato "Portaluppi" Gaúcho Fake'
];

const ZOEIRA_CASAS_BETS = [
  'TigrinhoBet 777', 'PixRelâmpago Bet', 'UrubuDoPix Sports', 'FortunaCerta Bet', 'VárzeaBet VIP'
];

const ZOEIRA_ENERGETICOS = [
  'Trovão X-Treme 5000', 'Gás de Bateria Energy', 'Mula Sem Cabeça Drink',
  'TurboBomba Zero Açúcar', 'Raio-Z Energético Raiz'
];

const ZOEIRA_EVENTOS = {
  pagode_vespera: {
    id: 'pagode_vespera',
    categoria: 'pagode',
    titulo: 'zb.ev.pagode_vespera.tit',
    quem: 'zb.ev.pagode_vespera.quem',
    texto: 'zb.ev.pagode_vespera.txt',
    opcoes: [
      {
        id: 'ir_pagode',
        rotulo: 'zb.ev.pagode_vespera.ir_pagode.rot',
        dica: 'zb.ev.pagode_vespera.ir_pagode.dic',
        tom: 'marrento',
        efeitos: { vest: 7, mid: 3 },
        ressaca: true,
        consequencia: 'zb.ev.pagode_vespera.ir_pagode.cons',
        post: {
          categoria: 'jogador', subtipo: 'fofoca', grupoPerfil: 'fofoca', destaque: true, escala: 1.8,
          midiaTipo: 'paparazzi', midiaVariante: 'noite', midiaModo: 'video',
          texto: 'zb.ev.pagode_vespera.ir_pagode.post'
        }
      },
      {
        id: 'ficar_casa',
        rotulo: 'zb.ev.pagode_vespera.ficar_casa.rot',
        dica: 'zb.ev.pagode_vespera.ficar_casa.dic',
        tom: 'humilde',
        efeitos: { forma: 0.45, vest: -3, tec: 2 },
        ressaca: false,
        consequencia: 'zb.ev.pagode_vespera.ficar_casa.cons',
        post: {
          categoria: 'jogador', subtipo: 'elogio', grupoPerfil: 'jornalista', destaque: false, escala: 1.0,
          texto: 'zb.ev.pagode_vespera.ficar_casa.post'
        }
      }
    ]
  },

  derrubar_tecnico: {
    id: 'derrubar_tecnico',
    categoria: 'vestiario',
    titulo: 'zb.ev.derrubar_tecnico.tit',
    quem: 'zb.ev.derrubar_tecnico.quem',
    texto: 'zb.ev.derrubar_tecnico.txt',
    opcoes: [
      {
        id: 'corpo_mole',
        rotulo: 'zb.ev.derrubar_tecnico.corpo_mole.rot',
        dica: 'zb.ev.derrubar_tecnico.corpo_mole.dic',
        tom: 'marrento',
        efeitos: { vest: 8 },
        derrubarTecnico: true,
        chanceVazar: 0.55,
        consequencia: 'zb.ev.derrubar_tecnico.corpo_mole.cons',
        consequenciaVazou: 'zb.ev.derrubar_tecnico.corpo_mole.consVaz',
        postVazou: {
          categoria: 'clube', subtipo: 'fofoca', grupoPerfil: 'fofoca', destaque: true, escala: 1.7,
          midiaTipo: 'vestiario', midiaVariante: 'clima',
          texto: 'zb.ev.derrubar_tecnico.corpo_mole.postVaz'
        },
        postLimpo: {
          categoria: 'clube', subtipo: 'clube', grupoPerfil: 'jornalista', destaque: true, escala: 1.3,
          texto: 'zb.ev.derrubar_tecnico.corpo_mole.postLimpo'
        }
      },
      {
        id: 'bancar_tecnico',
        rotulo: 'zb.ev.derrubar_tecnico.bancar_tecnico.rot',
        dica: 'zb.ev.derrubar_tecnico.bancar_tecnico.dic',
        tom: 'sincerao',
        efeitos: { tec: 14, vest: -8, mid: 2 },
        consequencia: 'zb.ev.derrubar_tecnico.bancar_tecnico.cons',
        post: {
          categoria: 'clube', subtipo: 'clube', grupoPerfil: 'jornalista', destaque: false, escala: 1.15,
          texto: 'zb.ev.derrubar_tecnico.bancar_tecnico.post'
        }
      },
      {
        id: 'chamar_responsa',
        rotulo: 'zb.ev.derrubar_tecnico.chamar_responsa.rot',
        dica: 'zb.ev.derrubar_tecnico.chamar_responsa.dic',
        tom: 'humilde',
        capitaoEspecial: true,
        efeitosCapitao: { vest: 10, tec: 10, idolatria: 8, mid: 5 },
        efeitosComum: { vest: 4, tec: 4, idolatria: 2 },
        consequenciaCapitao: 'zb.ev.derrubar_tecnico.chamar_responsa.consCap',
        consequenciaComum: 'zb.ev.derrubar_tecnico.chamar_responsa.consCom',
        postCapitao: {
          categoria: 'clube', subtipo: 'elogio', grupoPerfil: 'torcedor', destaque: true, escala: 1.6,
          texto: 'zb.ev.derrubar_tecnico.chamar_responsa.postCap'
        },
        postComum: {
          categoria: 'clube', subtipo: 'elogio', grupoPerfil: 'torcedor', destaque: false, escala: 1.1,
          texto: 'zb.ev.derrubar_tecnico.chamar_responsa.postCom'
        }
      }
    ]
  },

  publi_bets: {
    id: 'publi_bets',
    categoria: 'empresario',
    titulo: 'zb.ev.publi_bets.tit',
    quem: 'zb.ev.publi_bets.quem',
    texto: 'zb.ev.publi_bets.txt',
    opcoes: [
      {
        id: 'aceitar_bets',
        rotulo: 'zb.ev.publi_bets.aceitar_bets.rot',
        dica: 'zb.ev.publi_bets.aceitar_bets.dic',
        tom: 'marrento',
        efeitos: { mid: -5, sujeira: 2 },
        pagaValor: true,
        esquema: true,
        consequencia: 'zb.ev.publi_bets.aceitar_bets.cons',
        post: {
          categoria: 'jogador', subtipo: 'corneta', grupoPerfil: 'corneteiro', destaque: true, escala: 1.6,
          midiaTipo: 'manchete', midiaVariante: 'redes',
          texto: 'zb.ev.publi_bets.aceitar_bets.post'
        }
      },
      {
        id: 'recusar_bets',
        rotulo: 'zb.ev.publi_bets.recusar_bets.rot',
        dica: 'zb.ev.publi_bets.recusar_bets.dic',
        tom: 'humilde',
        efeitos: { mid: 3, forma: 0.1 },
        consequencia: 'zb.ev.publi_bets.recusar_bets.cons',
        post: {
          categoria: 'jogador', subtipo: 'elogio', grupoPerfil: 'jornalista', destaque: false, escala: 0.9,
          texto: 'zb.ev.publi_bets.recusar_bets.post'
        }
      }
    ]
  },

  publi_energetico: {
    id: 'publi_energetico',
    categoria: 'empresario',
    titulo: 'zb.ev.publi_energetico.tit',
    quem: 'zb.ev.publi_energetico.quem',
    texto: 'zb.ev.publi_energetico.txt',
    opcoes: [
      {
        id: 'aceitar_energetico',
        rotulo: 'zb.ev.publi_energetico.aceitar_energetico.rot',
        dica: 'zb.ev.publi_energetico.aceitar_energetico.dic',
        tom: 'sincerao',
        efeitos: { sujeira: 1 },
        pagaValor: true,
        chanceMeme: 0.55,
        consequenciaMeme: 'zb.ev.publi_energetico.aceitar_energetico.consMeme',
        consequenciaOk: 'zb.ev.publi_energetico.aceitar_energetico.consOk',
        postMeme: {
          categoria: 'jogador', subtipo: 'fofoca', grupoPerfil: 'corneteiro', destaque: true, escala: 1.5,
          texto: 'zb.ev.publi_energetico.aceitar_energetico.postMeme'
        },
        postOk: {
          categoria: 'jogador', subtipo: 'fofoca', grupoPerfil: 'torcedor', destaque: false, escala: 1.0,
          texto: 'zb.ev.publi_energetico.aceitar_energetico.postOk'
        }
      },
      {
        id: 'recusar_energetico',
        rotulo: 'zb.ev.publi_energetico.recusar_energetico.rot',
        dica: 'zb.ev.publi_energetico.recusar_energetico.dic',
        tom: 'humilde',
        efeitos: { tec: 2, forma: 0.08 },
        consequencia: 'zb.ev.publi_energetico.recusar_energetico.cons',
        post: null
      }
    ]
  },

  esquema_amarelo: {
    id: 'esquema_amarelo',
    categoria: 'empresario',
    titulo: 'zb.ev.esquema_amarelo.tit',
    quem: 'zb.ev.esquema_amarelo.quem',
    texto: 'zb.ev.esquema_amarelo.txt',
    opcoes: [
      {
        id: 'aceitar_amarelo',
        rotulo: 'zb.ev.esquema_amarelo.aceitar_amarelo.rot',
        dica: 'zb.ev.esquema_amarelo.aceitar_amarelo.dic',
        tom: 'marrento',
        efeitos: { sujeira: 1 },
        ativaEsquemaAmarelo: true,
        consequencia: 'zb.ev.esquema_amarelo.aceitar_amarelo.cons',
        post: null
      },
      {
        id: 'recusar_amarelo',
        rotulo: 'zb.ev.esquema_amarelo.recusar_amarelo.rot',
        dica: 'zb.ev.esquema_amarelo.recusar_amarelo.dic',
        tom: 'humilde',
        efeitos: { forma: 0.12, tec: 2 },
        consequencia: 'zb.ev.esquema_amarelo.recusar_amarelo.cons',
        post: null
      }
    ]
  },

  cpi_futebol: {
    id: 'cpi_futebol',
    categoria: 'cpi',
    titulo: 'zb.ev.cpi_futebol.tit',
    quem: 'zb.ev.cpi_futebol.quem',
    texto: 'zb.ev.cpi_futebol.txt',
    opcoes: [
      {
        id: 'advogado_caro',
        rotulo: 'zb.ev.cpi_futebol.advogado_caro.rot',
        dica: 'zb.ev.cpi_futebol.advogado_caro.dic',
        tom: 'sincerao',
        cpiTipo: 'advogado',
        consequencia: 'zb.ev.cpi_futebol.advogado_caro.cons',
        post: {
          categoria: 'jogador', subtipo: 'fofoca', grupoPerfil: 'jornalista', destaque: true, escala: 2.0,
          midiaTipo: 'manchete', midiaVariante: 'escandalo',
          texto: 'zb.ev.cpi_futebol.advogado_caro.post'
        }
      },
      {
        id: 'enfrentar_cpi',
        rotulo: 'zb.ev.cpi_futebol.enfrentar_cpi.rot',
        dica: 'zb.ev.cpi_futebol.enfrentar_cpi.dic',
        tom: 'marrento',
        cpiTipo: 'padrao',
        consequencia: 'zb.ev.cpi_futebol.enfrentar_cpi.cons',
        post: {
          categoria: 'jogador', subtipo: 'corneta', grupoPerfil: 'jornalista', destaque: true, escala: 2.3,
          midiaTipo: 'manchete', midiaVariante: 'escandalo',
          texto: 'zb.ev.cpi_futebol.enfrentar_cpi.post'
        }
      }
    ]
  }
};
