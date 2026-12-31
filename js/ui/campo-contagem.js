// ===== CAMPO ASSISTIDO: CONTAGEM 3..2..1 ANTES DE CADA SAÍDA DE BOLA =====
// Usada por campo.js. Os jogadores caminham até as posições de saída, a bola fica
// parada no centro e o relógio da partida para (partida.js consulta emContagem()).
const CONTAGEM_SEG_CAMPO = 3.2;
// partidas ao vivo que já mostraram a contagem nesta sessão: refazer a tela
// (trocar velocidade, idioma...) não repete a contagem no meio do jogo
const _avComContagemCampo = new WeakSet();

function deveContarAoMontarCampo(av) {
  if (!av) return true;
  const repetida = _avComContagemCampo.has(av) && Number(av.min) > 0;
  _avComContagemCampo.add(av);
  return !repetida;
}

// posicionar(): coloca todos na posição de saída (teleporte). Aqui guardamos a origem
// e o destino para que eles caminhem até lá durante a espera + contagem.
function iniciarContagemCampo(todos, posicionar, espera, teleporta) {
  const de = todos.map(p => [p.x, p.y]);
  posicionar();
  const para = todos.map(p => [p.x, p.y, p.dirX, p.dirY]);
  if (!teleporta) todos.forEach((p, n) => { p.x = de[n][0]; p.y = de[n][1]; });
  const total = CONTAGEM_SEG_CAMPO + espera;
  return { t: total, total, espera, de, para, andar: teleporta ? 0 : Math.min(total - 0.6, Math.max(1.5, espera + 1.4)) };
}

// avança a contagem; devolve true quando termina o "JÁ!" (hora de a bola rolar)
function passoContagemCampo(c, todos, dt) {
  c.t = Math.max(0, c.t - dt);
  const decorrido = c.total - c.t;
  const k = c.andar > 0 ? Math.min(1, decorrido / c.andar) : 1;
  const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  todos.forEach((p, n) => {
    const [x0, y0] = c.andar > 0 ? c.de[n] : [c.para[n][0], c.para[n][1]];
    const [x1, y1, dx, dy] = c.para[n];
    const nx = x0 + (x1 - x0) * e, ny = y0 + (y1 - y0) * e;
    if (k < 1 && dt > 0) {
      p.vx = (nx - p.x) / dt; p.vy = (ny - p.y) / dt;
      const v = Math.hypot(p.vx, p.vy);
      if (v > 1e-4) { p.dirX = p.vx / v; p.dirY = p.vy / v; }
    } else { p.vx = 0; p.vy = 0; p.dirX = dx; p.dirY = dy; }
    p.x = nx; p.y = ny;
  });
  return c.t <= 0;
}

function desenharContagemCampo(ctx, dim, c, esc) {
  if (!c) return;
  if (c.t > CONTAGEM_SEG_CAMPO) {
    if (!(c.espera > 0)) return;
    const fn = typeof window !== 'undefined' && typeof window.t === 'function' ? window.t : (typeof t === 'function' ? t : null);
    const tr = fn ? fn('jogar.trocaLado') : '';
    const txt = (tr && tr !== 'jogar.trocaLado') ? tr : 'Troca de lado!';
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(78 * esc)}px sans-serif`;
    ctx.lineWidth = Math.max(4, 9 * esc); ctx.strokeStyle = 'rgba(5, 12, 26, 0.85)';
    ctx.strokeText(txt, dim.W / 2, dim.H * 0.5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(txt, dim.W / 2, dim.H * 0.5);
    ctx.restore();
    return;
  }
  window.JogarContagem?.desenhar?.(ctx, dim, { fase: 'contagem', contagem: { t: c.t } }, esc);
}
