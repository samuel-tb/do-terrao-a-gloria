// ===== MOTOR: TORNEIOS PÓS-FINAIS (SUPERCOPAS, INTERCONTINENTAL E MUNDIAL) =====
// Motor unificado usado tanto pela agenda (jogo a jogo) quanto pelo modo rápido.

const INTER_FASES = [
  { idx: 0, fase: 'Copa África-Ásia-Pacífico', taca: 'Copa África-Ásia-Pacífico', forma: 'escudo' },
  { idx: 1, fase: 'Dérbi das Américas', taca: 'Dérbi das Américas', forma: 'escudo' },
  { idx: 2, fase: 'Copa Challenger', taca: 'Copa Challenger', forma: 'escudo' },
  { idx: 3, fase: 'Final', taca: 'Copa Intercontinental', forma: 'mundial' }
];
const LETRAS_GRUPOS_MUNDIAL = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

function normalizarTimeTorneio(x, confFallback = null) {
  if (!x) return null;
  const f = x.f ?? x.base ?? Math.round(x.fs ?? 72);
  const fs = x.fs ?? (f + normal(0, 1.5));
  return {
    id: x.id,
    nome: x.nome || clube(x.id)?.nome || clubeExtra(x.id)?.nome || x.id,
    f, fs: +fs.toFixed(2),
    c1: x.c1 || clube(x.id)?.c1 || clubeExtra(x.id)?.c1 || '#252d37',
    c2: x.c2 || clube(x.id)?.c2 || clubeExtra(x.id)?.c2 || '#e5be54',
    pais: x.pais || clube(x.id)?.pais || clubeExtra(x.id)?.pais || 'ESP',
    conf: x.conf || (x.pais && PAISES[x.pais]?.conf) || confFallback || null
  };
}

function sortearCampeaoCAF() {
  const pool = montarTimesExtrasCAF();
  if (!pool.length) return { id: 'CAF0', nome: 'Al Ahly', f: 78, fs: 78, c1: '#d3142a', c2: '#ffffff', pais: 'EG', conf: 'CAF' };
  const esc = sorteiaVarios(pool, 1, t => Math.exp((t.f - 74) * 0.35))[0] || pool[0];
  return normalizarTimeTorneio(esc, 'CAF');
}

function montarDueloUnico(timeA, timeB, tituloTaca = null, desvio = 6, real = null) {
  let ga, gb, pen = null, v;
  if (real) {
    const euSouA = real.meuId === timeA.id;
    ga = euSouA ? real.gp : real.gc;
    gb = euSouA ? real.gc : real.gp;
    if (real.pen) pen = euSouA ? [real.pen[0], real.pen[1]] : [real.pen[1], real.pen[0]];
    else if (ga === gb) pen = (euSouA === real.venci) ? [5, 4] : [4, 5];
    v = (euSouA === real.venci) ? timeA.id : timeB.id;
  } else {
    const venceA = rnd() < logistica((timeA.fs - timeB.fs) / desvio);
    const pl = placarPorRegra(timeA.fs, timeB.fs, venceA, { unico: true, neutro: true, pernas: 1 }, timeA.id, timeB.id);
    ga = pl.ga; gb = pl.gb; pen = pl.pen || null;
    v = venceA ? timeA.id : timeB.id;
  }
  return {
    a: timeA.id, b: timeB.id, ga, gb, pen, v,
    unico: true, neutro: true, pernas: null,
    ...(tituloTaca ? { titulo: tituloTaca } : {})
  };
}

