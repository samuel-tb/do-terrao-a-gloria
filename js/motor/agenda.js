// ===== MOTOR: AGENDA DO SEMESTRE (modos mês a mês e jogo a jogo) =====
// E.agenda guarda o semestre em andamento e vai inteira para o localStorage.
// Quando a última partida termina, simularTemporada() fecha o semestre com o que aconteceu em campo.

const JOGOS_GRUPO_ESTADUAL = 8;
const COMPS_AGENDA = ['estadual', 'liga', 'copa', 'conti'];
const calendarioEuropeu = pais => ['UEFA', 'AFC'].includes(PAISES[pais].conf) && pais !== 'JAP';
const mesesDoSemestre = (pais, metade) => calendarioEuropeu(pais)
  ? (metade === 1 ? [7, 8, 9, 10, 11] : [0, 1, 2, 3, 4])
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
  const ag = {
    metade, clube: c.id, nivelLiga, ovrAntes: ovr(), i: 0, prox: null, feitos: 0, ausencias: 0,
    fora: 0, foraMotivo: null, somaNotas: 0, qtdNotas: 0,
    st: Object.fromEntries(COMPS_AGENDA.map(k => [k, criarTotais()])),
    hist: [], avisos: [], imprevistos: [], lesao: null, encerradoPor: null, completa: false, aoVivo: null,
    nomes: (mesmoClube && ant.nomes) || Array.from({ length: 9 }, () => sobrenomeDe(c.pais)),
    lg: null, est: null, copa: null, conti: null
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

  const temEstadual = metade === 1 && c.pais === 'BRA' && !!ESTADUAIS[c.uf];
  const slots = espalhar(jogosLiga, temEstadual ? 0.4 : 0, 0.98, { k: 'liga' });

  if (temEstadual) {
    const rivais = Object.values(E.clubes).filter(x => x.pais === 'BRA' && x.uf === c.uf).map(x => ({ id: x.id, nome: x.nome, fs: x.fs }));
    const extras = RIVAIS_ESTADUAL_EXTRA[c.uf] || ['Nacional', 'União', 'Operário'];
    for (let i = 0; rivais.length < 4; i++) rivais.push({ id: 'x' + i, nome: extras[i % extras.length], fs: 57 + normal(0, 2) });
    ag.est = { times: rivais, pts: Object.fromEntries(rivais.map(x => [x.id, 0])), jogos: 0, chave: null };
    slots.push(...espalhar(JOGOS_GRUPO_ESTADUAL, 0, 0.28, { k: 'estadual' }), ...espalhar(rodadasMata(rivais.length) * 2, 0.29, 0.42, { k: 'estadual', mata: true }));
  }

  // copa nacional: fase preliminar no 1º semestre, mata-mata no 2º
  ag.copa = { fora: !!(mesmoClube && ant.copaFora), chave: null };
  if (metade === 1) slots.push({ t: 0.72, k: 'copa' });
  else if (!ag.copa.fora) slots.push(...espalhar(rodadasMata(Object.values(E.clubes).filter(x => x.pais === c.pais).length), 0.04, 0.94, { k: 'copa', mata: true }));

  // continental: três jogos do grupo em cada semestre e o mata-mata no fim
  const nivel = E.conti[c.id];
  if (nivel && CONTINENTAIS[pais.conf][nivel]) {
    let g = mesmoClube && ant.grupoConti?.nivel === nivel ? ant.grupoConti : null;
    if (!g) { g = criarGrupoConti(nivel, c.id); if (metade === 2) while (g.dia < 3) rodarGrupo(g); }
    ag.conti = g;
    slots.push(...espalhar(3, metade === 1 ? 0.35 : 0, metade === 1 ? 0.95 : 0.3, { k: 'conti' }));
    if (metade === 2) slots.push(...espalhar(Math.max(0, (rodadasMata(g.times.length) - 1) * 2 - 1), 0.32, 1, { k: 'conti', mata: true }));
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
    ag.lesaoMarcada = { em: Math.floor(rnd() * (certos - jogos + 1)), jogos, texto: les.lesao };
  }
  ag.imprevistoEm = Math.floor(rnd() * certos);

  E.agenda = ag; E.fase = 'agenda'; E.ofertas = null;
  acontecimentos(ag);
  proximaPartida(ag);
  return ag;
}

