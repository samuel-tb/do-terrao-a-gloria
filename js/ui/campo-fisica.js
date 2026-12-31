// ===== CAMPO ANIMADO: FÍSICA, COLISÃO E IA TÁTICA =====
// Mantém a movimentação realista: zero sobreposição entre jogadores, marcação que fecha a área
// e decisões de passe/condução coerentes (sem recuar na cara do gol nem entregar a bola do nada).

const FORMACAO = [
  [0.04, 0.5],
  [0.21, 0.84], [0.17, 0.61], [0.17, 0.39], [0.21, 0.16],
  [0.36, 0.5], [0.47, 0.31], [0.53, 0.65],
  [0.71, 0.84], [0.76, 0.5], [0.71, 0.16]
];
const NUM_CAMISA = [1, 2, 3, 4, 6, 5, 8, 10, 7, 9, 11];
const VAGA_POSICAO = { GOL: 0, LD: 1, ZAG: 2, LE: 4, VOL: 5, MC: 6, MEI: 7, PD: 8, CA: 9, PE: 10 };

const SEG_LANCE = 6.2, SEG_DOMINIO = 0.34, SEG_CHUTE = 0.24;
const VEL_PASSE = 0.56, VEL_CHUTE = 1.12;
const ASP_CAMPO = 0.6405; // CH / CW para canvas 1050x680 com margens 4.5% / 5%
const RAIO_JOG = 0.01593; // R / CW
const MIN_SEP = RAIO_JOG * 2.26; // ~0.036: garante respiro visual e impede atravessar corpos
const RAIO_DESVIO = MIN_SEP * 1.85;

const distMetrica = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * ASP_CAMPO);
const _campoTr = (c, fb) => { const fn = (typeof window !== 'undefined' && typeof window.t === 'function') ? window.t : (typeof t === 'function' ? t : null); const v = fn ? fn(c) : ''; return (v && v !== c) ? v : fb; };
const distEnt = (a, b) => distMetrica(a.x, a.y, b.x, b.y);
const tempoPasse = (d, v = 0) => limitar(d / (VEL_PASSE * (1 + v * 0.24)), 0.18, 0.96);
const viesForca = (lado, dif = 0) => limitar((lado === 0 ? dif : -dif) / 16, -1, 1);

function taxaDisputaCampo(ladoDono, px, dif = 0, querRoubarParaLance = false) {
  if (querRoubarParaLance) return 5.2;
  const base = px > 0.72 ? 2.2 : px > 0.58 ? 1.0 : 0.55;
  return base * (1 - viesForca(ladoDono, dif) * 0.62);
}

// distância de um ponto P ao miolo do segmento A->B no espaço métrico (para detectar linha de passe bloqueada)
function distLinhaPasse(ax, ay, bx, by, px, py) {
  const abx = bx - ax, aby = (by - ay) * ASP_CAMPO, len2 = abx * abx + aby * aby;
  if (len2 < 1e-6) return Infinity;
  const t = ((px - ax) * abx + ((py - ay) * ASP_CAMPO) * aby) / len2;
  if (t <= 0.1 || t >= 0.92) return Infinity;
  return Math.hypot(px - (ax + abx * t), (py - ay) * ASP_CAMPO - aby * t);
}

function limitarNoCampo(p) {
  const mx = p.k === 0 ? 0.014 : 0.022;
  p.x = limitar(p.x, mx, 1 - mx);
  p.y = limitar(p.y, 0.032, 0.968);
}

