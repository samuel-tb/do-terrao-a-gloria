// ===== MOTOR DO JOGO =====
// Só contas e regras, nada de tela. O estado inteiro da carreira fica no objeto E.

let E = null;
const ANO_INICIAL = 2027;

// ---------- ajudantes ----------
const rnd = () => Math.random();
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
const sorteia = lista => lista[Math.floor(rnd() * lista.length)];
const normal = (media = 0, desvio = 1) => media + desvio * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const logistica = x => 1 / (1 + Math.exp(-x));
const soma = (lista, f) => lista.reduce((t, x) => t + f(x), 0);

function poisson(lambda) {
  if (lambda <= 0) return 0;
  const limite = Math.exp(-lambda);
  let k = 0, p = rnd();
  while (p > limite) { k++; p *= rnd(); }
  return k;
}
function binomial(n, p) { let k = 0; for (let i = 0; i < n; i++) if (rnd() < p) k++; return k; }

// sorteia sem repetir, com peso
function sorteiaVarios(lista, qtd, peso = () => 1) {
  const resto = [...lista], saida = [];
  while (resto.length && saida.length < qtd) {
    let r = rnd() * soma(resto, peso), i = 0;
    while (i < resto.length - 1 && (r -= peso(resto[i])) > 0) i++;
    saida.push(resto.splice(i, 1)[0]);
  }
  return saida;
}

function normalizarNacionalidade(valor, fallback = 'BRA') {
  const cand = typeof valor === 'string' ? valor.trim().toUpperCase() : '';
  if (cand && SELECOES[cand]) return cand;
  const fb = typeof fallback === 'string' ? fallback.trim().toUpperCase() : '';
  if (fb && SELECOES[fb]) return fb;
  return SELECOES.BRA ? 'BRA' : Object.keys(SELECOES)[0];
}

function bandeiraDeSelecao(id) {
  const cod = normalizarNacionalidade(id);
  return (typeof IMAGENS !== 'undefined' && IMAGENS?.bandeiras?.[cod]) || null;
}

const lerSelecao = id => {
  const cod = normalizarNacionalidade(id);
  const [nome, f, conf, flag] = SELECOES[cod].split('|');
  return { id: cod, codigo: cod, nome, f: +f, conf, flag, bandeira: bandeiraDeSelecao(cod) };
};

