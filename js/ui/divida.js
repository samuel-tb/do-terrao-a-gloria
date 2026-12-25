// ===== TELAS: DÍVIDAS E AGIOTA (dentro da aba Finanças) =====
const _div = (chave, vars) => t('divida.' + chave, vars);

function blocoDivida() {
  const deve = dividaBanco(), ag = agiotaAtivo(), luto = E?.fin?.luto || [];
  if (!deve && !ag && !luto.length) return '';
  const parado = _finCarreiraEncerrada() || !!E.agenda?.aoVivo;
  const botao = (v, txt, pode) => `<button class="btn-primario btn-sm" data-a="divida" data-v="${v}" ${pode && !parado ? '' : 'disabled'}>${esc(txt)}</button>`;
  const banco = deve ? `<article class="divida-card">
      <h4>${esc(_div('banco'))}</h4><strong>${_finDinHtml(-deve)}</strong>
      <p>${esc(_div('bancoDica', { pct: Math.round(JUROS_BANCO_ANO * 100) }))}</p>
      ${ag ? '' : botao('pegar', _div('btnPegar', { val: _finDin(valorEmprestimo()) }), true)}
    </article>` : '';
  const agiota = ag ? `<article class="divida-card divida-agiota fase-${ag.fase}">
      <h4>${esc(_div('agiota', { nome: ag.nome }))}</h4><strong>${_finDinHtml(-ag.deve)}</strong>
      <p>${esc(_div('agiotaDica', { pct: Math.round(JUROS_AGIOTA_SEMESTRE * 100) }))}</p>
      <p class="divida-fase">${esc(_div('fase' + ag.fase))}</p>
      ${botao('quitar', _div('btnQuitar', { val: _finDin(ag.deve) }), E.j.fortuna >= ag.deve)}
    </article>` : '';
  const memoria = luto.length ? `<p class="divida-luto">${esc(_div('luto'))}: ${luto.map(l => `<b>${esc(l.nome)}</b> (${l.ano})`).join(' · ')}</p>` : '';
  return `<section class="painel-jogo divida-painel"><h3>${esc(_div('titulo'))}</h3>
    ${banco || agiota ? `<div class="divida-lista">${banco}${agiota}</div>` : ''}${memoria}</section>`;
}

ACOES.divida = v => {
  if (_finCarreiraEncerrada()) return;
  if (v === 'pegar' && dividaBanco() && !agiotaAtivo()) {
    const val = valorEmprestimo();
    pegarComAgiota(val);
    finMsg = { ok: true, texto: _div('msgPegou', { val: _finDin(val), nome: agiotaAtivo().nome }) };
  } else if (v === 'quitar') {
    const ok = quitarAgiota();
    finMsg = { ok, texto: ok ? _div('msgQuitou') : _finMotivo('Saldo insuficiente') };
  }
  salvar(); desenhar(false);
};
