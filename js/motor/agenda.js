// ===== MOTOR: AGENDA DO SEMESTRE (modos mês a mês e jogo a jogo) =====
// E.agenda guarda o semestre em andamento e vai inteira para o localStorage.
// Quando a última partida termina, simularTemporada() fecha o semestre com o que aconteceu em campo.

const JOGOS_GRUPO_ESTADUAL = 8;
const COMPS_AGENDA = ['estadual', 'liga', 'copa', 'conti', 'supercopa', 'superConti', 'inter', 'mundial'];
const calendarioEuropeu = pais => ['UEFA', 'AFC'].includes(PAISES[pais].conf) && pais !== 'JAP';
const mesesDoSemestre = (pais, metade) => calendarioEuropeu(pais)
  ? (metade === 1 ? [7, 8, 9, 10, 11] : [0, 1, 2, 3, 4])
  : (metade === 1 ? [0, 1, 2, 3, 4, 5] : [6, 7, 8, 9, 10, 11]);
const ordemMesesSalario = (pais, metade) => calendarioEuropeu(pais)
  ? (metade === 1 ? [6, 7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5])
  : (metade === 1 ? [0, 1, 2, 3, 4, 5] : [6, 7, 8, 9, 10, 11]);
const nomeRodadaMata = restam => (restam === 2 ? 'Final' : nomeFase(restam));

// distribui n jogos no pedaço [de, ate) do semestre
const espalhar = (n, de, ate, dados) => Array.from({ length: n }, (_, i) => ({ t: de + (ate - de) * ((i + 0.5) / n), ...dados }));
const rodadasMata = n => Math.floor(Math.log2(Math.max(1, n)));

