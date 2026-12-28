// ===== TELAS: ABA DEDICADA DE REDE SOCIAL & ÍCONES DE NAVEGAÇÃO =====

const RS_ICO = {
  temporada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7l3 2.2-1.1 3.5h-3.8L9 9.2 12 7zM12 3v4M20.5 9.5L15 9.2M17.5 19.2l-3.6-6.5M6.5 19.2l3.6-6.5M3.5 9.5L9 9.2"/></svg>',
  financas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M14.8 9.2a2.6 2.6 0 0 0-2.6-2h-.6a2.3 2.3 0 0 0 0 4.6h.8a2.3 2.3 0 0 1 0 4.6h-.6a2.6 2.6 0 0 1-2.6-2M12 5.5v13"/></svg>',
  social: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
  carreira: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16M6 16v-5M12 16V8M18 16V5"/></svg>',
  trofeus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v6a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 15v4M8 20h8"/></svg>',
  verif: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 1.5l2.1 1.6 2.6-.3 1 2.4 2.3 1.3-.3 2.6 1.3 2.3-1.6 2.1.3 2.6-2.4 1-1.3 2.3-2.6-.3L10 20l-2.1-1.6-2.6.3-1-2.4-2.3-1.3.3-2.6L1 10.1l1.6-2.1-.3-2.6 2.4-1L6 2.1l2.6.3L10 1.5zm-1.1 11.4l4.7-4.7-1.1-1.1-3.6 3.6-1.6-1.6-1.1 1.1 2.7 2.7z"/></svg>',
  coracao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  repost: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
  resp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
};

const RS_SUBTIPO_CLS = {
  elogio: 'elogio', corneta: 'corneta', clube: 'clube',
  mercado: 'mercado', fofoca: 'fofoca', lei_do_ex: 'lei-ex'
};

