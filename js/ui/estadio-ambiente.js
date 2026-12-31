// ===== AMBIENTE DO ESTÁDIO: TORCIDA, BANCOS, ARBITRAGEM E VAR PiP =====
// Módulo compartilhado entre o modo Jogar e o modo Assistido.
(function () {
  'use strict';

  const R = (typeof window !== 'undefined' && window.EstadioAmbienteRender) || {};
  const PALETA_JUIZ = ['#18181b', '#facc15', '#06b6d4', '#ec4899', '#84cc16', '#f97316'];
  const PELES = R.PELES || ['#f2c9a0', '#e0a97c', '#c68652', '#8d5524', '#6b3e1b'];
  const CABELOS = R.CABELOS || ['#1a1412', '#3b2618', '#6b4a2b', '#c29b4a', '#111111'];
  const NEUTROS = ['#e2e8f0', '#94a3b8', '#475569', '#cbd5e1', '#f8fafc', '#334155'];
  const clamp = R.clamp || ((v, a, b) => (v < a ? a : (v > b ? b : v)));
  const normalizarGeom = R.normalizarGeom || (geom => {
    const W = (geom && geom.W) || 1050, H = (geom && geom.H) || 680;
    const MX = geom && Number.isFinite(geom.MX) ? geom.MX : Math.round(W * 0.045);
    const MY = geom && Number.isFinite(geom.MY) ? geom.MY : Math.round(H * 0.05);
    return { W, H, MX, MY, CW: W - MX * 2, CH: H - MY * 2 };
  });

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

  function desenharEntorno(ctx, amb, geom) {
    const r = (typeof window !== 'undefined' && window.EstadioAmbienteRender) || R;
    if (typeof r.desenharEntorno === 'function') r.desenharEntorno(ctx, amb, geom);
  }

  function desenharArbitragem(ctx, amb, geom) {
    const r = (typeof window !== 'undefined' && window.EstadioAmbienteRender) || R;
    if (typeof r.desenharArbitragem === 'function') r.desenharArbitragem(ctx, amb, geom);
  }

  function desenharReplayVar(ctx, amb, geom) {
    const r = (typeof window !== 'undefined' && window.EstadioAmbienteRender) || R;
    if (typeof r.desenharReplayVar === 'function') r.desenharReplayVar(ctx, amb, geom);
  }

  window.EstadioAmbiente = {
    escolherCorJuiz, criar, acionarEvento, gravarFrameReplay, iniciarReplayVar,
    encerrarVar, atualizar, desenharEntorno, desenharArbitragem, desenharReplayVar
  };
})();
