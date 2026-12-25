// ===== TELAS: AJUDANTES DO HUB E CARDS DE PROPOSTA =====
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
