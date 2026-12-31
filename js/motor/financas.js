// ===== MOTOR: FINANÇAS, PATRIMÔNIO, STAFF, NEGÓCIOS & LEGADO =====
const _tmFin = (k, fb, v) => { const r = typeof t === 'function' ? t(k, v) : k; return r !== k ? r : (v ? String(fb).replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : `{${x}}`)) : fb); };
function criarEstadoFinancas() {
  return { itens: {}, jaComprou: {}, eventosAno: {}, beneficentes: 0, marcos: [], ultimoBalanco: null, historico: [], alertasPendentes: [], perdas: [], salAno: null };
}

function garantirFinancas(e = E) {
  if (!e) return criarEstadoFinancas();
  if (typeof garantirEstado === 'function') garantirEstado(e);
  if (!e.fin || typeof e.fin !== 'object') e.fin = criarEstadoFinancas();
  if (!e.fin.itens || typeof e.fin.itens !== 'object' || Array.isArray(e.fin.itens)) e.fin.itens = {};
  if (!e.fin.jaComprou) e.fin.jaComprou = {};
  if (!e.fin.eventosAno) e.fin.eventosAno = {};
  if (typeof e.fin.beneficentes !== 'number') e.fin.beneficentes = 0;
  if (!Array.isArray(e.fin.marcos)) e.fin.marcos = [];
  if (!('ultimoBalanco' in e.fin)) e.fin.ultimoBalanco = null;
  if (!Array.isArray(e.fin.historico)) e.fin.historico = [];
  if (!Array.isArray(e.fin.alertasPendentes)) e.fin.alertasPendentes = [];
  if (!Array.isArray(e.fin.perdas)) e.fin.perdas = [];
  if (!('salAno' in e.fin)) e.fin.salAno = null;
  return e.fin;
}

const fmtReaisMotor = v => (typeof formatarMoeda === 'function' ? formatarMoeda(v, E) : (typeof reais === 'function' ? reais(v) : 'R$ ' + Math.round(v).toLocaleString('pt-BR')));

function estadoSalarioAno(ano = E?.ano) {
  const fin = garantirFinancas();
  if (!fin.salAno || fin.salAno.ano !== ano) fin.salAno = { ano, mesesSem1: 0, mesesSem2: 0, totalPago: 0, mesesSemPagar: 0 };
  return fin.salAno;
}
function creditarSalarioMeses(qtd, metade = E?.metade || 1, salMensal = null) {
  if (!E?.j || !(qtd > 0)) return { pago: 0, mesesCreditados: 0, mesesSemPagar: 0 };
  const s = estadoSalarioAno(), ch = metade === 2 ? 'mesesSem2' : 'mesesSem1';
  const n = Math.min(Math.round(qtd), Math.max(0, 6 - s[ch]));
  if (!(n > 0)) return { pago: 0, mesesCreditados: 0, mesesSemPagar: 0 };
  const salBase = Math.max(0, Math.round(salMensal != null ? salMensal : (E.contrato?.sal || 0)));
  const atr = typeof descontarAtrasoNoSalario === 'function' ? descontarAtrasoNoSalario(salBase, n) : { desconto: 0, mesesSemPagar: 0 };
  const pago = Math.max(0, Math.round(salBase * n) - atr.desconto);
  E.j.fortuna = Math.round((E.j.fortuna || 0) + pago);
  s[ch] += n; s.totalPago = Math.round(s.totalPago + pago); s.mesesSemPagar += atr.mesesSemPagar;
  return { pago, mesesCreditados: n, mesesSemPagar: atr.mesesSemPagar };
}
function quitarSalariosSemestre(metade = E?.metade || 1, salMensal = null) {
  const s = estadoSalarioAno(), ch = metade === 2 ? 'mesesSem2' : 'mesesSem1';
  return creditarSalarioMeses(6 - s[ch], metade, salMensal);
}

function temPatrimonioOuCaixa(e = E) {
  if (!e?.j) return false;
  if ((e.j.fortuna || 0) > 0) return true;
  const fin = garantirFinancas(e);
  return Object.values(fin.itens).some(q => q > 0);
}

