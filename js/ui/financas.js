// ===== TELAS: FINANÇAS, PATRIMÔNIO & BALANÇO =====
// ---------- ajudantes locais de i18n e formatação ----------
const _finInterp = (texto, vars) => (!vars || typeof texto !== 'string' ? texto : texto.replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`)));
function _finTr(chave, fallback, vars) {
  if (typeof t === 'function') { const res = t(chave, vars); if (res && res !== chave) return res; }
  return _finInterp(fallback || chave, vars);
}
const _finTrHtml = (chave, fallback, htmlVars) => esc(_finTr(chave, fallback)).replace(/\{(\w+)\}/g, (_, k) => (htmlVars && k in htmlVars && htmlVars[k] != null ? String(htmlVars[k]) : `{${k}}`));
function _finPl(n, chSing, chPlur, fbSing, fbPlur) {
  const v = Number(n) || 0;
  if (typeof tPlural === 'function' && typeof t === 'function' && t(Math.abs(v) === 1 ? chSing : chPlur) !== (Math.abs(v) === 1 ? chSing : chPlur)) return tPlural(v, chSing, chPlur);
  return plural(v, fbSing, fbPlur);
}
const finQtdSel = {};
const _finNum = n => (typeof formatarNumero === 'function' ? formatarNumero(n) : num(n));
const _finDin = (v, opcoes, p = E) => (typeof formatarValorComEstimativa === 'function' ? formatarValorComEstimativa(v, p, opcoes).texto : typeof formatarMoeda === 'function' ? formatarMoeda(v, p, opcoes) : (opcoes?.sinal ? reaisSinal(v) : reais(v)));
const _finDinHtml = (v, opcoes, p = E) => (typeof formatarValorComEstimativaHtml === 'function' ? formatarValorComEstimativaHtml(v, p, opcoes) : esc(_finDin(v, opcoes, p)));
const _finZeroHtml = (p = E) => _finDinHtml(0, undefined, p);
function _finCarreiraEncerrada() {
  if (!E) return true;
  const reg = Array.isArray(E.hist) && E.hist.length ? E.hist[E.hist.length - 1] : null;
  return !!(E.fase === 'fim' || E.banido || E.fimMotivo || E.motivoFim || E.encerradoPor || E.imprevistoFatal || reg?.encerradoPor || reg?.imprevistoFatal);
}
function _finMotivoCarreiraEncerrada() {
  if (E?.banido) return _finTr('fim.banidoTitulo', 'Banido do futebol');
  const fatal = E?.imprevistoFatal || E?.fimMotivo || E?.motivoFim || E?.encerradoPor;
  if (fatal && (fatal.fatal || fatal.falecido || E?.imprevistoFatal)) {
    const nome = fatal.nomeReal || fatal.titulo;
    const base = _finTr('financas.carreiraEncerrada', 'Carreira encerrada');
    return nome ? `${base}: ${nome}` : base;
  }
  return _finTr('financas.carreiraEncerrada', 'Carreira encerrada');
}
function _finTaxaPct(taxa) {
  const val = Number(taxa) || 0, sinal = val > 0 ? '+' : '';
  if (typeof obterInfoIdioma === 'function') {
    try { return `${sinal}${val.toLocaleString(obterInfoIdioma().locale, { maximumFractionDigits: 1 })}%`; } catch { /* fallback */ }
  }
  return `${sinal}${String(val).replace('.', ',')}%`;
}
const _finPct = v => (typeof obterInfoIdioma === 'function' ? _finTaxaPct(Math.round(v * 1000) / 10) : pct(v));
const _finRep = k => (typeof tRep === 'function' ? tRep(k) : (NOMES_REP[k] || k));
const _finTradObj = obj => (obj && typeof tFinanca === 'function' ? tFinanca(obj) : obj);
function _finNomeNegocio(d) {
  if (!d) return '';
  if (d.id && typeof CATALOGO_FINANCAS !== 'undefined' && typeof tFinanca === 'function') {
    const base = CATALOGO_FINANCAS.find(x => x.id === d.id);
    if (base) return tFinanca(base).nome || d.nome;
  }
  return d.nome || '';
}
function _finMotivo(raw, fallbackPadrao = '') {
  if (!raw) return fallbackPadrao;
  const norm = String(raw).trim().replace(/\.$/, '');
  const mapa = {
    'Saldo insuficiente': () => _finTr('financas.semCaixa', 'Caixa insuficiente'),
    'Limite de cotas atingido': () => _finTr('financas.limiteAtingido', 'Limite atingido'),
    'Limite de cotas excedido': () => _finTr('financas.limiteExcedido', 'Excede o limite de cotas'),
    'Quantidade inválida': () => _finTr('financas.qtdInvalida', 'Quantidade inválida'),
    'Só pode realizar 1 vez por temporada': () => _finTr('financas.umaVezAno', 'Apenas 1x por temporada'),
    'Já contratado': () => _finTr('financas.statusContratado', 'Contratado'),
    'Já adquirido': () => _finTr('financas.statusAdquirido', 'Adquirido'),
    'Você já possui este item': () => _finTr('financas.statusAdquirido', 'Adquirido'),
    'Já realizado nesta temporada': () => _finTr('financas.statusRealizadoAno', 'Realizado no ano'),
    'Carreira encerrada': () => _finTr('financas.carreiraEncerrada', 'Carreira encerrada'),
    'Jogador banido': () => _finTr('fim.banidoTitulo', 'Banido do futebol')
  };
  return mapa[norm] ? mapa[norm]() : raw;
}
const _finAcaoCompra = it => (it.porTemporada || it.cat === 'legado' ? _finTr('financas.btnRealizar', 'Realizar') : it.cat === 'staff' ? _finTr('financas.btnContratar', 'Contratar') : it.cat === 'negocios' ? _finTr('financas.btnInvestir', 'Investir') : _finTr('financas.btnComprar', 'Comprar'));
const _finAcaoVenda = it => (it.cat === 'staff' ? _finTr('financas.btnDispensar', 'Dispensar') : _finTr('financas.btnVender', 'Vender'));
const _finPresets = it => [1, 5, 10].filter(n => n <= (it.maxQtd || 1));
function _finQtdAtual(it) {
  const max = Math.max(1, it.maxCompravel || 0);
  const salvo = Number(finQtdSel[it.id]);
  const v = Number.isInteger(salvo) && salvo >= 1 ? Math.min(salvo, max) : 1;
  finQtdSel[it.id] = v;
  return v;
}
function _finSyncMulti(card, id, rawVal, atualizarInput = false) {
  const box = card?.querySelector(`.fin-multi[data-fin-multi="${id}"]`);
  const btn = card?.querySelector(`.fin-btn-comprar[data-v="${id}"]`);
  if (!box || !btn) return;
  const custo = Number(box.dataset.custo) || 0, max = Number(box.dataset.max) || 0, rest = Number(box.dataset.rest) || 0;
  const inp = box.querySelector('.fin-qtd-input'), avisoEl = card.querySelector('.fin-qtd-aviso');
  const txt = String(rawVal ?? '').trim(), n = txt === '' ? NaN : Number(txt);
  const valido = Number.isInteger(n) && n >= 1 && n <= max;
  if (atualizarInput && inp) inp.value = String(valido ? n : Math.max(1, Math.min(max, n || 1)));
  if (valido) finQtdSel[id] = n;
  btn.disabled = !valido;
  const qSpan = btn.querySelector('.fin-btn-qtd'), tSpan = btn.querySelector('.fin-btn-total');
  const qPrev = Number.isInteger(n) && n >= 1 ? n : 1;
  if (qSpan) qSpan.textContent = `${qPrev}x`;
  if (tSpan) tSpan.innerHTML = _finDinHtml(custo * qPrev);
  const bDec = box.querySelector('[data-step="-1"]'), bInc = box.querySelector('[data-step="1"]');
  if (bDec) bDec.disabled = !(Number.isInteger(n) && n > 1);
  if (bInc) bInc.disabled = !(Number.isInteger(n) && n < max);
  box.querySelectorAll('.fin-preset').forEach(b => {
    const pv = b.dataset.preset === 'max' ? max : Number(b.dataset.preset);
    b.classList.toggle('on', valido && n === pv && (b.dataset.preset !== 'max' || !box.querySelector(`.fin-preset[data-preset="${max}"]`)));
  });
  if (avisoEl) {
    if (valido) { avisoEl.textContent = ''; avisoEl.hidden = true; }
    else {
      avisoEl.textContent = !txt || !Number.isInteger(n) || n < 1 ? _finTr('financas.qtdFaixa', 'Informe de 1 a {max}', { max })
        : n > rest ? _finTr('financas.limiteRestante', 'Restam {n} cotas', { n: rest })
        : _finTr('financas.maxSaldo', 'Máx. pelo caixa: {max}', { max });
      avisoEl.hidden = false;
    }
  }
}

// ---------- aba finanças & patrimônio ----------
function tagsBonusFinanceiros(ef, pontosLegado) {
  const tags = [];
  if (ef.lesao) tags.push(_finTr('financas.bonusLesao', 'Risco de lesão {v}', { v: _finPct(ef.lesao) }));
  if (ef.queda) tags.push(_finTr('financas.bonusQueda', 'Queda física {v}', { v: _finPct(ef.queda) }));
  if (ef.evolucao) tags.push(_finTr('financas.bonusEvolucao', 'Evolução {v}', { v: _finPct(ef.evolucao) }));
  if (ef.rende) tags.push(_finTr('financas.bonusRende', 'Rendimento {v}', { v: _finPct(ef.rende) }));
  if (ef.forma) tags.push(_finTr('financas.bonusMoral', 'Moral {v}', { v: _finPct(ef.forma) }));
  if (ef.vest) tags.push(_finTr('financas.bonusVest', '+{v} Vestiário/ano', { v: ef.vest }));
  if (ef.tec) tags.push(_finTr('financas.bonusTec', '+{v} Treinador/ano', { v: ef.tec }));
  if (ef.mid) tags.push(_finTr('financas.bonusMid', '+{v} Mídia/ano', { v: ef.mid }));
  if (ef.pub) tags.push(_finTr('financas.bonusPub', 'Publicidade {v}', { v: _finPct(ef.pub) }));
  if (ef.propostas) tags.push(_finTr('financas.bonusPropostas', '+{v} proposta(s) na janela', { v: ef.propostas }));
  if (ef.negociar) tags.push(_finTr('financas.bonusNegociar', 'Negociação {v}', { v: _finPct(ef.negociar) }));
  if (ef.salOferta) tags.push(_finTr('financas.bonusSalOferta', 'Ofertas {v}', { v: _finPct(ef.salOferta) }));
  if (pontosLegado) tags.push(_finTr('financas.bonusLegado', 'Legado fora de campo +{v} pts', { v: _finNum(pontosLegado) }));
  return tags;
}

function abaFinancas() {
  const pat = resumoPatrimonial();
  const cats = listarCategoriasFinancas().map(_finTradObj);
  const todos = listarItensFinancas(null).map(_finTradObj);
  const meusCount = todos.filter(it => it.possui).length;
  const itens = catFin === 'meus' ? todos.filter(it => it.possui) : catFin === 'todos' ? todos : todos.filter(it => it.cat === catFin);
  const catObj = cats.find(x => x.id === catFin);
  const bonusTags = tagsBonusFinanceiros(pat.efeitosAtivos, pat.pontosLegado);
  const bal = balancoAnual();
  const perdas = Array.isArray(E?.fin?.perdas) ? E.fin.perdas : [];
  const carreiraEncerrada = _finCarreiraEncerrada();

  const filtros = [
    ...cats.map(ct => ({ id: ct.id, nome: ct.nome, n: `${ct.possuidos}/${ct.totalItens}` })),
    { id: 'meus', nome: _finTr('financas.meusBens', 'Meus bens'), n: String(meusCount) },
    { id: 'todos', nome: _finTr('financas.todos', 'Todos'), n: String(todos.length) }
  ];

  const cardItem = it => {
    const podeComprar = !carreiraEncerrada && it.podeComprar;
    const podeVender = !carreiraEncerrada && it.podeVender;
    const statusCls = it.possui && (!podeComprar || it.maxQtd === 1 || it.feitoNoAno) ? 'st-ativo' : podeComprar ? 'st-disp' : 'st-bloq';
    const motivoTrad = carreiraEncerrada ? _finMotivoCarreiraEncerrada() : _finMotivo(it.motivoBloqueio);
    const statusTxt = it.feitoNoAno ? _finTr('financas.statusRealizadoAno', 'Realizado no ano')
      : it.possui && it.maxQtd === 1 ? (it.cat === 'staff' ? _finTr('financas.statusContratado', 'Contratado') : it.cat === 'legado' ? _finTr('financas.statusConcluido', 'Concluído') : _finTr('financas.statusAdquirido', 'Adquirido'))
      : podeComprar ? (it.possui ? `${_finPl(it.qtd, 'financas.cota', 'financas.cotas', 'cota', 'cotas')} · ${_finTr('financas.statusDisponivel', 'Disponível')}` : _finTr('financas.statusDisponivel', 'Disponível'))
      : it.possui ? (it.porTemporada ? _finTr('financas.realizadoX', '{n}x realizado', { n: it.qtd }) : _finPl(it.qtd, 'financas.cota', 'financas.cotas', 'cota', 'cotas'))
      : motivoTrad;

    const tags = [];
    if (it.efeitoResumo) tags.push(`<span class="fin-tag fin-tag-ef">${esc(it.efeitoResumo)}</span>`);
    if (it.anual > 0) tags.push(`<span class="fin-tag fin-tag-custo">${_finTrHtml('financas.custoAno', 'Custo: {val}/ano', { val: _finDinHtml(it.anual) })}</span>`);
    if (it.retorno) {
      tags.push(`<span class="fin-tag fin-tag-renda">${esc(it.retorno.riscoTxt)}${it.possui ? ` · ${_finTrHtml('financas.estAno', 'Est. {val}/ano', { val: _finDinHtml(it.rendaEstimada) })}` : ''}</span>`);
    }
    if (it.vendavel) tags.push(`<span class="fin-tag">${_finTrHtml('financas.revenda', 'Revenda: {val} ({pct}%)', { val: _finDinHtml(it.valorVenda), pct: esc(String(Math.round(it.liquidez * 100))) })}</span>`);
    if (it.legadoPts) tags.push(`<span class="fin-tag fin-tag-ouro">${esc(_finTr('financas.legadoTag', '+{pts} Legado', { pts: it.legadoPts }))}</span>`);

    const usaMulti = !!(it.permiteMultiplo && podeComprar && it.maxCompravel > 0);
    const qtdSel = usaMulti ? _finQtdAtual(it) : 1;
    const presets = usaMulti ? _finPresets(it) : [];
    const maxAtivo = usaMulti && qtdSel === it.maxCompravel && !presets.includes(it.maxCompravel);
    const blocoMulti = usaMulti ? `<div class="fin-multi" data-fin-multi="${esc(it.id)}" data-custo="${it.custo}" data-max="${it.maxCompravel}" data-rest="${it.restante}">
        <div class="fin-stepper">
          <button type="button" class="fin-step-btn" data-a="finQtdStep" data-v="${esc(it.id)}:-1" data-step="-1" aria-label="${esc(_finTr('financas.diminuirQtd', 'Diminuir quantidade'))}" ${qtdSel <= 1 ? 'disabled' : ''}>−</button>
          <input type="number" class="fin-qtd-input" data-fin-qtd="${esc(it.id)}" min="1" max="${it.maxCompravel}" step="1" inputmode="numeric" value="${qtdSel}" aria-label="${esc(_finTr('financas.qtdAria', 'Quantidade para {nome}', { nome: it.nome }))}">
          <button type="button" class="fin-step-btn" data-a="finQtdStep" data-v="${esc(it.id)}:1" data-step="1" aria-label="${esc(_finTr('financas.aumentarQtd', 'Aumentar quantidade'))}" ${qtdSel >= it.maxCompravel ? 'disabled' : ''}>+</button>
        </div>
        <div class="fin-presets">
          ${presets.map(p => `<button type="button" class="fin-preset ${qtdSel === p ? 'on' : ''}" data-a="finQtd" data-v="${esc(it.id)}:${p}" data-preset="${p}" ${p > it.maxCompravel ? 'disabled' : ''}>${p}x</button>`).join('')}
          <button type="button" class="fin-preset fin-preset-max ${maxAtivo ? 'on' : ''}" data-a="finQtd" data-v="${esc(it.id)}:max" data-preset="max">${esc(_finTr('financas.btnMax', 'Máx'))} (${it.maxCompravel})</button>
        </div>
      </div>` : '';

    return `<article class="fin-item ${it.possui ? 'possuido' : ''}">
      <div class="fin-item-topo">
        <div class="fin-item-tit">
          <h3>${esc(it.nome)}${it.qtd > 1 ? ` <span class="fin-qtd">${it.qtd}x</span>` : ''}</h3>
          <span class="fin-status ${statusCls}">${esc(statusTxt)}</span>
        </div>
        <div class="fin-preco">
          <strong>${_finDinHtml(it.custo)}</strong>
          ${it.possui && it.valorPosicao > 0 ? `<small>${_finTrHtml('financas.posicao', 'Posição: {val}', { val: _finDinHtml(it.valorPosicao) })}</small>` : ''}
        </div>
      </div>
      <p class="fin-desc">${esc(it.desc)}</p>
      <div class="fin-tags">${tags.join('')}</div>
      ${blocoMulti}
      <div class="fin-acoes">
        <button class="btn-primario btn-sm fin-btn-comprar" data-a="comprar" data-v="${esc(it.id)}" ${podeComprar ? '' : 'disabled'}>${usaMulti ? `${esc(_finAcaoCompra(it))} <span class="fin-btn-qtd">${qtdSel}x</span> · <span class="fin-btn-total">${_finDinHtml(it.custo * qtdSel)}</span>` : esc(_finAcaoCompra(it))}</button>
        ${(it.possui && (it.vendavel || it.dispensavel)) ? `<button class="btn-sec btn-sm" data-a="vender" data-v="${esc(it.id)}" ${podeVender ? '' : 'disabled'}>${esc(_finAcaoVenda(it))}${it.vendavel ? ` (${_finDinHtml(it.valorVenda)})` : ''}</button>` : ''}
        ${usaMulti ? `<span class="fin-qtd-aviso" hidden></span>` : ''}
        ${!podeComprar && motivoTrad && !(it.possui && it.maxQtd === 1) && !it.feitoNoAno ? `<span class="fin-motivo">${esc(motivoTrad)}</span>` : ''}
      </div>
    </article>`;
  };

  return `<div class="fin-wrap">
    <section class="painel-jogo fin-resumo-painel">
      <div class="secao-topo">
        <div>
          <span class="sub-etiqueta">${esc(_finTr('financas.subGestao', 'Gestão Fora de Campo'))}</span>
          <h2>${esc(_finTr('financas.titulo', 'Finanças & Patrimônio'))}</h2>
        </div>
        <span class="badge-ouro">${esc(pat.pontosLegado ? _finTr('financas.ptsLegado', '+{pts} pts legado', { pts: _finNum(pat.pontosLegado) }) : _finTr('financas.contaPessoal', 'Conta pessoal'))}</span>
      </div>

      ${finMsg ? `<div class="fin-feedback ${finMsg.ok ? 'ok' : 'erro'}" role="status">${esc(finMsg.texto)}</div>` : carreiraEncerrada ? `<div class="fin-feedback erro" role="status">${esc(_finMotivoCarreiraEncerrada())}</div>` : ''}

      <div class="kpi-strip fin-kpis">
        <div class="kpi-box ${pat.caixa < 0 ? 'kpi-desce' : ''}"><strong>${_finDinHtml(pat.caixa)}</strong><span>${esc(_finTr('financas.caixaDisponivel', 'Caixa disponível'))}</span></div>
        <div class="kpi-box kpi-ouro"><strong>${_finDinHtml(pat.patrimonioTotal)}</strong><span>${esc(_finTr('financas.patrimonioTotal', 'Patrimônio total'))}</span></div>
        <div class="kpi-box"><strong>${_finDinHtml(pat.bens + pat.investimentos)}</strong><span>${esc(_finTr('financas.bensNegocios', 'Bens & negócios'))}</span></div>
        <div class="kpi-box ${pat.saldoAnualEstimado >= 0 ? 'kpi-sobe' : 'kpi-desce'}"><strong>${_finDinHtml(pat.saldoAnualEstimado, { sinal: true })}</strong><span>${esc(_finTr('financas.fluxoAnualEst', 'Fluxo anual est.'))}</span></div>
      </div>

      <dl class="fin-fluxo-linha">
        <div><dt>${esc(_finTr('financas.salarioAnual', 'Salário anual'))}</dt><dd>${_finDinHtml(pat.salarioAnual)}</dd></div>
        <div><dt>${esc(_finTr('financas.rendimentosEst', 'Rendimentos est.'))}</dt><dd class="sobe">${_finDinHtml(pat.rendaPassivaEstimada, { sinal: true })}</dd></div>
        <div><dt>${esc(_finTr('financas.staffManutencao', 'Staff + manutenção'))}</dt><dd class="${pat.custoAnualTotal ? 'desce' : ''}">${pat.custoAnualTotal ? _finDinHtml(-Math.abs(pat.custoAnualTotal)) : _finZeroHtml()}</dd></div>
      </dl>

      <div class="fin-bonus-bloco">
        <span class="sub-etiqueta">${esc(_finTr('financas.bonusAtivos', 'Bônus ativos na carreira'))}</span>
        ${bonusTags.length
          ? `<div class="fin-bonus-lista">${bonusTags.map(tag => `<span class="fin-bonus-tag">${esc(tag)}</span>`).join('')}</div>`
          : `<p class="dica" style="margin-top:.2rem">${esc(_finTr('financas.semBonusAtivos', 'Nenhum bônus ativo ainda. Contrate staff para evoluir melhor, evitar lesões e negociar contratos maiores.'))}</p>`}
      </div>
    </section>

    ${blocoDividaFinancas()}

    <section class="painel-jogo fin-catalogo-painel">
      <div class="fin-filtros" role="tablist" aria-label="${esc(_finTr('financas.catsAria', 'Categorias financeiras'))}">
        ${filtros.map(f => `<button type="button" class="fin-tab ${catFin === f.id ? 'on' : ''}" data-a="catfin" data-v="${f.id}" aria-pressed="${catFin === f.id}"><span>${esc(f.nome)}</span><i>${f.n}</i></button>`).join('')}
      </div>
      ${catObj ? `<p class="fin-cat-sub">${esc(catObj.sub)}</p>` : catFin === 'meus' ? `<p class="fin-cat-sub">${esc(_finTr('financas.subMeusBens', 'Itens ativos, bens adquiridos, investimentos em carteira e ações de legado.'))}</p>` : `<p class="fin-cat-sub">${esc(_finTr('financas.subTodos', 'Catálogo completo de staff, patrimônio, investimentos e legado.'))}</p>`}

      <div class="fin-lista">
        ${itens.length ? itens.map(cardItem).join('') : `<p class="lead-txt">${esc(_finTr('financas.semItens', 'Você ainda não possui nenhum item ou investimento nesta visão.'))}</p>`}
      </div>
    </section>

    ${perdas.length ? renderPerdasFinanceiras(perdas) : ''}

    <section class="painel-jogo fin-balanco-painel">
      <div class="secao-topo">
        <div>
          <span class="sub-etiqueta">${esc(_finTr('financas.balancoSub', 'Demonstrativo Contábil'))}</span>
          <h3>${esc(_finTr('financas.balancoTitulo', 'Balanço da Última Temporada'))}${bal ? ` · ${bal.ano}` : ''}</h3>
        </div>
        ${bal ? `<span class="selo ${bal.resultadoLiquido >= 0 ? 'pill-sobe' : 'pill-cai'}">${_finTrHtml('financas.liquido', 'Líquido {val}', { val: _finDinHtml(bal.resultadoLiquido, { sinal: true }) })}</span>` : ''}
      </div>
      ${bal ? renderBalancoDetalhado(bal) : `<p class="dica">${esc(_finTr('financas.primeiroBalancoDica', 'O primeiro balanço anual aparece assim que você simular a temporada atual.'))}</p>`}
    </section>
  </div>`;
}

function renderPerdasFinanceiras(perdas) {
  if (!Array.isArray(perdas) || !perdas.length) return '';
  const ordenadas = [...perdas].reverse();
  return `<section class="painel-jogo fin-perdas-painel">
    <div class="secao-topo">
      <div>
        <span class="sub-etiqueta">${esc(_finTr('imprevisto.ocorrencia', 'Ocorrência'))}</span>
        <h3>${esc(_finTr('financas.ocorrenciasPerdas', 'Ocorrências & Perdas Patrimoniais'))}</h3>
      </div>
      <span class="selo pill-cai">${_finNum(perdas.length)}</span>
    </div>
    <div class="imprevistos-lista">
      ${ordenadas.map(p => {
        const ehResgate = p.tipo === 'resgate', tipoCls = ehResgate ? 'sequestro' : 'assalto';
        const rotuloTipo = ehResgate ? _finTr('imprevisto.sequestroRotulo', 'Segurança · Sequestro') : _finTr('imprevisto.assaltoRotulo', 'Segurança · Assalto');
        const total = ehResgate ? (p.totalPago ?? p.alvo ?? 0) : (p.totalPerdido ?? ((p.caixaPerdido || 0) + (p.bensPerdidos || 0)));
        const caixaVal = ehResgate ? (p.caixaPago || 0) : (p.caixaPerdido || 0), bensVal = ehResgate ? (p.valorLiquidado || 0) : (p.bensPerdidos || 0);
        const tituloCard = p.nomeReal || p.motivo || rotuloTipo, cabItens = [];
        if (total > 0) cabItens.push(`<span><b>${esc(_finTr('imprevisto.impactoFinanceiro', 'Impacto financeiro'))}:</b> ${_finDinHtml(-Math.abs(total), { sinal: true })}</span>`);
        if (caixaVal > 0) cabItens.push(`<span><b>${esc(_finTr('hub.caixa', 'Caixa'))}:</b> ${_finDinHtml(-Math.abs(caixaVal), { sinal: true })}</span>`);
        if (bensVal > 0) cabItens.push(`<span><b>${esc(_finTr('financas.bensNegocios', 'Bens & negócios'))}:</b> ${_finDinHtml(-Math.abs(bensVal), { sinal: true })}</span>`);
        return `<article class="imprevisto-card imp-tipo-${tipoCls} imp-grav-alta">
          <div class="imprevisto-topo">
            <span class="imprevisto-badge">${esc(rotuloTipo)}</span>
            <div class="imprevisto-meta">
              ${p.ano ? `<span class="imprevisto-sem">${esc(String(p.ano))}</span>` : ''}
              <span class="imprevisto-grav">${esc(_finTr('imprevisto.gravAlta', 'Grave'))}</span>
            </div>
          </div>
          <h3>${esc(tituloCard)}</h3>
          ${cabItens.length ? `<div class="imprevisto-cabecalho-detalhe">${cabItens.join('')}</div>` : ''}
          ${p.nomeReal ? `<div class="imprevisto-diagnostico"><strong>${esc(_finTr('imprevisto.ocorrencia', 'Ocorrência'))}:</strong> ${esc(p.nomeReal)}${p.motivo && p.motivo !== p.nomeReal ? ` · ${esc(p.motivo)}` : ''}</div>` : ''}
          ${p.motivoDetalhado ? `<div class="imprevisto-motivo"><strong>${esc(_finTr('imprevisto.motivoContexto', 'Motivo / Contexto'))}:</strong> ${esc(p.motivoDetalhado)}</div>` : ''}
          ${p.itensLiquidados?.length ? `<p>${esc(p.itensLiquidados.join(' · '))}</p>` : ''}
          ${p.desfecho ? `<div class="imprevisto-desfecho"><strong>${esc(_finTr('imprevisto.desfecho', 'Desfecho'))}:</strong> ${esc(p.desfecho)}</div>` : ''}
        </article>`;
      }).join('')}
    </div>
  </section>`;
}

function renderBalancoDetalhado(b) {
  const txtReceita = esc(_finTr('financas.receita', 'Receita'));
  const txtDespesa = esc(_finTr('financas.despesa', 'Despesa'));
  const txtLiquidez = esc(_finTr('financas.liquidez', 'Liquidez'));
  return `
  <div class="tabela-wrap">
    <table class="tabela-balanco">
      <thead><tr><th>${esc(_finTr('financas.rubrica', 'Rubrica'))}</th><th>${esc(_finTr('financas.tipo', 'Tipo'))}</th><th>${esc(_finTr('financas.valor', 'Valor'))}</th></tr></thead>
      <tbody>
        <tr><td>${esc(_finTr('financas.salarioAnual', 'Salário anual'))}</td><td>${txtReceita}</td><td class="sobe">${_finDinHtml(b.salario, { sinal: true })}</td></tr>
        <tr><td>${esc(_finTr('financas.publicidadeImagem', 'Publicidade & imagem'))}</td><td>${txtReceita}</td><td class="sobe">${_finDinHtml(b.publicidade, { sinal: true })}</td></tr>
        ${b.premios ? `<tr><td>${esc(_finTr('financas.premiacoesTitulos', 'Premiações por títulos'))}</td><td>${txtReceita}</td><td class="sobe">${_finDinHtml(b.premios, { sinal: true })}</td></tr>` : ''}
        ${b.rendimentos ? `<tr><td>${esc(_finTr('financas.rendimentosNegocios', 'Rendimentos de negócios'))}</td><td>${txtReceita}</td><td class="sobe">${_finDinHtml(b.rendimentos, { sinal: true })}</td></tr>` : ''}
        ${b.custoStaff ? `<tr><td>${esc(_finTr('financas.equipeStaff', 'Equipe de staff'))}</td><td>${txtDespesa}</td><td class="desce">${_finDinHtml(-Math.abs(b.custoStaff))}</td></tr>` : ''}
        ${b.manutencao ? `<tr><td>${esc(_finTr('financas.manutencaoBens', 'Manutenção de bens'))}</td><td>${txtDespesa}</td><td class="desce">${_finDinHtml(-Math.abs(b.manutencao))}</td></tr>` : ''}
        ${b.prejuizos ? `<tr><td>${esc(_finTr('financas.prejuizoNegocios', 'Prejuízo em negócios'))}</td><td>${txtDespesa}</td><td class="desce">${_finDinHtml(-Math.abs(b.prejuizos))}</td></tr>` : ''}
        ${b.impostos ? `<tr><td>${esc(_finTr('financas.impostos', 'Impostos'))}</td><td>${txtDespesa}</td><td class="desce">${_finDinHtml(-Math.abs(b.impostos))}</td></tr>` : ''}
        ${b.dividas ? `<tr><td>${esc(_finTr('financas.dividas', 'Dívidas'))}</td><td>${txtDespesa}</td><td class="desce">${_finDinHtml(-Math.abs(b.dividas))}</td></tr>` : ''}
        ${b.multas ? `<tr><td>${esc(_finTr('financas.multas', 'Multas'))}</td><td>${txtDespesa}</td><td class="desce">${_finDinHtml(-Math.abs(b.multas))}</td></tr>` : ''}
        ${b.resgates ? `<tr><td>${esc(_finTr('financas.resgates', 'Resgates & perdas'))}</td><td>${txtDespesa}</td><td class="desce">${_finDinHtml(-Math.abs(b.resgates))}</td></tr>` : ''}
        ${b.vendasForcadas ? `<tr><td>${esc(_finTr('financas.vendaForcada', 'Venda forçada p/ cobrir custos'))}</td><td>${txtLiquidez}</td><td>${_finDinHtml(b.vendasForcadas)}</td></tr>` : ''}
      </tbody>
      <tfoot>
        <tr><td colspan="2">${esc(_finTr('financas.resultadoLiquido', 'Resultado líquido da temporada'))}</td><td class="${b.resultadoLiquido >= 0 ? 'sobe' : 'desce'}">${_finDinHtml(b.resultadoLiquido, { sinal: true })}</td></tr>
      </tfoot>
    </table>
  </div>
  ${b.detalhesNegocios?.length ? `<div class="fin-negocios-res">
    <span class="sub-etiqueta">${esc(_finTr('financas.desempenhoNegocios', 'Desempenho dos negócios'))}</span>
    <ul class="fin-neg-lista">${b.detalhesNegocios.map(d => `<li><span><b>${esc(_finNomeNegocio(d))}</b>${d.qtd > 1 ? ` (${d.qtd}x)` : ''} · <small>${esc(d.nota)}</small></span><b class="${d.valor >= 0 ? 'sobe' : 'desce'}">${_finDinHtml(d.valor, { sinal: true })} <small>(${esc(_finTaxaPct(d.taxa))})</small></b></li>`).join('')}</ul>
  </div>` : ''}
  ${b.alertas?.length ? `<ul class="notas-cards">${b.alertas.map(a => `<li class="nota-item nota-alerta">${esc(a)}</li>`).join('')}</ul>` : ''}`;
}

ACOES.catfin = v => { catFin = v; desenhar(false); };
ACOES.finQtd = (v, el) => {
  const [id, q] = String(v || '').split(':'), card = el?.closest('.fin-item');
  const box = card?.querySelector(`.fin-multi[data-fin-multi="${id}"]`);
  if (!box) return;
  const max = Number(box.dataset.max) || 1;
  _finSyncMulti(card, id, q === 'max' ? max : Number(q), true);
};
ACOES.finQtdStep = (v, el) => {
  const [id, d] = String(v || '').split(':'), card = el?.closest('.fin-item');
  const box = card?.querySelector(`.fin-multi[data-fin-multi="${id}"]`);
  if (!box) return;
  const max = Number(box.dataset.max) || 1, cur = Number(box.querySelector('.fin-qtd-input')?.value) || 1;
  _finSyncMulti(card, id, Math.max(1, Math.min(max, cur + (Number(d) || 0))), true);
};
if (typeof app !== 'undefined' && app?.addEventListener) {
  app.addEventListener('input', ev => {
    const inp = ev.target?.closest?.('.fin-qtd-input');
    if (inp) _finSyncMulti(inp.closest('.fin-item'), inp.dataset.finQtd, inp.value, false);
  });
  app.addEventListener('keydown', ev => {
    const inp = ev.key === 'Enter' ? ev.target?.closest?.('.fin-qtd-input') : null;
    const btn = inp?.closest('.fin-item')?.querySelector('.fin-btn-comprar');
    if (btn && !btn.disabled) { ev.preventDefault(); ACOES.comprar(inp.dataset.finQtd, btn); }
  });
}
ACOES.comprar = (id, el) => {
  if (_finCarreiraEncerrada()) {
    finMsg = { ok: false, texto: _finMotivoCarreiraEncerrada() };
    desenhar(false);
    return;
  }
  const inp = el?.closest?.('.fin-item')?.querySelector(`.fin-qtd-input[data-fin-qtd="${id}"]`);
  const qtd = inp ? inp.value : 1;
  const r = comprarItem(id, qtd);
  if (r.ok) {
    const itemTr = _finTradObj(r.item), extras = [];
    if (r.efeitos.vest) extras.push(`${r.efeitos.vest > 0 ? '+' : ''}${r.efeitos.vest} ${_finRep('vest')}`);
    if (r.efeitos.tec) extras.push(`${r.efeitos.tec > 0 ? '+' : ''}${r.efeitos.tec} ${_finRep('tec')}`);
    if (r.efeitos.mid) extras.push(`${r.efeitos.mid > 0 ? '+' : ''}${r.efeitos.mid} ${_finRep('mid')}`);
    if (r.efeitos.legado) extras.push(_finTr('financas.legadoTag', '+{pts} Legado', { pts: r.efeitos.legado }));
    const msgBase = r.qtdComprada > 1
      ? _finTr('financas.msgCompradoMulti', '{qtd}x {nome} concluído por {val}.', { qtd: r.qtdComprada, nome: itemTr.nome, val: _finDin(r.gasto) })
      : _finTr('financas.msgComprado', '{nome} concluído por {val}.', { nome: itemTr.nome, val: _finDin(r.gasto) });
    const msgExtras = extras.length ? ' ' + _finTr('financas.efeitosImediatos', 'Efeitos imediatos: {lista}.', { lista: extras.join(', ') }) : '';
    finMsg = { ok: true, texto: msgBase + msgExtras };
    if (typeof limitesCompraItem === 'function') finQtdSel[id] = Math.min(finQtdSel[id] || 1, Math.max(1, limitesCompraItem(id).maxCompravel));
  } else {
    finMsg = { ok: false, texto: _finMotivo(r.erro, _finTr('financas.operacaoErro', 'Não foi possível concluir a operação.')) };
  }
  salvar();
  desenhar(false);
};
ACOES.vender = id => {
  if (_finCarreiraEncerrada()) {
    finMsg = { ok: false, texto: _finMotivoCarreiraEncerrada() };
    desenhar(false);
    return;
  }
  const r = venderItem(id);
  if (r.ok) {
    const itemTr = _finTradObj(r.item);
    finMsg = { ok: true, texto: r.dispensado
      ? _finTr('financas.msgDispensado', '{nome} dispensado da sua equipe.', { nome: itemTr.nome })
      : _finTr('financas.msgVendido', '{nome} vendido por {val}. Caixa atualizado: {saldo}.', { nome: itemTr.nome, val: _finDin(r.recebido), saldo: _finDin(r.saldo) }) };
  } else {
    finMsg = { ok: false, texto: _finMotivo(r.erro, _finTr('financas.vendaErro', 'Não foi possível concluir a venda.')) };
  }
  salvar();
  desenhar(false);
};

function blocoDividaFinancas() {
  if (typeof dividaBanco !== 'function' || typeof agiotaAtivo !== 'function') return '';
  const deve = dividaBanco(), ag = agiotaAtivo(), luto = E?.fin?.luto || [];
  if (!deve && !ag && !luto.length) return '';
  const trDiv = (ch, fb, vars) => _finTr('divida.' + ch, fb, vars);
  const parado = _finCarreiraEncerrada() || !!E.agenda?.aoVivo;
  const botao = (a, v, txt, pode, cls = 'btn-primario btn-sm') => `<button class="${cls}" data-a="${a}" data-v="${v}" ${pode && !parado ? '' : 'disabled'}>${esc(txt)}</button>`;
  const banco = deve ? `<article class="divida-card">
      <h4>${esc(trDiv('banco', 'Dívida com o banco'))}</h4><strong>${_finDinHtml(-deve)}</strong>
      <p>${esc(trDiv('bancoDica', 'Juros de {pct}% ao ano. No fim da temporada o salário abate a dívida e o banco penhora o que você tiver.', { pct: Math.round(JUROS_BANCO_ANO * 100) }))}</p>
      ${ag ? '' : botao('divida', 'pegar', trDiv('btnPegar', 'Pegar {val} com um agiota', { val: _finDin(valorEmprestimo()) }), true)}
    </article>` : '';
  const caixaDisp = Math.max(0, Math.floor(E?.j?.fortuna || 0));
  const podeAbater = !!(ag && caixaDisp > 0 && caixaDisp < ag.deve);
  const agiota = ag ? `<article class="divida-card divida-agiota fase-${ag.fase}">
      <h4>${esc(trDiv('agiota', 'Agiota: {nome}', { nome: ag.nome }))}</h4><strong>${_finDinHtml(-ag.deve)}</strong>
      <p>${esc(trDiv('agiotaDica', 'Juros de {pct}% por semestre. Ele cobra pessoalmente.', { pct: Math.round(JUROS_AGIOTA_SEMESTRE * 100) }))}</p>
      <p class="divida-fase">${esc(trDiv('fase' + ag.fase, ''))}${ag.pago > 0 ? ` · ${esc(_finTr('divida.jaPago', 'Já pago: {val}', { val: _finDin(ag.pago) }))}` : ''}</p>
      <div class="fin-acoes">
        ${botao('divida', 'quitar', trDiv('btnQuitar', 'Quitar {val}', { val: _finDin(ag.deve) }), caixaDisp >= ag.deve)}
        ${podeAbater ? botao('dividaParcial', String(caixaDisp), trDiv('btnAbater', 'Abater {val}', { val: _finDin(caixaDisp) }), true, 'btn-sec btn-sm') : ''}
      </div>
    </article>` : '';
  const memoria = luto.length ? `<p class="divida-luto">${esc(trDiv('luto', 'Mortos por causa da dívida'))}: ${luto.map(l => `<b>${esc(l.nome)}</b> (${l.ano})`).join(' · ')}</p>` : '';
  return `<section class="painel-jogo divida-painel"><h3>${esc(trDiv('titulo', 'Dívidas'))}</h3>
    ${banco || agiota ? `<div class="divida-lista">${banco}${agiota}</div>` : ''}${memoria}</section>`;
}

ACOES.dividaParcial = () => {
  if (_finCarreiraEncerrada() || !!E.agenda?.aoVivo) return;
  const pago = pagarAgiota(Math.max(0, Math.floor(E?.j?.fortuna || 0)));
  if (pago > 0) {
    const rest = agiotaAtivo()?.deve || 0;
    finMsg = { ok: true, texto: rest > 0 ? _finTr('divida.msgAbateu', 'Você abateu {val} da dívida com o agiota. Restam {rest}.', { val: _finDin(pago), rest: _finDin(rest) }) : _finTr('divida.msgQuitou', 'Dívida com o agiota quitada.') };
  } else finMsg = { ok: false, texto: _finMotivo('Saldo insuficiente') };
  salvar();
  desenhar(false);
};

function blocoFinancasTemporada(f) {
  if (!f) return '';
  const carreiraEncerrada = _finCarreiraEncerrada();
  return `<div class="bloco-fin-resumo">
    <div class="bloco-fin-cab">
      <div><span class="sub-etiqueta">${esc(_finTr('financas.resumoCabSub', 'Balanço Financeiro da Temporada'))}</span><h3>${_finTrHtml('financas.resumoResultado', 'Resultado {val}', { val: _finDinHtml(f.resultadoLiquido, { sinal: true }) })}</h3></div>
      <button type="button" class="btn-sec btn-sm" data-a="aba" data-v="financas" ${carreiraEncerrada ? 'disabled' : ''}>${esc(_finTr('financas.btnGerenciar', 'Gerenciar finanças'))}</button>
    </div>
    <dl class="fin-res-grid">
      <div><dt>${esc(_finTr('financas.receitas', 'Receitas'))}</dt><dd class="sobe">${_finDinHtml(f.totalReceitas)}</dd><small>${esc(_finTr('hub.salario', 'Salário'))} ${_finDinHtml(f.salario)}${f.publicidade ? ` · ${esc(_finTr('financas.publicidadeImagem', 'Publicidade & imagem'))} ${_finDinHtml(f.publicidade)}` : ''}${f.premios ? ` · ${esc(_finTr('financas.premiacoesTitulos', 'Premiações por títulos'))} ${_finDinHtml(f.premios)}` : ''}${f.rendimentos ? ` · ${esc(_finTr('financas.rendimentosNegocios', 'Rendimentos de negócios'))} ${_finDinHtml(f.rendimentos)}` : ''}</small></div>
      <div><dt>${esc(_finTr('financas.despesas', 'Despesas'))}</dt><dd class="${f.totalDespesas ? 'desce' : ''}">${f.totalDespesas ? _finDinHtml(-Math.abs(f.totalDespesas)) : _finZeroHtml()}</dd><small>${f.custoStaff ? `${esc(_finTr('financas.equipeStaff', 'Equipe de staff'))} ${_finDinHtml(f.custoStaff)}` : esc(_finTr('financas.semStaff', 'Sem staff'))}${f.manutencao ? ` · ${esc(_finTr('financas.manutencaoBens', 'Manutenção de bens'))} ${_finDinHtml(f.manutencao)}` : ''}${f.prejuizos ? ` · ${esc(_finTr('financas.prejuizoNegocios', 'Prejuízo em negócios'))} ${_finDinHtml(f.prejuizos)}` : ''}${f.impostos ? ` · ${esc(_finTr('financas.impostos', 'Impostos'))} ${_finDinHtml(f.impostos)}` : ''}${f.dividas ? ` · ${esc(_finTr('financas.dividas', 'Dívidas'))} ${_finDinHtml(f.dividas)}` : ''}${f.multas ? ` · ${esc(_finTr('financas.multas', 'Multas'))} ${_finDinHtml(f.multas)}` : ''}${f.resgates ? ` · ${esc(_finTr('financas.resgates', 'Resgates & perdas'))} ${_finDinHtml(f.resgates)}` : ''}</small></div>
      <div><dt>${esc(_finTr('financas.caixaFinal', 'Caixa final'))}</dt><dd>${_finDinHtml(f.caixaFinal)}</dd><small>${esc(_finTr('hub.patrimonio', 'Patrimônio'))} ${_finDinHtml(f.patrimonioTotal)}</small></div>
    </dl>
    ${f.detalhesNegocios?.length ? `<ul class="fin-res-ocorrencias">${f.detalhesNegocios.map(d => `<li><b>${esc(_finNomeNegocio(d))}:</b> <span class="${d.valor >= 0 ? 'sobe' : 'desce'}">${_finDinHtml(d.valor, { sinal: true })}</span> (${esc(d.nota)})</li>`).join('')}</ul>` : ''}
    ${f.alertas?.length ? `<ul class="notas-cards">${f.alertas.map(a => `<li class="nota-item nota-alerta">${esc(a)}</li>`).join('')}</ul>` : ''}
  </div>`;
}
