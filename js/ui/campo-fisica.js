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
const distEnt = (a, b) => distMetrica(a.x, a.y, b.x, b.y);
const tempoPasse = d => limitar(d / VEL_PASSE, 0.22, 0.92);
const viesForca = (lado, dif = 0) => limitar((lado === 0 ? dif : -dif) / 16, -1, 1);

function taxaDisputaCampo(ladoDono, px, dif = 0, querRoubarParaLance = false) {
  if (querRoubarParaLance) return 5.2;
  const base = px > 0.72 ? 2.2 : px > 0.58 ? 1.0 : 0.55;
  return base * (1 - viesForca(ladoDono, dif) * 0.48);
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
  const atacando = p.lado === comBola, v = viesForca(p.lado, dif), empurra = v * 0.045;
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
  return { x, y, vel: (atacando ? 0.115 : 0.125) * (1 + v * 0.06), pressa: 2.8 };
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
    const linhaLimpa = minLinha < 0.028 ? (v < 0 ? 0.22 : 0.08) : minLinha < 0.05 ? (v < 0 ? 0.62 : 0.45) : 1.0;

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
    prog *= dx > 0 ? 1 + v * 0.18 : 1 - v * 0.1;

    // distância confortável de passe (nem colado, nem balão aleatório)
    const distPeso = d >= 0.11 && d <= 0.34 ? 1.15 : 0.68;
    const ruido = 0.82 + Math.random() * 0.36;
    const bonusEu = souEu(q) ? 1.35 : 1;
    const nota = prog * linhaLimpa * espaco * distPeso * bonusEu * ruido;
    if (nota > melhorNota) { melhorNota = nota; melhor = { q, d, linhaLimpa }; }
  }
  return melhor;
}
