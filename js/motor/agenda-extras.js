// ===== MOTOR: TORNEIOS PÓS-FINAIS NA AGENDA (MODO JOGO A JOGO) =====
// Enfileira e resolve Supercopa Nacional, Supercopa Continental, Intercontinental e Mundial na agenda.

const COMPS_POS_FINAIS = new Set(['supercopa', 'superConti', 'inter', 'mundial']);

function ehCompPosFinal(k) {
  return COMPS_POS_FINAIS.has(k);
}

// Apura campeões de ligas, copas e continentais ao fim dos slots regulares da 2ª metade
// e enfileira os jogos reais de pós-finais que o clube do jogador disputar.
function enfileirarPosFinais(ag) {
  if (!ag || ag.metade !== 2 || ag.posFinaisIniciado) return false;
  ag.posFinaisIniciado = true;

  const c = clube(ag.clube) || meuClube();
  const pais = PAISES[c.pais], conf = CONTINENTAIS[pais.conf];
  const mesPos = calendarioEuropeu(c.pais) ? 5 : 11;

  // 1. Fechar liga do jogador e simular demais ligas
  rodarLiga(ag.lg, ag.lg.fim);
  const tabelas = {};
  for (const pp in PAISES) PAISES[pp].ligas.forEach((lg, div) => {
    tabelas[pp + div] = (pp === c.pais && div === c.div)
      ? tabelaAgenda(ag)
      : simularLiga(Object.values(E.clubes).filter(x => x.pais === pp && x.div === div), lg.jogos);
  });

  // 2. Fechar copa nacional do jogador e simular copas dos outros países
  if (!ag.copa.chave) {
    const doPais = Object.values(E.clubes).filter(x => x.pais === c.pais && !(ag.copa.fora && x.id === c.id));
    ag.copa.chave = criarChave(doPais, null, null, { tipo: 'copa', pais: c.pais });
  }
  const copaMeuPais = resultadoChave(ag.copa.chave);
  const copasPais = {};
  for (const pp in PAISES) {
    if (pp === c.pais) copasPais[pp] = copaMeuPais;
    else {
      const resP = mataMata(Object.values(E.clubes).filter(x => x.pais === pp), 6, { tipo: 'copa', pais: pp });
      copasPais[pp] = { campeao: resP.campeao };
    }
  }

  // 3. Fechar continental do jogador e simular demais continentais
  if (ag.conti) {
    while (ag.conti.dia < 6) rodarGrupo(ag.conti);
    if (!ag.conti.chave) fecharGrupo(ag.conti, ag.clube, { tipo: 'conti', conf: pais.conf });
    resultadoChave(ag.conti.chave);
  }
  const camp = {}, contiRes = {};
  for (const cf in CONTINENTAIS) for (const nivel of ['A', 'B', 'C']) {
    const cc = CONTINENTAIS[cf]; if (!cc[nivel]) continue;
    const grupoMeu = ag.conti?.nivel === nivel && cf === pais.conf ? ag.conti : null;
    const times = grupoMeu ? grupoMeu.times
      : Object.keys(E.conti).filter(id => E.conti[id] === nivel && PAISES[clube(id).pais].conf === cf).map(clube);
    if (nivel === 'A' && !grupoMeu) times.push(...montarTimesExtrasConti(cf));
    const r = grupoMeu ? resultadoChave(grupoMeu.chave) : mataMata(times, 5.5, { tipo: 'conti', conf: cf });
    const vencedor = times.find(t => t.id === r.campeao);
    camp[cf + nivel] = normalizarTimeTorneio(vencedor, cf);
    if (cf === pais.conf) contiRes[cf + nivel] = { nome: cc[nivel], mm: r, times: times.map(t => normalizarTimeTorneio(t, cf)) };
  }

  const pf = {
    tabelas, copasPais, copa: copaMeuPais, camp, contiRes,
    super: null, superConti: null, inter: null, mundial: null,
    resSuper: null, resSuperConti: null, resInter: null, resMundial: null
  };
  ag.posFinais = pf;

  const novos = [];

  // 4. Supercopa Nacional
  const parSuper = timesSupercopaNacional(c.pais, tabelas, copaMeuPais);
  if (parSuper) {
    const [a, b] = parSuper;
    if (a.id === c.id || b.id === c.id) {
      const regra = regraSupercopaNacional(c.pais);
      pf.super = { nome: pais.supercopa, a, b, regra, perna: 0, ida: null, saldo: 0, feito: false };
      for (let i = 0; i < regra.pernas; i++) novos.push({ k: 'supercopa', mata: true, mes: mesPos });
    } else {
      pf.resSuper = simularSupercopaNacional(c.pais, tabelas, copaMeuPais);
    }
  }

  // 5. Supercopa Continental (Recopa / Supercopa UEFA)
  if (conf.S && camp[pais.conf + 'A'] && camp[pais.conf + 'B']) {
    const a = camp[pais.conf + 'A'], b = camp[pais.conf + 'B'];
    if (a.id === c.id || b.id === c.id) {
      const regra = regraSupercopaContinental(pais.conf);
      pf.superConti = { nome: conf.S, conf: pais.conf, a, b, regra, perna: 0, ida: null, saldo: 0, feito: false };
      for (let i = 0; i < regra.pernas; i++) novos.push({ k: 'superConti', mata: true, mes: mesPos });
    } else {
      pf.resSuperConti = simularSupercopaContinental(pais.conf, a, b);
    }
  }

  // 6. Copa Intercontinental da FIFA
  const uefa = camp.UEFAA, conmebol = camp.CONMEBOLA, concacaf = camp.CONCACAFA, afc = camp.AFCA;
  const caf = sortearCampeaoCAF();
  const euInter = [uefa, conmebol, concacaf, afc].some(t => t?.id === c.id);
  if (euInter && uefa && conmebol && concacaf && afc) {
    const stI = { uefa, conmebol, concacaf, afc, caf, d1: null, d2: null, d3: null, d4: null, jogouPorFase: {}, feito: false };
    const mapaI = Object.fromEntries([uefa, conmebol, concacaf, afc, caf].map(t => [t.id, t]));
    if (uefa.id === c.id) {
      stI.d1 = montarDueloUnico(afc, caf, INTER_FASES[0].taca);
      stI.d2 = montarDueloUnico(conmebol, concacaf, INTER_FASES[1].taca);
      stI.d3 = montarDueloUnico(mapaI[stI.d1.v], mapaI[stI.d2.v], INTER_FASES[2].taca);
      novos.push({ k: 'inter', faseIdx: 3, mata: true, mes: mesPos });
    } else if (conmebol.id === c.id || concacaf.id === c.id) {
      stI.d1 = montarDueloUnico(afc, caf, INTER_FASES[0].taca);
      novos.push({ k: 'inter', faseIdx: 1, mata: true, mes: mesPos });
    } else if (afc.id === c.id) {
      stI.d2 = montarDueloUnico(conmebol, concacaf, INTER_FASES[1].taca);
      novos.push({ k: 'inter', faseIdx: 0, mata: true, mes: mesPos });
    }
    pf.inter = stI;
  } else {
    pf.resInter = simularIntercontinental(camp, caf);
  }

  // 7. Copa do Mundo de Clubes da FIFA (anos % 4 === 1)
  if (E.ano % 4 === 1) {
    const times32 = montarParticipantesMundial(camp, c.id);
    if (times32.some(t => t.id === c.id)) {
      const grupos = criarGruposMundial(times32);
      const meuGrupoIdx = grupos.findIndex(g => g.ids.includes(c.id));
      pf.mundial = { times: times32, grupos, meuGrupoIdx, dia: 0, chave: null, feito: false };
      for (let d = 0; d < 3; d++) novos.push({ k: 'mundial', etapa: 'grupo', mata: true, mes: mesPos });
    } else {
      pf.resMundial = simularMundialClubes(camp, c.id);
    }
  }

  if (novos.length) ag.slots.push(...novos);
  return novos.length > 0;
}

