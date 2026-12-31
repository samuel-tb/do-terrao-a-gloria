// ===== UI: MODAL DE ZOEIRA & BASTIDORES (PAGODE, VESTIÁRIO, EMPRESÁRIO 171 & CPI) =====

function _zbUiEsc(s) {
  if (typeof esc === 'function') return esc(s);
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function _zbUiTr(chave, fallback, vars) {
  if (typeof t === 'function') {
    const r = t(chave, vars);
    if (r && r !== chave) return r;
  }
  const base = fallback != null ? String(fallback) : String(chave || '');
  if (!vars) return base;
  return base.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : ''));
}

function _zbUiFechar(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function _zbUiRefrescar() {
  if (typeof salvar === 'function') { try { salvar(); } catch (_) {} }
  if (typeof desenhar === 'function') { try { desenhar(false); } catch (_) {} }
}

function _zbUiRenderDeltas(deltas = []) {
  return deltas.map(d => {
    if (d.textoDireto) {
      const cls = d.valor >= 0 ? 'nov-pos' : 'nov-neg';
      return `<span class="nov-delta ${cls}">${_zbUiEsc(d.label)}</span>`;
    }
    if (d.valor == null) {
      const cls = d.neg ? 'nov-neg' : 'nov-pos';
      return `<span class="nov-delta ${cls}">${_zbUiEsc(d.label)}</span>`;
    }
    const positivo = d.inverso ? d.valor < 0 : d.valor > 0;
    const cls = positivo ? 'nov-pos' : 'nov-neg';
    const sinal = d.valor > 0 ? '+' : '';
    return `<span class="nov-delta ${cls}">${_zbUiEsc(d.label)} ${sinal}${d.valor}</span>`;
  }).join('');
}

function _zbUiBadgeCapitao(op, ehCapitao) {
  if (!op.capitaoEspecial) return '';
  if (ehCapitao) return `<span class="nov-cap-badge">${_zbUiEsc(_zbUiTr('zb.ui.capBadge', 'CAPITÃO'))}</span>`;
  return `<span class="nov-cap-badge off">${_zbUiEsc(_zbUiTr('zb.ui.semBracadeira', 'Sem braçadeira'))}</span>`;
}

function abrirModalBastidores(ev, onFechar) {
  if (!ev || typeof document === 'undefined') return false;
  const modalId = 'modal-bastidores-zoeira';
  _zbUiFechar(modalId);

  const vars = ev.vars || {};
  const cat = ev.catInfo || {
    id: ev.categoria || '',
    nome: ev.categoria || _zbUiTr('zb.cat.padrao', 'Bastidores'),
    cracha: _zbUiTr('zb.cat.crachaPadrao', 'BASTIDORES'),
    icone: '',
    cor: '#c98f06'
  };
  const cor = cat.cor || '#c98f06';
  const catNome = cat.id ? _zbUiTr(`zb.cat.${cat.id}.nome`, cat.nome) : _zbUiTr(cat.nome, _zbUiTr('zb.cat.padrao', 'Bastidores'));
  const catCracha = cat.id ? _zbUiTr(`zb.cat.${cat.id}.cracha`, cat.cracha) : _zbUiTr(cat.cracha, _zbUiTr('zb.cat.crachaPadrao', 'BASTIDORES'));
  const titulo = ev.tituloKey ? _zbUiTr(ev.tituloKey, ev.titulo, vars) : (ev.titulo || _zbUiTr('zb.cat.padrao', 'Bastidores'));
  const quem = ev.quemKey ? _zbUiTr(ev.quemKey, ev.quem, vars) : (ev.quem || '');
  const textoEv = ev.textoKey ? _zbUiTr(ev.textoKey, ev.texto, vars) : (ev.texto || '');

  const back = document.createElement('div');
  back.id = modalId;
  back.className = 'nov-modal-backdrop';
  back.setAttribute('role', 'dialog');
  back.setAttribute('aria-modal', 'true');
  back.setAttribute('aria-label', titulo);

  const opcoesHtml = (ev.opcoes || []).map((op, i) => {
    const tom = op.tom || (i === 0 ? 'marrento' : 'humilde');
    const destaqueCap = op.capitaoAtivo ? ' cap-destaque' : '';
    const rotulo = op.rotuloKey ? _zbUiTr(op.rotuloKey, op.rotulo, vars) : op.rotulo;
    const dica = op.dicaKey ? _zbUiTr(op.dicaKey, op.dica, vars) : (op.dica || '');
    return `
      <button type="button" class="nov-btn-opcao ${tom}${destaqueCap}" data-zb-op="${i}">
        <div class="nov-opcao-cab">
          <b>${_zbUiEsc(rotulo)} ${_zbUiBadgeCapitao(op, ev.ehCapitao)}</b>
          <small>${_zbUiEsc(dica)}</small>
        </div>
      </button>
    `;
  }).join('');

  back.innerHTML = `
    <div class="nov-modal nov-bastidores-modal" style="border-top-color:${_zbUiEsc(cor)}">
      <div class="nov-modal-cab">
        <div>
          <span class="nov-cracha" style="color:${_zbUiEsc(cor)}">${_zbUiEsc(catCracha)}</span>
          <h2>${_zbUiEsc(titulo)}</h2>
        </div>
        <span class="nov-bastidores-tag" style="border-color:${_zbUiEsc(cor)};color:${_zbUiEsc(cor)}">${_zbUiEsc(catNome)}</span>
      </div>

      ${quem ? `<div class="nov-bancada-meta"><span class="nov-reporter-badge"><b>${_zbUiEsc(quem)}</b></span></div>` : ''}

      <blockquote class="nov-pergunta-box" style="border-left-color:${_zbUiEsc(cor)}">${_zbUiEsc(textoEv)}</blockquote>

      <div class="nov-bastidores-acoes" id="zb-opcoes">
        ${opcoesHtml}
      </div>

      <div class="nov-feedback" id="zb-feedback" hidden></div>
    </div>
  `;

  let escolhido = false;
  let resultadoFinal = null;

  const concluir = () => {
    _zbUiFechar(modalId);
    if (typeof onFechar === 'function') onFechar(resultadoFinal);
  };

  back.addEventListener('click', eClick => {
    if (escolhido && (eClick.target === back || eClick.target.closest('[data-zb-fechar]'))) {
      concluir();
      return;
    }

    const btn = eClick.target.closest('[data-zb-op]');
    if (!btn || escolhido) return;
    escolhido = true;

    const idx = Number(btn.getAttribute('data-zb-op'));
    const texto = typeof aplicarEscolhaBastidores === 'function'
      ? aplicarEscolhaBastidores(ev, idx, typeof E !== 'undefined' ? E : undefined)
      : _zbUiTr('zb.ui.decisaoReg', 'Decisão registrada.');
    const det = ev._ultimoResultado || {
      texto, deltas: [], selo: _zbUiTr('zb.cat.crachaPadrao', 'BASTIDORES'), rotulo: ''
    };
    resultadoFinal = { idx, texto, ...det };

    const opBox = back.querySelector('#zb-opcoes');
    const fb = back.querySelector('#zb-feedback');
    if (opBox) opBox.hidden = true;
    if (fb) {
      fb.hidden = false;
      fb.innerHTML = `
        <div class="nov-feedback-cab">
          <span class="nov-selo-live">${_zbUiEsc(det.selo || _zbUiTr('zb.cat.crachaPadrao', 'BASTIDORES'))}</span>
          <strong>${_zbUiEsc(det.rotulo || _zbUiTr('zb.ui.decisaoTomada', 'Decisão tomada'))}</strong>
        </div>
        <p class="nov-feedback-frase">${_zbUiEsc(texto)}</p>
        ${det.deltas && det.deltas.length ? `<div class="nov-deltas">${_zbUiRenderDeltas(det.deltas)}</div>` : ''}
        <div class="nov-modal-acoes">
          <button type="button" class="btn-primario" data-zb-fechar="1">${_zbUiEsc(_zbUiTr('novc.continuar', 'Continuar'))}</button>
        </div>
      `;
    }
    _zbUiRefrescar();
  });

  document.body.appendChild(back);
  return true;
}
