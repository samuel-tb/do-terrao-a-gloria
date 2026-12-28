// ===== MOTOR: QUADROS DE COMPETIÇÕES (TABELAS, GRUPOS E CHAVES MATA-MATA) =====
// Gera snapshots compactos consumidos por js/ui/quadros.js na Agenda, Meio e Fim de Temporada.

function _qNomeDe(id, mapa, bandeira = false) {
  if (!id) return '';
  if (mapa && mapa[id]) return mapa[id];
  if (bandeira || (typeof SELECOES !== 'undefined' && SELECOES[id])) {
    if (typeof SELECOES !== 'undefined' && SELECOES[id] && typeof lerSelecao === 'function') return lerSelecao(id).nome;
    const conv = typeof selecaoConvidada === 'function' ? selecaoConvidada(id) : null;
    if (conv) return conv.nome;
  }
  if (typeof E !== 'undefined' && E?.clubes?.[id]) return E.clubes[id].nome;
  if (typeof clubeExtra === 'function') {
    const ex = clubeExtra(id);
    if (ex) return ex.nome;
  }
  return String(id);
}

function _qRef(id, mapa, meuId, bandeira = false) {
  if (!id) return null;
  const obj = { id, nome: _qNomeDe(id, mapa, bandeira) };
  if (meuId && id === meuId) obj.eu = true;
  return obj;
}

function _qMapa(times, ch) {
  const m = Object.create(null);
  if (Array.isArray(times)) {
    for (const t of times) if (t && t.id && t.nome) m[t.id] = t.nome;
  }
  if (ch?.t) {
    for (const [id, info] of Object.entries(ch.t)) {
      if (info && info[0] && !m[id]) m[id] = info[0];
    }
  }
  return m;
}

function _qZonaLiga(paisId, divIdx, pos, total) {
  const p = PAISES[paisId];
  if (!p) return pos === 1 ? 'camp' : '';
  const nSobe = p.sobe && divIdx > 0 ? Math.min(p.sobe, Math.floor(total / 3)) : 0;
  const nCai = p.sobe && divIdx + 1 < p.ligas.length ? Math.min(p.sobe, Math.floor(p.ligas[divIdx + 1].clubes.length / 3)) : 0;
  const [vA, vB, vC] = divIdx === 0 ? p.vagas : [0, 0, 0];
  const conf = CONTINENTAIS[p.conf] || {};
  if (pos === 1) return 'camp';
  if (divIdx === 0 && vA > 0 && conf.A && pos <= vA) return 'contiA';
  if (divIdx === 0 && vB > 0 && conf.B && pos <= vA + vB) return 'contiB';
  if (divIdx === 0 && vC > 0 && conf.C && pos <= vA + vB + vC) return 'contiC';
  if (nSobe && pos <= nSobe) return 'sobe';
  if (nCai && pos > total - nCai) return 'cai';
  return '';
}

function _qStatusDeCampeao(campeao, finalizado) {
  if (campeao?.eu) return 'campeao';
  if (campeao || finalizado) return 'encerrado';
  return 'em_andamento';
}

function _qTabelaDeObj(tabObj, meuId, opts = {}) {
  const { mapa, bandeira = false, zonaFn = null } = opts;
  const ord = ordenarTabela(tabObj);
  const total = ord.length;
  return ord.map((l, idx) => {
    const row = {
      id: l.id,
      nome: _qNomeDe(l.id, mapa, bandeira),
      pts: l.pts ?? 0,
      j: l.j ?? 0,
      gp: l.gp ?? 0,
      gc: l.gc ?? 0,
      sg: (l.gp ?? 0) - (l.gc ?? 0)
    };
    if (l.v != null || l.e != null || l.d != null) {
      row.v = l.v ?? 0;
      row.e = l.e ?? 0;
      row.d = l.d ?? 0;
    }
    if (meuId && l.id === meuId) row.eu = true;
    const z = zonaFn ? zonaFn(idx + 1, total, l) : '';
    if (z) row.zona = z;
    return row;
  });
}

