// ===== TELAS: ESCALAÇÃO E SUBSTITUIÇÕES (PRÉ-JOGO, AO VIVO E PÓS-JOGO) =====
// Expõe renderBotaoEscalacao, renderPainelEscalacao, abrirModalEscalacao,
// atualizarModalEscalacao e fecharModalEscalacao para uso em agenda.js e partida.js.

let _escModalState = null;
let _escModalEscFn = null;
let _escModalChave = '';

function _escT(chave, fallback, vars) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  if (!vars) return fallback || chave;
  return String(fallback || chave).replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`));
}

function _escHtml(s) {
  if (typeof esc === 'function') return esc(s);
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function _escPosTitulo(pos) {
  if (typeof tPosicao === 'function') return tPosicao(pos);
  if (typeof POSICOES !== 'undefined' && POSICOES[pos]?.nome) return POSICOES[pos].nome;
  return pos;
}

function _escPosSigla(pos) {
  if (!pos) return '';
  if (typeof tPos === 'function') return tPos(pos);
  return pos;
}

function _escEscudo(timeId, nomeTime) {
  if (!timeId && !nomeTime) return '';
  if (typeof escudoTime === 'function') return escudoTime({ id: timeId || '', nome: nomeTime || '' }, 'mini');
  return '';
}

function _escNomeExibicao(timeId, nomeTime) {
  if (typeof nomeTime === 'string' && typeof window !== 'undefined' && typeof window.nomeTime === 'function' && timeId) {
    return window.nomeTime({ id: timeId, nome: nomeTime });
  }
  return nomeTime || '';
}

function _escCompNome(nome) {
  if (!nome) return '';
  if (typeof _tempComp === 'function') return _tempComp(nome);
  return nome;
}

function _escCtxDetectado(escObj, minAtual, contexto) {
  if (contexto === 'prox' || contexto === 'vivo' || contexto === 'fim' || contexto === 'ultimo') return contexto;
  if (escObj?.prevista) return 'prox';
  const m = Number(minAtual) || 0;
  if (m > 0 && m < 90) return 'vivo';
  return 'fim';
}

function _escCtxRotulo(ctx) {
  const mapa = {
    prox: ['esc.ctx.prox', 'Próximo jogo'],
    vivo: ['esc.ctx.vivo', 'Ao vivo'],
    fim: ['esc.ctx.fim', 'Esta partida'],
    ultimo: ['esc.ctx.ultimo', 'Último jogo']
  };
  const par = mapa[ctx] || mapa.fim;
  return _escT(par[0], par[1]);
}

function _escFaseTag(ctx, minAtual) {
  if (ctx === 'prox') return _escT('esc.prevista', 'Escalação prevista');
  if (ctx === 'vivo') return `${_escT('esc.aoVivo', 'Escalação ao vivo')} · ${Math.min(90, Math.floor(Number(minAtual) || 0))}'`;
  if (ctx === 'ultimo') return _escT('esc.anterior', 'Escalação do jogo anterior');
  return _escT('esc.confirmada', 'Escalação da partida');
}

function _escPlacarCasaFora(reg, minAtual, aoVivo) {
  if (!reg) return '';
  if (aoVivo && typeof golsAte === 'function' && (Number(minAtual) || 0) < 90) {
    const g = golsAte(reg, 0, minAtual), s = golsAte(reg, 1, minAtual);
    return reg.casa ? `${g}–${s}` : `${s}–${g}`;
  }
  if (reg.gp == null || reg.gc == null) return '';
  const penTxt = reg.pen
    ? ` (${reg.casa ? `${reg.pen[0]}–${reg.pen[1]}` : `${reg.pen[1]}–${reg.pen[0]}`} ${typeof _vel === 'function' ? _vel('pen') : 'pên.'})`
    : '';
  return `${reg.casa ? `${reg.gp}–${reg.gc}` : `${reg.gc}–${reg.gp}`}${penTxt}`;
}