function aplicarPerdaTotal(motivo = 'Perda total', detalhes = null) {
  if (!E?.j) return { motivo, nomeReal: detalhes?.nomeReal || motivo, motivoDetalhado: detalhes?.motivoDetalhado || null, caixaPerdido: 0, bensPerdidos: 0, totalPerdido: 0, itensPerdidos: 0 };
  const fin = garantirFinancas();
  const patAntes = resumoPatrimonial();
  const caixaPerdido = Math.max(0, Math.round(E.j.fortuna || 0));
  const bensPerdidos = patAntes.bens + patAntes.investimentos;
  const itensPerdidos = Object.values(fin.itens).reduce((acc, q) => acc + (q > 0 ? q : 0), 0);

  E.j.fortuna = Math.min(0, E.j.fortuna || 0); // perder tudo não apaga dívida
  fin.itens = {};

  const totalPerdido = caixaPerdido + bensPerdidos, nomeReal = detalhes?.nomeReal || motivo;
  const registro = { ano: E.ano, tipo: 'perda_total', motivo, nomeReal, motivoDetalhado: detalhes?.motivoDetalhado || null, desfecho: detalhes?.desfecho || null, caixaPerdido, bensPerdidos, totalPerdido, itensPerdidos };
  fin.perdas.push(registro);
  if (!Array.isArray(fin.eventosAno._perdas)) fin.eventosAno._perdas = [];
  fin.eventosAno._perdas.push(registro);
  fin.alertasPendentes.push(_tmFin('mot.fin.alertaPerdaTotal', '{nome}: perda total do caixa e patrimônio ({valor}).', { nome: nomeReal, valor: fmtReaisMotor(totalPerdido) }));

  return registro;
}

function aplicarResgateSequestro(pct, motivo = 'Sequestro', detalhes = null) {
  if (!E?.j) return { motivo, nomeReal: detalhes?.nomeReal || motivo, motivoDetalhado: detalhes?.motivoDetalhado || null, pct: 0, alvo: 0, totalPago: 0, caixaPago: 0, valorLiquidado: 0, itensLiquidados: [] };
  const fin = garantirFinancas();
  const frac = limitar(pct > 1 ? pct / 100 : pct, 0, 1);
  const patAntes = resumoPatrimonial();
  const caixaAntes = Math.max(0, Math.round(E.j.fortuna || 0)), devia = Math.min(0, E.j.fortuna || 0);
  const alvo = Math.round((caixaAntes + patAntes.bens + patAntes.investimentos) * frac);

  const caixaPago = Math.min(caixaAntes, alvo);
  E.j.fortuna = Math.round(caixaAntes - caixaPago) + devia;
  let restante = alvo - caixaPago;

  let valorLiquidado = 0;
  const itensLiquidados = [];
  if (restante > 0) {
    const vendaveis = CATALOGO_FINANCAS
      .filter(it => it.vendavel && (fin.itens[it.id] || 0) > 0)
      .sort((a, b) => valorVendaItem(b) - valorVendaItem(a));

    for (const it of vendaveis) {
      let q = fin.itens[it.id] || 0;
      const vUnit = valorVendaItem(it);
      if (vUnit <= 0) continue;
      while (q > 0 && restante > 0) {
        q--;
        if (q <= 0) delete fin.itens[it.id];
        else fin.itens[it.id] = q;
        itensLiquidados.push(it.nome);
        if (vUnit >= restante) {
          valorLiquidado += restante;
          E.j.fortuna = Math.round(E.j.fortuna + (vUnit - restante));
          restante = 0;
        } else {
          valorLiquidado += vUnit;
          restante -= vUnit;
        }
      }
      if (restante <= 0) break;
    }
  }

  const totalPago = caixaPago + valorLiquidado, nomeReal = detalhes?.nomeReal || motivo;
  const registro = { ano: E.ano, tipo: 'resgate', motivo, nomeReal, motivoDetalhado: detalhes?.motivoDetalhado || null, desfecho: detalhes?.desfecho || null, pct: frac, alvo, totalPago, caixaPago, valorLiquidado, itensLiquidados };
  fin.perdas.push(registro);
  if (!Array.isArray(fin.eventosAno._perdas)) fin.eventosAno._perdas = [];
  fin.eventosAno._perdas.push(registro);
  if (totalPago > 0) {
    const varsR = { nome: nomeReal, valor: fmtReaisMotor(totalPago), n: itensLiquidados.length };
    fin.alertasPendentes.push(itensLiquidados.length
      ? (itensLiquidados.length === 1
        ? _tmFin('mot.fin.alertaResgateBem1', '{nome}: desembolso de {valor} ({n} bem liquidado).', varsR)
        : _tmFin('mot.fin.alertaResgateBens', '{nome}: desembolso de {valor} ({n} bens liquidados).', varsR))
      : _tmFin('mot.fin.alertaResgate', '{nome}: desembolso de {valor}.', varsR));
  }

  return registro;
}