function criarAgenda() {
  garantirFinancas();
  const c = meuClube(), pais = PAISES[c.pais], liga = ligaDe(c), metade = E.metade || 1, ant = E.parcial, efFin = efeitosFinanceiros();
  for (const x of Object.values(E.clubes)) x.fs = x.f + normal(0, 1.5);
  c.fs += (E.mod.clube || 0) + (E.rep.vest - 50) * 0.014;

  const timesLiga = Object.values(E.clubes).filter(x => x.pais === c.pais && x.div === c.div);
  const nivelLiga = soma(timesLiga, x => x.f) / timesLiga.length;
  const mesmoClube = !!ant && ant.clube === c.id, metadeLiga = Math.floor(liga.jogos / 2);
  const nomesElenco = typeof obterRegistroElencoMundo === 'function'
    ? obterRegistroElencoMundo({ timeId: c.id, clubeNome: c.nome, pais: c.pais, ehSelecao: false })
        .jogadores.filter(x => x && x.pos !== 'GOL' && (!E.j?.nome || x.nome.toLowerCase() !== E.j.nome.trim().toLowerCase())).map(x => x.nome)
    : null;
  const ag = {
    metade, clube: c.id, nivelLiga, ovrAntes: ovr(), i: 0, prox: null, feitos: 0, ausencias: 0,
    fora: 0, foraMotivo: null, somaNotas: 0, qtdNotas: 0,
    st: Object.fromEntries(COMPS_AGENDA.map(k => [k, criarTotais()])),
    hist: [], avisos: [], desfechos: [], imprevistos: [], lesao: null, lesaoAtual: null, encerradoPor: null, completa: false, aoVivo: null,
    nomes: (nomesElenco && nomesElenco.length) ? nomesElenco : ((mesmoClube && ant.nomes) || Array.from({ length: 9 }, () => sobrenomeDe(c.pais))),
    lg: null, est: null, copa: null, conti: null, posFinais: null, posFinaisIniciado: false
  };

  // liga: continua a tabela do 1º semestre ou monta uma equivalente
  let lg = metade === 2 && ant?.ligaRodadas;
  if (!lg || lg.pais !== c.pais || lg.div !== c.div) {
    lg = criarLigaRodadas(c.pais, c.div);
    if (metade === 2) {
      rodarLiga(lg, rodadaDoJogo(lg, c.id, metadeLiga));
      if (ant?.tab1 && ant.paisSem1 === c.pais && ant.divSem1 === c.div) herdarTabela(lg, ant.tab1);
    }
  }
  lg.fim = rodadaDoJogo(lg, c.id, metade === 1 ? metadeLiga : liga.jogos);
  ag.lg = lg;
  let jogosLiga = 0;
  for (let r = lg.prox; r < lg.fim; r++) if (jogosDaRodada(lg, r).some(x => x.includes(c.id))) jogosLiga++;

  const temEstadual = metade === 1 && temEstadualPara(c);
  const slots = espalhar(jogosLiga, temEstadual ? 0.4 : 0, 0.98, { k: 'liga' });

  if (temEstadual) {
    const rivais = montarTimesEstadual(c.uf);
    ag.est = { times: rivais, pts: Object.fromEntries(rivais.map(x => [x.id, 0])), tab: Object.fromEntries(rivais.map(x => [x.id, linhaTabela()])), jogos: 0, chave: null };
    const nEstMata = totalJogosMataMata(rivais.length, { tipo: 'estadual' });
    slots.push(...espalhar(JOGOS_GRUPO_ESTADUAL, 0, 0.28, { k: 'estadual' }), ...espalhar(nEstMata, 0.29, 0.42, { k: 'estadual', mata: true }));
  }

  // copa nacional: fase preliminar no 1º semestre, mata-mata no 2º
  ag.copa = { fora: !!(mesmoClube && ant.copaFora), chave: null };
  if (metade === 1) slots.push({ t: 0.72, k: 'copa' });
  else if (!ag.copa.fora) {
    const nCopa = totalJogosMataMata(Object.values(E.clubes).filter(x => x.pais === c.pais).length, { tipo: 'copa', pais: c.pais });
    slots.push(...espalhar(nCopa, 0.04, 0.94, { k: 'copa', mata: true }));
  }

  // continental: três jogos do grupo em cada semestre e o mata-mata no fim
  const nivel = E.conti[c.id];
  if (nivel && CONTINENTAIS[pais.conf][nivel]) {
    let g = mesmoClube && ant.grupoConti?.nivel === nivel ? ant.grupoConti : null;
    if (!g) { g = criarGrupoConti(nivel, c.id); if (metade === 2) while (g.dia < 3) rodarGrupo(g); }
    ag.conti = g;
    slots.push(...espalhar(3, metade === 1 ? 0.35 : 0, metade === 1 ? 0.95 : 0.3, { k: 'conti' }));
    if (metade === 2) {
      const nMataConti = Math.max(2, Math.floor(maiorPotenciaDe2(g.times.length) / 2));
      const qtdMataConti = totalJogosMataMata(nMataConti, { tipo: 'conti', conf: pais.conf });
      slots.push(...espalhar(qtdMataConti, 0.32, 1, { k: 'conti', mata: true }));
    }
  }

  slots.push(...criarAgendaSelecao(ag, calendarioEuropeu(c.pais)));

  const meses = mesesDoSemestre(c.pais, metade);
  ag.slots = slots.sort((a, b) => a.t - b.t).map(({ t, ...s }) => ({ ...s, mes: s.mes ?? meses[Math.min(meses.length - 1, Math.floor(t * meses.length))] }));

  // lesão, suspensão e imprevisto usam as mesmas chances da simulação por semestre, só ganham data
  const certos = ag.slots.filter(s => !s.mata).length;
  if (E.mod.fora) { ag.fora = Math.round(certos * Math.min(0.95, E.mod.fora)); ag.foraMotivo = 'suspensao'; }
  const les = rolarLesaoSemestre(E.j, efFin);
  if (les.lesao) {
    const jogos = Math.max(1, Math.round((1 - les.disponivel) * certos));
    const m = les.lesao.match(/(\d+)\s*m[eê]s/);
    const meses = m ? +m[1] : Math.max(1, Math.round((1 - les.disponivel) * 5));
    ag.lesaoMarcada = { em: Math.floor(rnd() * Math.max(1, certos - jogos + 1)), jogos, meses, texto: les.lesao };
  }
  ag.imprevistoEm = Math.floor(rnd() * certos);

  E.agenda = ag; E.fase = 'agenda'; E.ofertas = null;
  acontecimentos(ag);
  if (typeof garantirCarrasco === 'function') garantirCarrasco(E);
  proximaPartida(ag);
  if (ag.prox) {
    const idx = ordemMesesSalario(c.pais, metade).indexOf(ag.prox.mes);
    ag.mesSal = idx >= 0 ? idx : 0;
  }
  return ag;
}

