// ===== ORIENTACAO E TELA CHEIA EM PARTIDAS AO VIVO (MOBILE E PC) =====
// No celular, forca tela cheia/paisagem durante partidas ao vivo e restaura ao encerrar.
// No PC, oferece alternancia manual de tela cheia durante a partida ao vivo.
const OrientacaoPartida = (function () {
  'use strict';

  const OVERLAY_ID = 'overlay-girar-celular';
  const CLASSES_BODY = [
    'partida-mobile-ativa',
    'partida-mobile-paisagem',
    'partida-mobile-retrato',
    'partida-pc-tela-cheia',
    'partida-modo-jogar',
    'partida-modo-assistido'
  ];

  const SVG_GIRAR = '<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<rect x="18" y="8" width="20" height="34" rx="4" opacity="0.45"/>'
    + '<rect x="22" y="34" width="34" height="20" rx="4"/>'
    + '<circle cx="51" cy="44" r="1.4" fill="currentColor" stroke="none"/>'
    + '<path d="M44 12a16 16 0 0 1 11 13"/>'
    + '<path d="M51 22l4 4 4-4"/>'
    + '</svg>';

  let ativo = false;
  let modoAtual = null;
  let dispensado = false;
  let pcTelaCheia = false;
  let entrouFullscreenNativo = false;
  let listenersAtivos = false;

  function ehMobileTouch() {
    if (typeof window === 'undefined') return false;
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const touchPequeno = (navigator.maxTouchPoints || 0) > 0 && Math.min(window.innerWidth, window.innerHeight) <= 920;
    return Boolean(coarse || touchPequeno);
  }

  function emFullscreen() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function estaEmTelaCheia() {
    return Boolean(pcTelaCheia || emFullscreen());
  }

  function ehPaisagem() {
    return window.innerWidth > window.innerHeight;
  }

  function tentarTravarPaisagem() {
    try {
      const p = screen.orientation?.lock?.('landscape');
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  }

  function pedirFullscreenNativo(aoFinal) {
    const docEl = document.documentElement;
    if (!emFullscreen() && docEl) {
      const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
      if (typeof req === 'function') {
        try {
          const p = req.call(docEl);
          if (p && typeof p.then === 'function') {
            p.then(() => {
              entrouFullscreenNativo = true;
              if (aoFinal) aoFinal(true);
            }).catch(() => {
              if (aoFinal) aoFinal(false);
            });
            return;
          }
          entrouFullscreenNativo = true;
        } catch (_) {}
      }
    }
    if (aoFinal) aoFinal(emFullscreen());
  }

  function sairFullscreenNativo() {
    if (!emFullscreen()) return;
    const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
    if (typeof exitFn === 'function') {
      try {
        const p = exitFn.call(document);
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {}
    }
  }

  function tentarTelaCheiaELock() {
    pedirFullscreenNativo(() => {
      tentarTravarPaisagem();
      sincronizar();
    });
  }

  function atualizarBotaoTelaCheia() {
    const btn = document.getElementById('av-tela-cheia');
    if (!btn) return;
    const emTc = estaEmTelaCheia();
    const tr = typeof _tempTr === 'function' ? _tempTr : (_, fb) => fb;
    const lbl = emTc
      ? tr('partida.sairTelaCheia', 'Sair da tela cheia')
      : tr('partida.telaCheia', 'Tela cheia');
    btn.classList.toggle('ativo', emTc);
    btn.setAttribute('aria-pressed', String(emTc));
    btn.setAttribute('aria-label', lbl);
    btn.title = lbl;
    btn.textContent = emTc ? '⤡' : '⛶';
  }

  function removerOverlay() {
    const el = document.getElementById(OVERLAY_ID);
    if (el) el.remove();
  }

  function garantirOverlay() {
    let el = document.getElementById(OVERLAY_ID);
    if (el) return el;
    el = document.createElement('div');
    el.id = OVERLAY_ID;
    el.className = 'girar-celular-overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    const tr = (chave, fb) => {
      if (typeof t === 'function') {
        const res = t(chave);
        if (res && res !== chave) return res;
      }
      return fb;
    };
    const escHtml = typeof esc === 'function' ? esc : s => String(s);
    el.innerHTML = '<div class="girar-celular-card">'
      + `<div class="girar-celular-icone">${SVG_GIRAR}</div>`
      + `<h3 class="girar-celular-titulo">${escHtml(tr('orientacao.girarTitulo', 'Gire o celular para jogar'))}</h3>`
      + `<p class="girar-celular-desc">${escHtml(tr('orientacao.girarDesc', 'O campo fica em tela cheia na horizontal.'))}</p>`
      + `<button type="button" class="girar-celular-btn-principal">${escHtml(tr('orientacao.telaCheiaHorizontal', 'Tela cheia na horizontal'))}</button>`
      + `<button type="button" class="girar-celular-btn-sec">${escHtml(tr('orientacao.continuarEmPe', 'Continuar em pé'))}</button>`
      + '</div>';
    el.querySelector('.girar-celular-btn-principal')?.addEventListener('click', () => {
      tentarTelaCheiaELock();
      setTimeout(sincronizar, 180);
    });
    el.querySelector('.girar-celular-btn-sec')?.addEventListener('click', () => {
      dispensado = true;
      document.body?.classList.remove('partida-mobile-retrato');
      removerOverlay();
    });
    document.body.appendChild(el);
    return el;
  }

  function sincronizar() {
    if (!document.body) return;
    const cl = document.body.classList;
    if (ehMobileTouch()) {
      cl.remove('partida-pc-tela-cheia');
      if (!ativo) { atualizarBotaoTelaCheia(); return; }
      cl.add('partida-mobile-ativa');
      cl.toggle('partida-modo-jogar', modoAtual === 'jogar');
      cl.toggle('partida-modo-assistido', modoAtual === 'assistido');
      if (ehPaisagem()) {
        cl.add('partida-mobile-paisagem');
        cl.remove('partida-mobile-retrato');
        removerOverlay();
      } else {
        cl.remove('partida-mobile-paisagem');
        if (dispensado) {
          cl.remove('partida-mobile-retrato');
          removerOverlay();
        } else {
          cl.add('partida-mobile-retrato');
          garantirOverlay();
        }
      }
      atualizarBotaoTelaCheia();
      return;
    }

    // Modo PC: tela cheia opcional acionada pelo botao
    cl.remove('partida-mobile-ativa', 'partida-mobile-paisagem', 'partida-mobile-retrato');
    removerOverlay();
    if (pcTelaCheia && ativo) {
      cl.add('partida-pc-tela-cheia');
      cl.toggle('partida-modo-jogar', modoAtual === 'jogar');
      cl.toggle('partida-modo-assistido', modoAtual === 'assistido');
    } else {
      cl.remove('partida-pc-tela-cheia', 'partida-modo-jogar', 'partida-modo-assistido');
    }
    atualizarBotaoTelaCheia();
  }

  function aoMudarTela() {
    if (!ehMobileTouch() && pcTelaCheia && entrouFullscreenNativo && !emFullscreen()) {
      pcTelaCheia = false;
      entrouFullscreenNativo = false;
    }
    sincronizar();
  }

  function aoTecla(ev) {
    if (ev.key === 'Escape' && !ehMobileTouch() && pcTelaCheia && !emFullscreen()) {
      pcTelaCheia = false;
      entrouFullscreenNativo = false;
      sincronizar();
    }
  }

  function ligarListeners() {
    if (listenersAtivos) return;
    listenersAtivos = true;
    window.addEventListener('resize', aoMudarTela);
    window.addEventListener('orientationchange', aoMudarTela);
    document.addEventListener('fullscreenchange', aoMudarTela);
    document.addEventListener('webkitfullscreenchange', aoMudarTela);
    document.addEventListener('keydown', aoTecla);
  }

  function desligarListeners() {
    if (!listenersAtivos) return;
    listenersAtivos = false;
    window.removeEventListener('resize', aoMudarTela);
    window.removeEventListener('orientationchange', aoMudarTela);
    document.removeEventListener('fullscreenchange', aoMudarTela);
    document.removeEventListener('webkitfullscreenchange', aoMudarTela);
    document.removeEventListener('keydown', aoTecla);
  }

  function entrar(modo) {
    if (!document.body) return;
    const novoModo = modo === 'jogar' ? 'jogar' : 'assistido';
    if (!ativo) dispensado = false;
    ativo = true;
    modoAtual = novoModo;
    ligarListeners();
    if (ehMobileTouch()) {
      sincronizar();
      tentarTelaCheiaELock();
    } else {
      sincronizar();
    }
  }

  function alternarTelaCheia() {
    if (!document.body) return false;
    if (ehMobileTouch()) {
      if (emFullscreen()) {
        sairFullscreenNativo();
      } else {
        tentarTelaCheiaELock();
      }
      sincronizar();
      return emFullscreen();
    }
    if (!ativo) {
      ativo = true;
      modoAtual = document.querySelector('.ao-vivo-jogar') ? 'jogar' : 'assistido';
      ligarListeners();
    }
    if (pcTelaCheia || emFullscreen()) {
      pcTelaCheia = false;
      entrouFullscreenNativo = false;
      sairFullscreenNativo();
      sincronizar();
      return false;
    }
    pcTelaCheia = true;
    entrouFullscreenNativo = false;
    sincronizar();
    pedirFullscreenNativo(() => sincronizar());
    return true;
  }

  function sair() {
    const estavaAtivo = ativo || pcTelaCheia;
    ativo = false;
    modoAtual = null;
    dispensado = false;
    pcTelaCheia = false;
    entrouFullscreenNativo = false;
    desligarListeners();
    removerOverlay();
    if (document.body) document.body.classList.remove(...CLASSES_BODY);
    if (estavaAtivo || emFullscreen()) {
      try { screen.orientation?.unlock?.(); } catch (_) {}
      sairFullscreenNativo();
    }
    atualizarBotaoTelaCheia();
  }

  return { entrar, sair, alternarTelaCheia, estaEmTelaCheia, ehMobileTouch };
})();

if (typeof window !== 'undefined') window.OrientacaoPartida = OrientacaoPartida;