const itemCatalogo = id => CATALOGO_FINANCAS.find(x => x.id === id) || null;
const valorVendaItem = item => (item && item.vendavel ? Math.round(item.custo * (item.liquidez || 0)) : 0);
const custoCompraItem = (item, qtd = 1) => (item && Number.isInteger(qtd) && qtd > 0 ? Math.round(item.custo * qtd) : 0);

function limitesCompraItem(itemOrId, e = E) {
  const item = typeof itemOrId === 'string' ? itemCatalogo(itemOrId) : itemOrId;
  if (!item || !e?.j) return { maxQtd: 0, atual: 0, restante: 0, maxPorSaldo: 0, maxCompravel: 0, permiteMultiplo: false };
  const fin = garantirFinancas(e);
  const bloqueio = e.fase === 'fim' || e.banido || e.fimMotivo || e.motivoFim || e.encerradoPor || e.imprevistoFatal;
  const atual = fin.itens[item.id] || 0, maxQtd = item.maxQtd || 1;
  const feitoNoAno = !!(item.porTemporada && fin.eventosAno[item.id] === e.ano);
  const restante = item.porTemporada ? (feitoNoAno ? 0 : 1) : Math.max(0, maxQtd - atual);
  const caixa = Math.max(0, e.j.fortuna || 0);
  const maxPorSaldo = item.custo > 0 ? Math.floor(caixa / item.custo) : restante;
  const maxCompravel = bloqueio || feitoNoAno ? 0 : Math.min(restante, maxPorSaldo);
  return { maxQtd, atual, restante, maxPorSaldo, maxCompravel, permiteMultiplo: !item.porTemporada && maxQtd > 1 };
}

function efeitosFinanceiros() {
  const ef = { lesao: 0, evolucao: 0, queda: 0, rende: 0, forma: 0, mid: 0, vest: 0, tec: 0, pub: 0, propostas: 0, negociar: 0, salOferta: 0 };
  if (!E) return ef;
  const fin = garantirFinancas();
  for (const item of CATALOGO_FINANCAS) {
    const qtd = fin.itens[item.id] || 0;
    if (!qtd || !item.passivo) continue;
    for (const k in item.passivo) if (k in ef) ef[k] += item.passivo[k];
  }
  ef.lesao = limitar(ef.lesao, -0.16, 0);
  ef.evolucao = limitar(ef.evolucao, 0, 0.35);
  ef.queda = limitar(ef.queda, -0.4, 0);
  ef.rende = limitar(ef.rende, 0, 0.12);
  ef.forma = limitar(ef.forma, 0, 0.35);
  ef.pub = limitar(ef.pub, 0, 0.6);
  ef.propostas = Math.min(2, Math.round(ef.propostas));
  ef.negociar = limitar(ef.negociar, 0, 0.25);
  ef.salOferta = limitar(ef.salOferta, 0, 0.2);
  return ef;
}

function taxaEstimadaNegocio(item) {
  if (!item?.retorno) return 0;
  if (item.retorno.tipo === 'marca') return 0.08 + ((E?.rep?.mid ?? 25) / 100) * 0.24;
  return item.retorno.media || 0;
}