function listarNacionalidades() {
  return Object.keys(SELECOES)
    .map(id => {
      const s = lerSelecao(id);
      return {
        id: s.id,
        codigo: s.id,
        nome: s.nome,
        selecao: s.id,
        bandeira: s.bandeira,
        flag: s.flag,
        conf: s.conf,
        confederacao: s.conf,
        forca: s.f,
        jogavel: !!PAISES[s.id]
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

function nacionalidadeJogador(e = E) {
  const clubePais = e?.clube && e?.clubes?.[e.clube] ? e.clubes[e.clube].pais : null;
  const fallback = e?.paisInicial || e?.paisOrigem || clubePais || 'BRA';
  return normalizarNacionalidade(e?.nacionalidade || e?.j?.nac || e?.j?.nacionalidade, fallback);
}

const selecaoJogador = (e = E) => lerSelecao(nacionalidadeJogador(e));
const clube = id => E.clubes[id];
const meuClube = () => E.clubes[E.clube];
const ligaDe = c => PAISES[c.pais].ligas[c.div];
const ehOvrTravado99 = (j = E?.j) => !!(j && j.ovrTravado99);
const ehSuper99 = (j = E?.j) => !!(j && (j.ovrTravado99 || j.ovr >= 99));
function aplicarOvr(j, novoOvr, maxNormal = 98) {
  if (!j) return 40;
  if (j.ovrTravado99) {
    j.ovr = 99;
    if ((j.pot || 0) < 99) j.pot = 99;
    return 99;
  }
  j.ovr = limitar(novoOvr, 40, maxNormal);
  return j.ovr;
}
const ovr = () => (E?.j?.ovrTravado99 ? 99 : Math.round(E.j.ovr));
const ehGoleiro = () => E.j.pos === 'GOL';

// ---------- reputação de clubes e títulos recentes ----------
const PRESTIGIO_PAIS = {
  ING: 8, ESP: 8, ALE: 6, ITA: 6, FRA: 5,
  POR: 2, HOL: 2, TUR: 1,
  BRA: 1, ARG: 1, COL: -3, URU: -4,
  MEX: -1, EUA: -2,
  ARA: 0, JAP: -3
};

function repBaseClube(c) {
  if (!c) return 50;
  const p = PRESTIGIO_PAIS[c.pais] ?? 0;
  const divPen = c.div === 0 ? 0 : c.div === 1 ? 13 : c.div === 2 ? 20 : 25;
  return Math.round(limitar(46 + ((c.base ?? c.f ?? 68) - 56) * 1.22 + p - divPen, 15, 96));
}

function grauClube(c) {
  const rep = c?.rep != null ? c.rep : repBaseClube(c);
  if (rep >= 85) return { nivel: 5, estrelas: 5, rotuloKey: 'elite_mundial', rotulo: 'Elite Mundial' };
  if (rep >= 72) return { nivel: 4, estrelas: 4, rotuloKey: 'grande_potencia', rotulo: 'Grande Potência' };
  if (rep >= 58) return { nivel: 3, estrelas: 3, rotuloKey: 'tradicional', rotulo: 'Tradicional' };
  if (rep >= 42) return { nivel: 2, estrelas: 2, rotuloKey: 'intermediario', rotulo: 'Intermediário' };
  return { nivel: 1, estrelas: 1, rotuloKey: 'acesso_base', rotulo: 'Acesso / Base' };
}

function titulosUltimos3Anos(c, anoRef = E?.ano || ANO_INICIAL) {
  if (!c || !Array.isArray(c.titulosRecentes)) return [];
  return c.titulosRecentes
    .filter(t => t && t.ano >= anoRef - 3 && t.ano <= anoRef)
    .sort((a, b) => b.ano - a.ano)
    .map(t => ({ ano: t.ano, nome: t.nome, tipo: t.tipo }));
}

function registrarTituloClube(c, ano, nome, tipo) {
  if (!c) return;
  if (!Array.isArray(c.titulosRecentes)) c.titulosRecentes = [];
  if (!c.titulosRecentes.some(t => t.ano === ano && t.nome === nome)) {
    c.titulosRecentes.push({ ano, nome, tipo });
  }
}

function sortearCampeaoHistorico(lista, fator = 0.4) {
  if (!lista.length) return null;
  const maxF = Math.max(...lista.map(c => c.base));
  return sorteiaVarios(lista, 1, c => Math.exp((c.base - maxF) * fator))[0] || lista[0];
}

function semearTitulosIniciais(clubes, anoInicio = ANO_INICIAL) {
  const todos = Object.values(clubes);
  for (let ano = anoInicio - 3; ano <= anoInicio - 1; ano++) {
    // Ligas e copas nacionais
    for (const pais in PAISES) {
      const p = PAISES[pais];
      p.ligas.forEach((lg, div) => {
        const daLiga = todos.filter(c => c.pais === pais && c.div === div);
        const campLiga = sortearCampeaoHistorico(daLiga, div === 0 ? 0.55 : 0.35);
        if (campLiga) registrarTituloClube(campLiga, ano, lg.nome, 'liga');
      });
      const elitePais = todos.filter(c => c.pais === pais && c.div === 0);
      const campCopa = sortearCampeaoHistorico(elitePais, 0.32);
      if (campCopa) registrarTituloClube(campCopa, ano, p.copa, 'copa');
    }

    // Continentais e Intercontinental
    const campA = [];
    for (const cf in CONTINENTAIS) {
      const cc = CONTINENTAIS[cf];
      const daConf = todos.filter(c => PAISES[c.pais].conf === cf && c.div === 0).sort((a, b) => b.base - a.base);
      const topA = daConf.slice(0, Math.min(14, daConf.length));
      const cA = sortearCampeaoHistorico(topA, 0.55);
      if (cA) {
        registrarTituloClube(cA, ano, cc.A, 'continental');
        campA.push(cA);
      }
      if (cc.B) {
        const poolB = daConf.filter(x => x.id !== cA?.id).slice(2, Math.min(18, daConf.length));
        const cB = sortearCampeaoHistorico(poolB.length ? poolB : daConf, 0.35);
        if (cB) registrarTituloClube(cB, ano, cc.B, 'continental');
      }
      if (cc.C) {
        const poolC = daConf.filter(x => x.id !== cA?.id).slice(6, Math.min(24, daConf.length));
        const cC = sortearCampeaoHistorico(poolC.length ? poolC : daConf, 0.25);
        if (cC) registrarTituloClube(cC, ano, cc.C, 'continental');
      }
    }
    const cInter = sortearCampeaoHistorico(campA, 0.55);
    if (cInter) registrarTituloClube(cInter, ano, 'Copa Intercontinental', 'mundial');

    if (ano % 4 === 1) {
      const topMundo = todos.filter(c => c.div === 0).sort((a, b) => b.base - a.base).slice(0, 16);
      const cMundial = sortearCampeaoHistorico(topMundo, 0.55);
      if (cMundial) registrarTituloClube(cMundial, ano, 'Copa do Mundo de Clubes', 'mundial');
    }
  }

  // Ajuste fino da reputação inicial refletindo títulos dos últimos 3 anos
  const pesoTipo = { mundial: 1.8, continental: 1.5, liga: 1.1, copa: 0.6 };
  for (const c of todos) {
    const bonus = Math.min(4, Math.round(soma(c.titulosRecentes, t => pesoTipo[t.tipo] || 0.5)));
    c.rep = Math.round(limitar(c.rep + bonus, 15, 97));
  }
}

// ---------- criação ----------
function criarMundo() {
  const clubes = {};
  for (const pais in PAISES) PAISES[pais].ligas.forEach((liga, div) => liga.clubes.forEach((txt, i) => {
    const [nome, f, c1, c2, uf] = txt.split('|');
    const c = { id: pais + div + '_' + i, nome, f: +f, base: +f, c1, c2, uf, pais, div, rep: 50, titulosRecentes: [] };
    c.rep = repBaseClube(c);
    clubes[c.id] = c;
  }));
  semearTitulosIniciais(clubes, ANO_INICIAL);
  return clubes;
}

const TONS_PELE = ['nd', 'claro', 'pardo', 'negro'];
const normalizarPele = v => (TONS_PELE.includes(v) ? v : 'nd');

function novaCarreira({ nome, nac, nacionalidade, pais, paisOrigem, pos, idade, pele, estilo, desafio }) {
  const falta = { 15: 28, 16: 25, 17: 21, 18: 18, 19: 15, 20: 12, 21: 10, 22: 8, 23: 6.5, 24: 5, 25: 4 };
  const pot = limitar(normal(80, 6.5), 64, 97);
  const desObj = typeof DESAFIOS !== 'undefined' ? DESAFIOS.find(d => d.id === desafio) : null;
  const paisBase = desObj?.pais || (PAISES[pais] ? pais : (PAISES[paisOrigem] ? paisOrigem : 'BRA'));
  const nacCod = normalizarNacionalidade(nacionalidade || nac, paisBase);
  E = {
    v: 2, velocidade: velocidadeAtual(), tempoJogo: tempoJogoAtual(), agenda: null, ano: ANO_INICIAL, fase: 'sorteio', metade: 1, parcial: null,
    fimMotivo: null, motivoFim: null, encerradoPor: null, imprevistoFatal: null,
    remedioUsado: false, historicoBolaDeOuro: [], historicoCopaMundo: [], estrelasRegens: [], elencosMundo: {}, estrelasAposentadas: {}, estrelasUltimoAnoCheck: null,
    rivais: {}, idolatria: {}, exClubes: [], relacaoExClubes: {}, desafiosGanhos: [], esquemasAceitos: 0, leiDoExPendente: null, ultimoResultadoLeiDoEx: null, desafio: desObj ? desObj.id : null,
    clubes: criarMundo(), conti: {}, clube: null, dono: null,
    paisInicial: paisBase, nacionalidade: nacCod,
    contrato: { anos: 0, sal: 0 }, hist: [], titulos: [], resorteios: 1, ofertas: null, decisoes: [], resposta: null, vistos: [], mod: {}, banido: false,
    rep: { vest: 45, tec: 50, mid: 25 },
    j: { nome, nac: nacCod, nacionalidade: nacCod, pele: normalizarPele(pele), estilo: typeof normalizarEstilo === 'function' ? normalizarEstilo(estilo) : 'equilibrado', pos, idade, idadeInicial: idade, pot, ovr: limitar(pot - (falta[idade] ?? 3) + normal(0, 1.5), 44, 86),
      ovrTravado99: false, protocolo99Ano: null, protocolo99Metade: null,
      forma: 0, lesao: 0, fortuna: 0, sujeira: 0, pego: 0, foco: 'tecnica', jogosSel: 0, golsSel: 0, assSel: 0 },
    fin: criarEstadoFinancas()
  };
  definirVagasContinentais(null);
  if (typeof garantirNovidades === 'function') garantirNovidades(E);
  return E;
}

function criarCarreira(dados) {
  return novaCarreira(dados);
}

function garantirEstado(e = E) {
  if (!e) return e;
  if (e.metade !== 1 && e.metade !== 2) e.metade = 1;
  if (!('parcial' in e)) e.parcial = null;
  if (!('agenda' in e)) e.agenda = null;
  // salvamento interrompido: sem agenda não há o que mostrar, então volta para antes do semestre
  if (e.fase === 'agenda' && !e.agenda) e.fase = 'temporada';
  if (e.fase !== 'agenda') e.agenda = null;
  if (e.agenda && e.agenda.st && typeof COMPS_AGENDA !== 'undefined' && typeof criarTotais === 'function') {
    for (const k of COMPS_AGENDA) if (!e.agenda.st[k]) e.agenda.st[k] = criarTotais();
  }
  const fimRef = e.fimMotivo || e.motivoFim || e.encerradoPor || null;
  e.fimMotivo = fimRef;
  e.motivoFim = fimRef;
  e.encerradoPor = fimRef;
  if (!('imprevistoFatal' in e) || (!e.imprevistoFatal && (fimRef?.falecido || fimRef?.fatal))) {
    e.imprevistoFatal = (fimRef?.falecido || fimRef?.fatal) ? fimRef : null;
  }
  const nacCod = nacionalidadeJogador(e);
  e.nacionalidade = nacCod;
  if (e.j && typeof e.j === 'object') {
    e.j.nac = nacCod;
    e.j.nacionalidade = nacCod;
    e.j.pele = normalizarPele(e.j.pele);
    if (typeof e.j.ovrTravado99 !== 'boolean') e.j.ovrTravado99 = false;
    if (!('protocolo99Ano' in e.j)) e.j.protocolo99Ano = null;
    if (!('protocolo99Metade' in e.j)) e.j.protocolo99Metade = null;
    if (e.j.ovrTravado99) {
      e.j.ovr = 99;
      e.j.pot = Math.max(e.j.pot || 99, 99);
    }
  }
  if (typeof e.remedioUsado !== 'boolean') e.remedioUsado = false;
  if (!Array.isArray(e.historicoBolaDeOuro)) e.historicoBolaDeOuro = [];
  if (!Array.isArray(e.historicoCopaMundo)) e.historicoCopaMundo = [];
  if (!Array.isArray(e.estrelasRegens)) e.estrelasRegens = [];
  if (!e.elencosMundo || typeof e.elencosMundo !== 'object' || Array.isArray(e.elencosMundo)) e.elencosMundo = {};
  if (!e.estrelasAposentadas || typeof e.estrelasAposentadas !== 'object' || Array.isArray(e.estrelasAposentadas)) e.estrelasAposentadas = {};
  if (!('estrelasUltimoAnoCheck' in e)) e.estrelasUltimoAnoCheck = null;
  if (e.clubes && typeof e.clubes === 'object') {
    let precisaSemear = false;
    for (const c of Object.values(e.clubes)) {
      if (typeof c.rep !== 'number') c.rep = repBaseClube(c);
      if (!Array.isArray(c.titulosRecentes)) { c.titulosRecentes = []; precisaSemear = true; }
    }
    if (precisaSemear) semearTitulosIniciais(e.clubes, e.ano || ANO_INICIAL);
  }
  if (!e.relacaoExClubes || typeof e.relacaoExClubes !== 'object' || Array.isArray(e.relacaoExClubes)) e.relacaoExClubes = {};
  for (const [nome, rel] of Object.entries(e.relacaoExClubes)) e.relacaoExClubes[nome] = normalizarRelacaoEx(rel, true);
  if (!('ultimoResultadoLeiDoEx' in e)) e.ultimoResultadoLeiDoEx = null;
  if (typeof garantirExtras === 'function') garantirExtras(e);
  if (typeof garantirNovidades === 'function') garantirNovidades(e);
  return e;
}

function salvarEstado() {
  if (typeof salvar === 'function') salvar();
}

// três clubes modestos do país escolhido
function sortearClubesIniciais() {
  const desObj = typeof DESAFIOS !== 'undefined' ? DESAFIOS.find(d => d.id === E.desafio) : null;
  let doPais = Object.values(E.clubes).filter(c => c.pais === E.paisInicial).sort((a, b) => a.f - b.f);
  if (desObj?.forcarCapixabao) {
    const capixabas = doPais.filter(c => c.uf === 'ES' && c.div === 3);
    if (capixabas.length >= 3) doPais = capixabas;
  }
  const teto = E.j.ovr + 7;
  let fracos = desObj?.forcarCapixabao ? doPais : doPais.filter(c => c.f <= teto && c.f >= E.j.ovr - 4);
  if (fracos.length < 6) fracos = doPais.slice(0, Math.max(6, Math.ceil(doPais.length / 3)));
  E.ofertas = sorteiaVarios(fracos, 3).map(c => ({
    tipo: 'inicio',
    clube: c.id,
    anos: 3,
    sal: salarioEm(c),
    clubeRep: c.rep,
    titulos3Anos: titulosUltimos3Anos(c, E.ano),
    grau: grauClube(c),
    arabeMilionaria: false
  }));
  return E.ofertas;
}

// ---------- dinheiro ----------
function salarioEm(c) { // por mês, em reais
  const base = 2600 * Math.exp((E.j.ovr - 50) * 0.158);
  const s = base * PAISES[c.pais].sal * Math.exp((c.f - E.j.ovr) * 0.035) * (0.88 + rnd() * 0.28);
  const casa = 10 ** Math.max(2, Math.floor(Math.log10(s)) - 1);
  return Math.max(1600, Math.round(s / casa) * casa);
}
function valorDeMercado() { // em euros
  const i = E.j.idade;
  const fator = i <= 20 ? 1.5 : i <= 24 ? 1.35 : i <= 27 ? 1.1 : i <= 29 ? 0.85 : i <= 31 ? 0.5 : i <= 33 ? 0.25 : 0.1;
  const v = 45000 * Math.exp((E.j.ovr - 50) * 0.187) * fator;
  const casa = 10 ** Math.max(3, Math.floor(Math.log10(v)) - 1);
  return Math.round(v / casa) * casa;
}

// ---------- espaço no elenco ----------
// Chance de estar em campo em um jogo: overall do jogador contra o nível do clube.
function chanceDeJogar(c = meuClube()) {
  if (ehSuper99(E.j)) {
    const modJogar = c.id === E.clube ? (E.mod.jogar || 0) : 0;
    return limitar(0.98 + Math.min(0, modJogar * 0.12), 0.92, 0.99);
  }
  const jovem = E.j.idade <= 20 ? 0.25 : 0;
  return limitar(logistica((E.j.ovr - c.f + 2.4) / 2.5 + E.j.forma + jovem + (c.id === E.clube ? (E.rep.tec - 50) * 0.022 + (E.mod.jogar || 0) : 0)), 0.01, 0.96);
}
function situacaoNoElenco(p, dif = 0) {
  if (p < 0.1) return 'Não relacionado';
  if (p < 0.32) return 'Reserva';
  if (p < 0.58) return 'Rotação';
  if (dif >= 5) return 'Craque do time';
  return 'Titular';
}

function arredondar(v) { const casa = 10 ** Math.max(3, Math.floor(Math.log10(v)) - 1); return Math.round(v / casa) * casa; }

// ---------- relação com ex-clubes (Lei do Ex / veto / reconquista) ----------
function normalizarRelacaoEx(rel, manterRef = false) {
  const r = rel && typeof rel === 'object' && !Array.isArray(rel) ? rel : {};
  const meta = Math.max(1, Math.round(Number(r.metaReconquista) || 3));
  const norm = {
    moral: limitar(Math.round(Number(r.moral) || 0), -100, 100),
    vetado: !!r.vetado,
    pontosReconquista: limitar(Math.round(Number(r.pontosReconquista) || 0), 0, meta),
    metaReconquista: meta,
    motivo: typeof r.motivo === 'string' ? r.motivo : '',
    ultimoAto: typeof r.ultimoAto === 'string' ? r.ultimoAto : '',
    cooldownAno: Math.round(Number(r.cooldownAno) || 0)
  };
  return manterRef && rel && typeof rel === 'object' && !Array.isArray(rel) ? Object.assign(rel, norm) : norm;
}

function obterRelacaoExClube(nomeClube, criar = false, e = E) {
  if (!e || !nomeClube) return null;
  if (!e.relacaoExClubes || typeof e.relacaoExClubes !== 'object' || Array.isArray(e.relacaoExClubes)) e.relacaoExClubes = {};
  if (!e.relacaoExClubes[nomeClube]) {
    if (!criar) return null;
    e.relacaoExClubes[nomeClube] = normalizarRelacaoEx(null);
  } else {
    e.relacaoExClubes[nomeClube] = normalizarRelacaoEx(e.relacaoExClubes[nomeClube], true);
  }
  return e.relacaoExClubes[nomeClube];
}

function clubeEstaVetado(nomeOuClube, e = E) {
  const nome = typeof nomeOuClube === 'string' ? nomeOuClube : nomeOuClube?.nome;
  return !!(e && nome && e.relacaoExClubes?.[nome]?.vetado);
}

function listarExClubesVetados(e = E) {
  if (!e || !e.relacaoExClubes) return [];
  const atual = e.clube && e.clubes?.[e.clube] ? e.clubes[e.clube].nome : null;
  return Object.entries(e.relacaoExClubes)
    .filter(([nome, rel]) => rel?.vetado && nome !== atual)
    .map(([nome, rel]) => ({ nome, ...normalizarRelacaoEx(rel) }))
    .sort((a, b) => a.moral - b.moral || a.nome.localeCompare(b.nome, 'pt-BR'));
}

function listarRelacoesExClubes(e = E) {
  if (!e || !e.relacaoExClubes) return [];
  const atual = e.clube && e.clubes?.[e.clube] ? e.clubes[e.clube].nome : null;
  return Object.entries(e.relacaoExClubes)
    .filter(([nome, rel]) => nome !== atual && rel && (rel.vetado || rel.moral !== 0 || rel.ultimoAto))
    .map(([nome, rel]) => ({ nome, ...normalizarRelacaoEx(rel) }))
    .sort((a, b) => Number(b.vetado) - Number(a.vetado) || a.moral - b.moral);
}
