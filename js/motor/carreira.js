// ===== MOTOR: REPUTAÇÃO, DECISÕES E LEGADO =====
const _tm = (k, fb, v) => { const r = typeof t === 'function' ? t(k, v) : k; return r !== k ? r : (v ? String(fb).replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : `{${x}}`)) : fb); };
// ---------- reputação ----------
const mexer = (k, v) => { E.rep[k] = limitar(E.rep[k] + v, 0, 100); };
function mudarReputacao(reg, nota) {
  const n = nota || 6, tit = reg.titulos.length, alvoMidia = 18 + (meuClube().f - 55) * 1.2, efFin = efeitosFinanceiros();
  mexer('tec', limitar((n - 6.75) * 14, -10, 12) + (50 - E.rep.tec) * 0.1 + efFin.tec + (E.j.estilo === 'lider' ? 2 : 0));
  mexer('mid', limitar((n - 6.8) * 10, -8, 10) + Math.min(10, tit * 1.6) + (reg.sel.convocado ? 3 : 0) + (alvoMidia - E.rep.mid) * 0.15 + efFin.mid + (E.j.estilo === 'catimbeiro' ? 3 : 0));
  mexer('vest', Math.min(8, tit * 1.5) + limitar((n - 6.8) * 4, -4, 4) + (50 - E.rep.vest) * 0.1 + efFin.vest + (E.j.estilo === 'lider' ? 3 : 0));
}

// quem aceita dinheiro sujo pode ser descoberto, no mesmo ano ou depois
function investigar(reg) {
  const j = E.j; if (!j.sujeira) return;
  if (rnd() < Math.min(0.5, j.sujeira * 0.085)) {
    j.pego++;
    const multa = Math.round(E.contrato.sal * 10); cobrarPrejuizo(multa); // sem saldo, a multa vira dívida
    let cassado = 0;
    if (E.mod.juiz) { const nomes = reg.titulos.filter(t => !t.ind); cassado = nomes.length; E.titulos = E.titulos.filter(t => !nomes.includes(t)); reg.titulos = reg.titulos.filter(t => t.ind); }
    if (j.pego >= 3 || j.sujeira >= 7) {
      E.banido = true;
      const textoBan = _tm('mot.ban.texto', 'A investigação comprovou seu envolvimento em esquemas fora das regras. Você foi banido definitivamente do futebol.');
      const fimBan = {
        tipo: 'banido',
        titulo: _tm('mot.ban.titulo', 'Banido do futebol'),
        nomeReal: _tm('mot.ban.nomeReal', 'Banimento definitivo por fraude esportiva'),
        motivo: _tm('mot.ban.motivo', 'Envolvimento comprovado em esquemas irregulares investigados pela entidade esportiva.'),
        desfecho: _tm('mot.ban.desfecho', 'Banimento permanente do futebol profissional.'),
        texto: textoBan,
        descricao: textoBan,
        falecido: false,
        fatal: false,
        encerraCarreira: true
      };
      E.fimMotivo = fimBan;
      E.motivoFim = fimBan;
      E.encerradoPor = fimBan;
    } else E.proxMod = { fora: 0.6 };
    mexer('mid', -40); mexer('tec', -25); mexer('vest', -20); j.sujeira = 0;
    reg.escandalo = { multa, cassado, banido: E.banido };
  } else j.sujeira *= 0.75;
}

