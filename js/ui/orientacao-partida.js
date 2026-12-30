// ===== ORIENTACAO AUTOMATICA EM PARTIDAS AO VIVO (MOBILE) =====
// Forca tela cheia / paisagem durante partidas ao vivo no celular e restaura ao encerrar.
const OrientacaoPartida = (function () {
  'use strict';

  const OVERLAY_ID = 'overlay-girar-celular';
  const CLASSES_BODY = [
    'partida-mobile-ativa',
    'partida-mobile-paisagem',
    'partida-mobile-retrato',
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

  function ehPaisagem() {
    return window.innerWidth > window.innerHeight;
  }

  function tentarTravarPaisagem() {
    try {
      const p = screen.orientation?.lock?.('landscape');
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  }

  function tentarTelaCheiaELock() {
    const docEl = document.documentElement;
    if (!emFullscreen() && docEl) {
      const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
      if (typeof req === 'function') {
        try {
          const p = req.call(docEl);
          if (p && typeof p.then === 'function') {
            p.then(() => {
              tentarTravarPaisagem();
              sincronizar();
            }).catch(() => {
              tentarTravarPaisagem();
              sincronizar();
            });
            return;
          }
        } catch (_) {}
      }
    }
    tentarTravarPaisagem();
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
    el.innerHTML = '<div class="girar-celular-card">'
      + `<div class="girar-celular-icone">${SVG_GIRAR}</div>`
      + '<h3 class="girar-celular-titulo">Gire o celular para jogar</h3>'
      + '<p class="girar-celular-desc">O campo fica em tela cheia na horizontal.</p>'
      + '<button type="button" class="girar-celular-btn-principal">Tela cheia na horizontal</button>'
      + '<button type="button" class="girar-celular-btn-sec">Continuar em pé</button>'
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
    if (!ativo || !document.body) return;
    const cl = document.body.classList;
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
  }

  function aoMudarTela() {
    sincronizar();
  }

  function ligarListeners() {
    if (listenersAtivos) return;
    listenersAtivos = true;
    window.addEventListener('resize', aoMudarTela);
    window.addEventListener('orientationchange', aoMudarTela);
    document.addEventListener('fullscreenchange', aoMudarTela);
    document.addEventListener('webkitfullscreenchange', aoMudarTela);
  }

  function desligarListeners() {
    if (!listenersAtivos) return;
    listenersAtivos = false;
    window.removeEventListener('resize', aoMudarTela);
    window.removeEventListener('orientationchange', aoMudarTela);
    document.removeEventListener('fullscreenchange', aoMudarTela);
    document.removeEventListener('webkitfullscreenchange', aoMudarTela);
  }

  function entrar(modo) {
    if (!ehMobileTouch() || !document.body) return;
    const novoModo = modo === 'jogar' ? 'jogar' : 'assistido';
    if (!ativo) dispensado = false;
    ativo = true;
    modoAtual = novoModo;
    ligarListeners();
    sincronizar();
    tentarTelaCheiaELock();
  }

  function sair() {
    const estavaAtivo = ativo;
    ativo = false;
    modoAtual = null;
    dispensado = false;
    desligarListeners();
    removerOverlay();
    if (document.body) document.body.classList.remove(...CLASSES_BODY);
    if (estavaAtivo || emFullscreen()) {
      try { screen.orientation?.unlock?.(); } catch (_) {}
      if (emFullscreen()) {
        const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
        if (typeof exitFn === 'function') {
          try {
            const p = exitFn.call(document);
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (_) {}
        }
      }
    }
  }

  return { entrar, sair, ehMobileTouch };
})();

if (typeof window !== 'undefined') window.OrientacaoPartida = OrientacaoPartida;
