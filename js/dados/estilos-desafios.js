// ===== DADOS: ESTILOS DE JOGO E DESAFIOS DE CARREIRA =====
const ESTILOS_JOGO = {
  equilibrado: {
    id: 'equilibrado',
    nome: 'Completo',
    resumo: 'Sem extremos: evolui e joga de forma equilibrada.',
    tag: 'Padrão'
  },
  falta: {
    id: 'falta',
    nome: 'Batedor de Falta',
    resumo: '+14% gols em bola parada e lances especiais de falta no ao vivo.',
    tag: 'Bola parada'
  },
  decisivo: {
    id: 'decisivo',
    nome: 'Decisivo em Finais',
    resumo: 'Cresce em mata-matas e finais (+nota e +participações), oscila um pouco na liga.',
    tag: 'Mata-mata'
  },
  catimbeiro: {
    id: 'catimbeiro',
    nome: 'Catimbeiro',
    resumo: 'Desestabiliza rivais (+força pro time e +mídia), mas leva mais cartões e ganchos.',
    tag: 'Raça & provocação'
  },
  lider: {
    id: 'lider',
    nome: 'Líder Nato',
    resumo: 'Ganha moral no vestiário, acelera idolatria e faz o clube evoluir mais rápido.',
    tag: 'Capitão'
  },
  vidro: {
    id: 'vidro',
    nome: 'Craque de Vidro',
    resumo: 'Evolui mais rápido e joga acima da média, mas tem risco maior de lesão.',
    tag: 'Alto risco'
  }
};

const DESAFIOS = [
  {
    id: 'capixabao_liberta',
    nome: 'Do Capixabão à Libertadores',
    desc: 'Comece num clube do Espírito Santo (Série D) e vença a Libertadores sem trocar de clube.',
    pais: 'BRA',
    forcarCapixabao: true
  },
  {
    id: 'fiel_manto',
    nome: 'Fiel ao Manto',
    desc: 'Jogue pelo menos 10 temporadas e encerre a carreira tendo defendido apenas um clube.'
  },
  {
    id: 'dinheiro_sujo',
    nome: 'Rei do Dinheiro Sujo',
    desc: 'Aceite ao menos 3 esquemas, termine com patrimônio de R$ 50 mi+ e sem ser banido.'
  },
  {
    id: 'andarilho',
    nome: 'Andarilho da Bola',
    desc: 'Conquiste títulos oficiais em pelo menos 3 continentes diferentes (CONMEBOL, UEFA, CONCACAF, AFC).'
  },
  {
    id: 'lenda_absoluta',
    nome: 'Lenda Absoluta',
    desc: 'Vença a Bola de Ouro e a Copa do Mundo na mesma carreira.'
  }
];

const CHAVE_DESAFIOS = 'dtg_desafios_v1';

function desafiosConcluidos() {
  try {
    const raw = localStorage.getItem(CHAVE_DESAFIOS);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function salvarDesafioConcluido(id, meta = {}) {
  const atual = desafiosConcluidos();
  if (atual[id]) return false;
  atual[id] = { em: Date.now(), ...meta };
  try { localStorage.setItem(CHAVE_DESAFIOS, JSON.stringify(atual)); } catch {}
  return true;
}

const normalizarEstilo = v => (ESTILOS_JOGO[v] ? v : 'equilibrado');
const estiloAtual = (e = E) => ESTILOS_JOGO[normalizarEstilo(e?.j?.estilo)];
