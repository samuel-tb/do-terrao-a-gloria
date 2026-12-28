// ===== MOTOR: PRÊMIOS INDIVIDUAIS E BOLA DE OURO =====
// ---------- prêmios individuais ----------
function premiosIndividuais({ c, liga, pais, conf, lLiga, t, nota, pos, craqueConti, venceuA, nivelLiga }) {
  const j = E.j, br = c.pais === 'BRA', elite = c.div === 0, g = ehGoleiro();
  const frequente = lLiga.jogos >= liga.jogos * 0.55;

  let artilheiro = false;
  if (!g && lLiga.gols >= Math.max(8, normal(liga.artilheiro, 2.8))) { artilheiro = true; titulo(`Artilheiro: ${liga.nome}`, 'chuteira', true); }
  if (!g && elite && lLiga.ass >= Math.max(8, normal(14, 1.8))) titulo(`Líder de assistências: ${liga.nome}`, 'placa', true);
  if (g && elite && frequente && lLiga.sg >= Math.max(10, normal(liga.jogos * 0.45, 1.6))) titulo(`Luva de Ouro: ${liga.nome}`, 'luva', true);
  if (elite && frequente) {
    const merito = nota + (pos <= 4 ? 0.12 : 0) + (pos === 1 ? 0.15 : 0) + (E.rep.mid - 50) * 0.002;
    if (merito > normal(7.55, 0.12)) titulo(pais.time, 'placa', true);
    if (merito + (artilheiro ? 0.2 : 0) > normal(8.05, 0.14)) titulo(pais.jogador, 'bola', true);
    if (j.idade <= 21 && nota > normal(7.2, 0.15)) titulo(`Revelação: ${liga.nome}`, 'estrela', true);
  }
  if (!g && pais.conf === 'UEFA' && elite && lLiga.gols >= Math.max(25, normal(34, 3))) titulo('Chuteira de Ouro Europeia', 'chuteira', true);
  if (craqueConti && craqueConti.jogos >= 6 && nota > normal(7.7, 0.2)) titulo(pais.conf === 'CONMEBOL' ? 'Craque da Libertadores' : conf.craque, 'bola', true);
  if (pais.conf === 'CONMEBOL' && elite && nota + (venceuA ? 0.35 : 0) > normal(8.15, 0.15)) titulo('Rei da América', 'bola', true);
  if (pais.conf === 'UEFA' && elite && j.idade <= 21 && j.ovr >= 79 && nota > normal(7.35, 0.15)) titulo('Golden Boy', 'estrela', true);
  if (!g && t.gols && elite && rnd() < t.gols * 0.0009 * (j.ovr / 75)) titulo('Prêmio Puskás (gol mais bonito do ano)', 'placa', true);

  // Corrida da Bola de Ouro: guarda a pontuação, que é decidida depois da seleção
  const nivelMundo = (nivelLiga - 77) * 0.5 + (pais.conf === 'UEFA' ? 0 : -4);
  const bonusSuper99 = ehSuper99(j) ? 4.5 : 0;
  E.corrida = (j.ovr - 84) * 1.15 + (nota - 7.2) * 5 + (g ? t.sg * 0.12 : (t.gols + t.ass * 0.6) * 0.13 * (['CA', 'PE', 'PD', 'MEI'].includes(j.pos) ? 1 : 1.9)) + nivelMundo + (venceuA && pais.conf === 'UEFA' ? 5 : 0) + (pos === 1 ? 2 : 0) - (t.jogos < 25 ? 12 : 0) + (E.rep.mid - 60) * 0.03 + bonusSuper99;
}