// ---------- Resolver slot pós-final ----------
function resolverSlotPosFinal(ag, s) {
  const pf = ag.posFinais;
  if (!pf) return null;
  const id = ag.clube;
  const base = { k: s.k, comp: s.k, mes: s.mes };

  if (s.k === 'supercopa' || s.k === 'superConti') {
    const st = s.k === 'supercopa' ? pf.super : pf.superConti;
    if (!st || st.feito) return null;
    const rival = st.a.id === id ? st.b : st.a;
    const unico = !!st.regra.unico, neutro = !!st.regra.neutro;
    const decide = unico || st.perna === 1;
    // Ida na casa de b (copa/Sul-Americana), volta na casa de a (liga/Libertadores)
    const mandIda = st.b.id;
    const casa = neutro ? true : (st.perna === 0 ? mandIda === id : mandIda !== id);
    const ida = (!unico && st.perna === 1 && st.ida) ? { pro: st.ida.gp, contra: st.ida.gc } : null;
    return {
      ...base, nome: st.nome, nivel: s.k === 'superConti' ? ag.nivelLiga + 4 : ag.nivelLiga,
      adv: { id: rival.id, nome: rival.nome, fs: rival.fs },
      casa, neutro, decide, saldo: st.saldo,
      rot: {
        fase: 'Final', perna: unico ? null : st.perna + 1, num: unico ? 1 : st.perna + 1, total: unico ? 1 : 2,
        unico, neutro, taca: st.nome, ida, ...(decide ? { decisiva: true } : {})
      }
    };
  }

  if (s.k === 'inter') {
    const st = pf.inter;
    if (!st || st.feito) return null;
    const mapa = Object.fromEntries([st.uefa, st.conmebol, st.concacaf, st.afc, st.caf].map(t => [t.id, t]));
    const fInfo = INTER_FASES[s.faseIdx];
    let tA, tB;
    if (s.faseIdx === 0) { tA = st.afc; tB = st.caf; }
    else if (s.faseIdx === 1) { tA = st.conmebol; tB = st.concacaf; }
    else if (s.faseIdx === 2) { tA = mapa[st.d1.v]; tB = mapa[st.d2.v]; }
    else { tA = st.uefa; tB = mapa[st.d3.v]; }
    if (!tA || !tB || (tA.id !== id && tB.id !== id)) return null;
    const rival = tA.id === id ? tB : tA;
    return {
      ...base, nome: 'Copa Intercontinental', faseIdx: s.faseIdx, nivel: 80,
      adv: { id: rival.id, nome: rival.nome, fs: rival.fs },
      casa: true, neutro: true, decide: true, saldo: 0,
      rot: {
        fase: fInfo.fase, perna: null, num: 1, total: 1,
        unico: true, neutro: true, taca: fInfo.taca, ida: null, decisiva: true
      }
    };
  }

  if (s.k === 'mundial') {
    const st = pf.mundial;
    if (!st || st.feito) return null;
    const mapa = Object.fromEntries(st.times.map(t => [t.id, t]));
    if (s.etapa === 'grupo') {
      if (st.dia >= 3) return null;
      const grp = st.grupos[st.meuGrupoIdx];
      const [i0, i1, i2, i3] = PARES_GRUPO[st.dia % 3];
      const euIdx = grp.ids.indexOf(id);
      const advIdx = euIdx === i0 ? i1 : euIdx === i1 ? i0 : euIdx === i2 ? i3 : i2;
      const rival = mapa[grp.ids[advIdx]];
      return {
        ...base, nome: 'Copa do Mundo de Clubes', etapa: 'grupo', nivel: 80,
        adv: { id: rival.id, nome: rival.nome, fs: rival.fs },
        casa: true, neutro: true,
        rot: {
          fase: `Fase de grupos (${grp.nome})`, jogo: st.dia + 1, perna: null, num: st.dia + 1, total: 3,
          unico: true, neutro: true, taca: null, ida: null
        }
      };
    }
    if (!st.chave || !vivoNaChave(st.chave, id)) return null;
    const restam = st.chave.vivos.length;
    const rivalId = rivalNaChave(st.chave, id);
    const [nomeR, fs] = st.chave.t[rivalId];
    return {
      ...base, nome: 'Copa do Mundo de Clubes', etapa: 'mata', nivel: 80,
      adv: { id: rivalId, nome: nomeR || clube(rivalId)?.nome || clubeExtra(rivalId)?.nome || '?', fs },
      casa: true, neutro: true, decide: true, saldo: 0,
      rot: {
        fase: nomeRodadaMata(restam), perna: null, num: 1, total: 1,
        unico: true, neutro: true, taca: restam === 2 ? 'Copa do Mundo de Clubes' : null, ida: null, decisiva: true
      }
    };
  }
  return null;
}