// resolve todas as colisões par a par (várias passadas garantem zero sobreposição mesmo em aglomerações)
function resolverColisoesCampo(todos) {
  const n = todos.length;
  for (let iter = 0; iter < 4; iter++) {
    for (let a = 0; a < n; a++) {
      const pa = todos[a];
      for (let b = a + 1; b < n; b++) {
        const pb = todos[b];
        let dx = pb.x - pa.x, dy = (pb.y - pa.y) * ASP_CAMPO;
        let d = Math.hypot(dx, dy);
        if (d >= MIN_SEP) continue;
        let nx, ny;
        if (d < 1e-5) {
          const ang = ((a * 7 + b * 13) % 16) * (Math.PI / 8);
          nx = Math.cos(ang); ny = Math.sin(ang); d = 0;
        } else {
          nx = dx / d; ny = dy / d;
        }
        const sobre = MIN_SEP - d;
        // goleiro na pequena área resiste mais para não ser empurrado para fora da barra
        const wa = pa.k === 0 && pb.k !== 0 ? 0.18 : pb.k === 0 && pa.k !== 0 ? 0.82 : 0.5;
        const wb = 1 - wa;
        const ox = nx * sobre, oy = (ny * sobre) / ASP_CAMPO;
        pa.x -= ox * wa; pa.y -= oy * wa;
        pb.x += ox * wb; pb.y += oy * wb;
        // anula componente de velocidade que aproxima os dois (evita empurrão trêmulo)
        const vn = (pb.vx - pa.vx) * nx + ((pb.vy - pa.vy) * ASP_CAMPO) * ny;
        if (vn < 0) {
          pa.vx += nx * vn * wa; pa.vy += (ny * vn / ASP_CAMPO) * wa;
          pb.vx -= nx * vn * wb; pb.vy -= (ny * vn / ASP_CAMPO) * wb;
        }
      }
    }
    for (let a = 0; a < n; a++) limitarNoCampo(todos[a]);
  }
}

// força de desvio suave: faz o jogador contornar colegas e adversários em vez de bater de frente
function calcularDesvio(p, tx, ty, todos) {
  let sx = 0, sy = 0;
  const gdx = tx - p.x, gdy = (ty - p.y) * ASP_CAMPO;
  for (const q of todos) {
    if (q === p) continue;
    const dx = p.x - q.x, dy = (p.y - q.y) * ASP_CAMPO, d = Math.hypot(dx, dy);
    if (d >= RAIO_DESVIO || d < 1e-5) continue;
    const peso = ((RAIO_DESVIO - d) / RAIO_DESVIO);
    const f = peso * peso * 0.14;
    const nx = dx / d, ny = dy / d;
    // escolhe o lado tangencial que favorece o destino (contorna pelo lado aberto)
    const cross = (-ny) * gdx + nx * gdy;
    const ladoT = cross >= 0 ? 1 : -1;
    sx += (nx * 0.72 + (-ny * ladoT) * 0.55) * f;
    sy += (ny * 0.72 + (nx * ladoT) * 0.55) * f / ASP_CAMPO;
  }
  return [sx, sy];
}

// posiciona os 22 jogadores na saída de bola (cada time no seu campo, sem sobreposição)
function posicionarSaidaCampo(times, ladoSaida, paraCampo) {
  for (const lado of [0, 1]) {
    for (const p of times[lado]) {
      const [ox, oy] = FORMACAO[p.k];
      let x = ox * 0.56, y = oy;
      if (lado === ladoSaida) {
        if (p.k === 9) { x = 0.5; y = 0.5; }
        else if (p.k === 7) { x = 0.455; y = 0.58; }
        else if (p.k === 10) { x = 0.46; y = 0.25; }
        else if (p.k === 8) { x = 0.46; y = 0.78; }
      } else {
        x = Math.min(x, 0.37);
        if (p.k === 9) { x = 0.375; y = 0.5; }
      }
      const [cx, cy] = paraCampo(lado, x, y);
      p.x = cx; p.y = cy; p.vx = 0; p.vy = 0;
      p.dirX = paraCampo(lado, 1, 0.5)[0] - paraCampo(lado, 0, 0.5)[0];
      p.dirY = 0;
    }
  }
  resolverColisoesCampo(times.flat());
}

