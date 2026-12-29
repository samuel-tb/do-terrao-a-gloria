// ===== ÁUDIO PROCEDURAL DA PARTIDA (WEB AUDIO API) =====
(() => {
  'use strict';

  const STORAGE_KEY = 'dtg_som_mudo', MASTER_VOL = 0.35, AMB_BASE = 0.38;
  const EV_DESBLOQUEIO = ['pointerdown', 'keydown', 'touchstart'];
  const PADRAO_SURDO = [1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0];
  const PADRAO_PALMA = [0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0];
  const temWindow = typeof window !== 'undefined';
  const clamp = (v, a, b) => (v < a ? a : (v > b ? b : v));

  let ctx = null, master = null, bufBranco = null, bufRosa = null;
  let mudo = lerMuteInicial(), ouvintesAtivos = false, amb = null, querAmbiente = false;
  const ativos = new Set(), timers = new Set();

  function lerMuteInicial() {
    try { const v = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null; return v === '1' || v === 'true'; }
    catch (_) { return false; }
  }
  function salvarMute(estado) { try { if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, estado ? '1' : '0'); } catch (_) {} }

  function criarBuffersRuido(ac) {
    const sr = ac.sampleRate || 44100, tam = Math.floor(sr * 2.5);
    bufBranco = ac.createBuffer(1, tam, sr); bufRosa = ac.createBuffer(1, tam, sr);
    const db = bufBranco.getChannelData(0), dr = bufRosa.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < tam; i++) {
      const w = Math.random() * 2 - 1; db[i] = w;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856; b4 = 0.55000 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.0168980;
      dr[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
  }

  function garantirContexto() {
    if (ctx) return ctx;
    const Ctor = temWindow && (window.AudioContext || window.webkitAudioContext);
    if (!Ctor) return null;
    try {
      ctx = new Ctor(); master = ctx.createGain(); master.gain.value = mudo ? 0 : MASTER_VOL;
      if (typeof ctx.createDynamicsCompressor === 'function') {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 6; comp.attack.value = 0.005; comp.release.value = 0.12;
        master.connect(comp); comp.connect(ctx.destination);
      } else master.connect(ctx.destination);
      criarBuffersRuido(ctx);
      return ctx;
    } catch (_) { ctx = null; return null; }
  }

  function alternarOuvintes(registrar) {
    if (!temWindow || ouvintesAtivos === registrar) return;
    const fn = registrar ? window.addEventListener : window.removeEventListener;
    if (typeof fn !== 'function') return;
    ouvintesAtivos = registrar;
    EV_DESBLOQUEIO.forEach(ev => fn.call(window, ev, aoInteragir, { passive: true, capture: true }));
  }
  function aoInteragir() { if (!mudo) desbloquear(); }

  function desbloquear() {
    const ac = garantirContexto();
    if (!ac) return false;
    const pronto = () => { alternarOuvintes(false); if (querAmbiente && !mudo && !amb) iniciarAmbiente(); };
    if (ac.state === 'suspended' && typeof ac.resume === 'function') {
      try { ac.resume().then(() => { if (ac.state === 'running') pronto(); }).catch(() => {}); } catch (_) {}
    } else if (ac.state === 'running') pronto();
    return true;
  }

  function preparar() {
    if (mudo) return null;
    const ac = garantirContexto();
    if (!ac) return null;
    if (ac.state === 'suspended' && typeof ac.resume === 'function') try { ac.resume().catch(() => {}); } catch (_) {}
    return ac;
  }

  function criarGrupo(ac, durSeg) {
    const bus = ac.createGain(); bus.gain.value = 1; bus.connect(master);
    const grupo = { bus, fontes: [] }; ativos.add(grupo);
    const id = setTimeout(() => { ativos.delete(grupo); timers.delete(id); try { bus.disconnect(); } catch (_) {} }, Math.ceil((durSeg + 0.15) * 1000));
    timers.add(id);
    return grupo;
  }

  function fonteRuido(ac, g, tipo, t0, t1) {
    const src = ac.createBufferSource(); src.buffer = tipo === 'branco' ? bufBranco : bufRosa;
    src.loop = true; src.start(t0, Math.random() * 1.2); src.stop(t1); g.fontes.push(src);
    return src;
  }

  function tocarOsc(ac, g, dest, tipo, freq, t0, dur, vol, atk = 0.01, freqFim = 0) {
    const osc = ac.createOscillator(), env = ac.createGain();
    osc.type = tipo; osc.frequency.setValueAtTime(freq, t0);
    if (freqFim > 0) osc.frequency.exponentialRampToValueAtTime(freqFim, t0 + dur);
    env.gain.setValueAtTime(0.0001, t0); env.gain.linearRampToValueAtTime(vol, t0 + atk);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env); env.connect(dest); osc.start(t0); osc.stop(t0 + dur + 0.02); g.fontes.push(osc);
    return osc;
  }

  // ===== AMBIENTE CONTÍNUO DE TORCIDA =====
  function tocarPulsoRitmo(ac, st) {
    if (!st || mudo || ac.state !== 'running') return;
    const idx = st.passoIdx++ % 16, intense = st.intensidade;
    if (idx >= 12 && intense <= 0.62) return;
    const t0 = ac.currentTime + 0.01;
    if (PADRAO_SURDO[idx] || (intense > 0.72 && idx % 2 === 0)) {
      const osc = ac.createOscillator(), lp = ac.createBiquadFilter(), env = ac.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(92 + (idx % 4 === 0 ? 4 : -2), t0); osc.frequency.exponentialRampToValueAtTime(46, t0 + 0.14);
      lp.type = 'lowpass'; lp.frequency.value = 170;
      env.gain.setValueAtTime(0.0001, t0); env.gain.linearRampToValueAtTime(0.055 + 0.075 * intense, t0 + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
      osc.connect(lp); lp.connect(env); env.connect(st.percBus); osc.start(t0); osc.stop(t0 + 0.17);
    }
    if (PADRAO_PALMA[idx] || (intense > 0.75 && idx % 2 === 1)) {
      const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), env = ac.createGain();
      src.buffer = bufBranco; src.loop = true; bp.type = 'bandpass'; bp.frequency.value = 1380 + Math.random() * 240; bp.Q.value = 1.25;
      env.gain.setValueAtTime(0.0001, t0); env.gain.linearRampToValueAtTime(0.024 + 0.042 * intense, t0 + 0.007);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.062);
      src.connect(bp); bp.connect(env); env.connect(st.percBus); src.start(t0, Math.random() * 1.1); src.stop(t0 + 0.075);
    }
  }

  function aplicarIntensidade(st, nivel, rampaSeg = 0.35) {
    if (!st || !ctx) return;
    const lv = clamp(nivel, 0.15, 1.0), agora = ctx.currentTime;
    st.intensidade = lv;
    try {
      st.bus.gain.cancelScheduledValues(agora);
      st.bus.gain.setValueAtTime(Math.max(0.0001, st.bus.gain.value), agora);
      st.bus.gain.linearRampToValueAtTime(0.14 + lv * 0.28, agora + rampaSeg);
      st.fMurmur.frequency.setTargetAtTime(340 + lv * 240, agora, 0.28);
      st.fVoz.frequency.setTargetAtTime(840 + lv * 420, agora, 0.28);
    } catch (_) {}
  }

  function definirIntensidadeAmbiente(nivel = AMB_BASE, durSeg = 0) {
    if (!amb) return;
    if (amb.decayTimer) { clearTimeout(amb.decayTimer); amb.decayTimer = null; }
    aplicarIntensidade(amb, nivel, 0.25);
    if (durSeg > 0) {
      const ref = amb;
      ref.decayTimer = setTimeout(() => { if (amb === ref) { ref.decayTimer = null; aplicarIntensidade(ref, AMB_BASE, 1.1); } }, Math.ceil(durSeg * 1000));
    }
  }

  function iniciarAmbiente(intensidadeInicial = AMB_BASE) {
    querAmbiente = true;
    if (mudo) return false;
    const ac = preparar();
    if (!ac) return false;
    if (amb) {
      if (amb.fimTimer) { clearTimeout(amb.fimTimer); amb.fimTimer = null; }
      if (intensidadeInicial > amb.intensidade) definirIntensidadeAmbiente(intensidadeInicial, 0);
      return true;
    }
    try {
      const t0 = ac.currentTime + 0.01, bus = ac.createGain(), percBus = ac.createGain();
      bus.gain.setValueAtTime(0.0001, t0); percBus.gain.setValueAtTime(0.85, t0);
      bus.connect(master); percBus.connect(master);

      // Camada 1: murmúrio quente de estádio com LFO orgânico
      const s1 = ac.createBufferSource(), lp1 = ac.createBiquadFilter(), fMurmur = ac.createBiquadFilter(), g1 = ac.createGain();
      s1.buffer = bufRosa; s1.loop = true; lp1.type = 'lowpass'; lp1.frequency.value = 740;
      fMurmur.type = 'bandpass'; fMurmur.frequency.value = 390; fMurmur.Q.value = 0.65; g1.gain.value = 0.62;
      const lfo1 = ac.createOscillator(), lfo1G = ac.createGain();
      lfo1.type = 'sine'; lfo1.frequency.value = 0.17; lfo1G.gain.value = 70;
      lfo1.connect(lfo1G); lfo1G.connect(fMurmur.frequency);
      s1.connect(lp1); lp1.connect(fMurmur); fMurmur.connect(g1); g1.connect(bus);

      // Camada 2: coro / vozes distantes de arquibancada
      const s2 = ac.createBufferSource(), fVoz = ac.createBiquadFilter(), g2 = ac.createGain();
      s2.buffer = bufRosa; s2.loop = true; fVoz.type = 'bandpass'; fVoz.frequency.value = 940; fVoz.Q.value = 1.5; g2.gain.value = 0.24;
      const lfo2 = ac.createOscillator(), lfo2G = ac.createGain();
      lfo2.type = 'sine'; lfo2.frequency.value = 0.11; lfo2G.gain.value = 160;
      lfo2.connect(lfo2G); lfo2G.connect(fVoz.frequency);
      s2.connect(fVoz); fVoz.connect(g2); g2.connect(bus);

      s1.start(t0, 0.1); s2.start(t0, 1.15); lfo1.start(t0); lfo2.start(t0);
      const st = { bus, percBus, fMurmur, fVoz, fontes: [s1, s2, lfo1, lfo2], passoIdx: 0, intensidade: clamp(intensidadeInicial, 0.15, 1.0), passoTimer: null, decayTimer: null, fimTimer: null };
      amb = st; aplicarIntensidade(st, st.intensidade, 0.55);
      st.passoTimer = setInterval(() => tocarPulsoRitmo(ac, st), 440);
      return true;
    } catch (_) { amb = null; return false; }
  }

  function pararAmbiente(imediato = false, manterDesejo = false) {
    if (!manterDesejo) querAmbiente = false;
    const st = amb;
    if (!st) return;
    amb = null;
    if (st.passoTimer) clearInterval(st.passoTimer);
    if (st.decayTimer) clearTimeout(st.decayTimer);
    if (st.fimTimer) clearTimeout(st.fimTimer);
    const agora = ctx ? ctx.currentTime : 0, fade = imediato ? 0.06 : 0.65;
    [st.bus, st.percBus].forEach(b => {
      try { b.gain.cancelScheduledValues(agora); b.gain.setValueAtTime(Math.max(0.0001, b.gain.value), agora); b.gain.exponentialRampToValueAtTime(0.0001, agora + fade); } catch (_) {}
    });
    st.fontes.forEach(f => { try { f.stop(agora + fade + 0.04); } catch (_) {} });
    setTimeout(() => { try { st.bus.disconnect(); st.percBus.disconnect(); } catch (_) {} }, Math.ceil((fade + 0.12) * 1000));
  }

  // ===== 1. APITO =====
  function soproApito(ac, g, t0, dur, freqBase, ganho) {
    const osc = ac.createOscillator(), harm = ac.createOscillator(), lfo = ac.createOscillator(), lfoG = ac.createGain(), env = ac.createGain(), harmG = ac.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(freqBase, t0);
    osc.frequency.linearRampToValueAtTime(freqBase * 1.025, t0 + dur * 0.25); osc.frequency.linearRampToValueAtTime(freqBase * 0.99, t0 + dur);
    harm.type = 'triangle'; harm.frequency.setValueAtTime(freqBase * 2, t0); harmG.gain.value = 0.09;
    lfo.type = 'sine'; lfo.frequency.setValueAtTime(32 + Math.random() * 4, t0); lfoG.gain.setValueAtTime(95, t0);
    lfo.connect(lfoG); lfoG.connect(osc.frequency);
    env.gain.setValueAtTime(0.0001, t0); env.gain.linearRampToValueAtTime(ganho, t0 + 0.018);
    env.gain.setValueAtTime(ganho * 0.92, Math.max(t0 + 0.03, t0 + dur - 0.045)); env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const sopro = fonteRuido(ac, g, 'branco', t0, t0 + dur + 0.02), bp = ac.createBiquadFilter(), sg = ac.createGain();
    bp.type = 'bandpass'; bp.frequency.value = freqBase * 1.05; bp.Q.value = 6; sg.gain.value = 0.14;
    sopro.connect(bp); bp.connect(sg); sg.connect(env);
    osc.connect(env); harm.connect(harmG); harmG.connect(env); env.connect(g.bus);
    [osc, harm, lfo].forEach(n => { n.start(t0); n.stop(t0 + dur + 0.02); g.fontes.push(n); });
  }

  function apito(tipo = 'curto') {
    const ac = preparar();
    if (!ac) { if (tipo !== 'fim') querAmbiente = true; return; }
    const t0 = ac.currentTime + 0.01;
    if (tipo === 'fim') {
      const g = criarGrupo(ac, 1.35);
      soproApito(ac, g, t0, 0.21, 2920, 0.42); soproApito(ac, g, t0 + 0.30, 0.21, 2960, 0.42); soproApito(ac, g, t0 + 0.62, 0.60, 2860, 0.46);
      querAmbiente = false;
      if (amb) { definirIntensidadeAmbiente(0.68, 0); const ref = amb; ref.fimTimer = setTimeout(() => { if (amb === ref) pararAmbiente(false, false); }, 1750); }
    } else {
      iniciarAmbiente();
      if (tipo === 'longo') soproApito(ac, criarGrupo(ac, 0.65), t0, 0.55, 2840, 0.42);
      else if (tipo === 'gol') soproApito(ac, criarGrupo(ac, 0.55), t0, 0.45, 3040, 0.44);
      else soproApito(ac, criarGrupo(ac, 0.30), t0, 0.22, 2950, 0.40);
    }
  }

  // ===== AUXILIAR DE TORCIDA PONTUAL =====
  function tocarTorcida(ac, g, t0, dur, o) {
    const src = fonteRuido(ac, g, o.ruido || 'rosa', t0, t0 + dur + 0.05), bp = ac.createBiquadFilter(), env = ac.createGain();
    bp.type = 'bandpass'; bp.Q.value = o.q || 1.1; bp.frequency.setValueAtTime(o.f0, t0);
    bp.frequency.exponentialRampToValueAtTime(Math.max(60, o.fPico), t0 + dur * (o.picoT || 0.25));
    bp.frequency.exponentialRampToValueAtTime(Math.max(60, o.fFim), t0 + dur);
    env.gain.setValueAtTime(0.0001, t0); env.gain.linearRampToValueAtTime(o.vol, t0 + Math.min(0.22, dur * 0.16));
    env.gain.setValueAtTime(o.vol * 0.85, t0 + dur * 0.55); env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp); bp.connect(env); env.connect(g.bus);
    if (o.graveF && o.graveV) {
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.graveF * 2.4; lp.connect(g.bus);
      tocarOsc(ac, g, lp, 'sawtooth', o.graveF, t0, dur, o.graveV, dur * 0.18, o.graveF * 0.94);
    }
  }

  // ===== 2. GOL =====
  function gol(meuTime = true) {
    const ac = preparar();
    if (!ac) { querAmbiente = true; return; }
    iniciarAmbiente(); definirIntensidadeAmbiente(meuTime ? 1.0 : 0.72, 4.5);
    const t0 = ac.currentTime + 0.01, dur = meuTime ? 3.1 : 2.6, g = criarGrupo(ac, dur + 0.1);
    tocarTorcida(ac, g, t0, dur, { f0: meuTime ? 380 : 320, fPico: meuTime ? 1550 : 980, fFim: meuTime ? 720 : 480, picoT: 0.22, q: 0.9, vol: meuTime ? 0.62 : 0.38, graveF: meuTime ? 148 : 118, graveV: meuTime ? 0.14 : 0.07 });
    if (meuTime) {
      tocarTorcida(ac, g, t0 + 0.06, dur * 0.85, { f0: 1200, fPico: 2600, fFim: 1400, picoT: 0.25, q: 1.4, vol: 0.24, ruido: 'branco' });
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 680; lp.connect(g.bus);
      [220, 277.2, 329.6].forEach((f, i) => tocarOsc(ac, g, lp, 'triangle', f, t0 + 0.08, dur * 0.8, 0.055 - i * 0.01, 0.36));
    }
  }

  // ===== 3-6. FALTA, IMPEDIMENTO E VAR =====
  function falta(grave = false) {
    const ac = preparar();
    if (!ac) { querAmbiente = true; return; }
    apito('curto'); definirIntensidadeAmbiente(grave ? 0.72 : 0.58, 2.2);
    const dur = grave ? 1.75 : 1.5;
    tocarTorcida(ac, criarGrupo(ac, dur + 0.35), ac.currentTime + 0.24, dur, { f0: grave ? 780 : 620, fPico: grave ? 540 : 460, fFim: grave ? 240 : 280, picoT: 0.35, q: grave ? 2.2 : 1.8, vol: grave ? 0.50 : 0.34, graveF: grave ? 165 : 140, graveV: grave ? 0.13 : 0.07 });
  }

  function impedimento() {
    const ac = preparar();
    if (!ac) { querAmbiente = true; return; }
    apito('curto'); definirIntensidadeAmbiente(0.60, 1.8);
    tocarTorcida(ac, criarGrupo(ac, 1.35), ac.currentTime + 0.22, 1.05, { f0: 660, fPico: 490, fFim: 300, picoT: 0.32, q: 1.9, vol: 0.30 });
  }

  function varInicio() {
    const ac = preparar();
    if (!ac) { querAmbiente = true; return; }
    iniciarAmbiente(); definirIntensidadeAmbiente(0.56, 2.6);
    const t0 = ac.currentTime + 0.01, g = criarGrupo(ac, 1.95);
    [[587.33, 0, 0.16], [880, 0.14, 0.24], [1174.66, 0.32, 0.34]].forEach(([f, dt, d]) => tocarOsc(ac, g, g.bus, 'sine', f, t0 + dt, d, 0.22, 0.015));
    tocarTorcida(ac, g, t0 + 0.18, 1.62, { f0: 340, fPico: 520, fFim: 380, picoT: 0.55, q: 1.6, vol: 0.30, graveF: 110, graveV: 0.05 });
  }

  function varDecisao(anulado = false) {
    const ac = preparar();
    if (!ac) { querAmbiente = true; return; }
    apito(anulado ? 'curto' : 'gol'); definirIntensidadeAmbiente(anulado ? 0.76 : 0.88, 2.6);
    const t0 = ac.currentTime + (anulado ? 0.24 : 0.42), dur = anulado ? 1.55 : 1.45;
    tocarTorcida(ac, criarGrupo(ac, dur + 0.55), t0, dur, anulado
      ? { f0: 740, fPico: 480, fFim: 230, picoT: 0.30, q: 2.3, vol: 0.48, graveF: 155, graveV: 0.12 }
      : { f0: 460, fPico: 1380, fFim: 680, picoT: 0.26, q: 1.0, vol: 0.46, graveF: 146, graveV: 0.09 });
  }

  // ===== 7-9. CHUTE, TRAVE E QUASE GOL =====
  function chute(forte = false) {
    const ac = preparar();
    if (!ac) { querAmbiente = true; return; }
    iniciarAmbiente(); if (forte) definirIntensidadeAmbiente(0.52, 1.1);
    const t0 = ac.currentTime + 0.005, dur = forte ? 0.095 : 0.075, g = criarGrupo(ac, dur + 0.05);
    tocarOsc(ac, g, g.bus, 'sine', forte ? 155 : 130, t0, dur, forte ? 0.72 : 0.48, 0.006, 42);
    const tap = fonteRuido(ac, g, 'branco', t0, t0 + 0.035), lp = ac.createBiquadFilter(), tg = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = forte ? 1200 : 850;
    tg.gain.setValueAtTime(forte ? 0.32 : 0.18, t0); tg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.03);
    tap.connect(lp); lp.connect(tg); tg.connect(g.bus);
  }

  function trave() {
    const ac = preparar();
    if (!ac) { querAmbiente = true; return; }
    iniciarAmbiente(); definirIntensidadeAmbiente(0.76, 2.2);
    const t0 = ac.currentTime + 0.005, g = criarGrupo(ac, 0.34);
    [[615, 0.34, 0.25], [1170, 0.24, 0.21], [1860, 0.16, 0.16], [2640, 0.10, 0.11]].forEach(([f, v, d]) => tocarOsc(ac, g, g.bus, 'triangle', f, t0, d, v, 0.004));
  }

  function quaseGol() {
    const ac = preparar();
    if (!ac) { querAmbiente = true; return; }
    iniciarAmbiente(); definirIntensidadeAmbiente(0.78, 2.2);
    const t0 = ac.currentTime + 0.01, g = criarGrupo(ac, 1.2);
    tocarTorcida(ac, g, t0, 1.1, { f0: 780, fPico: 620, fFim: 290, picoT: 0.24, q: 3.0, vol: 0.48 });
    tocarTorcida(ac, g, t0 + 0.03, 1.0, { f0: 1250, fPico: 920, fFim: 460, picoT: 0.22, q: 2.6, vol: 0.22 });
  }

  // ===== 10. CONTROLE E LIMPEZA =====
  function pararTudo() {
    pararAmbiente(true, false);
    timers.forEach(id => clearTimeout(id)); timers.clear();
    const agora = ctx ? ctx.currentTime : 0;
    ativos.forEach(g => {
      try { g.bus.gain.cancelScheduledValues(agora); g.bus.gain.setValueAtTime(Math.max(0.0001, g.bus.gain.value), agora); g.bus.gain.exponentialRampToValueAtTime(0.0001, agora + 0.05); } catch (_) {}
      g.fontes.forEach(f => { try { f.stop(agora + 0.06); } catch (_) {} });
    });
    ativos.clear();
  }

  function mutado() { return mudo; }

  function alternarMute() {
    const estavaAmbiente = querAmbiente;
    mudo = !mudo; salvarMute(mudo);
    if (mudo) {
      pararTudo(); querAmbiente = estavaAmbiente;
      if (master && ctx) try { master.gain.setValueAtTime(0, ctx.currentTime); } catch (_) {}
    } else {
      desbloquear();
      if (master && ctx) try { master.gain.setValueAtTime(MASTER_VOL, ctx.currentTime); } catch (_) {}
      if (querAmbiente) iniciarAmbiente();
    }
    return mudo;
  }

  alternarOuvintes(true);

  const api = {
    desbloquear, mutado, alternarMute, iniciarAmbiente, pararAmbiente, definirIntensidadeAmbiente,
    apito, gol, falta, impedimento, varInicio, varDecisao, chute, trave, quaseGol, pararTudo
  };
  if (temWindow) window.PartidaSom = api;
})();