function _escMetaPartida(reg, opcoes = {}) {
  if (!reg) return { contexto: opcoes.contexto || 'fim', confronto: '', subtitulo: '' };
  const ctx = _escCtxDetectado(reg.escalacao, opcoes.minAtual, opcoes.contexto);
  const euObj = typeof meuTimeEm === 'function' ? meuTimeEm(reg) : { id: reg.escalacao?.timeId || '', nome: reg.escalacao?.nomeTime || '' };
  const advObj = reg.adv || { id: reg.escalacao?.adversario?.timeId || '', nome: reg.escalacao?.adversario?.nomeTime || '' };
  const [casa, fora] = reg.casa === false ? [advObj, euObj] : [euObj, advObj];
  const nCasa = _escNomeExibicao(casa.id, casa.nome);
  const nFora = _escNomeExibicao(fora.id, fora.nome);
  const placar = opcoes.comPlacar ? _escPlacarCasaFora(reg, opcoes.minAtual, ctx === 'vivo') : '';
  const confronto = nCasa && nFora ? (placar ? `${nCasa} ${placar} ${nFora}` : `${nCasa} × ${nFora}`) : _escCompNome(reg.nome);
  const partes = [];
  if (reg.nome) partes.push(_escCompNome(reg.nome));
  if (reg.rot && typeof rotuloRodada === 'function') partes.push(rotuloRodada(reg.rot));
  else if (!reg.neutro && typeof _vel === 'function' && reg.casa != null) partes.push(_vel(reg.casa ? 'casa' : 'fora'));
  return { contexto: ctx, confronto, subtitulo: partes.join(' · '), reg };
}

function _escDadosAba(escalacao, aba) {
  if (aba === 'adv' && escalacao?.adversario) return escalacao.adversario;
  return escalacao;
}

function _escSubsVisiveis(dados, minAtual) {
  const subs = Array.isArray(dados?.subs) ? dados.subs : [];
  const lim = Number(minAtual) || 0;
  if (lim <= 0) return [];
  return subs.filter(s => s.min <= lim).sort((a, b) => a.min - b.min);
}

function sincronizarGolsAssistido(reg) {
  if (!reg?.escalacao || !Array.isArray(reg.lances)) return;
  if (reg.escalacao._golsDeJogavel) return;
  if (typeof reconciliarLancesComEscalacao === 'function') reconciliarLancesComEscalacao(reg);
  const golsMeu = [], golsAdv = [];
  const nomeEu = typeof E !== 'undefined' && E?.j?.nome ? E.j.nome : '';
  const resNome = (escTime, num, nome, ehEu, min, semFb = false) => {
    if (typeof resolverAtletaEscalacao === 'function' && escTime?.titulares?.length) {
      return resolverAtletaEscalacao(escTime, { num, nome, ehUsuario: ehEu, min, semFallback: semFb }).nome;
    }
    return String(nome || '');
  };
  for (const l of reg.lances) {
    if (!l || l.t !== 'gol') continue;
    const escT = l.lado ? reg.escalacao.adversario : reg.escalacao;
    const autor = resNome(escT, l.autorNum, l.autor, !!(l.eu && !l.lado), l.m, false);
    const assistRaw = l.assist || (l.assEu ? nomeEu : '');
    const assist = assistRaw || l.assistNum ? resNome(escT, l.assistNum, assistRaw, !!(l.assEu && !l.lado), l.m, !l.assEu) : '';
    const item = { min: Math.max(0, Math.min(90, Math.floor(Number(l.m) || 0))), autor, assist: assist !== autor ? assist : '' };
    if (l.lado) golsAdv.push(item);
    else golsMeu.push(item);
  }
  reg.escalacao.golsEventos = golsMeu;
  if (reg.escalacao.adversario) reg.escalacao.adversario.golsEventos = golsAdv;
}