function listarCategoriasFinancas() {
  const fin = garantirFinancas();
  return CATEGORIAS_FINANCAS.map(cat => {
    const itens = CATALOGO_FINANCAS.filter(x => x.cat === cat.id);
    let possuidos = 0, unidades = 0, custoAnual = 0, valorPosicao = 0, rendaEstimada = 0;
    for (const it of itens) {
      const q = fin.itens[it.id] || 0;
      if (q > 0) {
        possuidos++;
        unidades += q;
        custoAnual += (it.anual || 0) * (it.cat === 'staff' ? 1 : q);
        valorPosicao += valorVendaItem(it) * q;
        if (it.cat === 'negocios') rendaEstimada += Math.round(it.custo * q * taxaEstimadaNegocio(it));
      }
    }
    return { ...cat, totalItens: itens.length, possuidos, unidades, custoAnual, valorPosicao, rendaEstimada };
  });
}

function listarItensFinancas(catId = null) {
  const fin = garantirFinancas();
  const bloqueioCarreira = !E ? _tmFin('financas.semCarreira', 'Sem carreira ativa') : (E.fase === 'fim' || E.fimMotivo || E.motivoFim || E.encerradoPor || E.imprevistoFatal) ? _tmFin('financas.carreiraEncerrada', 'Carreira encerrada') : E.banido ? _tmFin('financas.jogadorBanido', 'Jogador banido') : null;
  const acaoPorCat = { staff: _tmFin('financas.btnContratar', 'Contratar'), patrimonio: _tmFin('financas.btnComprar', 'Comprar'), negocios: _tmFin('financas.btnInvestir', 'Investir'), legado: _tmFin('financas.btnApoiar', 'Apoiar') };
  const vendaPorCat = { staff: _tmFin('financas.btnDispensar', 'Dispensar'), patrimonio: _tmFin('financas.btnVender', 'Vender'), negocios: _tmFin('financas.btnResgatar', 'Resgatar'), legado: null };

  return CATALOGO_FINANCAS.filter(x => !catId || x.cat === catId).map(it => {
    const lim = limitesCompraItem(it);
    const qtd = lim.atual;
    const feitoNoAno = !!(it.porTemporada && fin.eventosAno[it.id] === E?.ano);
    const atingiuLimite = !it.porTemporada && lim.restante <= 0;
    const saldoOk = (E?.j?.fortuna || 0) >= it.custo;
    let motivoBloqueio = null;
    if (bloqueioCarreira) motivoBloqueio = bloqueioCarreira;
    else if (feitoNoAno) motivoBloqueio = _tmFin('financas.jaRealizadoAno', 'Já realizado nesta temporada');
    else if (atingiuLimite) motivoBloqueio = lim.maxQtd > 1 ? _tmFin('financas.limiteAtingido', 'Limite de cotas atingido') : (it.cat === 'staff' ? _tmFin('financas.jaContratado', 'Já contratado') : _tmFin('financas.jaAdquirido', 'Já adquirido'));
    else if (!saldoOk) motivoBloqueio = _tmFin('financas.semCaixa', 'Saldo insuficiente');

    const vVenda = valorVendaItem(it);
    const podeVender = !bloqueioCarreira && qtd > 0 && !!(it.vendavel || it.dispensavel);
    return {
      ...it, qtd, possui: qtd > 0, feitoNoAno, valorVenda: vVenda, valorPosicao: vVenda * qtd,
      restante: lim.restante, maxCompravel: lim.maxCompravel, permiteMultiplo: lim.permiteMultiplo,
      rendaEstimada: it.cat === 'negocios' && qtd > 0 ? Math.round(it.custo * qtd * taxaEstimadaNegocio(it)) : 0,
      podeComprar: !motivoBloqueio, motivoBloqueio, podeVender,
      acaoCompra: it.porTemporada ? _tmFin('financas.btnRealizar', 'Realizar') : (acaoPorCat[it.cat] || _tmFin('financas.btnComprar', 'Comprar')),
      acaoVenda: podeVender ? vendaPorCat[it.cat] : null, jaAplicouImediato: !!fin.jaComprou[it.id]
    };
  });
}