function registrarDesfecho(ag, d, r = null) {
  if (!ag) return null;
  if (!ag.desfechos) ag.desfechos = [];
  if (ag.desfechos.some(x => x.k === d.k && x.nome === d.nome)) return null;
  const item = {
    k: d.k, nome: d.nome, status: d.status, fase: d.fase ?? null, para: d.para ?? null,
    jogo: d.jogo ?? ag.hist.length,
    mes: d.mes ?? ag.prox?.mes ?? ag.slots[ag.i]?.mes ?? ag.hist[ag.hist.length - 1]?.mes ?? null
  };
  ag.desfechos.push(item);
  if (r) r.desfecho = { ...item };
  return item;
}

// ---------- próxima partida ----------
function resolverSlot(ag, s) {
  if (s.k === 'sel') return partidaSelecao(ag, s);
  if (typeof ehCompPosFinal === 'function' && ehCompPosFinal(s.k)) return resolverSlotPosFinal(ag, s);
  const c = meuClube(), base = { k: s.k, comp: s.k, mes: s.mes }, id = c.id;
  const time = x => ({ id: x.id, nome: x.nome, fs: x.fs });
  const mata = (ch, nome, nivel, meta) => {
    if (!vivoNaChave(ch, id)) return null;
    const restam = ch.vivos.length, rival = rivalNaChave(ch, id), [nomeR, fs] = ch.t[rival];
    const regra = regraFaseMata({ ...(meta || ch.meta || {}), tam: restam });
    const unico = !!regra.unico, neutro = !!regra.neutro;
    if (ch.perna === 0) ch.casa = neutro ? true : rnd() < 0.5;
    const decide = unico || ch.perna === 1;
    const casa = neutro ? true : (ch.perna === 0 ? ch.casa : !ch.casa);
    const ida = (!unico && ch.perna === 1 && ch.ida) ? { pro: ch.ida.gp, contra: ch.ida.gc } : null;
    return {
      ...base, nome, nivel, adv: { id: rival, nome: nomeR || clube(rival)?.nome || '?', fs }, casa, neutro,
      decide, saldo: ch.saldo,
      rot: {
        fase: nomeRodadaMata(restam), perna: unico ? null : ch.perna + 1,
        num: unico ? 1 : ch.perna + 1, total: unico ? 1 : 2,
        unico, neutro, taca: restam === 2 ? nome : null, ida,
        ...(decide ? { decisiva: true } : {})
      }
    };
  };

  if (s.k === 'liga') {
    const liga = ligaDe(c);
    for (let r = ag.lg.prox; r < ag.lg.fim; r++) {
      const par = jogosDaRodada(ag.lg, r).find(x => x.includes(id));
      if (par) {
        const num = ag.lg.tab[id].j + 1;
        const rot = { fase: 'Pontos corridos', rodada: num, totalRodadas: liga.jogos, perna: null, num, total: liga.jogos, unico: false, neutro: false, taca: null, ida: null };
        if (ag.metade === 2) {
          const est = estadoTituloLiga(ag.lg, id, liga.jogos);
          const jaCamp = (ag.desfechos || []).some(d => d.k === 'liga' && d.status === 'campeao');
          if (est.ultima) rot.ultima = true;
          if (!jaCamp && est.valeTitulo) { rot.valeTitulo = true; rot.decisiva = true; }
        }
        return { ...base, nome: liga.nome, nivel: ag.nivelLiga, adv: time(clube(par[0] === id ? par[1] : par[0])), casa: par[0] === id, neutro: false, rodada: r, rot };
      }
    }
    return null;
  }
  if (s.k === 'estadual') {
    const e = ag.est, nome = ESTADUAIS[c.uf], nivel = ag.nivelLiga - 4;
    if (!s.mata) return { ...base, nome, nivel, adv: time(sorteia(e.times.filter(x => x.id !== id))), casa: e.jogos % 2 === 0, neutro: false, rot: { fase: '1ª fase', jogo: e.jogos + 1, perna: null, num: e.jogos + 1, total: JOGOS_GRUPO_ESTADUAL, unico: false, neutro: false, taca: null, ida: null } };
    if (!e.chave) {
      e.chave = chaveEstadual(e, id);
      if (!e.passou) registrarDesfecho(ag, { k: 'estadual', nome, status: 'eliminado', fase: '1ª fase', para: null, mes: s.mes });
    }
    return mata(e.chave, nome, nivel, { tipo: 'estadual' });
  }
  if (s.k === 'copa') {
    const nome = PAISES[c.pais].copa, doPais = Object.values(E.clubes).filter(x => x.pais === c.pais);
    if (!s.mata) {
      const fracos = doPais.filter(x => x.id !== id).sort((a, b) => a.f - b.f);
      return { ...base, nome, nivel: ag.nivelLiga, adv: time(sorteia(fracos.slice(0, Math.max(4, Math.ceil(fracos.length / 4))))), casa: true, neutro: false, decide: true, saldo: 0, rot: { fase: '1ª fase', perna: null, num: 1, total: 1, unico: true, neutro: false, taca: null, ida: null, decisiva: true } };
    }
    const metaCopa = { tipo: 'copa', pais: c.pais };
    if (!ag.copa.chave) ag.copa.chave = criarChave(doPais.map(time), id, null, metaCopa);
    return mata(ag.copa.chave, nome, ag.nivelLiga, metaCopa);
  }
  const g = ag.conti, confId = PAISES[c.pais].conf, nome = CONTINENTAIS[confId][g.nivel];
  const nivel = ag.metade === 1 ? ag.nivelLiga + 2 : soma(g.times, x => x.fs) / g.times.length;
  if (!s.mata) {
    const adv = g.times.find(x => x.id === g.ids[g.dia % 3 + 1]);
    return { ...base, nome, nivel, adv: time(adv), casa: g.dia % 2 === 0, neutro: false, rot: { fase: 'Fase de grupos', jogo: g.dia + 1, perna: null, num: g.dia + 1, total: 6, unico: false, neutro: false, taca: null, ida: null } };
  }
  return mata(g.chave, nome, nivel, { tipo: 'conti', conf: confId });
}

