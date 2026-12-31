// ===== MODO JOGAR: CLIMA EXTREMO (#12), INVASÃO / CARAMELO (#7) E CABELOS (#9) =====
// Scripts globais (sem ES modules) compatíveis com jogar-motor.js e jogar-render.js (1050x680).

const CLIMAS_JOGO = {
  normal: { id: 'normal', icone: '', nome: 'Céu Limpo', dica: 'Condições ideais de jogo.' },
  chuva: { id: 'chuva', icone: '', nome: 'Chuva Torrencial', dica: 'Poças freiam a bola rasteira e levantam respingos.' },
  neblina: { id: 'neblina', icone: '', nome: 'Neblina Densa', dica: 'Bancos de neblina reduzem a visibilidade no gramado.' },
  altitude: { id: 'altitude', icone: '', nome: 'Altitude 3.600m', dica: 'Ar rarefeito aumenta o cansaço e drena mais fôlego.' }
};

const ALTITUDES_ESTADIOS = {
  'bolivar': 3640, 'the strongest': 3640, 'always ready': 4090, 'bolivia': 3640,
  'ldu quito': 2850, 'ldu': 2850, 'independiente del valle': 2500, 'universidad catolica-equ': 2850, 'el nacional': 2850, 'aucas': 2850, 'equador': 2850, 'ecuador': 2850,
  'cienciano': 3400, 'cusco': 3400, 'cusco fc': 3400, 'melgar': 2335,
  'millonarios': 2640, 'santa fe': 2640, 'independiente santa fe': 2640, 'deportivo pasto': 2530, 'colombia': 2640,
  'toluca': 2660, 'pachuca': 2430, 'club america': 2240, 'america-mex': 2240, 'cruz azul': 2240, 'pumas': 2240, 'pumas unam': 2240, 'mexico': 2240
};
const ALTITUDES_SELECOES_ID = { BOL: 3640, EQU: 2850, COL: 2640, MEX: 2240 };

function _jciT(c, fb, vars) {
  const fn = (typeof window !== 'undefined' && typeof window.t === 'function') ? window.t : (typeof t === 'function' ? t : null);
  const v = fn ? fn(c, vars) : '';
  let out = (v && v !== c) ? v : fb;
  if (vars && typeof out === 'string') for (const k in vars) out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
  return out;
}