// adversário mais próximo de um ponto (opcionalmente filtrando quem está entre o ponto e o gol)
function rivalMaisPerto(rivais, x, y, menos = -1) {
  let melhor = null, melhorD = Infinity;
  for (const r of rivais) {
    if (r.k === 0 || r.k === menos) continue;
    const d = distMetrica(r.x, r.y, x, y);
    if (d < melhorD) { melhorD = d; melhor = r; }
  }
  return melhor || rivais[5];
}

// calcula o alvo tático base (em quadro de ataque do jogador p) fora de um lance ensaiado
function alvoTaticoBase(p, bx, by, comBola, relogio, dif = 0) {
  const [ox, oy] = FORMACAO[p.k];
  if (p.k === 0) {
    return { x: 0.026 + Math.min(0.055, bx * 0.065), y: 0.5 + (by - 0.5) * 0.22, vel: 0.14, pressa: 4.5 };
  }
  const atacando = p.lado === comBola, v = viesForca(p.lado, dif), empurra = v * 0.085;
  let x, y;
  if (atacando) {
    // linhas sobem junto com a bola, mas sem enfiar todos na pequena área
    const avanco = p.k >= 8 ? 0.05 : p.k >= 5 ? 0.035 : 0.015;
    x = limitar(ox * 0.56 + bx * 0.42 + avanco + empurra, 0.12, p.k >= 8 ? 0.87 : 0.78);
    // pontas abrem amplitude, meias oferecem apoio próximo à bola
    const puxarY = p.k === 8 || p.k === 10 ? 0.14 : 0.26;
    y = limitar(oy + (by - oy) * puxarY, 0.06, 0.94);
  } else {
    // defesa compacta: mantém a linha defensiva ENTRE a bola e o gol para fechar a área
    if (p.k <= 4) {
      const linhaDef = limitar(Math.min(bx - 0.065, ox * 0.54 + bx * 0.44 + empurra), 0.11, 0.54);
      x = p.k === 2 || p.k === 3 ? Math.min(linhaDef, 0.48) : linhaDef + 0.035;
      // zagueiros fecham o funil central quando a bola entra no último terço
      const fechaCentro = bx < 0.35 ? 0.48 : 0.25;
      const yBase = oy + (0.5 - oy) * (bx < 0.35 && (p.k === 2 || p.k === 3) ? 0.22 : 0);
      y = limitar(yBase + (by - yBase) * fechaCentro, 0.09, 0.91);
    } else if (p.k <= 7) {
      x = limitar(Math.min(bx + 0.04, ox * 0.52 + bx * 0.44 - 0.04 + empurra), 0.18, 0.70);
      y = limitar(oy + (by - oy) * 0.32, 0.08, 0.92);
    } else {
      x = limitar(ox * 0.48 + bx * 0.42 - 0.08 + empurra, 0.26, 0.74);
      y = limitar(oy + (by - oy) * 0.2, 0.1, 0.9);
    }
  }
  // pequena respiração natural para ninguém parecer estátua
  x = limitar(x + Math.sin(relogio * 0.85 + p.fase) * 0.011, 0.07, 0.88);
  y = limitar(y + Math.cos(relogio * 0.75 + p.fase) * 0.016, 0.05, 0.95);
  return { x, y, vel: (atacando ? 0.115 : 0.125) * (1 + v * 0.14), pressa: 2.8 * (1 + v * 0.18) };
}

// avalia se há pressão frontal de marcador no portador (no quadro de ataque do portador)
function pressaoFrontal(p, rivais, paraCampo) {
  const [px, py] = paraCampo(p.lado, p.x, p.y);
  let pressao = 0, bloqueioY = 0;
  for (const r of rivais) {
    if (r.k === 0) continue;
    const [rx, ry] = paraCampo(p.lado, r.x, r.y);
    const dx = rx - px, dy = ry - py;
    const d = Math.hypot(dx, dy * ASP_CAMPO);
    if (d < 0.14 && dx > -0.025) {
      const nivel = (0.14 - d) / 0.14;
      pressao = Math.max(pressao, nivel);
      bloqueioY += dy >= 0 ? -nivel : nivel; // sugere desviar pro lado oposto ao marcador
    }
  }
  return { pressao, bloqueioY };
}