// ---------- próxima partida ----------
function resolverSlot(ag, s) {
  if (s.k === 'sel') return partidaSelecao(ag, s);
  const c = meuClube(), base = { k: s.k, mes: s.mes }, id = c.id;
  const time = x => ({ id: x.id, nome: x.nome, fs: x.fs });
  const mata = (ch, nome, nivel, pernas) => {
    if (!vivoNaChave(ch, id)) return null;
    const restam = ch.vivos.length, rival = rivalNaChave(ch, id), [nomeR, fs] = ch.t[rival], unico = pernas === 1 || (s.k === 'conti' && restam === 2);
    if (ch.perna === 0) ch.casa = rnd() < 0.5;
    return {
      ...base, nome, nivel, adv: { id: rival, nome: nomeR || clube(rival)?.nome || '?', fs }, casa: ch.perna === 0 ? ch.casa : !ch.casa,
      decide: unico || ch.perna === 1, saldo: ch.saldo, rot: { fase: nomeRodadaMata(restam), perna: unico ? null : ch.perna + 1 }
    };
  };

  if (s.k === 'liga') {
    for (let r = ag.lg.prox; r < ag.lg.fim; r++) {
      const par = jogosDaRodada(ag.lg, r).find(x => x.includes(id));
      if (par) return { ...base, nome: ligaDe(c).nome, nivel: ag.nivelLiga, adv: time(clube(par[0] === id ? par[1] : par[0])), casa: par[0] === id, rodada: r, rot: { rodada: ag.lg.tab[id].j + 1 } };
    }
    return null;
  }
  if (s.k === 'estadual') {
    const e = ag.est, nome = ESTADUAIS[c.uf], nivel = ag.nivelLiga - 4;
    if (!s.mata) return { ...base, nome, nivel, adv: time(sorteia(e.times.filter(x => x.id !== id))), casa: e.jogos % 2 === 0, rot: { fase: '1ª fase', jogo: e.jogos + 1 } };
    if (!e.chave) e.chave = chaveEstadual(e, id);
    return mata(e.chave, nome, nivel, 2);
  }
  if (s.k === 'copa') {
    const nome = PAISES[c.pais].copa, doPais = Object.values(E.clubes).filter(x => x.pais === c.pais);
    if (!s.mata) {
      const fracos = doPais.filter(x => x.id !== id).sort((a, b) => a.f - b.f);
      return { ...base, nome, nivel: ag.nivelLiga, adv: time(sorteia(fracos.slice(0, Math.max(4, Math.ceil(fracos.length / 4))))), casa: true, decide: true, saldo: 0, rot: { fase: '1ª fase', perna: null } };
    }
    if (!ag.copa.chave) ag.copa.chave = criarChave(doPais.map(time), id);
    return mata(ag.copa.chave, nome, ag.nivelLiga, 1);
  }
  const g = ag.conti, nome = CONTINENTAIS[PAISES[c.pais].conf][g.nivel];
  const nivel = ag.metade === 1 ? ag.nivelLiga + 2 : soma(g.times, x => x.fs) / g.times.length;
  if (!s.mata) {
    const adv = g.times.find(x => x.id === g.ids[g.dia % 3 + 1]);
    return { ...base, nome, nivel, adv: time(adv), casa: g.dia % 2 === 0, rot: { fase: 'Fase de grupos', jogo: g.dia + 1 } };
  }
  return mata(g.chave, nome, nivel, 2);
}
// os melhores da 1ª fase formam a chave do estadual
function chaveEstadual(e) {
  return criarChave(e.times, null, [...e.times].sort((a, b) => e.pts[b.id] - e.pts[a.id] || b.fs - a.fs));
}