function montarDueloFinalizado(nome, timeA, timeB, regra, real = null, casaIda = null, desvio = 6) {
  let ga, gb, pen = null, v, pernas = null;
  const unico = !!regra.unico, neutro = !!regra.neutro;
  if (real) {
    const euSouA = real.meuId === timeA.id;
    if (!unico && real.ida && real.volta) {
      const p1 = real.ida, p2 = real.volta;
      const g1a = euSouA ? p1.gp : p1.gc, g1b = euSouA ? p1.gc : p1.gp;
      const g2a = euSouA ? p2.gp : p2.gc, g2b = euSouA ? p2.gc : p2.gp;
      const c1 = p1.casa ? real.meuId : (euSouA ? timeB.id : timeA.id);
      const c2 = p2.casa ? real.meuId : (euSouA ? timeB.id : timeA.id);
      pernas = [{ ga: g1a, gb: g1b, casa: c1 }, { ga: g2a, gb: g2b, casa: c2 }];
      ga = g1a + g2a; gb = g1b + g2b;
    } else {
      ga = euSouA ? real.gp : real.gc;
      gb = euSouA ? real.gc : real.gp;
    }
    if (ga === gb) {
      if (real.pen) pen = euSouA ? [real.pen[0], real.pen[1]] : [real.pen[1], real.pen[0]];
      else pen = (euSouA === real.venci) ? [5, 4] : [4, 5];
    }
    v = (euSouA === real.venci) ? timeA.id : timeB.id;
  } else {
    const venceA = rnd() < logistica((timeA.fs - timeB.fs) / desvio);
    const pl = placarPorRegra(timeA.fs, timeB.fs, venceA, regra, timeA.id, timeB.id, casaIda);
    ga = pl.ga; gb = pl.gb; pen = pl.pen || null; pernas = pl.pernas || null;
    v = venceA ? timeA.id : timeB.id;
  }
  return {
    nome, a: timeA.id, b: timeB.id, ga, gb, pen, v, unico, neutro, pernas,
    times: [timeA, timeB]
  };
}

// ---------- Supercopas ----------
function timesSupercopaNacional(paisId, tabelas, copaPais) {
  const tab0 = tabelas[paisId + 0];
  if (!tab0 || tab0.length < 2) return null;
  const campLiga = clube(tab0[0].id);
  const campCopa = copaPais?.campeao && clube(copaPais.campeao) ? clube(copaPais.campeao) : null;
  const rival = campCopa && campCopa.id !== campLiga.id ? campCopa : clube(tab0[1].id);
  if (!campLiga || !rival) return null;
  return [normalizarTimeTorneio(campLiga), normalizarTimeTorneio(rival)];
}

function simularSupercopaNacional(paisId, tabelas, copaPais) {
  const par = timesSupercopaNacional(paisId, tabelas, copaPais);
  if (!par) return null;
  const regra = regraSupercopaNacional(paisId);
  return montarDueloFinalizado(PAISES[paisId].supercopa, par[0], par[1], regra, null, regra.unico ? null : par[1].id, 6);
}

function simularSupercopaContinental(confId, campA, campB) {
  const cc = CONTINENTAIS[confId];
  if (!cc?.S || !campA || !campB) return null;
  const a = normalizarTimeTorneio(campA, confId), b = normalizarTimeTorneio(campB, confId);
  const regra = regraSupercopaContinental(confId);
  // Na Recopa (CONMEBOL): campeão da Sul-Americana (b) manda a ida, campeão da Libertadores (a) manda a volta
  return montarDueloFinalizado(cc.S, a, b, regra, null, regra.unico ? null : b.id, 6);
}

// ---------- Copa Intercontinental da FIFA (4 taças oficiais, UEFA direto na final) ----------
function montarResInter({ uefa, conmebol, concacaf, afc, caf, d1, d2, d3, d4, jogouPorFase = null }) {
  return {
    nome: 'Copa Intercontinental',
    fases: [
      { fase: INTER_FASES[0].fase, taca: INTER_FASES[0].taca, tam: 2, jogos: [d1] },
      { fase: INTER_FASES[1].fase, taca: INTER_FASES[1].taca, tam: 2, jogos: [d2] },
      { fase: INTER_FASES[2].fase, taca: INTER_FASES[2].taca, tam: 2, jogos: [d3] },
      { fase: INTER_FASES[3].fase, taca: INTER_FASES[3].taca, tam: 2, jogos: [d4] }
    ],
    campeao: d4.v,
    tacas: { aap: d1.v, derbi: d2.v, challenger: d3.v, inter: d4.v },
    times: [uefa, conmebol, concacaf, afc, caf],
    ...(jogouPorFase ? { jogouPorFase: { ...jogouPorFase } } : {})
  };
}