// escolhe o melhor passe coerente com futebol real (nunca recua na cara do gol sem pressão!)
function escolherPasse(p, colegas, rivais, paraCampo, souEu, dif = 0) {
  const [px, py] = paraCampo(p.lado, p.x, p.y);
  const { pressao } = pressaoFrontal(p, rivais, paraCampo);
  const noAtaque = px >= 0.66, v = viesForca(p.lado, dif);
  let melhor = null, melhorNota = -Infinity;

  for (const q of colegas) {
    if (q.k === p.k) continue;
    // goleiro só entra como opção em saída de bola lá atrás
    if (q.k === 0 && (px > 0.30 || pressao < 0.25)) continue;
    const [qx, qy] = paraCampo(p.lado, q.x, q.y);
    const d = distEnt(p, q);
    const maxDist = p.k === 0 ? 0.65 : 0.48;
    if (d < 0.075 || d > maxDist) continue;

    const dx = qx - px;
    // regra central: no terço ofensivo, nunca toca pra trás se não estiver encurralado!
    if (noAtaque && dx < -0.09 && pressao < 0.55) continue;
    if (px >= 0.74 && dx < -0.06 && pressao < 0.72) continue;

    // checa se a linha de passe está limpa de adversários
    let minLinha = Infinity;
    for (const r of rivais) {
      const dl = distLinhaPasse(p.x, p.y, q.x, q.y, r.x, r.y);
      if (dl < minLinha) minLinha = dl;
    }
    const linhaLimpa = minLinha < 0.028 ? (v < 0 ? 0.30 : 0.05) : minLinha < 0.05 ? (v < 0 ? 0.68 : 0.38) : 1.0;

    // espaço livre ao redor do receptor
    let minRiv = Infinity;
    for (const r of rivais) {
      if (r.k === 0) continue;
      const dr = distEnt(q, r);
      if (dr < minRiv) minRiv = dr;
    }
    const espaco = limitar((minRiv - 0.03) / 0.11, 0.15, 1.35);

    // preferência tática por progressão conforme a zona do campo
    let prog;
    if (px < 0.35) prog = dx > 0.04 ? 1.5 + dx * 2.4 : dx > -0.04 ? 0.7 : 0.15;
    else if (px < 0.66) prog = dx > 0.03 ? 1.45 + dx * 2.2 : dx > -0.07 ? 0.85 : 0.22 * (0.5 + pressao);
    else prog = dx >= -0.04 ? 1.65 + Math.max(0, dx) * 2.8 : 0.18 * pressao;
    prog *= dx > 0 ? 1 + v * 0.28 : 1 - v * 0.16;

    // distância confortável de passe (nem colado, nem balão aleatório)
    const distPeso = d >= 0.11 && d <= 0.34 ? 1.15 : 0.68;
    const ruido = 0.82 + Math.random() * 0.36;
    const bonusEu = souEu(q) ? 1.35 : 1;
    const nota = prog * linhaLimpa * espaco * distPeso * bonusEu * ruido;
    if (nota > melhorNota) { melhorNota = nota; melhor = { q, d, linhaLimpa }; }
  }
  return melhor;
}

