// ===== MODO JOGAR: DISPUTA DE PÊNALTIS INTERATIVA =====
(function () {
  'use strict';

  const CANTOS = [
    { id: 'esq', rotulo: 'Esquerda', tecla: '1', xPct: 20, gkDeg: -34, gkX: -120 },
    { id: 'meio', rotulo: 'Meio', tecla: '2', xPct: 50, gkDeg: 0, gkX: 0 },
    { id: 'dir', rotulo: 'Direita', tecla: '3', xPct: 80, gkDeg: 34, gkX: 120 }
  ];
  const ESTILOS = [
    { id: 'colocado', rotulo: 'Colocado', sub: 'Alta precisão' },
    { id: 'bomba', rotulo: 'Bomba', sub: 'Forte · risco de isolar' },
    { id: 'cavadinha', rotulo: 'Cavadinha', sub: 'Engana se pular' }
  ];

  let disputaAtiva = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const escHtml = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const _penT = (c, fb, vars) => {
    const fn = (typeof window !== 'undefined' && typeof window.t === 'function') ? window.t : (typeof t === 'function' ? t : null);
    const v = fn ? fn(c, vars) : '';
    if (v && v !== c) return v;
    return vars ? String(fb).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`)) : fb;
  };

  function injetarEstilos() {
    if (typeof document === 'undefined' || document.getElementById('jg-pen-css')) return;
    const st = document.createElement('style');
    st.id = 'jg-pen-css';
    st.textContent = [
      '.jg-pen-overlay{position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(4,10,22,.88);backdrop-filter:blur(4px);font-family:var(--corpo,"IBM Plex Sans",sans-serif);color:#f1f5f9;}',
      '.jg-pen-card{width:min(640px,100%);max-height:100%;overflow:auto;display:flex;flex-direction:column;gap:10px;padding:14px 16px;border-radius:var(--r,3px);background:linear-gradient(180deg,#163363 0%,#0b1c3a 100%);border:1px solid #4d6485;border-top:3px solid var(--pes-ciano,#009fe3);box-shadow:0 16px 38px rgba(0,0,0,.65);}',
      '.jg-pen-topo{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:6px;border-bottom:1px solid rgba(180,200,228,.22);}',
      '.jg-pen-tit{font:800 18px/1 var(--topo,"Barlow Condensed",sans-serif);letter-spacing:.05em;text-transform:uppercase;color:#f0be2e;margin:0;}',
      '.jg-pen-fase{padding:3px 9px;border-radius:var(--r-sm,2px);font:700 11px/1 var(--mono,monospace);text-transform:uppercase;background:rgba(0,159,227,.18);border:1px solid var(--pes-ciano,#009fe3);color:#bae6fd;}',
      '.jg-pen-fase.subita{background:rgba(180,31,40,.32);border-color:#ef4444;color:#fecaca;}',
      '.jg-pen-placar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--r-sm,2px);background:rgba(5,13,28,.72);border:1px solid rgba(180,200,228,.18);}',
      '.jg-pen-time{display:flex;flex-direction:column;gap:5px;min-width:0;}',
      '.jg-pen-time.dir{align-items:flex-end;text-align:right;}',
      '.jg-pen-time-cab{display:flex;align-items:center;gap:7px;font:800 14px/1.1 var(--topo,"Barlow Condensed",sans-serif);letter-spacing:.03em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.jg-pen-escudo{width:22px;height:22px;border-radius:2px;flex:0 0 auto;border:1.5px solid rgba(255,255,255,.72);display:inline-flex;align-items:center;justify-content:center;font:700 10.5px/1 var(--mono,monospace);}',
      '.jg-pen-num{font:800 28px/1 var(--topo,"Barlow Condensed",sans-serif);letter-spacing:.05em;color:#fff;padding:0 6px;}',
      '.jg-pen-bolinhas{display:flex;gap:5px;flex-wrap:wrap;}',
      '.jg-pen-bola-ind{width:13px;height:13px;border-radius:50%;border:1.5px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);transition:transform .2s,background .2s;}',
      '.jg-pen-bola-ind.gol{background:#22c55e;border-color:#bbf7d0;transform:scale(1.08);}',
      '.jg-pen-bola-ind.erro{background:#ef4444;border-color:#fecaca;}',
      '.jg-pen-bola-ind.atual{border-color:#f0be2e;box-shadow:0 0 8px rgba(240,190,46,.7);}',
      '.jg-pen-info{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12.5px;padding:6px 10px;border-radius:var(--r-sm,2px);background:rgba(255,255,255,.06);border:1px solid rgba(180,200,228,.14);}',
      '.jg-pen-badge-eu{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:var(--r-sm,2px);background:rgba(240,190,46,.18);border:1px solid #f0be2e;color:#fde68a;font:700 10.5px/1.1 var(--mono,monospace);text-transform:uppercase;}',
      '.jg-pen-campo{position:relative;height:205px;border-radius:var(--r-sm,2px);overflow:hidden;background:linear-gradient(180deg,#0a2540 0%,#0d3b2e 42%,#15613a 43%,#114f2f 100%);border:1px solid rgba(180,200,228,.25);user-select:none;}',
      '.jg-pen-gol{position:absolute;left:14%;right:14%;top:22px;height:106px;border:5px solid #f8fafc;border-bottom:0;border-radius:2px 2px 0 0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 1px,transparent 1px 16px),repeating-linear-gradient(0deg,rgba(255,255,255,.12) 0 1px,transparent 1px 16px),rgba(6,22,42,.38);box-shadow:inset 0 8px 20px rgba(0,0,0,.35);}',
      '.jg-pen-goleiro{position:absolute;left:50%;bottom:74px;width:36px;height:52px;margin-left:-18px;transition:transform .46s cubic-bezier(.22,.8,.36,1);transform-origin:center bottom;z-index:2;}',
      '.jg-pen-gk-cab{width:14px;height:14px;border-radius:50%;background:#fde68a;margin:0 auto 2px;border:1.5px solid rgba(0,0,0,.35);}',
      '.jg-pen-gk-corpo{width:26px;height:24px;border-radius:5px 5px 3px 3px;margin:0 auto;border:2px solid rgba(255,255,255,.75);position:relative;}',
      '.jg-pen-gk-bracos{position:absolute;left:-14px;right:-14px;top:4px;height:7px;border-radius:3px;background:inherit;border:1px solid rgba(255,255,255,.6);}',
      '.jg-pen-gk-pernas{width:18px;height:12px;margin:1px auto 0;border-left:5px solid #0f172a;border-right:5px solid #0f172a;}',
      '.jg-pen-marca{position:absolute;left:50%;bottom:24px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:rgba(255,255,255,.8);}',
      '.jg-pen-bola{position:absolute;left:50%;bottom:18px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0%,#e2e8f0 58%,#64748b 100%);box-shadow:0 4px 10px rgba(0,0,0,.55);border:1.5px solid #1e293b;transition:transform .52s cubic-bezier(.18,.82,.32,1);z-index:3;}',
      '.jg-pen-res-pop{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:5;opacity:0;transform:scale(.85);transition:opacity .2s,transform .2s;}',
      '.jg-pen-res-pop.ativo{opacity:1;transform:scale(1);}',
      '.jg-pen-res-txt{padding:8px 18px;border-radius:var(--r-sm,2px);font:800 22px/1 var(--topo,"Barlow Condensed",sans-serif);letter-spacing:.05em;text-transform:uppercase;background:rgba(6,16,34,.94);border:2px solid #f0be2e;color:#f0be2e;box-shadow:0 8px 24px rgba(0,0,0,.6);}',
      '.jg-pen-controles{display:flex;flex-direction:column;gap:8px;}',
      '.jg-pen-grupo-lbl{font:700 11px/1.1 var(--mono,monospace);color:#93c5fd;text-transform:uppercase;letter-spacing:.05em;}',
      '.jg-pen-estilos,.jg-pen-cantos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}',
      '.jg-pen-btn{padding:8px;border-radius:var(--r-sm,2px);border:1px solid rgba(180,200,228,.28);background:rgba(10,27,56,.68);color:#fff;cursor:pointer;font:800 14px/1.1 var(--topo,"Barlow Condensed",sans-serif);letter-spacing:.03em;text-transform:uppercase;display:flex;flex-direction:column;align-items:center;gap:2px;transition:transform .12s,background .12s,border-color .12s;}',
      '.jg-pen-btn:hover:not(:disabled){background:rgba(0,159,227,.26);border-color:#00c8ff;transform:translateY(-1px);}',
      '.jg-pen-btn:disabled{opacity:.45;cursor:not-allowed;}',
      '.jg-pen-btn.ativo{background:rgba(0,159,227,.32);border-color:#f0be2e;box-shadow:inset 0 0 0 1px rgba(240,190,46,.45);}',
      '.jg-pen-btn small{font:500 10.5px/1.2 var(--corpo,"IBM Plex Sans",sans-serif);text-transform:none;letter-spacing:0;color:#b4c8e4;}',
      '.jg-pen-fim{text-align:center;padding:12px;border-radius:var(--r-sm,2px);background:rgba(5,13,28,.84);border:1.5px solid #f0be2e;}',
      '.jg-pen-fim h4{margin:0 0 4px;font:800 22px/1.1 var(--topo,"Barlow Condensed",sans-serif);letter-spacing:.04em;text-transform:uppercase;}',
      '.jg-pen-fim p{margin:0;font-size:13px;color:#b4c8e4;}'
    ].join('');
    document.head.appendChild(st);
  }

  function checarVencedor(gMeu, gAdv, cMeu, cAdv) {
    if (cMeu <= 5 && cAdv <= 5) {
      const restMeu = 5 - cMeu;
      const restAdv = 5 - cAdv;
      if (gMeu > gAdv + restAdv) return 0;
      if (gAdv > gMeu + restMeu) return 1;
      if (cMeu === 5 && cAdv === 5 && gMeu !== gAdv) return gMeu > gAdv ? 0 : 1;
      return -1;
    }
    if (cMeu === cAdv && gMeu !== gAdv) return gMeu > gAdv ? 0 : 1;
    return -1;
  }

  function escolherCantoIA(rand) {
    const r = rand();
    if (r < 0.41) return 'esq';
    if (r < 0.60) return 'meio';
    return 'dir';
  }

  function escolherEstiloIA(rand) {
    const r = rand();
    if (r < 0.56) return 'colocado';
    if (r < 0.88) return 'bomba';
    return 'cavadinha';
  }

  function resolverCobranca(cantoChute, estilo, cantoGk, opts, rand) {
    const { ehMeuChute, ehEu, ovr, capitao, forcaMeu, forcaAdv, ehGol } = opts;
    const bonusPrec = ehMeuChute
      ? (ehEu ? clamp((ovr - 65) * 0.004, 0, 0.14) + (capitao ? 0.05 : 0) : clamp((forcaMeu - 65) * 0.0025, 0, 0.08))
      : clamp((forcaAdv - 65) * 0.0025, 0, 0.08);
    const bonusGk = (!ehMeuChute && ehGol) ? clamp((ovr - 65) * 0.0035, 0, 0.12) : 0;

    let chanceFora = estilo === 'bomba' ? 0.18 : (estilo === 'cavadinha' ? 0.11 : 0.05);
    chanceFora = Math.max(0.015, chanceFora - bonusPrec * (estilo === 'bomba' ? 0.6 : 0.42));
    if (rand() < chanceFora) {
      return { resultado: 'fora', tipoErro: estilo === 'cavadinha' ? 'trave' : 'fora' };
    }

    if (cantoChute === cantoGk) {
      let chanceDef = estilo === 'cavadinha' ? 0.92 : (estilo === 'bomba' ? 0.36 : 0.74);
      if (!ehMeuChute) chanceDef = estilo === 'cavadinha' ? 0.92 : (estilo === 'bomba' ? 0.58 : 0.82);
      chanceDef = clamp(chanceDef + bonusGk - (ehMeuChute ? bonusPrec * 0.45 : 0), 0.18, 0.95);
      if (rand() < chanceDef) return { resultado: 'defesa', tipoErro: 'defesa' };
    }
    return { resultado: 'gol', tipoErro: null };
  }

  function nomeCobrador(lista, idx, padrao) {
    if (!Array.isArray(lista) || !lista.length) return padrao;
    const validos = lista.filter(p => p && p.nome && !p.ehUsuario && p.pos !== 'GOL');
    if (!validos.length) return padrao;
    return validos[idx % validos.length].nome || padrao;
  }

  function abrirDisputaPenaltis(palcoEl, cfg, onConcluir) {
    if (disputaAtiva) disputaAtiva.destruir();
    if (!palcoEl) return null;
    injetarEstilos();
    if (getComputedStyle(palcoEl).position === 'static') palcoEl.style.position = 'relative';

    const opts = cfg || {};
    const rand = typeof opts.random === 'function' ? opts.random : Math.random;
    const cbFim = typeof onConcluir === 'function' ? onConcluir : () => {};
    const nomeMeu = opts.nomeMeu || _penT('jogar.seuTime', 'Seu Time');
    const nomeAdv = opts.nomeAdv || _penT('jogar.adversario', 'Adversário');
    const corMeu = opts.corCasa || opts.corMeu || '#1d6fd8';
    const corAdv = opts.corFora || opts.corAdv || '#d83838';
    const corGolMeu = opts.corGolCasa || '#f5c542';
    const corGolAdv = opts.corGolFora || '#38c77a';
    const ovr = clamp(Number(opts.ovr || 72), 45, 99);
    const capitao = Boolean(opts.capitao || opts.ehCapitao);
    const ehGol = Boolean(opts.ehGol || opts.pos === 'GOL');
    const forcaMeu = clamp(Number(opts.forcaMeu || opts.r?.time?.f || ovr), 50, 96);
    const forcaAdv = clamp(Number(opts.forcaAdv || opts.r?.adv?.f || 72), 50, 96);
    const nomeJogador = opts.nomeJogador || _penT('jogar.voce', 'Você');

    const histMeu = [];
    const histAdv = [];
    let turno = 0; // 0 = meu time cobra, 1 = adversário cobra
    let estiloSel = 'colocado';
    let bloqueado = false;
    let encerrado = false;
    const timers = new Set();

    const agendar = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); if (!encerrado) fn(); }, ms);
      timers.add(id);
      return id;
    };

    const el = document.createElement('div');
    el.className = 'jg-pen-overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    const penTitulo = _penT('jogar.pen.titulo', 'Disputa de Pênaltis');
    el.setAttribute('aria-label', penTitulo);
    el.innerHTML =
      `<div class="jg-pen-card">` +
        `<div class="jg-pen-topo">` +
          `<h3 class="jg-pen-tit">${escHtml(penTitulo)}</h3>` +
          `<span class="jg-pen-fase" data-el="fase">${escHtml(_penT('jogar.pen.cobrancaDe', 'Cobrança {n} de 5', { n: 1 }))}</span>` +
        `</div>` +
        `<div class="jg-pen-placar">` +
          `<div class="jg-pen-time">` +
            `<div class="jg-pen-time-cab"><span class="jg-pen-escudo" style="background:${escHtml(corMeu)}">${escHtml(nomeMeu.slice(0, 2).toUpperCase())}</span><span>${escHtml(nomeMeu)}</span></div>` +
            `<div class="jg-pen-bolinhas" data-el="bol-meu"></div>` +
          `</div>` +
          `<div class="jg-pen-num" data-el="placar">0 – 0</div>` +
          `<div class="jg-pen-time dir">` +
            `<div class="jg-pen-time-cab"><span>${escHtml(nomeAdv)}</span><span class="jg-pen-escudo" style="background:${escHtml(corAdv)}">${escHtml(nomeAdv.slice(0, 2).toUpperCase())}</span></div>` +
            `<div class="jg-pen-bolinhas" data-el="bol-adv"></div>` +
          `</div>` +
        `</div>` +
        `<div class="jg-pen-info" data-el="info"></div>` +
        `<div class="jg-pen-campo">` +
          `<div class="jg-pen-gol"></div>` +
          `<div class="jg-pen-goleiro" data-el="gk">` +
            `<div class="jg-pen-gk-cab"></div>` +
            `<div class="jg-pen-gk-corpo" data-el="gk-corpo"><div class="jg-pen-gk-bracos"></div></div>` +
            `<div class="jg-pen-gk-pernas"></div>` +
          `</div>` +
          `<div class="jg-pen-marca"></div>` +
          `<div class="jg-pen-bola" data-el="bola"></div>` +
          `<div class="jg-pen-res-pop" data-el="pop"><span class="jg-pen-res-txt" data-el="pop-txt"></span></div>` +
        `</div>` +
        `<div class="jg-pen-controles" data-el="controles"></div>` +
      `</div>`;

    palcoEl.appendChild(el);
    const q = sel => el.querySelector(`[data-el="${sel}"]`);
    const elFase = q('fase'), elPlacar = q('placar'), elBolMeu = q('bol-meu'), elBolAdv = q('bol-adv');
    const elInfo = q('info'), elGk = q('gk'), elGkCorpo = q('gk-corpo'), elBola = q('bola');
    const elPop = q('pop'), elPopTxt = q('pop-txt'), elControles = q('controles');

    function golsDe(hist) { return hist.reduce((acc, v) => acc + (v === 'gol' ? 1 : 0), 0); }

    function ehMinhaCobranca() {
      if (turno !== 0) return false;
      const idx = histMeu.length;
      return idx === 0 || idx === 4;
    }

    function renderBolinhas(container, hist, ehTurnoAtual) {
      const total = Math.max(5, histMeu.length, histAdv.length, ehTurnoAtual ? hist.length + 1 : hist.length);
      let html = '';
      for (let i = 0; i < total; i++) {
        const v = hist[i];
        const cls = v === 'gol' ? 'gol' : (v ? 'erro' : (ehTurnoAtual && i === hist.length ? 'atual' : ''));
        html += `<span class="jg-pen-bola-ind ${cls}"></span>`;
      }
      container.innerHTML = html;
    }

    function resetarPosicoes() {
      elGk.style.transition = 'none';
      elBola.style.transition = 'none';
      elGk.style.transform = 'translate(0px, 0px) rotate(0deg)';
      elBola.style.transform = 'translate(0px, 0px) scale(1)';
      elPop.classList.remove('ativo');
      void elBola.offsetWidth;
      elGk.style.transition = '';
      elBola.style.transition = '';
    }

    function atualizarUI() {
      const gMeu = golsDe(histMeu), gAdv = golsDe(histAdv);
      const rodada = Math.max(histMeu.length, histAdv.length) + (turno === 0 ? 1 : 0);
      const subita = histMeu.length >= 5 && histAdv.length >= 5;
      elPlacar.textContent = `${gMeu} – ${gAdv}`;
      elFase.textContent = subita ? _penT('jogar.pen.morteSubita', 'MORTE SÚBITA') : _penT('jogar.pen.cobrancaDe', 'Cobrança {n} de 5', { n: Math.min(5, Math.max(1, rodada)) });
      elFase.className = `jg-pen-fase${subita ? ' subita' : ''}`;
      renderBolinhas(elBolMeu, histMeu, turno === 0 && !encerrado);
      renderBolinhas(elBolAdv, histAdv, turno === 1 && !encerrado);

      if (elGkCorpo) elGkCorpo.style.background = turno === 0 ? corGolAdv : corGolMeu;

      if (turno === 0) {
        const ehEu = ehMinhaCobranca();
        const cobNome = ehEu ? nomeJogador : nomeCobrador(opts.titularesMeu, histMeu.length, _penT('jogar.pen.batedorNum', 'Batedor #{n}', { n: histMeu.length + 1 }));
        const bonusTxt = ehEu
          ? `${ovr >= 80 ? `${_penT('jogar.pen.ovrAlto', 'OVR Alto')} ` : ''}${capitao ? _penT('jogar.pen.capitao', 'Capitão') : ''}`.trim()
          : '';
        elInfo.innerHTML =
          `<span><b>${escHtml(_penT('jogar.pen.suaVezCobrar', 'Sua vez de cobrar:'))}</b> ${escHtml(cobNome)}</span>` +
          (ehEu ? `<span class="jg-pen-badge-eu">${escHtml(_penT('jogar.pen.seuJogador', 'SEU JOGADOR'))}${bonusTxt ? ` · ${escHtml(_penT('jogar.pen.maisPrecisao', '+Precisão'))} (${escHtml(bonusTxt)})` : ''}</span>` : '');
        elControles.innerHTML =
          `<div class="jg-pen-grupo-lbl">${escHtml(_penT('jogar.pen.passoEstilo', '1. Escolha o estilo da batida'))}</div>` +
          `<div class="jg-pen-estilos">` +
            ESTILOS.map(e =>
              `<button type="button" class="jg-pen-btn${estiloSel === e.id ? ' ativo' : ''}" data-estilo="${e.id}" ${bloqueado ? 'disabled' : ''}>` +
                `<span>${escHtml(_penT(`jogar.pen.${e.id}`, e.rotulo))}</span><small>${escHtml(_penT(`jogar.pen.${e.id}Sub`, e.sub))}</small>` +
              `</button>`
            ).join('') +
          `</div>` +
          `<div class="jg-pen-grupo-lbl">${escHtml(_penT('jogar.pen.passoCantoChutar', '2. Escolha o canto para chutar (teclas 1–3 ou setas)'))}</div>` +
          `<div class="jg-pen-cantos">` +
            CANTOS.map(c =>
              `<button type="button" class="jg-pen-btn" data-canto="${c.id}" ${bloqueado ? 'disabled' : ''}>` +
                `<span>${escHtml(_penT(`jogar.pen.${c.id}`, c.rotulo))}</span><small>${escHtml(_penT('jogar.pen.tecla', 'Tecla {k}', { k: c.tecla }))}</small>` +
              `</button>`
            ).join('') +
          `</div>`;
      } else {
        const cobAdv = nomeCobrador(opts.titularesAdv, histAdv.length, _penT('jogar.pen.batedorAdv', 'Batedor {time}', { time: nomeAdv }));
        elInfo.innerHTML =
          `<span><b>${escHtml(_penT('jogar.pen.vezDefender', 'Vez de defender:'))}</b> ${escHtml(_penT('jogar.pen.naMarca', '{nome} na marca da cal', { nome: cobAdv }))}</span>` +
          (ehGol ? `<span class="jg-pen-badge-eu">${escHtml(_penT('jogar.pen.voceNoGol', 'VOCÊ NO GOL'))}</span>` : '');
        elControles.innerHTML =
          `<div class="jg-pen-grupo-lbl">${escHtml(_penT('jogar.pen.passoCantoPular', 'Escolha o canto para o goleiro pular (teclas 1–3 ou setas)'))}</div>` +
          `<div class="jg-pen-cantos">` +
            CANTOS.map(c =>
              `<button type="button" class="jg-pen-btn" data-canto="${c.id}" ${bloqueado ? 'disabled' : ''}>` +
                `<span>${escHtml(_penT(`jogar.pen.${c.id}`, c.rotulo))}</span><small>${escHtml(_penT('jogar.pen.pularTecla', 'Pular ({k})', { k: c.tecla }))}</small>` +
              `</button>`
            ).join('') +
          `</div>`;
      }
    }

    function animarLance(cantoChute, cantoGk, estilo, desfecho) {
      const cChute = CANTOS.find(c => c.id === cantoChute) || CANTOS[1];
      const cGk = CANTOS.find(c => c.id === cantoGk) || CANTOS[1];
      const dxGk = cGk.gkX;
      const dyGk = cGk.id === 'meio' ? -8 : -16;
      elGk.style.transform = `translate(${dxGk}px, ${dyGk}px) rotate(${cGk.gkDeg}deg)`;

      let bx = cChute.id === 'esq' ? -136 : (cChute.id === 'dir' ? 136 : 0);
      let by = estilo === 'bomba' ? -134 : (estilo === 'cavadinha' ? -118 : -106);
      let esc = 0.66;

      if (desfecho.resultado === 'fora') {
        if (desfecho.tipoErro === 'trave') {
          by = -152;
        } else {
          bx += bx === 0 ? (rand() < 0.5 ? -36 : 36) : (bx < 0 ? -48 : 48);
          by = -176;
          esc = 0.54;
        }
      } else if (desfecho.resultado === 'defesa') {
        bx = dxGk * 0.92;
        by = -92;
        esc = 0.74;
      }

      elBola.style.transform = `translate(${bx}px, ${by}px) scale(${esc})`;
    }

    function mostrarPopup(desfecho, ehMeu) {
      let txt = _penT('jogar.gol', 'GOOOL!'), cor = '#22c55e';
      if (desfecho.resultado === 'defesa') {
        txt = ehMeu ? _penT('jogar.pen.defendeu', 'DEFENDEU!') : _penT('jogar.defesa', 'DEFESAÇA!');
        cor = ehMeu ? '#f87171' : '#38bdf8';
      } else if (desfecho.resultado === 'fora') {
        txt = desfecho.tipoErro === 'trave' ? _penT('jogar.pen.travessao', 'NO TRAVESSÃO!') : _penT('jogar.pen.isolou', 'ISOLOU PRA FORA!');
        cor = '#fb923c';
      } else if (!ehMeu) {
        cor = '#f87171';
      }
      elPopTxt.textContent = txt;
      elPopTxt.style.borderColor = cor;
      elPopTxt.style.color = cor;
      elPop.classList.add('ativo');
    }

    function executarEscolha(cantoEscolhido) {
      if (bloqueado || encerrado) return;
      bloqueado = true;
      atualizarUI();

      const ehMeu = turno === 0;
      const cantoChute = ehMeu ? cantoEscolhido : escolherCantoIA(rand);
      const cantoGk = ehMeu ? escolherCantoIA(rand) : cantoEscolhido;
      const estilo = ehMeu ? estiloSel : escolherEstiloIA(rand);

      const desfecho = resolverCobranca(cantoChute, estilo, cantoGk, {
        ehMeuChute: ehMeu,
        ehEu: ehMinhaCobranca(),
        ovr,
        capitao,
        forcaMeu,
        forcaAdv,
        ehGol
      }, rand);

      animarLance(cantoChute, cantoGk, estilo, desfecho);
      if (desfecho.resultado === 'gol') window.PartidaSom?.gol?.(ehMeu);
      else if (desfecho.resultado === 'defesa') window.PartidaSom?.quaseGol?.();
      else window.PartidaSom?.trave?.();

      agendar(() => {
        if (ehMeu) histMeu.push(desfecho.resultado);
        else histAdv.push(desfecho.resultado);
        mostrarPopup(desfecho, ehMeu);

        const gMeu = golsDe(histMeu), gAdv = golsDe(histAdv);
        elPlacar.textContent = `${gMeu} – ${gAdv}`;
        renderBolinhas(elBolMeu, histMeu, false);
        renderBolinhas(elBolAdv, histAdv, false);

        const vencedor = checarVencedor(gMeu, gAdv, histMeu.length, histAdv.length);
        if (vencedor !== -1) {
          agendar(() => finalizar(vencedor, gMeu, gAdv), 700);
          return;
        }

        agendar(() => {
          turno = ehMeu ? 1 : 0;
          bloqueado = false;
          resetarPosicoes();
          atualizarUI();
        }, 1050);
      }, 480);
    }

    function finalizar(vencedor, gMeu, gAdv) {
      const venceuMeu = vencedor === 0;
      const cor = venceuMeu ? '#22c55e' : '#ef4444';
      const tit = venceuMeu
        ? _penT('jogar.pen.venceuMeu', '{time} VENCEU NOS PÊNALTIS!', { time: nomeMeu })
        : _penT('jogar.pen.venceuAdv', '{time} VENCEU NOS PÊNALTIS', { time: nomeAdv });
      elPop.classList.remove('ativo');
      elControles.innerHTML =
        `<div class="jg-pen-fim" style="border-color:${cor}">` +
          `<h4 style="color:${cor}">${escHtml(tit)}</h4>` +
          `<p>${escHtml(_penT('jogar.pen.placarFinal', 'Placar final da disputa:'))} <b>${gMeu} – ${gAdv}</b></p>` +
        `</div>`;
      window.PartidaSom?.apito?.('fim');
      agendar(() => {
        const res = [gMeu, gAdv];
        destruir();
        cbFim(res);
      }, 1800);
    }

    el.addEventListener('click', ev => {
      const bEst = ev.target.closest('[data-estilo]');
      if (bEst && !bloqueado && turno === 0) {
        estiloSel = bEst.dataset.estilo;
        atualizarUI();
        return;
      }
      const bCan = ev.target.closest('[data-canto]');
      if (bCan && !bloqueado) {
        executarEscolha(bCan.dataset.canto);
      }
    });

    const onKey = ev => {
      if (encerrado || bloqueado) return;
      const tag = ev.target && ev.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      let canto = null;
      if (ev.key === '1' || ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') canto = 'esq';
      else if (ev.key === '2' || ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') canto = 'meio';
      else if (ev.key === '3' || ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') canto = 'dir';
      if (!canto) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      executarEscolha(canto);
    };
    window.addEventListener('keydown', onKey, true);

    function destruir() {
      if (encerrado) return;
      encerrado = true;
      for (const id of timers) clearTimeout(id);
      timers.clear();
      window.removeEventListener('keydown', onKey, true);
      if (el.parentNode) el.parentNode.removeChild(el);
      if (disputaAtiva && disputaAtiva.destruir === destruir) disputaAtiva = null;
    }

    resetarPosicoes();
    atualizarUI();
    disputaAtiva = { destruir };
    return disputaAtiva;
  }

  window.abrirDisputaPenaltis = abrirDisputaPenaltis;
  window.JogarPenaltis = {
    abrir: abrirDisputaPenaltis,
    checarVencedor,
    resolverCobranca
  };
})();