// ---------- decisões durante a temporada ----------
function sortearDecisoes() {
  garantirEstado();
  const qtd = rnd() < 0.65 ? 2 : 1;
  const elegiveis = EVENTOS.filter(e => !e.raro && (!e.se || e.se()));
  const naoVistos = elegiveis.filter(e => !E.vistos.includes(e.id));
  const pool = naoVistos.length >= qtd ? naoVistos : elegiveis;
  const ids = sorteiaVarios(pool, Math.min(qtd, pool.length), e => e.peso || 1).map(e => e.id);

  // Evento raro do protocolo médico experimental (~3% por temporada elegível = ~1.55% por semestre)
  const evRaro = EVENTOS.find(e => e.id === 'protocolo-medico-experimental');
  if (evRaro && (!evRaro.se || evRaro.se()) && !E.vistos.includes(evRaro.id) && rnd() < 0.0155) {
    if (ids.length >= qtd) ids[ids.length - 1] = evRaro.id;
    else ids.push(evRaro.id);
  }

  // dívida e agiota têm prioridade sobre o sorteio
  const cobranca = eventoDeDivida();
  if (cobranca) { if (ids.length >= 2) ids.pop(); ids.unshift(cobranca); }

  if (ids.includes('piramide')) gerarColegaPiramide();
  if (ids.includes('mala')) E.malaNome = typeof sortearColegaReal === 'function' ? sortearColegaReal(meuClube(), E.ano) : null;
  if (ids.includes('salario-atrasado') && typeof prepararAtrasoSalario === 'function') prepararAtrasoSalario();

  E.decisoes = ids; E.totalDecisoes = ids.length; E.resposta = null;
  E.vistos = [...E.vistos, ...ids].slice(-60); E.fase = 'decisao';
}
// colega que oferece o esquema de pirâmide: prefere jogador real em atividade no ano atual
function gerarColegaPiramide() {
  const c = meuClube();
  const nome = (typeof sortearColegaReal === 'function' && sortearColegaReal(c, E.ano))
    || (typeof gerarNomeRegenParaPais === 'function' ? gerarNomeRegenParaPais(c.pais, E.ano) : _tm('mot.pir.companheiro', 'Um companheiro'));
  const confiavel = rnd() < 0.8;
  const papel = sorteia(confiavel
    ? [_tm('mot.pir.papel.capitao', 'Capitão'), _tm('mot.pir.papel.veterano', 'Veterano do elenco'), _tm('mot.pir.papel.idolo', 'Ídolo da torcida'), _tm('mot.pir.papel.titular', 'Titular absoluto'), _tm('mot.pir.papel.lider', 'Líder do vestiário')]
    : [_tm('mot.pir.papel.reserva', 'Reserva'), _tm('mot.pir.papel.recente', 'Contratação recente'), _tm('mot.pir.papel.emprestado', 'Jogador emprestado'), _tm('mot.pir.papel.contestado', 'Titular contestado')]);
  const confianca = confiavel ? 75 + Math.floor(rnd() * 22) : 25 + Math.floor(rnd() * 25);
  const status = confiavel
    ? sorteia([_tm('mot.pir.status.muito', 'Muito confiável'), _tm('mot.pir.status.referencia', 'Referência do grupo'), _tm('mot.pir.status.querido', 'Querido por todos')])
    : sorteia([_tm('mot.pir.status.pouco', 'Pouco confiável'), _tm('mot.pir.status.desconfianca', 'Visto com desconfiança'), _tm('mot.pir.status.semConfianca', 'Ainda sem a confiança do grupo')]);
  E.piramide = { nome, papel, confiavel, confianca, status };
}
const preencherColega = txt => (typeof txt === 'string' ? txt.replace(/{colega}/g, E.piramide?.nome || _tm('mot.pir.seuCompanheiro', 'seu companheiro')) : txt);
function eventoDecisaoValido(ev) {
  if (!ev) return false;
  if (ev.id === 'agiota-oferta' && (agiotaAtivo() || !(dividaBanco() > 0))) return false;
  if (['agiota-cobranca', 'agiota-ameaca', 'agiota-ultimato'].includes(ev.id) && !(agiotaAtivo()?.deve > 0)) return false;
  return Array.isArray(ev.op) && ev.op.length > 0;
}
function limparDecisoesInvalidas() {
  if (!E || !Array.isArray(E.decisoes) || !E.decisoes.length) return 0;
  const antes = E.decisoes.length;
  E.decisoes = E.decisoes.filter(id => eventoDecisaoValido(EVENTOS.find(e => e.id === id)));
  const removidos = antes - E.decisoes.length;
  if (removidos > 0 && typeof E.totalDecisoes === 'number') {
    E.totalDecisoes = Math.max(E.decisoes.length + (E.resposta ? 1 : 0), E.totalDecisoes - removidos);
  }
  return removidos;
}
const decisaoAtual = () => EVENTOS.find(e => e.id === E.decisoes[0]);