// ===== CORES DE UNIFORMES E AUXILIARES DE IMPEDIMENTO =====
function coresSelecao(id) {
  if (!id) return null;
  if (!SELECOES[id]) {
    const conv = typeof selecaoConvidada === 'function' ? selecaoConvidada(id) : null;
    return conv ? { c1: conv.c1, c2: conv.c2 } : null;
  }
  if (id === 'BRA') return { c1: '#ffdf00', c2: '#009b3a' };
  const cs = lerSelecao(id).flag.split('+')[0].split(':')[1].split(',');
  return { c1: cs[0], c2: cs.find(x => x !== cs[0]) || (luz(cs[0]) > 0.5 ? '#14171a' : '#ffffff') };
}
function coresDoJogo(c, adv) {
  const dist = (a, b) => { const x = hexParaRgb(a), y = hexParaRgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  const a = { fundo: c.c1, borda: c.c2 };
  const opcoes = [[adv?.c1 || '#ffffff', adv?.c2 || '#14171a'], [adv?.c2 || '#14171a', adv?.c1 || '#ffffff'], ['#ffffff', '#14171a'], ['#14171a', '#ffffff']];
  const [fundo, borda] = opcoes.find(o => dist(o[0], a.fundo) > 130) || opcoes[2];
  return [a, { fundo, borda }].map(x => ({ ...x, txt: contraste(x.fundo) }));
}
function corGoleiro(cores, lado) {
  const dist = (a, b) => { const x = hexParaRgb(a), y = hexParaRgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  const paleta = lado === 0 ? ['#f2a33a', '#35d0ba', '#e868b8', '#c8e64c'] : ['#35d0ba', '#e868b8', '#f2a33a', '#7da8ff'];
  const escolhida = paleta.find(cor => cores.every(t => dist(cor, t.fundo) > 125)) || paleta[0];
  return { fundo: escolhida, txt: contraste(escolhida) };
}

// mede a linha do penúltimo defensor e o ponto do atacante no instante do passe em profundidade
function registrarSnapshotImpedimento(defensores, atacante, ladoAtaque, linhaAlvo, paraCampo) {
  const xsDef = defensores.map(d => paraCampo(ladoAtaque, d.x, d.y)[0]).sort((a, b) => b - a);
  const penultimo = xsDef[1] ?? linhaAlvo;
  const [axAtq, ayAtq] = paraCampo(ladoAtaque, atacante.x, atacante.y);
  const linhaAtq = limitar(Math.min(penultimo, Math.max(0.56, axAtq - 0.032)), 0.56, 0.84);
  const atacAtq = limitar(Math.max(axAtq, linhaAtq + 0.038), 0.60, 0.92);
  const [linhaTelaX] = paraCampo(ladoAtaque, linhaAtq, 0.5);
  const [atacTelaX, atacTelaY] = paraCampo(ladoAtaque, atacAtq, limitar(ayAtq, 0.1, 0.9));
  const [fundoTelaX] = paraCampo(ladoAtaque, 1, 0.5);
  return {
    lado: ladoAtaque,
    linhaTelaX: limitar(linhaTelaX, 0.06, 0.94),
    atacTelaX: limitar(atacTelaX, 0.06, 0.94),
    atacTelaY: limitar(atacTelaY, 0.08, 0.92),
    fundoTelaX
  };
}

// desenha linha tracejada de impedimento, zona adiantada, destaque no atacante e bandeira do assistente
function desenharImpedimentoCampo(ctx, imp, dim, relogio) {
  if (!imp || imp.t <= 0) return;
  const { W, H, MX, MY, CW, CH, px, py } = dim;
  const decorrido = imp.dur - imp.t;
  const alpha = Math.min(1, decorrido / 0.16) * Math.min(1, imp.t / 0.35);
  if (alpha <= 0.01) return;

  const lx = px(imp.linhaTelaX);
  const ax = px(imp.atacTelaX);
  const ay = py(imp.atacTelaY);
  const fx = px(imp.fundoTelaX);
  const corAtq = imp.anulado ? '#ff4d4f' : '#fbbf24';

  ctx.save();
  ctx.globalAlpha = alpha;

  // zona de impedimento suavemente destacada entre a linha defensiva e a linha de fundo
  const zMin = Math.min(lx, fx), zLarg = Math.abs(fx - lx);
  ctx.fillStyle = imp.anulado ? 'rgba(239, 68, 68, 0.13)' : 'rgba(251, 191, 36, 0.11)';
  ctx.fillRect(zMin, MY, zLarg, CH);

  // faixa entre a linha do último defensor e o atacante adiantado
  const gapMin = Math.min(lx, ax), gapLarg = Math.abs(ax - lx);
  ctx.fillStyle = imp.anulado ? 'rgba(239, 68, 68, 0.24)' : 'rgba(251, 191, 36, 0.22)';
  ctx.fillRect(gapMin, MY, gapLarg, CH);

  // linha tracejada do penúltimo defensor (azul/ciano VAR)
  ctx.lineWidth = 2.8;
  ctx.setLineDash([10, 7]);
  ctx.strokeStyle = '#38bdf8';
  ctx.beginPath(); ctx.moveTo(lx, MY); ctx.lineTo(lx, H - MY); ctx.stroke();

  // linha tracejada do atacante adiantado (vermelho/âmbar)
  ctx.strokeStyle = corAtq;
  ctx.beginPath(); ctx.moveTo(ax, MY); ctx.lineTo(ax, H - MY); ctx.stroke();
  ctx.setLineDash([]);

  // anel pulsante no ponto da infração do atacante
  const R = W * 0.0145;
  const pulso = 1.65 + Math.sin(relogio * 9) * 0.18;
  ctx.strokeStyle = corAtq;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(ax, ay, R * pulso, 0, Math.PI * 2); ctx.stroke();

  // bandeirinha do assistente erguida na lateral mais próxima do lance
  const topo = imp.atacTelaY < 0.5;
  const bx = limitar(lx, MX + 36, W - MX - 36);
  const by = topo ? MY - 2 : H - MY + 2;
  const balanco = Math.sin(relogio * 12) * 0.14;
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(balanco);
  const dirV = topo ? 1 : -1;
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, dirV * 24); ctx.stroke();
  // pano quadriculado amarelo/laranja da bandeira
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#14171a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, dirV * 24);
  ctx.lineTo(20, dirV * 18);
  ctx.lineTo(0, dirV * 11);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(0, dirV * 24);
  ctx.lineTo(10, dirV * 21);
  ctx.lineTo(0, dirV * 17.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // etiqueta discreta na linha de impedimento
  const rotulo = imp.anulado ? (imp.var ? _campoTr('campo.varImpedimento', 'VAR · IMPEDIMENTO') : _campoTr('campo.golAnulado', 'GOL ANULADO')) : _campoTr('campo.impedimento', 'IMPEDIMENTO');
  ctx.font = `800 ${Math.round(W * 0.013)}px sans-serif`;
  const tw = ctx.measureText(rotulo).width + 16;
  const th = 22;
  const tagX = limitar(lx - tw / 2, MX + 6, W - MX - tw - 6);
  const tagY = topo ? MY + 28 : H - MY - 28 - th;
  ctx.fillStyle = 'rgba(10, 20, 40, 0.88)';
  ctx.strokeStyle = corAtq;
  ctx.lineWidth = 1.6;
  ctx.fillRect(tagX, tagY, tw, th);
  ctx.strokeRect(tagX, tagY, tw, th);
  ctx.fillStyle = corAtq;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(rotulo, tagX + tw / 2, tagY + th / 2 + 0.5);

  ctx.restore();
}

function desenharGramadoCampo(ctx, dim, env) {
  const { W, H, MX, MY, CW, CH, px, py } = dim;
  for (let f = 0; f < 12; f++) { ctx.fillStyle = f % 2 ? '#24803f' : '#1f7539'; ctx.fillRect(f * W / 12, 0, W / 12 + 1, H); }
  desenharEnvCampo(ctx, env, 'desenharEntorno');
  ctx.strokeStyle = 'rgba(255,255,255,.82)'; ctx.lineWidth = 2.4;
  ctx.strokeRect(MX, MY, CW, CH);
  ctx.beginPath(); ctx.moveTo(W / 2, MY); ctx.lineTo(W / 2, H - MY); ctx.stroke();
  ctx.beginPath(); ctx.arc(W / 2, H / 2, CH * 0.135, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.beginPath(); ctx.arc(W / 2, H / 2, 3.2, 0, Math.PI * 2); ctx.fill();
  for (const s of [0, 1]) {
    const cx = (x, w) => (s ? px(1) - x - w : px(0) + x);
    const penX = s ? px(1) - CW * 0.105 : px(0) + CW * 0.105;
    ctx.strokeRect(cx(0, CW * 0.157), py(0.204), CW * 0.157, CH * 0.592);
    ctx.strokeRect(cx(0, CW * 0.052), py(0.365), CW * 0.052, CH * 0.27);
    ctx.beginPath(); ctx.arc(penX, H / 2, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(penX, H / 2, CH * 0.135, s ? Math.PI - 0.65 : -0.65, s ? Math.PI + 0.65 : 0.65); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.fillRect(cx(-MX * 0.62, MX * 0.62), py(0.444), MX * 0.62, CH * 0.112);
    ctx.strokeRect(cx(-MX * 0.62, MX * 0.62), py(0.444), MX * 0.62, CH * 0.112);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
  }
}

function desenharBolaCampo(ctx, bola, dim) {
  const { W, H, px, py } = dim;
  if (bola.rastro.length > 1) {
    for (let r = 0; r < bola.rastro.length; r++) {
      const pt = bola.rastro[r], frac = (r + 1) / bola.rastro.length;
      ctx.fillStyle = `rgba(255,255,255,${(frac * 0.32).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(px(pt.x), py(pt.y), W * 0.0048 * frac, 0, Math.PI * 2); ctx.fill();
    }
  }
  const bx = px(bola.x), by = py(bola.y), jr = typeof window !== 'undefined' ? window.JogarRender : null;
  if (jr?.desenharBola) {
    if (bola._ultBx != null) bola._ang = (bola._ang || 0) + Math.hypot(bx - bola._ultBx, by - bola._ultBy) * 0.14;
    bola._ultBx = bx; bola._ultBy = by;
    jr.desenharBola(ctx, bx, by, bola.z * H, bola._ang || 0, W / 1050);
    return;
  }
  const rb = W * 0.0062, alt = bola.z * H;
  ctx.fillStyle = `rgba(0,0,0,${Math.max(0.14, 0.36 - bola.z * 5).toFixed(2)})`;
  ctx.beginPath(); ctx.ellipse(bx + 1.5 + alt * 0.25, by + 3 + alt * 0.15, rb * (1 + bola.z * 3), rb * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#14171a'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(bx, by - alt, rb * (1 + bola.z * 7.5), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

// ===== INTEGRAÇÃO: ESTÁDIO AMBIENTE E SOM (MODO ASSISTIDO) =====
function somCampo(fn, ...a) { const s = typeof window !== 'undefined' ? window.PartidaSom : null; if (s && typeof s[fn] === 'function') s[fn](...a); }
function desenharEnvCampo(ctx, env, fn) { if (env?.amb && typeof window !== 'undefined') window.EstadioAmbiente?.[fn]?.(ctx, env.amb, env.geom); }
function encerrarVarCampo(env) { if (!env) return; env.varT = 0; env.varDec = null; if (typeof window !== 'undefined') window.EstadioAmbiente?.encerrarVar?.(env.amb); }

function criarAmbienteCampo(dim, cfg, ladoMeu) {
  const ea = typeof window !== 'undefined' ? window.EstadioAmbiente : null;
  const { W, H, MX, MY, CH } = dim;
  const geom = { W, H, MX, MY, x0: MX, x1: W - MX, y0: MY, y1: H - MY, cx: W / 2, cy: H / 2, golY0: MY + CH * 0.444, golY1: MY + CH * 0.556 };
  const c0 = cfg.cores?.[0], c1 = cfg.cores?.[1];
  const cores = { meu: { c1: c0?.fundo || '#1b66c9', c2: c0?.borda || '#fff' }, adv: { c1: c1?.fundo || '#d93829', c2: c1?.borda || '#fff' } };
  return { amb: ea?.criar?.({ geom, ladoMeu, cores, bancos: cfg.bancos }) || null, geom, varT: 0, varDec: null, fim: false, ini: false };
}

function atualizarAmbienteCampo(env, dt, est) {
  const ea = typeof window !== 'undefined' ? window.EstadioAmbiente : null;
  if (!env.ini && est.minuto < 90) { env.ini = true; somCampo('apito', 'curto'); }
  if (!env.fim && est.minuto >= 90) { env.fim = true; somCampo('apito', 'fim'); }
  if (env.varT > 0) {
    env.varT = Math.max(0, env.varT - dt);
    if (env.varDec != null && env.varT <= 0.75) { somCampo('varDecisao', env.varDec); env.varDec = null; }
    if (env.varT === 0 && !est.impedimento) ea?.encerrarVar?.(env.amb);
  }
  if (!ea || !env.amb) return;
  const varAtivo = !!(env.varT > 0 || (est.impedimento && est.impedimento.var));
  ea.atualizar(env.amb, dt, { geom: env.geom, ladoMeu: est.ladoMeu, bola: est.bola, jogadores: est.todos, varAtivo });
  if (!env.amb.replay.ativo) {
    const jogs = est.todos.map(p => ({ x: p.x, y: p.y, t: p.lado, eu: est.souEu(p), gk: p.ehGol }));
    ea.gravarFrameReplay(env.amb, { bx: est.bola.x, by: est.bola.y, bz: est.bola.z, jogs }, dt);
  }
}

function acionarLanceAmbiente(env, l, info) {
  const ea = typeof window !== 'undefined' ? window.EstadioAmbiente : null;
  const amb = env?.amb, t = l?.t, lado = l?.lado ? -1 : 1, imp = info?.imp;
  const xRef = imp?.linhaTelaX ?? info?.bola?.x ?? 0.5;
  const abrirVar = (veredito, cor, anulado) => {
    somCampo('varInicio'); env.varT = imp ? imp.dur : 2.8; env.varDec = !!anulado;
    ea?.iniciarReplayVar?.(amb, { titulo: _campoTr('campo.varReplay', 'VAR · REPLAY'), veredito, corVeredito: cor, lado, linhaImpX: imp?.linhaTelaX ?? null, atacX: imp?.atacTelaX ?? null, atacY: imp?.atacTelaY ?? null, sintetica: { dir: info?.dir || 1 } });
  };
  if (t === 'gol') {
    ea?.acionarEvento?.(amb, 'gol', { lado }); somCampo('apito', 'gol'); somCampo('gol', l.lado === 0);
    if (l.var) abrirVar(_campoTr('campo.golConfirmado', 'GOL CONFIRMADO'), '#22c55e', false);
  } else if (t === 'impedimento' || t === 'gol_anulado') {
    ea?.acionarEvento?.(amb, 'impedimento', { lado, x: xRef, metade: xRef >= 0.5 ? 1 : -1 });
    if (l.var) abrirVar(t === 'gol_anulado' ? _campoTr('campo.golAnuladoImp', 'GOL ANULADO · IMPEDIMENTO') : _campoTr('campo.impedimento', 'IMPEDIMENTO'), '#ef4444', true);
    else somCampo('impedimento');
  } else if (t === 'falta' || t === 'penalti' || t === 'cartao' || t === 'amarelo' || t === 'vermelho') {
    ea?.acionarEvento?.(amb, 'falta', { lado }); somCampo('falta', t === 'penalti' || t === 'vermelho');
    if (l.var) abrirVar(t === 'penalti' ? _campoTr('campo.penaltiConfirmado', 'PÊNALTI CONFIRMADO') : _campoTr('campo.revisaoVar', 'REVISÃO VAR'), '#facc15', false);
  } else if (t === 'trave') {
    ea?.acionarEvento?.(amb, 'quase', { lado }); somCampo('trave'); somCampo('quaseGol');
  } else {
    ea?.acionarEvento?.(amb, 'quase', { lado }); somCampo('quaseGol');
    if (l.var) abrirVar(_campoTr('campo.revisaoVar', 'REVISÃO VAR'), '#38bdf8', false);
  }
}
