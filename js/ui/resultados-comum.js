// ===== TELAS: RESULTADOS, HISTÓRICO, TROFÉUS & FIM DE CARREIRA =====
// ---------- ajudantes locais de i18n e formatação ----------
function _resInterp(texto, vars) {
  if (!vars || typeof texto !== 'string') return texto;
  return texto.replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`));
}
function _resTr(chave, fallback, vars) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  return _resInterp(fallback || chave, vars);
}
function _resPl(n, chSing, chPlur, fbSing, fbPlur) {
  const v = Number(n) || 0;
  if (typeof tPlural === 'function' && typeof t === 'function') {
    const ch = Math.abs(v) === 1 ? chSing : chPlur;
    if (t(ch) !== ch) return tPlural(v, chSing, chPlur);
  }
  return plural(v, fbSing, fbPlur);
}
function _resDin(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorComEstimativa === 'function') {
    return formatarValorComEstimativa(v, paisOuEstado, opcoes).texto;
  }
  if (typeof formatarMoeda === 'function') return formatarMoeda(v, paisOuEstado, opcoes);
  return opcoes?.sinal ? reaisSinal(v) : reais(v);
}
function _resDinHtml(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorComEstimativaHtml === 'function') {
    return formatarValorComEstimativaHtml(v, paisOuEstado, opcoes);
  }
  return esc(_resDin(v, paisOuEstado, opcoes));
}
function _resValMercTxt(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorMercado === 'function') return formatarValorMercado(v, paisOuEstado, opcoes);
  return euros(v);
}
function _resValMercHtml(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorMercadoHtml === 'function') return formatarValorMercadoHtml(v, paisOuEstado, opcoes);
  return esc(_resValMercTxt(v, paisOuEstado, opcoes));
}
function _resPaisClube(nomeClube, fallback) {
  if (nomeClube && E?.clubes) {
    const c = Object.values(E.clubes).find(x => x && x.nome === nomeClube);
    if (c?.pais) return c.pais;
  }
  return fallback || E;
}
function _resSelecaoAtual(reg) {
  if (reg?.sel?.selecaoId) {
    const base = typeof lerSelecao === 'function' ? lerSelecao(reg.sel.selecaoId) : null;
    return {
      id: reg.sel.selecaoId,
      nome: reg.sel.selecaoNome || base?.nome || reg.sel.selecaoId,
      conf: reg.sel.selecaoConf || base?.conf || '',
      bandeira: reg.sel.bandeira || base?.bandeira || ''
    };
  }
  if (reg?.nacionalidade && typeof lerSelecao === 'function') return lerSelecao(reg.nacionalidade);
  if (typeof selecaoJogador === 'function') return selecaoJogador(E);
  const cod = typeof nacionalidadeJogador === 'function'
    ? nacionalidadeJogador(E)
    : (E?.nacionalidade || E?.j?.nac || 'BRA');
  return typeof lerSelecao === 'function' ? lerSelecao(cod) : { id: cod, nome: cod, bandeira: '' };
}
function _resBandeiraSelecao(selObj) {
  const id = typeof selObj === 'string' ? selObj : selObj?.id;
  const ehConv = id && typeof selecaoConvidada === 'function' && !!selecaoConvidada(id);
  if (id && ((typeof SELECOES !== 'undefined' && SELECOES[id]) || ehConv) && typeof bandeira === 'function') {
    return bandeira(id);
  }
  return typeof selObj === 'object' && selObj?.bandeira ? `<span>${esc(selObj.bandeira)}</span>` : '';
}
function _resOvrFaixa(o) {
  if (typeof ovrFaixaPes === 'function') return ovrFaixaPes(o);
  const v = Number(o) || 0;
  return v >= 95 ? 'vermelho' : v >= 90 ? 'laranja' : v >= 80 ? 'amarelo' : v >= 75 ? 'verde' : 'base';
}
function _resOvrCls(o) {
  return typeof ovrClassePes === 'function' ? ovrClassePes(o) : `ovr-pes-${_resOvrFaixa(o)}`;
}
function _resNum(n) {
  return typeof formatarNumero === 'function' ? formatarNumero(n) : num(n);
}
function _resNota(n) {
  if (!n) return '-';
  if (typeof obterInfoIdioma === 'function') {
    try {
      const info = obterInfoIdioma();
      return Number(n).toLocaleString(info.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    } catch { /* fallback abaixo */ }
  }
  return nota1(n);
}
function _resComp(nome) {
  if (!nome) return '';
  if (typeof tCompeticao !== 'function') return nome;
  const m = String(nome).match(/^(.+?)\s+\(([^)]+)\)$/);
  if (m && tCompeticao(nome) === nome) {
    const baseTr = tCompeticao(m[1]);
    if (baseTr !== m[1]) return `${baseTr} (${m[2]})`;
  }
  return tCompeticao(nome);
}
function _resFase(fase) {
  if (!fase) return '';
  return typeof tFase === 'function' ? tFase(fase) : fase;
}
function _resPapel(papel) {
  return typeof tPapel === 'function' ? tPapel(papel) : papel;
}
function _resPais(codOuNome) {
  if (!codOuNome) return '';
  return typeof tPais === 'function' ? tPais(codOuNome) : codOuNome;
}
function _resPos(pos) {
  return typeof tPosicao === 'function' ? tPosicao(pos) : (POSICOES[pos]?.nome || pos);
}
function _resLegado(titulo) {
  return typeof tLegado === 'function' ? tLegado(titulo) : titulo;
}
function _resNivel(k, val) {
  return typeof tNivel === 'function' ? tNivel(k, val) : NIVEIS[k][Math.min(4, Math.floor(val / 20))];
}
function _resSem(m) {
  if (m === 1) return _resTr('comum.semestre1', '1º Semestre');
  if (m === 2) return _resTr('comum.semestre2', '2º Semestre');
  return _resTr('comum.semestreN', '{n}º Semestre', { n: m });
}
function _resColunas() {
  return ehGoleiro()
    ? [
        ['jogos', _resTr('comum.colJ', 'J'), _resTr('comum.jogos', 'jogos')],
        ['def', _resTr('comum.colDef', 'Def'), _resTr('comum.defesas', 'defesas')],
        ['sg', _resTr('comum.colSG', 'SG'), _resTr('comum.semSofrerGol', 'sem sofrer gol')],
        ['sofridos', _resTr('comum.colGS', 'GS'), _resTr('comum.golsSofridos', 'gols sofridos')]
      ]
    : [
        ['jogos', _resTr('comum.colJ', 'J'), _resTr('comum.jogos', 'jogos')],
        ['gols', _resTr('comum.colG', 'G'), _resTr('comum.gols', 'gols')],
        ['ass', _resTr('comum.colA', 'A'), _resTr('comum.assistencias', 'assistências')],
        ['des', _resTr('comum.colD', 'D'), _resTr('comum.desarmes', 'desarmes')]
      ];
}
function _resLegenda() {
  return `<p class="dica">${_resColunas().map(k => `<b>${esc(k[1])}</b>: ${esc(k[2])}`).join(' · ')}</p>`;
}
function _resEstante(l) {
  return `<div class="estante">${l.map(item => `<figure class="trofeu-card">
    ${item.anos && item.anos.length > 1 ? `<span class="vezes" aria-label="${esc(_resTr('trofeus.vezesAria', '{n} títulos', { n: item.anos.length }))}">${item.anos.length}x</span>` : ''}
    <div class="trofeu-palco">${trofeu(item.nome, item.forma, item.anos ? (item.anos.length > 1 ? item.anos.length + 'x' : String(item.anos[0]).slice(0, 4)) : item.ano)}</div>
    <figcaption><strong>${esc(_resComp(item.nome))}</strong><small>${esc(item.anos ? item.anos.join(' · ') : (item.onde || ''))}</small></figcaption>
  </figure>`).join('')}</div>`;
}
function _resRelatoImprevisto(im) {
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
function _resImprevistoDetalhesHtml(im, paisRef = E, fallbackTexto = '') {
  if (!im) return '';
  const ehMedico = im.tipo === 'doenca' || im.tipo === 'infarto';
  const rotuloDiag = ehMedico
    ? _resTr('imprevisto.diagnostico', 'Diagnóstico')
    : _resTr('imprevisto.ocorrencia', 'Ocorrência');
  const cabItens = [];
  if (im.afastamento) {
    cabItens.push(`<span><b>${esc(_resTr('imprevisto.afastamento', 'Afastamento'))}:</b> ${esc(im.afastamento)}</span>`);
  }
  if (im.impactoFinanceiro != null && Number(im.impactoFinanceiro) > 0) {
    cabItens.push(`<span><b>${esc(_resTr('imprevisto.impactoFinanceiro', 'Impacto financeiro'))}:</b> ${_resDinHtml(-Math.abs(im.impactoFinanceiro), paisRef, { sinal: true })}</span>`);
  }
  const relato = _resRelatoImprevisto(im) || fallbackTexto;
  return `${cabItens.length ? `<div class="imprevisto-cabecalho-detalhe">${cabItens.join('')}</div>` : ''}
    ${im.nomeReal ? `<div class="imprevisto-diagnostico"><strong>${esc(rotuloDiag)}:</strong> ${esc(im.nomeReal)}</div>` : ''}
    ${im.motivo ? `<div class="imprevisto-motivo"><strong>${esc(_resTr('imprevisto.motivoContexto', 'Motivo / Contexto'))}:</strong> ${esc(im.motivo)}</div>` : ''}
    ${relato ? `<p>${esc(relato)}</p>` : ''}
    ${im.desfecho ? `<div class="imprevisto-desfecho"><strong>${esc(_resTr('imprevisto.desfecho', 'Desfecho'))}:</strong> ${esc(im.desfecho)}</div>` : ''}`;
}
function _resImprevistos(lista, paisRef = E) {
  if (!lista || !lista.length) return '';
  const meta = {
    doenca: _resTr('imprevisto.doencaRotulo', 'Saúde · Doença rara'),
    infarto: _resTr('imprevisto.infartoRotulo', 'Emergência em campo'),
    assalto: _resTr('imprevisto.assaltoRotulo', 'Segurança · Assalto'),
    sequestro: _resTr('imprevisto.sequestroRotulo', 'Segurança · Sequestro'),
    banido: _resTr('fim.banidoTitulo', 'Banido do futebol')
  };
  const gravTxt = {
    fatal: _resTr('imprevisto.gravFatal', 'Fatal'),
    alta: _resTr('imprevisto.gravAlta', 'Grave'),
    media: _resTr('imprevisto.gravMedia', 'Alerta')
  };
  return `<div class="imprevistos-lista" role="region" aria-label="${esc(_resTr('imprevisto.ariaLista', 'Imprevistos dramáticos'))}">${lista.map(im => {
    const tipo = meta[im.tipo] ? im.tipo : 'doenca';
    const tipoCls = tipo === 'banido' ? 'infarto' : tipo;
    const grav = (im.fatal || im.falecido) ? 'fatal' : (['fatal', 'alta', 'media'].includes(im.gravidade) ? im.gravidade : 'alta');
    return `<article class="imprevisto-card imp-tipo-${tipoCls} imp-grav-${grav}">
      <div class="imprevisto-topo">
        <span class="imprevisto-badge">${esc(meta[tipo])}</span>
        <div class="imprevisto-meta">
          ${im.semestre ? `<span class="imprevisto-sem">${esc(_resSem(im.semestre))}</span>` : ''}
          <span class="imprevisto-grav">${esc(gravTxt[grav])}</span>
        </div>
      </div>
      <h3>${esc(im.titulo || im.nomeReal || meta[tipo])}</h3>
      ${_resImprevistoDetalhesHtml(im, paisRef)}
    </article>`;
  }).join('')}</div>`;
}
function _resImprevistoCurto(im) {
  if (im?.nomeReal) return im.nomeReal;
  const mapa = {
    doenca: ['imprevisto.doencaCurto', 'Doença rara'],
    infarto: ['imprevisto.infartoCurto', 'Infarto em campo'],
    assalto: ['imprevisto.assaltoCurto', 'Assalto'],
    sequestro: ['imprevisto.sequestroCurto', 'Sequestro'],
    banido: ['fim.banidoTitulo', 'Banido do futebol']
  };
  const par = mapa[im?.tipo];
  return par ? _resTr(par[0], par[1]) : (im?.titulo || '');
}
function _resMarcoNome(m) {
  if (!m) return '';
  if (typeof CATALOGO_FINANCAS !== 'undefined' && typeof tFinanca === 'function') {
    const item = CATALOGO_FINANCAS.find(x => x.id === m.id || x.nome === m.nome);
    if (item) return tFinanca(item).nome || m.nome;
  }
  return m.nome || '';
}