function decidir(i) {
  garantirEstado();
  limparDecisoesInvalidas();
  const evBruto = decisaoAtual();
  const evAtual = (evBruto && typeof tEvento === 'function') ? tEvento(evBruto) : evBruto;
  if (!evAtual || !Array.isArray(evAtual.op) || !evAtual.op.length) return;
  const op = evAtual.op[i] || evAtual.op[0], j = E.j, antes = { ...E.rep }, dinheiro = j.fortuna, forca = j.ovr;
  let res = op;
  if (op.sorte) { let x = rnd(); res = op.sorte.find(s => (x -= s.p) <= 0) || op.sorte[op.sorte.length - 1]; }
  const ef = res.ef || {};
  ['vest', 'tec', 'mid'].forEach(k => mexer(k, ef[k] || 0));
  if (ef.ovrTravado99) {
    j.ovrTravado99 = true;
    j.protocolo99Ano = E.ano;
    j.protocolo99Metade = E.metade || 1;
    j.ovr = 99;
    j.pot = Math.max(j.pot || 99, 99);
  }
  if (ef.ovrPara != null) {
    const teto = (j.ovrTravado99 || ef.ovrPara >= 99) ? 99 : 98;
    j.ovr = limitar(Math.max(j.ovr, ef.ovrPara), 40, teto);
    if (j.pot < j.ovr) j.pot = limitar(j.ovr, 55, teto);
  }
  if (j.ovrTravado99) {
    j.ovr = 99;
    j.pot = Math.max(j.pot || 99, 99);
  } else {
    j.ovr = limitar(j.ovr + (ef.ovr || 0), 40, 98);
    j.pot = limitar(j.pot + (ef.pot || 0), 55, 98);
  }
  j.forma = limitar(j.forma + (ef.forma || 0), -0.8, 0.8); j.lesao += ef.lesao || 0; j.sujeira += ef.sujo || 0;
  if ((ef.sujo || 0) > 0 || (evAtual.cat === 'Esquema' && (ef.sal || 0) > 0)) E.esquemasAceitos = (E.esquemasAceitos || 0) + 1;
  // flagrado na hora (eventos de corrupção): conta para o banimento em investigar()
  if (ef.pego) j.pego = (j.pego || 0) + ef.pego;
  const valor = (ef.sal || 0) * E.contrato.sal;
  if (valor < 0 && (evAtual.cat === 'Esquema' || ef.sujo || ef.pego)) cobrarPrejuizo(-valor); // esquema leva até os bens
  else j.fortuna += valor;
  if (ef.remedioUsado) E.remedioUsado = true;

  let perdaInfo = null;
  if (ef.perdeTudo) {
    perdaInfo = aplicarPerdaTotal(evAtual.t);
  } else if (ef.perdeFortunaPct) {
    perdaInfo = aplicarResgateSequestro(ef.perdeFortunaPct, evAtual.t);
  }
  // golpe que ainda deixa conta para pagar, em salários
  const contaExtra = Math.round((ef.divida || 0) * E.contrato.sal);
  j.fortuna -= contaExtra;
  const resAgiota = ef.agiota ? aplicarAgiota(ef.agiota) : null;

  let fimCarreira = null;
  if (ef.fimCarreira || ef.falecido) {
    const fc = ef.fimCarreira;
    const ehFatal = !!(ef.falecido || (typeof fc === 'object' && (fc?.falecido || fc?.fatal)) || fc === 'remedio_fatal');
    const causa = typeof fc === 'string' ? fc : (typeof fc === 'object' && fc ? (fc.causa || fc.tipo || 'doenca') : 'doenca');
    const ehRemedioFatal = fc === 'remedio_fatal';
    const textoFim = (typeof fc === 'object' && fc?.texto) ? fc.texto : res.r;
    const nomeRealFim = (typeof fc === 'object' && fc?.nomeReal)
      ? fc.nomeReal
      : (ehRemedioFatal ? _tm('mot.fim.remedioNomeReal', 'Arritmia Ventricular Fulminante por Sobrecarga Metabólica') : evAtual.t);
    const motivoFimTxt = (typeof fc === 'object' && fc?.motivo)
      ? fc.motivo
      : (ehRemedioFatal
        ? _tm('mot.fim.remedioMotivo', 'Reação adversa grave ao composto metabólico experimental administrado fora dos protocolos clínicos homologados.')
        : evAtual.d || evAtual.t);
    const desfechoFim = (typeof fc === 'object' && fc?.desfecho)
      ? fc.desfecho
      : (ehFatal ? _tm('mot.fim.fatalDesfecho', 'Parada cardiorrespiratória irreversível durante o treinamento (óbito).') : _tm('mot.fim.naoFatalDesfecho', 'Encerramento definitivo da carreira profissional.'));
    fimCarreira = {
      tipo: ehFatal ? (fc?.tipo || 'infarto') : (typeof fc === 'object' && fc?.tipo ? fc.tipo : (typeof fc === 'string' ? fc : 'doenca')),
      causa,
      titulo: (typeof fc === 'object' && fc?.titulo) ? fc.titulo : (ehRemedioFatal ? _tm('mot.fim.remedioTitulo', 'Morte súbita por complicação cardíaca') : evAtual.t),
      nomeReal: nomeRealFim,
      motivo: motivoFimTxt,
      desfecho: desfechoFim,
      texto: textoFim,
      descricao: textoFim,
      falecido: ehFatal,
      fatal: ehFatal,
      encerraCarreira: true
    };
    E.fimMotivo = fimCarreira;
    E.motivoFim = fimCarreira;
    E.encerradoPor = fimCarreira;
    if (ehFatal) E.imprevistoFatal = fimCarreira;
  }

  ['jogar', 'clube', 'rende', 'fora'].forEach(k => { if (ef[k]) E.mod[k] = (E.mod[k] || 0) + ef[k]; });
  ['juiz', 'querSair'].forEach(k => { if (ef[k]) E.mod[k] = true; });
  if (ef.saidaForcada) {
    const motivo = typeof ef.saidaForcada === 'string' ? ef.saidaForcada : 'piramide';
    E.saidaForcada = { motivo, colega: motivo === 'piramide' ? (E.piramide?.nome || null) : null, clube: E.clube, ano: E.ano };
  }
  let extraTxt = '';
  if (ef.atrasoAcao && typeof aplicarAtrasoSalario === 'function') extraTxt = aplicarAtrasoSalario(ef.atrasoAcao);
  if (ef.condenaClube && typeof aplicarCondenacaoClube === 'function') extraTxt = aplicarCondenacaoClube(ef.condenaClube === 'juiz');
  const deltaDinheiro = perdaInfo
    ? -Math.round(perdaInfo.totalPerdido != null ? perdaInfo.totalPerdido : perdaInfo.totalPago) - contaExtra
    : Math.round(j.fortuna - dinheiro);
  let txtResp = extraTxt || preencherColega(res.r);
  if (ef.agiota?.bens && resAgiota) {
    txtResp += resAgiota.quitou
      ? ' ' + _tm('mot.agiota.quitada', 'Dívida com o agiota quitada.')
      : (resAgiota.pago > 0 ? ' ' + _tm('mot.agiota.abatido', 'Abatido {pago} da dívida (restam {restante}).', { pago: fmtReaisMotor(resAgiota.pago), restante: fmtReaisMotor(resAgiota.saldoRestante) }) : '');
  }
  E.resposta = { t: evAtual.t, escolha: op.t, txt: txtResp, saidaForcada: !!ef.saidaForcada, dinheiro: deltaDinheiro, ovr: +(j.ovr - forca).toFixed(1), fora: ef.fora || 0,
    perdeTudo: !!ef.perdeTudo, fimCarreira, devendo: dividaBanco(),
    rep: Object.fromEntries(['vest', 'tec', 'mid'].map(k => [k, Math.round(E.rep[k] - antes[k])])) };
  if (fimCarreira) E.decisoes = [];
  else {
    if (E.decisoes[0] === evAtual.id) E.decisoes.shift();
    limparDecisoesInvalidas();
    // entrou no vermelho agora: a oferta do agiota chega na hora
    if (dinheiro >= 0 && podeOferecerAgiota()) { E.decisoes.push(prepararOfertaAgiota()); E.totalDecisoes++; }
  }
}