// ---------- Aplicar partida pós-final ----------
function aplicarPartidaPosFinal(ag, jogo, r) {
  const pf = ag.posFinais, id = ag.clube;
  if (!pf) return;

  if (r.k === 'supercopa' || r.k === 'superConti') {
    const st = r.k === 'supercopa' ? pf.super : pf.superConti;
    if (!st) return;
    if (jogo.decide) {
      const res = montarDueloFinalizado(st.nome, st.a, st.b, st.regra, {
        meuId: id, venci: !!r.passou, gp: r.gp, gc: r.gc, pen: r.pen,
        ida: st.ida, volta: { gp: r.gp, gc: r.gc, casa: jogo.casa }
      });
      st.feito = true;
      if (r.k === 'supercopa') pf.resSuper = res;
      else pf.resSuperConti = res;
      registrarDesfecho(ag, {
        k: r.k, nome: st.nome, status: r.passou ? 'campeao' : 'vice',
        fase: r.passou ? 'Campeão' : 'Vice', para: r.passou ? null : jogo.adv.nome, mes: jogo.mes
      }, r);
    } else {
      st.saldo += r.gp - r.gc;
      st.perna = 1;
      st.ida = { gp: r.gp, gc: r.gc, casa: jogo.casa };
    }
    return;
  }

  if (r.k === 'inter') {
    const st = pf.inter;
    if (!st) return;
    const mapa = Object.fromEntries([st.uefa, st.conmebol, st.concacaf, st.afc, st.caf].map(t => [t.id, t]));
    const idx = jogo.faseIdx, fInfo = INTER_FASES[idx];
    if (!st.jogouPorFase) st.jogouPorFase = {};
    st.jogouPorFase[idx] = !!r.jogou;
    const real = { meuId: id, venci: !!r.passou, gp: r.gp, gc: r.gc, pen: r.pen };
    if (idx === 0) st.d1 = montarDueloUnico(st.afc, st.caf, fInfo.taca, 6, real);
    else if (idx === 1) st.d2 = montarDueloUnico(st.conmebol, st.concacaf, fInfo.taca, 6, real);
    else if (idx === 2) st.d3 = montarDueloUnico(mapa[st.d1.v], mapa[st.d2.v], fInfo.taca, 6, real);
    else st.d4 = montarDueloUnico(st.uefa, mapa[st.d3.v], fInfo.taca, 6, real);

    if (r.passou) {
      registrarDesfecho(ag, { k: 'inter', nome: fInfo.taca, status: 'campeao', fase: 'Campeão', para: null, mes: jogo.mes }, r);
      if (idx === 0 || idx === 1) ag.slots.splice(ag.i + 1, 0, { k: 'inter', faseIdx: 2, mata: true, mes: jogo.mes });
      else if (idx === 2) ag.slots.splice(ag.i + 1, 0, { k: 'inter', faseIdx: 3, mata: true, mes: jogo.mes });
      else {
        st.feito = true;
        pf.resInter = montarResInter(st);
      }
    } else {
      registrarDesfecho(ag, {
        k: 'inter', nome: 'Copa Intercontinental', status: idx === 3 ? 'vice' : 'eliminado',
        fase: idx === 3 ? 'Vice' : fInfo.fase, para: jogo.adv.nome, mes: jogo.mes
      }, r);
      completarInterPendente(st);
      pf.resInter = montarResInter(st);
    }
    return;
  }

  if (r.k === 'mundial') {
    const st = pf.mundial;
    if (!st) return;
    const mapa = Object.fromEntries(st.times.map(t => [t.id, t]));
    if (jogo.etapa === 'grupo') {
      rodarGrupoMundial(st.grupos[st.meuGrupoIdx], st.dia, mapa, { id, gp: r.gp, gc: r.gc });
      for (let g = 0; g < st.grupos.length; g++) {
        if (g !== st.meuGrupoIdx) rodarGrupoMundial(st.grupos[g], st.dia, mapa);
      }
      st.dia++;
      if (st.dia >= 3) {
        st.chave = criarChaveMundial(st.grupos, st.times);
        if (vivoNaChave(st.chave, id)) {
          ag.slots.splice(ag.i + 1, 0, { k: 'mundial', etapa: 'mata', mata: true, mes: jogo.mes });
        } else {
          st.feito = true;
          pf.resMundial = finalizarResMundial(st.grupos, st.chave, st.times, id);
          const lider = ordenarTabela(st.grupos[st.meuGrupoIdx].tab)[0];
          registrarDesfecho(ag, {
            k: 'mundial', nome: 'Copa do Mundo de Clubes', status: 'eliminado',
            fase: 'Fase de grupos', para: mapa[lider?.id]?.nome || null, mes: jogo.mes
          }, r);
        }
      }
    } else {
      const restavam = st.chave.vivos.length;
      avancarChave(st.chave, id, r.passou, 5.5, { gp: r.gp, gc: r.gc, pen: r.pen });
      if (r.passou && vivoNaChave(st.chave, id)) {
        ag.slots.splice(ag.i + 1, 0, { k: 'mundial', etapa: 'mata', mata: true, mes: jogo.mes });
      } else {
        st.feito = true;
        pf.resMundial = finalizarResMundial(st.grupos, st.chave, st.times, id);
        if (r.passou && restavam === 2) {
          registrarDesfecho(ag, { k: 'mundial', nome: 'Copa do Mundo de Clubes', status: 'campeao', fase: 'Campeão', para: null, mes: jogo.mes }, r);
        } else {
          registrarDesfecho(ag, {
            k: 'mundial', nome: 'Copa do Mundo de Clubes', status: restavam === 2 ? 'vice' : 'eliminado',
            fase: nomeFase(restavam), para: jogo.adv.nome, mes: jogo.mes
          }, r);
        }
      }
    }
  }
}

