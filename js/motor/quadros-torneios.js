// ===== MOTOR: QUADROS DE TORNEIOS PÓS-FINAIS (SUPERCOPAS, INTERCONTINENTAL E MUNDIAL) =====
// Constrói snapshots detalhados consumidos por js/motor/quadros.js e js/ui/quadros-chaves.js.

const _Q_INTER_NOMES = ['Copa África-Ásia-Pacífico', 'Dérbi das Américas', 'Copa Challenger', 'Final'];
const _Q_INTER_TACAS = ['Copa África-Ásia-Pacífico', 'Dérbi das Américas', 'Copa Challenger', 'Copa Intercontinental'];

function _qNormPernas(pernas) {
  if (!Array.isArray(pernas) || !pernas.length) return null;
  return pernas.map(p => ({
    ga: p?.ga ?? null,
    gb: p?.gb ?? null,
    casa: p?.casa ?? null
  }));
}

function _qNormJogoChave(g, mapa, meuId, bandeira = false, defaults = null) {
  if (!g) return null;
  const pernas = _qNormPernas(g.pernas);
  const item = {
    a: typeof g.a === 'object' && g.a ? _qRef(g.a.id, mapa, meuId, bandeira) : _qRef(g.a, mapa, meuId, bandeira),
    b: typeof g.b === 'object' && g.b ? _qRef(g.b.id, mapa, meuId, bandeira) : _qRef(g.b, mapa, meuId, bandeira),
    ga: g.ga ?? null,
    gb: g.gb ?? null,
    v: g.v ?? null
  };
  if (g.pen) item.pen = g.pen;
  if (pernas) item.pernas = pernas;
  const unico = g.unico !== undefined
    ? !!g.unico
    : (pernas && pernas.length >= 2 ? false : (defaults?.unico !== undefined ? !!defaults.unico : undefined));
  if (unico !== undefined) item.unico = unico;
  const neutro = g.neutro !== undefined
    ? !!g.neutro
    : (defaults?.neutro !== undefined ? !!defaults.neutro : undefined);
  if (neutro !== undefined) item.neutro = neutro;
  const titulo = g.titulo || defaults?.titulo || null;
  if (titulo) item.titulo = titulo;
  return item;
}

function montarQuadroSupercopa({ id, nome, res = null, st = null, fallback = null, meuClubeObj = null, meuId = null }) {
  if (res) {
    const mapa = _qMapa(res.times);
    const nm = res.nome || nome;
    const jogo = _qNormJogoChave(res, mapa, meuId, false, {
      unico: !Array.isArray(res.pernas),
      neutro: !!res.neutro,
      titulo: nm
    });
    const camp = res.v ? _qRef(res.v, mapa, meuId) : null;
    return {
      id, nome: nm, comp: nm, tipo: 'duelo',
      status: _qStatusDeCampeao(camp, !!camp),
      ...(camp ? { campeao: camp } : {}),
      fases: [{ tam: 2, nome: 'Final', taca: nm, jogos: [jogo] }]
    };
  }

  if (st && st.a && st.b) {
    const mapa = _qMapa([st.a, st.b]);
    const nm = st.nome || nome;
    const unico = !!st.regra?.unico;
    const neutro = !!st.regra?.neutro;
    let ga = null, gb = null, pernas = null;
    if (!unico && st.ida) {
      const euSouA = meuId && meuId === st.a.id;
      const g1a = euSouA ? st.ida.gp : st.ida.gc;
      const g1b = euSouA ? st.ida.gc : st.ida.gp;
      const casa1 = st.ida.casa ? meuId : (euSouA ? st.b.id : st.a.id);
      pernas = [{ ga: g1a, gb: g1b, casa: casa1 }];
      ga = g1a; gb = g1b;
    }
    const jogo = {
      a: _qRef(st.a.id, mapa, meuId),
      b: _qRef(st.b.id, mapa, meuId),
      ga, gb, v: null, unico, neutro, titulo: nm,
      ...(pernas ? { pernas } : {})
    };
    return {
      id, nome: nm, comp: nm, tipo: 'duelo',
      status: 'em_andamento',
      fases: [{ tam: 2, nome: 'Final', taca: nm, jogos: [jogo] }]
    };
  }

  if (fallback && fallback.rival && meuClubeObj) {
    const pl = placarConfronto(meuClubeObj.fs, fallback.rival.fs, fallback.venceu);
    const nm = fallback.nome || nome;
    return montarQuadroDuelo({
      id, nome: nm, a: meuClubeObj, b: fallback.rival,
      ga: pl.ga, gb: pl.gb, vencedorId: fallback.venceu ? meuClubeObj.id : fallback.rival.id,
      pen: pl.pen, meuId, unico: true, neutro: true, titulo: nm
    });
  }

  return null;
}

