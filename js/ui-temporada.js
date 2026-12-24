// ===== TELAS: HUB DA CARREIRA, PRÉ-TEMPORADA, DECISÕES & MERCADO =====
// ---------- ajudantes locais de i18n e formatação ----------
function _tempInterp(texto, vars) {
  if (!vars || typeof texto !== 'string') return texto;
  return texto.replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`));
}
function _tempTr(chave, fallback, vars) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  return _tempInterp(fallback || chave, vars);
}
function _tempPl(n, chSing, chPlur, fbSing, fbPlur) {
  const v = Number(n) || 0;
  if (typeof tPlural === 'function' && typeof t === 'function') {
    const ch = Math.abs(v) === 1 ? chSing : chPlur;
    if (t(ch) !== ch) return tPlural(v, chSing, chPlur);
  }
  return plural(v, fbSing, fbPlur);
}
function _tempDin(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorComEstimativa === 'function') {
    return formatarValorComEstimativa(v, paisOuEstado, opcoes).texto;
  }
  if (typeof formatarMoeda === 'function') return formatarMoeda(v, paisOuEstado, opcoes);
  return opcoes?.sinal ? reaisSinal(v) : reais(v);
}
function _tempDinHtml(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorComEstimativaHtml === 'function') {
    return formatarValorComEstimativaHtml(v, paisOuEstado, opcoes);
  }
  return esc(_tempDin(v, paisOuEstado, opcoes));
}
function _tempDinStripHtml(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorComEstimativa === 'function') {
    const f = formatarValorComEstimativa(v, paisOuEstado, opcoes);
    return `<b>${esc(f.principal)}</b>${f.estimativa ? `<span class="valor-estimativa">${esc(f.estimativa)}</span>` : ''}`;
  }
  return `<b>${_tempDinHtml(v, paisOuEstado, opcoes)}</b>`;
}
function _tempSalarioHtml(v, paisOuEstado = E, opcoes) {
  const suf = `<small>${esc(_tempTr('comum.porMes', '/mês'))}</small>`;
  const html = _tempDinHtml(v, paisOuEstado, opcoes);
  return html.includes('</span>') ? html.replace('</span>', `${suf}</span>`) : `${html}${suf}`;
}
function _tempValMercHtml(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorMercadoHtml === 'function') return formatarValorMercadoHtml(v, paisOuEstado, opcoes);
  if (typeof formatarValorComEstimativaHtml === 'function') {
    return formatarValorComEstimativaHtml(v, paisOuEstado, { ...opcoes, unidadeBase: 'EUR' });
  }
  return esc(euros(v));
}
function _tempOvrFaixa(o) {
  if (typeof ovrFaixaPes === 'function') return ovrFaixaPes(o);
  const v = Number(o) || 0;
  return v >= 95 ? 'vermelho' : v >= 90 ? 'laranja' : v >= 80 ? 'amarelo' : v >= 75 ? 'verde' : 'base';
}
function _tempOvrCls(o) {
  return typeof ovrClassePes === 'function' ? ovrClassePes(o) : `ovr-pes-${_tempOvrFaixa(o)}`;
}
function _tempOvrBadge(o, prefixo = '') {
  const val = Math.round(Number(o) || 0);
  const faixa = _tempOvrFaixa(val);
  const cls = _tempOvrCls(val);
  return `<span class="ovr-mini ${cls}" data-ovr-faixa="${faixa}">${prefixo ? `${esc(prefixo)} ` : ''}${val}</span>`;
}
function _tempNacionalidadeAtual() {
  const cod = typeof nacionalidadeJogador === 'function'
    ? nacionalidadeJogador(E)
    : (E?.nacionalidade || E?.j?.nac || E?.paisInicial || 'BRA');
  const sel = typeof selecaoJogador === 'function'
    ? selecaoJogador(E)
    : (typeof lerSelecao === 'function' ? lerSelecao(cod) : { id: cod, nome: cod, bandeira: '' });
  const id = sel?.id || cod;
  const nomeTrad = _tempPais(id, sel?.nome || id);
  return { ...sel, id, nomeTrad };
}
function _tempNum(n) {
  return typeof formatarNumero === 'function' ? formatarNumero(n) : num(n);
}
function _tempNota(n) {
  if (!n) return '-';
  if (typeof obterInfoIdioma === 'function') {
    try {
      const info = obterInfoIdioma();
      return Number(n).toLocaleString(info.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    } catch { /* fallback abaixo */ }
  }
  return nota1(n);
}
function _tempComp(nome) {
  if (!nome) return '';
  return typeof tCompeticao === 'function' ? tCompeticao(nome) : nome;
}
function _tempFase(fase) {
  if (!fase) return '';
  return typeof tFase === 'function' ? tFase(fase) : fase;
}
function _tempPapel(papel) {
  return typeof tPapel === 'function' ? tPapel(papel) : papel;
}
function _tempPais(cod, nomeFallback) {
  if (typeof tPais === 'function') {
    const tr = tPais(cod);
    if (tr && tr !== cod) return tr;
    if (nomeFallback) {
      const trNome = tPais(nomeFallback);
      if (trNome && trNome !== nomeFallback) return trNome;
    }
  }
  return nomeFallback || PAISES[cod]?.nome || (typeof lerSelecao === 'function' && typeof SELECOES !== 'undefined' && SELECOES[cod] ? lerSelecao(cod).nome : cod);
}
function _tempRep(k) {
  return typeof tRep === 'function' ? tRep(k) : (NOMES_REP[k] || k);
}
function _tempNivel(k, val) {
  return typeof tNivel === 'function' ? tNivel(k, val) : NIVEIS[k][Math.min(4, Math.floor(val / 20))];
}
function _tempGrau(g) {
  if (!g) return '';
  return typeof tGrauClube === 'function' ? tGrauClube(g) : (g.rotulo || String(g));
}
function _tempSem(metade) {
  if (metade === 1) return _tempTr('comum.semestre1', '1º Semestre');
  if (metade === 2) return _tempTr('comum.semestre2', '2º Semestre');
  return _tempTr('comum.semestreN', '{n}º Semestre', { n: metade });
}

function _tempRelatoImprevisto(im) {
  if (!im) return '';
  let relato = String(im.descricao || im.texto || '').trim();
  if (!relato) return '';
  if (im.desfecho) {
    const df = String(im.desfecho).trim();
    if (df && relato.endsWith(df)) relato = relato.slice(0, relato.length - df.length).trim();
  }
  if (im.motivo) {
    const mt = String(im.motivo).trim();
    if (mt) {
      const pref = `Motivo apurado: ${mt}`;
      if (relato.includes(pref)) relato = relato.replace(pref, '').replace(/\s{2,}/g, ' ').trim();
      else if (relato === mt) relato = '';
    }
  }
  return relato;
}

function _tempImprevistos(lista, paisRef = E) {
  if (!lista || !lista.length) return '';
  const meta = {
    doenca: _tempTr('imprevisto.doencaRotulo', 'Saúde · Doença rara'),
    infarto: _tempTr('imprevisto.infartoRotulo', 'Emergência em campo'),
    assalto: _tempTr('imprevisto.assaltoRotulo', 'Segurança · Assalto'),
    sequestro: _tempTr('imprevisto.sequestroRotulo', 'Segurança · Sequestro'),
    banido: _tempTr('fim.banidoTitulo', 'Banido do futebol')
  };
  const gravTxt = {
    fatal: _tempTr('imprevisto.gravFatal', 'Fatal'),
    alta: _tempTr('imprevisto.gravAlta', 'Grave'),
    media: _tempTr('imprevisto.gravMedia', 'Alerta')
  };
  return `<div class="imprevistos-lista" role="region" aria-label="${esc(_tempTr('imprevisto.ariaLista', 'Imprevistos dramáticos'))}">${lista.map(im => {
    const tipo = meta[im.tipo] ? im.tipo : 'doenca';
    const tipoCls = tipo === 'banido' ? 'infarto' : tipo;
    const grav = (im.fatal || im.falecido) ? 'fatal' : (['fatal', 'alta', 'media'].includes(im.gravidade) ? im.gravidade : 'alta');
    const ehMedico = tipo === 'doenca' || tipo === 'infarto';
    const rotuloDiag = ehMedico
      ? _tempTr('imprevisto.diagnostico', 'Diagnóstico')
      : _tempTr('imprevisto.ocorrencia', 'Ocorrência');
    const cabItens = [];
    if (im.afastamento) {
      cabItens.push(`<span><b>${esc(_tempTr('imprevisto.afastamento', 'Afastamento'))}:</b> ${esc(im.afastamento)}</span>`);
    }
    if (im.impactoFinanceiro != null && Number(im.impactoFinanceiro) > 0) {
      cabItens.push(`<span><b>${esc(_tempTr('imprevisto.impactoFinanceiro', 'Impacto financeiro'))}:</b> ${_tempDinHtml(-Math.abs(im.impactoFinanceiro), paisRef, { sinal: true })}</span>`);
    }
    const relato = _tempRelatoImprevisto(im);
    return `<article class="imprevisto-card imp-tipo-${tipoCls} imp-grav-${grav}">
      <div class="imprevisto-topo">
        <span class="imprevisto-badge">${esc(meta[tipo])}</span>
        <div class="imprevisto-meta">
          ${im.semestre ? `<span class="imprevisto-sem">${esc(_tempSem(im.semestre))}</span>` : ''}
          <span class="imprevisto-grav">${esc(gravTxt[grav])}</span>
        </div>
      </div>
      <h3>${esc(im.titulo || im.nomeReal || meta[tipo])}</h3>
      ${cabItens.length ? `<div class="imprevisto-cabecalho-detalhe">${cabItens.join('')}</div>` : ''}
      ${im.nomeReal ? `<div class="imprevisto-diagnostico"><strong>${esc(rotuloDiag)}:</strong> ${esc(im.nomeReal)}</div>` : ''}
      ${im.motivo ? `<div class="imprevisto-motivo"><strong>${esc(_tempTr('imprevisto.motivoContexto', 'Motivo / Contexto'))}:</strong> ${esc(im.motivo)}</div>` : ''}
      ${relato ? `<p>${esc(relato)}</p>` : ''}
      ${im.desfecho ? `<div class="imprevisto-desfecho"><strong>${esc(_tempTr('imprevisto.desfecho', 'Desfecho'))}:</strong> ${esc(im.desfecho)}</div>` : ''}
    </article>`;
  }).join('')}</div>`;
}

function _tempTitulos3Html(lista) {
  const rotulo = esc(_tempTr('oferta.titulos3Anos', 'Últimos 3 anos'));
  if (!lista || !lista.length) {
    return `<div class="oferta-titulos3"><small>${rotulo}: ${esc(_tempTr('oferta.semTitulosRecentes', 'Sem títulos recentes'))}</small></div>`;
  }
  const agrupados = new Map();
  for (const it of lista) {
    if (!it || !it.nome) continue;
    let entry = agrupados.get(it.nome);
    if (!entry) {
      entry = { nome: it.nome, anos: [] };
      agrupados.set(it.nome, entry);
    }
    if (it.ano != null && !entry.anos.includes(it.ano)) entry.anos.push(it.ano);
  }
  const chips = [...agrupados.values()].slice(0, 4).map(x => {
    const anosOrd = [...x.anos].sort((a, b) => b - a);
    const suf = anosOrd.length > 1 ? ` (${anosOrd.length}x)` : anosOrd.length === 1 ? ` ${anosOrd[0]}` : '';
    return `<span class="oferta-titulo-chip">${trofeuInline(x.nome)}<span>${esc(_tempComp(x.nome))}${esc(suf)}</span></span>`;
  });
  const extras = agrupados.size > 4 ? `<span class="oferta-titulo-chip">+${agrupados.size - 4}</span>` : '';
  return `<div class="oferta-titulos3"><small>${rotulo}:</small>${chips.join('')}${extras}</div>`;
}

function cardOfertaMercado(o, i, lista = 'propostas') {
  const c = clube(o.clube), p = o.p ?? chanceDeJogar(c), papelRaw = situacaoNoElenco(p, E.j.ovr - c.f);
  const papelTxt = _tempPapel(papelRaw);
  const texto = {
    inicio: _tempTr('oferta.assinarContrato', 'Assinar contrato'),
    transferencia: _tempTr('oferta.assinar', 'Assinar'),
    emprestimo: _tempTr('oferta.irEmprestado', 'Ir emprestado'),
    renovacao: _tempTr('oferta.renovarContrato', 'Renovar contrato')
  }[o.tipo] || _tempTr('oferta.assinar', 'Assinar');
  const conti = E.conti[c.id], nomeConti = conti ? CONTINENTAIS[PAISES[c.pais].conf][conti] : '';
  const dif = Math.round(E.j.ovr - c.f);
  const compTxt = dif >= 3
    ? _tempTr('oferta.voceSobra', 'Você sobra')
    : dif >= -2
      ? _tempTr('oferta.nivelParelho', 'Nível parelho')
      : _tempTr('oferta.desafioAlto', 'Desafio alto');

  const repVal = Math.round(o.clubeRep ?? c.rep ?? (typeof repBaseClube === 'function' ? repBaseClube(c) : c.f));
  const grauObj = o.grau || (typeof grauClube === 'function' ? grauClube(c) : null);
  const estrelas = Math.max(1, Math.min(5, grauObj?.estrelas || Math.ceil(repVal / 20)));
  const grauTxt = _tempGrau(grauObj);
  const titulos3 = Array.isArray(o.titulos3Anos)
    ? o.titulos3Anos
    : (typeof titulosUltimos3Anos === 'function' ? titulosUltimos3Anos(c, E.ano) : []);
  const ehArabe = !!o.arabeMilionaria;

  return `<li class="oferta-card${ehArabe ? ' oferta-arabe' : ''}" data-clube="${esc(c.id)}" style="${corDoClube(c)}">
    ${ehArabe ? `<span class="badge-arabe" style="align-self:flex-start">★ ${esc(_tempTr('oferta.arabeMilionaria', 'Proposta Árabe Milionária'))}</span>` : ''}
    <div class="oferta-topo">
      <div class="oferta-escudo">${distintivo(c)}</div>
      <div class="oferta-clube">
        <h3>${esc(c.nome)}</h3>
        <p class="oferta-liga">${bandeira(c.pais)} <span>${esc(_tempComp(ligaDe(c).nome))}</span></p>
        ${nomeConti ? `<span class="tag-conti">${trofeuInline(nomeConti)} ${esc(_tempComp(nomeConti))}</span>` : ''}
      </div>
    </div>
    <div class="oferta-rep">
      <span>${esc(_tempTr('oferta.reputacaoClube', 'Reputação'))}: <strong>${esc(grauTxt)}</strong> (${repVal})</span>
      <span class="estrelas" aria-label="${estrelas}/5">${'★'.repeat(estrelas)}${'☆'.repeat(5 - estrelas)}</span>
    </div>
    ${_tempTitulos3Html(titulos3)}
    <div class="oferta-papel">
      <span class="selo ${papelClasse(papelRaw)}">${esc(papelTxt)}</span>
      <span class="oferta-comp">${esc(compTxt)}</span>
    </div>
    <dl class="oferta-grid">
      <div><dt>${esc(_tempTr('oferta.forcaTime', 'Força do time'))}</dt><dd>${_tempOvrBadge(c.f)}</dd></div>
      <div><dt>${esc(_tempTr('oferta.salario', 'Salário'))}</dt><dd>${_tempSalarioHtml(o.sal, c.pais)}</dd></div>
      <div><dt>${esc(o.tipo === 'emprestimo' ? _tempTr('oferta.duracao', 'Duração') : _tempTr('oferta.contrato', 'Contrato'))}</dt><dd>${esc(_tempPl(o.anos, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</dd></div>
      ${o.tipo === 'transferencia'
        ? `<div><dt>${esc(_tempTr('oferta.passe', 'Passe'))}</dt><dd>${o.taxa ? _tempValMercHtml(o.taxa, c.pais) : esc(_tempTr('comum.livre', 'Livre'))}</dd></div>`
        : `<div><dt>${esc(_tempTr('oferta.pais', 'País'))}</dt><dd>${esc(_tempPais(c.pais, PAISES[c.pais]?.nome))}</dd></div>`}
    </dl>
    <div class="oferta-acoes">
      <button class="btn-clube" data-a="aceitar" data-v="${lista}:${i}">${esc(texto)}</button>
      ${o.tipo === 'transferencia' ? `<button class="btn-sec" data-a="negociar" data-v="${i}" ${o.negociou ? 'disabled' : ''}>${esc(o.negociou ? _tempTr('oferta.jaNegociado', 'Já negociado') : _tempTr('oferta.pedirMais', 'Pedir mais'))}</button>` : ''}
    </div>
  </li>`;
}

// ---------- tela principal ----------
function telaCarreira() {
  garantirFinancas();
  const j = E.j, c = meuClube(), papelRaw = situacaoNoElenco(chanceDeJogar(), j.ovr - c.f);
  const papelTxt = _tempPapel(papelRaw);
  const conti = E.conti[c.id] ? CONTINENTAIS[PAISES[c.pais].conf][E.conti[c.id]] : '';
  const metade = E.metade || 1, semLabel = _tempSem(metade);
  const faseLabel = {
    temporada: semLabel,
    decisao: _tempTr('fase.emCampo', 'Em campo · {sem}', { sem: semLabel }),
    meio: _tempTr('fase.meioTemporada', 'Meio de temporada'),
    resultado: _tempTr('fase.fimTemporada', 'Fim de temporada'),
    mercado: _tempTr('fase.janela', 'Janela')
  }[E.fase] || '';
  const ultimo = E.hist[E.hist.length - 1], deltaOvr = ultimo ? ultimo.ovr - ultimo.ovrAntes : 0;
  const pat = resumoPatrimonial();
  const ovrVal = ovr();
  const nacAtual = _tempNacionalidadeAtual();
  const paisClubeNome = _tempPais(c.pais, PAISES[c.pais]?.nome);

  app.innerHTML = `
  <header class="heroi">
    <div class="heroi-inner">
      <div class="ovr-escudo grande ${ovrTier(ovrVal)} ${_tempOvrCls(ovrVal)}" data-ovr-faixa="${_tempOvrFaixa(ovrVal)}">
        <strong>${ovrVal}</strong>
        <span>${j.pos}</span>
        ${deltaOvr ? `<em class="ovr-delta ${deltaOvr > 0 ? 'sobe' : 'desce'}">${deltaOvr > 0 ? '+' : ''}${deltaOvr}</em>` : ''}
      </div>
      <div class="heroi-info">
        <div class="heroi-tags">
          <span class="tag-temporada">${temporada(E.ano, c.pais)} · ${esc(faseLabel)}</span>
          <span class="selo selo-heroi">${esc(papelTxt)}</span>
          <span class="heroi-fin-strip">${esc(_tempTr('hub.caixa', 'Caixa'))} ${_tempDinStripHtml(pat.caixa, E)} · ${esc(_tempTr('hub.patrimonio', 'Patrimônio'))} ${_tempDinStripHtml(pat.patrimonioTotal, E)}</span>
        </div>
        <h1>${esc(j.nome)}</h1>
        <div class="heroi-clube">
          <div class="heroi-escudo-wrap">${distintivo(c, 'medio')}</div>
          <div class="heroi-clube-txt">
            <strong>${esc(c.nome)}</strong>
            <span>${esc(_tempComp(ligaDe(c).nome))} · ${esc(paisClubeNome)}${conti ? ` · ${esc(_tempComp(conti))}` : ''}${E.dono ? ` · ${esc(_tempTr('hub.emprestadoPelo', 'emprestado por {clube}', { clube: clube(E.dono).nome }))}` : ''}</span>
          </div>
          <div class="heroi-nac" title="${esc(_tempTr('inicio.selecaoDefendida', 'Seleção: {pais}', { pais: nacAtual.nomeTrad }))}">${bandeira(nacAtual.id)}<span>${esc(nacAtual.nomeTrad)} · ${esc(_tempPl(j.idade, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</span></div>
        </div>
      </div>
      <div class="heroi-camisa">${camisa(c, j.nome, NUMERO[j.pos])}</div>
    </div>
  </header>

  <nav class="abas-bar" aria-label="${esc(_tempTr('abas.navAria', 'Navegação da carreira'))}">
    <div class="abas-inner">
      ${[
        ['temporada', _tempTr('abas.temporada', 'Temporada'), faseLabel],
        ['financas', _tempTr('abas.financas', 'Finanças'), _tempDin(pat.caixa, E)],
        ['carreira', _tempTr('abas.carreira', 'Carreira'), E.hist.length ? _tempPl(E.hist.length, 'comum.ano', 'comum.anos', 'ano', 'anos') : ''],
        ['trofeus', _tempTr('abas.trofeus', 'Troféus'), String(E.titulos.length)]
      ].map(([k, rot, b]) => `<button data-a="aba" data-v="${k}" class="aba-btn ${aba === k ? 'on' : ''}" aria-pressed="${aba === k}"><span>${esc(rot)}</span>${b ? `<i class="aba-badge">${esc(b)}</i>` : ''}</button>`).join('')}
    </div>
  </nav>

  <div class="miolo workspace">
    <div class="principal">
      ${aviso ? `<div class="aviso" role="status">${esc(aviso)}</div>` : ''}
      ${aba === 'financas' ? abaFinancas() : aba === 'carreira' ? abaCarreira() : aba === 'trofeus' ? abaTrofeus() : abaTemporada()}
    </div>
    ${lateral(pat)}
  </div>`;
  aviso = '';
}
ACOES.aba = v => { aba = v; if (v !== 'financas') finMsg = null; desenhar(false); };

function lateral(pat = resumoPatrimonial()) {
  const j = E.j, c = meuClube();
  const moralTxt = j.forma > .3
    ? _tempTr('hub.moralAlturas', 'Nas alturas')
    : j.forma > .05
      ? _tempTr('hub.moralBoa', 'Boa')
      : j.forma > -.2
        ? _tempTr('hub.moralNormal', 'Normal')
        : _tempTr('hub.moralBaixa', 'Baixa');
  const moralCls = j.forma > .3 ? 'dot-elite' : j.forma > .05 ? 'dot-ok' : j.forma > -.2 ? 'dot-neutro' : 'dot-baixa';
  const nacAtual = _tempNacionalidadeAtual();
  const paisClubeNome = _tempPais(c.pais, PAISES[c.pais]?.nome);
  const dado = (n, v) => `<div><dt>${esc(n)}</dt><dd>${v}</dd></div>`;
  return `<aside class="dossie">
    <section class="card-dossie">
      <div class="card-dossie-cab"><h2>${esc(_tempTr('hub.reputacao', 'Reputação'))}</h2><small>${esc(_tempTr('hub.bastidores', 'Bastidores'))}</small></div>
      <div class="reps">${['vest', 'tec', 'mid'].map(k => {
        const v = Math.round(E.rep[k]), nv = _tempNivel(k, v), nomeRep = _tempRep(k);
        return `<div class="rep-item ${v < 25 ? 'baixa' : v >= 75 ? 'alta' : ''}">
          <div class="rep-linha"><b>${esc(nomeRep)}</b><span>${esc(nv)} <em>${v}</em></span></div>
          <div class="rep-barra" role="img" aria-label="${esc(nomeRep)}: ${v}/100"><span style="width:${v}%"></span></div>
        </div>`;
      }).join('')}</div>
    </section>

    <section class="card-dossie">
      <div class="card-dossie-cab"><h2>${esc(_tempTr('hub.contratoFicha', 'Contrato & Ficha'))}</h2><small>${esc(c.nome)} · ${esc(paisClubeNome)}</small></div>
      <dl class="dados-lista">
        ${dado(_tempTr('inicio.nacionalidade', 'Nacionalidade'), `<span class="clube-linha">${bandeira(nacAtual.id)}<span>${esc(nacAtual.nomeTrad)}</span></span>`)}
        ${dado(_tempTr('hub.salario', 'Salário'), _tempSalarioHtml(E.contrato.sal, E))}
        ${dado(_tempTr('hub.contrato', 'Contrato'), E.contrato.anos > 0 ? esc(_tempPl(E.contrato.anos, 'comum.ano', 'comum.anos', 'ano', 'anos')) : `<span class="desce">${esc(_tempTr('hub.encerrado', 'Encerrado'))}</span>`)}
        ${dado(_tempTr('hub.valorMercado', 'Valor de mercado'), _tempValMercHtml(valorDeMercado(), E))}
        ${dado(_tempTr('hub.caixaDisponivel', 'Caixa disponível'), `<b>${_tempDinHtml(pat.caixa, E)}</b>`)}
        ${dado(_tempTr('hub.patrimonioTotal', 'Patrimônio total'), `<b>${_tempDinHtml(pat.patrimonioTotal, E)}</b>`)}
        ${dado(_tempTr('hub.moral', 'Moral'), `<span class="moral-tag"><i class="dot ${moralCls}"></i>${esc(moralTxt)}</span>`)}
        ${dado(_tempTr('hub.nivelClube', 'Nível do clube'), _tempOvrBadge(c.f))}
      </dl>
    </section>
  </aside>`;
}

// ---------- pré-temporada ----------
function competicoesDoAno(c) {
  const pais = PAISES[c.pais], liga = ligaDe(c), conf = CONTINENTAIS[pais.conf], lista = [];
  lista.push({ tipo: _tempTr('hub.compLiga', 'Liga'), nome: liga.nome });
  lista.push({ tipo: _tempTr('hub.compCopa', 'Copa'), nome: pais.copa });
  if (c.pais === 'BRA' && ESTADUAIS[c.uf]) lista.push({ tipo: _tempTr('hub.compEstadual', 'Estadual'), nome: ESTADUAIS[c.uf] });
  if (E.conti[c.id]) lista.push({ tipo: _tempTr('hub.compContinental', 'Continental'), nome: conf[E.conti[c.id]] });
  if (E.ano % 4 === 1 && c.div === 0) lista.push({ tipo: _tempTr('hub.compMundial', 'Mundial'), nome: 'Copa do Mundo de Clubes' });
  return lista;
}

function abaTemporada() {
  if (E.fase === 'decisao') return telaDecisao();
  if (E.fase === 'meio') return telaMeio();
  if (E.fase === 'resultado') {
    const reg = E.hist[E.hist.length - 1];
    const encerrou = !!(E.banido || E.fimMotivo || E.motivoFim || E.encerradoPor || E.imprevistoFatal || reg?.encerradoPor || reg?.imprevistoFatal);
    const btnTxt = encerrou
      ? _tempTr('hub.btnVerFim', 'Ver o fim da carreira')
      : _tempTr('hub.btnAbrirJanela', 'Abrir janela de transferências');
    return painelResultado(reg) + `<div class="barra-fim-bloco"><button class="btn-primario btn-xl" data-a="${encerrou ? 'encerrar' : 'mercado'}">${esc(btnTxt)}</button></div>`;
  }
  if (E.fase === 'mercado') return telaMercado();

  const c = meuClube(), comps = competicoesDoAno(c), papelRaw = situacaoNoElenco(chanceDeJogar(), E.j.ovr - c.f);
  const papelTxt = _tempPapel(papelRaw);
  const metade = E.metade || 1, veioNoMeio = metade === 2 && E.parcial && E.parcial.transferido;
  const semLabel = _tempSem(metade);
  const periodoTxt = metade === 1
    ? _tempTr('hub.inicioTemporada', 'início de temporada')
    : _tempTr('hub.segundoSemestre', '2º semestre');
  const focos = {
    tecnica: [
      _tempTr('hub.focoTecnica', 'Técnica'),
      _tempTr('hub.focoTecnicaDesc', 'Evolui seu overall mais rápido nos treinos e jogos')
    ],
    fisico: [
      _tempTr('hub.focoFisico', 'Físico'),
      _tempTr('hub.focoFisicoDesc', 'Reduz risco de lesão e freia a queda com a idade')
    ],
    decisao: [
      _tempTr('hub.focoDecisao', 'Decisão'),
      ehGoleiro()
        ? _tempTr('hub.focoDecisaoDescGol', 'Mais defesas decisivas e jogos sem sofrer gol')
        : _tempTr('hub.focoDecisaoDescLinha', 'Mais gols e assistências nos momentos quentes')
    ]
  };
  const tempStr = temporada(E.ano, c.pais);
  return `<section class="painel-jogo pre">
    <div class="secao-topo">
      <div>
        <div class="sem-topo-linha">
          <span class="badge-semestre sem-${metade}">${esc(semLabel)}</span>
          <span class="sub-etiqueta">${esc(metade === 1 ? _tempTr('fase.preTemporada', 'Pré-temporada') : _tempTr('fase.retaDecisiva', 'Reta decisiva'))} · ${esc(c.nome)}</span>
        </div>
        <h2>${esc(_tempTr('hub.temporadaTitulo', 'Temporada {temp}', { temp: tempStr }))}</h2>
      </div>
      <div class="clube-badge-duplo">${distintivo(c, 'mini')}<div><small>${esc(_tempTr('hub.elenco', 'Elenco'))}</small>${_tempOvrBadge(c.f, _tempTr('comum.ovr', 'OVR'))}</div></div>
    </div>

    ${veioNoMeio ? `<div class="banner-transfer-meio"><b>${esc(_tempTr('hub.reforcoMeioTitulo', 'Reforço de meio de temporada:'))}</b> ${esc(_tempTr('hub.reforcoMeioDesc', 'você deixou {clubeAntes} após o 1º semestre e chega a {clubeAgora} para o 2º semestre.', { clubeAntes: E.parcial.clubeNome, clubeAgora: c.nome }))}</div>` : ''}

    <p class="lead-txt">${_tempTr('hub.leadPreparacao', 'O técnico te enxerga como {papel} neste {periodo}. Escolha o foco da sua preparação e entre em campo.', { papel: `<b>${esc(papelTxt.toLowerCase())}</b>`, periodo: esc(periodoTxt) })}</p>
    ${E.mod.fora ? `<div class="alerta-box"><b>${esc(_tempTr('hub.suspensaoAtiva', 'Suspensão ativa:'))}</b> ${esc(_tempTr('hub.suspensaoDesc', 'você começa a temporada suspenso e vai perder boa parte dos jogos.'))}</div>` : ''}

    <div class="bloco-sub">
      <h3>${esc(_tempTr('hub.calendarioComp', 'Calendário de Competições'))}</h3>
      <div class="comps-grid">${comps.map(x => `<div class="comp-chip"><div class="comp-taca">${trofeuInline(x.nome) || ICO.trofeu}</div><div><small>${esc(x.tipo)}</small><b>${esc(_tempComp(x.nome))}</b></div></div>`).join('')}</div>
    </div>

    <div class="bloco-sub">
      <h3>${esc(_tempTr('hub.focoPreparacao', 'Foco da preparação'))}</h3>
      <div class="focos">${Object.entries(focos).map(([k, [n, d]]) => `<button data-a="foco" data-v="${k}" class="foco-card ${E.j.foco === k ? 'on' : ''}" aria-pressed="${E.j.foco === k}"><span class="foco-ico ico-${k}">${ICO[k]}</span><div><b>${esc(n)}</b><span class="foco-desc">${esc(d)}</span></div></button>`).join('')}</div>
    </div>

    <div class="acoes-pre">
      <button class="btn-primario btn-xl" data-a="jogar">${esc(_tempTr('hub.btnJogarSemestre', 'Jogar {sem} · {temp}', { sem: semLabel, temp: tempStr }))}</button>
      ${E.hist.length && metade === 1 ? `<button class="btn-link" data-a="aposentar">${esc(_tempTr('hub.btnAposentar', 'Pendurar as chuteiras'))}</button>` : ''}
    </div>
  </section>`;
}
ACOES.foco = v => { E.j.foco = v; salvar(); desenhar(false); };
ACOES.jogar = () => { sortearDecisoes(); salvar(); desenhar(); };

// ---------- meio de temporada ----------
function telaMeio() {
  const p = E.parcial, c = meuClube(), m = E.ofertas || { propostas: [], emprestimos: [] };
  if (!p) {
    return `<section class="painel-jogo"><p class="lead-txt">${esc(_tempTr('meio.indisponivel', 'Resumo parcial indisponível.'))}</p><div class="acoes"><button class="btn-primario btn-xl" data-a="seguirMeio">${esc(_tempTr('meio.btnSeguirSem2', 'Seguir para o 2º semestre'))}</button></div></section>`;
  }
  const propostas = m.propostas || [], emprestimos = m.emprestimos || [];
  const temOfertas = propostas.length > 0 || emprestimos.length > 0;
  const st = p.statsSem1 || null;
  const kpis = ehGoleiro() && st
    ? `<div class="kpi-box"><strong>${_tempNum(p.jogos)}</strong><span>${esc(_tempTr('comum.jogos', 'jogos'))}</span></div>
       <div class="kpi-box"><strong>${_tempNum(st.def || 0)}</strong><span>${esc(_tempTr('comum.defesas', 'defesas'))}</span></div>
       <div class="kpi-box"><strong>${_tempNum(st.sg || 0)}</strong><span>${esc(_tempTr('comum.semSofrerGol', 'sem sofrer gol'))}</span></div>`
    : `<div class="kpi-box"><strong>${_tempNum(p.jogos)}</strong><span>${esc(_tempTr('comum.jogos', 'jogos'))}</span></div>
       <div class="kpi-box"><strong>${_tempNum(p.gols)}</strong><span>${esc(_tempTr('comum.gols', 'gols'))}</span></div>
       <div class="kpi-box"><strong>${_tempNum(p.ass)}</strong><span>${esc(_tempTr('comum.assistencias', 'assistências'))}</span></div>`;

  return `<section class="painel-jogo meio-temporada">
    <div class="secao-topo">
      <div>
        <div class="sem-topo-linha">
          <span class="badge-semestre sem-1">${esc(_tempTr('meio.fimSem1', 'Fim do 1º Semestre'))}</span>
          <span class="sub-etiqueta">${esc(_tempTr('hub.temporadaTitulo', 'Temporada {temp}', { temp: temporada(E.ano, c.pais) }))} · ${esc(p.clubeNome)}</span>
        </div>
        <h2>${esc(_tempTr('meio.titulo', 'Resumo do 1º Semestre'))}</h2>
      </div>
      <div class="clube-badge-duplo">${escudoInline(p.clubeNome, 'mini')}<div><small>${esc(_tempSem(1))}</small><b>${esc(p.clubeNome)}</b></div></div>
    </div>

    ${_tempImprevistos(p.imprevistos, E)}
    ${p.lesao ? `<div class="alerta-box"><b>${esc(_tempTr('meio.deptMedico', 'Departamento médico:'))}</b> ${esc(p.lesao)}</div>` : ''}

    <div class="kpi-strip">
      ${kpis}
      <div class="kpi-box ${notaClasse(p.nota)}"><strong>${_tempNota(p.nota)}</strong><span>${esc(_tempTr('resultado.notaMedia', 'nota média'))}</span></div>
    </div>

    ${(p.estadoLiga || p.estadual) ? `<div class="meio-resumo-grid">
      ${p.estadoLiga ? `<div class="meio-status-card">
        <span class="sub-etiqueta">${esc(_tempComp(p.estadoLiga.liga))} · ${esc(_tempTr('meio.parcial', 'Parcial'))}</span>
        <h3>${esc(_tempTr('meio.lugarDe', '{pos}º lugar de {total}', { pos: p.estadoLiga.pos, total: p.estadoLiga.total }))}</h3>
        <p class="meio-status-det"><b>${esc(_tempTr('meio.pontos', '{pts} pontos', { pts: _tempNum(p.estadoLiga.pts) }))}</b> · ${esc(_tempTr('meio.lider', 'Líder: {clube}', { clube: p.estadoLiga.lider }))}</p>
      </div>` : ''}
      ${p.estadual ? `<div class="meio-status-card ${p.estadual.ganho ? 'meio-status-ouro' : ''}">
        <span class="sub-etiqueta">${esc(_tempTr('meio.estadual', 'Estadual'))} · ${esc(_tempComp(p.estadual.nome))}</span>
        <h3>${p.estadual.ganho ? `<span class="badge-ouro">${esc(_tempFase(p.estadual.fase))}</span>` : esc(_tempFase(p.estadual.fase))}</h3>
        <p class="meio-status-det">${p.estadual.ganho
          ? esc(_tempTr('meio.tacaGarantidaSem1', 'Taça garantida ainda no 1º semestre.'))
          : p.estadual.elimPor
            ? _tempTr('meio.eliminadoPor', 'Eliminado por {clube}', { clube: `<b>${esc(p.estadual.elimPor)}</b>` })
            : esc(_tempTr('meio.campanhaEncerradaSem1', 'Campanha encerrada no 1º semestre.'))}</p>
      </div>` : ''}
    </div>` : ''}

    <div class="bloco-sub meio-bloco-janela">
      <div class="meio-janela-cab">
        <div>
          <h3>${esc(_tempTr('meio.janelaTitulo', 'Janela de Meio de Temporada'))}</h3>
          <p class="dica">${esc(_tempTr('meio.janelaDica', 'Você pode seguir em {clube} para a reta decisiva ou mudar de ares agora.', { clube: c.nome }))}</p>
        </div>
      </div>

      ${E.ofertas?.forcada ? `<div class="meio-saida-msg" role="alert">${esc(_msgSaidaForcada())}</div>` : ''}
      ${p.saidaMsg && !E.ofertas?.forcada ? `<div class="meio-saida-msg" role="status">${esc(p.saidaMsg)}</div>` : ''}

      ${propostas.length ? `<ul class="cards-propostas">${propostas.map((o, i) => cardOfertaMercado(o, i, 'propostas')).join('')}</ul>` : ''}

      ${emprestimos.length ? `<div class="bloco-sub"><h3>${esc(_tempTr('meio.opcoesEmprestimo', 'Opções de empréstimo'))}</h3><ul class="cards-propostas">${emprestimos.map((o, i) => cardOfertaMercado(o, i, 'emprestimos')).join('')}</ul></div>` : ''}

      ${!temOfertas ? `<p class="meio-vazio">${esc(p.pediuSaida
        ? _tempTr('meio.semPropostasPediu', 'Nenhum clube apresentou proposta nesta janela de meio de temporada.')
        : _tempTr('meio.semPropostasAinda', 'Nenhum clube procurou você ainda nesta janela. Você pode pedir para sair para movimentar o mercado ou seguir no clube atual.'))}</p>` : ''}

      ${E.ofertas?.forcada && temOfertas ? '' : `<div class="acoes barra-mercado">
        <button class="btn-primario btn-xl" data-a="seguirMeio">${esc(_tempTr('meio.btnContinuarClube', 'Continuar no clube (2º semestre)'))}</button>
        <button class="btn-sec" data-a="pedirSaidaMeio" ${p.pediuSaida ? 'disabled' : ''}>${esc(p.pediuSaida ? _tempTr('meio.btnPedirSaidaFeito', 'Pedido de saída já feito') : _tempTr('meio.btnPedirSaida', 'Pedir para sair agora'))}</button>
      </div>`}
    </div>
  </section>`;
}

// ---------- decisões ----------
const CAT_CLASSE = {
  Esquema: 'cat-neutro', 'Base & Início': 'cat-jovem', Clássico: 'cat-classico', Vestiário: 'cat-vestiario',
  Treinador: 'cat-tecnico', Imprensa: 'cat-midia', Torcida: 'cat-torcida', Mercado: 'cat-mercado',
  'Vida Pessoal': 'cat-vida', Carreira: 'cat-carreira', Seleção: 'cat-selecao', Veterano: 'cat-veterano', Goleiro: 'cat-goleiro'
};

function tagsImpacto(op) {
  const efs = [op.ef, ...(op.sorte || []).map(s => s.ef)].filter(Boolean);
  if (!efs.length) return '';
  const tem = (...ks) => efs.some(e => ks.some(k => e[k]));
  const tags = [];
  if (tem('vest')) tags.push(`<span class="imp-tag">${esc(_tempTr('decisao.impVestiario', 'Vestiário'))}</span>`);
  if (tem('tec', 'jogar')) tags.push(`<span class="imp-tag">${esc(_tempTr('decisao.impTreinador', 'Treinador'))}</span>`);
  if (tem('mid')) tags.push(`<span class="imp-tag">${esc(_tempTr('decisao.impMidia', 'Mídia'))}</span>`);
  if (tem('sal')) tags.push(`<span class="imp-tag imp-dinheiro">${esc(_tempTr('decisao.impDinheiro', 'Dinheiro'))}</span>`);
  if (tem('rende', 'ovr', 'ovrPara', 'pot', 'clube', 'forma')) tags.push(`<span class="imp-tag imp-futebol">${esc(_tempTr('decisao.impFutebol', 'Futebol'))}</span>`);
  if (tem('querSair', 'saidaForcada')) tags.push(`<span class="imp-tag imp-mercado">${esc(_tempTr('decisao.impMercado', 'Mercado'))}</span>`);
  return tags.join('');
}

function telaDecisao() {
  const n = E.totalDecisoes, r = E.resposta, atual = n - E.decisoes.length + (r ? 0 : 1);
  const metade = E.metade || 1;
  const passos = `<div class="passos" aria-label="${esc(_tempTr('decisao.progressoAria', 'Decisão {atual} de {total}', { atual, total: n }))}">${Array.from({ length: n }, (_, idx) => `<span class="${idx + 1 < atual ? 'feito' : idx + 1 === atual ? 'atual' : ''}"></span>`).join('')}</div>`;

  if (r) {
    let tituloRes = r.t, escolhaRes = r.escolha;
    if (typeof EVENTOS !== 'undefined' && Array.isArray(EVENTOS) && typeof tEvento === 'function') {
      const evOrig = EVENTOS.find(x => x.t === r.t);
      if (evOrig) {
        const evTr = tEvento(evOrig);
        if (evTr?.t) tituloRes = evTr.t;
        const idxOp = Array.isArray(evOrig.op) ? evOrig.op.findIndex(o => o.t === r.escolha) : -1;
        if (idxOp >= 0 && evTr?.op?.[idxOp]?.t) escolhaRes = evTr.op[idxOp].t;
      }
    }
    const ch = [...['vest', 'tec', 'mid'].map(k => [_tempRep(k), r.rep[k]]), [_tempTr('comum.ovr', 'OVR'), r.ovr]]
      .filter(x => x[1])
      .map(([k, v]) => `<li class="delta-pill ${v > 0 ? 'sobe' : 'desce'}">${esc(k)} <b>${v > 0 ? '+' : ''}${String(v).replace('.', ',')}</b></li>`);
    if (r.dinheiro) ch.push(`<li class="delta-pill ${r.dinheiro > 0 ? 'sobe' : 'desce'}"><b>${_tempDinHtml(r.dinheiro, E, { sinal: true })}</b></li>`);
    if (r.perdeTudo) ch.push(`<li class="delta-pill desce"><b>${esc(_tempTr('decisao.perdaTotalPatrimonio', 'Perda total do patrimônio'))}</b></li>`);
    if (r.fora) ch.push(`<li class="delta-pill desce"><b>${esc(_tempTr('decisao.vaiPerderTemporada', 'Vai perder parte da temporada'))}</b></li>`);
    if (r.fimCarreira) ch.push(`<li class="delta-pill desce"><b>${esc(r.fimCarreira.titulo)}</b></li>`);
    const textoSeguir = E.decisoes.length
      ? _tempTr('decisao.btnProxima', 'Próxima situação')
      : (metade === 1 && !r.fimCarreira
        ? _tempTr('decisao.btnFecharSem1', 'Fechar 1º semestre e ver resumo')
        : _tempTr('decisao.btnEncerrarTemporada', 'Encerrar e ver resultado da temporada'));
    return `<section class="painel-jogo decisao-card decisao-res">
      <div class="dec-topo">
        <span class="cat-badge cat-neutro">${esc(_tempTr('decisao.desfecho', 'Desfecho · {titulo}', { titulo: tituloRes }))}</span>
        ${passos}
      </div>
      <p class="dec-escolhido">${esc(_tempTr('decisao.suaEscolha', 'Sua escolha:'))} <b>${esc(escolhaRes)}</b></p>
      <h2 class="dec-narrativa">${esc(r.txt)}</h2>
      ${ch.length ? `<ul class="deltas">${ch.join('')}</ul>` : `<p class="dica">${esc(_tempTr('decisao.nenhumAtributo', 'Nenhum atributo foi alterado diretamente.'))}</p>`}
      <div class="acoes"><button class="btn-primario btn-xl" data-a="seguir">${esc(textoSeguir)}</button></div>
    </section>`;
  }

  const eOrig = decisaoAtual();
  const e = typeof tEvento === 'function' ? tEvento(eOrig) : eOrig;
  const cat = eOrig.cat || 'Carreira';
  const catRotulo = e.catTrad || (typeof tCatEvento === 'function' ? tCatEvento(cat) : (cat === 'Esquema' ? 'Bastidores' : cat));
  return `<section class="painel-jogo decisao-card">
    <div class="dec-topo">
      <div class="dec-meta">
        <span class="cat-badge ${CAT_CLASSE[cat] || 'cat-carreira'}">${esc(catRotulo)}</span>
        <span class="dec-quem">${esc(e.quem)}</span>
      </div>
      ${passos}
    </div>
    <h2>${esc(e.t)}</h2>
    <p class="dec-desc">${esc(e.d)}</p>
    <div class="escolhas">${e.op.map((o, i) => {
      const tags = tagsImpacto(o);
      return `<button class="escolha-btn" data-a="decidir" data-v="${i}">
        <span class="escolha-num">${String.fromCharCode(65 + i)}</span>
        <span class="escolha-corpo">
          <b>${esc(o.t)}</b>
          ${tags ? `<span class="imp-tags">${tags}</span>` : ''}
        </span>
      </button>`;
    }).join('')}</div>
  </section>`;
}
ACOES.decidir = v => { decidir(+v); salvar(); desenhar(); };
ACOES.seguir = () => {
  E.resposta = null;
  if (!E.decisoes.length) { simularTemporada(); aba = 'temporada'; }
  salvar(); desenhar();
};
ACOES.encerrar = () => { E.fase = 'fim'; salvar(); desenhar(); };

// ---------- mercado ----------
ACOES.mercado = () => { gerarMercado(); salvar(); desenhar(); };
function telaMercado() {
  const m = E.ofertas, c = meuClube(), n = m.propostas.length;
  const tituloMercado = n > 1
    ? _tempTr('mercado.clubesDisputa', '{n} clubes na disputa por você', { n })
    : n
      ? _tempTr('mercado.umaProposta', 'Uma proposta na mesa')
      : _tempTr('mercado.mercadoSilencioso', 'Mercado silencioso');
  const papelPrev = _tempPapel(situacaoNoElenco(m.p, E.j.ovr - c.f));
  const leadMercado = m.livre
    ? `${esc(_tempTr('mercado.contratoTerminou', 'Seu contrato com {clube} terminou.', { clube: c.nome }))} ${esc(m.renovacao
      ? _tempTr('mercado.escolhaRenovarOuSair', 'Escolha renovar ou assinar com um novo clube.')
      : _tempTr('mercado.clubeNaoRenovou', 'O clube optou por não renovar.'))}`
    : _tempTr('mercado.restamContrato', 'Ainda restam {anos} de contrato com {clube}, onde seu papel previsto é {papel}.', {
      anos: `<b>${esc(_tempPl(E.contrato.anos, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</b>`,
      clube: esc(c.nome),
      papel: `<b>${esc(papelPrev.toLowerCase())}</b>`
    });

  return `<section class="painel-jogo mercado">
    <div class="secao-topo">
      <div>
        <span class="sub-etiqueta">${esc(_tempTr('mercado.janelaSub', 'Janela de Transferências · {temp}', { temp: temporada(E.ano, c.pais) }))}</span>
        <h2>${esc(tituloMercado)}</h2>
      </div>
      <div class="clube-badge-duplo">${distintivo(c, 'mini')}<div><small>${esc(_tempTr('mercado.clubeAtual', 'Clube atual'))}</small><b>${esc(c.nome)}</b></div></div>
    </div>
    <p class="lead-txt">${leadMercado}</p>
    ${E.ofertas?.forcada ? `<div class="meio-saida-msg" role="alert">${esc(_msgSaidaForcada())}</div>` : ''}

    ${n ? `<ul class="cards-propostas">${m.propostas.map((o, i) => cardOfertaMercado(o, i, 'propostas')).join('')}</ul>` : ''}

    ${m.renovacao ? `<div class="bloco-sub"><h3>${esc(_tempTr('mercado.renovarCom', 'Renovar com {clube}', { clube: c.nome }))}</h3><ul class="cards-propostas unica">${cardOfertaMercado(m.renovacao, 0, 'renovacao')}</ul></div>` : ''}

    ${m.emprestimos.length ? `<div class="bloco-sub"><h3>${esc(_tempTr('mercado.sairEmprestimo', 'Sair por empréstimo (1 temporada)'))}</h3><p class="dica">${esc(_tempTr('mercado.sairEmprestimoDica', 'Sem espaço no elenco principal. Seu salário continua igual e você volta no ano seguinte.'))}</p><ul class="cards-propostas">${m.emprestimos.map((o, i) => cardOfertaMercado(o, i, 'emprestimos')).join('')}</ul></div>` : ''}

    <div class="acoes barra-mercado">
      ${m.livre || (m.forcada && (n || m.emprestimos.length))
        ? (n || m.renovacao || m.emprestimos.length ? '' : `<button class="btn-primario btn-xl" data-a="mercado">${esc(_tempTr('mercado.aguardarLigacao', 'Aguardar nova ligação'))}</button>`)
        : `<button class="btn-primario btn-xl" data-a="ficar">${esc(_tempTr('mercado.permanecerClube', 'Permanecer em {clube}', { clube: c.nome }))}</button><button class="btn-sec" data-a="aumento" ${E.pediuAumento ? 'disabled' : ''}>${esc(E.pediuAumento ? _tempTr('mercado.aumentoDiscutido', 'Aumento já discutido') : _tempTr('mercado.pedirAumento', 'Pedir aumento salarial'))}</button>`}
      <button class="btn-link" data-a="aposentar">${esc(_tempTr('hub.btnAposentar', 'Pendurar as chuteiras'))}</button>
    </div>
  </section>`;
}
ACOES.ficar = () => { ficar(); salvar(); desenhar(); };
ACOES.aumento = () => {
  const r = pedirAumento();
  aviso = r.ok
    ? _tempTr('mercado.aumentoAprovado', 'Diretoria aprovou! Novo salário: {sal}/mês.', { sal: _tempDin(r.sal, E) })
    : _tempTr('mercado.aumentoRecusado', 'A diretoria recusou e o treinador não gostou da pressão.');
  salvar();
  desenhar();
};
ACOES.aposentar = (_, b) => {
  if (b.dataset.certeza) { E.fase = 'fim'; salvar(); desenhar(); return; }
  b.dataset.certeza = 1;
  b.textContent = _tempTr('hub.btnConfirmarAposentar', 'Confirmar aposentadoria');
  b.className = 'btn-perigo';
};

function _msgSaidaForcada() {
  const sf = E.saidaForcada || {};
  const motivo = sf.motivo || 'piramide';
  if (motivo === 'apostas') return _tempTr('mercado.saidaForcadaApostas', 'Seu nome apareceu no escândalo de apostas. A diretoria quer distância de você: escolha um novo clube.');
  if (motivo === 'retaliacao') return _tempTr('mercado.saidaForcadaRetaliacao', 'Depois da denúncia, a diretoria e parte do elenco se voltaram contra você. Não há mais clima: escolha um novo clube.');
  if (motivo === 'documento') return _tempTr('mercado.saidaForcadaDocumento', 'A fraude nos seus documentos veio à tona. O clube rescindiu com você: escolha um novo clube.');
  return _tempTr('mercado.saidaForcada', 'O elenco rachou depois do esquema de pirâmide{colega}. A diretoria não quer mais você no grupo: escolha um novo clube.', { colega: sf.colega ? ' de ' + sf.colega : '' });
}