function proximaPartida(ag = E.agenda) {
  if (!ag || ag.completa) return null;
  let nova = false;
  const buscar = () => {
    while (!ag.prox && ag.i < ag.slots.length) {
      ag.prox = resolverSlot(ag, ag.slots[ag.i]);
      if (ag.prox) nova = true;
      else ag.i++;
    }
  };
  buscar();
  if (!ag.prox && ag.metade === 2 && !ag.encerradoPor && !ag.posFinaisIniciado && typeof enfileirarPosFinais === 'function') {
    if (enfileirarPosFinais(ag)) buscar();
  }
  if (!ag.prox) concluirAgenda(ag);
  else if ((nova || !ag.prox.escalacao) && typeof prepararEscalacaoProx === 'function') prepararEscalacaoProx(ag, ag.prox);
  return ag.prox;
}

// ---------- resultado ----------
function aplicarPartida(ag, r) {
  const jogo = ag.prox, id = ag.clube, s = ag.st[r.k], daSelecao = r.k === 'sel';
  if (!daSelecao) s.total++;
  if (r.jogou && !daSelecao) {
    s.jogos++;
    for (const k of ['gols', 'ass', 'des', 'def', 'sg', 'sofridos']) s[k] += r[k];
    ag.somaNotas += r.nota; ag.qtdNotas++;
  }
  if (r.ausente) {
    ag.ausencias++;
    ag.fora = Math.max(0, ag.fora - 1);
    if (ag.lesaoAtual) {
      ag.lesaoAtual.restante = ag.foraMotivo === 'lesao' ? ag.fora : Math.max(0, ag.lesaoAtual.restante - 1);
      if (ag.lesaoAtual.restante <= 0) ag.lesaoAtual = null;
    }
    if (ag.fora === 0) ag.foraMotivo = null;
  }

  if (!daSelecao) {
    if (typeof registrarConfrontoRival === 'function') registrarConfrontoRival(jogo.adv.nome, r.gp, r.gc, r.jogou ? r.gols : 0, r.jogou ? r.ass : 0);
    if (r.leiDoEx && r.jogou && r.gols > 0) E.leiDoExPendente = { clube: jogo.adv.nome, gols: r.gols };
  }
  if (daSelecao) aplicarPartidaSelecao(ag, jogo, r);
  else if (typeof ehCompPosFinal === 'function' && ehCompPosFinal(r.k)) aplicarPartidaPosFinal(ag, jogo, r);
  else if (r.k === 'liga') {
    rodarLiga(ag.lg, jogo.rodada + 1, { id, rodada: jogo.rodada, gp: r.gp, gc: r.gc });
    if (ag.metade === 2) {
      const est = estadoTituloLiga(ag.lg, id, ligaDe(clube(id)).jogos);
      if (est.campeaoConfirmado) registrarDesfecho(ag, { k: 'liga', nome: jogo.nome, status: 'campeao', fase: 'Campeão', para: null, mes: jogo.mes }, r);
      else if (est.encerrou) {
        const liderNome = est.lider ? clube(est.lider)?.nome || null : null;
        registrarDesfecho(ag, { k: 'liga', nome: jogo.nome, status: est.pos === 2 ? 'vice' : 'fim', fase: est.pos + 'º lugar', para: liderNome, mes: jogo.mes }, r);
      }
    }
  } else if (jogo.decide !== undefined && r.rot.perna !== undefined) {
    if (r.k === 'copa' && !ag.slots[ag.i].mata) {
      ag.copa.pre = {
        a: jogo.casa ? id : jogo.adv.id, b: jogo.casa ? jogo.adv.id : id,
        ga: jogo.casa ? r.gp : r.gc, gb: jogo.casa ? r.gc : r.gp,
        advNome: jogo.adv.nome, passou: !!r.passou,
        pen: r.gp === r.gc ? (r.passou === jogo.casa ? [5, 4] : [4, 5]) : null
      };
      if (!r.passou) { ag.copa.fora = true; registrarDesfecho(ag, { k: 'copa', nome: jogo.nome, status: 'eliminado', fase: '1ª fase', para: jogo.adv.nome, mes: jogo.mes }, r); }
    } else {
      const ch = (r.k === 'estadual' ? ag.est : ag[r.k]).chave;
      if (jogo.decide) {
        const restavam = ch.vivos.length;
        const plMeu = (!jogo.rot?.unico && ch.ida)
          ? { gp: ch.ida.gp + r.gp, gc: ch.ida.gc + r.gc, ida: ch.ida, volta: { gp: r.gp, gc: r.gc, casa: jogo.casa }, pen: r.pen }
          : { gp: r.gp, gc: r.gc, pen: r.pen };
        avancarChave(ch, id, r.passou, 5.5, plMeu);
        if (r.passou && restavam === 2) registrarDesfecho(ag, { k: r.k, nome: jogo.nome, status: 'campeao', fase: 'Campeão', para: null, mes: jogo.mes }, r);
        else if (!r.passou) registrarDesfecho(ag, { k: r.k, nome: jogo.nome, status: restavam === 2 ? 'vice' : 'eliminado', fase: nomeFase(restavam), para: jogo.adv.nome, mes: jogo.mes }, r);
      } else { ch.saldo += r.gp - r.gc; ch.perna = 1; ch.ida = { gp: r.gp, gc: r.gc, casa: jogo.casa }; }
    }
  } else if (r.k === 'estadual') {
    const e = ag.est; e.jogos++;
    if (!e.tab) e.tab = Object.fromEntries(e.times.map(x => [x.id, { pts: e.pts[x.id] || 0, j: Math.max(0, e.jogos - 1), v: 0, e: 0, d: 0, gp: 0, gc: 0 }]));
    for (const x of e.times) {
      const [a, b] = x.id === id ? [r.gp, r.gc] : placarRapido(x.fs, sorteia(e.times).fs);
      const pts = a > b ? 3 : a === b ? 1 : 0;
      e.pts[x.id] += pts;
      const lx = e.tab[x.id];
      if (lx) { lx.j++; lx.gp += a; lx.gc += b; lx.pts += pts; if (a > b) lx.v++; else if (a < b) lx.d++; else lx.e++; }
    }
    if (e.jogos >= JOGOS_GRUPO_ESTADUAL && !e.chave) {
      e.chave = chaveEstadual(e, id);
      if (!e.passou) registrarDesfecho(ag, { k: 'estadual', nome: jogo.nome, status: 'eliminado', fase: '1ª fase', para: null, mes: jogo.mes }, r);
    }
  } else if (r.k === 'conti') {
    rodarGrupo(ag.conti, r);
    if (ag.conti.dia === 6) {
      const fg = fecharGrupo(ag.conti, id, { tipo: 'conti', conf: PAISES[clube(id).pais].conf });
      if (!fg.passou) registrarDesfecho(ag, { k: 'conti', nome: jogo.nome, status: 'eliminado', fase: 'Fase de grupos', para: fg.liderNome, mes: jogo.mes }, r);
    }
  }

  const { lances, ...curto } = r;
  ag.hist.push(curto);
  if (typeof gerarPostsPosPartida === 'function') gerarPostsPosPartida(E, r);
  ag.i++; ag.prox = null; ag.aoVivo = null;
  if (!daSelecao) ag.feitos++; // lesão e suspensão contam em jogos do clube
  acontecimentos(ag);
  proximaPartida(ag);
  if (typeof processarNovidadesPosPartida === 'function') processarNovidadesPosPartida(E, r, ag.prox);
  if (ag.prox && typeof creditarSalarioMeses === 'function') {
    const ord = ordemMesesSalario(clube(ag.clube).pais, ag.metade);
    const idxAnt = ag.mesSal != null ? ag.mesSal : ord.indexOf(jogo.mes);
    const idxNovo = ord.indexOf(ag.prox.mes);
    if (idxNovo > idxAnt && idxAnt >= 0) { creditarSalarioMeses(idxNovo - idxAnt, ag.metade); ag.mesSal = idxNovo; }
  }
  return r;
}

