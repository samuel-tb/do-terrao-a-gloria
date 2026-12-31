// ===== MOTOR: TEMPORADA (MEIA EM MEIA) =====
const _tmTemp = (k, fb, v) => { const r = typeof t === 'function' ? t(k, v) : k; return r !== k ? r : (v ? String(fb).replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : `{${x}}`)) : fb); };
// ---------- temporada (meia em meia temporada) ----------
function simularTemporada() {
  garantirFinancas();
  garantirEstado();
  if ((E.metade || 1) === 1) return simularPrimeiraMetade();
  return simularSegundaMetade();
}

function simularPrimeiraMetade() {
  const j = E.j, c = meuClube(), pais = PAISES[c.pais], liga = ligaDe(c), conf = CONTINENTAIS[pais.conf];
  const efFin = efeitosFinanceiros();
  const ag = agendaPronta(1); // só existe nos modos mês a mês e jogo a jogo
  const ovrAntes = ag ? ag.ovrAntes : ovr(), titulosAntes = E.titulos.length;
  const p = chanceDeJogar();

  let { lesao, disponivel } = ag ? { lesao: ag.lesao, disponivel: disponivelAgenda(ag) } : rolarLesaoSemestre(j, efFin);
  if (E.mod.fora && !ag) disponivel *= 1 - Math.min(0.95, E.mod.fora);

  const imprevistos = [];
  let encerradoPor = E.fimMotivo || null;
  if (ag) {
    imprevistos.push(...ag.imprevistos);
    encerradoPor = ag.encerradoPor;
  } else if (encerradoPor) {
    disponivel = Math.min(disponivel, 0.25);
  } else {
    const imp = sortearImprevisto(1);
    if (imp.imprevisto) {
      imprevistos.push(imp.imprevisto);
      disponivel *= imp.multDisp;
    }
    encerradoPor = imp.encerradoPor;
  }

  if (!ag) {
    for (const x of Object.values(E.clubes)) x.fs = x.f + normal(0, 1.5);
    c.fs += impactoEmCampo(c, j) * p * disponivel + (E.mod.clube || 0) + (E.rep.vest - 50) * 0.014;
  }

  const ctx = { j, c, p, disponivel, efFin };
  const timesLiga = Object.values(E.clubes).filter(x => x.pais === c.pais && x.div === c.div);
  const nivelLiga = soma(timesLiga, x => x.f) / liga.clubes.length;
  const compsSem1 = [];
  const ganhou = (nome, forma, l) => { if (l.jogos > 0) titulo(nome, forma, false); else l.fase = 'Campeão (sem jogar)'; };

  // Estadual (resolvido na 1ª metade no Brasil)
  let estadual = null, estSnap = null;
  if (temEstadualPara(c)) {
    const rivais = ag ? ag.est.times : montarTimesEstadual(c.uf);
    const mmEst = ag ? resultadoChave(ag.est.chave) : mataMata(rivais, 4, { tipo: 'estadual' }), r = mmEst.parou[c.id];
    const fase = r ? nomeFase(r.restavam) : '1ª fase';
    const advEst = adversarioMataMata(mmEst, c.id, rivais);
    const lEst = ag ? linhaAgenda(ag, 'estadual', ESTADUAIS[c.uf], fase, advEst?.nome) : jogarCompeticao(ctx, ESTADUAIS[c.uf], 8 + (r ? r.rodadas * 2 : 0), nivelLiga - 4, fase, 0.12, advEst?.nome);
    if (r?.restavam === 1) ganhou(ESTADUAIS[c.uf], 'copa', lEst);
    lEst._tipo = 'estadual';
    compsSem1.push(lEst);
    estSnap = { nome: ESTADUAIS[c.uf], mm: mmEst, times: rivais, tabObj: ag?.est ? _qTabelaEstadual(ag.est) : null };
    estadual = {
      nome: ESTADUAIS[c.uf],
      ganho: r?.restavam === 1,
      pos: r ? r.restavam : null,
      fase: lEst.fase,
      elimPor: r?.restavam === 1 ? null : (advEst?.nome || null)
    };
  }

  // Parcial da liga (1º turno / ~50% dos jogos)
  const jogosLiga1 = Math.floor(liga.jogos / 2);
  const tab1 = ag ? tabelaAgenda(ag) : simularLiga(timesLiga, jogosLiga1);
  const pos1 = tab1.findIndex(l => l.id === c.id) + 1;
  const estadoLiga = {
    pos: pos1,
    total: tab1.length,
    pts: tab1[pos1 - 1]?.pts || 0,
    lider: clube(tab1[0].id).nome,
    liga: liga.nome
  };
  const faseLiga1 = `${pos1}º lugar (1º turno)`;
  const lLiga1 = ag ? linhaAgenda(ag, 'liga', liga.nome, faseLiga1) : jogarCompeticao(ctx, liga.nome, jogosLiga1, nivelLiga, faseLiga1);
  lLiga1._tipo = 'liga';
  compsSem1.push(lLiga1);

  // Copa nacional (fase inicial no 1º semestre)
  const jogosCopa1 = 1;
  const lCopa1 = ag ? linhaAgenda(ag, 'copa', pais.copa, ag.copa.fora ? '1ª fase' : 'Em andamento') : jogarCompeticao(ctx, pais.copa, jogosCopa1, nivelLiga, 'Em andamento', 0.1);
  lCopa1._tipo = 'copa';
  compsSem1.push(lCopa1);

  // Continental (primeira metade da fase de grupos, se o clube disputar)
  let jogosConti1 = 0, grupoConti1 = null;
  const contiNivel1 = E.conti[c.id] || null;
  if (contiNivel1 && conf[contiNivel1]) {
    jogosConti1 = 3;
    const lConti1 = ag ? linhaAgenda(ag, 'conti', conf[contiNivel1], 'Fase de grupos') : jogarCompeticao(ctx, conf[contiNivel1], jogosConti1, nivelLiga + 2, 'Fase de grupos');
    lConti1._tipo = 'conti';
    compsSem1.push(lConti1);
    if (!ag && typeof criarGrupoConti === 'function') { grupoConti1 = criarGrupoConti(contiNivel1, c.id); while (grupoConti1.dia < 3) rodarGrupo(grupoConti1); }
  }
  const quadrosSem1 = typeof montarQuadrosMeio === 'function'
    ? montarQuadrosMeio({ c, pais, liga, conf, ag, tab1, jogosLiga1, estSnap, grupoConti: ag?.conti || grupoConti1 }) : [];

  const t1 = somarComps(compsSem1);
  const nota1 = +(ag ? notaAgenda(ag) : calcularNota(t1, nivelLiga, efFin)).toFixed(2);
  const jogosSem1 = ag && typeof compactarJogosAgenda === 'function' ? compactarJogosAgenda(ag, 1, c) : [];

  // Encerramento imediato de carreira ainda no 1º semestre
  if (encerradoPor) {
    if (encerradoPor.tipo === 'banido') E.banido = true;
    const selInfo = selecaoJogador();
    const ehAnoCopa1 = E.ano % 4 === 2;
    const selVazia = {
      selecaoId: selInfo.id, selecaoNome: selInfo.nome, selecaoConf: selInfo.conf, bandeira: selInfo.bandeira,
      torneios: [], jogos: 0, gols: 0, ass: 0, convocado: false, base: false,
      bolaDeOuro: null, bolaDeOuroPosicao: null, bolaDeOuroVencedor: null, bolaDeOuroTop3: [],
      copaMundoAno: ehAnoCopa1, copaCampeao: null
    };
    juntarSelecaoParcial(selVazia, ag?.sel);
    const balanco = processarFinancasAnuais(titulosAntes, efFin, E.contrato.sal, 6);
    if (ehAnoCopa1) selVazia.copaCampeao ??= montarObjCampeaoCopa(sortearCampeaoCopaMundo(selInfo.id), false);
    const copaCampeao1 = selVazia.copaCampeao;
    if (copaCampeao1) registrarCampeaoCopaHistorico(E.ano, copaCampeao1);
    const impFatal = imprevistos.find(im => im.fatal) || ((encerradoPor.falecido || encerradoPor.fatal) ? encerradoPor : null);
    const reg = {
      ano: E.ano, idade: j.idade, clube: c.nome, c1: c.c1, c2: c.c2, pais: c.pais, nacionalidade: selInfo.id, liga: liga.nome, emprestimo: !!E.dono,
      pos: pos1, status: situacaoNoElenco(t1.total ? t1.jogos / t1.total / Math.max(0.05, disponivel) : 0, j.ovr - c.f),
      comps: compsSem1.map(limparComp), t: t1, nota: nota1, lesao, sel: selVazia, sal: E.contrato.sal,
      bolaDeOuroPosicao: null, copaMundoAno: ehAnoCopa1, copaCampeao: copaCampeao1,
      ovrAntes, ovr: ovr(), titulos: E.titulos.slice(titulosAntes), mov: null, financas: balanco,
      tabela: tab1.map(l => ({ n: clube(l.id).nome, p: l.pts, eu: l.id === c.id })),
      jogosTabela: jogosLiga1, quadros: quadrosSem1, jogos: jogosSem1,
      parcialSem1: { jogos: t1.jogos, gols: t1.gols, ass: t1.ass, nota: nota1, clube: c.id, clubeNome: c.nome },
      clubeMeio: null,
      imprevistos,
      encerradoPor,
      motivoFim: encerradoPor,
      imprevistoFatal: impFatal
    };
    E.fimMotivo = encerradoPor;
    E.motivoFim = encerradoPor;
    E.encerradoPor = encerradoPor;
    if (impFatal) E.imprevistoFatal = impFatal;
    E.parcial = null;
    E.metade = 1;
    E.hist.push(reg);
    if (typeof registrarIdolatriaTemporada === 'function') registrarIdolatriaTemporada(reg, c);
  if (typeof gerarFeedReacoes === 'function') reg.feed = gerarFeedReacoes(reg);
  if (typeof gerarPostsPosPartida === 'function') gerarPostsPosPartida(E, reg);
  if (typeof avaliarDesafiosCarreira === 'function') reg.novosDesafios = avaliarDesafiosCarreira(!!encerradoPor);
  if (encerradoPor && typeof finalizarIdolatriaCarreira === 'function') finalizarIdolatriaCarreira();
  E.fase = 'resultado';
    salvarEstado();
    return reg;
  }

  E.parcial = {
    clube: c.id,
    clubeNome: c.nome,
    dono: E.dono || null,
    salSem1: E.contrato.sal,
    jogos: t1.jogos,
    gols: t1.gols,
    ass: t1.ass,
    nota: nota1,
    disp: +disponivel.toFixed(2),
    estadoLiga,
    estadual,
    comps: compsSem1,
    imprevistos,
    pediuSaida: false,
    saidaMsg: null,
    transferido: false,
    clubeNovo: null,
    clubeNovoNome: null,
    salSem2: null,
    encerradoPor: null,
    ovrAntes,
    titulosAntes,
    lesao,
    statsSem1: t1,
    jogouSem1: p * disponivel,
    paisSem1: c.pais,
    divSem1: c.div,
    ligaSem1: liga.nome,
    ligaJogos1: jogosLiga1,
    copaJogos1: jogosCopa1,
    contiJogos1: jogosConti1,
    contiNivel1,
    tab1,
    // continuação do semestre nos modos detalhados
    ligaRodadas: ag?.lg || null,
    grupoConti: ag?.conti || grupoConti1 || null,
    quadros: quadrosSem1,
    partidas: jogosSem1,
    copaFora: !!ag?.copa.fora,
    nomes: ag?.nomes || null,
    sel: ag?.sel || null
  };

  if (typeof quitarSalariosSemestre === 'function') quitarSalariosSemestre(1, E.contrato.sal);
  if (!ag && typeof gerarPostsPosPartida === 'function') gerarPostsPosPartida(E, E.parcial);
  gerarMercadoMeio(false);
  E.fase = 'meio';
  salvarEstado();
  return E.parcial;
}