function montarQuadroLiga({ id = 'liga', nome, pais, div = 0, tabObj = null, tabArr = null, meuId = null, jogos = null, finalizado = false }) {
  let tabela = [];
  if (tabObj) {
    tabela = _qTabelaDeObj(tabObj, meuId, { zonaFn: (pos, tot) => _qZonaLiga(pais, div, pos, tot) });
  } else if (Array.isArray(tabArr)) {
    const tot = tabArr.length;
    tabela = tabArr.map((l, idx) => {
      const row = { id: l.id, nome: _qNomeDe(l.id), pts: l.pts ?? l.p ?? 0 };
      if (jogos != null) row.j = jogos;
      if (meuId && l.id === meuId) row.eu = true;
      const z = _qZonaLiga(pais, div, idx + 1, tot);
      if (z) row.zona = z;
      return row;
    });
  }
  const camp = finalizado && tabela[0] ? _qRef(tabela[0].id, null, meuId) : null;
  const confId = pais && PAISES[pais] ? PAISES[pais].conf : null;
  return {
    id, nome, comp: nome, tipo: 'liga',
    ...(pais ? { pais } : {}),
    ...(confId ? { conf: confId } : {}),
    div,
    status: _qStatusDeCampeao(camp, finalizado),
    ...(camp ? { campeao: camp } : {}),
    tabela
  };
}

function montarFasesChave(chOuMm, mapa, meuId, bandeira = false, aoVivo = false, defaults = null) {
  const fases = [];
  const brutas = Array.isArray(chOuMm?.fases) ? chOuMm.fases : [];
  for (const f of brutas) {
    if (!f || !Array.isArray(f.jogos) || !f.jogos.length) continue;
    const jogos = f.jogos.map(g => {
      if (typeof _qNormJogoChave === 'function') return _qNormJogoChave(g, mapa, meuId, bandeira, defaults);
      const item = {
        a: _qRef(g.a, mapa, meuId, bandeira),
        b: _qRef(g.b, mapa, meuId, bandeira),
        ga: g.ga ?? null,
        gb: g.gb ?? null,
        v: g.v ?? null
      };
      if (g.pen) item.pen = g.pen;
      return item;
    });
    const faseOut = { tam: f.tam || jogos.length * 2, jogos };
    if (f.fase || f.nome) faseOut.nome = f.fase || f.nome;
    if (f.taca) faseOut.taca = f.taca;
    fases.push(faseOut);
  }
  if (aoVivo && Array.isArray(chOuMm?.vivos) && chOuMm.vivos.length >= 2) {
    const v = chOuMm.vivos, jogos = [];
    const regra = typeof regraFaseMata === 'function'
      ? regraFaseMata({ ...(chOuMm.meta || {}), tam: v.length })
      : null;
    for (let i = 0; i < v.length; i += 2) {
      const aId = v[i], bId = v[i + 1];
      const item = {
        a: _qRef(aId, mapa, meuId, bandeira),
        b: _qRef(bId, mapa, meuId, bandeira),
        ga: null, gb: null, v: null
      };
      if (regra) {
        item.unico = !!regra.unico;
        item.neutro = !!regra.neutro;
      } else if (defaults) {
        if (defaults.unico !== undefined) item.unico = !!defaults.unico;
        if (defaults.neutro !== undefined) item.neutro = !!defaults.neutro;
      }
      if (meuId && chOuMm.ida && (aId === meuId || bId === meuId) && !item.unico) {
        const euSouA = aId === meuId;
        const g1a = euSouA ? chOuMm.ida.gp : chOuMm.ida.gc;
        const g1b = euSouA ? chOuMm.ida.gc : chOuMm.ida.gp;
        const casa1 = chOuMm.ida.casa ? meuId : (euSouA ? bId : aId);
        item.pernas = [{ ga: g1a, gb: g1b, casa: casa1 }];
        item.ga = g1a;
        item.gb = g1b;
      }
      jogos.push(item);
    }
    fases.push({ tam: v.length, jogos });
  }
  return fases;
}

function montarQuadroMata({ id, nome, ch = null, mm = null, times = null, meuId = null, bandeira = false, aoVivo = false }) {
  const src = ch || mm;
  if (!src) return null;
  const mapa = _qMapa(times, ch);
  const fases = montarFasesChave(src, mapa, meuId, bandeira, aoVivo);
  if (!fases.length) return null;
  const campId = mm?.campeao || (ch?.vivos?.length === 1 ? ch.vivos[0] : null);
  const camp = campId ? _qRef(campId, mapa, meuId, bandeira) : null;
  return {
    id, nome, comp: nome, tipo: 'mata',
    ...(bandeira ? { bandeira: true } : {}),
    status: _qStatusDeCampeao(camp, !!camp),
    ...(camp ? { campeao: camp } : {}),
    fases
  };
}