function comprarItem(id, qtd = 1) {
  const item = itemCatalogo(id);
  if (!E) return { ok: false, erro: _tmFin('financas.erroSemCarreira', 'Sem carreira ativa.') };
  if (E.fase === 'fim' || E.banido || E.fimMotivo || E.motivoFim || E.encerradoPor || E.imprevistoFatal) return { ok: false, erro: _tmFin('financas.erroCarreiraEncerrada', 'Carreira encerrada.') };
  if (!item) return { ok: false, erro: _tmFin('financas.erroItemNaoEncontrado', 'Item não encontrado.') };

  const fin = garantirFinancas(), lim = limitesCompraItem(item), atual = lim.atual;
  if (item.porTemporada && fin.eventosAno[id] === E.ano) return { ok: false, erro: _tmFin('financas.erroJaRealizadoAno', 'Já realizado nesta temporada.') };
  if (!item.porTemporada && lim.restante <= 0) return { ok: false, erro: lim.maxQtd > 1 ? _tmFin('financas.erroLimiteAtingido', 'Limite de cotas atingido.') : _tmFin('financas.erroJaPossui', 'Você já possui este item.') };

  let n;
  if (qtd === 'max') {
    if (lim.maxCompravel < 1) return { ok: false, erro: _tmFin('financas.erroSaldoInsuficiente', 'Saldo insuficiente.') };
    n = lim.maxCompravel;
  } else {
    n = typeof qtd === 'string' && qtd.trim() === '' ? NaN : Number(qtd);
    if (!Number.isInteger(n) || n <= 0) return { ok: false, erro: _tmFin('financas.erroQtdInvalida', 'Quantidade inválida.') };
  }
  if (item.porTemporada && n > 1) return { ok: false, erro: _tmFin('financas.erroUmaVezAno', 'Só pode realizar 1 vez por temporada.') };
  if (n > lim.restante) return { ok: false, erro: _tmFin('financas.erroLimiteExcedido', 'Limite de cotas excedido.') };

  const custoTotal = custoCompraItem(item, n);
  if ((E.j.fortuna || 0) < custoTotal) return { ok: false, erro: _tmFin('financas.erroSaldoInsuficiente', 'Saldo insuficiente.') };

  E.j.fortuna = Math.max(0, Math.round(E.j.fortuna - custoTotal));
  if (item.porTemporada) { fin.eventosAno[id] = E.ano; fin.beneficentes++; }
  fin.itens[id] = atual + n;

  // Bônus imediatos: em itens únicos/vendáveis só aplicam na 1ª compra (evita exploit de comprar/vender).
  const efeitos = { vest: 0, tec: 0, mid: 0, forma: 0, legado: 0 };
  const aplicarImediato = item.porTemporada || !fin.jaComprou[id];
  if (aplicarImediato && item.imediato) {
    ['vest', 'tec', 'mid'].forEach(k => {
      if (item.imediato[k]) {
        const antes = E.rep[k];
        mexer(k, item.imediato[k]);
        efeitos[k] = Math.round(E.rep[k] - antes);
      }
    });
    if (item.imediato.forma) {
      const antes = E.j.forma;
      E.j.forma = limitar(E.j.forma + item.imediato.forma, -0.8, 0.8);
      efeitos.forma = +(E.j.forma - antes).toFixed(2);
    }
  }

  // Marcos de legado
  if (item.legadoPts) {
    if (item.porTemporada) {
      if (fin.marcos.filter(m => m.id === id).length < (item.maxLegadoVezes || 5)) {
        fin.marcos.push({ id, nome: `${item.marco || item.nome} (${E.ano})`, ano: E.ano, pts: item.legadoPts });
        efeitos.legado = item.legadoPts;
      }
    } else if (!fin.marcos.some(m => m.id === id)) {
      fin.marcos.push({ id, nome: item.marco || item.nome, ano: E.ano, pts: item.legadoPts });
      efeitos.legado = item.legadoPts;
    }
  }

  fin.jaComprou[id] = true;
  return { ok: true, item, qtd: fin.itens[id], qtdComprada: n, gasto: custoTotal, efeitos, saldo: Math.round(E.j.fortuna) };
}