function montarQuadroIntercontinental({ resInter = null, stInter = null, fallback = null, meuId = null }) {
  if (resInter && Array.isArray(resInter.fases) && resInter.fases.length) {
    const mapa = _qMapa(resInter.times);
    const uefaObj = (resInter.times || []).find(t => t?.conf === 'UEFA');
    const uefaId = uefaObj?.id || resInter.fases[3]?.jogos?.[0]?.a || null;
    const uefaRef = uefaId ? _qRef(uefaId, mapa, meuId) : null;
    const fases = resInter.fases.map((f, idx) => {
      const taca = f.taca || _Q_INTER_TACAS[idx] || null;
      const nomeFase = f.fase || f.nome || _Q_INTER_NOMES[idx] || 'Final';
      const jogos = (f.jogos || []).map(g => _qNormJogoChave(g, mapa, meuId, false, { unico: true, neutro: true, titulo: taca }));
      return {
        tam: f.tam || 2,
        nome: nomeFase,
        ...(taca ? { taca } : {}),
        ...(idx === 3 && uefaRef ? { entraFinal: uefaRef } : {}),
        jogos
      };
    });
    const camp = resInter.campeao ? _qRef(resInter.campeao, mapa, meuId) : null;
    const nm = resInter.nome || 'Copa Intercontinental';
    return {
      id: 'intercontinental', nome: nm, comp: nm, tipo: 'mata', formato: 'intercontinental',
      ...(uefaRef ? { diretoFinal: uefaRef } : {}),
      status: _qStatusDeCampeao(camp, !!camp),
      ...(camp ? { campeao: camp } : {}),
      fases
    };
  }

  if (stInter) {
    const times = [stInter.uefa, stInter.conmebol, stInter.concacaf, stInter.afc, stInter.caf].filter(Boolean);
    const mapa = _qMapa(times);
    const uefaRef = stInter.uefa ? _qRef(stInter.uefa.id, mapa, meuId) : null;
    const mk = (d, aId, bId, taca) => (d
      ? _qNormJogoChave(d, mapa, meuId, false, { unico: true, neutro: true, titulo: taca })
      : { a: _qRef(aId, mapa, meuId), b: _qRef(bId, mapa, meuId), ga: null, gb: null, v: null, unico: true, neutro: true, titulo: taca });
    const fases = [
      { tam: 2, nome: _Q_INTER_NOMES[0], taca: _Q_INTER_TACAS[0], jogos: [mk(stInter.d1, stInter.afc?.id, stInter.caf?.id, _Q_INTER_TACAS[0])] },
      { tam: 2, nome: _Q_INTER_NOMES[1], taca: _Q_INTER_TACAS[1], jogos: [mk(stInter.d2, stInter.conmebol?.id, stInter.concacaf?.id, _Q_INTER_TACAS[1])] },
      { tam: 2, nome: _Q_INTER_NOMES[2], taca: _Q_INTER_TACAS[2], jogos: [mk(stInter.d3, stInter.d1?.v || null, stInter.d2?.v || null, _Q_INTER_TACAS[2])] },
      { tam: 2, nome: _Q_INTER_NOMES[3], taca: _Q_INTER_TACAS[3], ...(uefaRef ? { entraFinal: uefaRef } : {}), jogos: [mk(stInter.d4, stInter.uefa?.id, stInter.d3?.v || null, _Q_INTER_TACAS[3])] }
    ];
    const camp = stInter.d4?.v ? _qRef(stInter.d4.v, mapa, meuId) : null;
    return {
      id: 'intercontinental', nome: 'Copa Intercontinental', comp: 'Copa Intercontinental',
      tipo: 'mata', formato: 'intercontinental',
      ...(uefaRef ? { diretoFinal: uefaRef } : {}),
      status: _qStatusDeCampeao(camp, !!camp),
      ...(camp ? { campeao: camp } : {}),
      fases
    };
  }

  if (fallback?.mm) {
    return montarQuadroMata({ id: 'intercontinental', nome: 'Copa Intercontinental', mm: fallback.mm, times: fallback.times, meuId });
  }
  return null;
}