function montarQuadroGrupoMata({ id, nome, tabObj = null, times = null, qtdClassif = 2, ch = null, mm = null, meuId = null, bandeira = false, aoVivo = false }) {
  const mapa = _qMapa(times, ch);
  const tabela = tabObj
    ? _qTabelaDeObj(tabObj, meuId, { mapa, bandeira, zonaFn: pos => (pos <= qtdClassif ? 'classif' : '') })
    : [];
  const src = ch || mm;
  const fases = src ? montarFasesChave(src, mapa, meuId, bandeira, aoVivo) : [];
  if (!tabela.length && !fases.length) return null;
  const campId = mm?.campeao || (ch?.vivos?.length === 1 ? ch.vivos[0] : null);
  const camp = campId ? _qRef(campId, mapa, meuId, bandeira) : null;
  const tipo = tabela.length && fases.length ? 'grupo_mata' : fases.length ? 'mata' : 'grupo';
  return {
    id, nome, comp: nome, tipo,
    ...(bandeira ? { bandeira: true } : {}),
    status: _qStatusDeCampeao(camp, !!camp),
    ...(camp ? { campeao: camp } : {}),
    ...(tabela.length ? { tabela } : {}),
    ...(fases.length ? { fases } : {})
  };
}

function montarQuadroDuelo({ id, nome, a, b, ga, gb, vencedorId, pen = null, meuId = null, bandeira = false, ehFinal = true, status = null, unico = true, neutro = false, pernas = null, titulo = null }) {
  const mapa = Object.create(null);
  if (a?.id && a.nome) mapa[a.id] = a.nome;
  if (b?.id && b.nome) mapa[b.id] = b.nome;
  const refA = _qRef(a?.id, mapa, meuId, bandeira);
  const refB = _qRef(b?.id, mapa, meuId, bandeira);
  const camp = ehFinal && vencedorId ? _qRef(vencedorId, mapa, meuId, bandeira) : null;
  const jogo = { a: refA, b: refB, ga, gb, v: vencedorId, unico: !!unico, neutro: !!neutro };
  if (pen) jogo.pen = pen;
  const pNorm = typeof _qNormPernas === 'function' ? _qNormPernas(pernas) : null;
  if (pNorm) jogo.pernas = pNorm;
  if (titulo) jogo.titulo = titulo;
  return {
    id, nome, comp: nome, tipo: 'duelo',
    ...(bandeira ? { bandeira: true } : {}),
    status: status || _qStatusDeCampeao(camp, true),
    ...(camp ? { campeao: camp } : {}),
    fases: [{ tam: 2, jogos: [jogo] }]
  };
}

function _qTabelaEstadual(est) {
  if (!est) return null;
  if (est.tab) return est.tab;
  if (!est.pts) return null;
  const out = {};
  for (const t of (est.times || [])) {
    out[t.id] = { pts: est.pts[t.id] || 0, j: est.jogos || 0, gp: 0, gc: 0 };
  }
  return out;
}

function _qClassifEstadual(times, chOuMm = null) {
  const len = times?.length || 0;
  if (len <= 1) return 0;
  if (Array.isArray(chOuMm?.participantes) && chOuMm.participantes.length) {
    return Math.min(len, chOuMm.participantes.length);
  }
  let n = 1;
  while (n * 2 <= len) n *= 2;
  return n;
}

function montarQuadroTorneioSelecao(T, meuId, finalizado = false) {
  if (!T || T.naoFoi || !T.g) return T?.quadro || null;
  const g = T.g;
  return montarQuadroGrupoMata({
    id: 'sel_' + T.nome,
    nome: T.nome,
    tabObj: g.tab,
    times: g.times,
    qtdClassif: 2,
    ch: g.chave,
    meuId,
    bandeira: true,
    aoVivo: !finalizado
  });
}