function simularIntercontinental(camp, cafOpt = null) {
  const uefa = normalizarTimeTorneio(camp.UEFAA, 'UEFA');
  const conmebol = normalizarTimeTorneio(camp.CONMEBOLA, 'CONMEBOL');
  const concacaf = normalizarTimeTorneio(camp.CONCACAFA, 'CONCACAF');
  const afc = normalizarTimeTorneio(camp.AFCA, 'AFC');
  const caf = normalizarTimeTorneio(cafOpt || sortearCampeaoCAF(), 'CAF');
  if (!uefa || !conmebol || !concacaf || !afc || !caf) return null;
  const mapa = Object.fromEntries([uefa, conmebol, concacaf, afc, caf].map(t => [t.id, t]));
  const d1 = montarDueloUnico(afc, caf, INTER_FASES[0].taca);
  const d2 = montarDueloUnico(conmebol, concacaf, INTER_FASES[1].taca);
  const d3 = montarDueloUnico(mapa[d1.v], mapa[d2.v], INTER_FASES[2].taca);
  const d4 = montarDueloUnico(uefa, mapa[d3.v], INTER_FASES[3].taca);
  return montarResInter({ uefa, conmebol, concacaf, afc, caf, d1, d2, d3, d4 });
}

function resumoJogadorInter(resInter, meuId) {
  if (!resInter?.fases?.length) return null;
  const mapa = Object.fromEntries((resInter.times || []).map(t => [t.id, t]));
  let jogos = 0, fase = null, perdeuPara = null;
  const tacasGanhas = [], fasesJogadas = [];
  for (let i = 0; i < resInter.fases.length; i++) {
    const f = resInter.fases[i], d = f.jogos?.[0];
    if (!d || (d.a !== meuId && d.b !== meuId)) continue;
    jogos++;
    fasesJogadas.push(i);
    const rivalId = d.a === meuId ? d.b : d.a;
    if (d.v === meuId) {
      tacasGanhas.push({ idx: i, nome: INTER_FASES[i].taca, forma: INTER_FASES[i].forma });
      if (i === 3) { fase = 'Campeão'; perdeuPara = null; }
    } else {
      fase = i === 3 ? 'Vice' : f.fase;
      perdeuPara = mapa[rivalId]?.nome || clube(rivalId)?.nome || clubeExtra(rivalId)?.nome || null;
    }
  }
  if (!jogos) return null;
  return { jogos, fasesJogadas, fase: fase || 'Campeão', perdeuPara, tacasGanhas, campeao: resInter.campeao === meuId };
}

function fasesAtuadasInter(resInter, euInter, ag, l) {
  const atuadas = new Set();
  if (!euInter || !l || l.jogos <= 0) return atuadas;
  if (ag) {
    if (resInter?.jogouPorFase) {
      for (const idx of euInter.fasesJogadas) if (resInter.jogouPorFase[idx]) atuadas.add(idx);
      return atuadas;
    }
    for (const h of (ag.hist || [])) {
      if (h.k !== 'inter' || !h.jogou) continue;
      const idx = INTER_FASES.findIndex(f => f.taca === (h.taca || h.rot?.taca));
      if (idx >= 0) atuadas.add(idx);
    }
    return atuadas;
  }
  if (l.jogos >= euInter.fasesJogadas.length) {
    for (const idx of euInter.fasesJogadas) atuadas.add(idx);
  } else {
    for (const idx of sorteiaVarios(euInter.fasesJogadas, l.jogos)) atuadas.add(idx);
  }
  return atuadas;
}

