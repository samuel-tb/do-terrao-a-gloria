// ===== IA E ESCALONAMENTO POR OVR — MODO JOGAR =====
(() => {
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const norm = (x, y) => { const d = Math.hypot(x, y); return d > 1e-5 ? [x / d, y / d] : [1, 0]; };
  const distSeg = (px, py, ax, ay, bx, by) => {
    const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy;
    const t = l2 > 1e-5 ? clamp(((px - ax) * vx + (py - ay) * vy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
  };

  function qualidadeOvr(ovr) {
    return clamp((Number(ovr || 70) - 52) / 38, 0, 1);
  }

  function criarPerfilTime(forca, forcaRival) {
    const ovr = clamp(Number(forca || 70), 45, 99);
    const rival = clamp(Number(forcaRival || 70), 45, 99);
    const q = qualidadeOvr(ovr);
    const dom = clamp((ovr - rival) / 22, -1, 1);
    return {
      ovr, q, dom,
      velLinha: 116 + q * 54,
      velGol: 110 + q * 46,
      acel: 4.2 + q * 7.8,
      decisaoMin: 0.84 - q * 0.50,
      decisaoMax: 1.50 - q * 0.86,
      velPasseMult: 0.84 + q * 0.34,
      erroPasseRad: (1 - q) * 0.24,
      leadPasse: 0.05 + q * 0.24,
      ruidoPasse: (1 - q) * 1.35,
      alcanceChute: 215 + q * 72,
      forcaChuteBase: 445 + q * 225,
      dispChute: 118 - q * 82,
      cantoChute: 22 + q * 22,
      cdBote: 2.15 - q * 1.15,
      raioBote: 20 + q * 8,
      raioInt: 15 + q * 8,
      multPressao: 1.0 + q * 0.16 + Math.max(0, dom) * 0.06,
      chanceDesarmeIA: clamp(0.28 + q * 0.40 + dom * 0.10, 0.20, 0.78),
      empurraTatico: dom * 0.105,
      dobraPressao: q >= 0.55 || dom >= 0.25,
      oscilacao: 0.024 - q * 0.015,
      gkDistDet: 175 + q * 135,
      gkTempoMax: 0.28 + q * 0.34,
      gkErroPrev: (1 - q) * 38,
      gkVelMergulho: 100 + q * 105,
      gkCdMergulho: 1.35 - q * 0.65,
      gkAlcance: 0.78 + q * 0.38,
      gkTrackY: 0.24 + q * 0.24,
      gkAvancoX: 20 + q * 30,
      gkChanceRebote: 0.72 - q * 0.44
    };
  }

  function velBaseJogador(p, perfis, ovrEu) {
    if (p.ehEu) return 148 + (ovrEu - 60) * 1.2;
    const pf = perfis[p.time];
    const ovrEf = pf.ovr * 0.65 + (p.ovr || pf.ovr) * 0.35;
    const qEf = qualidadeOvr(ovrEf);
    return p.ehGol ? (110 + qEf * 46) : (116 + qEf * 54);
  }

  function escolherAlvoPasseIA(p, ctx, longo = false) {
    const { jogadores, dirTime, perfis } = ctx;
    const pf = perfis[p.time], dT = dirTime(p.time);
    let melhor = null, melhorNota = -Infinity;
    for (const q of jogadores) {
      if (q.time !== p.time || q.id === p.id || q.expulso || q.caido > 0) continue;
      const d = dist(p.x, p.y, q.x, q.y);
      if (d < 44 || d > (longo ? 540 : 395) || (q.ehGol && !longo && d > 250)) continue;
      const av = ((q.x - p.x) * dT) / 260;
      if (!p.ehGol && av < -0.45) continue;
      let minSeg = Infinity, minRiv = Infinity;
      for (const r of jogadores) {
        if (r.time === p.time || r.expulso || r.ehGol) continue;
        const ds = distSeg(r.x, r.y, p.x, p.y, q.x, q.y);
        if (ds < minSeg) minSeg = ds;
        const dr = dist(q.x, q.y, r.x, r.y);
        if (dr < minRiv) minRiv = dr;
      }
      const penSeg = minSeg < 22 ? (2.6 * pf.q + 0.4) : (minSeg < 42 ? (0.9 * pf.q + 0.15) : 0);
      const espaco = clamp((minRiv - 22) / 95, 0, 1.3) * (0.55 + pf.q * 1.15);
      const idealD = longo ? 290 : 175;
      const distNota = -Math.abs(d - idealD) / 310;
      const ruido = (Math.random() - 0.5) * pf.ruidoPasse;
      const nota = av * (0.9 + pf.q * 0.9) + espaco - penSeg + distNota + ruido;
      if (nota > melhorNota) { melhorNota = nota; melhor = q; }
    }
    return melhor;
  }

  function aplicarErroAngular(dx, dy, radMax) {
    if (radMax <= 1e-4) return [dx, dy];
    const ang = (Math.random() - 0.5) * 2 * radMax;
    const c = Math.cos(ang), s = Math.sin(ang);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  function alvoIA(p, dono, ctx) {
    const { bola, geom, VAGAS, dirTime, perfis, relogio } = ctx;
    const { X0, X1, Y0, Y1, FW, FH, CY, GOL_Y0, GOL_Y1 } = geom;
    const pf = perfis[p.time], d = dirTime(p.time);
    const bxN = clamp((bola.x - X0) / FW, 0, 1), byN = clamp((bola.y - Y0) / FH, 0, 1);
    if (p.ehGol) {
      const avX = d > 0 ? Math.min(pf.gkAvancoX, bxN * (pf.gkAvancoX + 18)) : Math.min(pf.gkAvancoX, (1 - bxN) * (pf.gkAvancoX + 18));
      const xA = d > 0 ? X0 + 18 + avX : X1 - 18 - avX;
      return [xA, clamp(CY + (bola.y - CY) * pf.gkTrackY, GOL_Y0 + 10, GOL_Y1 - 10), 1.02 + pf.q * 0.14];
    }
    const [, , spx, spy] = VAGAS[p.vaga];
    const atk = Boolean(dono && dono.time === p.time);
    const bAtk = d > 0 ? bxN : 1 - bxN, bY = d > 0 ? byN : 1 - byN;
    let nx, ny;
    if (atk) {
      const apoio = p.vaga >= 8 ? 0.065 : p.vaga >= 5 ? 0.035 : 0.01;
      nx = clamp(spx * 0.55 + bAtk * 0.42 + apoio + pf.empurraTatico * 0.75, 0.12, p.vaga >= 8 ? 0.91 : 0.82);
      ny = clamp(spy + (bY - spy) * (p.vaga === 8 || p.vaga === 10 ? 0.16 : 0.25), 0.07, 0.93);
    } else {
      const linhaAlta = pf.empurraTatico;
      if (p.vaga <= 4) {
        nx = clamp(Math.min(bAtk - 0.05, spx * 0.54 + bAtk * 0.42 + linhaAlta), 0.10, 0.58 + Math.max(0, linhaAlta));
        const fecha = bAtk < 0.36 ? (0.36 + pf.q * 0.16) : 0.26;
        const yBase = (p.vaga === 2 || p.vaga === 3) && bAtk < 0.36 ? spy + (0.5 - spy) * (0.16 + pf.q * 0.14) : spy;
        ny = clamp(yBase + (bY - yBase) * fecha, 0.08, 0.92);
      } else {
        nx = clamp(Math.min(bAtk + 0.04 + Math.max(0, linhaAlta), spx * 0.54 + bAtk * 0.42 + linhaAlta), 0.14, 0.78);
        ny = clamp(spy + (bY - spy) * (0.30 + pf.q * 0.08), 0.07, 0.93);
      }
    }
    nx += Math.sin(relogio * 0.9 + p.vaga) * pf.oscilacao;
    ny += Math.cos(relogio * 0.8 + p.vaga) * (pf.oscilacao * 1.15);
    return [d > 0 ? X0 + nx * FW : X1 - nx * FW, d > 0 ? Y0 + ny * FH : Y0 + (1 - ny) * FH, atk ? (0.94 + pf.q * 0.08) : (0.98 + pf.q * 0.08)];
  }

  function atualizarIA(dt, ctx) {
    const { jogadores, bola, eu, geom, dirTime, porId, perfis, velBase, lancarBola, darPosse, regras, chamarZagT, ovrEu, relogio } = ctx;
    const { X0, X1, Y0, Y1, CY, GOL_Y0, GOL_Y1 } = geom;
    const dono = porId(bola.donoId);
    const pressores = [[null, null], [null, null]];
    for (let t = 0; t < 2; t++) {
      let d1 = Infinity, d2 = Infinity;
      for (const p of jogadores) {
        if (p.time !== t || p.ehEu || p.ehGol || p.expulso || p.caido > 0) continue;
        const d = dist(p.x, p.y, bola.x, bola.y);
        if (d < d1) { d2 = d1; pressores[t][1] = pressores[t][0]; d1 = d; pressores[t][0] = p; }
        else if (d < d2) { d2 = d; pressores[t][1] = p; }
      }
    }

    for (const p of jogadores) {
      if (p.ehEu || p.expulso) continue;
      if (p.caido > 0) {
        const f = Math.exp(-8 * dt); p.vx *= f; p.vy *= f;
        p.x = clamp(p.x + p.vx * dt, X0 + 8, X1 - 8); p.y = clamp(p.y + p.vy * dt, Y0 + 8, Y1 - 8); continue;
      }
      const pf = perfis[p.time], dT = dirTime(p.time);
      if (p.ehGol && p.mergulhoT > 0) {
        const f = Math.sin((p.mergulhoT / (p.mergulhoDur || 0.48)) * Math.PI);
        p.vx = 0; p.vy = p.mergulhoDirY * (45 + pf.gkVelMergulho * f);
        p.y = clamp(p.y + p.vy * dt, GOL_Y0 - 22, GOL_Y1 + 22); continue;
      }
      if (p.ehGol && !dono && p._cdAcao <= 0) {
        const indo = bola.vx * dT < -130, distX = (bola.x - p.x) * dT;
        if (indo && distX > 6 && distX < pf.gkDistDet) {
          const tCheg = distX / Math.max(1, Math.abs(bola.vx));
          const yPrev = bola.y + bola.vy * tCheg + (Math.random() - 0.5) * pf.gkErroPrev;
          if (tCheg < pf.gkTempoMax && yPrev >= GOL_Y0 - 24 && yPrev <= GOL_Y1 + 24 && (Math.abs(yPrev - p.y) > 10 || bola.z > 16)) {
            p.mergulhoT = p.mergulhoDur = 0.46; p._cdAcao = pf.gkCdMergulho;
            p.mergulhoDirY = Math.sign(yPrev - p.y || bola.vy || 1); continue;
          }
        }
      }

      if (dono && dono.id === p.id) {
        const golX = dT > 0 ? X1 : X0, distGol = dist(p.x, p.y, golX, CY);
        let pressNivel = 0;
        for (const r of jogadores) {
          if (r.time === p.time || r.ehGol || r.expulso) continue;
          const dr = dist(p.x, p.y, r.x, r.y);
          if (dr < 78) pressNivel = Math.max(pressNivel, (78 - dr) / 78);
        }
        const ritmoDec = pressNivel > 0.2 ? (1 + pressNivel * (0.4 + pf.q * 1.1)) : 1;
        p._iaT -= dt * ritmoDec;

        if (p.time === 0 && eu.pedirT > 0 && !eu.ehGol && !eu.expulso && dist(p.x, p.y, eu.x, eu.y) < 400) {
          const d = dist(p.x, p.y, eu.x, eu.y);
          const [px, py] = aplicarErroAngular(eu.x + eu.vx * pf.leadPasse - p.x, eu.y + eu.vy * pf.leadPasse - p.y, pf.erroPasseRad * (0.4 + pressNivel * 0.6));
          lancarBola(p, px, py, clamp(d * 2.05 * pf.velPasseMult, 330, 560), d > 270 ? 110 : 12, 'passe');
          eu.pedirT = 0; p._iaT = pf.decisaoMin + 0.15; continue;
        }
        if (p._iaT <= 0) {
          p._iaT = p.ehGol ? (0.42 + (1 - pf.q) * 0.35) : (pf.decisaoMin + Math.random() * (pf.decisaoMax - pf.decisaoMin));
          const angBom = Math.abs(p.y - CY) < (145 + pf.q * 40);
          if (!p.ehGol && distGol < pf.alcanceChute && (angBom || distGol < 140)) {
            const canto = (p.y < CY ? 1 : -1) * (Math.random() < (0.45 + pf.q * 0.45) ? pf.cantoChute : -pf.cantoChute * 0.6);
            const alvoY = CY + canto + (Math.random() - 0.5) * pf.dispChute;
            const velC = pf.forcaChuteBase + Math.random() * (65 + pf.q * 45);
            lancarBola(p, golX - p.x, alvoY - p.y, velC, 42 + Math.random() * (85 - pf.q * 25), 'chute');
            continue;
          }
          const querPassar = p.ehGol || pressNivel > (0.35 - pf.q * 0.12) || Math.random() < (0.38 + pf.q * 0.28);
          if (querPassar) {
            const a = escolherAlvoPasseIA(p, ctx, p.ehGol || (pf.dom < -0.4 && Math.random() < 0.35));
            if (a) {
              const d = dist(p.x, p.y, a.x, a.y);
              const erro = pf.erroPasseRad * (1 + pressNivel * (1.25 - pf.q * 0.85));
              const [px, py] = aplicarErroAngular(a.x + a.vx * pf.leadPasse - p.x, a.y + a.vy * pf.leadPasse - p.y, erro);
              lancarBola(p, px, py, clamp(d * 2.02 * pf.velPasseMult, 320, 565), p.ehGol ? 120 : (d > 290 ? 115 : 14), 'passe');
              continue;
            }
          }
        }
        const zig = Math.sin(relogio * (1.1 + pf.q * 0.5) + p.vaga) * (65 + pf.q * 30);
        const [nx, ny] = norm(golX - p.x, CY + zig - p.y), vAlvo = velBase(p) * (0.86 + pf.q * 0.08);
        const k = Math.min(1, dt * pf.acel);
        p.vx += (nx * vAlvo - p.vx) * k; p.vy += (ny * vAlvo - p.vy) * k;
        p.dirX = nx; p.dirY = ny; p.faseCorrida += dt * (vAlvo / 16);
      } else {
        let tx, ty, mult = 1;
        const semPosse = !dono || dono.time !== p.time;
        const ehP1 = pressores[p.time][0] === p;
        const ehP2 = pf.dobraPressao && pressores[p.time][1] === p && dist(p.x, p.y, bola.x, bola.y) < 155;
        const marcaZag = chamarZagT > 0 && p.time === 0 && p.vaga <= 4 && dist(p.x, p.y, bola.x, bola.y) < 220;
        if (semPosse && !p.ehGol && (ehP1 || ehP2 || marcaZag)) {
          const avBola = dono ? (dirTime(dono.time) * (ehP2 ? 32 : 12)) : 0;
          tx = clamp(bola.x + avBola, X0 + 14, X1 - 14); ty = clamp(bola.y + (ehP2 ? (CY - bola.y) * 0.14 : 0), Y0 + 14, Y1 - 14);
          mult = pf.multPressao * (ehP2 ? 0.96 : 1);
          if (dono && dono.time !== p.time && dist(p.x, p.y, bola.x, bola.y) < pf.raioBote && p._cdBote <= 0) {
            p._cdBote = pf.cdBote;
            const ehCar = p._cdCar <= 0 && Math.random() < (0.12 - pf.q * 0.05);
            if (ehCar) { p._cdCar = 4.2; p.carrinhoT = 0.28; }
            const chance = dono.ehEu
              ? clamp(0.20 + pf.q * 0.30 + clamp((pf.ovr - ovrEu) / 45, -0.12, 0.14), 0.14, 0.58)
              : pf.chanceDesarmeIA;
            const acertou = Math.random() < chance;
            if (!regras?.avaliarFalta(p, dono, ehCar, acertou) && acertou) {
              if (ehCar) { dono.caido = 1.15; dono.caidoDir = Math.atan2(dono.y - p.y, dono.x - p.x); }
              darPosse(p, 0.24, true);
            }
          }
        } else [tx, ty, mult] = alvoIA(p, dono, ctx);
        const d = dist(p.x, p.y, tx, ty);
        const k = Math.min(1, dt * pf.acel);
        if (d > 7) {
          const [nx, ny] = norm(tx - p.x, ty - p.y), v = Math.min(velBase(p) * mult, d * (3.6 + pf.q * 2.2));
          p.vx += (nx * v - p.vx) * k; p.vy += (ny * v - p.vy) * k;
          p.dirX = nx; p.dirY = ny; p.faseCorrida += dt * (Math.hypot(p.vx, p.vy) / 17);
        } else {
          const f = Math.exp(-8 * dt); p.vx *= f; p.vy *= f;
        }
      }
      p.x = clamp(p.x + p.vx * dt, X0 + 8, X1 - 8); p.y = clamp(p.y + p.vy * dt, Y0 + 8, Y1 - 8);
    }
  }

  window.JogarIA = { qualidadeOvr, criarPerfilTime, velBaseJogador, escolherAlvoPasseIA, alvoIA, atualizarIA };
})();
