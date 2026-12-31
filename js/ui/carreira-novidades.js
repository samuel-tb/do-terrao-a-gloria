// ===== UI: MODAIS E CARDS DE NOVIDADES (ENTREVISTA, BARBEARIA, CAMISA/CAPITÃO E CARRASCO) =====

function _novEsc(s) {
  if (typeof esc === 'function') return esc(s);
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function _novUiTr(chave, fallback, vars) {
  if (typeof t === 'function') {
    const r = t(chave, vars);
    if (r && r !== chave) return r;
  }
  const base = fallback != null ? String(fallback) : String(chave || '');
  if (!vars) return base;
  return base.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : ''));
}

function _novFecharBackdrop(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function _novRefrescarApp() {
  if (typeof salvar === 'function') { try { salvar(); } catch (_) {} }
  if (typeof desenhar === 'function') { try { desenhar(false); } catch (_) {} }
}

function _novFmtEfeitos(ef = {}) {
  const pills = [];
  const mapa = [
    ['vest', 'novc.ef.vest', 'Vestiário'],
    ['tec', 'novc.ef.tec', 'Técnico'],
    ['mid', 'novc.ef.mid', 'Mídia'],
    ['forma', 'novc.ef.forma', 'Forma']
  ];
  for (const [k, chave, defLabel] of mapa) {
    const v = ef[k];
    if (!v) continue;
    const cls = v > 0 ? 'nov-pos' : 'nov-neg';
    const sinal = v > 0 ? '+' : '';
    const label = _novUiTr(chave, defLabel);
    pills.push(`<span class="nov-delta ${cls}">${_novEsc(label)} ${sinal}${v}</span>`);
  }
  return pills.join('');
}

const _NOV_SVG_MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/></svg>';

// ---------- MODAL #1: ENTREVISTA COLETIVA PÓS-JOGO ----------
function abrirModalEntrevista() {
  if (typeof E === 'undefined' || !E) return false;
  if (typeof garantirNovidades === 'function') garantirNovidades(E);
  const ent = E.entrevistaPendente;
  if (!ent) return false;

  const modalId = 'modal-entrevista-nov';
  _novFecharBackdrop(modalId);

  const vars = ent.vars || { jogador: E.j?.nome || '', adv: ent.adv || '', placar: ent.placar || '', clube: E.clubes?.[E.clube]?.nome || '' };
  const titulo = ent.tituloKey ? _novUiTr(ent.tituloKey, ent.titulo || _novUiTr('novc.ent.titPadrao', 'Coletiva Pós-Jogo')) : (ent.titulo || _novUiTr('novc.ent.titPadrao', 'Coletiva Pós-Jogo'));
  const pergunta = ent.perguntaKey ? _novUiTr(ent.perguntaKey, ent.pergunta, vars) : ent.pergunta;

  const back = document.createElement('div');
  back.id = modalId;
  back.className = 'nov-modal-backdrop';
  back.setAttribute('role', 'dialog');
  back.setAttribute('aria-modal', 'true');
  back.setAttribute('aria-label', titulo || _novUiTr('novc.ent.aria', 'Entrevista Coletiva'));

  back.innerHTML = `
    <div class="nov-modal nov-modal-entrevista">
      <div class="nov-modal-cab">
        <div class="nov-imprensa-topo">
          <span class="nov-microfone" aria-hidden="true">${_NOV_SVG_MIC}</span>
          <div>
            <span class="nov-cracha">${_novEsc(_novUiTr('novc.ent.cracha', 'SALA DE IMPRENSA · AO VIVO'))}</span>
            <h2>${_novEsc(titulo)}</h2>
          </div>
        </div>
        <button type="button" class="btn-sec nov-btn-fechar" data-nov-fechar="1">✕</button>
      </div>

      <div class="nov-bancada-meta">
        <span class="nov-reporter-badge"><b>${_novEsc(ent.reporter)}</b> · ${_novEsc(ent.veiculo)}</span>
        <span class="nov-placar-pill">${_novEsc(_novUiTr('novc.ent.vs', 'vs {adv} · {placar}', { adv: ent.adv, placar: ent.placar }))}</span>
      </div>

      <blockquote class="nov-pergunta-box">“${_novEsc(pergunta)}”</blockquote>

      <div class="nov-opcoes-entrevista" id="nov-entrevista-opcoes">
        ${ent.opcoes.map((op, i) => {
          const rotulo = op.rotuloKey ? _novUiTr(op.rotuloKey, op.rotulo, vars) : op.rotulo;
          const dica = op.dicaKey ? _novUiTr(op.dicaKey, op.dica, vars) : op.dica;
          const frase = op.fraseKey ? _novUiTr(op.fraseKey, op.frase, vars) : op.frase;
          return `
          <button type="button" class="nov-btn-opcao ${op.estilo}" data-nov-resp="${i}">
            <div class="nov-opcao-cab">
              <b>${_novEsc(rotulo)}</b>
              <small>${_novEsc(dica)}</small>
            </div>
            <p>“${_novEsc(frase)}”</p>
          </button>`;
        }).join('')}
      </div>

      <div class="nov-feedback" id="nov-entrevista-feedback" hidden></div>
    </div>
  `;

  let respondida = false;
  back.addEventListener('click', ev => {
    if (ev.target === back || ev.target.closest('[data-nov-fechar]')) {
      _novFecharBackdrop(modalId);
      return;
    }
    const btn = ev.target.closest('[data-nov-resp]');
    if (!btn || respondida) return;
    const idx = Number(btn.getAttribute('data-nov-resp'));
    const res = typeof responderEntrevista === 'function' ? responderEntrevista(idx, E) : null;
    if (!res) return;
    respondida = true;

    const opBox = back.querySelector('#nov-entrevista-opcoes');
    const fb = back.querySelector('#nov-entrevista-feedback');
    if (opBox) opBox.hidden = true;
    if (fb) {
      fb.hidden = false;
      fb.innerHTML = `
        <div class="nov-feedback-cab">
          <span class="nov-selo-live">${_novEsc(_novUiTr('novc.ent.seloPub', 'PUBLICADO NAS REDES'))}</span>
          <strong>${_novEsc(_novUiTr('novc.ent.respLabel', 'Resposta: {rotulo}', { rotulo: res.rotulo }))}</strong>
        </div>
        <p class="nov-feedback-frase">“${_novEsc(res.frase)}”</p>
        <div class="nov-deltas">${_novFmtEfeitos(res.efeitos)}
          ${res.multa > 0 ? `<span class="nov-delta nov-neg">${_novEsc(_novUiTr('novc.ent.multaBadge', 'Multa disciplinar'))}</span>` : ''}
        </div>
        <div class="nov-modal-acoes">
          <button type="button" class="btn-primario" data-nov-fechar="1">${_novEsc(_novUiTr('novc.ent.encerrar', 'Encerrar coletiva'))}</button>
        </div>
      `;
    }
    _novRefrescarApp();
  });

  document.body.appendChild(back);
  return true;
}

// ---------- MODAL #2: VESTIÁRIO & VISUAL (BARBEARIA + CAMISA & BRAÇADEIRA) ----------
function _novRenderCorpoVestiario(abaAtiva, feedbackHtml = '') {
  const cl = E?.clubes?.[E.clube] || null;
  const camisa = typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : (E?.j?.camisa || 99);
  const capitao = typeof ehCapitaoClube === 'function' ? ehCapitaoClube(E) : false;
  const idObj = (cl && E?.idolatria?.[cl.nome]) || E?.idolatria?.[E.clube] || { pts: 0, capitao: false };
  const ptsIdol = idObj.pts || 0;
  const pctCap = Math.min(100, Math.round((ptsIdol / 75) * 100));
  const visualAtual = E?.j?.visual || 'normal';
  const cor1 = cl?.c1 || '#103c8c';
  const cor2 = cl?.c2 || '#f5f9ff';

  const painelBarbearia = `
    <div class="nov-secao-intro">
      <p>${_novEsc(_novUiTr('novc.vest.barbIntro', 'Escolha seu corte de cabelo "amuleto". Mudar o visual gera repercussão nas redes e clima especial antes de decisões.'))}</p>
    </div>
    <div class="nov-barbearia-grid">
      ${VISUAIS_CABELO.map(v => {
        const ativo = v.id === visualAtual;
        const nomeVis = _novUiTr('nov.visual.' + v.id, v.nome);
        const tagVis = _novUiTr('novc.vis.' + v.id + '.tag', v.tag);
        const efVis = _novUiTr('novc.vis.' + v.id + '.ef', v.efeito);
        return `<button type="button" class="nov-visual-card ${ativo ? 'ativo' : ''}" data-nov-visual="${v.id}" ${ativo ? 'aria-pressed="true"' : ''}>
          <div class="nov-visual-preview" style="--vis-cor:${v.cor}">
            <span class="nov-visual-cor" aria-hidden="true"></span>
            ${ativo ? `<span class="nov-visual-badge">${_novEsc(_novUiTr('novc.vest.emUso', 'Em uso'))}</span>` : `<span class="nov-visual-tag">${_novEsc(tagVis)}</span>`}
          </div>
          <b>${_novEsc(nomeVis)}</b>
          <small>${_novEsc(efVis)}</small>
        </button>`;
      }).join('')}
    </div>
  `;

  const painelCamisa = `
    <div class="nov-camisa-layout">
      <div class="nov-camisa-palco">
        <div class="nov-jersey" style="--j-c1:${_novEsc(cor1)};--j-c2:${_novEsc(cor2)}">
          <span class="nov-jersey-nome">${_novEsc(E?.j?.nome || _novUiTr('novc.jogador', 'JOGADOR'))}</span>
          <strong class="nov-jersey-num">${camisa}</strong>
        </div>
        <div class="nov-camisa-info">
          <h3>${_novEsc(_novUiTr('novc.vest.camisaAtual', 'Camisa atual: #{n}', { n: camisa }))}</h3>
          <p class="dica">${_novUiTr('novc.vest.camisaDica', 'Pedir a 10, 9 ou 7 exige <b>OVR 76+</b> ou <b>40+ pts de idolatria</b>. Se um medalhão já usar o número, pode rolar respeito ou climão no vestiário.')}</p>
          <div class="nov-camisa-botoes">
            ${CAMISAS_PRESTIGIO.map(n => `
              <button type="button" class="btn-sec nov-btn-camisa ${camisa === n ? 'ativo' : ''}" data-nov-camisa="${n}" ${camisa === n ? 'disabled' : ''}>
                ${_novEsc(camisa === n ? _novUiTr('novc.vest.camisaBtnAtual', 'Camisa {n} (atual)', { n }) : _novUiTr('novc.vest.camisaBtnPedir', 'Pedir camisa {n}', { n }))}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="nov-capitao-box ${capitao ? 'ativo' : ''}">
        <div class="nov-capitao-cab">
          <span class="nov-bracadeira" aria-hidden="true">C</span>
          <div>
            <h4>${_novEsc(_novUiTr('novc.vest.capTitulo', 'Braçadeira de Capitão'))}</h4>
            <small>${_novEsc(capitao ? _novUiTr('novc.vest.capOficial', 'Capitão oficial do {clube}', { clube: cl?.nome || _novUiTr('novc.clube', 'o clube') }) : _novUiTr('novc.vest.capFaltam', 'Faltam {n} pts de idolatria no clube', { n: Math.max(0, 75 - ptsIdol) }))}</small>
          </div>
          <span class="nov-capitao-status">${capitao ? _novEsc(_novUiTr('novc.vest.capAtivo', 'ATIVO')) : `${ptsIdol}/75`}</span>
        </div>
        <div class="nov-barra-prog"><span style="width:${pctCap}%"></span></div>
        <ul class="nov-capitao-lista">
          <li>${_novEsc(_novUiTr('novc.vest.capB1', 'Prioridade absoluta ao pedir camisas lendárias (10, 9 ou 7).'))}</li>
          <li>${_novEsc(_novUiTr('novc.vest.capB2', 'Maior respeito do elenco e da comissão técnica em decisões de vestiário.'))}</li>
          <li>${_novEsc(_novUiTr('novc.vest.capB3', 'Peso extra de liderança na idolatria e nos grandes jogos.'))}</li>
        </ul>
      </div>
    </div>
  `;

  return `
    <div class="nov-tabs" role="tablist">
      <button type="button" class="nov-tab ${abaAtiva === 'barbearia' ? 'ativo' : ''}" data-nov-aba="barbearia" role="tab" aria-selected="${abaAtiva === 'barbearia'}">${_novEsc(_novUiTr('novc.vest.tabBarbearia', 'Barbearia Amuleto'))}</button>
      <button type="button" class="nov-tab ${abaAtiva === 'camisa' ? 'ativo' : ''}" data-nov-aba="camisa" role="tab" aria-selected="${abaAtiva === 'camisa'}">${_novEsc(_novUiTr('novc.vest.tabCamisa', 'Camisa & Braçadeira'))}</button>
    </div>
    ${feedbackHtml ? `<div class="nov-feedback-inline">${feedbackHtml}</div>` : ''}
    <div class="nov-tab-painel">${abaAtiva === 'camisa' ? painelCamisa : painelBarbearia}</div>
  `;
}

function abrirModalVestiarioVisual(abaInicial = 'barbearia') {
  if (typeof E === 'undefined' || !E || !E.j) return false;
  if (typeof garantirNovidades === 'function') garantirNovidades(E);

  const modalId = 'modal-vestiario-nov';
  _novFecharBackdrop(modalId);

  let aba = abaInicial === 'camisa' ? 'camisa' : 'barbearia';
  const back = document.createElement('div');
  back.id = modalId;
  back.className = 'nov-modal-backdrop';
  back.setAttribute('role', 'dialog');
  back.setAttribute('aria-modal', 'true');
  back.setAttribute('aria-label', _novUiTr('novc.vest.aria', 'Vestiário, Visual e Camisa'));

  back.innerHTML = `
    <div class="nov-modal nov-modal-vestiario">
      <div class="nov-modal-cab">
        <div>
          <span class="nov-cracha">${_novEsc(_novUiTr('novc.vest.cracha', 'VESTIÁRIO & IDENTIDADE'))}</span>
          <h2>${_novEsc(_novUiTr('novc.vest.titulo', 'Visual, Camisa & Braçadeira'))}</h2>
        </div>
        <button type="button" class="btn-sec nov-btn-fechar" data-nov-fechar="1">✕</button>
      </div>
      <div id="nov-vestiario-corpo">${_novRenderCorpoVestiario(aba)}</div>
    </div>
  `;

  const redesenhar = (msgHtml = '') => {
    const corpo = back.querySelector('#nov-vestiario-corpo');
    if (corpo) corpo.innerHTML = _novRenderCorpoVestiario(aba, msgHtml);
  };

  back.addEventListener('click', ev => {
    if (ev.target === back || ev.target.closest('[data-nov-fechar]')) {
      _novFecharBackdrop(modalId);
      return;
    }
    const tabBtn = ev.target.closest('[data-nov-aba]');
    if (tabBtn) {
      aba = tabBtn.getAttribute('data-nov-aba');
      redesenhar('');
      return;
    }
    const visBtn = ev.target.closest('[data-nov-visual]');
    if (visBtn && typeof trocarVisualJogador === 'function') {
      const res = trocarVisualJogador(visBtn.getAttribute('data-nov-visual'), E);
      if (res) {
        const cls = res.ok ? 'ok' : 'erro';
        redesenhar(`<p class="nov-msg ${cls}">${_novEsc(res.mensagem || res.motivo)}</p>`);
        if (res.ok) _novRefrescarApp();
      }
      return;
    }
    const camBtn = ev.target.closest('[data-nov-camisa]');
    if (camBtn && typeof pedirCamisa === 'function') {
      const res = pedirCamisa(Number(camBtn.getAttribute('data-nov-camisa')), E);
      if (res) {
        const cls = !res.ok ? 'erro' : (res.climao ? 'alerta' : 'ok');
        const efHtml = res.efeitos ? `<div class="nov-deltas">${_novFmtEfeitos(res.efeitos)}</div>` : '';
        redesenhar(`<p class="nov-msg ${cls}">${_novEsc(res.mensagem || res.motivo)}</p>${efHtml}`);
        if (res.ok) _novRefrescarApp();
      }
    }
  });

  document.body.appendChild(back);
  return true;
}

// ---------- CARD #3: RIVAL PESSOAL / "SEU CARRASCO" ----------
function renderCardCarrasco(e = E, advAtual = null) {
  if (!e || !e.j || !e.clube) return '';
  const car = typeof garantirCarrasco === 'function' ? garantirCarrasco(e) : e.carrasco;
  if (!car) return '';

  const advId = advAtual && typeof advAtual === 'object' ? (advAtual.id || advAtual.advId || null) : null;
  const advNome = typeof advAtual === 'string' ? advAtual : (advAtual?.nome || advAtual?.advNome || '');
  const ehHoje = !!((advId && advId === car.clubeId) || (advNome && advNome.toLowerCase() === car.clubeNome.toLowerCase()));
  const escudo = typeof escudoInline === 'function' ? escudoInline(car.clubeNome) : '';
  const posTrad = typeof tPos === 'function' ? tPos(car.pos) : car.pos;
  const ligaTrad = car.ligaNome ? (typeof tCompeticao === 'function' ? tCompeticao(car.ligaNome) : car.ligaNome) : '';

  return `
    <section class="nov-card-carrasco ${ehHoje ? 'destaque' : ''}">
      <div class="nov-carrasco-cab">
        <div>
          <span class="nov-carrasco-selo">${_novEsc(ehHoje ? _novUiTr('novc.car.seloHoje', 'DUELO INDIVIDUAL HOJE') : _novUiTr('novc.car.selo', 'RIVAL PESSOAL'))}</span>
          <h3>${_novEsc(car.nome)}</h3>
        </div>
        <span class="nov-carrasco-ovr">OVR ${Math.round(car.ovr)}</span>
      </div>
      <div class="nov-carrasco-clube">
        ${escudo}
        <span><b>${_novEsc(car.clubeNome)}</b> · ${_novEsc(posTrad)}${ligaTrad ? ` · ${_novEsc(ligaTrad)}` : ''}</span>
      </div>
      <div class="nov-duelo-stats">
        <div><small>${_novEsc(_novUiTr('novc.car.duelos', 'Duelos'))}</small><strong>${car.duelos}</strong></div>
        <div><small>${_novEsc(_novUiTr('novc.car.voce', 'Você'))}</small><strong class="nov-pos">${_novEsc(_novUiTr('novc.car.vit', '{n}V', { n: car.vitEu }))}</strong></div>
        <div><small>${_novEsc(_novUiTr('novc.car.ele', 'Ele'))}</small><strong class="nov-neg">${_novEsc(_novUiTr('novc.car.vit', '{n}V', { n: car.vitEle }))}</strong></div>
        <div><small>${_novEsc(_novUiTr('novc.car.golsEle', 'Gols dele'))}</small><strong>${car.golsContra}</strong></div>
      </div>
      ${car.ultimaNotaEu != null
        ? `<p class="nov-carrasco-ultimo">${_novUiTr('novc.car.ultimo', 'Último encontro: Você <b>{eu}</b> × <b>{ele}</b> {nome}', { eu: car.ultimaNotaEu, ele: car.ultimaNotaEle, nome: _novEsc(car.nome) })}</p>`
        : `<p class="nov-carrasco-ultimo">${_novEsc(ehHoje
            ? _novUiTr('novc.car.primeiroHoje', 'Primeiro confronto direto hoje! Supere a nota de {nome} em campo para ganhar forma, moral e mídia.', { nome: car.nome })
            : _novUiTr('novc.car.semConfronto', 'Ainda sem confrontos diretos. Ao enfrentar o {clube}, o duelo de notas em campo vale forma, moral e repercussão nas redes.', { clube: car.clubeNome }))}</p>`}
    </section>
  `;
}