// ---------- agenda (tempo real) ----------
function montarQuadrosAgenda(ag) {
  if (!ag) return [];
  const c = clube(ag.clube) || meuClube();
  if (!c) return [];
  const pais = PAISES[c.pais], liga = ligaDe(c), conf = CONTINENTAIS[pais.conf];
  const lista = [];

  if (ag.lg?.tab) {
    lista.push(montarQuadroLiga({
      id: 'liga', nome: liga.nome, pais: c.pais, div: c.div,
      tabObj: ag.lg.tab, meuId: c.id, finalizado: false
    }));
  }

  if (ag.est && temEstadualPara(c)) {
    const qEst = montarQuadroGrupoMata({
      id: 'est', nome: ESTADUAIS[c.uf],
      tabObj: _qTabelaEstadual(ag.est),
      times: ag.est.times,
      qtdClassif: _qClassifEstadual(ag.est.times, ag.est.chave),
      ch: ag.est.chave,
      meuId: c.id,
      aoVivo: true
    });
    if (qEst) lista.push(qEst);
  }

  if (ag.copa) {
    if (ag.copa.chave) {
      const qCopa = montarQuadroMata({ id: 'copa', nome: pais.copa, ch: ag.copa.chave, meuId: c.id, aoVivo: true });
      if (qCopa) lista.push(qCopa);
    } else if (ag.copa.pre) {
      const pr = ag.copa.pre;
      const venc = pr.passou ? c.id : (pr.a === c.id ? pr.b : pr.a);
      lista.push(montarQuadroDuelo({
        id: 'copa', nome: pais.copa,
        a: { id: pr.a, nome: pr.a === c.id ? c.nome : pr.advNome },
        b: { id: pr.b, nome: pr.b === c.id ? c.nome : pr.advNome },
        ga: pr.ga, gb: pr.gb, vencedorId: venc, pen: pr.pen,
        meuId: c.id, ehFinal: false, status: pr.passou ? 'em_andamento' : 'encerrado'
      }));
    }
  }

  if (ag.conti && conf[ag.conti.nivel]) {
    const qConti = montarQuadroGrupoMata({
      id: 'conti_' + ag.conti.nivel, nome: conf[ag.conti.nivel],
      tabObj: ag.conti.tab, times: ag.conti.times, qtdClassif: 2,
      ch: ag.conti.chave, meuId: c.id, aoVivo: true
    });
    if (qConti) lista.push(qConti);
  }

  if (ag.posFinais && typeof montarQuadrosPosFinaisAgenda === 'function') {
    for (const qPf of montarQuadrosPosFinaisAgenda(ag, c)) if (qPf) lista.push(qPf);
  }

  if (ag.sel?.tors?.length) {
    const nacId = selecaoJogador().id;
    for (const T of ag.sel.tors) {
      if (T.naoFoi) continue;
      const qSel = T.quadro || (T.g ? montarQuadroTorneioSelecao(T, nacId, false) : null);
      if (qSel) lista.push(qSel);
    }
  }

  return lista;
}

// ---------- meio de temporada ----------
function montarQuadrosMeio({ c, pais, liga, conf, ag, tab1, jogosLiga1, estSnap, grupoConti }) {
  const lista = [];
  lista.push(montarQuadroLiga({
    id: 'liga', nome: liga.nome, pais: c.pais, div: c.div,
    tabObj: ag?.lg?.tab || null, tabArr: ag?.lg?.tab ? null : tab1,
    meuId: c.id, jogos: ag?.lg?.tab ? null : jogosLiga1, finalizado: false
  }));

  if (estSnap) {
    const qEst = estSnap.tabObj
      ? montarQuadroGrupoMata({
          id: 'est', nome: estSnap.nome, tabObj: estSnap.tabObj, times: estSnap.times,
          qtdClassif: _qClassifEstadual(estSnap.times, estSnap.mm), mm: estSnap.mm, meuId: c.id
        })
      : montarQuadroMata({ id: 'est', nome: estSnap.nome, mm: estSnap.mm, times: estSnap.times, meuId: c.id });
    if (qEst) lista.push(qEst);
  }

  if (ag?.copa?.pre) {
    const pr = ag.copa.pre;
    const venc = pr.passou ? c.id : (pr.a === c.id ? pr.b : pr.a);
    lista.push(montarQuadroDuelo({
      id: 'copa', nome: pais.copa,
      a: { id: pr.a, nome: pr.a === c.id ? c.nome : pr.advNome },
      b: { id: pr.b, nome: pr.b === c.id ? c.nome : pr.advNome },
      ga: pr.ga, gb: pr.gb, vencedorId: venc, pen: pr.pen,
      meuId: c.id, ehFinal: false, status: pr.passou ? 'em_andamento' : 'encerrado'
    }));
  }

  const gC = ag?.conti || grupoConti;
  if (gC && conf[gC.nivel]) {
    const qConti = montarQuadroGrupoMata({
      id: 'conti_' + gC.nivel, nome: conf[gC.nivel],
      tabObj: gC.tab, times: gC.times, qtdClassif: 2,
      ch: gC.chave, meuId: c.id, aoVivo: true
    });
    if (qConti) lista.push(qConti);
  }

  if (ag?.sel?.tors?.length) {
    for (const T of ag.sel.tors) if (T.quadro) lista.push(T.quadro);
  }

  return lista;
}

