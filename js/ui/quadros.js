// ===== UI: QUADROS DE COMPETIÇÕES (TABELAS, GRUPOS E CHAVEAMENTOS) =====
const _quadrosAba = Object.create(null);
const _quadrosCache = Object.create(null);

function _qInterp(txt, vars) {
  if (!vars || typeof txt !== 'string') return txt;
  return txt.replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`));
}
function _qTr(chave, fallback, vars) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  return _qInterp(fallback || chave, vars);
}
function _qComp(nome) {
  if (!nome) return '';
  if (typeof _resComp === 'function') return _resComp(nome);
  if (typeof tCompeticao === 'function') return tCompeticao(nome);
  return String(nome);
}
function _qPais(idOuNome) {
  if (!idOuNome) return '';
  if (typeof tPais === 'function') {
    const tr = tPais(idOuNome);
    if (tr && tr !== idOuNome) return tr;
  }
  if (typeof SELECOES !== 'undefined' && SELECOES[idOuNome] && typeof lerSelecao === 'function') {
    return lerSelecao(idOuNome).nome || idOuNome;
  }
  return String(idOuNome);
}
function _qNomeTime(item, ehSel) {
  if (!item) return _qTr('quadros.aDefinir', 'A definir');
  const id = item.id || '';
  if (ehSel || (typeof SELECOES !== 'undefined' && SELECOES[id])) {
    if (typeof SELECOES !== 'undefined' && SELECOES[id]) return _qPais(id) || item.nome || id;
    if (/^z-/.test(id) && typeof obterInfoIdioma === 'function') {
      try { return new Intl.DisplayNames([obterInfoIdioma().locale], { type: 'region' }).of(id.slice(2)) || item.nome || id; }
      catch { /* fallback */ }
    }
    if (item.nome) return _qPais(item.nome) || item.nome;
  }
  return item.nome || id || _qTr('quadros.aDefinir', 'A definir');
}
function _qBandeira(item) {
  if (!item) return '';
  const id = typeof item === 'string' ? item : item.id;
  if (typeof bandeiraSel === 'function') return bandeiraSel(id || item);
  const ehConv = id && typeof selecaoConvidada === 'function' && !!selecaoConvidada(id);
  const ehSel = id && ((typeof SELECOES !== 'undefined' && SELECOES[id]) || ehConv || (typeof IMAGENS !== 'undefined' && IMAGENS.bandeiras?.[id]));
  if (ehSel && typeof bandeira === 'function') return bandeira(id);
  if (typeof _resBandeiraSelecao === 'function') return _resBandeiraSelecao(item);
  return '';
}
function _qEscudo(item) {
  if (!item) return '';
  if (typeof escudo === 'function') return escudo(item);
  const id = typeof item === 'string' ? item : item.id;
  const nome = typeof item === 'string' ? item : (item.nome || '');
  const c = (id && typeof E !== 'undefined' && E?.clubes?.[id])
    || (id && typeof clubeExtra === 'function' && clubeExtra(id))
    || (id && typeof clubeExtraEstadual === 'function' && clubeExtraEstadual(id))
    || (nome && typeof resolverClubeVisual === 'function' && resolverClubeVisual(nome, false));
  if (c && typeof distintivo === 'function') return distintivo(c, 'escudo-inline');
  if (nome && typeof escudoInline === 'function') return escudoInline(nome);
  return '';
}
function _qIcone(item, ehSel) {
  if (!item) return '';
  if (ehSel || (item.id && typeof SELECOES !== 'undefined' && SELECOES[item.id])) {
    return _qBandeira(item);
  }
  return _qEscudo(item);
}
function _qId(q, idx) {
  return String(q?.id || q?.nome || q?.comp || idx);
}
function _qStatusInfo(q) {
  const raw = String(q?.status || '').trim();
  const norm = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (!raw) return null;
  if (norm === 'campeao' || norm === 'titulo') return { cls: 'st-ouro', txt: _qTr('quadros.campeao', 'Campeão') };
  if (['andamento', 'em_andamento', 'em andamento', 'ativo', 'jogando', 'vivo', 'parcial'].includes(norm)) {
    return { cls: 'st-vivo', txt: _qTr('quadros.emAndamento', 'Em andamento') };
  }
  if (['encerrado', 'encerrada', 'fim', 'finalizado', 'finalizada', 'concluido'].includes(norm)) {
    return { cls: '', txt: _qTr('quadros.encerrado', 'Encerrado') };
  }
  if (['nao_iniciado', 'aguardando', 'pendente'].includes(norm)) {
    return { cls: '', txt: _qTr('quadros.naoIniciado', 'A iniciar') };
  }
  return { cls: '', txt: typeof tFase === 'function' ? tFase(raw) : raw };
}
function _qZonaNorm(z) {
  if (!z) return '';
  const k = String(z).replace(/^z-/, '').trim();
  const mapa = {
    camp: 'camp', campeao: 'camp', titulo: 'camp',
    contiA: 'contiA', contiB: 'contiB', contiC: 'contiC',
    classif: 'classif', avanca: 'classif', mata: 'classif', cls: 'classif',
    sobe: 'sobe', acesso: 'sobe',
    cai: 'cai', rebaixamento: 'cai', rebaixado: 'cai'
  };
  return mapa[k] || '';
}

function _qContextoLiga(q) {
  if (!q) return { paisId: null, pais: null, div: null, confId: null, conf: null };
  let paisId = q.pais && typeof PAISES !== 'undefined' && PAISES[q.pais] ? q.pais : null;
  let div = typeof q.div === 'number' ? q.div : null;
  const nomeLiga = String(q.nome || q.comp || '').trim();

  if ((!paisId || div == null) && nomeLiga && typeof PAISES !== 'undefined') {
    for (const [cod, p] of Object.entries(PAISES)) {
      const idx = (p.ligas || []).findIndex(l => l.nome === nomeLiga);
      if (idx >= 0) {
        if (!paisId) paisId = cod;
        if (div == null) div = idx;
        break;
      }
    }
  }
  if (!paisId && Array.isArray(q.tabela) && typeof E !== 'undefined' && E?.clubes) {
    for (const row of q.tabela) {
      const cl = row?.id && E.clubes[row.id];
      if (cl?.pais && typeof PAISES !== 'undefined' && PAISES[cl.pais]) {
        paisId = cl.pais;
        if (div == null && typeof cl.div === 'number') div = cl.div;
        break;
      }
    }
  }
  const pais = paisId && typeof PAISES !== 'undefined' ? PAISES[paisId] : null;
  const confId = (q.conf && typeof CONTINENTAIS !== 'undefined' && CONTINENTAIS[q.conf])
    ? q.conf
    : (pais?.conf || null);
  const conf = confId && typeof CONTINENTAIS !== 'undefined' ? (CONTINENTAIS[confId] || null) : null;
  return { paisId, pais, div, confId, conf };
}

function _qZonaValida(z, ctx, q) {
  if (!z) return '';
  if (z === 'contiA' || z === 'contiB' || z === 'contiC') {
    const nv = z.slice(5);
    const idx = { A: 0, B: 1, C: 2 }[nv];
    if (ctx.div != null && ctx.div > 0) return '';
    if (ctx.pais && !(ctx.pais.vagas?.[idx] > 0)) return '';
    if (ctx.conf && !ctx.conf[nv]) return '';
    if (!ctx.conf && (q?.tipo === 'liga' || !q?.tipo)) return '';
  }
  return z;
}

function _qRotuloZona(z, ctx, zonasUsadas) {
  if (z === 'contiA' || z === 'contiB' || z === 'contiC') {
    const nv = z.slice(5);
    const nomeComp = ctx.conf?.[nv];
    if (nomeComp) return _qComp(nomeComp);
    return '';
  }
  if (z === 'camp') {
    const base = _qTr('quadros.zona.camp', _qTr('resultado.campeao', 'Campeão'));
    if (ctx.div === 0 && ctx.pais?.vagas?.[0] === 1 && ctx.conf?.A && !zonasUsadas.includes('contiA')) {
      return `${base} · ${_qComp(ctx.conf.A)}`;
    }
    return base;
  }
  if (z === 'sobe') return _qTr('quadros.zona.sobe', _qTr('resultado.acesso', 'Acesso'));
  if (z === 'cai') return _qTr('quadros.zona.cai', _qTr('resultado.rebaixamento', 'Rebaixamento'));
  if (z === 'classif') return _qTr('quadros.zona.classif', 'Avança ao mata-mata');
  return _qTr('quadros.zona.' + z, z);
}

function _qRenderTabela(q) {
  const linhas = Array.isArray(q.tabela) ? q.tabela : [];
  if (!linhas.length) return `<p class="quadro-vazio">${esc(_qTr('quadros.semJogos', 'Nenhum jogo disputado até o momento.'))}</p>`;
  const ehSel = !!q.bandeira;
  const ctxLiga = _qContextoLiga(q);
  const temVED = linhas.some(l => l.v != null || l.e != null || l.d != null);
  const temGols = linhas.some(l => l.gp != null || l.gc != null);
  const temSG = linhas.some(l => l.sg != null || (l.gp != null && l.gc != null));
  const voce = esc(_qTr('quadros.voce', 'Você'));
  const zonasUsadas = [];

  const corpo = linhas.map((l, idx) => {
    const z = _qZonaValida(_qZonaNorm(l.zona), ctxLiga, q);
    if (z && !zonasUsadas.includes(z)) zonasUsadas.push(z);
    const pts = l.pts ?? l.p ?? 0;
    const j = l.j ?? '-';
    const sgVal = l.sg != null ? Number(l.sg) : (l.gp != null && l.gc != null ? Number(l.gp) - Number(l.gc) : null);
    const sgCls = sgVal > 0 ? ' sg-pos' : sgVal < 0 ? ' sg-neg' : '';
    const sgTxt = sgVal == null ? '-' : `${sgVal > 0 ? '+' : ''}${sgVal}`;
    const cls = `${z ? `z-${z}` : ''}${l.eu ? ' eu' : ''}`.trim();
    return `<tr${cls ? ` class="${cls}"` : ''}>
      <td class="col-pos">${idx + 1}</td>
      <td class="col-clube"><span class="clube-linha">${_qIcone(l, ehSel)}<span>${esc(_qNomeTime(l, ehSel))}</span>${l.eu ? `<span class="eu-tag">${voce}</span>` : ''}</span></td>
      <td class="col-num col-pts">${pts}</td>
      <td class="col-num">${j}</td>
      ${temVED ? `<td class="col-num">${l.v ?? 0}</td><td class="col-num">${l.e ?? 0}</td><td class="col-num">${l.d ?? 0}</td>` : ''}
      ${temGols ? `<td class="col-num">${l.gp ?? 0}</td><td class="col-num">${l.gc ?? 0}</td>` : ''}
      ${temSG ? `<td class="col-num${sgCls}" dir="ltr">${sgTxt}</td>` : ''}
    </tr>`;
  }).join('');

  const lgCls = { camp: 'lg-camp', classif: 'lg-sobe', contiA: 'lg-sobe', contiB: 'lg-contiB', contiC: 'lg-contiC', sobe: 'lg-sobe', cai: 'lg-cai' };
  const itensLegenda = zonasUsadas
    .map(z => ({ z, txt: _qRotuloZona(z, ctxLiga, zonasUsadas) }))
    .filter(item => item.txt);
  const legenda = itensLegenda.length
    ? `<div class="classif-legenda">${itensLegenda.map(({ z, txt }) => `<span><i class="${lgCls[z] || 'lg-sobe'}"></i>${esc(txt)}</span>`).join('')}</div>`
    : '';

  return `<div class="tabela-wrap quadro-tabela-wrap">
    <table class="tabela-quadro">
      <thead><tr>
        <th class="col-pos">${esc(_qTr('quadros.col.pos', '#'))}</th>
        <th class="col-clube">${esc(ehSel ? _qTr('quadros.col.selecao', 'Seleção') : _qTr('quadros.col.clube', 'Clube'))}</th>
        <th class="col-num"><abbr title="${esc(_qTr('quadros.col.ptsTit', 'Pontos'))}">${esc(_qTr('quadros.col.pts', 'PTS'))}</abbr></th>
        <th class="col-num"><abbr title="${esc(_qTr('quadros.col.jTit', 'Jogos'))}">${esc(_qTr('quadros.col.j', 'J'))}</abbr></th>
        ${temVED ? `
          <th class="col-num"><abbr title="${esc(_qTr('quadros.col.vTit', 'Vitórias'))}">${esc(_qTr('quadros.col.v', 'V'))}</abbr></th>
          <th class="col-num"><abbr title="${esc(_qTr('quadros.col.eTit', 'Empates'))}">${esc(_qTr('quadros.col.e', 'E'))}</abbr></th>
          <th class="col-num"><abbr title="${esc(_qTr('quadros.col.dTit', 'Derrotas'))}">${esc(_qTr('quadros.col.d', 'D'))}</abbr></th>` : ''}
        ${temGols ? `
          <th class="col-num"><abbr title="${esc(_qTr('quadros.col.gpTit', 'Gols pró'))}">${esc(_qTr('quadros.col.gp', 'GP'))}</abbr></th>
          <th class="col-num"><abbr title="${esc(_qTr('quadros.col.gcTit', 'Gols contra'))}">${esc(_qTr('quadros.col.gc', 'GC'))}</abbr></th>` : ''}
        ${temSG ? `<th class="col-num"><abbr title="${esc(_qTr('quadros.col.sgTit', 'Saldo de gols'))}">${esc(_qTr('quadros.col.sg', 'SG'))}</abbr></th>` : ''}
      </tr></thead>
      <tbody>${corpo}</tbody>
    </table>
  </div>${legenda}`;
}

function renderQuadroConteudo(q, escopo = 'padrao') {
  if (!q) return `<p class="quadro-vazio">${esc(_qTr('quadros.semDados', 'Tabelas e chaves detalhadas não estão disponíveis para este registro.'))}</p>`;
  const ehSel = !!q.bandeira;
  const st = _qStatusInfo(q);
  const campHtml = q.campeao
    ? `<span class="quadro-campeao-pill">${_qIcone(q.campeao, ehSel)}<span>${esc(_qTr('quadros.campeaoDe', 'Campeão: {nome}', { nome: _qNomeTime(q.campeao, ehSel) }))}</span>${q.campeao.eu ? `<span class="eu-tag">${esc(_qTr('quadros.voce', 'Você'))}</span>` : ''}</span>`
    : '';
  const cab = `<div class="quadro-cab">
    <div class="quadro-cab-tit">${trofeuInline(q.comp || q.nome)}<h4>${esc(_qComp(q.nome || q.comp))}</h4></div>
    <div class="quadro-cab-meta">${campHtml}${st && !q.campeao ? `<span class="quadro-status ${st.cls}">${esc(st.txt)}</span>` : ''}</div>
  </div>`;

  const tipo = q.tipo || (Array.isArray(q.grupos) && q.grupos.length ? 'mundial' : q.tabela?.length && q.fases?.length ? 'grupo_mata' : q.fases?.length ? 'mata' : 'liga');
  if (tipo === 'mundial' || (Array.isArray(q.grupos) && q.grupos.length)) {
    return `${cab}${_qRenderMundial(q, escopo)}`;
  }
  if (tipo === 'grupo_mata') {
    const temTab = Array.isArray(q.tabela) && q.tabela.length > 0;
    const temFases = Array.isArray(q.fases) && q.fases.length > 0;
    if (!temTab && !temFases) return `${cab}<p class="quadro-vazio">${esc(_qTr('quadros.semJogos', 'Nenhum jogo disputado até o momento.'))}</p>`;
    return `${cab}
      ${temTab ? `<h5 class="quadro-subtitulo">${esc(_qTr('quadros.faseGrupos', 'Fase de grupos'))}</h5>${_qRenderTabela(q)}` : ''}
      ${temFases ? `<h5 class="quadro-subtitulo">${esc(_qTr('quadros.mataMata', 'Mata-mata'))}</h5>${_qRenderChave(q, false)}` : ''}`;
  }
  if (tipo === 'mata' || tipo === 'duelo') return `${cab}${_qRenderChave(q, tipo === 'duelo')}`;
  return `${cab}${_qRenderTabela(q)}`;
}

function renderPainelQuadros(quadros, opts = {}) {
  const lista = Array.isArray(quadros) ? quadros.filter(Boolean) : [];
  if (!lista.length) {
    if (opts.fallbackHtml) return opts.fallbackHtml;
    if (opts.ocultarSeVazio) return '';
    return `<div class="bloco-sub"><p class="quadro-vazio">${esc(opts.vazioMensagem || _qTr('quadros.semDados', 'Tabelas e chaves detalhadas não estão disponíveis para este registro.'))}</p></div>`;
  }

  const escopo = String(opts.escopo || 'padrao');
  _quadrosCache[escopo] = { lista, opts };

  let ativaId = _quadrosAba[escopo] || opts.inicialId || _qId(lista[0], 0);
  let idxAtivo = lista.findIndex((q, i) => _qId(q, i) === ativaId);
  if (idxAtivo < 0) {
    idxAtivo = 0;
    ativaId = _qId(lista[0], 0);
  }
  _quadrosAba[escopo] = ativaId;

  const abasHtml = lista.map((q, i) => {
    const qid = _qId(q, i);
    const on = i === idxAtivo;
    const ico = trofeuInline(q.comp || q.nome) || (q.bandeira && q.campeao ? _qBandeira(q.campeao) : '');
    const st = _qStatusInfo(q);
    const dot = q.campeao?.eu ? '<i class="quadro-aba-dot ouro" aria-hidden="true"></i>'
      : st?.cls === 'st-vivo' ? '<i class="quadro-aba-dot vivo" aria-hidden="true"></i>' : '';
    return `<button type="button" role="tab" class="quadro-aba${on ? ' on' : ''}" data-a="quadroAba" data-v="${esc(escopo)}::${esc(qid)}" aria-selected="${on}">${ico}<span>${esc(_qComp(q.nome || q.comp))}</span>${dot}</button>`;
  }).join('');

  const titulo = opts.titulo || _qTr('quadros.titulo', 'Tabelas e Chaves');
  const countTxt = lista.length === 1
    ? _qTr('quadros.compCount1', '1 competição')
    : _qTr('quadros.compCount', '{n} competições', { n: lista.length });
  const abertoAttr = opts.aberto === false ? '' : ' open';
  const clsExtra = opts.estilo === 'sanfona' ? ' quadros-sanfona' : '';

  return `<details class="quadros-painel${clsExtra}" data-quadros-escopo="${esc(escopo)}"${abertoAttr}>
    <summary><h3>${esc(titulo)}</h3><small>${esc(countTxt)}</small></summary>
    <div class="quadros-miolo">
      ${lista.length > 1 ? `<div class="quadros-abas" role="tablist" aria-label="${esc(_qTr('quadros.abasAria', 'Competições disponíveis'))}">${abasHtml}</div>` : ''}
      <div class="quadros-corpo" role="tabpanel">${renderQuadroConteudo(lista[idxAtivo], escopo)}</div>
    </div>
  </details>`;
}

if (typeof ACOES !== 'undefined') {
  ACOES.quadroAba = (v, btn) => {
    const raw = String(v || '');
    const sep = raw.indexOf('::');
    if (sep < 0) return;
    const escopo = raw.slice(0, sep);
    const qid = raw.slice(sep + 2);
    _quadrosAba[escopo] = qid;
    const cache = _quadrosCache[escopo];
    const painel = btn?.closest?.('[data-quadros-escopo]');
    if (cache && painel) {
      const idx = cache.lista.findIndex((q, i) => _qId(q, i) === qid);
      const q = cache.lista[idx >= 0 ? idx : 0];
      const realId = _qId(q, idx >= 0 ? idx : 0);
      _quadrosAba[escopo] = realId;
      painel.querySelectorAll('.quadro-aba').forEach(ab => {
        const on = ab.dataset.v === `${escopo}::${realId}`;
        ab.classList.toggle('on', on);
        ab.setAttribute('aria-selected', String(on));
      });
      const corpo = painel.querySelector('.quadros-corpo');
      if (corpo) corpo.innerHTML = renderQuadroConteudo(q, escopo);
      return;
    }
    if (typeof desenhar === 'function') desenhar(false);
  };

  ACOES.quadroSubAba = (v, btn) => {
    const raw = String(v || '');
    const sep = raw.indexOf('::');
    if (sep < 0) return;
    const escopo = raw.slice(0, sep);
    const sub = raw.slice(sep + 2);
    if (typeof _quadrosSubAba !== 'undefined') _quadrosSubAba[`${escopo}::mundial`] = sub;
    const cache = _quadrosCache[escopo];
    const painel = btn?.closest?.('[data-quadros-escopo]');
    if (cache && painel) {
      const qid = _quadrosAba[escopo];
      const idx = cache.lista.findIndex((q, i) => _qId(q, i) === qid);
      const q = cache.lista[idx >= 0 ? idx : 0];
      const corpo = painel.querySelector('.quadros-corpo');
      if (corpo && q) corpo.innerHTML = renderQuadroConteudo(q, escopo);
      return;
    }
    if (typeof desenhar === 'function') desenhar(false);
  };
}