function simularSegundaMetade() {
  const j = E.j, c = meuClube(), pais = PAISES[c.pais], liga = ligaDe(c), conf = CONTINENTAIS[pais.conf];
  const efFin = efeitosFinanceiros();
  const parcial = E.parcial, ag = agendaPronta(2);
  const ovrAntes = parcial ? parcial.ovrAntes : ag ? ag.ovrAntes : ovr();
  const titulosAntes = parcial ? parcial.titulosAntes : E.titulos.length;
  const transferido = !!(parcial && parcial.transferido && parcial.clube !== c.id);
  const p = chanceDeJogar();

  let { lesao: lesao2, disponivel } = ag ? { lesao: ag.lesao, disponivel: disponivelAgenda(ag) } : rolarLesaoSemestre(j, efFin);
  if (E.mod.fora && !ag) disponivel *= 1 - Math.min(0.95, E.mod.fora);

  const imprevistosSem2 = [];
  let encerradoPor = E.fimMotivo || null;
  if (ag) {
    imprevistosSem2.push(...ag.imprevistos);
    encerradoPor = ag.encerradoPor;
  } else if (encerradoPor) {
    disponivel = Math.min(disponivel, 0.25);
  } else {
    const imp = sortearImprevisto(2);
    if (imp.imprevisto) {
      imprevistosSem2.push(imp.imprevisto);
      disponivel *= imp.multDisp;
    }
    encerradoPor = imp.encerradoPor;
  }

  if (!ag) {
    for (const x of Object.values(E.clubes)) x.fs = x.f + normal(0, 1.5);
    c.fs += impactoEmCampo(c, j) * p * disponivel + (E.mod.clube || 0) + (E.rep.vest - 50) * 0.014;
  }

  const ctx = { j, c, p, disponivel, efFin };
  const nivelLiga = soma(Object.values(E.clubes).filter(x => x.pais === c.pais && x.div === c.div), x => x.f) / liga.clubes.length;
  const compsSem1 = parcial?.comps || [];
  const estComp1 = compsSem1.find(x => x._tipo === 'estadual') || null;
  const ligaComp1 = compsSem1.find(x => x._tipo === 'liga') || null;
  const copaComp1 = compsSem1.find(x => x._tipo === 'copa') || null;
  const contiComp1 = compsSem1.find(x => x._tipo === 'conti') || null;

  const compsSem2Raw = [];
  const compsFinal = [];
  if (estComp1) compsFinal.push(limparComp(estComp1));
  if (transferido) {
    const fSem1 = _tmTemp('mot.temp.sem1', '1º semestre');
    if (ligaComp1) compsFinal.push({ ...limparComp(ligaComp1), nome: `${parcial.ligaSem1} (${parcial.clubeNome})`, fase: fSem1 });
    if (copaComp1 && copaComp1.jogos > 0) compsFinal.push({ ...limparComp(copaComp1), nome: `${copaComp1.nome} (${parcial.clubeNome})`, fase: fSem1 });
    if (contiComp1 && contiComp1.jogos > 0) compsFinal.push({ ...limparComp(contiComp1), nome: `${contiComp1.nome} (${parcial.clubeNome})`, fase: fSem1 });
  }

  const jogarSem2 = (nome, jogos, nivel, fase, extra = 0, perdeuPara = null, daAgenda = null) => {
    const l = daAgenda
      ? linhaAgenda(ag, daAgenda, nome, fase, perdeuPara)
      : jogarCompeticao(ctx, nome, jogos, nivel, fase, extra, perdeuPara);
    compsSem2Raw.push(l);
    return l;
  };
  const vindoDaAgenda = k => (ag ? k : null);
  const totalComp = (previsto, l1, l2) => (ag ? (l1?.total || 0) + l2.total : previsto);
  const ganhou = (nome, forma, l) => { if (l.jogos > 0) titulo(nome, forma, false); else l.fase = 'Campeão (sem jogar)'; };

  // Registro de campeões do ano (ligas, copas, continentais, mundiais) para reputação e histórico 3 anos
  const titulosClubesAno = []; // { id, nome, tipo, pesoRep }
  const registrarCamp = (clubeId, nomeTorneio, tipo, pesoRep) => {
    if (clubeId && E.clubes[clubeId]) titulosClubesAno.push({ id: clubeId, nome: nomeTorneio, tipo, pesoRep });
  };

  // ligas do mundo todo (tabela completa da temporada; reaproveita a da agenda pós-finais)
  const pf = ag?.posFinais || null;
  const tabelas = pf?.tabelas || {};
  for (const pp in PAISES) PAISES[pp].ligas.forEach((lg, div) => {
    const tab = tabelas[pp + div]
      || (ag && pp === c.pais && div === c.div ? tabelaAgenda(ag) : simularLiga(Object.values(E.clubes).filter(x => x.pais === pp && x.div === div), lg.jogos));
    tabelas[pp + div] = tab;
    if (tab[0]) registrarCamp(tab[0].id, lg.nome, 'liga', div === 0 ? 5 : 3);
  });
  const tabela = tabelas[c.pais + c.div], pos = tabela.findIndex(l => l.id === c.id) + 1;
  const faseLigaFinal = pos === 1 ? 'Campeão' : pos + 'º lugar';
  const jogosLiga2 = !transferido && parcial
    ? Math.max(1, liga.jogos - (parcial.ligaJogos1 || Math.floor(liga.jogos / 2)))
    : Math.ceil(liga.jogos / 2);
  const lLiga2 = jogarSem2(liga.nome, jogosLiga2, nivelLiga, faseLigaFinal, 0, null, vindoDaAgenda('liga'));
  const lLigaFinal = (!transferido && ligaComp1)
    ? mesclarComp(ligaComp1, lLiga2, liga.jogos, faseLigaFinal)
    : lLiga2;
  compsFinal.push(lLigaFinal);
  if (pos === 1) ganhou(liga.nome, 'liga', lLigaFinal);

  // copas nacionais de todos os países (para reputação dinâmica global) + campanha do jogador
  let copa = pf?.copa || null;
  for (const pp in PAISES) {
    let resCopa = pf?.copasPais?.[pp] || null;
    if (!resCopa) {
      const clubesPais = Object.values(E.clubes).filter(x => x.pais === pp);
      const caiuCedo = pp === c.pais && !transferido && parcial?.copaFora;
      resCopa = ag && pp === c.pais
        ? resultadoChave(ag.copa.chave)
        : mataMata(caiuCedo ? clubesPais.filter(x => x.id !== c.id) : clubesPais, 6, { tipo: 'copa', pais: pp });
    }
    registrarCamp(resCopa.campeao, PAISES[pp].copa, 'copa', 3);
    if (pp === c.pais) copa = resCopa;
  }
  const doPais = Object.values(E.clubes).filter(x => x.pais === c.pais);
  const rc = copa.parou[c.id];
  const advCopa = adversarioMataMata(copa, c.id, doPais);
  const totalCopa = rc ? 1 + jogosDisputadosMata(copa.participantes?.length || doPais.length, rc.rodadas, { tipo: 'copa', pais: c.pais }) : 1;
  const faseCopa = rc ? nomeFase(rc.restavam) : '1ª fase';
  const jogosCopa2 = !transferido && parcial
    ? Math.max(0, totalCopa - (parcial.copaJogos1 || 0))
    : Math.max(1, Math.ceil(totalCopa / 2));
  const lCopa2 = jogarSem2(pais.copa, jogosCopa2, nivelLiga, faseCopa, 0.1, advCopa?.nome, vindoDaAgenda('copa'));
  const lCopaFinal = (!transferido && copaComp1)
    ? mesclarComp(copaComp1, lCopa2, totalComp(totalCopa, copaComp1, lCopa2), faseCopa, advCopa?.nome)
    : lCopa2;
  compsFinal.push(lCopaFinal);
  if (rc?.restavam === 1) ganhou(pais.copa, 'copa', lCopaFinal);

  // continentais (reaproveita resultados da agenda pós-finais quando disponíveis)
  const qCtx = { conti: {} };
  const camp = pf?.camp ? { ...pf.camp } : {};
  let craqueConti = null;
  for (const cf in CONTINENTAIS) for (const nivel of ['A', 'B', 'C']) {
    const cc = CONTINENTAIS[cf]; if (!cc[nivel]) continue;
    const grupoMeu = ag?.conti?.nivel === nivel && cf === pais.conf ? ag.conti : null;
    const salvo = pf?.contiRes?.[cf + nivel] || null;
    const times = salvo ? salvo.times : (grupoMeu ? grupoMeu.times : Object.keys(E.conti).filter(id => E.conti[id] === nivel && PAISES[clube(id).pais].conf === cf).map(clube));
    if (nivel === 'A' && !grupoMeu && !salvo) times.push(...montarTimesExtrasConti(cf));
    const r = salvo ? salvo.mm : (grupoMeu ? resultadoChave(grupoMeu.chave) : mataMata(times, 5.5, { tipo: 'conti', conf: cf }));
    if (!camp[cf + nivel]) camp[cf + nivel] = times.find(t => t.id === r.campeao);
    if (cf === pais.conf) qCtx.conti[cf + nivel] = { nome: cc[nivel], mm: r, times, grupo: grupoMeu };
    registrarCamp(r.campeao, cc[nivel], 'continental', nivel === 'A' ? 7 : nivel === 'B' ? 5 : 4);
    if (E.conti[c.id] === nivel && cf === pais.conf) {
      const x = r.parou[c.id] || { restavam: 32, rodadas: 0 };
      const nv = soma(times, t => t.fs) / times.length;
      const advConti = adversarioMataMata(r, c.id, times);
      const faseConti = grupoMeu && !grupoMeu.passou ? 'Fase de grupos' : nomeFase(x.restavam);
      const tamMataConti = Math.max(2, Math.floor((r.participantes?.length || times.length) / 2));
      const totalConti = 6 + jogosDisputadosMata(tamMataConti, Math.max(0, x.rodadas - 1), { tipo: 'conti', conf: cf });
      const mesmoConti = !transferido && parcial && parcial.contiNivel1 === nivel && contiComp1;
      const jogosConti2 = mesmoConti
        ? Math.max(0, totalConti - (parcial.contiJogos1 || 0))
        : Math.max(1, Math.ceil(totalConti / 2));
      const lConti2 = jogarSem2(cc[nivel], jogosConti2, nv, faseConti, 0, advConti?.nome, vindoDaAgenda('conti'));
      const lContiFinal = mesmoConti
        ? mesclarComp(contiComp1, lConti2, totalComp(totalConti, contiComp1, lConti2), faseConti, advConti?.nome)
        : lConti2;
      compsFinal.push(lContiFinal);
      if (x.restavam === 1) { ganhou(cc[nivel], nivel === 'A' ? 'continental' : 'copa', lContiFinal); if (nivel === 'A') craqueConti = lContiFinal; }
      if (nivel === 'A' && !ehGoleiro() && lContiFinal.gols >= Math.max(6, normal(10.5, 1.8))) titulo(`Artilheiro da ${cc.A}`, 'chuteira', true);
    }
  }
  const venceuA = camp[pais.conf + 'A']?.id === c.id, venceuB = camp[pais.conf + 'B']?.id === c.id;

  // Pós-finais: Supercopa Nacional, Recopa/Supercopa UEFA, Intercontinental (4 taças) e Mundial de Clubes (32 times)
  const pfRes = resolverPosFinaisTemporada({
    c, pais, conf, nivelLiga, tabelas, copa, camp, ag, jogarSem2, ganhou, registrarCamp, compsFinal, qCtx
  });

  // Consolidação da temporada inteira (sem1 + sem2)
  const t2 = somarComps(compsSem2Raw);
  const nota2 = ag ? notaAgenda(ag) : calcularNota(t2, nivelLiga, efFin);
  const t = somarComps(compsFinal);
  const j1 = typeof parcial?.jogos === 'number' ? parcial.jogos : (parcial?.statsSem1?.jogos || 0);
  const n1 = parcial?.nota || 0, j2 = t2.jogos;
  let nota = 0;
  if (j1 + j2 > 0) {
    if (j1 > 0 && j2 > 0) nota = (n1 * j1 + nota2 * j2) / (j1 + j2);
    else nota = j2 > 0 ? nota2 : n1;
  }

  const lLigaPremios = (transferido && parcial && parcial.paisSem1 === c.pais && parcial.divSem1 === c.div && ligaComp1)
    ? mesclarComp(ligaComp1, lLiga2, liga.jogos, faseLigaFinal)
    : lLigaFinal;

  premiosIndividuais({ c, liga, pais, conf, lLiga: lLigaPremios, t, nota, pos, craqueConti, venceuA, nivelLiga });
  const sel = simularSelecao(nota, t, titulosClubesAno, ag?.sel || parcial?.sel);

  const salMensalEfetivo = (parcial && parcial.transferido && parcial.salSem1 != null)
    ? Math.round((parcial.salSem1 + E.contrato.sal) / 2)
    : E.contrato.sal;
  const balanco = processarFinancasAnuais(titulosAntes, efFin, salMensalEfetivo, 12);

  const lesaoTotal = [parcial?.lesao, lesao2].filter(Boolean).join(' · ') || null;
  const dispMedia = parcial ? Math.max(0.05, (parcial.disp + disponivel) / 2) : Math.max(0.05, disponivel);
  const imprevistosTodos = [...(parcial?.imprevistos || []), ...imprevistosSem2];

  const impFatal = imprevistosTodos.find(im => im.fatal) || ((encerradoPor?.falecido || encerradoPor?.fatal) ? encerradoPor : null);
  const jogosSem1 = Array.isArray(parcial?.partidas) ? parcial.partidas : (Array.isArray(parcial?.jogos) ? parcial.jogos : []);
  const jogosTemp = [
    ...jogosSem1,
    ...(ag && typeof compactarJogosAgenda === 'function' ? compactarJogosAgenda(ag, 2, c) : [])
  ];

  const reg = {
    ano: E.ano, idade: j.idade, clube: c.nome, c1: c.c1, c2: c.c2, pais: c.pais, nacionalidade: nacionalidadeJogador(), liga: liga.nome, emprestimo: !!E.dono,
    pos, status: situacaoNoElenco(t.total ? t.jogos / t.total / dispMedia : 0, j.ovr - c.f),
    comps: compsFinal, t, nota: +nota.toFixed(2), lesao: lesaoTotal, sel, sal: salMensalEfetivo,
    bolaDeOuroPosicao: sel.bolaDeOuroPosicao ?? null,
    bolaDeOuroPosicaoSemVies: sel.bolaDeOuroPosicaoSemVies ?? null,
    copaMundoAno: !!sel.copaMundoAno,
    copaCampeao: sel.copaCampeao || null,
    ovrAntes, titulos: E.titulos.slice(titulosAntes), mov: null, financas: balanco,
    tabela: tabela.map(l => ({ n: clube(l.id).nome, p: l.pts, eu: l.id === c.id })),
    quadros: typeof montarQuadrosFim === 'function' ? montarQuadrosFim({
      c, pais, liga, conf, ag, parcial, tabela, copa, doPais, sel, qCtx,
      resSuper: pfRes.resSuper, resSuperConti: pfRes.resSuperConti, resInter: pfRes.resInter, resMundial: pfRes.resMundial
    }) : [],
    jogos: jogosTemp,
    parcialSem1: parcial ? { jogos: j1, gols: parcial.gols, ass: parcial.ass, nota: parcial.nota, clube: parcial.clube, clubeNome: parcial.clubeNome } : null,
    clubeMeio: (parcial && parcial.transferido) ? { de: parcial.clube, deNome: parcial.clubeNome, para: c.id, paraNome: c.nome } : null,
    imprevistos: imprevistosTodos,
    encerradoPor: encerradoPor || null,
    motivoFim: encerradoPor || null,
    imprevistoFatal: impFatal
  };

  mudarReputacao(reg, nota);
  investigar(reg);
  if (E.banido || encerradoPor?.tipo === 'banido') {
    E.banido = true;
    const txtBan = _tmTemp('mot.ban.texto', 'A investigação comprovou seu envolvimento em esquemas fora das regras. Você foi banido definitivamente do futebol.');
    const fimBan = encerradoPor || E.fimMotivo || {
      tipo: 'banido', titulo: _tmTemp('mot.ban.titulo', 'Banido do futebol'), nomeReal: _tmTemp('mot.ban.nomeReal', 'Banimento definitivo por fraude esportiva'),
      motivo: _tmTemp('mot.ban.motivo', 'Envolvimento comprovado em esquemas irregulares investigados pela entidade esportiva.'),
      desfecho: _tmTemp('mot.ban.desfecho', 'Banimento permanente do futebol profissional.'), texto: txtBan, descricao: txtBan,
      falecido: false, fatal: false, encerraCarreira: true
    };
    E.fimMotivo = E.motivoFim = E.encerradoPor = reg.encerradoPor = reg.motivoFim = fimBan;
  } else if (encerradoPor) {
    E.fimMotivo = E.motivoFim = E.encerradoPor = encerradoPor;
    if (impFatal) E.imprevistoFatal = impFatal;
  }

  if (encerradoPor) {
    reg.ovr = ovr();
    const resDiv = moverDivisoes(tabelas, c.id, titulosClubesAno);
    reg.mov = resDiv.mov;
    E.parcial = null;
    E.metade = 1;
    E.hist.push(reg);
    E.mod = { ...E.proxMod };
    E.proxMod = {};
  } else {
    const jogouAno = parcial ? (parcial.jogouSem1 + p * disponivel) / 2 : p * disponivel;
    evoluir(jogouAno, nota);
    reg.ovr = ovr();
    const vagasConti = PAISES[c.pais].vagas.reduce((a, b) => a + b, 0);
    const resDiv = moverDivisoes(tabelas, c.id, titulosClubesAno, {
      jogouAno, nota, titulosColetivos: reg.titulos.filter(x => !x.ind).length, vagaConti: c.div === 0 && pos <= vagasConti
    });
    reg.mov = resDiv.mov;
    if (resDiv.evolucaoClube?.delta >= 1) reg.evolucaoClube = resDiv.evolucaoClube;
    definirVagasContinentais(tabelas);
    // campeões da copa e do continente garantem vaga no torneio principal
    if (copa.campeao === c.id || venceuA) E.conti[c.id] = 'A';
    else if (venceuB && E.conti[c.id] !== 'A') E.conti[c.id] = 'A';

    E.parcial = null;
    E.metade = 1;
    E.hist.push(reg);
    fecharAno(reg);
  }
  if (typeof registrarIdolatriaTemporada === 'function') registrarIdolatriaTemporada(reg, c);
  if (typeof gerarFeedReacoes === 'function') reg.feed = gerarFeedReacoes(reg);
  if (typeof gerarPostsPosPartida === 'function') gerarPostsPosPartida(E, reg);
  if (typeof avaliarDesafiosCarreira === 'function') reg.novosDesafios = avaliarDesafiosCarreira(!!encerradoPor);
  if (encerradoPor && typeof finalizarIdolatriaCarreira === 'function') finalizarIdolatriaCarreira();
  E.fase = 'resultado';
  salvarEstado();
  return reg;
}