function _jciNormNome(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function _jciHash(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h || 1;
}

function _jciPrng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function _jciFmtMetros(m) {
  const n = Math.max(0, Math.round(Number(m) || 0));
  const loc = (typeof window !== 'undefined' && (window.IDIOMA || window.idioma)) || 'pt-BR';
  try { return n.toLocaleString(loc); } catch (_) { return String(n); }
}

function detectarAltitudePartida(cfg) {
  const c = cfg || {};
  if (typeof c.altitudeForcada === 'number' && c.altitudeForcada > 0) return { ativa: true, metros: Math.round(c.altitudeForcada) };
  if (c.altitudeForcada === true || c.climaForcado === 'altitude') return { ativa: true, metros: Number(c.altitudeMetros) || 3600 };
  if (c.altitudeForcada === false) return { ativa: false, metros: 0 };
  const neutro = Boolean(c.neutro || c.r?.neutro || c.r?.rot?.neutro);
  if (neutro) return { ativa: false, metros: 0 };
  const ehCasa = c.casa === true || (c.casa !== false && c.fora !== true && c.mando !== 'fora');
  const mandNome = c.mandanteNome || (ehCasa ? (c.nomeMeu || c.r?.time?.nome || '') : (c.nomeAdv || c.r?.adv?.nome || ''));
  const mandId = String(c.mandanteId || (ehCasa ? (c.r?.time?.id || '') : (c.r?.adv?.id || ''))).toUpperCase();
  const metrosNome = ALTITUDES_ESTADIOS[_jciNormNome(mandNome)];
  if (metrosNome) return { ativa: true, metros: metrosNome };
  const ehSel = Boolean(c.ehSelecao || c.r?.sel || c.r?.k === 'sel');
  if (ehSel && ALTITUDES_SELECOES_ID[mandId]) return { ativa: true, metros: ALTITUDES_SELECOES_ID[mandId] };
  return { ativa: false, metros: 0 };
}

function _jciChavePartida(c) {
  if (c.sementeClima != null && c.sementeClima !== '') return String(c.sementeClima);
  const temp = c.temporada ?? c.ano ?? c.r?.ano ?? '';
  const idx = c.indiceJogo ?? c.rodada ?? c.r?.rodada ?? c.r?.rot?.rodada ?? c.r?.rot?.num ?? '';
  const perna = c.perna ?? c.r?.rot?.perna ?? '';
  const ehCasa = c.casa === true || (c.casa !== false && c.fora !== true && c.mando !== 'fora');
  const mand = c.mandanteNome || c.mandanteId || (ehCasa ? (c.nomeMeu || c.r?.time?.id || c.r?.time?.nome || '') : (c.nomeAdv || c.r?.adv?.id || c.r?.adv?.nome || ''));
  const vis = c.visitanteNome || c.visitanteId || (ehCasa ? (c.nomeAdv || c.r?.adv?.id || c.r?.adv?.nome || '') : (c.nomeMeu || c.r?.time?.id || c.r?.time?.nome || ''));
  const comp = c.comp || c.competicao || c.r?.comp || c.r?.nome || '';
  const partes = [temp, idx, perna, mand, vis, comp].map(v => String(v || '').trim());
  return partes.some(Boolean) ? partes.join('|') : '';
}

function _jciDim(m, ctx) {
  const W = (m && m.L) || (ctx && ctx.canvas && ctx.canvas.width) || 1050;
  const H = (m && m.A) || (ctx && ctx.canvas && ctx.canvas.height) || 680;
  const c = m && m.campo;
  const x0 = c && Number.isFinite(c.mx) ? c.mx : Math.round(W * (55 / 1050));
  const y0 = c && Number.isFinite(c.my) ? c.my : Math.round(H * (45 / 680));
  const cw = c && Number.isFinite(c.cw) ? c.cw : (W - x0 * 2);
  const ch = c && Number.isFinite(c.ch) ? c.ch : (H - y0 * 2);
  const sx = ctx && ctx.canvas && ctx.canvas.width ? ctx.canvas.width / W : 1;
  const sy = ctx && ctx.canvas && ctx.canvas.height ? ctx.canvas.height / H : 1;
  return { W, H, x0, y0, x1: x0 + cw, y1: y0 + ch, cw, ch, sx, sy, esc: Math.min((W * sx) / 1050, (H * sy) / 680) };
}

function _jciClamp(v, a, b) { return v < a ? a : v > b ? b : v; }

function _jciRetRedondo(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

// ---------- 1) CLIMA EXTREMO (#12) ----------

function sortearClimaPartida(cfg) {
  const c = cfg || {};
  const compTxt = String(c.comp || c.competicao || c.tipoComp || c.r?.comp || c.r?.competicao || '');
  const continental = Boolean(c.continental || /libert|sul-?amer|champ|europ|mundial|intercont|conmebol|sele/i.test(compTxt));
  const fora = Boolean(c.fora === true || c.casa === false || c.mando === 'fora');
  const chave = _jciChavePartida(c);
  const rng = chave ? _jciPrng(_jciHash(chave)) : Math.random;

  let altitude = detectarAltitudePartida(c);
  const salvo = c.climaSalvo || c.r?.climaPartida || null;
  let tipo = '';
  if (c.climaForcado && CLIMAS_JOGO[c.climaForcado]) {
    tipo = c.climaForcado === 'altitude' ? 'normal' : c.climaForcado;
  } else if (salvo) {
    const sTipo = typeof salvo === 'string' ? salvo : salvo.tipo;
    if (sTipo === 'altitude') { tipo = 'normal'; altitude = { ativa: true, metros: Number(salvo.altitude?.metros || salvo.metros) || 3600 }; }
    else if (sTipo && CLIMAS_JOGO[sTipo]) tipo = sTipo;
    if (salvo && typeof salvo === 'object' && salvo.altitude && typeof salvo.altitude === 'object') {
      altitude = { ativa: Boolean(salvo.altitude.ativa), metros: Math.max(0, Math.round(Number(salvo.altitude.metros) || 0)) };
    }
  }
  if (!tipo) {
    let pNorm = 0.65, pChuva = 0.22;
    if (continental && fora) { pNorm = 0.54; pChuva = 0.27; }
    else if (continental || fora) { pNorm = 0.59; pChuva = 0.25; }
    const r = rng();
    tipo = r < pNorm ? 'normal' : r < pNorm + pChuva ? 'chuva' : 'neblina';
  }

  const dim = _jciDim(c, null), pocas = [], gotas = [], bancos = [];
  if (tipo === 'chuva') {
    const qtdPocas = 5 + Math.floor(rng() * 3); // 5 a 7 poças
    for (let tent = 0; pocas.length < qtdPocas && tent < 40; tent++) {
      const rx = 28 + rng() * 20, ry = 17 + rng() * 13;
      const x = dim.x0 + 80 + rng() * (dim.cw - 160), y = dim.y0 + 60 + rng() * (dim.ch - 120);
      if (!pocas.some(p => Math.hypot(p.x - x, p.y - y) < (p.rx + rx) * 0.9)) {
        pocas.push({ x, y, rx, ry, rot: (rng() - 0.5) * 0.5, fase: rng() * 6.28 });
      }
    }
    for (let i = 0; i < 95; i++) {
      gotas.push({ x: rng() * dim.W, y: rng() * dim.H, vel: 420 + rng() * 260, comp: 11 + rng() * 11, alpha: 0.22 + rng() * 0.28 });
    }
  } else if (tipo === 'neblina') {
    for (let i = 0; i < 7; i++) {
      bancos.push({
        x: rng() * dim.W, y: dim.y0 + (i / 6) * dim.ch + (rng() - 0.5) * 70,
        rx: 170 + rng() * 140, ry: 75 + rng() * 60,
        vx: (i % 2 ? 1 : -1) * (14 + rng() * 18), alpha: 0.20 + rng() * 0.14, fase: rng() * 6.28
      });
    }
  }
  return { tipo, info: CLIMAS_JOGO[tipo] || CLIMAS_JOGO.normal, altitude, pocas, gotas, respingos: [], bancos };
}

function atualizarClimaPartida(m, dt) {
  if (!m || !m.clima || !(dt > 0)) return;
  const cl = m.clima, dim = _jciDim(m, null);

  if (cl.tipo === 'chuva') {
    for (let i = 0; i < cl.gotas.length; i++) {
      const g = cl.gotas[i];
      g.x -= g.vel * 0.26 * dt; g.y += g.vel * dt;
      if (g.y > dim.H + 20) { g.y = -20; g.x = Math.random() * (dim.W + 180); }
      if (g.x < -30) g.x = dim.W + 20;
    }
    for (let i = cl.respingos.length - 1; i >= 0; i--) {
      const sp = cl.respingos[i];
      sp.t += dt; sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 130 * dt;
      if (sp.t >= sp.dur) cl.respingos.splice(i, 1);
    }
    const b = m.bola;
    if (b && (b.z || 0) < 1.2) {
      const vel = Math.hypot(b.vx || 0, b.vy || 0);
      if (vel > 22) {
        for (let i = 0; i < cl.pocas.length; i++) {
          const pc = cl.pocas[i], dx = b.x - pc.x, dy = b.y - pc.y;
          const cos = Math.cos(-pc.rot), sin = Math.sin(-pc.rot);
          const lx = dx * cos - dy * sin, ly = dx * sin + dy * cos;
          if ((lx * lx) / (pc.rx * pc.rx) + (ly * ly) / (pc.ry * pc.ry) <= 1) {
            const freio = Math.exp(-6.2 * dt);
            b.vx *= freio; b.vy *= freio;
            if (cl.respingos.length < 48 && Math.random() < Math.min(1, vel * dt * 0.08)) {
              const qtd = vel > 160 ? 3 : 2;
              for (let k = 0; k < qtd; k++) {
                const ang = Math.random() * Math.PI * 2, spd = 28 + Math.random() * Math.min(95, vel * 0.35);
                cl.respingos.push({ x: b.x + (Math.random() - 0.5) * 8, y: b.y + (Math.random() - 0.5) * 6, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 35, r: 1.8 + Math.random() * 2.2, t: 0, dur: 0.32 + Math.random() * 0.22 });
              }
            }
            break;
          }
        }
      }
    }
  } else if (cl.tipo === 'neblina') {
    for (let i = 0; i < cl.bancos.length; i++) {
      const nb = cl.bancos[i]; nb.x += nb.vx * dt;
      if (nb.vx > 0 && nb.x - nb.rx > dim.W + 40) nb.x = -nb.rx - 30;
      if (nb.vx < 0 && nb.x + nb.rx < -40) nb.x = dim.W + nb.rx + 30;
    }
  }
  const altAtiva = Boolean(cl.altitude?.ativa || cl.tipo === 'altitude');
  if (altAtiva && m.fase === 'jogando' && !m.pausado) {
    const fatorAlt = _jciClamp((Number(cl.altitude?.metros) || 3600) / 3600, 0.7, 1.15);
    if (m.eu && !m.eu.expulso && typeof m.eu.stamina === 'number') {
      const mov = Math.hypot(m.eu.vx || 0, m.eu.vy || 0) > 65;
      m.eu.stamina = _jciClamp(m.eu.stamina - (mov ? 0.068 : 0.036) * fatorAlt * dt, 0, 1);
    }
    if (Array.isArray(m.jogadores)) {
      for (let i = 0; i < m.jogadores.length; i++) {
        const p = m.jogadores[i];
        if (p && !p.ehEu && !p.expulso && typeof p.stamina === 'number') p.stamina = _jciClamp(p.stamina - 0.018 * fatorAlt * dt, 0.08, 1);
      }
    }
  }
}

function desenharClimaCampo(ctx, m, t) {
  if (!ctx || !m || !m.clima || m.clima.tipo !== 'chuva') return;
  const cl = m.clima, dim = _jciDim(m, ctx), tempo = Number(t) || 0;
  ctx.save();
  for (let i = 0; i < cl.pocas.length; i++) {
    const p = cl.pocas[i], px = p.x * dim.sx, py = p.y * dim.sy, rx = p.rx * dim.sx, ry = p.ry * dim.sy;
    ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot);
    ctx.fillStyle = 'rgba(22, 68, 98, 0.36)';
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(135, 195, 235, 0.18)';
    ctx.beginPath(); ctx.ellipse(-rx * 0.14, -ry * 0.12, rx * 0.72, ry * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    const onda = (tempo * 1.4 + p.fase) % 1;
    ctx.strokeStyle = `rgba(215, 240, 255, ${(0.32 * (1 - onda)).toFixed(2)})`;
    ctx.lineWidth = 1.2 * dim.esc;
    ctx.beginPath(); ctx.ellipse(0, 0, rx * (0.25 + onda * 0.65), ry * (0.25 + onda * 0.65), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < cl.respingos.length; i++) {
    const sp = cl.respingos[i], alpha = Math.max(0, 1 - sp.t / sp.dur);
    ctx.fillStyle = `rgba(210, 238, 255, ${(alpha * 0.85).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(sp.x * dim.sx, sp.y * dim.sy, sp.r * dim.esc, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function desenharClimaSobre(ctx, m, t) {
  if (!ctx || !m || !m.clima) return;
  const cl = m.clima, altAtiva = Boolean(cl.altitude?.ativa || cl.tipo === 'altitude');
  if (cl.tipo === 'normal' && !altAtiva) return;
  const dim = _jciDim(m, ctx), cw = dim.W * dim.sx, ch = dim.H * dim.sy, tempo = Number(t) || 0;
  ctx.save();
  if (cl.tipo === 'chuva') {
    ctx.fillStyle = 'rgba(16, 42, 74, 0.15)'; ctx.fillRect(0, 0, cw, ch);
    ctx.lineWidth = 1.25 * dim.esc; ctx.lineCap = 'round';
    for (let i = 0; i < cl.gotas.length; i++) {
      const g = cl.gotas[i], gx = g.x * dim.sx, gy = g.y * dim.sy, len = g.comp * dim.esc;
      ctx.strokeStyle = `rgba(205, 232, 255, ${g.alpha.toFixed(2)})`;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - len * 0.28, gy + len); ctx.stroke();
    }
  } else if (cl.tipo === 'neblina') {
    ctx.fillStyle = 'rgba(218, 228, 236, 0.16)'; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < cl.bancos.length; i++) {
      const nb = cl.bancos[i], nx = nb.x * dim.sx, ny = (nb.y + Math.sin(tempo * 0.55 + nb.fase) * 14) * dim.sy;
      const rad = Math.max(nb.rx * dim.sx, nb.ry * dim.sy);
      const grad = ctx.createRadialGradient(nx, ny, rad * 0.12, nx, ny, rad);
      grad.addColorStop(0, `rgba(236, 243, 248, ${nb.alpha.toFixed(2)})`); grad.addColorStop(1, 'rgba(236, 243, 248, 0)');
      ctx.save(); ctx.translate(nx, ny); ctx.scale(1, (nb.ry * dim.sy) / Math.max(1, nb.rx * dim.sx));
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  if (altAtiva) {
    const pulso = 0.08 + Math.sin(tempo * 1.4) * 0.02;
    const halo = ctx.createRadialGradient(cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.34, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.68);
    halo.addColorStop(0, 'rgba(255, 250, 230, 0)'); halo.addColorStop(1, `rgba(148, 198, 245, ${(pulso + 0.14).toFixed(2)})`);
    ctx.fillStyle = halo; ctx.fillRect(0, 0, cw, ch);
  }
  ctx.restore();
}

function obterBadgeClima(clima) {
  const strAlt = clima === 'altitude' || (clima && typeof clima === 'object' && clima.tipo === 'altitude');
  const chave = strAlt ? 'normal' : (typeof clima === 'string' ? clima : (clima && clima.tipo) || 'normal');
  const info = CLIMAS_JOGO[chave] || CLIMAS_JOGO.normal;
  const nome = _jciT(`jogar.clima.${chave}`, info.nome), dica = _jciT(`jogar.clima.${chave}Dica`, info.dica);
  const altAtiva = strAlt || Boolean(clima && typeof clima === 'object' && clima.altitude?.ativa);
  const metros = altAtiva ? (Number(clima?.altitude?.metros || clima?.metros) || 3600) : 0;
  const mFmt = metros > 0 ? _jciFmtMetros(metros) : '';
  const altitudeVal = altAtiva ? _jciT('jogar.altitude.val', `${mFmt}m`, { m: mFmt }) : '';
  const altitudeNome = altAtiva ? _jciT('jogar.clima.altitudeFmt', `Altitude ${mFmt}m`, { m: mFmt }) : '';
  const altitudeDica = altAtiva ? _jciT('jogar.clima.altitudeDica', CLIMAS_JOGO.altitude.dica) : '';
  return {
    icone: info.icone, nome, dica, altitude: altAtiva, metros, altitudeVal, altitudeNome, altitudeDica,
    textoCombinado: altAtiva ? `${nome} · ${altitudeNome}` : nome
  };
}

// ---------- 2) INVASÃO DE CAMPO / CACHORRO CARAMELO (#7) ----------

function criarEstadoInvasao() {
  return { ativo: false, jaOcorreu: false, tipo: 'caramelo', invasor: { x: 0, y: 0, vx: 0, vy: 0, angulo: 0, fase: 0 }, segurancas: [], tempo: 0, duracao: 4.8, banner: '' };
}

function atualizarInvasaoCampo(m, dt) {
  if (!m || !(dt > 0)) return false;
  if (!m.invasao) m.invasao = criarEstadoInvasao();
  const inv = m.invasao, dim = _jciDim(m, null);

  if (inv.ativo) {
    inv.tempo += dt;
    const a = inv.invasor, velBase = inv.tipo === 'caramelo' ? 210 : 185;
    a.angulo += Math.sin(inv.tempo * (inv.tipo === 'caramelo' ? 5.6 : 4.2)) * 2.1 * dt;
    if (a.x < dim.x0 + 48) a.angulo = Math.atan2(Math.sin(a.angulo), Math.abs(Math.cos(a.angulo)) + 0.6);
    if (a.x > dim.x1 - 48) a.angulo = Math.atan2(Math.sin(a.angulo), -Math.abs(Math.cos(a.angulo)) - 0.6);
    if (a.y < dim.y0 + 44) a.angulo = Math.atan2(Math.abs(Math.sin(a.angulo)) + 0.6, Math.cos(a.angulo));
    if (a.y > dim.y1 - 44) a.angulo = Math.atan2(-Math.abs(Math.sin(a.angulo)) - 0.6, Math.cos(a.angulo));

    const desacel = inv.tempo > inv.duracao - 0.9 ? 0.52 : 1;
    a.vx = Math.cos(a.angulo) * velBase * desacel; a.vy = Math.sin(a.angulo) * velBase * desacel;
    a.x = _jciClamp(a.x + a.vx * dt, dim.x0 + 18, dim.x1 - 18); a.y = _jciClamp(a.y + a.vy * dt, dim.y0 + 18, dim.y1 - 18);
    a.fase += dt * (inv.tipo === 'caramelo' ? 18 : 13);

    const velSeg = inv.tempo > inv.duracao - 1.2 ? velBase * 1.28 : velBase * 0.96;
    for (let i = 0; i < inv.segurancas.length; i++) {
      const s = inv.segurancas[i], alvoX = i === 0 ? a.x : a.x + a.vx * 0.25, alvoY = i === 0 ? a.y : a.y + a.vy * 0.25;
      const dx = alvoX - s.x, dy = alvoY - s.y, d = Math.hypot(dx, dy) || 1;
      s.vx = (dx / d) * velSeg; s.vy = (dy / d) * velSeg;
      s.x = _jciClamp(s.x + s.vx * dt, dim.x0 + 12, dim.x1 - 12); s.y = _jciClamp(s.y + s.vy * dt, dim.y0 + 12, dim.y1 - 12);
      s.angulo = Math.atan2(s.vy, s.vx); s.fase += dt * 13;
    }
    if (inv.tempo >= inv.duracao) { inv.ativo = false; inv.banner = ''; return false; }
    return true;
  }

  if (inv.jaOcorreu || m.fase !== 'jogando' || m.pausado) return false;
  const min = Number(m.min != null ? m.min : m.minuto || 0);
  if (min < 15 || min > 80) return false;

  if (Math.random() < 0.005 * dt) {
    const tipo = Math.random() < 0.7 ? 'caramelo' : 'torcedor', porCima = Math.random() < 0.5;
    const xIni = dim.x0 + 180 + Math.random() * (dim.cw - 360), yIni = porCima ? dim.y0 + 14 : dim.y1 - 14;
    const angIni = porCima ? (Math.PI * 0.5 + (Math.random() - 0.5) * 0.9) : (-Math.PI * 0.5 + (Math.random() - 0.5) * 0.9);
    inv.ativo = true; inv.jaOcorreu = true; inv.tipo = tipo; inv.tempo = 0; inv.duracao = 4.8;
    inv.banner = tipo === 'caramelo'
      ? _jciT('jogar.invasao.caramelo', 'CACHORRO CARAMELO EM CAMPO!')
      : _jciT('jogar.invasao.torcedor', 'INVASÃO DE CAMPO!');
    inv.invasor = { x: xIni, y: yIni, vx: Math.cos(angIni) * 195, vy: Math.sin(angIni) * 195, angulo: angIni, fase: 0 };
    inv.segurancas = [
      { x: xIni - 42, y: porCima ? dim.y0 - 6 : dim.y1 + 6, vx: 0, vy: 0, angulo: angIni, fase: 0 },
      { x: xIni + 42, y: porCima ? dim.y0 - 6 : dim.y1 + 6, vx: 0, vy: 0, angulo: angIni, fase: 1.8 }
    ];
    m.teveInvasao = tipo;
    return true;
  }
  return false;
}

function _jciDesenharSeguranca(ctx, s, dim) {
  const x = s.x * dim.sx, y = s.y * dim.sy, e = dim.esc, passo = Math.sin(s.fase || 0), dir = Math.cos(s.angulo || 0) < 0 ? -1 : 1;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 11 * e, 10 * e, 4.5 * e, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#111827'; ctx.lineWidth = 3.2 * e; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3 * e, 3 * e); ctx.lineTo((-3 + passo * 4) * e, 11 * e); ctx.moveTo(3 * e, 3 * e); ctx.lineTo((3 - passo * 4) * e, 11 * e); ctx.stroke();
  ctx.fillStyle = '#a3e635'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 1.2 * e;
  _jciRetRedondo(ctx, -6.5 * e, -8 * e, 13 * e, 11.5 * e, 3 * e); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e5e7eb'; ctx.fillRect(-6 * e, -3 * e, 12 * e, 2 * e);
  ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2.6 * e;
  ctx.beginPath(); ctx.moveTo(dir * 6 * e, -5 * e); ctx.lineTo(dir * 12 * e, -7 * e); ctx.moveTo(-dir * 6 * e, -5 * e); ctx.lineTo(-dir * 9 * e, (passo * 3) * e); ctx.stroke();
  ctx.fillStyle = '#e5b895'; ctx.beginPath(); ctx.arc(0, -13 * e, 4.8 * e, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(0, -14.2 * e, 4.9 * e, Math.PI, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function _jciDesenharCaramelo(ctx, a, dim, t) {
  const x = a.x * dim.sx, y = a.y * dim.sy, e = dim.esc, dir = Math.cos(a.angulo || 0) < 0 ? -1 : 1, passo = Math.sin(a.fase || 0), rabo = Math.sin((t || 0) * 26) * 0.45;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, 8 * e, 12 * e, 4.5 * e, 0, 0, Math.PI * 2); ctx.fill();
  ctx.scale(dir, 1);
  // Rabinho abanando
  ctx.save(); ctx.translate(-10 * e, -2 * e); ctx.rotate(-0.6 + rabo);
  ctx.strokeStyle = '#c97828'; ctx.lineWidth = 3 * e; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-5 * e, -5 * e, -2 * e, -9 * e); ctx.stroke(); ctx.restore();
  // Patinhas
  ctx.strokeStyle = '#c5772a'; ctx.lineWidth = 2.8 * e; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6 * e, 2 * e); ctx.lineTo((-6 - passo * 4.5) * e, 8 * e); ctx.moveTo(-3 * e, 2 * e); ctx.lineTo((-3 + passo * 4.5) * e, 8 * e);
  ctx.moveTo(4 * e, 2 * e); ctx.lineTo((4 + passo * 4.5) * e, 8 * e); ctx.moveTo(7 * e, 2 * e); ctx.lineTo((7 - passo * 4.5) * e, 8 * e); ctx.stroke();
  // Corpo + barriga
  ctx.fillStyle = '#d98a36'; ctx.strokeStyle = '#7c4312'; ctx.lineWidth = 1.2 * e;
  ctx.beginPath(); ctx.ellipse(0, -1 * e, 10.5 * e, 5.8 * e, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f3be7a'; ctx.beginPath(); ctx.ellipse(1 * e, 1.2 * e, 6.2 * e, 2.8 * e, 0, 0, Math.PI * 2); ctx.fill();
  // Cabeça, focinho, olhos, língua e orelha caída
  ctx.fillStyle = '#dd8f3b'; ctx.beginPath(); ctx.arc(10 * e, -6.5 * e, 5.4 * e, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4c587'; ctx.beginPath(); ctx.ellipse(14.5 * e, -5.2 * e, 3 * e, 2.2 * e, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1f1712'; ctx.beginPath(); ctx.arc(16.8 * e, -5.8 * e, 1.3 * e, 0, Math.PI * 2); ctx.arc(11.6 * e, -7.8 * e, 1.1 * e, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.ellipse(15 * e, -2.7 * e, 1.4 * e, 2.1 * e, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a85f1b'; ctx.beginPath(); ctx.ellipse(7.2 * e, -7.2 * e, 2.4 * e, 4.4 * e, 0.35 + passo * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function _jciDesenharTorcedor(ctx, a, dim) {
  const x = a.x * dim.sx, y = a.y * dim.sy, e = dim.esc, passo = Math.sin(a.fase || 0);
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 11 * e, 10 * e, 4.5 * e, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 3.2 * e; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3 * e, 3 * e); ctx.lineTo((-3 + passo * 5) * e, 11 * e); ctx.moveTo(3 * e, 3 * e); ctx.lineTo((3 - passo * 5) * e, 11 * e); ctx.stroke();
  ctx.strokeStyle = '#eab996'; ctx.lineWidth = 2.8 * e;
  ctx.beginPath(); ctx.moveTo(-6 * e, -6 * e); ctx.lineTo(-14 * e, -13 * e); ctx.moveTo(6 * e, -6 * e); ctx.lineTo(14 * e, -13 * e); ctx.stroke();
  ctx.fillStyle = '#f97316'; ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 1.2 * e;
  _jciRetRedondo(ctx, -6.4 * e, -8.5 * e, 12.8 * e, 11.5 * e, 3 * e); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#eab996'; ctx.beginPath(); ctx.arc(0, -13.5 * e, 4.9 * e, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function desenharInvasaoCampo(ctx, m, t) {
  if (!ctx || !m || !m.invasao || !m.invasao.ativo) return;
  const inv = m.invasao, dim = _jciDim(m, ctx), tempo = Number(t) || 0;
  for (let i = 0; i < inv.segurancas.length; i++) _jciDesenharSeguranca(ctx, inv.segurancas[i], dim);
  if (inv.tipo === 'caramelo') _jciDesenharCaramelo(ctx, inv.invasor, dim, tempo);
  else _jciDesenharTorcedor(ctx, inv.invasor, dim);

  if (inv.banner) {
    const cw = dim.W * dim.sx, e = dim.esc, pulso = 1 + Math.sin(tempo * 9) * 0.025;
    const bw = Math.min(cw - 40, 390 * e) * pulso, bh = 34 * e, bx = (cw - bw) / 2, by = 14 * e;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'; ctx.strokeStyle = inv.tipo === 'caramelo' ? '#f59e0b' : '#a3e635'; ctx.lineWidth = 2.2 * e;
    _jciRetRedondo(ctx, bx, by, bw, bh, 10 * e); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef9c3'; ctx.font = `800 ${Math.round(14 * e)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(inv.banner, cw / 2, by + bh / 2 + 0.5 * e);
    ctx.restore();
  }
}

// ---------- 3) RENDER DE CORTES DE CABELO (#9) ----------

function desenharCabeloEstilo(ctx, p, rx, ry, visual, corBase) {
  if (!ctx) return;
  const estilo = String(
    typeof visual === 'string'
      ? visual
      : (visual && (visual.cabelo || visual.estilo || visual.tipo)) || (p && (p.cabelo || (p.visual && p.visual.cabelo))) || 'normal'
  ).toLowerCase();
  const cor = corBase || (visual && typeof visual === 'object' && visual.cor) || (p && p.corCabelo) || '#241a14';
  const cx = Number(rx) || 0, cy = Number(ry) || 0;
  const esc = (visual && typeof visual === 'object' && Number(visual.esc)) || (p && Number(p.esc)) || (cy < 0 ? Math.abs(cy) / 14.2 : 1);
  const r = (visual && typeof visual === 'object' && Number(visual.r)) || 5.3 * esc;

  ctx.save();
  if (estilo === 'careca') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.beginPath(); ctx.ellipse(cx - r * 0.28, cy - r * 0.44, r * 0.38, r * 0.21, -0.45, 0, Math.PI * 2); ctx.fill();
  } else if (estilo === 'moicano') {
    ctx.fillStyle = cor; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 0.9 * esc;
    ctx.beginPath(); ctx.moveTo(cx - r * 0.42, cy - r * 0.58);
    ctx.quadraticCurveTo(cx - r * 0.26, cy - r * 1.85, cx, cy - r * 1.98);
    ctx.quadraticCurveTo(cx + r * 0.26, cy - r * 1.85, cx + r * 0.42, cy - r * 0.58); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 1.32, r * 0.12, r * 0.36, 0, 0, Math.PI * 2); ctx.fill();
  } else if (estilo === 'nevou') {
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 0.95 * esc;
    ctx.beginPath(); ctx.arc(cx, cy - 1.15 * esc, r * 1.08, Math.PI * 0.88, Math.PI * 2.12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(cx - r * 0.2, cy - r * 0.64, r * 0.48, r * 0.2, -0.25, 0, Math.PI * 2); ctx.fill();
  } else if (estilo === 'cascao') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.beginPath(); ctx.ellipse(cx - r * 0.24, cy - r * 0.55, r * 0.3, r * 0.16, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14100e'; ctx.strokeStyle = '#09090b'; ctx.lineWidth = 0.7 * esc;
    ctx.beginPath(); ctx.moveTo(cx - r * 0.78, cy - r * 0.15);
    ctx.quadraticCurveTo(cx, cy - r * 0.92, cx + r * 0.78, cy - r * 0.15);
    ctx.quadraticCurveTo(cx, cy + r * 0.08, cx - r * 0.78, cy - r * 0.15); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (estilo === 'trancas') {
    ctx.fillStyle = cor;
    ctx.beginPath(); ctx.arc(cx, cy - 1.05 * esc, r * 1.04, Math.PI * 0.92, Math.PI * 2.08); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = cor; ctx.lineWidth = 2.0 * esc; ctx.lineCap = 'round';
    const offsets = [-0.95, -0.62, 0.62, 0.95];
    for (let i = 0; i < offsets.length; i++) {
      const ox = offsets[i] * r, comp = (i === 0 || i === 3 ? 1.15 : 1.38) * r, ex = cx + ox * 1.02, ey = cy + comp;
      ctx.beginPath(); ctx.moveTo(cx + ox * 0.88, cy - r * 0.3);
      ctx.quadraticCurveTo(cx + ox * 1.24, cy + comp * 0.45, ex, ey); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(ex, ey, 0.95 * esc, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = cor;
    ctx.beginPath(); ctx.arc(cx, cy - 1.0 * esc, r * 1.02, Math.PI * 0.92, Math.PI * 2.08); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

if (typeof window !== 'undefined') {
  window.JogarClimaInvasao = {
    CLIMAS_JOGO, ALTITUDES_ESTADIOS, detectarAltitudePartida, sortearClimaPartida, atualizarClimaPartida, desenharClimaCampo, desenharClimaSobre, obterBadgeClima,
    criarEstadoInvasao, atualizarInvasaoCampo, desenharInvasaoCampo, desenharCabeloEstilo
  };
}