// ---------- resumo da carreira ----------
function totais() {
  const t = { jogos: 0, gols: 0, ass: 0, des: 0, def: 0, sg: 0 };
  E.hist.forEach(h => { for (const k in t) t[k] += h.t[k]; });
  return t;
}
function legado() {
  const peso = { copadomundo: 60, ballon: 55, thebest: 25, continental: 22, mundial: 14, liga: 11, bola: 9, chuteira: 8, copa: 5, luva: 7, estrela: 5, placa: 3, escudo: 2, medalha: 8 };
  const pico = Math.max(...E.hist.map(h => h.ovr), ovr()), t = totais();
  const resFin = resumoPatrimonial();
  const pts = soma(E.titulos, x => peso[x.forma] || 2) + Math.max(0, pico - 60) * 3 + (t.gols + t.ass) * 0.08 + E.j.jogosSel * 0.5 + resFin.pontosLegado;
  const nomes = [[620, 'Maior de todos os tempos'], [380, 'Lenda mundial'], [230, 'Craque de uma geração'], [130, 'Ídolo por onde passou'], [75, 'Jogador respeitado'], [40, 'Operário da bola'], [0, 'Sonho que ficou no terrão']];
  const baseNome = nomes.find(n => pts >= n[0])[1];
  const fm = E.fimMotivo || E.motivoFim || E.encerradoPor;
  const ehFatal = !!(fm?.falecido || fm?.fatal);
  let nome = baseNome, epilogo = _tm('mot.leg.epilogoPadrao', 'Pendurou as chuteiras no próprio tempo.');
  if (E.banido || fm?.tipo === 'banido') {
    epilogo = fm?.texto || _tm('mot.leg.epilogoBanido', 'Carreira encerrada após banimento definitivo do futebol.');
  } else if (fm?.tipo === 'agiota') {
    nome = `${baseNome} · Vida interrompida`;
    epilogo = fm.texto;
  } else if (ehFatal) {
    nome = pts >= 230 ? 'Lenda eternizada em campo' : `${baseNome} · Eternizado em campo`;
    epilogo = fm.texto || _tm('mot.leg.epilogoFatal', 'Partiu fazendo o que mais amava dentro das quatro linhas.');
  } else if (fm?.tipo === 'infarto') {
    nome = `${baseNome} · Interrompido pelo coração`;
    epilogo = fm.texto || _tm('mot.leg.epilogoInfarto', 'Um susto cardíaco em campo interrompeu a carreira antes da hora.');
  } else if (fm?.tipo === 'doenca') {
    nome = `${baseNome} · Aposentadoria médica`;
    epilogo = fm.texto || _tm('mot.leg.epilogoDoenca', 'Uma doença rara encerrou a carreira precocemente.');
  }
  return {
    pts: Math.round(pts),
    nome,
    epilogo,
    motivo: fm || (E.banido ? { tipo: 'banido', titulo: _tm('mot.ban.titulo', 'Banido do futebol'), texto: epilogo, descricao: epilogo, fatal: false, falecido: false, encerraCarreira: true } : { tipo: 'aposentou', titulo: _tm('mot.leg.tituloAposentadoria', 'Aposentadoria'), texto: epilogo, descricao: epilogo, fatal: false, falecido: false, encerraCarreira: true }),
    imprevistoFatal: E.imprevistoFatal || (ehFatal ? fm : null),
    pico,
    ptsLegadoForaCampo: resFin.pontosLegado,
    marcos: resFin.marcos,
    patrimonioTotal: resFin.patrimonioTotal,
    caixa: resFin.caixa
  };
}