function _escStatsVisiveis(dados, minAtual, ctx) {
  const mapa = new Map();
  if (ctx === 'prox') return mapa;
  const lista = Array.isArray(dados?.golsEventos) ? dados.golsEventos : [];
  if (!lista.length) return mapa;
  const lim = Number(minAtual) || 0;
  const inc = (nome, campo) => {
    if (!nome) return;
    let cur = mapa.get(nome);
    if (!cur) { cur = { gols: 0, ass: 0 }; mapa.set(nome, cur); }
    cur[campo]++;
  };
  for (const g of lista) {
    if (!g || (Number(g.min) || 0) > lim) continue;
    if (g.autor) inc(g.autor, 'gols');
    if (g.assist) inc(g.assist, 'ass');
  }
  return mapa;
}

const _ESC_ICO_GOL = '<svg class="esc-stat-ico esc-stat-ico-gol" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="9.8" fill="none" stroke="currentColor" stroke-width="1.7"/><polygon points="12,8 15.8,10.76 14.35,15.24 9.65,15.24 8.2,10.76"/><path d="M12 8V5M15.8 10.76l2.86-.92M14.35 15.24l1.77 2.42M9.65 15.24l-1.77 2.42M8.2 10.76l-2.86-.92" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><path d="M12 5L8.33 2.91A9.8 9.8 0 0 1 15.67 2.91ZM18.66 9.84L19.51 5.7A9.8 9.8 0 0 1 21.78 12.68ZM16.12 17.66L20.31 17.19A9.8 9.8 0 0 1 14.37 21.51ZM7.88 17.66L9.63 21.51A9.8 9.8 0 0 1 3.69 17.19ZM5.34 9.84L2.22 12.68A9.8 9.8 0 0 1 4.49 5.7Z"/></svg>';
const _ESC_ICO_ASS = '<svg class="esc-stat-ico esc-stat-ico-ass" viewBox="0 0 24 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M2.4 3.6C3.6 5.4 5.8 5.4 7.8 3.8C9.8 4.4 12 7.8 15.4 9.4C18.6 10.2 22.4 10.6 22.4 13C22.4 14.2 21.6 14.8 20.4 14.8H3.2C2 14.8 1.6 14 1.6 12.6C1.6 9.8 1.8 6.4 2.4 3.6ZM8.6 12.6L10.3 7.6L11.7 8.4L10 12.6ZM11.6 12.6L13 9.1L14.4 9.8L13 12.6Z"/><rect x="3.4" y="14.4" width="2.1" height="3.8" rx=".7"/><rect x="7.4" y="14.4" width="2.1" height="3.8" rx=".7"/><rect x="13.5" y="14.4" width="2.1" height="3.8" rx=".7"/><rect x="17.5" y="14.4" width="2.1" height="3.8" rx=".7"/></svg>';