function completarInterPendente(st) {
  const mapa = Object.fromEntries([st.uefa, st.conmebol, st.concacaf, st.afc, st.caf].map(t => [t.id, t]));
  if (!st.d1) st.d1 = montarDueloUnico(st.afc, st.caf, INTER_FASES[0].taca);
  if (!st.d2) st.d2 = montarDueloUnico(st.conmebol, st.concacaf, INTER_FASES[1].taca);
  if (!st.d3) st.d3 = montarDueloUnico(mapa[st.d1.v], mapa[st.d2.v], INTER_FASES[2].taca);
  if (!st.d4) st.d4 = montarDueloUnico(st.uefa, mapa[st.d3.v], INTER_FASES[3].taca);
  st.feito = true;
}

// Conclui pós-finais pendentes caso a agenda seja encerrada prematuramente
function concluirPosFinais(ag) {
  const pf = ag?.posFinais;
  if (!pf) return;
  if (pf.super && !pf.super.feito) {
    pf.super.feito = true;
    pf.resSuper = montarDueloFinalizado(pf.super.nome, pf.super.a, pf.super.b, pf.super.regra, null, pf.super.regra.unico ? null : pf.super.b.id);
  }
  if (pf.superConti && !pf.superConti.feito) {
    pf.superConti.feito = true;
    pf.resSuperConti = montarDueloFinalizado(pf.superConti.nome, pf.superConti.a, pf.superConti.b, pf.superConti.regra, null, pf.superConti.regra.unico ? null : pf.superConti.b.id);
  }
  if (pf.inter && !pf.inter.feito) {
    completarInterPendente(pf.inter);
    pf.resInter = montarResInter(pf.inter);
  }
  if (pf.mundial && !pf.mundial.feito) {
    const st = pf.mundial;
    const mapa = Object.fromEntries(st.times.map(t => [t.id, t]));
    while (st.dia < 3) {
      for (const g of st.grupos) rodarGrupoMundial(g, st.dia, mapa);
      st.dia++;
    }
    if (!st.chave) st.chave = criarChaveMundial(st.grupos, st.times);
    st.feito = true;
    pf.resMundial = finalizarResMundial(st.grupos, st.chave, st.times, ag.clube);
  }
}
