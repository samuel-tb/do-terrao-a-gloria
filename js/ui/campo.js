// ===== CAMPO ANIMADO (canvas, visto de cima) =====
// Encena uma partida já decidida: os lances têm minuto marcado e a bola chega ao gol na hora certa.
// "Quadro de ataque": x vai de 0 (gol próprio) a 1 (gol rival), y de 0 a 1. paraCampo() converte para a tela.

const FORMACAO = [[0.04, 0.5], [0.22, 0.84], [0.17, 0.62], [0.17, 0.38], [0.22, 0.16], [0.35, 0.5], [0.46, 0.3], [0.52, 0.64], [0.72, 0.85], [0.78, 0.5], [0.72, 0.15]];
const NUM_CAMISA = [1, 2, 3, 4, 6, 5, 8, 10, 7, 9, 11];
const VAGA_POSICAO = { GOL: 0, LD: 1, ZAG: 2, LE: 4, VOL: 5, MC: 6, MEI: 7, PD: 8, CA: 9, PE: 10 };
const SEG_LANCE = 5.5, SEG_DOMINIO = 0.35, SEG_CHUTE = 0.25; // segundos reais
const VEL_PASSE = 0.5, VEL_CHUTE = 0.8; // campos por segundo: o chute é sempre bem mais rápido que a corrida