function _escRenderJogador(p, subOut, subIn, stats) {
  const cls = ['esc-jog'];
  if (p.ehUsuario) cls.push('eu');
  if (subOut) cls.push('saiu');
  if (subIn) cls.push('entrou');
  const posTitle = _escPosTitulo(p.pos);
  const badgeEu = p.ehUsuario ? `<span class="esc-eu-tag">${_escHtml(_escT('esc.voce', 'Você'))}</span>` : '';
  const golsN = stats?.gols || 0, assN = stats?.ass || 0;
  const badgeGol = golsN > 0
    ? `<span class="esc-stat-badge esc-stat-gol" title="${_escHtml(_escT('esc.golsTip', '{n} gol(s)', { n: golsN }))}">${_ESC_ICO_GOL}<span>${golsN}</span></span>`
    : '';
  const badgeAss = assN > 0
    ? `<span class="esc-stat-badge esc-stat-ass" title="${_escHtml(_escT('esc.assTip', '{n} assistência(s)', { n: assN }))}">${_ESC_ICO_ASS}<span>${assN}</span></span>`
    : '';
  const badgeStats = (badgeGol || badgeAss) ? `<span class="esc-stats">${badgeGol}${badgeAss}</span>` : '';
  const badgeOut = subOut
    ? `<span class="esc-sub-badge esc-sub-out" title="${_escHtml(_escT('esc.subLinha', "{min}' · Sai {sai}, entra {entra}", { min: subOut.min, sai: subOut.sai, entra: subOut.entra }))}"><i aria-hidden="true">↓</i>${subOut.min}' <small>${_escHtml(_escT('esc.subPara', 'por {nome}', { nome: subOut.entra }))}</small></span>`
    : '';
  const badgeIn = subIn
    ? `<span class="esc-sub-badge esc-sub-in" title="${_escHtml(_escT('esc.subLinha', "{min}' · Sai {sai}, entra {entra}", { min: subIn.min, sai: subIn.sai, entra: subIn.entra }))}"><i aria-hidden="true">↑</i>${subIn.min}' <small>${_escHtml(_escT('esc.subPara', 'por {nome}', { nome: subIn.sai }))}</small></span>`
    : '';
  return `<li class="${cls.join(' ')}">
    <span class="esc-num">${_escHtml(p.num ?? '–')}</span>
    <span class="esc-pos" title="${_escHtml(posTitle)}">${_escHtml(_escPosSigla(p.pos))}</span>
    <span class="esc-nome"><b>${_escHtml(p.nome)}</b>${badgeEu}</span>
    ${badgeStats}${badgeOut}${badgeIn}
  </li>`;
}

function _escRenderAusentes(ausentes) {
  if (!Array.isArray(ausentes) || !ausentes.length) return '';
  const itens = ausentes.map(a => {
    const mot = _escT('esc.motivo.' + (a.motivo || 'lesao'), a.motivo || 'Lesionado');
    const volta = a.restante != null
      ? (a.restante > 0 ? _escT('esc.voltaJogos', 'volta em {n} jogo(s)', { n: a.restante }) : _escT('esc.ultimoJogoFora', 'retorna no próximo jogo'))
      : '';
    const extra = [a.detalhe, volta].filter(Boolean).join(' · ');
    return `<li class="esc-ausente-item ${a.ehUsuario ? 'eu' : ''}">
      <span class="esc-pos" title="${_escHtml(_escPosTitulo(a.pos))}">${_escHtml(a.pos ? _escPosSigla(a.pos) : '–')}</span>
      <span class="esc-ausente-txt">
        <b>${_escHtml(a.nome)}${a.ehUsuario ? ` <span class="esc-eu-tag">${_escHtml(_escT('esc.voce', 'Você'))}</span>` : ''}</b>
        <small>${_escHtml(mot)}${extra ? ` · ${_escHtml(extra)}` : ''}</small>
      </span>
    </li>`;
  }).join('');
  return `<div class="esc-bloco esc-bloco-ausentes">
    <h4>${_escHtml(_escT('esc.ausentes', 'Ausentes'))}</h4>
    <ul class="esc-lista esc-lista-ausentes">${itens}</ul>
  </div>`;
}

function _escRenderTimeline(subsVisiveis, prevista, minAtual) {
  const vazio = prevista || (Number(minAtual) || 0) <= 0
    ? _escT('esc.preJogoHint', 'Escalação provável antes de a bola rolar.')
    : _escT('esc.semSubs', 'Nenhuma substituição até o momento.');
  const corpo = subsVisiveis.length
    ? `<ol class="esc-timeline">${subsVisiveis.map(s => `<li class="${s.ehUsuario ? 'eu' : ''}">
        <b class="esc-tl-min">${s.min}'</b>
        <span class="esc-tl-troca">
          <span class="esc-tl-in"><i aria-hidden="true">↑</i>${_escHtml(s.entra)}</span>
          <span class="esc-tl-out"><i aria-hidden="true">↓</i>${_escHtml(s.sai)}</span>
        </span>
      </li>`).join('')}</ol>`
    : `<p class="esc-vazio">${_escHtml(vazio)}</p>`;
  return `<div class="esc-bloco esc-bloco-subs">
    <h4>${_escHtml(_escT('esc.subs', 'Substituições'))}${subsVisiveis.length ? ` <small>(${subsVisiveis.length})</small>` : ''}</h4>
    ${corpo}
  </div>`;
}