function proximaPartida(ag = E.agenda) {
  if (!ag || ag.completa) return null;
  while (!ag.prox && ag.i < ag.slots.length) {
    ag.prox = resolverSlot(ag, ag.slots[ag.i]);
    if (!ag.prox) ag.i++;
  }
  if (!ag.prox) concluirAgenda(ag);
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
  if (r.ausente) { ag.ausencias++; ag.fora = Math.max(0, ag.fora - 1); }

  if (daSelecao) aplicarPartidaSelecao(ag, jogo, r);
  else if (r.k === 'liga') rodarLiga(ag.lg, jogo.rodada + 1, { id, rodada: jogo.rodada, gp: r.gp, gc: r.gc });
  else if (jogo.decide !== undefined && r.rot.perna !== undefined) {
    if (r.k === 'copa' && !ag.slots[ag.i].mata) { if (!r.passou) ag.copa.fora = true; }
    else {
      const ch = (r.k === 'estadual' ? ag.est : ag[r.k]).chave;
      if (jogo.decide) avancarChave(ch, id, r.passou);
      else { ch.saldo += r.gp - r.gc; ch.perna = 1; }
    }
  } else if (r.k === 'estadual') {
    const e = ag.est; e.jogos++;
    for (const x of e.times) {
      const [a, b] = x.id === id ? [r.gp, r.gc] : placarRapido(x.fs, sorteia(e.times).fs);
      e.pts[x.id] += a > b ? 3 : a === b ? 1 : 0;
    }
  } else if (r.k === 'conti') {
    rodarGrupo(ag.conti, r);
    if (ag.conti.dia === 6) fecharGrupo(ag.conti, id);
  }

  const { lances, def, des, sofridos, ...curto } = r;
  ag.hist.push(curto);
  ag.i++; ag.prox = null; ag.aoVivo = null;
  if (!daSelecao) ag.feitos++; // lesão e suspensão contam em jogos do clube
  acontecimentos(ag);
  proximaPartida(ag);
  return r;
}

// lesões e imprevistos que caem entre uma partida e outra
function acontecimentos(ag) {
  const les = ag.lesaoMarcada;
  if (les && ag.feitos >= les.em) {
    ag.lesao = les.texto; ag.lesaoMarcada = null;
    if (les.jogos >= ag.fora) { ag.fora = les.jogos; ag.foraMotivo = 'lesao'; }
    ag.avisos.push({ tipo: 'lesao', texto: les.texto, em: ag.feitos });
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
  if (ag.est) resultadoChave(ag.est.chave ??= chaveEstadual(ag.est));
  if (ag.metade === 2) {
    if (!ag.copa.chave) {
      const times = Object.values(E.clubes).filter(x => x.pais === clube(ag.clube).pais && !(ag.copa.fora && x.id === ag.clube));
      ag.copa.chave = criarChave(times, null);
    }
    resultadoChave(ag.copa.chave);
    if (ag.conti) {
      while (ag.conti.dia < 6) rodarGrupo(ag.conti);
      if (!ag.conti.chave) fecharGrupo(ag.conti, ag.clube);
      resultadoChave(ag.conti.chave);
    }
  }
}

// ---------- ações ----------
function jogarProxima() {
  const ag = E.agenda, jogo = proximaPartida(ag);
  if (jogo) aplicarPartida(ag, ag.aoVivo?.r || prepararPartida(ag, jogo));
  return fecharAgendaSePronta();
}
function jogarMes() {
  const mes = proximaPartida()?.mes;
  while (E.agenda && proximaPartida()?.mes === mes) jogarProxima();
  return fecharAgendaSePronta();
}
function jogarRestoAgenda() {
  while (E.agenda && proximaPartida()) jogarProxima();
  return fecharAgendaSePronta();
}
function comecarAoVivo(tempo) {
  const ag = E.agenda, jogo = proximaPartida(ag);
  if (!jogo) return null;
  ag.aoVivo = { r: prepararPartida(ag, jogo, true), tempo, min: 0 };
  return ag.aoVivo;
}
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