// lesões e imprevistos que caem entre uma partida e outra
function acontecimentos(ag) {
  const les = ag.lesaoMarcada;
  if (les && ag.feitos >= les.em) {
    ag.lesao = les.texto; ag.lesaoMarcada = null;
    const mes = ag.slots[ag.i]?.mes ?? ag.prox?.mes ?? ag.hist[ag.hist.length - 1]?.mes ?? null;
    const ate = ag.feitos + les.jogos;
    if (les.jogos >= ag.fora) { ag.fora = les.jogos; ag.foraMotivo = 'lesao'; }
    ag.lesaoAtual = { texto: les.texto, em: ag.feitos, ate, jogos: les.jogos, meses: les.meses || null, mes, restante: ag.foraMotivo === 'lesao' ? ag.fora : les.jogos };
    ag.avisos.push({ tipo: 'lesao', texto: les.texto, em: ag.feitos, ate, mes, jogos: les.jogos, meses: les.meses || null });
  }
  if (ag.imprevistoEm !== null && ag.feitos >= ag.imprevistoEm) sortearImprevistoAgenda(ag);
}
function sortearImprevistoAgenda(ag) {
  ag.imprevistoEm = null;
  const imp = sortearImprevisto(ag.metade);
  if (!imp.imprevisto) return;
  ag.imprevistos.push(imp.imprevisto);
  const restam = ag.slots.slice(ag.i).filter(s => !s.mata).length, jogos = Math.round(restam * (1 - imp.multDisp));
  if (jogos > ag.fora) { ag.fora = jogos; ag.foraMotivo = 'imprevisto'; }
  if (imp.encerradoPor) { ag.encerradoPor = imp.encerradoPor; concluirAgenda(ag); }
}