// ---------- Copa do Mundo de Clubes da FIFA (32 clubes: 8 grupos×4 + mata-mata jogo único) ----------
function montarParticipantesMundial(camp = {}, meuId = null) {
  const cotas = { UEFA: 13, CONMEBOL: 7, CONCACAF: 4, AFC: 4 };
  const escolhidos = [], vistos = new Set();
  const add = (t, cf) => {
    if (!t || vistos.has(t.id)) return false;
    vistos.add(t.id);
    escolhidos.push(normalizarTimeTorneio(t, cf));
    return true;
  };
  for (const [cf, cota] of Object.entries(cotas)) {
    let qtd = 0;
    const campA = camp[cf + 'A'];
    if (campA && add(campA, cf)) qtd++;
    const elite = Object.values(E.clubes)
      .filter(x => PAISES[x.pais].conf === cf && x.div === 0)
      .sort((a, b) => b.f - a.f);
    // Garante inclusão do clube do jogador se estiver no top da cota ou campeão continental
    for (const x of elite) {
      if (qtd >= cota) break;
      if (add(x, cf)) qtd++;
    }
    if (qtd < cota) {
      for (const ex of montarTimesExtrasConti(cf)) {
        if (qtd >= cota) break;
        if (add(ex, cf)) qtd++;
      }
    }
  }
  for (const caf of montarTimesExtrasCAF()) {
    if (escolhidos.length >= 32) break;
    add(caf, 'CAF');
  }
  // Segurança: se por qualquer motivo meuId se classificou pela regra anterior (top cota elite) e não entrou, troca o último da conf
  if (meuId && !vistos.has(meuId) && E.clubes[meuId]) {
    const mc = E.clubes[meuId], cf = PAISES[mc.pais].conf;
    if (camp[cf + 'A']?.id === meuId) {
      let idx = -1;
      for (let i = escolhidos.length - 1; i >= 0; i--) {
        if (escolhidos[i].conf === cf) { idx = i; break; }
      }
      if (idx >= 0) escolhidos[idx] = normalizarTimeTorneio(mc, cf);
    }
  }
  return escolhidos.slice(0, 32);
}

function criarGruposMundial(times32) {
  const ord = [...times32].sort((a, b) => b.fs - a.fs);
  const potes = [0, 1, 2, 3].map(p => ord.slice(p * 8, p * 8 + 8).sort(() => rnd() - 0.5));
  return LETRAS_GRUPOS_MUNDIAL.map((letra, i) => {
    const ids = potes.map(pote => pote[i].id);
    return {
      nome: `Grupo ${letra}`,
      ids,
      tab: Object.fromEntries(ids.map(id => [id, linhaTabela()])),
      jogos: []
    };
  });
}

function rodarGrupoMundial(grp, dia, mapaTimes, meu = null) {
  const [i0, i1, i2, i3] = PARES_GRUPO[dia % 3];
  for (const [ia, ib] of [[i0, i1], [i2, i3]]) {
    const a = grp.ids[ia], b = grp.ids[ib];
    let ga, gb;
    if (meu && (a === meu.id || b === meu.id)) {
      ga = a === meu.id ? meu.gp : meu.gc;
      gb = a === meu.id ? meu.gc : meu.gp;
    } else {
      [ga, gb] = placarNeutro(mapaTimes[a].fs, mapaTimes[b].fs);
    }
    somarPlacar(grp.tab, a, b, ga, gb);
    grp.jogos.push({ rodada: dia + 1, a, b, ga, gb, neutro: true });
  }
}

function criarChaveMundial(grupos, times32) {
  const top = grupos.map(g => ordenarTabela(g.tab).slice(0, 2).map(l => l.id));
  // Cruzamento real 16avos -> Oitavas: 1A×2B, 1C×2D, 1E×2F, 1G×2H, 1B×2A, 1D×2C, 1F×2E, 1H×2G
  const vivos = [
    top[0][0], top[1][1], top[2][0], top[3][1],
    top[4][0], top[5][1], top[6][0], top[7][1],
    top[1][0], top[0][1], top[3][0], top[2][1],
    top[5][0], top[4][1], top[7][0], top[6][1]
  ];
  return {
    vivos, participantes: [...vivos], parou: {}, rodadas: 0, perna: 0, saldo: 0, ida: null, fases: [],
    meta: { tipo: 'mundial' },
    t: Object.fromEntries(times32.map(x => [x.id, [x.nome, +x.fs.toFixed(2)]]))
  };
}