function _rsEsc(s) {
  return typeof esc === 'function'
    ? esc(s)
    : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function _rsLang() {
  return typeof obterIdioma === 'function' ? obterIdioma() : 'pt-BR';
}

function _rsT(chave, vars, fallback) {
  if (typeof t === 'function') {
    const r = t(chave, vars);
    if (r && r !== chave) return r;
  }
  return fallback || chave;
}

function _rsSepDec(lang) {
  return (lang === 'en' || lang === 'ja' || lang === 'ar') ? '.' : ',';
}

function _rsNumCurto(n) {
  const lang = _rsLang();
  const v = Math.max(0, Math.round(Number(n) || 0));
  const suf = (typeof SUFIXOS_NUM !== 'undefined' && SUFIXOS_NUM[lang]) || { k: 'mil', m: 'mi' };
  const sep = _rsSepDec(lang);
  if (v >= 1000000) return `${(v / 1000000).toFixed(1).replace('.', sep)} ${suf.m}`;
  if (v >= 1000) return `${(v / 1000).toFixed(v >= 10000 ? 0 : 1).replace('.', sep)} ${suf.k}`;
  return String(v);
}

function _rsValorMercadoFmt(valorEurMi, lang, fallback) {
  if (!valorEurMi) return fallback || '';
  const suf = (typeof SUFIXOS_NUM !== 'undefined' && SUFIXOS_NUM[lang]) || { m: 'M' };
  if (lang === 'pt-BR') return valorEurMi >= 45 ? `€ ${valorEurMi} milhões` : `R$ ${valorEurMi * 5} milhões`;
  if (lang === 'pt-PT') return `€${valorEurMi}M`;
  if (lang === 'en') return `€${valorEurMi}M`;
  if (lang === 'ja') return `€${valorEurMi}M`;
  if (lang === 'ar') return `${valorEurMi} ${suf.m} €`;
  return `€${valorEurMi} ${suf.m}`;
}

function _rsIniciaisUi(nome) {
  const clean = String(nome || '?').trim();
  const partes = clean.split(/\s+/).filter(Boolean);
  if (!partes.length) return 'RS';
  if (partes.length === 1) return Array.from(partes[0]).slice(0, 2).join('').toUpperCase();
  return (Array.from(partes[0])[0] + Array.from(partes[partes.length - 1])[0]).toUpperCase();
}

function _rsContextoLoc(p) {
  if (!p.ctx) return p.contexto || '';
  const c = p.ctx;
  const anoTxt = typeof temporada === 'function' && c.pais && typeof PAISES !== 'undefined' && PAISES[c.pais]
    ? temporada(c.ano, c.pais)
    : String(c.ano || '');
  const compTrad = c.comp && typeof tCompeticao === 'function' ? tCompeticao(c.comp) : (c.comp || '');
  if (c.tipo === 'pre') return `${anoTxt} · ${_rsT('rs.ctx.pre', null, 'Pré-temporada')}`;
  if (c.tipo === 'meio') return `${anoTxt} · ${_rsT('rs.ctx.meio', null, 'Meio de temporada')}`;
  if (c.tipo === 'fim') return `${anoTxt} · ${_rsT('rs.ctx.fim', null, 'Fim de temporada')}`;
  if (c.tipo === 'lei_ex') return `${anoTxt} · ${_rsT('rs.ctx.lei_ex', null, 'Lei do Ex')}`;
  if (c.tipo === 'rodada' && c.rodada) {
    const rod = _rsT('rs.ctx.rodada', { n: c.rodada }, `Rodada ${c.rodada}`);
    return compTrad ? `${anoTxt} · ${rod} · ${compTrad}` : `${anoTxt} · ${rod}`;
  }
  const faseTrad = c.fase && typeof tFase === 'function' ? tFase(c.fase) : (c.fase || '');
  const extra = faseTrad && faseTrad !== compTrad ? `${faseTrad} · ${compTrad}` : (compTrad || faseTrad);
  return extra ? `${anoTxt} · ${extra}` : anoTxt;
}

function _rsResolverPost(p) {
  const lang = _rsLang();
  const sep = _rsSepDec(lang);

  let autor = p.autor, handle = p.handle, iniciais = p.iniciais || 'RS';
  if (p.perfilGrupo && typeof p.perfilIdx === 'number' && typeof RS_PERFIS_I18N !== 'undefined') {
    const grupo = RS_PERFIS_I18N[lang]?.[p.perfilGrupo] || RS_PERFIS_I18N['pt-BR']?.[p.perfilGrupo];
    if (grupo?.length) {
      const perf = grupo[p.perfilIdx % grupo.length];
      autor = perf.nome;
      handle = perf.handle;
      iniciais = _rsIniciaisUi(perf.nome);
    }
  }

  const rawVars = p.vars || {};
  const varsFmt = { ...rawVars };
  if (typeof rawVars.notaNum === 'number' && rawVars.notaNum > 0) {
    varsFmt.nota = rawVars.notaNum.toFixed(1).replace('.', sep);
  } else if (rawVars.nota && sep === '.') {
    varsFmt.nota = String(rawVars.nota).replace(',', '.');
  }
  if (rawVars.comp && typeof tCompeticao === 'function') {
    varsFmt.comp = tCompeticao(rawVars.comp);
  }
  if (rawVars.valorEurMi) {
    varsFmt.valor = _rsValorMercadoFmt(rawVars.valorEurMi, lang, rawVars.valor);
  }
  if (p.midia?.valorEurMi) {
    varsFmt.valorMidia = _rsValorMercadoFmt(p.midia.valorEurMi, lang, varsFmt.valor);
  }
  if (p.tplKey === 'resumo_clube_neutro') {
    varsFmt.fasePos = rawVars.pos
      ? _rsT('rs.ctx.posLiga', { pos: rawVars.pos }, `${rawVars.pos}º lugar na liga`)
      : _rsT('rs.ctx.tempCorrida', null, 'temporada corrida');
  }

  let texto = p.texto || '';
  if (p.tplKey && typeof RS_TEMPLATES_I18N !== 'undefined') {
    const lista = RS_TEMPLATES_I18N[lang]?.[p.tplKey] || RS_TEMPLATES_I18N['pt-BR']?.[p.tplKey];
    if (lista?.length) {
      const idx = typeof p.tplIdx === 'number' ? p.tplIdx % lista.length : 0;
      texto = String(lista[idx]).replace(/\{(\w+)\}/g, (_, k) => (varsFmt[k] != null ? String(varsFmt[k]) : ''));
    }
  }

  return { autor, handle, iniciais, texto, contexto: _rsContextoLoc(p), varsFmt };
}

function iconeAbaNav(k) {
  return RS_ICO[k] ? `<span class="aba-ico" aria-hidden="true">${RS_ICO[k]}</span>` : '';
}

function badgeRedeSocial(e = E) {
  if (!e || typeof garantirRedeSocial !== 'function') return '';
  const rs = garantirRedeSocial(e);
  if (!rs || !(rs.naoLidos > 0)) return '';
  return rs.naoLidos > 99 ? '99+' : String(rs.naoLidos);
}

function _rsCardPost(p, usadas = null) {
  const cls = RS_SUBTIPO_CLS[p.subtipo] || 'clube';
  const tagRotulo = _rsT(`rs.tag.${p.subtipo}`, null, p.subtipo || 'Clube');
  const res = _rsResolverPost(p);
  const midiaHtml = p.midia && typeof renderMidiaPostSocial === 'function'
    ? renderMidiaPostSocial(p.midia, res.varsFmt, res.contexto, p.id, usadas)
    : '';
  const verifTit = _rsT('rs.verificado', null, 'Verificado');
  const repTit = _rsT('rs.reposts', null, 'Reposts');
  const respTit = _rsT('rs.respostas', null, 'Respostas');

  return `<article class="rs-card rs-sub-${cls}${p.destaque ? ' rs-destaque' : ''}" data-post-id="${p.id}">
    <div class="rs-avatar" style="--av-cor:${_rsEsc(p.corAvatar || '#1656b8')}" aria-hidden="true">${_rsEsc(res.iniciais)}</div>
    <div class="rs-corpo">
      <div class="rs-cab">
        <div class="rs-autor-wrap">
          <b class="rs-autor">${_rsEsc(res.autor)}</b>
          ${p.verificado ? `<span class="rs-verif" title="${_rsEsc(verifTit)}" aria-label="${_rsEsc(verifTit)}">${RS_ICO.verif}</span>` : ''}
          <span class="rs-handle">${_rsEsc(res.handle)}</span>
        </div>
        <span class="rs-tag rs-tag-${cls}">${_rsEsc(tagRotulo)}</span>
      </div>
      ${res.contexto ? `<div class="rs-ctx">${_rsEsc(res.contexto)}</div>` : ''}
      <p class="rs-txt">${_rsEsc(res.texto)}</p>
      ${midiaHtml}
      <div class="rs-acoes">
        <button type="button" class="rs-acao rs-curtir${p.curtido ? ' ativo' : ''}" data-a="rsCurtir" data-v="${p.id}" aria-pressed="${!!p.curtido}">
          <span class="rs-acao-ico">${RS_ICO.coracao}</span>
          <span>${_rsNumCurto(p.curtidas)}</span>
        </button>
        <span class="rs-acao rs-stat" title="${_rsEsc(repTit)}"><span class="rs-acao-ico">${RS_ICO.repost}</span><span>${_rsNumCurto(p.reposts)}</span></span>
        <span class="rs-acao rs-stat" title="${_rsEsc(respTit)}"><span class="rs-acao-ico">${RS_ICO.resp}</span><span>${_rsNumCurto(p.respostas)}</span></span>
      </div>
    </div>
  </article>`;
}

function telaRedeSocial() {
  const rs = typeof garantirRedeSocial === 'function' ? garantirRedeSocial(E) : null;
  if (!rs) return '';
  if (typeof marcarRedeSocialLida === 'function') marcarRedeSocialLida(E);

  const posts = rs.posts || [];
  const filtro = rs.filtro || 'todos';
  const cont = {
    todos: posts.length,
    jogador: posts.filter(p => p.categoria === 'jogador').length,
    clube: posts.filter(p => p.categoria === 'clube').length,
    mundo: posts.filter(p => p.categoria === 'mundo').length
  };
  const visiveis = filtro === 'todos' ? posts : posts.filter(p => p.categoria === filtro);
  const c = typeof meuClube === 'function' ? meuClube() : E?.clubes?.[E?.clube];
  const filtros = [
    ['todos', _rsT('rs.filtro.todos', null, 'Tudo'), cont.todos],
    ['jogador', _rsT('rs.filtro.jogador', null, 'Sobre Você'), cont.jogador],
    ['clube', _rsT('rs.filtro.clube', null, 'Seu Time'), cont.clube],
    ['mundo', _rsT('rs.filtro.mundo', null, 'Mundo & Fofocas'), cont.mundo]
  ];

  return `<section class="painel-jogo rede-social">
    <div class="secao-topo rs-topo">
      <div>
        <span class="sub-etiqueta">${_rsEsc(_rsT('rs.subtitulo', null, 'Arquibancada · Imprensa · Bastidores'))}</span>
        <h2>${_rsEsc(_rsT('rs.titulo', null, 'Rede Social'))}</h2>
      </div>
      <div class="rs-resumo-pill">
        <span><b>${cont.todos}</b> ${_rsEsc(_rsT('rs.posts', null, 'posts'))}</span>
        ${c ? `<small>${_rsEsc(c.nome)}</small>` : ''}
      </div>
    </div>

    <div class="rs-filtros" role="tablist" aria-label="${_rsEsc(_rsT('rs.filtroAria', null, 'Filtrar publicações da rede social'))}">
      ${filtros.map(([k, rot, qtd]) => `<button type="button" role="tab" class="rs-filtro-btn${filtro === k ? ' on' : ''}" data-a="rsFiltro" data-v="${k}" aria-selected="${filtro === k}"><span>${_rsEsc(rot)}</span><i>${qtd}</i></button>`).join('')}
    </div>

    ${visiveis.length
      ? (() => { const usadas = {}; return `<div class="rs-feed" aria-live="polite">${visiveis.map(p => _rsCardPost(p, usadas)).join('')}</div>`; })()
      : `<div class="rs-vazio">${_rsEsc(_rsT('rs.vazio', null, 'Nenhuma publicação nessa categoria ainda.'))}</div>`}
  </section>`;
}

const _rsTimersMidia = new WeakMap();

function _rsPararMidia(fig, resetar = false) {
  const tmr = _rsTimersMidia.get(fig);
  if (tmr) {
    clearInterval(tmr);
    _rsTimersMidia.delete(fig);
  }
  fig.classList.remove('rs-m-tocando');
  if (resetar) {
    fig.dataset.prog = '0';
    const fill = fig.querySelector('.rs-m-vfill');
    if (fill) fill.style.width = '0%';
    const tempo = fig.querySelector('.rs-m-tempo');
    const dur = Math.max(4, Number(fig.dataset.dur) || 8);
    if (tempo) tempo.textContent = `0:00 / 0:${String(dur).padStart(2, '0')}`;
  }
}

function _rsAlternarMidia(el) {
  const fig = el?.closest?.('.rs-midia');
  if (!fig) return;
  if (fig.classList.contains('rs-m-tocando')) {
    _rsPararMidia(fig, false);
    return;
  }
  document.querySelectorAll('.rs-midia.rs-m-tocando').forEach(outra => _rsPararMidia(outra, false));
  const dur = Math.max(4, Number(fig.dataset.dur) || 8);
  let atual = Number(fig.dataset.prog) || 0;
  if (atual >= dur) atual = 0;
  fig.classList.add('rs-m-tocando');
  const fill = fig.querySelector('.rs-m-vfill');
  const tempo = fig.querySelector('.rs-m-tempo');
  const passo = 0.1;
  const atualizar = () => {
    if (!fig.isConnected) { _rsPararMidia(fig, false); return; }
    atual = Math.min(dur, +(atual + passo).toFixed(2));
    fig.dataset.prog = String(atual);
    if (fill) fill.style.width = `${(atual / dur) * 100}%`;
    if (tempo) tempo.textContent = `0:${String(Math.floor(atual)).padStart(2, '0')} / 0:${String(dur).padStart(2, '0')}`;
    if (atual >= dur) _rsPararMidia(fig, true);
  };
  atualizar();
  _rsTimersMidia.set(fig, setInterval(atualizar, 100));
}

if (typeof ACOES !== 'undefined') {
  ACOES.rsFiltro = v => {
    if (typeof filtrarRedeSocial === 'function') filtrarRedeSocial(E, v);
    if (typeof salvar === 'function') salvar();
    if (typeof desenhar === 'function') desenhar(false);
  };
  ACOES.rsCurtir = v => {
    if (typeof curtirPostSocial === 'function') curtirPostSocial(E, Number(v));
    if (typeof salvar === 'function') salvar();
    if (typeof desenhar === 'function') desenhar(false);
  };
  ACOES.rsTocarMidia = (_v, el) => _rsAlternarMidia(el);
}