function venderItem(id) {
  const item = itemCatalogo(id);
  if (!E) return { ok: false, erro: 'Sem carreira ativa.' };
  if (E.fase === 'fim' || E.banido || E.fimMotivo || E.motivoFim || E.encerradoPor || E.imprevistoFatal) return { ok: false, erro: 'Carreira encerrada.' };
  if (!item) return { ok: false, erro: 'Item não encontrado.' };

  const fin = garantirFinancas(), atual = fin.itens[id] || 0;
  if (atual <= 0) return { ok: false, erro: 'Você não possui este item.' };
  if (!item.vendavel && !item.dispensavel) return { ok: false, erro: 'Este item não pode ser vendido.' };

  const recebido = valorVendaItem(item);
  if (atual <= 1) delete fin.itens[id];
  else fin.itens[id] = atual - 1;
  E.j.fortuna = Math.round(E.j.fortuna + recebido);
  if (typeof dividaBanco === 'function' && dividaBanco() <= 0 && typeof limparDecisoesInvalidas === 'function') limparDecisoesInvalidas();
  return { ok: true, item, qtdRestante: fin.itens[id] || 0, recebido, dispensado: !!item.dispensavel, saldo: Math.round(E.j.fortuna) };
}

function simularRetornoNegocio(item, qtd) {
  const base = item.custo * qtd, r = item.retorno;
  let taxa = 0, nota = _tmFin('mot.fin.neg.normal', 'Rendimento normal'), quebrouCota = false;
  if (r.tipo === 'seguro') {
    taxa = r.min + rnd() * (r.max - r.min);
    nota = _tmFin('mot.fin.neg.seguro', 'Rendimento seguro');
  } else if (r.tipo === 'aluguel') {
    if (rnd() < 0.1) { taxa = 0.02 + rnd() * 0.03; nota = _tmFin('mot.fin.neg.aluguelBaixo', 'Reformas e vacância reduziram o aluguel'); }
    else { taxa = r.min + rnd() * (r.max - r.min); nota = _tmFin('mot.fin.neg.aluguelOk', 'Aluguéis em dia'); }
  } else if (r.tipo === 'franquia') {
    if (rnd() < 0.18) { taxa = -0.04 + rnd() * 0.06; nota = _tmFin('mot.fin.neg.franquiaBaixo', 'Ano fraco de movimento nas unidades'); }
    else { taxa = r.min + rnd() * (r.max - r.min); nota = _tmFin('mot.fin.neg.franquiaOk', 'Unidades operando com bom lucro'); }
  } else if (r.tipo === 'marca') {
    const med = 0.08 + (E.rep.mid / 100) * 0.24;
    taxa = limitar(med * (0.82 + rnd() * 0.36), 0.05, 0.38);
    nota = E.rep.mid >= 70 ? _tmFin('mot.fin.neg.marcaAlta', 'Vendas em alta impulsionadas pela fama') : _tmFin('mot.fin.neg.marcaMod', 'Vendas moderadas');
  } else if (r.tipo === 'startup') {
    const x = rnd();
    if (x < 0.10) { quebrouCota = true; taxa = 0; nota = _tmFin('mot.fin.neg.startupFaliu', 'Uma startup faliu (1 cota perdida)'); }
    else if (x < 0.30) { taxa = -0.12 + rnd() * 0.07; nota = _tmFin('mot.fin.neg.startupPrej', 'Rodada difícil: prejuízo no fundo'); }
    else if (x < 0.75) { taxa = 0.10 + rnd() * 0.15; nota = _tmFin('mot.fin.neg.startupSolido', 'Crescimento sólido do portfólio'); }
    else { taxa = 0.45 + rnd() * 0.40; nota = _tmFin('mot.fin.neg.startupExplosivo', 'Rodada milionária! Retorno explosivo'); }
  } else if (r.tipo === 'saf') {
    const x = rnd();
    if (x < 0.20) { taxa = -0.08 + rnd() * 0.06; nota = _tmFin('mot.fin.neg.safDeficit', 'Temporada deficitária na SAF'); }
    else if (x < 0.75) { taxa = 0.06 + rnd() * 0.09; nota = _tmFin('mot.fin.neg.safAzul', 'Contas no azul e bilheteria firme'); }
    else { taxa = 0.20 + rnd() * 0.15; nota = _tmFin('mot.fin.neg.safJoia', 'Venda de joia da base turbinou o caixa da SAF'); }
  }
  return { valor: Math.round(base * taxa), taxa: +(taxa * 100).toFixed(1), nota, quebrouCota };
}