// termina o que ficou sem jogar (outros clubes, ou a sua carreira que acabou no meio)
function concluirAgenda(ag) {
  if (ag.completa) return;
  ag.completa = true; ag.prox = null; ag.aoVivo = null;
  if (ag.imprevistoEm !== null) sortearImprevistoAgenda(ag);
  if (ag.sel) concluirSelecao(ag);
  rodarLiga(ag.lg, ag.lg.fim);
  if (ag.est) resultadoChave(ag.est.chave ??= chaveEstadual(ag.est, ag.clube));
  if (ag.metade === 2) {
    const cAg = clube(ag.clube);
    if (!ag.copa.chave) {
      const times = Object.values(E.clubes).filter(x => x.pais === cAg.pais && !(ag.copa.fora && x.id === ag.clube));
      ag.copa.chave = criarChave(times, null, null, { tipo: 'copa', pais: cAg.pais });
    }
    resultadoChave(ag.copa.chave);
    if (ag.conti) {
      while (ag.conti.dia < 6) rodarGrupo(ag.conti);
      if (!ag.conti.chave) fecharGrupo(ag.conti, ag.clube, { tipo: 'conti', conf: PAISES[cAg.pais].conf });
      resultadoChave(ag.conti.chave);
    }
    if (typeof concluirPosFinais === 'function') concluirPosFinais(ag);
  }
}