// ---------- fim de temporada ----------
function montarQuadrosFim({ c, pais, liga, conf, ag, parcial, tabela, copa, doPais, sel, qCtx, resSuper = null, resSuperConti = null, resInter = null, resMundial = null }) {
  const lista = [];
  lista.push(montarQuadroLiga({
    id: 'liga', nome: liga.nome, pais: c.pais, div: c.div,
    tabObj: ag?.lg?.tab || null, tabArr: ag?.lg?.tab ? null : tabela,
    meuId: c.id, jogos: ag?.lg?.tab ? null : liga.jogos, finalizado: true
  }));

  const qEst = parcial?.quadros?.find(q => q.id === 'est');
  if (qEst) lista.push(qEst);

  if (copa) {
    const qCopa = montarQuadroMata({ id: 'copa', nome: pais.copa, mm: copa, times: doPais, meuId: c.id });
    if (qCopa) lista.push(qCopa);
  }

  const rSup = resSuper || qCtx?.resSuper || null;
  if (typeof montarQuadroSupercopa === 'function') {
    const qSup = montarQuadroSupercopa({ id: 'supercopa', nome: pais.supercopa, res: rSup, fallback: qCtx?.supercopa, meuClubeObj: c, meuId: c.id });
    if (qSup) lista.push(qSup);
  } else if (qCtx?.supercopa) {
    const sc = qCtx.supercopa;
    const pl = placarConfronto(c.fs, sc.rival.fs, sc.venceu);
    lista.push(montarQuadroDuelo({
      id: 'supercopa', nome: sc.nome, a: c, b: sc.rival,
      ga: pl.ga, gb: pl.gb, vencedorId: sc.venceu ? c.id : sc.rival.id, pen: pl.pen, meuId: c.id
    }));
  }

  const meuNivel = E.conti[c.id];
  const chavesConti = [];
  if (meuNivel && conf[meuNivel] && qCtx?.conti?.[pais.conf + meuNivel]) chavesConti.push(meuNivel);
  if (meuNivel !== 'A' && conf.A && qCtx?.conti?.[pais.conf + 'A']) chavesConti.push('A');
  for (const nv of chavesConti) {
    const info = qCtx.conti[pais.conf + nv];
    const temGrupoCompleto = info.grupo && info.grupo.dia >= 6;
    const qC = temGrupoCompleto
      ? montarQuadroGrupoMata({
          id: 'conti_' + nv, nome: info.nome, tabObj: info.grupo.tab, times: info.times,
          qtdClassif: 2, mm: info.mm, meuId: c.id
        })
      : montarQuadroMata({ id: 'conti_' + nv, nome: info.nome, mm: info.mm, times: info.times, meuId: c.id });
    if (qC) lista.push(qC);
  }

  const rSupC = resSuperConti || qCtx?.resSuperConti || null;
  if (typeof montarQuadroSupercopa === 'function') {
    const qSupC = montarQuadroSupercopa({ id: 'supercopa_conti', nome: conf.S, res: rSupC, fallback: qCtx?.superConti, meuClubeObj: c, meuId: c.id });
    if (qSupC) lista.push(qSupC);
  } else if (qCtx?.superConti && qCtx.superConti.rival) {
    const sc = qCtx.superConti;
    const pl = placarConfronto(c.fs, sc.rival.fs, sc.venceu);
    lista.push(montarQuadroDuelo({
      id: 'supercopa_conti', nome: sc.nome, a: c, b: sc.rival,
      ga: pl.ga, gb: pl.gb, vencedorId: sc.venceu ? c.id : sc.rival.id, pen: pl.pen, meuId: c.id
    }));
  }

  const rInt = resInter || qCtx?.resInter || null;
  const qInt = typeof montarQuadroIntercontinental === 'function'
    ? montarQuadroIntercontinental({ resInter: rInt, fallback: qCtx?.inter, meuId: c.id })
    : (qCtx?.inter?.mm ? montarQuadroMata({ id: 'intercontinental', nome: 'Copa Intercontinental', mm: qCtx.inter.mm, times: qCtx.inter.times, meuId: c.id }) : null);
  if (qInt) lista.push(qInt);

  const rMun = resMundial || qCtx?.resMundial || null;
  const qMun = typeof montarQuadroMundial === 'function'
    ? montarQuadroMundial({ resMundial: rMun, fallback: qCtx?.mundial, meuId: c.id })
    : (qCtx?.mundial?.mm ? montarQuadroMata({ id: 'mundial', nome: 'Copa do Mundo de Clubes', mm: qCtx.mundial.mm, times: qCtx.mundial.times, meuId: c.id }) : null);
  if (qMun) lista.push(qMun);

  if (Array.isArray(sel?.quadros)) {
    for (const qSel of sel.quadros) if (qSel) lista.push(qSel);
  }

  return lista;
}