function processarFinancasAnuais(titulosAntes, efFin, salMensalEfetivo = null, meses = 12) {
  const j = E.j, fin = garantirFinancas();
  const salBase = salMensalEfetivo != null
    ? salMensalEfetivo
    : (E.parcial && E.parcial.transferido && E.parcial.salSem1 != null
      ? Math.round((E.parcial.salSem1 + E.contrato.sal) / 2)
      : E.contrato.sal);
  const salAno = estadoSalarioAno();
  const sal1 = E.parcial?.salSem1 != null ? E.parcial.salSem1 : salBase;
  const sal2 = (salMensalEfetivo != null && !E.parcial?.transferido) ? salMensalEfetivo : (E.contrato?.sal ?? salBase);
  if (meses <= 6) creditarSalarioMeses(Math.max(0, Math.round(meses) - salAno.mesesSem1), 1, sal1);
  else { creditarSalarioMeses(6 - salAno.mesesSem1, 1, sal1); creditarSalarioMeses(6 - salAno.mesesSem2, 2, sal2); }
  const salario = salAno.totalPago, mesesSemPagar = salAno.mesesSemPagar;
  fin.salAno = null;
  const publicidade = Math.round(salBase * meses * (E.rep.mid / 100) ** 2 * 0.6 * (1 + efFin.pub));
  const premios = Math.round(soma(E.titulos.slice(titulosAntes), () => salBase * 0.5));

  let rendimentos = 0, prejuizos = 0;
  const detalhesNegocios = [], alertas = [...(fin.alertasPendentes || [])];
  fin.alertasPendentes = [];
  if (mesesSemPagar > 0) alertas.push(mesesSemPagar === 1
    ? _tmFin('mot.fin.alertaAtraso1', 'Salário atrasado: o clube deixou de pagar {n} mês neste ano.', { n: mesesSemPagar })
    : _tmFin('mot.fin.alertaAtrasoN', 'Salário atrasado: o clube deixou de pagar {n} meses neste ano.', { n: mesesSemPagar }));

  for (const item of CATALOGO_FINANCAS) {
    if (item.cat !== 'negocios') continue;
    const qtd = fin.itens[item.id] || 0;
    if (!qtd) continue;
    const res = simularRetornoNegocio(item, qtd);
    if (res.quebrouCota) {
      if (qtd <= 1) delete fin.itens[item.id];
      else fin.itens[item.id] = qtd - 1;
      alertas.push(_tmFin('mot.fin.alertaQuebrouCota', '{nome}: uma empresa quebrou e você perdeu 1 cota.', { nome: item.nome }));
    }
    if (res.valor >= 0) rendimentos += res.valor;
    else prejuizos += Math.abs(res.valor);
    detalhesNegocios.push({ id: item.id, nome: item.nome, qtd, valor: res.valor, taxa: res.taxa, nota: res.nota, quebrouCota: res.quebrouCota });
  }

  // Entra caixa das receitas restantes do ano (salário já caiu mês a mês / por semestre) e saem prejuízos e juros
  const dividas = Math.round(dividaBanco() * JUROS_BANCO_ANO);
  j.fortuna = Math.round(j.fortuna + publicidade + premios + rendimentos - prejuizos - dividas);

  // Pagamento do staff (se faltar caixa, dispensa do mais caro pro mais barato)
  const staffAtivo = CATALOGO_FINANCAS.filter(x => x.cat === 'staff' && (fin.itens[x.id] || 0) > 0).sort((a, b) => a.anual - b.anual);
  let custoStaff = 0;
  for (const st of staffAtivo) {
    if (j.fortuna >= st.anual) {
      j.fortuna -= st.anual;
      custoStaff += st.anual;
    } else {
      delete fin.itens[st.id];
      alertas.push(_tmFin('mot.fin.alertaSemStaff', 'Sem caixa para manter {nome} (dispensado).', { nome: st.nome }));
    }
  }

  // Pagamento da manutenção de patrimônio/luxo (se faltar caixa, vende bem mais caro de manter)
  let manutencao = 0, vendasForcadas = 0;
  const pagarManutencao = () => CATALOGO_FINANCAS.filter(x => x.cat === 'patrimonio' && (fin.itens[x.id] || 0) > 0 && x.anual > 0);
  while (true) {
    const bens = pagarManutencao();
    const totalManut = soma(bens, x => x.anual * (fin.itens[x.id] || 0));
    if (j.fortuna >= totalManut || !bens.length) {
      manutencao = totalManut;
      j.fortuna = Math.round(j.fortuna - manutencao);
      break;
    }
    const caro = [...bens].sort((a, b) => b.anual - a.anual)[0];
    const v = valorVendaItem(caro);
    delete fin.itens[caro.id];
    j.fortuna = Math.round(j.fortuna + v);
    vendasForcadas += v;
    alertas.push(_tmFin('mot.fin.alertaSemManut', 'Sem caixa para manutenção: {nome} foi vendido por liquidez de mercado.', { nome: caro.nome }));
  }

  vendasForcadas += fecharDividaAnual(alertas);

  const totalReceitas = salario + publicidade + premios + rendimentos;
  const totalDespesas = prejuizos + dividas + custoStaff + manutencao;
  const resultadoLiquido = totalReceitas - totalDespesas;
  const pat = resumoPatrimonial();

  const balanco = {
    ano: E.ano, salario, publicidade, premios, rendimentos, prejuizos, dividas, custoStaff, manutencao, vendasForcadas,
    totalReceitas, totalDespesas, resultadoLiquido, caixaFinal: Math.round(j.fortuna), patrimonioTotal: pat.patrimonioTotal,
    detalhesNegocios, alertas
  };
  fin.ultimoBalanco = balanco;
  fin.historico.push(balanco);
  return balanco;
}