function _escStatusResumo(escalacao, aba) {
  if (aba === 'adv' || !escalacao?.statusUsuario) return '';
  const st = escalacao.statusUsuario;
  const chave = st === 'titular' ? 'esc.status.titular' : st === 'banco' ? 'esc.status.banco' : 'esc.status.ausente';
  const cls = st === 'titular' ? 'ok' : st === 'banco' ? 'banco' : 'fora';
  return `<p class="esc-status-bar ${cls}">${_escHtml(_escT(chave, ''))}</p>`;
}

// ---------- API GLOBAL ----------
function renderBotaoEscalacao(idBtn = 'btn-escalacao', opcoes = {}) {
  const contexto = opcoes.contexto || '';
  const {
    texto = contexto ? _escT('esc.btn', 'Escalação') : _escT('esc.btnVer', 'Ver escalação'),
    etiqueta = contexto ? _escCtxRotulo(contexto) : '',
    subtexto = '',
    title = '',
    valor = 'auto',
    classe = 'btn-sec btn-escalacao'
  } = opcoes;
  const clsFinal = contexto ? `${classe} btn-esc-${contexto}` : classe;
  const idAttr = idBtn ? ` id="${_escHtml(idBtn)}"` : '';
  const titleAttr = title ? ` title="${_escHtml(title)}"` : '';
  const badge = etiqueta ? `<span class="esc-btn-badge esc-ctx-${_escHtml(contexto || 'fim')}">${_escHtml(etiqueta)}</span>` : '';
  const sub = subtexto ? `<small class="esc-btn-sub">${_escHtml(subtexto)}</small>` : '';
  return `<button type="button"${idAttr} class="${_escHtml(clsFinal)}" data-a="escalacao" data-v="${_escHtml(valor)}"${titleAttr}>${badge}<span class="esc-btn-label">${_escHtml(texto)}</span>${sub}</button>`;
}