// ---------- vencedores nomeados, aposentadoria de estrelas reais e regens culturais ----------
function normalizarNomeEstrela(nome) {
  return String(nome || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function atualizarAposentadoriasEstrelas(ano) {
  if (!E.estrelasAposentadas || typeof E.estrelasAposentadas !== 'object' || Array.isArray(E.estrelasAposentadas)) {
    E.estrelasAposentadas = {};
  }
  if (!Array.isArray(E.estrelasRegens)) E.estrelasRegens = [];

  const inicio = E.estrelasUltimoAnoCheck != null ? E.estrelasUltimoAnoCheck + 1 : ano;
  if (inicio > ano) return;

  const chancePorIdade = idd => {
    if (idd >= 38) return 1;
    if (idd === 37) return 0.72;
    if (idd === 36) return 0.48;
    if (idd === 35) return 0.30;
    if (idd === 34) return 0.18;
    if (idd === 33) return 0.08;
    return 0;
  };

  for (let a = inicio; a <= ano; a++) {
    for (const s of [...ESTRELAS_MUNDIAIS, ...E.estrelasRegens]) {
      if (E.estrelasAposentadas[s.nome] || s.aposentadoAno) continue;
      const idd = a - s.nasc;
      const pApos = chancePorIdade(idd);
      if (pApos > 0 && rnd() < pApos) {
        E.estrelasAposentadas[s.nome] = a;
        if (s.regen) s.aposentadoAno = a;
      }
    }
  }
  E.estrelasUltimoAnoCheck = ano;
}

function gerarNomeRegenParaPais(pais, ano) {
  const banco = BANCO_NOMES_REGENS[pais] || (typeof REGENS_NOMES !== 'undefined' && REGENS_NOMES[pais]) || BANCO_NOMES_REGENS.ESP;
  if (typeof NOMES_CULTURA_POP !== 'undefined' && NOMES_CULTURA_POP) {
    // Nomes de cultura pop (filmes, animes, séries, games, lendas): 4% no início, até 35% no futuro
    const anos = Math.max(0, ano - ANO_INICIAL);
    if (rnd() < limitar(0.04 + anos * 0.0175, 0.04, 0.35)) {
      const pref = (typeof PREFERENCIA_CULTURA_POP !== 'undefined' && PREFERENCIA_CULTURA_POP[pais]) || {};
      const cats = Object.keys(NOMES_CULTURA_POP).filter(k => Array.isArray(NOMES_CULTURA_POP[k]) && NOMES_CULTURA_POP[k].length);
      const pesos = cats.map(k => Math.max(0, pref[k] != null ? pref[k] : 1));
      let r = rnd() * pesos.reduce((a, b) => a + b, 0), cat = cats[cats.length - 1];
      for (let i = 0; i < cats.length; i++) { r -= pesos[i]; if (r < 0) { cat = cats[i]; break; } }
      let lista = NOMES_CULTURA_POP[cat] || [];
      if (pais === 'BRA' && cat === 'animes' && typeof BRA_NOMES_ANIME !== 'undefined') lista = [...new Set([...lista, ...BRA_NOMES_ANIME])];
      const sobrenomes = (pais === 'BRA' && typeof BRA_SOBRENOMES !== 'undefined') ? BRA_SOBRENOMES
        : ((banco && banco.s && banco.s.length) ? banco.s : BANCO_NOMES_REGENS.ESP.s);
      if (lista.length) return `${sorteia(lista)} ${sorteia(sobrenomes)}`;
    }
    return `${sorteia(banco.p)} ${sorteia(banco.s)}`;
  }
  if (pais === 'BRA') {
    const anosFuturo = Math.max(0, ano - ANO_INICIAL);
    const chanceAnime = limitar(0.08 + anosFuturo * 0.022, 0.08, 0.45);
    if (rnd() < chanceAnime) {
      return `${sorteia(BRA_NOMES_ANIME)} ${sorteia(BRA_SOBRENOMES)}`;
    }
  }
  return `${sorteia(banco.p)} ${sorteia(banco.s)}`;
}

function gerarCraqueRegen(ano, nomesUsadosNorm) {
  const paisesDisp = Object.keys(BANCO_NOMES_REGENS).filter(p => SELECOES[p]);
  const escolherPais = () => sorteiaVarios(paisesDisp, 1, p => PESOS_PAIS_REGEN[p] || 1.5)[0] || 'BRA';

  let pais = escolherPais();
  let nome = gerarNomeRegenParaPais(pais, ano);
  for (let t = 0; t < 30 && nomesUsadosNorm.has(normalizarNomeEstrela(nome)); t++) {
    if (t === 15) pais = escolherPais();
    nome = gerarNomeRegenParaPais(pais, ano);
  }
  if (nomesUsadosNorm.has(normalizarNomeEstrela(nome))) {
    const banco = BANCO_NOMES_REGENS[pais] || BANCO_NOMES_REGENS.BRA;
    nome = `${nome} ${sorteia(banco.s)}`;
  }

  const elite = Object.values(E.clubes)
    .filter(x => x.div === 0 && (PAISES[x.pais].conf === 'UEFA' || x.rep >= 75))
    .sort((a, b) => b.rep - a.rep)
    .slice(0, 28);
  const cl = sorteiaVarios(elite.length ? elite : Object.values(E.clubes), 1, x => Math.exp((x.rep - 75) * 0.16))[0];
  return {
    nome,
    pais,
    nasc: ano - (18 + Math.floor(rnd() * 4)),
    clube: cl ? cl.nome : 'Real Madrid',
    forca: 86 + Math.floor(rnd() * 8),
    regen: true
  };
}

function resolverClubeEstrela(estrela) {
  const todos = Object.values(E.clubes);
  const exato = todos.find(x => x.nome === estrela.clube);
  if (exato) return exato;
  const top = todos.filter(x => x.div === 0).sort((a, b) => b.rep - a.rep).slice(0, 14);
  return sorteia(top.length ? top : todos);
}

// ---------- Bola de Ouro: viés dos votantes (crítica social) ----------
// Redutor nos votos para latino-americanos e negros; franceses ficam isentos.
const BDO_SELECOES_LATINAS = new Set(['BRA', 'ARG', 'URU', 'COL', 'EQU', 'PAR', 'CHI', 'PER', 'VEN', 'BOL', 'MEX']);
const BDO_VIES_LATINO = 0.12, BDO_VIES_NEGRO = 0.13, BDO_VIES_MAX = 0.25;
function fatorViesBolaDeOuro(pais, pele) {
  if (pais === 'FRA') return 0;
  let f = 0;
  if (BDO_SELECOES_LATINAS.has(pais)) f += BDO_VIES_LATINO;
  if (pele === 'negro') f += BDO_VIES_NEGRO;
  return Math.min(f, BDO_VIES_MAX);
}
const posicaoBolaDeOuro = (pts, rivais) => {
  const p = pts >= rivais ? 1 : Math.floor((rivais - pts) * 1.45) + 2;
  return (p >= 1 && p <= 30) ? p : null;
};

function montarPodioBolaDeOuro(lugarJogador, titulosClubesAno = [], lugarSemVies = null) {
  if (!Array.isArray(E.estrelasRegens)) E.estrelasRegens = [];
  if (!Array.isArray(E.historicoBolaDeOuro)) E.historicoBolaDeOuro = [];

  const ano = E.ano;
  atualizarAposentadoriasEstrelas(ano);

  const nomeJogadorNorm = normalizarNomeEstrela(E.j.nome);
  const nomesUsadosNorm = new Set([
    nomeJogadorNorm,
    ...ESTRELAS_MUNDIAIS.map(x => normalizarNomeEstrela(x.nome)),
    ...E.estrelasRegens.map(x => normalizarNomeEstrela(x.nome))
  ]);

  const ativos = () => {
    const vistos = new Set();
    return [...ESTRELAS_MUNDIAIS, ...E.estrelasRegens].filter(s => {
      if (E.estrelasAposentadas[s.nome] || s.aposentadoAno) return false;
      const idd = ano - s.nasc;
      if (idd < 18 || idd > 38) return false;
      const norm = normalizarNomeEstrela(s.nome);
      if (!norm || norm === nomeJogadorNorm || vistos.has(norm)) return false;
      vistos.add(norm);
      return true;
    });
  };

  let pool = ativos();
  let guarda = 0;
  while (
    (pool.filter(s => (ano - s.nasc) >= 19 && (ano - s.nasc) <= 32).length < 20 || pool.length < 30) &&
    guarda < 60
  ) {
    guarda++;
    const novo = gerarCraqueRegen(ano, nomesUsadosNorm);
    nomesUsadosNorm.add(normalizarNomeEstrela(novo.nome));
    E.estrelasRegens.push(novo);
    pool = ativos();
  }

  // Mapa de peso de conquistas por clube no ano para dar protagonismo aos campeões
  // As 3 taças preliminares da Intercontinental têm peso reduzido para não inflamarem a corrida frente à taça principal.
  const TACAS_INTER_PRE = new Set(['Copa África-Ásia-Pacífico', 'Dérbi das Américas', 'Copa Challenger']);
  const pesoTituloBdo = tc => {
    if (!tc) return 0;
    if (tc.tipo === 'inter_pre' || TACAS_INTER_PRE.has(tc.nome)) return 0.35;
    if (tc.tipo === 'supercopa') return 0.4;
    if (tc.tipo === 'mundial') return 3.5;
    if (tc.tipo === 'continental') return 4.2;
    if (tc.tipo === 'liga') return 2.2;
    return 0.8;
  };
  const bonusClube = {};
  for (const tc of titulosClubesAno) {
    bonusClube[tc.id] = (bonusClube[tc.id] || 0) + pesoTituloBdo(tc);
  }

  const avaliados = pool.map(s => {
    const idd = ano - s.nasc;
    const cl = resolverClubeEstrela(s);
    const curvaIdade = idd < 20 ? -2.4 : idd <= 30 ? 1.3 : idd <= 32 ? -0.3 : idd <= 34 ? -2.2 : -4.4;
    const bClube = cl ? (bonusClube[cl.id] || 0) + (cl.rep - 80) * 0.12 : 0;
    const bruto = s.forca + curvaIdade + bClube + normal(0, 3.0);
    const paisVies = SELECOES[s.pais] ? s.pais : 'ESP';
    const score = bruto - Math.max(0, bruto - 80) * fatorViesBolaDeOuro(paisVies, null);
    return {
      nome: s.nome,
      pais: SELECOES[s.pais] ? s.pais : 'ESP',
      clubeNome: cl ? cl.nome : s.clube,
      clubeId: cl ? cl.id : null,
      ehJogador: false,
      score
    };
  }).sort((a, b) => b.score - a.score);

  const npcs = [];
  const nomesPodio = new Set([nomeJogadorNorm]);
  for (const cand of avaliados) {
    const norm = normalizarNomeEstrela(cand.nome);
    if (!nomesPodio.has(norm)) {
      nomesPodio.add(norm);
      npcs.push(cand);
    }
    if (npcs.length >= 3) break;
  }

  const cAtual = meuClube();
  const eu = { nome: E.j.nome, pais: nacionalidadeJogador(), clubeNome: cAtual.nome, clubeId: cAtual.id, ehJogador: true };
  const posTop30 = (typeof lugarJogador === 'number' && lugarJogador >= 1 && lugarJogador <= 30) ? Math.round(lugarJogador) : null;
  const posSemVies = (typeof lugarSemVies === 'number' && lugarSemVies >= 1 && lugarSemVies <= 30) ? Math.round(lugarSemVies) : null;

  let lista;
  if (posTop30 === 1) lista = [eu, npcs[0], npcs[1]];
  else if (posTop30 === 2) lista = [npcs[0], eu, npcs[1]];
  else if (posTop30 === 3) lista = [npcs[0], npcs[1], eu];
  else lista = [npcs[0], npcs[1], npcs[2]];

  const top3 = lista.filter(Boolean).map((item, idx) => ({
    pos: idx + 1,
    nome: item.nome,
    pais: item.pais,
    clubeNome: item.clubeNome,
    ehJogador: !!item.ehJogador
  }));
  const p1 = lista[0] || eu;
  const vencedor = {
    nome: p1.nome,
    pais: p1.pais,
    clubeNome: p1.clubeNome,
    clubeId: p1.clubeId || null,
    ehJogador: !!p1.ehJogador
  };

  E.historicoBolaDeOuro.push({
    ano,
    vencedor: { ...vencedor },
    top3: top3.map(x => ({ ...x })),
    posicaoJogador: posTop30,
    bolaDeOuroPosicao: posTop30,
    bolaDeOuroPosicaoSemVies: posSemVies
  });

  return { vencedor, top3, posicaoJogador: posTop30, posicaoSemVies: posSemVies };
}

function bolaDeOuro(bonusSelecao, titulosClubesAno = [], jogosAno = 0, notaAno = 0) {
  const j = E.j;
  const elegivel = !!(notaAno && jogosAno >= 12);
  const pts = (Number.isFinite(E.corrida) ? E.corrida : -20) + (bonusSelecao || 0);
  const rivais = normal(22.8, 2.2);
  const vies = fatorViesBolaDeOuro(nacionalidadeJogador(), j.pele);
  const ptsVotos = pts > 0 ? pts * (1 - vies) : pts;
  let lugar = null, lugarSemVies = null;
  if (elegivel) {
    lugar = posicaoBolaDeOuro(ptsVotos, rivais);
    lugarSemVies = posicaoBolaDeOuro(pts, rivais);
    if (lugar === 1) titulo('Bola de Ouro (Ballon d\'Or)', 'ballon', true);
    if (pts > normal(22.8, 2.3)) titulo('The Best FIFA', 'thebest', true);
    if (ehGoleiro() && pts > normal(17, 1.8)) titulo('Troféu Yashin (melhor goleiro do mundo)', 'luva', true);
    if (j.idade <= 21 && pts > normal(11, 1.8)) titulo('Troféu Kopa (melhor jovem do mundo)', 'estrela', true);
    if (lugar != null && lugar <= 7) titulo('Seleção do Ano (FIFPRO World 11)', 'placa', true);
  }
  const podio = montarPodioBolaDeOuro(lugar, titulosClubesAno, lugarSemVies);
  return { lugar: podio.posicaoJogador, bolaDeOuroPosicao: podio.posicaoJogador, bolaDeOuroPosicaoSemVies: podio.posicaoSemVies, vencedor: podio.vencedor, top3: podio.top3 };
}
