// ===== AMBIENTE DO ESTÁDIO: TORCIDA, BANCOS, ARBITRAGEM E VAR PiP =====
// Módulo compartilhado entre o modo Jogar e o modo Assistido.
(function () {
  'use strict';

  const PALETA_JUIZ = ['#18181b', '#facc15', '#06b6d4', '#ec4899', '#84cc16', '#f97316'];
  const PELES = ['#f2c9a0', '#e0a97c', '#c68652', '#8d5524', '#6b3e1b'];
  const CABELOS = ['#1a1412', '#3b2618', '#6b4a2b', '#c29b4a', '#111111'];
  const NEUTROS = ['#e2e8f0', '#94a3b8', '#475569', '#cbd5e1', '#f8fafc', '#334155'];
  const clamp = (v, a, b) => (v < a ? a : (v > b ? b : v));

  function hexParaRgb(hex) {
    const s = String(hex || '').replace('#', '').trim();
    if (s.length === 3) return [parseInt(s[0] + s[0], 16), parseInt(s[1] + s[1], 16), parseInt(s[2] + s[2], 16)];
    if (s.length !== 6) return null;
    const r = parseInt(s.slice(0, 2), 16), g = parseInt(s.slice(2, 4), 16), b = parseInt(s.slice(4, 6), 16);
    return Number.isNaN(r) ? null : [r, g, b];
  }

  function distCor(a, b) {
    const rm = (a[0] + b[0]) * 0.5, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
    return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db);
  }

  function extrairCoresTimes(cores) {
    const c = cores || {}, a = Array.isArray(c) ? c[0] : c.meu, b = Array.isArray(c) ? c[1] : c.adv;
    if (a || b) return { meu1: (a && (a.c1 || a.fundo)) || '#1b66c9', meu2: (a && (a.c2 || a.texto)) || '#ffffff', adv1: (b && (b.c1 || b.fundo)) || '#d93829', adv2: (b && (b.c2 || b.texto)) || '#ffffff' };
    return { meu1: c.p1 || '#1b66c9', meu2: c.p2 || '#ffffff', adv1: c.s1 || '#d93829', adv2: c.s2 || '#ffffff' };
  }

  function escolherCorJuiz(cores) {
    const t = extrairCoresTimes(cores), refs = [t.meu1, t.meu2, t.adv1, t.adv2].map(hexParaRgb).filter(Boolean);
    let melhor = PALETA_JUIZ[0], melhorDist = -1;
    for (let i = 0; i < PALETA_JUIZ.length; i++) {
      const rgb = hexParaRgb(PALETA_JUIZ[i]);
      let minD = Infinity;
      for (let j = 0; j < refs.length; j++) { const d = distCor(rgb, refs[j]); if (d < minD) minD = d; }
      if (minD > melhorDist) { melhorDist = minD; melhor = PALETA_JUIZ[i]; }
    }
    return { camisa: melhor, calcao: '#111827', meiao: melhor };
  }

  function retRedondo(ctx, x, y, w, h, r) { ctx.beginPath(); if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }

  function normalizarGeom(geom) {
    const W = (geom && geom.W) || 1050, H = (geom && geom.H) || 680;
    const MX = geom && Number.isFinite(geom.MX) ? geom.MX : Math.round(W * 0.045);
    const MY = geom && Number.isFinite(geom.MY) ? geom.MY : Math.round(H * 0.05);
    return { W, H, MX, MY, CW: W - MX * 2, CH: H - MY * 2 };
  }

  const paraPx = (x, y, g) => ((x >= -0.2 && x <= 1.2 && y >= -0.2 && y <= 1.2 && g.W > 120) ? [g.MX + x * g.CW, g.MY + y * g.CH] : [x, y]);

  function criarTorcida(tCores, ladoMeu) {
    const lista = [];
    let seed = 1337;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const visEsq = ladoMeu < 0;
    const encher = (borda, u0, u1, n, filas, fnVis) => {
      for (let fila = 0; fila < filas; fila++) {
        const shift = (fila % 2) * 0.5;
        for (let i = 0; i < n; i++) {
          const u = u0 + ((i + shift) / n) * (u1 - u0);
          if (u < u0 - 0.005 || u > u1 + 0.005) continue;
          const setorVis = fnVis(u), ladoTime = rnd() < 0.06 ? -1 : (setorVis ? (rnd() < 0.91 ? 1 : 0) : (rnd() < 0.95 ? 0 : 1));
          const c1 = ladoTime === 0 ? tCores.meu1 : (ladoTime === 1 ? tCores.adv1 : NEUTROS[Math.floor(rnd() * NEUTROS.length)]);
          const c2 = ladoTime === 0 ? tCores.meu2 : (ladoTime === 1 ? tCores.adv2 : '#cbd5e1');
          const usaSec = ladoTime >= 0 && rnd() < 0.17, itemR = rnd();
          lista.push({
            borda, u, fila, jit: (rnd() - 0.5) * 0.004, ladoTime, cor: usaSec ? c2 : c1, cor2: usaSec ? c1 : c2,
            listra: ladoTime >= 0 && rnd() < 0.45, pele: PELES[Math.floor(rnd() * PELES.length)],
            cabelo: CABELOS[Math.floor(rnd() * CABELOS.length)], fase: rnd() * Math.PI * 2,
            item: itemR < 0.08 ? 'bandeira' : (itemR < 0.20 ? 'cachecol' : null)
          });
        }
      }
    };
    // Arquibancada lotada (mandante predominante + setor visitante dedicado)
    encher('bot', -0.02, 1.02, 108, 3, u => (visEsq ? u < 0.12 : u > 0.88));
    encher('top', -0.02, 0.295, 34, 3, u => visEsq && u < 0.18);
    encher('top', 0.705, 1.02, 34, 3, u => !visEsq && u > 0.82);
    for (let s = 0; s < 2; s++) {
      const borda = s === 0 ? 'esq' : 'dir', ehVis = (s === 0) === visEsq;
      encher(borda, 0.01, 0.375, 25, 3, () => ehVis);
      encher(borda, 0.625, 0.99, 25, 3, () => false);
      encher(borda, 0.385, 0.615, 16, 1, () => ehVis);
    }
    return lista;
  }

  function escolherColete(corTime, pref) {
    const rgbT = hexParaRgb(corTime), cands = [pref, '#facc15', '#38bdf8', '#f97316', '#22c55e'];
    if (!rgbT) return pref;
    let melhor = cands[0], maxD = -1;
    for (let i = 0; i < cands.length; i++) {
      const rgb = hexParaRgb(cands[i]), d = rgb ? distCor(rgb, rgbT) : 0;
      if (d > maxD) { maxD = d; melhor = cands[i]; }
    }
    return melhor;
  }

  function criarBanco(lista, time, ladoCampo, cor, cor2) {
    const src = Array.isArray(lista) ? lista : [], reservas = [];
    for (let i = 0; i < 5; i++) {
      const item = src[i] || { num: 12 + i, nome: 'Res ' + (i + 1) };
      reservas.push({
        num: item.num != null ? item.num : 12 + i, nome: item.nome || '',
        pele: PELES[(i * 3 + (ladoCampo > 0 ? 2 : 0)) % PELES.length],
        cabelo: CABELOS[(i * 2 + (ladoCampo > 0 ? 1 : 0)) % CABELOS.length],
        fase: i * 1.17 + (ladoCampo > 0 ? 0.6 : 0)
      });
    }
    return { ladoCampo, time, cor, cor2, colete: escolherColete(cor, ladoCampo < 0 ? '#facc15' : '#38bdf8'), reservas };
  }

  function criar(cfg) {
    const c = cfg || {}, tCores = extrairCoresTimes(c.cores), ladoMeu = c.ladoMeu === -1 ? -1 : 1;
    const corJuiz = escolherCorJuiz(c.cores), bCfg = c.bancos || {};
    const bancoEsq = ladoMeu > 0 ? criarBanco(bCfg.meu, 'meu', -1, tCores.meu1, tCores.meu2) : criarBanco(bCfg.adv, 'adv', -1, tCores.adv1, tCores.adv2);
    const bancoDir = ladoMeu > 0 ? criarBanco(bCfg.adv, 'adv', 1, tCores.adv1, tCores.adv2) : criarBanco(bCfg.meu, 'meu', 1, tCores.meu1, tCores.meu2);
    return {
      cores: tCores, ladoMeu, tempo: 0, _W: 1050,
      juiz: { x: 525, y: 360, vx: 0, vy: 0, ang: 0, fase: 0, cor: corJuiz, estado: 'campo', gestoVarT: 0, apitoT: 0, cartaoT: 0, corCartao: '#facc15', _init: false },
      bandeirinhas: [
        { x: 740, y: 24, vx: 0, ladoY: -1, metade: 1, fase: 0, levantadaT: 0, _init: false },
        { x: 310, y: 656, vx: 0, ladoY: 1, metade: -1, fase: 1.7, levantadaT: 0, _init: false }
      ],
      torcida: criarTorcida(tCores, ladoMeu), humor: { tipo: 'normal', t: 0, lado: 0 },
      bancos: [bancoEsq, bancoDir], varMonitor: { ativo: false, pulso: 0 },
      replay: { buffer: [], gravCd: 0, ativo: false, frames: [], tempo: 0, titulo: '', subtitulo: '', veredito: '', corVeredito: '#38bdf8', linhaImpX: null, atacX: null, atacY: null }
    };
  }

  function acionarEvento(amb, tipo, dados) {
    if (!amb) return;
    const d = dados || {};
    if (tipo === 'gol') { amb.humor = { tipo: 'gol', t: 3.5, lado: d.lado || 0 }; amb.juiz.apitoT = 1.2; }
    else if (tipo === 'falta') { amb.humor = { tipo: 'falta', t: 2.2, lado: d.lado || 0 }; amb.juiz.apitoT = 0.85; amb.juiz.cartaoT = 1.6; amb.juiz.corCartao = d.vermelho ? '#ef4444' : '#facc15'; }
    else if (tipo === 'impedimento') {
      const met = d.metade != null ? (d.metade >= 0 ? 1 : -1) : (d.x != null ? (d.x <= 1.5 ? (d.x >= 0.5 ? 1 : -1) : (d.x >= (amb._W || 1050) * 0.5 ? 1 : -1)) : 1);
      for (let i = 0; i < amb.bandeirinhas.length; i++) if (amb.bandeirinhas[i].metade === met) amb.bandeirinhas[i].levantadaT = 2.8;
      amb.humor = { tipo: 'falta', t: 2.4, lado: d.lado || 0 }; amb.juiz.apitoT = 0.9;
    } else if (tipo === 'quase') amb.humor = { tipo: 'quase', t: 1.8, lado: d.lado || 0 };
    else if (tipo === 'var') { amb.varMonitor.ativo = true; amb.juiz.estado = 'indoVar'; amb.humor = { tipo: 'var', t: 4.5, lado: d.lado || 0 }; }
    else if (tipo === 'varFim') encerrarVar(amb);
  }

  function gravarFrameReplay(amb, snap, dt) {
    if (!amb || !snap) return;
    const rep = amb.replay;
    rep.gravCd -= (dt || 0.016);
    if (rep.gravCd > 0) return;
    rep.gravCd = 0.04;
    const jogs = Array.isArray(snap.jogs) ? snap.jogs.map(j => ({ x: j.x, y: j.y, t: j.t, eu: !!j.eu, gk: !!j.gk })) : [];
    rep.buffer.push({ bx: snap.bx, by: snap.by, bz: snap.bz || 0, jogs, linhaImpX: snap.linhaImpX != null ? snap.linhaImpX : null, atacX: snap.atacX != null ? snap.atacX : null, atacY: snap.atacY != null ? snap.atacY : null });
    if (rep.buffer.length > 65) rep.buffer.shift();
  }

  function gerarReplaySintetico(opts) {
    const s = (opts && opts.sintetica) || {}, dir = s.dir != null ? (s.dir >= 0 ? 1 : -1) : 1;
    const linX = opts && opts.linhaImpX != null ? opts.linhaImpX : (dir > 0 ? 0.74 : 0.26);
    const atacAlvoX = opts && opts.atacX != null ? opts.atacX : (linX + dir * 0.03);
    const atacAlvoY = opts && opts.atacY != null ? opts.atacY : 0.44, frames = [];
    for (let i = 0; i < 35; i++) {
      const f = i / 34, pasX = linX - dir * 0.24 + dir * 0.04 * f, pasY = 0.56;
      const atkX = atacAlvoX - dir * 0.09 * (1 - f), atkY = atacAlvoY + 0.04 * (1 - f);
      const pBola = clamp((f - 0.22) / 0.62, 0, 1), defX = linX - dir * 0.012 * (1 - f);
      frames.push({
        bx: pasX + (atkX - pasX) * pBola, by: pasY + (atkY - pasY) * pBola, bz: Math.sin(pBola * Math.PI) * 0.02, linhaImpX: linX, atacX: atkX, atacY: atkY,
        jogs: [{ x: pasX, y: pasY, t: 0, eu: false, gk: false }, { x: atkX, y: atkY, t: 0, eu: true, gk: false }, { x: defX, y: 0.36, t: 1, eu: false, gk: false }, { x: defX - dir * 0.015, y: 0.58, t: 1, eu: false, gk: false }, { x: dir > 0 ? 0.94 : 0.06, y: 0.5, t: 1, eu: false, gk: true }]
      });
    }
    return frames;
  }

  function iniciarReplayVar(amb, opts) {
    if (!amb) return;
    const o = opts || {}, rep = amb.replay;
    amb.varMonitor.ativo = true; amb.juiz.estado = 'indoVar'; amb.humor = { tipo: 'var', t: 4.5, lado: o.lado || 0 };
    rep.ativo = true; rep.tempo = 0; rep.titulo = o.titulo || 'VAR · REPLAY';
    rep.subtitulo = o.subtitulo || ''; rep.veredito = o.veredito || ''; rep.corVeredito = o.corVeredito || '#38bdf8';
    rep.linhaImpX = o.linhaImpX != null ? o.linhaImpX : null; rep.atacX = o.atacX != null ? o.atacX : null; rep.atacY = o.atacY != null ? o.atacY : null;
    rep.frames = rep.buffer.length >= 8 ? rep.buffer.slice() : gerarReplaySintetico(o);
  }

  function encerrarVar(amb) {
    if (!amb) return;
    amb.varMonitor.ativo = false; amb.replay.ativo = false;
    if (amb.juiz.estado === 'indoVar' || amb.juiz.estado === 'noVar') amb.juiz.estado = 'voltando';
    amb.juiz.gestoVarT = 0;
  }

  function atualizar(amb, dt, est) {
    if (!amb) return;
    const d = clamp(dt || 0, 0, 0.1), e = est || {}, g = normalizarGeom(e.geom);
    amb._W = g.W; amb.tempo += d;
    if (e.ladoMeu === -1 || e.ladoMeu === 1) amb.ladoMeu = e.ladoMeu;
    if (amb.humor.t > 0) { amb.humor.t = Math.max(0, amb.humor.t - d); if (amb.humor.t === 0) amb.humor.tipo = 'normal'; }
    amb.varMonitor.pulso += d * (amb.varMonitor.ativo ? 5.5 : 1.4);

    const j = amb.juiz;
    if (!j._init) { j.x = g.W * 0.5; j.y = g.H * 0.5 + 28; j._init = true; }
    if (j.apitoT > 0) j.apitoT = Math.max(0, j.apitoT - d);
    if (j.cartaoT > 0) j.cartaoT = Math.max(0, j.cartaoT - d);

    const varLigado = !!(e.varAtivo || amb.varMonitor.ativo);
    if (varLigado && j.estado === 'campo') j.estado = 'indoVar';
    if (!varLigado && (j.estado === 'indoVar' || j.estado === 'noVar')) { j.estado = 'voltando'; j.gestoVarT = 0; }

    const [bx, by] = e.bola ? paraPx(e.bola.x, e.bola.y, g) : [g.W * 0.5, g.H * 0.5];
    let alvoX = j.x, alvoY = j.y, velMax = 155;
    if (j.estado === 'indoVar' || j.estado === 'noVar') { alvoX = g.W * 0.5; alvoY = Math.max(10, g.MY - 4); velMax = 210; }
    else if (j.estado === 'voltando') { alvoX = g.W * 0.5; alvoY = g.MY + g.CH * 0.36; velMax = 185; }
    else { alvoX = clamp(bx + (bx > g.W * 0.5 ? -72 : 72), g.MX + 22, g.W - g.MX - 22); alvoY = clamp(by + (by > g.H * 0.5 ? -62 : 62), g.MY + 22, g.H - g.MY - 22); }

    const dx = alvoX - j.x, dy = alvoY - j.y, dist = Math.hypot(dx, dy);
    if (j.estado === 'indoVar' && dist < 7) { j.estado = 'noVar'; j.vx = 0; j.vy = 0; j.ang = -Math.PI * 0.5; }
    else if (j.estado === 'noVar') { j.vx = 0; j.vy = 0; j.ang = -Math.PI * 0.5; j.gestoVarT += d; }
    else if (dist > 3) {
      const passo = Math.min(dist, velMax * d);
      j.vx = (dx / dist) * (passo / (d || 0.016)); j.vy = (dy / dist) * (passo / (d || 0.016));
      j.x += (dx / dist) * passo; j.y += (dy / dist) * passo; j.ang = Math.atan2(dy, dx); j.fase += passo * 0.16;
      if (j.estado === 'voltando' && dist < 14) j.estado = 'campo';
    } else { j.vx *= 0.6; j.vy *= 0.6; j.ang = Math.atan2(by - j.y, bx - j.x); }

    const jogsPx = Array.isArray(e.jogadores) ? e.jogadores.map(p => { const [px, py] = paraPx(p.x, p.y, g); return { x: px, y: py }; }) : [];
    for (let i = 0; i < amb.bandeirinhas.length; i++) {
      const b = amb.bandeirinhas[i];
      if (b.levantadaT > 0) b.levantadaT = Math.max(0, b.levantadaT - d);
      const yFix = b.ladoY < 0 ? Math.max(11, g.MY - 6) : Math.min(g.H - 11, g.H - g.MY + 8);
      if (!b._init) { b.x = b.metade > 0 ? g.W * 0.72 : g.W * 0.28; b.y = yFix; b._init = true; }
      b.y = yFix;
      let alvoBx = bx;
      const naMetade = jogsPx.filter(p => (b.metade > 0 ? p.x >= g.W * 0.5 : p.x <= g.W * 0.5));
      if (naMetade.length >= 2) {
        const ord = naMetade.slice().sort((a, c) => (b.metade > 0 ? c.x - a.x : a.x - c.x));
        alvoBx = b.metade > 0 ? Math.max(ord[1].x, bx) : Math.min(ord[1].x, bx);
      }
      alvoBx = b.metade > 0 ? clamp(alvoBx, g.W * 0.5 + 8, g.W - g.MX - 8) : clamp(alvoBx, g.MX + 8, g.W * 0.5 - 8);
      const dbx = alvoBx - b.x;
      if (Math.abs(dbx) > 2) { const mv = Math.sign(dbx) * Math.min(Math.abs(dbx), 175 * d); b.x += mv; b.vx = mv / (d || 0.016); b.fase += Math.abs(mv) * 0.18; }
      else b.vx *= 0.6;
    }
    if (amb.replay.ativo && amb.replay.frames.length > 0) amb.replay.tempo = (amb.replay.tempo + d * 0.45) % (amb.replay.frames.length * 0.04);
  }

  function criarOffscreen(w, h) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    const ctx = c.getContext && c.getContext('2d'); return ctx ? { c, ctx } : null;
  }

  function obterCacheTorcida(amb, g) {
    const chave = `${g.W}|${g.H}|${g.MX}|${g.MY}|${amb.ladoMeu}`;
    if (amb._cache && amb._cache.chave === chave) return amb._cache;
    const { W, H, MX, MY, CW, CH } = g, stepY = Math.min(8.2, (MY - 12) * 0.44), stepX = Math.min(10.5, (MX - 16) * 0.48);
    const porBorda = { top: [], bot: [], esq: [], dir: [] };
    for (let i = 0; i < amb.torcida.length; i++) {
      const s = amb.torcida[i], k = s.borda;
      if (!porBorda[k]) continue;
      if (k === 'top') { s._x = MX + (s.u + s.jit) * CW; s._y = 5 + s.fila * stepY; }
      else if (k === 'bot') { s._x = MX + (s.u + s.jit) * CW; s._y = H - 5 - (2 - s.fila) * stepY; }
      else if (k === 'esq') { s._x = 6 + s.fila * stepX; s._y = MY + (s.u + s.jit) * CH; }
      else { s._x = W - 6 - (2 - s.fila) * stepX; s._y = MY + (s.u + s.jit) * CH; }
      porBorda[k].push(s);
    }
    const defs = [
      { k: 'top', x: 0, y: 0, w: W, h: MY + 4 }, { k: 'bot', x: 0, y: Math.max(0, H - MY - 12), w: W, h: MY + 12 },
      { k: 'esq', x: 0, y: Math.max(0, MY - 12), w: MX + 8, h: CH + 24 }, { k: 'dir', x: Math.max(0, W - MX - 8), y: Math.max(0, MY - 12), w: MX + 8, h: CH + 24 }
    ];
    amb._cache = { chave, faixas: defs.map(d => ({ ...d, buf: criarOffscreen(d.w, d.h), list: porBorda[d.k], pronta: false, suja: true })), idx: 0, ultT: -1, ultHum: '' };
    return amb._cache;
  }

  function desenharBordaTorcida(ctx, amb, g, k, lista, ox, oy) {
    const { W, H, MX, MY, CW, CH } = g, t = amb.tempo, hum = amb.humor.tipo, visEsq = amb.ladoMeu < 0, tc = amb.cores;
    const faixa = (x, y, w, h, c1, c2) => { ctx.fillStyle = c1; ctx.fillRect(x, y, w, h); ctx.fillStyle = c2; if (w > h) ctx.fillRect(x, y + h * 0.65, w, h * 0.35); else ctx.fillRect(x + w * 0.65, y, w * 0.35, h); };
    ctx.save();
    if (ox || oy) ctx.translate(-ox, -oy);
    ctx.fillStyle = '#121a24';
    if (k === 'top') {
      ctx.fillRect(0, 0, W, Math.max(0, MY - 2));
      for (let d = 0; d < 2; d++) { ctx.fillStyle = d ? '#233142' : '#1b2633'; ctx.fillRect(0, Math.round(MY * (0.34 + d * 0.30)), W, Math.max(2, Math.round(MY * 0.28))); }
      faixa(MX, MY - 5, CW * 0.30, 3.2, visEsq ? tc.adv1 : tc.meu1, visEsq ? tc.adv2 : tc.meu2);
      faixa(MX + CW * 0.70, MY - 5, CW * 0.30, 3.2, visEsq ? tc.meu1 : tc.adv1, visEsq ? tc.meu2 : tc.adv2);
    } else if (k === 'bot') {
      ctx.fillRect(0, H - MY + 2, W, Math.max(0, MY - 2));
      for (let d = 0; d < 2; d++) { ctx.fillStyle = d ? '#233142' : '#1b2633'; ctx.fillRect(0, H - MY + 2 + Math.round(MY * (0.06 + d * 0.32)), W, Math.max(2, Math.round(MY * 0.28))); }
      const corteBot = visEsq ? MX + CW * 0.12 : MX + CW * 0.88;
      faixa(MX, H - MY + 2, corteBot - MX, 3.2, visEsq ? tc.adv1 : tc.meu1, visEsq ? tc.adv2 : tc.meu2);
      faixa(corteBot, H - MY + 2, MX + CW - corteBot, 3.2, visEsq ? tc.meu1 : tc.adv1, visEsq ? tc.meu2 : tc.adv2);
    } else if (k === 'esq') {
      ctx.fillRect(0, MY - 2, Math.max(0, MX - 2), CH + 4);
      for (let d = 0; d < 2; d++) { ctx.fillStyle = d ? '#233142' : '#1b2633'; ctx.fillRect(Math.round(MX * (0.28 + d * 0.32)), MY, Math.max(2, Math.round(MX * 0.28)), CH); }
      faixa(MX - 5, MY, 3.2, CH * 0.37, visEsq ? tc.adv1 : tc.meu1, visEsq ? tc.adv2 : tc.meu2);
      faixa(MX - 5, MY + CH * 0.63, 3.2, CH * 0.37, tc.meu1, tc.meu2);
    } else {
      ctx.fillRect(W - MX + 2, MY - 2, Math.max(0, MX - 2), CH + 4);
      for (let d = 0; d < 2; d++) { ctx.fillStyle = d ? '#233142' : '#1b2633'; ctx.fillRect(W - MX + 2 + Math.round(MX * (0.08 + d * 0.30)), MY, Math.max(2, Math.round(MX * 0.28)), CH); }
      faixa(W - MX + 2, MY, 3.2, CH * 0.37, visEsq ? tc.meu1 : tc.adv1, visEsq ? tc.meu2 : tc.adv2);
      faixa(W - MX + 2, MY + CH * 0.63, 3.2, CH * 0.37, tc.meu1, tc.meu2);
    }
    if (((k === 'top' || k === 'bot') && MY < 14) || ((k === 'esq' || k === 'dir') && MX < 16)) { ctx.restore(); return; }
    const golMeu = hum === 'gol' && amb.humor.lado >= 0, golAdv = hum === 'gol' && amb.humor.lado < 0;
    for (let i = 0; i < lista.length; i++) {
      const s = lista[i], x = s._x, y = s._y;
      let dy = Math.sin(t * 2.4 + s.u * 11 + s.fila * 0.7) * 0.7 + Math.sin(t * 3.1 + s.fase) * 0.45, braco = 0;
      const cel = (golMeu && s.ladoTime === 0) || (golAdv && s.ladoTime === 1);
      if (hum === 'gol') { dy = cel ? -Math.abs(Math.sin(t * 13 + s.fase)) * 5.2 : -Math.abs(Math.sin(t * 7 + s.fase)) * 1.4; braco = cel ? 1 : 0; }
      else if (hum === 'falta') { dy = Math.sin(t * 16 + s.fase) * 1.6; braco = 2; }
      else if (hum === 'quase') { dy = -Math.abs(Math.sin(t * 6.5 + s.fase)) * 2.6; braco = 1; }
      else if (hum === 'var') dy = Math.sin(t * 4.2 + s.fase) * 0.5;
      else if (s.item === 'cachecol' && Math.sin(t * 1.8 + s.fase) > 0.35) braco = 3;
      const yy = y + dy;
      ctx.fillStyle = '#0b111a'; ctx.fillRect(x - 4.8, yy + 0.8, 9.6, 5.8);
      ctx.fillStyle = s.cor; ctx.fillRect(x - 4.3, yy + 1.1, 8.6, 5.0);
      if (s.listra) { ctx.fillStyle = s.cor2; ctx.fillRect(x - 1.3, yy + 1.1, 2.6, 5.0); }
      if (braco === 1) {
        ctx.strokeStyle = s.cor; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 3.6, yy + 1.8); ctx.lineTo(x - 5.2, yy - 3.6); ctx.moveTo(x + 3.6, yy + 1.8); ctx.lineTo(x + 5.2, yy - 3.6); ctx.stroke();
        if (s.item === 'cachecol') { ctx.fillStyle = s.cor2; ctx.fillRect(x - 5.4, yy - 5.0, 10.8, 1.8); }
      } else if (braco === 2) {
        ctx.strokeStyle = s.pele; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x + 3.2, yy + 1.6); ctx.lineTo(x + 4.8 + Math.sin(t * 18 + s.fase) * 1.8, yy - 3.2); ctx.stroke();
      } else if (braco === 3) {
        ctx.fillStyle = s.cor; ctx.fillRect(x - 5.0, yy - 4.8, 10.0, 1.6); ctx.fillStyle = s.cor2; ctx.fillRect(x - 2.4, yy - 4.8, 4.8, 1.6);
      }
      ctx.fillStyle = s.pele; ctx.fillRect(x - 2.3, yy - 3.3, 4.6, 4.5);
      ctx.fillStyle = s.cabelo; ctx.fillRect(x - 2.4, yy - 3.7, 4.8, 2.1);
      if (s.item === 'bandeira' && (hum === 'gol' || hum === 'normal' || hum === 'quase')) {
        const ond = Math.sin(t * (hum === 'gol' ? 15 : 4.5) + s.fase) * 2.4;
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(x + 3.1, yy - 7.5, 1.0, 9.5);
        ctx.fillStyle = s.cor; ctx.beginPath(); ctx.moveTo(x + 3.6, yy - 7.5); ctx.lineTo(x + 11.2, yy - 5.8 + ond * 0.45); ctx.lineTo(x + 3.6, yy - 3.2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = s.cor2; ctx.beginPath(); ctx.moveTo(x + 3.6, yy - 6.0); ctx.lineTo(x + 9.2, yy - 5.3 + ond * 0.35); ctx.lineTo(x + 3.6, yy - 4.4); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }

  function desenharReservaBanco(ctx, x, y, esc, b, r, usaColete, cel, t) {
    const pulo = cel ? -Math.abs(Math.sin(t * 11 + r.fase)) * 2.8 * esc : 0;
    const yy = y + pulo;
    ctx.save();
    // Cadeira esportiva do banco (encosto + detalhe da cor do time + assento)
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1;
    retRedondo(ctx, x - 6.6 * esc, y - 10.6 * esc, 13.2 * esc, 14.2 * esc, 2.6 * esc); ctx.fill(); ctx.stroke();
    ctx.fillStyle = b.cor; ctx.fillRect(x - 5.4 * esc, y - 9.2 * esc, 1.5 * esc, 8.8 * esc); ctx.fillRect(x + 3.9 * esc, y - 9.2 * esc, 1.5 * esc, 8.8 * esc);
    ctx.fillStyle = '#334155'; retRedondo(ctx, x - 6.2 * esc, y + 2.4 * esc, 12.4 * esc, 3.6 * esc, 1.2 * esc); ctx.fill();
    // Pernas sentadas (joelhos dobrados + meião + chuteiras)
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s += 2) {
      const px = x + s * 2.5 * esc;
      ctx.strokeStyle = r.pele; ctx.lineWidth = 2.4 * esc;
      ctx.beginPath(); ctx.moveTo(px, yy + 4.4 * esc); ctx.lineTo(px, yy + 9.2 * esc); ctx.stroke();
      ctx.strokeStyle = b.cor; ctx.beginPath(); ctx.moveTo(px, yy + 6.4 * esc); ctx.lineTo(px, yy + 8.8 * esc); ctx.stroke();
      ctx.fillStyle = '#11161f'; ctx.beginPath(); ctx.ellipse(px, yy + 9.6 * esc, 2.0 * esc, 1.3 * esc, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Calção
    ctx.fillStyle = '#111827'; ctx.strokeStyle = '#0b0f17'; ctx.lineWidth = 0.9 * esc;
    retRedondo(ctx, x - 4.4 * esc, yy + 2.0 * esc, 8.8 * esc, 3.6 * esc, 1.3 * esc); ctx.fill(); ctx.stroke();
    // Braços (no colo ou erguidos na comemoração)
    for (let s = -1; s <= 1; s += 2) {
      ctx.save(); ctx.translate(x + s * 4.8 * esc, yy - 3.2 * esc);
      ctx.rotate(cel ? s * -2.45 : s * 0.14);
      ctx.strokeStyle = b.cor; ctx.lineWidth = 2.3 * esc;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 2.7 * esc); ctx.stroke();
      ctx.strokeStyle = r.pele; ctx.lineWidth = 1.9 * esc;
      ctx.beginPath(); ctx.moveTo(0, 2.7 * esc); ctx.lineTo(0, 5.2 * esc); ctx.stroke();
      ctx.restore();
    }
    // Tronco / camisa (e colete de reserva por cima quando alternado)
    ctx.fillStyle = usaColete ? b.colete : b.cor; ctx.strokeStyle = '#11161f'; ctx.lineWidth = 1.0 * esc;
    retRedondo(ctx, x - 4.8 * esc, yy - 4.2 * esc, 9.6 * esc, 6.8 * esc, 2.1 * esc); ctx.fill(); ctx.stroke();
    if (usaColete) {
      ctx.fillStyle = b.cor;
      ctx.beginPath(); ctx.moveTo(x - 2.1 * esc, yy - 4.2 * esc); ctx.lineTo(x + 2.1 * esc, yy - 4.2 * esc); ctx.lineTo(x, yy - 1.5 * esc); ctx.closePath(); ctx.fill();
    } else if (b.cor2) {
      ctx.fillStyle = b.cor2; ctx.fillRect(x - 1.2 * esc, yy - 4.0 * esc, 2.4 * esc, 6.4 * esc);
    }
    // Cabeça e cabelo
    ctx.fillStyle = r.pele; ctx.strokeStyle = '#1b1714'; ctx.lineWidth = 1.0 * esc;
    ctx.beginPath(); ctx.arc(x, yy - 7.6 * esc, 3.5 * esc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = r.cabelo;
    ctx.beginPath(); ctx.arc(x, yy - 8.3 * esc, 3.4 * esc, Math.PI * 0.92, Math.PI * 2.08); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function desenharTecnicoBanco(ctx, x, y, esc, b, idx, hum, t) {
    const agitado = hum === 'falta' || hum === 'gol' || hum === 'quase';
    const gesto = agitado ? Math.sin(t * 11 + idx) : Math.sin(t * 2.2 + idx) * 0.15;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.ellipse(x, y + 10.2 * esc, 5.2 * esc, 2.1 * esc, 0, 0, Math.PI * 2); ctx.fill();
    // Calça social e sapatos
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.6 * esc; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 2.0 * esc, y + 2.4 * esc); ctx.lineTo(x - 2.2 * esc, y + 9.2 * esc); ctx.moveTo(x + 2.0 * esc, y + 2.4 * esc); ctx.lineTo(x + 2.2 * esc, y + 9.2 * esc); ctx.stroke();
    ctx.fillStyle = '#020617'; ctx.fillRect(x - 3.6 * esc, y + 8.8 * esc, 2.8 * esc, 1.6 * esc); ctx.fillRect(x + 0.8 * esc, y + 8.8 * esc, 2.8 * esc, 1.6 * esc);
    // Braços (gesticulando + prancheta na mão esquerda)
    ctx.save(); ctx.translate(x - 4.7 * esc, y - 3.6 * esc); ctx.rotate(agitado ? 0.55 + gesto * 0.35 : 0.25);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.2 * esc; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 4.6 * esc); ctx.stroke();
    ctx.fillStyle = '#d97706'; ctx.fillRect(-1.8 * esc, 3.8 * esc, 3.6 * esc, 4.2 * esc);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(-1.3 * esc, 4.4 * esc, 2.6 * esc, 3.0 * esc);
    ctx.restore();
    ctx.save(); ctx.translate(x + 4.7 * esc, y - 3.6 * esc); ctx.rotate(agitado ? -1.45 - Math.abs(gesto) * 0.8 : -0.22 + gesto * 0.2);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.2 * esc; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 3.4 * esc); ctx.stroke();
    ctx.strokeStyle = PELES[idx % PELES.length]; ctx.lineWidth = 1.8 * esc; ctx.beginPath(); ctx.moveTo(0, 3.4 * esc); ctx.lineTo(0, 5.6 * esc); ctx.stroke();
    ctx.restore();
    // Paletó / agasalho com camisa branca e detalhe do clube
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#090d16'; ctx.lineWidth = 1.0 * esc;
    retRedondo(ctx, x - 4.8 * esc, y - 4.8 * esc, 9.6 * esc, 7.8 * esc, 2.0 * esc); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.moveTo(x - 1.9 * esc, y - 4.8 * esc); ctx.lineTo(x + 1.9 * esc, y - 4.8 * esc); ctx.lineTo(x, y - 1.0 * esc); ctx.closePath(); ctx.fill();
    ctx.fillStyle = b.cor; ctx.fillRect(x - 0.6 * esc, y - 4.2 * esc, 1.2 * esc, 3.6 * esc);
    // Cabeça e cabelo
    ctx.fillStyle = PELES[idx % PELES.length]; ctx.strokeStyle = '#1b1714'; ctx.lineWidth = 1.0 * esc;
    ctx.beginPath(); ctx.arc(x, y - 8.3 * esc, 3.5 * esc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = idx === 0 ? '#94a3b8' : '#334155';
    ctx.beginPath(); ctx.arc(x, y - 9.0 * esc, 3.4 * esc, Math.PI * 0.92, Math.PI * 2.08); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function desenharEntorno(ctx, amb, geom) {
    if (!amb) return;
    const g = normalizarGeom(geom), { W, H, MX, MY, CW, CH } = g, t = amb.tempo, hum = amb.humor.tipo;
    const cache = obterCacheTorcida(amb, g);
    ctx.save();
    if (cache.faixas[0].buf) {
      if (cache.ultHum !== hum) { cache.ultHum = hum; for (let i = 0; i < 4; i++) cache.faixas[i].suja = true; }
      const redesenhar = f => { f.buf.ctx.clearRect(0, 0, f.w, f.h); desenharBordaTorcida(f.buf.ctx, amb, g, f.k, f.list, f.x, f.y); f.pronta = true; f.suja = false; };
      let fezUma = false;
      for (let i = 0; i < 4; i++) if (!cache.faixas[i].pronta) { redesenhar(cache.faixas[i]); fezUma = true; }
      if (!fezUma) {
        const passoT = (hum === 'gol' || hum === 'falta' || hum === 'quase') ? 0.016 : 0.032;
        for (let i = 0; i < 4; i++) if (cache.faixas[i].suja) { redesenhar(cache.faixas[i]); fezUma = true; break; }
        if (!fezUma && (cache.ultT < 0 || t < cache.ultT || t - cache.ultT >= passoT)) { redesenhar(cache.faixas[cache.idx]); cache.idx = (cache.idx + 1) & 3; cache.ultT = t; }
      } else cache.ultT = t;
      for (let i = 0; i < 4; i++) { const f = cache.faixas[i]; ctx.drawImage(f.buf.c, f.x, f.y); }
    } else {
      for (let i = 0; i < 4; i++) desenharBordaTorcida(ctx, amb, g, cache.faixas[i].k, cache.faixas[i].list, 0, 0);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.2; ctx.strokeRect(MX - 3, MY - 3, CW + 6, CH + 6);

    // Bancos de reservas (lateral superior flanqueando o centro)
    const bh = clamp(MY - 6, 22, 36), bw = clamp(CW * 0.165, 118, 168), gapCentro = clamp(CW * 0.032, 24, 34), byTopo = Math.max(2, MY - bh - 4);
    const escR = clamp(bh / 34, 0.58, 1.05), golMeu = hum === 'gol' && amb.humor.lado >= 0, golAdv = hum === 'gol' && amb.humor.lado < 0;
    for (let i = 0; i < amb.bancos.length; i++) {
      const b = amb.bancos[i], bx0 = b.ladoCampo < 0 ? W * 0.5 - gapCentro - bw : W * 0.5 + gapCentro;
      const areaTecW = Math.round(22 * escR), abrigoX = b.ladoCampo < 0 ? bx0 : bx0 + areaTecW, abrigoW = bw - areaTecW;
      // Demarcação discreta da área técnica + estrutura do abrigo
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1; ctx.setLineDash([3, 2]);
      ctx.strokeRect(bx0 + 0.5, byTopo + 1.5, bw - 1, bh - 2); ctx.setLineDash([]);
      ctx.restore();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.90)'; ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'; ctx.lineWidth = 1.1;
      retRedondo(ctx, abrigoX, byTopo, abrigoW, bh, 3.5); ctx.fill(); ctx.stroke();
      // Faixa superior do clube e cobertura acrílica
      ctx.fillStyle = b.cor; ctx.fillRect(abrigoX + 1.5, byTopo + 1.5, abrigoW - 3, 2.8);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.11)'; ctx.fillRect(abrigoX + 1.5, byTopo + 4.3, abrigoW - 3, bh * 0.28);
      const cel = (b.time === 'meu' && golMeu) || (b.time === 'adv' && golAdv);
      const pad = Math.max(8, abrigoW * 0.10), step = (abrigoW - pad * 2) / 4, ry = byTopo + bh * 0.58;
      for (let k = 0; k < 5; k++) {
        desenharReservaBanco(ctx, abrigoX + pad + k * step, ry, escR, b, b.reservas[k], k % 2 === 0, cel, t);
      }
      const tx = b.ladoCampo < 0 ? bx0 + bw - areaTecW * 0.5 : bx0 + areaTecW * 0.5;
      desenharTecnicoBanco(ctx, tx, byTopo + bh * 0.61, escR * 0.96, b, i, hum, t);
    }

    // Monitor do VAR centralizado entre os bancos
    const vx = W * 0.5, vy = Math.max(8, MY * 0.52), mw = 24, mh = clamp(MY - 10, 11, 16);
    if (amb.varMonitor.ativo) {
      ctx.fillStyle = `rgba(6, 182, 212, ${(0.25 + Math.abs(Math.sin(amb.varMonitor.pulso)) * 0.45).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(vx, vy, 16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#0b1220'; ctx.strokeStyle = amb.varMonitor.ativo ? '#22d3ee' : '#64748b'; ctx.lineWidth = amb.varMonitor.ativo ? 1.8 : 1.1;
    retRedondo(ctx, vx - mw * 0.5, vy - mh * 0.5, mw, mh, 2.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = amb.varMonitor.ativo ? '#0891b2' : '#1e293b'; ctx.fillRect(vx - mw * 0.5 + 2.5, vy - mh * 0.5 + 2, mw - 5, mh - 4);
    ctx.fillStyle = amb.varMonitor.ativo ? '#ecfeff' : '#94a3b8'; ctx.font = '700 7px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('VAR', vx, vy + 0.5);
    ctx.restore();
  }

  function desenharOficial(ctx, x, y, esc, opt) {
    const { cor, pele, cabelo, passo, esq, bracoEsq, bracoDir } = opt;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.ellipse(x, y + 11.5 * esc, 10.5 * esc, 4.6 * esc, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(x, y);
    const perna = (ox, angP) => {
      ctx.save(); ctx.translate(ox * esc, 4.2 * esc); ctx.rotate(angP); ctx.lineCap = 'round';
      ctx.strokeStyle = pele; ctx.lineWidth = 3.4 * esc; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 8.2 * esc); ctx.stroke();
      ctx.strokeStyle = cor.meiao; ctx.beginPath(); ctx.moveTo(0, 3.6 * esc); ctx.lineTo(0, 7.2 * esc); ctx.stroke();
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.1 * esc; ctx.beginPath(); ctx.moveTo(-1.3 * esc, 3.8 * esc); ctx.lineTo(1.3 * esc, 3.8 * esc); ctx.stroke();
      ctx.fillStyle = '#11161f'; ctx.beginPath(); ctx.ellipse((esq ? -1.3 : 1.3) * esc, 8.3 * esc, 3.0 * esc, 1.8 * esc, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };
    perna(-3.1, passo * 0.50); perna(3.1, -passo * 0.50);
    ctx.fillStyle = cor.calcao; ctx.strokeStyle = '#11161f'; ctx.lineWidth = 1.2 * esc;
    retRedondo(ctx, -6.2 * esc, 1.4 * esc, 12.4 * esc, 5.0 * esc, 2 * esc); ctx.fill(); ctx.stroke();
    const braco = (lado, angB) => {
      ctx.save(); ctx.translate(lado * 6.9 * esc, -6.2 * esc); ctx.rotate(angB); ctx.lineCap = 'round';
      ctx.strokeStyle = cor.camisa; ctx.lineWidth = 3.2 * esc; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 4.0 * esc); ctx.stroke();
      ctx.strokeStyle = pele; ctx.lineWidth = 2.6 * esc; ctx.beginPath(); ctx.moveTo(0, 4.0 * esc); ctx.lineTo(0, 7.6 * esc); ctx.stroke();
      ctx.restore();
    };
    braco(-1, bracoEsq); braco(1, bracoDir);
    ctx.fillStyle = cor.camisa; ctx.strokeStyle = '#11161f'; ctx.lineWidth = 1.3 * esc;
    retRedondo(ctx, -7.1 * esc, -8.8 * esc, 14.2 * esc, 10.9 * esc, 3.0 * esc); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.fillRect(-6.8 * esc, -8.6 * esc, 2.2 * esc, 2.2 * esc); ctx.fillRect(4.6 * esc, -8.6 * esc, 2.2 * esc, 2.2 * esc);
    ctx.beginPath(); ctx.moveTo(-2.8 * esc, -8.8 * esc); ctx.lineTo(2.8 * esc, -8.8 * esc); ctx.lineTo(0, -5.8 * esc); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(15,23,42,0.55)'; ctx.lineWidth = 0.9 * esc;
    ctx.strokeRect(-5.1 * esc, -5.2 * esc, 3.3 * esc, 3.0 * esc); ctx.strokeRect(1.8 * esc, -5.2 * esc, 3.3 * esc, 3.0 * esc);
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(3.4 * esc, -3.7 * esc, 1.15 * esc, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pele; ctx.strokeStyle = '#1b1714'; ctx.lineWidth = 1.2 * esc;
    ctx.beginPath(); ctx.arc(0, -13.6 * esc, 5.1 * esc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = cabelo; ctx.beginPath(); ctx.arc(0, -14.6 * esc, 5.0 * esc, Math.PI * 0.92, Math.PI * 2.08); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function desenharArbitragem(ctx, amb, geom) {
    if (!amb) return;
    const g = normalizarGeom(geom), esc = clamp(g.W / 1050, 0.65, 1.15), j = amb.juiz;
    const escJ = esc * 0.94, passoJ = Math.sin(j.fase) * (Math.hypot(j.vx, j.vy) > 4 ? 1 : 0);
    let bEsq = -passoJ * 0.45 + 0.14, bDir = passoJ * 0.45 - 0.14;
    if (j.estado === 'noVar') { bEsq = 2.65; bDir = -2.65; }
    else if (j.cartaoT > 0) { bEsq = j.apitoT > 0 ? 1.85 : 0.25; bDir = -2.85; }
    else if (j.apitoT > 0) { bEsq = 0.2; bDir = -1.95; }

    ctx.save();
    desenharOficial(ctx, j.x, j.y, escJ, { cor: j.cor, pele: PELES[1], cabelo: '#1f2937', passo: passoJ, esq: Math.cos(j.ang) < -0.15, bracoEsq: bEsq, bracoDir: bDir });
    if (j.estado === 'noVar') {
      ctx.strokeStyle = `rgba(34, 211, 238, ${(0.65 + (0.5 + 0.5 * Math.sin(j.gestoVarT * 6)) * 0.35).toFixed(2)})`;
      ctx.lineWidth = 1.9 * escJ; ctx.strokeRect(j.x - 8 * escJ, j.y - 28 * escJ, 16 * escJ, 10 * escJ);
    } else {
      if (j.cartaoT > 0) {
        ctx.fillStyle = j.corCartao || '#facc15'; ctx.strokeStyle = '#11161f'; ctx.lineWidth = 1.2 * escJ;
        retRedondo(ctx, j.x + 6.5 * escJ, j.y - 23.5 * escJ, 6.2 * escJ, 8.6 * escJ, 1.3 * escJ); ctx.fill(); ctx.stroke();
      }
      if (j.apitoT > 0) {
        ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 0.9 * escJ;
        ctx.beginPath(); ctx.arc(j.x + (j.cartaoT > 0 ? -3.2 : 3.2) * escJ, j.y - 12.2 * escJ, 1.7 * escJ, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const rAp = (1.2 - j.apitoT) * 15 * escJ;
        if (rAp > 0 && rAp < 18 * escJ) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(j.x, j.y - 13 * escJ, 6 * escJ + rAp, 0, Math.PI * 2); ctx.stroke(); }
      }
    }

    for (let i = 0; i < amb.bandeirinhas.length; i++) {
      const b = amb.bandeirinhas[i], bx = b.x, by = b.y, erg = b.levantadaT > 0, escB = esc * 0.84;
      const passoB = Math.sin(b.fase) * (Math.abs(b.vx || 0) > 4 ? 1 : 0), dirF = b.metade;
      desenharOficial(ctx, bx, by, escB, {
        cor: j.cor, pele: PELES[(i + 2) % PELES.length], cabelo: CABELOS[(i + 1) % CABELOS.length], passo: passoB, esq: (b.vx || 0) < -4,
        bracoEsq: dirF < 0 ? (erg ? 2.95 : 0.72) : (-passoB * 0.45 + 0.14), bracoDir: dirF > 0 ? (erg ? -2.95 : -0.72) : (passoB * 0.45 - 0.14)
      });
      const maoX = bx + dirF * (erg ? 7.4 : 10.6) * escB, maoY = by + (erg ? -13.6 : -0.2) * escB;
      const pontaX = erg ? maoX + dirF * 2.2 * escB + Math.sin(amb.tempo * 16) * 1.4 * escB : maoX + dirF * 9.5 * escB;
      const pontaY = erg ? maoY - 15.5 * escB : maoY + 3.2 * escB;
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2.0 * escB; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(maoX, maoY); ctx.lineTo(pontaX, pontaY); ctx.stroke();
      const fw = (erg ? 13.5 : 10.5) * escB, fh = (erg ? 9.5 : 7.4) * escB;
      const rx = dirF > 0 ? pontaX : pontaX - fw, ry = erg ? pontaY : pontaY - fh * 0.5;
      ctx.fillStyle = '#facc15'; ctx.fillRect(rx, ry, fw, fh);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(rx, ry, fw * 0.5, fh * 0.5); ctx.fillRect(rx + fw * 0.5, ry + fh * 0.5, fw * 0.5, fh * 0.5);
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.1 * escB; ctx.strokeRect(rx, ry, fw, fh);
      if (erg) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(pontaX + dirF * fw * 0.35, pontaY + fh * 0.4, 13 * escB + Math.sin(amb.tempo * 12) * 2.2, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function desenharReplayVar(ctx, amb, geom) {
    if (!amb || !amb.replay || !amb.replay.ativo || !amb.replay.frames.length) return;
    const g = normalizarGeom(geom), rep = amb.replay;
    const pw = clamp(g.W * 0.24, 210, 290), ph = Math.round(pw * 0.66), px = g.W - pw - 16, py = g.H - ph - 16;
    const headH = 22, footH = rep.veredito || rep.subtitulo ? 22 : 0;
    const fx = px + 6, fy = py + headH + 4, fw = pw - 12, fh = ph - headH - footH - 8;
    const fr = rep.frames[Math.min(rep.frames.length - 1, Math.floor(rep.tempo / 0.04))];
    const norm = (x, y) => [fx + (x <= 1.5 ? x : clamp((x - g.MX) / g.CW, 0, 1)) * fw, fy + (y <= 1.5 ? y : clamp((y - g.MY) / g.CH, 0, 1)) * fh];

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(9, 14, 24, 0.94)'; retRedondo(ctx, px, py, pw, ph, 8); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = '#06b6d4'; ctx.lineWidth = 2; retRedondo(ctx, px, py, pw, ph, 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)'; ctx.lineWidth = 1; retRedondo(ctx, px + 2, py + 2, pw - 4, ph - 4, 6); ctx.stroke();

    ctx.fillStyle = '#0f172a'; ctx.fillRect(px + 3, py + 3, pw - 6, headH - 2);
    ctx.fillStyle = `rgba(239, 68, 68, ${(0.45 + 0.55 * Math.abs(Math.sin(amb.tempo * 6))).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(px + 13, py + 13, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.font = '700 10px "IBM Plex Mono", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(rep.titulo || 'VAR · REPLAY', px + 22, py + 13.5);
    ctx.fillStyle = '#38bdf8'; ctx.textAlign = 'right'; ctx.fillText('0.45x', px + pw - 9, py + 13.5);

    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#1f7a3c' : '#196933'; ctx.fillRect(fx + (fw / 6) * i, fy, fw / 6 + 0.5, fh); }
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1; ctx.strokeRect(fx, fy, fw, fh);
    ctx.beginPath(); ctx.moveTo(fx + fw * 0.5, fy); ctx.lineTo(fx + fw * 0.5, fy + fh); ctx.stroke();
    ctx.beginPath(); ctx.arc(fx + fw * 0.5, fy + fh * 0.5, fh * 0.14, 0, Math.PI * 2); ctx.stroke();

    const linX = fr.linhaImpX != null ? fr.linhaImpX : rep.linhaImpX, atkX = fr.atacX != null ? fr.atacX : rep.atacX, atkY = fr.atacY != null ? fr.atacY : rep.atacY;
    if (linX != null) {
      const [lx] = norm(linX, 0.5);
      ctx.save(); ctx.setLineDash([4, 3]); ctx.lineWidth = 1.6; ctx.strokeStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(lx, fy); ctx.lineTo(lx, fy + fh); ctx.stroke();
      if (atkX != null) {
        const [ax, ay] = norm(atkX, atkY != null ? atkY : 0.5);
        ctx.strokeStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(ax, fy); ctx.lineTo(ax, fy + fh); ctx.stroke();
        ctx.setLineDash([]); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(ax, ay, 7, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    for (let i = 0; i < fr.jogs.length; i++) {
      const p = fr.jogs[i], [jx, jy] = norm(p.x, p.y);
      ctx.fillStyle = p.gk ? '#facc15' : (p.t === 0 ? amb.cores.meu1 : amb.cores.adv1);
      ctx.beginPath(); ctx.arc(jx, jy, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = p.eu ? '#fde047' : '#0f172a'; ctx.lineWidth = p.eu ? 1.5 : 0.8; ctx.stroke();
    }
    const [bbx, bby] = norm(fr.bx, fr.by), bzN = fr.bz ? (fr.bz > 1 ? fr.bz / 680 : fr.bz) : 0;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.arc(bbx, bby - bzN * 60, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (footH > 0) {
      const ry = py + ph - footH;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.95)'; ctx.fillRect(px + 3, ry, pw - 6, footH - 3);
      ctx.fillStyle = rep.corVeredito || '#facc15'; ctx.font = '700 10px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(rep.veredito || rep.subtitulo, px + pw * 0.5, ry + footH * 0.48, pw - 14);
    }
    ctx.restore();
  }

  window.EstadioAmbiente = {
    escolherCorJuiz, criar, acionarEvento, gravarFrameReplay, iniciarReplayVar,
    encerrarVar, atualizar, desenharEntorno, desenharArbitragem, desenharReplayVar
  };
})();