function coresSelecao(id) {
  if (!SELECOES[id]) return null;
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

function criarCampo(canvas, cfg) {
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height, MX = W * 0.045, MY = H * 0.05, CW = W - MX * 2, CH = H - MY * 2;
  const px = x => MX + x * CW, py = y => MY + y * CH;
  const acaso = (a, b) => a + Math.random() * (b - a);
  let relogio = 0, tempo = cfg.min >= 45 ? 2 : 1, dono = null, voo = null, cron = 1, fase = 0, festa = 0, ator = null;
  let i = cfg.lances.findIndex(l => l.m > cfg.min);
  if (i < 0) i = cfg.lances.length;
  const bola = { x: 0.5, y: 0.5, z: 0 };

  const paraDireita = lado => (lado === 0) === (tempo === 1);
  const paraCampo = (lado, x, y) => (paraDireita(lado) ? [x, y] : [1 - x, 1 - y]);
  const times = [0, 1].map(lado => FORMACAO.map(([x, y], k) => {
    const [cx, cy] = paraCampo(lado, x * 0.6, y);
    return { lado, k, x: cx, y: cy, vx: 0, vy: 0, fase: Math.random() * 6.3 };
  }));
  const jogador = d => times[d.lado][d.k];
  const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 0.65);
  const tempoPasse = d => limitar(d / VEL_PASSE, 0.25, 0.95);
  const souEu = p => p.lado === 0 && cfg.jogou && p.k === cfg.vaga && cfg.minuto() >= cfg.entrou;

  function saida(lado) {
    dono = { lado, k: 9 }; voo = null; fase = 0; ator = null; cron = 1.2;
    Object.assign(bola, { x: 0.5, y: 0.5, z: 0 });
    Object.assign(jogador(dono), { x: 0.5, y: 0.5, vx: 0, vy: 0 });
  }
  function passar(alvo, dur, ponto = null) {
    voo = { x: bola.x, y: bola.y, t: 0, dur: Math.max(0.05, dur), alvo, ponto, alto: dur > 0.7 };
    dono = null;
  }
  const maisPerto = (lado, x, y, menos = -1) => times[lado].reduce((m, p) => (p.k !== menos && p.k !== 0 && Math.hypot(p.x - x, (p.y - y) * 0.65) < Math.hypot(m.x - x, (m.y - y) * 0.65) ? p : m), times[lado][menos === 5 ? 6 : 5]);

  // toque de bola comum, entre um lance e outro
  function decidirPasse() {
    const p = jogador(dono), rival = 1 - dono.lado;
    const xAtaque = q => (paraDireita(q.lado) ? q.x : 1 - q.x);
    if (Math.random() < (xAtaque(p) > 0.8 ? 0.45 : 0.13)) {
      const r = maisPerto(rival, p.x, p.y);
      passar({ lado: rival, k: r.k }, 0.35); cron = acaso(0.7, 1.5); return;
    }
    const opcoes = times[dono.lado].filter(q => q.k !== p.k && (q.k !== 0 || xAtaque(p) < 0.25)).map(q => {
      const d = Math.hypot(q.x - p.x, (q.y - p.y) * 0.65);
      return { q, d, v: (d > 0.06 && d < 0.42 ? 1 : 0.05) * Math.exp((xAtaque(q) - xAtaque(p)) * 2.2) * Math.random() * (souEu(q) ? 1.5 : 1) };
    }).sort((a, b) => b.v - a.v);
    const { q, d } = opcoes[0];
    passar({ lado: dono.lado, k: q.k }, tempoPasse(d));
    cron = acaso(0.6, 1.7);
  }

  // jogada ensaiada que termina no minuto exato do lance: 1 = armação, 2 = último passe, 3 = chute
  function conduzirLance(l, resta) {
    if (fase === 0) {
      if (festa > 0) { if (resta > 2.6) return; festa = 0; saida(l.lado); } // ainda comemorando o gol anterior
      const meu = l.lado === 0 && cfg.jogou && cfg.minuto() >= cfg.entrou, eu = l.eu && l.lado === 0;
      const livre = [7, 8, 9, 10].filter(k => !(cfg.jogou && l.lado === 0 && k === cfg.vaga));
      const final = eu ? cfg.vaga : livre[Math.floor(Math.random() * livre.length)];
      const outros = [6, 7, 8, 10].filter(k => k !== final && !(l.lado === 0 && cfg.jogou && k === cfg.vaga));
      const jaTem = dono && dono.lado === l.lado && dono.k !== final && dono.k && !(meu && dono.k === cfg.vaga) ? dono.k : null;
      const passe = l.assEu ? cfg.vaga : resta < 3 && jaTem ? jaTem : outros[Math.floor(Math.random() * outros.length)];
      const lateral = Math.random() < 0.5 ? -1 : 1;
      ator = { lado: l.lado, final, passe, px: 0.7, py: 0.5 + lateral * acaso(0.16, 0.3), fx: acaso(0.78, 0.86), fy: 0.5 - lateral * acaso(0.02, 0.15) };
      const canto = Math.random() < 0.5 ? -1 : 1;
      ator.alvo = l.t === 'gol' ? [1.018, 0.5 + canto * 0.038] : l.t === 'defesa' ? [0.972, 0.5 + canto * 0.035] : [1.03, 0.5 + canto * acaso(0.09, 0.15)];
      fase = 1;
      if (!dono || dono.lado !== l.lado || dono.k !== passe) {
        const p = times[l.lado][passe];
        passar({ lado: l.lado, k: passe }, Math.min(tempoPasse(dist(bola, p)), resta * 0.3));
      }
    }
    // o último passe vai no espaço, onde o atacante vai chegar, e deixa só o tempo de dominar e bater
    if (fase === 1) {
      const [x, y] = paraCampo(l.lado, ator.fx, ator.fy), dur = tempoPasse(dist(bola, { x, y }));
      if (resta <= dur + SEG_DOMINIO + SEG_CHUTE) { fase = 2; passar({ lado: l.lado, k: ator.final }, Math.min(dur, Math.max(0.12, resta - 0.35))); }
    }
    if (fase === 2) {
      const [x, y] = paraCampo(l.lado, ...ator.alvo);
      if (resta <= limitar(dist(bola, { x, y }) / VEL_CHUTE, 0.12, 0.5)) { fase = 3; passar(null, Math.max(0.05, resta), [x, y]); }
    }
    if (resta > 0) return;
    i++; fase = 0; voo = null;
    if (l.t === 'gol') { festa = 2.6; dono = null; } else { ator = null; dono = { lado: 1 - l.lado, k: 0 }; cron = 1.1; }
    cfg.aoLance?.(l);
  }

  function passo(dt, minuto, segMin) {
    relogio += dt;
    if (tempo === 1 && minuto >= 45) { tempo = 2; times.flat().forEach(p => { p.x = 1 - p.x; p.y = 1 - p.y; }); festa = 0; saida(1); }
    const l = cfg.lances[i], resta = l ? (l.m - minuto) * segMin : Infinity;
    if (festa > 0) { festa -= dt; if (festa <= 0) saida(1 - ator.lado); }
    if (l && resta <= SEG_LANCE) conduzirLance(l, resta);
    else if (dono && !festa) { cron -= dt; if (cron <= 0) decidirPasse(); }

    if (voo) {
      voo.t += dt;
      const a = Math.min(1, voo.t / voo.dur), destino = voo.ponto || (q => [q.x, q.y])(jogador(voo.alvo));
      bola.x = voo.x + (destino[0] - voo.x) * a; bola.y = voo.y + (destino[1] - voo.y) * a;
      bola.z = voo.alto ? Math.sin(a * Math.PI) * 0.03 : 0;
      if (a >= 1) { if (voo.alvo) dono = voo.alvo; voo = null; }
    }
    mover(dt);
    if (dono) {
      const p = jogador(dono), frente = paraDireita(dono.lado) ? 0.011 : -0.011;
      bola.x += (p.x + frente - bola.x) * Math.min(1, dt * 14); bola.y += (p.y + 0.008 - bola.y) * Math.min(1, dt * 14); bola.z = 0;
    }
  }

  function mover(dt) {
    const comBola = dono?.lado ?? voo?.alvo?.lado ?? ator?.lado ?? 0;
    const marcador = dono ? maisPerto(1 - dono.lado, bola.x, bola.y) : null;
    for (const p of times.flat()) {
      const [bx, by] = paraCampo(p.lado, bola.x, bola.y), [ox, oy] = FORMACAO[p.k];
      let x, y, vel = 0.095, pressa = 2.2;
      if (p.k === 0) { x = 0.025 + bx * 0.05; y = 0.5 + (by - 0.5) * 0.18; }
      else {
        x = limitar(ox * 0.62 + bx * 0.42 + (p.lado === comBola ? 0.03 : -0.05), 0.08, 0.93);
        y = limitar(oy + (by - oy) * 0.2, 0.05, 0.95);
        x += Math.sin(relogio * 0.7 + p.fase) * 0.012; y += Math.cos(relogio * 0.6 + p.fase) * 0.018;
      }
      if (ator && p.lado === ator.lado && fase) {
        if (p.k === ator.passe) { x = ator.px; y = ator.py; vel = 0.17; pressa = 5; }
        if (p.k === ator.final) { x = ator.fx; y = ator.fy; vel = fase === 1 ? 0.2 : 0.26; pressa = 6; }
      } else if (ator && fase === 3 && p.k === 0) { x = 0.025; y = 0.5 - (ator.alvo[1] - 0.5) * (cfg.lances[i]?.t === 'defesa' ? 1 : -0.6); vel = 0.4; pressa = 12; }
      if (festa > 0 && ator && p.lado === ator.lado && p.k) { x = 0.9; y = 0.12 + (p.k % 4) * 0.02; vel = 0.12; if (p.k !== ator.final) x -= 0.02 * (1 + p.k % 5); }
      let [cx, cy] = paraCampo(p.lado, x, y);
      if (dono && p.lado === dono.lado && p.k === dono.k && !fase && p.k) { cx += paraDireita(p.lado) ? 0.05 : -0.05; vel = 0.1; }
      if (p === marcador && !fase) { cx = bola.x + (paraDireita(p.lado) ? -0.022 : 0.022); cy = bola.y; }
      const dx = cx - p.x, dy = (cy - p.y) * 0.65, d = Math.hypot(dx, dy) || 1, v = Math.min(vel, d * pressa), k = Math.min(1, dt * (pressa > 10 ? 20 : 5));
      p.vx += (dx / d * v - p.vx) * k; p.vy += (dy / d * v / 0.65 - p.vy) * k;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }

  function gramado() {
    for (let f = 0; f < 12; f++) { ctx.fillStyle = f % 2 ? '#24803f' : '#1f7539'; ctx.fillRect(f * W / 12, 0, W / 12 + 1, H); }
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(MX, MY, CW, CH);
    ctx.beginPath(); ctx.moveTo(W / 2, MY); ctx.lineTo(W / 2, H - MY); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, H / 2, CH * 0.135, 0, 7); ctx.stroke();
    for (const s of [0, 1]) {
      const cx = (x, w) => (s ? px(1) - x - w : px(0) + x);
      ctx.strokeRect(cx(0, CW * 0.157), py(0.204), CW * 0.157, CH * 0.592);
      ctx.strokeRect(cx(0, CW * 0.052), py(0.365), CW * 0.052, CH * 0.27);
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(cx(-MX * 0.6, MX * 0.6), py(0.446), MX * 0.6, CH * 0.108);
      ctx.strokeRect(cx(-MX * 0.6, MX * 0.6), py(0.446), MX * 0.6, CH * 0.108);
    }
  }
  function desenharCampo() {
    gramado();
    const R = W * 0.0145;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const p of times.flat().sort((a, b) => a.y - b.y)) {
      const x = px(p.x), y = py(p.y), cor = cfg.cores[p.lado], eu = souEu(p);
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + 2, y + R * 0.8, R, R * 0.5, 0, 0, 7); ctx.fill();
      if (eu) { ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y, R * 1.55 + Math.sin(relogio * 4) * 1.5, 0, 7); ctx.stroke(); }
      ctx.fillStyle = p.k ? cor.fundo : '#f2a33a'; ctx.strokeStyle = p.k ? cor.borda : '#14171a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = p.k ? cor.txt : '#14171a'; ctx.font = `700 ${R * 1.05}px sans-serif`; ctx.fillText(NUM_CAMISA[p.k], x, y + 1);
      if (eu) {
        ctx.font = `700 ${R * 1.15}px sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.75)';
        const ny = y < H * 0.12 ? y + R * 2.7 : y - R * 2.5;
        ctx.strokeText(cfg.nome, x, ny); ctx.fillStyle = '#ffd84a'; ctx.fillText(cfg.nome, x, ny);
      }
    }
    const bx = px(bola.x), by = py(bola.y), rb = W * 0.0062;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(bx + 1.5, by + 3, rb, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#14171a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(bx, by - bola.z * H, rb * (1 + bola.z * 8), 0, 7); ctx.fill(); ctx.stroke();
  }

  saida(tempo === 1 ? 0 : 1);
  return { passo, desenhar: desenharCampo, estado: () => ({ bola: { ...bola }, fase, tempo, i, dono }) };
}