function renderPainelEscalacao(escalacao, minAtual = 0, opcoes = {}) {
  if (!escalacao) return '';
  if (typeof garantirCamisasUnicasEscalacao === 'function') {
    const syncEu = escalacao.prevista && typeof obterCamisaJogador === 'function' && typeof E !== 'undefined' ? obterCamisaJogador(E) : null;
    garantirCamisasUnicasEscalacao(escalacao, syncEu ? { numUsuario: syncEu } : undefined);
  }
  const aba = opcoes.aba === 'adv' && escalacao.adversario ? 'adv' : 'meu';
  const mostrarAbas = opcoes.mostrarAbas !== false && !!escalacao.adversario;
  const dados = _escDadosAba(escalacao, aba);
  const subsVisiveis = _escSubsVisiveis(dados, minAtual);
  const mapaSaiu = new Map(subsVisiveis.map(s => [s.sai, s]));
  const mapaEntrou = new Map(subsVisiveis.map(s => [s.entra, s]));

  const ctx = _escCtxDetectado(escalacao, minAtual, opcoes.contexto);
  const ctxRot = _escCtxRotulo(ctx);
  const nomeExib = _escNomeExibicao(dados.timeId, dados.nomeTime);
  const escudo = _escEscudo(dados.timeId, dados.nomeTime);
  const formacao = dados.formacao || '4-3-3';
  const faseTag = _escFaseTag(ctx, minAtual);
  const confrontoMeta = opcoes.confronto ? `<span class="esc-cab-meta">${_escHtml(opcoes.confronto)}</span>` : '';

  const lblMeu = escalacao.ehSelecao
    ? _escT('esc.minhaSelecao', 'Minha seleção')
    : _escT('esc.meuTime', 'Meu time');
  const abasHtml = mostrarAbas
    ? `<div class="esc-abas" role="tablist">
        <button type="button" role="tab" class="esc-aba ${aba === 'meu' ? 'on' : ''}" data-esc-aba="meu" aria-selected="${aba === 'meu'}">${_escHtml(lblMeu)}</button>
        <button type="button" role="tab" class="esc-aba ${aba === 'adv' ? 'on' : ''}" data-esc-aba="adv" aria-selected="${aba === 'adv'}">${_escHtml(_escT('esc.adversario', 'Adversário'))}</button>
      </div>`
    : '';

  const mapaStats = _escStatsVisiveis(dados, minAtual, ctx);
  const titularesHtml = (dados.titulares || []).map(p => _escRenderJogador(p, mapaSaiu.get(p.nome), null, mapaStats.get(p.nome))).join('');
  const bancoHtml = (dados.banco || []).map(p => _escRenderJogador(p, null, mapaEntrou.get(p.nome), mapaStats.get(p.nome))).join('');

  const miolo = `<div class="esc-painel esc-ctx-${_escHtml(ctx)} ${opcoes.compacto ? 'compacto' : ''}">
    ${abasHtml}
    <div class="esc-cab">
      <div class="esc-cab-time">${escudo}<div><div class="esc-cab-topo"><b>${_escHtml(nomeExib)}</b><span class="esc-ctx-badge esc-ctx-${_escHtml(ctx)}">${_escHtml(ctxRot)}</span></div><span>${_escHtml(faseTag)}</span>${confrontoMeta}</div></div>
      <span class="esc-formacao">${_escHtml(_escT('esc.formacao', 'Formação {f}', { f: formacao }))}</span>
    </div>
    ${_escStatusResumo(escalacao, aba)}
    <div class="esc-grid">
      <div class="esc-bloco">
        <h4>${_escHtml(_escT('esc.titulares', 'Titulares (11)'))}</h4>
        <ul class="esc-lista">${titularesHtml}</ul>
      </div>
      <div class="esc-col-dir">
        <div class="esc-bloco">
          <h4>${_escHtml(_escT('esc.banco', 'Banco de reservas'))}</h4>
          <ul class="esc-lista esc-lista-banco">${bancoHtml}</ul>
        </div>
        ${_escRenderAusentes(dados.ausentes)}
        ${_escRenderTimeline(subsVisiveis, !!escalacao.prevista, minAtual)}
      </div>
    </div>
  </div>`;

  if (opcoes.expansivel) {
    const tituloSum = opcoes.titulo || _escT('esc.titulo', 'Escalação');
    return `<details class="esc-expansivel esc-ctx-${_escHtml(ctx)}"${opcoes.aberto ? ' open' : ''}><summary><span class="esc-sum-esq"><span class="esc-ctx-badge esc-ctx-${_escHtml(ctx)}">${_escHtml(ctxRot)}</span><b>${_escHtml(tituloSum)}</b></span><small>${_escHtml(formacao)}</small></summary>${miolo}</details>`;
  }
  return miolo;
}

function _escChaveRender(escObj, minAtual, aba, ctx = '', confronto = '') {
  const d = _escDadosAba(escObj, aba);
  const subs = _escSubsVisiveis(d, minAtual);
  const stats = _escStatsVisiveis(d, minAtual, ctx);
  let statsSig = 0;
  for (const s of stats.values()) statsSig += s.gols * 100 + s.ass;
  const minInt = Number(minAtual) > 0 && Number(minAtual) < 90 ? Math.floor(minAtual) : (Number(minAtual) >= 90 ? 99 : 0);
  const lang = typeof obterIdioma === 'function' ? obterIdioma() : '';
  return `${lang}|${ctx}|${aba}|${escObj?.timeId || ''}|${escObj?.prevista ? 1 : 0}|${minInt}|${subs.length}|${stats.size}:${statsSig}|${confronto}`;
}

