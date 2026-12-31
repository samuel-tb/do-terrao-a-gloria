// ===== JOGAR: OVERLAY DA CONTAGEM 3..2..1 ANTES DA SAÍDA DE BOLA =====
(function () {
  'use strict';
  const SEG = 3.2;
  const _tc = (k, fb) => {
    const fn = typeof window !== 'undefined' && typeof window.t === 'function' ? window.t : (typeof t === 'function' ? t : null);
    const v = fn ? fn(k) : '';
    return v && v !== k ? v : fb;
  };

  // texto atual a partir do tempo restante (a espera inicial, ex.: banner de troca de lado, não mostra nada)
  function textoContagem(c) {
    if (!c || c.t > SEG) return '';
    if (c.t > 2.3) return '3';
    if (c.t > 1.4) return '2';
    if (c.t > 0.5) return '1';
    return _tc('jogar.contagemJa', 'JÁ!');
  }

  function desenhar(ctx, dim, st, esc) {
    if (!st || st.fase !== 'contagem' || !st.contagem) return;
    const txt = textoContagem(st.contagem);
    if (!txt) return;
    const c = st.contagem, ehJa = c.t <= 0.5;
    const ini = ehJa ? 0.5 : (c.t > 2.3 ? SEG : c.t > 1.4 ? 2.3 : 1.4);
    const fim = ehJa ? 0 : (c.t > 2.3 ? 2.3 : c.t > 1.4 ? 1.4 : 0.5);
    const k = Math.max(0, Math.min(1, (ini - c.t) / Math.max(0.01, ini - fim)));
    const { W, H } = dim;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - k) * 2.2 + 0.25);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tam = (ehJa ? 120 : 170) * esc * (1.25 - 0.25 * k);
    ctx.font = `900 ${Math.round(tam)}px sans-serif`;
    ctx.lineWidth = Math.max(4, 10 * esc); ctx.strokeStyle = 'rgba(5, 12, 26, 0.85)';
    ctx.strokeText(txt, W / 2, H * 0.56);
    ctx.fillStyle = ehJa ? '#4ade80' : '#ffd84a';
    ctx.fillText(txt, W / 2, H * 0.56);
    ctx.restore();
  }

  window.JogarContagem = { desenhar, textoContagem };
})();