function montarQuadroMundial({ resMundial = null, stMundial = null, fallback = null, meuId = null }) {
  if (resMundial && Array.isArray(resMundial.grupos) && resMundial.grupos.length) {
    const mapa = _qMapa(resMundial.times);
    const grupos = resMundial.grupos.map((g, idx) => {
      const letra = String(g.nome || '').replace(/^Grupo\s+/i, '').trim() || String.fromCharCode(65 + idx);
      const tabela = (g.tabela || []).map((l, pos) => ({
        id: l.id,
        nome: l.nome || _qNomeDe(l.id, mapa),
        pts: l.pts ?? 0, j: l.j ?? 0, v: l.v ?? 0, e: l.e ?? 0, d: l.d ?? 0,
        gp: l.gp ?? 0, gc: l.gc ?? 0, sg: l.sg ?? ((l.gp ?? 0) - (l.gc ?? 0)),
        ...(l.eu || (meuId && l.id === meuId) ? { eu: true } : {}),
        ...(l.zona ? { zona: l.zona } : (pos < 2 ? { zona: 'classif' } : {}))
      }));
      return { nome: g.nome || `Grupo ${letra}`, letra, tabela };
    });
    const fases = Array.isArray(resMundial.fases) && resMundial.fases.length
      ? montarFasesChave({ fases: resMundial.fases }, mapa, meuId, false, false, { unico: true, neutro: true })
      : [];
    const camp = resMundial.campeao ? _qRef(resMundial.campeao, mapa, meuId) : null;
    const nm = resMundial.nome || 'Copa do Mundo de Clubes';
    return {
      id: 'mundial', nome: nm, comp: nm, tipo: 'mundial',
      status: _qStatusDeCampeao(camp, !!camp),
      ...(camp ? { campeao: camp } : {}),
      grupos,
      ...(fases.length ? { fases } : {})
    };
  }

  if (stMundial && Array.isArray(stMundial.grupos) && stMundial.grupos.length) {
    const mapa = _qMapa(stMundial.times, stMundial.chave);
    const grupos = stMundial.grupos.map((g, idx) => {
      const letra = String(g.nome || '').replace(/^Grupo\s+/i, '').trim() || String.fromCharCode(65 + idx);
      const tabela = _qTabelaDeObj(g.tab, meuId, { mapa, zonaFn: pos => (pos <= 2 ? 'classif' : '') });
      return { nome: g.nome || `Grupo ${letra}`, letra, tabela };
    });
    const fases = stMundial.chave
      ? montarFasesChave(stMundial.chave, mapa, meuId, false, true, { unico: true, neutro: true })
      : [];
    const campId = stMundial.chave?.vivos?.length === 1 ? stMundial.chave.vivos[0] : null;
    const camp = campId ? _qRef(campId, mapa, meuId) : null;
    return {
      id: 'mundial', nome: 'Copa do Mundo de Clubes', comp: 'Copa do Mundo de Clubes', tipo: 'mundial',
      status: _qStatusDeCampeao(camp, !!camp),
      ...(camp ? { campeao: camp } : {}),
      grupos,
      ...(fases.length ? { fases } : {})
    };
  }

  if (fallback?.mm) {
    return montarQuadroMata({ id: 'mundial', nome: 'Copa do Mundo de Clubes', mm: fallback.mm, times: fallback.times, meuId });
  }
  return null;
}

function montarQuadrosPosFinaisAgenda(ag, c) {
  const pf = ag?.posFinais;
  if (!pf) return [];
  const meuId = c?.id || ag.clube;
  const lista = [];
  const qSup = montarQuadroSupercopa({ id: 'supercopa', nome: pf.super?.nome || pf.resSuper?.nome, res: pf.resSuper, st: pf.super, meuId });
  if (qSup) lista.push(qSup);
  const qSupC = montarQuadroSupercopa({ id: 'supercopa_conti', nome: pf.superConti?.nome || pf.resSuperConti?.nome, res: pf.resSuperConti, st: pf.superConti, meuId });
  if (qSupC) lista.push(qSupC);
  const qInt = montarQuadroIntercontinental({ resInter: pf.resInter, stInter: pf.inter, meuId });
  if (qInt) lista.push(qInt);
  const qMun = montarQuadroMundial({ resMundial: pf.resMundial, stMundial: pf.mundial, meuId });
  if (qMun) lista.push(qMun);
  return lista;
}