function resumoPatrimonial() {
  const fin = garantirFinancas();
  const caixa = Math.round(E?.j?.fortuna || 0);
  let bens = 0, investimentos = 0, custoAnualStaff = 0, manutencaoAnual = 0, rendaPassivaEstimada = 0;
  const staffAtivo = [], bensPossuidos = [], negociosPossuidos = [];

  for (const it of CATALOGO_FINANCAS) {
    const q = fin.itens[it.id] || 0;
    if (!q) continue;
    const vUnit = valorVendaItem(it);
    if (it.cat === 'staff') {
      custoAnualStaff += it.anual || 0;
      staffAtivo.push({ id: it.id, nome: it.nome, anual: it.anual, efeitoResumo: it.efeitoResumo });
    } else if (it.cat === 'patrimonio') {
      bens += vUnit * q;
      manutencaoAnual += (it.anual || 0) * q;
      bensPossuidos.push({ id: it.id, nome: it.nome, qtd: q, valorVenda: vUnit * q, anual: (it.anual || 0) * q });
    } else if (it.cat === 'negocios') {
      const est = Math.round(it.custo * q * taxaEstimadaNegocio(it));
      investimentos += vUnit * q;
      rendaPassivaEstimada += est;
      negociosPossuidos.push({ id: it.id, nome: it.nome, qtd: q, valorPosicao: vUnit * q, rendaEstimada: est, riscoTxt: it.retorno.riscoTxt });
    }
  }

  const salarioAnual = Math.round((E?.contrato?.sal || 0) * 12);
  const custoAnualTotal = custoAnualStaff + manutencaoAnual;
  const pontosLegado = soma(fin.marcos, m => m.pts || 0);

  return {
    caixa, bens, investimentos, patrimonioTotal: caixa + bens + investimentos - (fin.agiota?.deve || 0),
    salarioAnual, rendaPassivaEstimada, custoAnualStaff, manutencaoAnual, custoAnualTotal,
    saldoAnualEstimado: salarioAnual + rendaPassivaEstimada - custoAnualTotal,
    staffAtivo, bensPossuidos, negociosPossuidos, marcos: [...fin.marcos], pontosLegado, efeitosAtivos: efeitosFinanceiros()
  };
}

function balancoAnual(ano = null) {
  const fin = garantirFinancas();
  if (ano == null) return fin.ultimoBalanco;
  return fin.historico.find(b => b.ano === ano) || null;
}