function finalizarResMundial(grupos, ch, times32, meuId = null) {
  if (ch && ch.vivos.length > 1) resultadoChave(ch);
  const mapa = Object.fromEntries(times32.map(t => [t.id, t]));
  const nomeFaseM = tam => (tam === 2 ? 'Final' : nomeFase(tam));
  const gruposFmt = grupos.map(g => ({
    nome: g.nome,
    tabela: ordenarTabela(g.tab).map((l, idx) => ({
      id: l.id,
      nome: mapa[l.id]?.nome || l.id,
      pts: l.pts, j: l.j, v: l.v, e: l.e, d: l.d, gp: l.gp, gc: l.gc, sg: l.gp - l.gc,
      ...(l.id === meuId ? { eu: true } : {}),
      ...(idx < 2 ? { zona: 'classif' } : {})
    })),
    jogos: g.jogos
  }));
  const fasesFmt = (ch?.fases || []).map(f => ({
    fase: nomeFaseM(f.tam),
    tam: f.tam,
    jogos: f.jogos
  }));
  return {
    nome: 'Copa do Mundo de Clubes',
    grupos: gruposFmt,
    fases: fasesFmt,
    campeao: ch?.vivos?.[0] || null,
    parou: ch?.parou || {},
    times: times32
  };
}

function simularMundialClubes(camp, meuId = null) {
  const times32 = montarParticipantesMundial(camp, meuId);
  const mapa = Object.fromEntries(times32.map(t => [t.id, t]));
  const grupos = criarGruposMundial(times32);
  for (const g of grupos) for (let dia = 0; dia < 3; dia++) rodarGrupoMundial(g, dia, mapa);
  const ch = criarChaveMundial(grupos, times32);
  return finalizarResMundial(grupos, ch, times32, meuId);
}

function resumoJogadorMundial(resMundial, meuId) {
  if (!resMundial?.grupos?.length) return null;
  const grp = resMundial.grupos.find(g => g.tabela.some(l => l.id === meuId));
  if (!grp) return null;
  const posGrp = grp.tabela.findIndex(l => l.id === meuId) + 1;
  if (posGrp > 2) {
    return { jogos: 3, fase: 'Fase de grupos', perdeuPara: grp.tabela[0]?.nome || null, campeao: false };
  }
  const mapa = Object.fromEntries((resMundial.times || []).map(t => [t.id, t]));
  let jogosMata = 0, fase = 'Campeão', perdeuPara = null;
  for (const f of (resMundial.fases || [])) {
    const j = f.jogos.find(x => x.a === meuId || x.b === meuId);
    if (!j) continue;
    jogosMata++;
    if (j.v !== meuId) {
      const rivalId = j.a === meuId ? j.b : j.a;
      fase = f.tam === 2 ? 'Vice' : nomeFase(f.tam);
      perdeuPara = mapa[rivalId]?.nome || clube(rivalId)?.nome || clubeExtra(rivalId)?.nome || null;
      break;
    }
  }
  return { jogos: 3 + jogosMata, fase, perdeuPara, campeao: resMundial.campeao === meuId };
}