// ---------- ações ----------
function jogarProxima(autoFechar = false) {
  const ag = E.agenda, jogo = proximaPartida(ag);
  if (jogo) aplicarPartida(ag, ag.aoVivo?.r || prepararPartida(ag, jogo));
  return autoFechar ? fecharAgendaSePronta() : !!E.agenda?.completa;
}
function jogarMes(autoFechar = false) {
  const mes = proximaPartida()?.mes;
  while (E.agenda && proximaPartida()?.mes === mes) jogarProxima(false);
  return autoFechar ? fecharAgendaSePronta() : !!E.agenda?.completa;
}
function jogarRestoAgenda() {
  while (E.agenda && proximaPartida()) jogarProxima(false);
  return fecharAgendaSePronta();
}
function compactarJogosAgenda(ag, sem, c) {
  if (!ag?.hist?.length) return [];
  return ag.hist.filter(Boolean).map(({ lances, escalacao, ...limpo }) => ({
    ...limpo, sem: limpo.sem || sem || ag.metade || 1,
    clubeId: limpo.clubeId || c?.id || ag.clube || null, clubeNome: limpo.clubeNome || c?.nome || null
  }));
}
function comecarAoVivo(tempo) {
  const ag = E.agenda, jogo = proximaPartida(ag);
  if (!jogo) return null;
  const r = prepararPartida(ag, jogo, true);
  let tempoFinal = tempo;
  if (tempoFinal === 'jogar') {
    if (r.ausente || E?.novidades?.suspensoCPI > 0) {
      if (E?.novidades?.suspensoCPI > 0) { r.ausente = 'suspensao'; r.jogou = false; r.gols = 0; r.ass = 0; r.des = 0; r.def = 0; r.sg = 0; r.nota = 0; }
      tempoFinal = 'padrao';
    } else {
      r.jogou = true; r.entrou = 0; r.saiu = 0;
      if (r.escalacao) {
        const { titulares: tits, banco } = r.escalacao;
        if (Array.isArray(tits) && Array.isArray(banco) && !tits.some(t => t?.ehUsuario)) {
          const idxB = banco.findIndex(b => b?.ehUsuario);
          if (idxB >= 0) {
            const vagaEu = typeof escVagaPosicao === 'function' ? escVagaPosicao(E.j.pos) : 9;
            const antigo = tits[vagaEu], euB = banco[idxB];
            const numEu = (typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : null) || (typeof escNumCamisa === 'function' ? escNumCamisa(vagaEu) : (antigo?.num || 9));
            tits[vagaEu] = { slot: vagaEu, num: numEu, pos: E.j.pos, nome: E.j.nome, ehUsuario: true };
            if (antigo) banco[idxB] = { slot: euB.slot, num: euB.num || 19, pos: antigo.pos, nome: antigo.nome, ehUsuario: false };
            r.escalacao.statusUsuario = 'titular';
            if (typeof garantirCamisasUnicasEscalacao === 'function') garantirCamisasUnicasEscalacao(r.escalacao, { numUsuario: numEu });
            else if (typeof garantirCamisasUnicasTime === 'function') garantirCamisasUnicasTime(tits, banco, { numUsuario: numEu });
          }
        }
        r.escalacao.subs = [];
        if (r.escalacao.adversario) r.escalacao.adversario.subs = [];
      }
    }
  }
  ag.aoVivo = { r, tempo: tempoFinal, min: 0 };
  return ag.aoVivo;
}
function finalizarAoVivoJogado(res) {
  const ag = E?.agenda, av = ag?.aoVivo;
  if (!ag || !av?.r || !res) return null;
  const r = av.r, jogo = ag.prox || proximaPartida(ag);
  const num0 = v => Math.max(0, Math.round(Number(v) || 0));
  const minPos = v => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
  const gp = num0(res.gp), gc = num0(res.gc);
  Object.assign(r, {
    gp, gc, dif: gp - gc, gols: num0(res.gols), ass: num0(res.ass), des: num0(res.des), def: num0(res.def),
    sofridos: gc, sg: gc === 0 ? 1 : 0, jogou: true, ausente: null,
    entrou: minPos(res.entrou), saiu: minPos(res.saiu),
    pen: Array.isArray(res.pen) && res.pen.length === 2 ? [res.pen[0], res.pen[1]] : null
  });
  const cartoes = res.cartoes && typeof res.cartoes === 'object'
    ? { euAmarelos: num0(res.cartoes.euAmarelos), euVermelho: Boolean(res.cartoes.euVermelho) } : null;
  if (cartoes) { r.cartoes = cartoes; r.amarelo = cartoes.euAmarelos > 0; r.expulso = cartoes.euVermelho; }
  if (Array.isArray(res.comemoracoesEu)) r.comemoracoesEu = res.comemoracoesEu;
  if (res.teveInvasao) r.teveInvasao = true;

  if (typeof res.nota === 'number' && Number.isFinite(res.nota)) {
    r.nota = +Math.min(10, Math.max(4, res.nota)).toFixed(1);
  } else {
    const efFin = typeof efeitosFinanceiros === 'function' ? efeitosFinanceiros() : { rende: 0 };
    const ehNeutro = !!(jogo?.neutro || jogo?.rot?.neutro || r.neutro);
    const mando = ehNeutro ? 0 : (jogo ? jogo.casa : r.casa) ? 1.5 : -1.5;
    const nivel = jogo?.adv?.fs != null ? jogo.adv.fs - mando : (jogo?.nivel ?? ag.nivelLiga ?? 72);
    r.nota = notaDaPartida(r, nivel, gp, gc, efFin);
  }

  if (jogo?.decide) {
    const saldo = (jogo.saldo || 0) + gp - gc;
    if (saldo === 0) {
      if (!r.pen || r.pen[0] === r.pen[1]) {
        const venci = rnd() < logistica((r.dif || 0) / 12), perde = 2 + Math.floor(rnd() * 3);
        r.pen = venci ? [perde + 1, perde] : [perde, perde + 1];
      }
    } else r.pen = null;
    r.passou = saldo > 0 || (saldo === 0 && r.pen[0] > r.pen[1]);
  } else r.pen = null;

  jogarProxima(false);
  if (cartoes?.euVermelho && !ag.completa && ag.fora <= 0) {
    ag.fora = 1; ag.foraMotivo = 'suspensao';
    if (ag.prox && typeof prepararEscalacaoProx === 'function') prepararEscalacaoProx(ag, ag.prox);
  }
  if (ag.aoVivo) ag.aoVivo = null;
  if (typeof salvar === 'function') salvar();
  return r;
}
if (typeof window !== 'undefined') window.finalizarAoVivoJogado = finalizarAoVivoJogado;
function fecharAgendaSePronta() {
  if (!E.agenda?.completa) return false;
  simularTemporada();
  E.agenda = null;
  return true;
}

// ---------- leitura pelo motor da temporada ----------
const agendaPronta = metade => (E.agenda?.completa && E.agenda.metade === metade && E.agenda.clube === E.clube ? E.agenda : null);
const disponivelAgenda = ag => Math.max(0.05, ag.feitos ? 1 - ag.ausencias / ag.feitos : 0.05);
const notaAgenda = ag => (ag.qtdNotas ? ag.somaNotas / ag.qtdNotas : 0);
function linhaAgenda(ag, k, nome, fase, perdeuPara = null) {
  const l = { nome, fase, ...ag.st[k] };
  if (perdeuPara) l.perdeuPara = perdeuPara;
  return l;
}
const tabelaAgenda = ag => ordenarTabela(ag.lg.tab).map(l => ({ id: l.id, pts: l.pts }));