function fecharModalEscalacao() {
  const modal = document.getElementById('escalacao-modal');
  if (modal) modal.remove();
  if (_escModalEscFn) {
    document.removeEventListener('keydown', _escModalEscFn);
    _escModalEscFn = null;
  }
  _escModalState = null;
  _escModalChave = '';
}

function atualizarModalEscalacao(escObj, minAtual) {
  const modal = document.getElementById('escalacao-modal');
  if (!modal || !escObj) return false;
  if (!_escModalState) _escModalState = { esc: escObj, minAtual: minAtual ?? 0, titulo: '', aba: 'meu', meta: {} };
  _escModalState.esc = escObj;
  if (minAtual !== undefined) _escModalState.minAtual = minAtual;
  if (_escModalState.aba === 'adv' && !escObj.adversario) _escModalState.aba = 'meu';

  const meta = _escModalState.meta || {};
  let ctx = _escCtxDetectado(escObj, _escModalState.minAtual, meta.contexto);
  if (meta.contexto === 'vivo' && (Number(_escModalState.minAtual) || 0) >= 90) ctx = 'fim';
  let confronto = meta.confronto || '';
  if (meta.reg && (meta.contexto === 'vivo' || ctx === 'vivo' || ctx === 'fim')) {
    confronto = _escMetaPartida(meta.reg, { contexto: ctx, comPlacar: true, minAtual: _escModalState.minAtual }).confronto;
  }

  const novaChave = _escChaveRender(_escModalState.esc, _escModalState.minAtual, _escModalState.aba, ctx, confronto);
  if (novaChave === _escModalChave) return false;
  _escModalChave = novaChave;

  const box = modal.querySelector('.esc-modal');
  if (box) box.className = `esc-modal esc-modal-ctx-${ctx}`;
  const badgeEl = modal.querySelector('#esc-modal-badge');
  if (badgeEl) {
    badgeEl.className = `esc-ctx-badge esc-ctx-${ctx}`;
    badgeEl.textContent = _escCtxRotulo(ctx);
  }
  const faseEl = modal.querySelector('#esc-modal-fase');
  if (faseEl) faseEl.textContent = _escFaseTag(ctx, _escModalState.minAtual);
  const titEl = modal.querySelector('#esc-modal-titulo');
  if (titEl && confronto) titEl.textContent = confronto;

  const corpo = modal.querySelector('#esc-modal-corpo');
  if (!corpo) return false;
  const scrollTop = corpo.scrollTop;
  corpo.innerHTML = renderPainelEscalacao(_escModalState.esc, _escModalState.minAtual, { aba: _escModalState.aba, contexto: ctx });
  corpo.scrollTop = scrollTop;
  return true;
}