// ---------- Resolução unificada no fim de temporada (modo rápido + agenda) ----------
function resolverPosFinaisTemporada({ c, pais, conf, nivelLiga, tabelas, copa, camp, ag, jogarSem2, ganhou, registrarCamp, compsFinal, qCtx }) {
  const pf = ag?.posFinais || null;
  const resSuper = pf?.resSuper || simularSupercopaNacional(c.pais, tabelas, copa);
  const resSuperConti = pf?.resSuperConti || (conf.S ? simularSupercopaContinental(pais.conf, camp[pais.conf + 'A'], camp[pais.conf + 'B']) : null);
  const resInter = pf?.resInter || simularIntercontinental(camp);
  const resMundial = E.ano % 4 === 1 ? (pf?.resMundial || simularMundialClubes(camp, c.id)) : null;

  // 1. Supercopa Nacional
  if (resSuper) {
    registrarCamp(resSuper.v, resSuper.nome, 'supercopa', 2);
    if (resSuper.a === c.id || resSuper.b === c.id) {
      const venceu = resSuper.v === c.id;
      const rivalId = resSuper.a === c.id ? resSuper.b : resSuper.a;
      const rival = clube(rivalId) || resSuper.times?.find(t => t.id === rivalId);
      const nJogos = resSuper.unico ? 1 : 2;
      const l = jogarSem2(resSuper.nome, nJogos, nivelLiga, venceu ? 'Campeão' : 'Vice', 0, venceu ? null : rival?.nome, ag ? 'supercopa' : null);
      compsFinal.push(l);
      qCtx.supercopa = { nome: resSuper.nome, rival, venceu };
      if (venceu) ganhou(resSuper.nome, 'escudo', l);
    }
    qCtx.resSuper = resSuper;
  }

  // 2. Supercopa Continental (Recopa / Supercopa UEFA)
  if (resSuperConti) {
    registrarCamp(resSuperConti.v, resSuperConti.nome, 'supercopa', 3);
    if (resSuperConti.a === c.id || resSuperConti.b === c.id) {
      const venceu = resSuperConti.v === c.id;
      const rivalId = resSuperConti.a === c.id ? resSuperConti.b : resSuperConti.a;
      const rival = clube(rivalId) || resSuperConti.times?.find(t => t.id === rivalId);
      const nJogos = resSuperConti.unico ? 1 : 2;
      const l = jogarSem2(resSuperConti.nome, nJogos, nivelLiga + 4, venceu ? 'Campeão' : 'Vice', 0, venceu ? null : rival?.nome, ag ? 'superConti' : null);
      compsFinal.push(l);
      qCtx.superConti = { nome: resSuperConti.nome, rival, venceu };
      if (venceu) ganhou(resSuperConti.nome, 'escudo', l);
    }
    qCtx.resSuperConti = resSuperConti;
  }

  // 3. Copa Intercontinental da FIFA (4 taças oficiais)
  if (resInter) {
    registrarCamp(resInter.tacas.aap, 'Copa África-Ásia-Pacífico', 'inter_pre', 1);
    registrarCamp(resInter.tacas.derbi, 'Dérbi das Américas', 'inter_pre', 1);
    registrarCamp(resInter.tacas.challenger, 'Copa Challenger', 'inter_pre', 1);
    registrarCamp(resInter.campeao, 'Copa Intercontinental', 'mundial', 6);
    qCtx.resInter = resInter;
    qCtx.inter = { mm: { campeao: resInter.campeao, fases: resInter.fases }, times: resInter.times };
    const euInter = resumoJogadorInter(resInter, c.id);
    if (euInter) {
      const l = jogarSem2('Copa Intercontinental', euInter.jogos, 80, euInter.fase, 0, euInter.perdeuPara, ag ? 'inter' : null);
      compsFinal.push(l);
      const atuadas = fasesAtuadasInter(resInter, euInter, ag, l);
      for (const tc of euInter.tacasGanhas) {
        if (tc.nome === 'Copa Intercontinental') ganhou(tc.nome, 'mundial', l);
        else if (atuadas.has(tc.idx)) titulo(tc.nome, tc.forma, false);
      }
    }
  }

  // 4. Copa do Mundo de Clubes da FIFA (32 clubes)
  if (resMundial) {
    registrarCamp(resMundial.campeao, 'Copa do Mundo de Clubes', 'mundial', 8);
    qCtx.resMundial = resMundial;
    qCtx.mundial = { mm: { campeao: resMundial.campeao, fases: resMundial.fases }, times: resMundial.times };
    const euMun = resumoJogadorMundial(resMundial, c.id);
    if (euMun) {
      const l = jogarSem2('Copa do Mundo de Clubes', euMun.jogos, 80, euMun.fase, 0, euMun.perdeuPara, ag ? 'mundial' : null);
      compsFinal.push(l);
      if (euMun.campeao) ganhou('Copa do Mundo de Clubes', 'mundial', l);
    }
  }

  return { resSuper, resSuperConti, resInter, resMundial };
}