function abrirModalEscalacao(escObj, minAtual = 0, titulo = '', meta = {}) {
  if (!escObj) return;
  fecharModalEscalacao();
  const ctx = _escCtxDetectado(escObj, minAtual, meta?.contexto);
  const faseTag = _escFaseTag(ctx, minAtual);
  const tituloFinal = meta?.confronto || titulo || faseTag;
  const subLinha = meta?.subtitulo || (meta?.confronto && titulo && titulo !== meta.confronto ? _escCompNome(titulo) : '');
  _escModalState = { esc: escObj, minAtual, titulo: tituloFinal, aba: 'meu', meta: { ...(meta || {}), contexto: ctx } };
  _escModalChave = _escChaveRender(escObj, minAtual, 'meu', ctx, meta?.confronto || '');

  const modal = document.createElement('div');
  modal.id = 'escalacao-modal';
  modal.className = 'esc-modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', _escT('esc.modalAria', 'Escalação e substituições da partida'));
  modal.innerHTML = `<div class="esc-modal esc-modal-ctx-${_escHtml(ctx)}">
    <div class="esc-modal-topo">
      <div class="esc-modal-head">
        <div class="esc-modal-kicker">
          <span class="esc-ctx-badge esc-ctx-${_escHtml(ctx)}" id="esc-modal-badge">${_escHtml(_escCtxRotulo(ctx))}</span>
          <span class="sub-etiqueta" id="esc-modal-fase">${_escHtml(faseTag)}</span>
        </div>
        <h2 id="esc-modal-titulo">${_escHtml(tituloFinal)}</h2>
        ${subLinha ? `<p class="esc-modal-sub" id="esc-modal-sub">${_escHtml(subLinha)}</p>` : ''}
      </div>
      <button type="button" class="btn-sec btn-fechar-modal" data-esc-fechar="1" aria-label="${_escHtml(_escT('esc.fechar', 'Fechar'))}">${_escHtml(_escT('esc.fechar', 'Fechar'))}</button>
    </div>
    <div class="esc-modal-corpo" id="esc-modal-corpo">${renderPainelEscalacao(escObj, minAtual, { aba: 'meu', contexto: ctx })}</div>
  </div>`;

  modal.addEventListener('click', ev => {
    if (ev.target === modal || ev.target.closest('[data-esc-fechar]')) {
      fecharModalEscalacao();
      return;
    }
    const tab = ev.target.closest('[data-esc-aba]');
    if (tab && _escModalState) {
      const novaAba = tab.dataset.escAba;
      if (novaAba && novaAba !== _escModalState.aba) {
        _escModalState.aba = novaAba;
        _escModalChave = '';
        atualizarModalEscalacao(_escModalState.esc, _escModalState.minAtual);
      }
    }
  });

  _escModalEscFn = ev => { if (ev.key === 'Escape') fecharModalEscalacao(); };
  document.addEventListener('keydown', _escModalEscFn);
  document.body.appendChild(modal);
}

if (typeof ACOES !== 'undefined') {
  ACOES.escalacao = v => {
    const ag = typeof E !== 'undefined' ? E?.agenda : null;
    if (!ag) return;
    if (v === 'vivo' || (v === 'auto' && ag.aoVivo?.r?.escalacao)) {
      const av = ag.aoVivo;
      if (av?.r?.escalacao) {
        if (av.tempo !== 'jogar') sincronizarGolsAssistido(av.r);
        const ctx = av.min >= 90 ? 'fim' : 'vivo';
        const meta = _escMetaPartida(av.r, { contexto: ctx, comPlacar: true, minAtual: av.min });
        abrirModalEscalacao(av.r.escalacao, av.min, _escCompNome(av.r.nome), meta);
      }
      return;
    }
    if (v === 'ultimo') {
      const ult = ag.hist?.[ag.hist.length - 1];
      if (ult?.escalacao) {
        sincronizarGolsAssistido(ult);
        const meta = _escMetaPartida(ult, { contexto: 'ultimo', comPlacar: true });
        abrirModalEscalacao(ult.escalacao, 99, _escCompNome(ult.nome), meta);
      }
      return;
    }
    const prox = ag.prox;
    if (prox && !prox.escalacao && typeof prepararEscalacaoProx === 'function') prepararEscalacaoProx(ag, prox);
    if (prox?.escalacao) {
      const meta = _escMetaPartida(prox, { contexto: 'prox', comPlacar: false });
      abrirModalEscalacao(prox.escalacao, 0, _escCompNome(prox.nome), meta);
    }
  };
}

if (typeof aoMudarIdioma === 'function') {
  aoMudarIdioma(() => {
    if (_escModalState && document.getElementById('escalacao-modal')) {
      _escModalChave = '';
      atualizarModalEscalacao(_escModalState.esc, _escModalState.minAtual);
    }
  });
}
