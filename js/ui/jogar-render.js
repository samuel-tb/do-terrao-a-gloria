// ===== MODO JOGAR: RENDERIZADOR 2D (BONEQUINHOS) E CONTROLES (PC + MULTI-TOUCH) =====
// Desenha o campo 1050x680 com bonequinhos animados e gerencia teclado + joystick/botões touch.
(function () {
  'use strict';

  const LARG_PADRAO = 1050, ALT_PADRAO = 680;

  function tr(chave, fallback) {
    if (typeof t === 'function') { const v = t(chave); if (v && v !== chave) return v; }
    return fallback;
  }
  function corContraste(hex) {
    if (typeof contraste === 'function' && /^#?[0-9a-f]{6}$/i.test(hex || '')) return contraste(hex);
    const s = String(hex || '#111111').replace('#', '');
    if (s.length !== 6) return '#ffffff';
    const r = parseInt(s.slice(0, 2), 16), g = parseInt(s.slice(2, 4), 16), b = parseInt(s.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 155 ? '#12151a' : '#ffffff';
  }
  function retRedondo(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function calcularDimensoes(canvas, st) {
    const W = canvas.width || LARG_PADRAO, H = canvas.height || ALT_PADRAO, c = st && st.campo;
    const MX = c && Number.isFinite(c.mx) ? c.mx : Math.round(W * 0.045), MY = c && Number.isFinite(c.my) ? c.my : Math.round(H * 0.05);
    return { W, H, MX, MY, CW: c && Number.isFinite(c.cw) ? c.cw : W - MX * 2, CH: c && Number.isFinite(c.ch) ? c.ch : H - MY * 2 };
  }

  function detectarNormalizado(st, jogadores) {
    if (!st) return false;
    if (typeof st.normalizado === 'boolean') return st.normalizado;
    let maxX = st.bola ? Math.abs(st.bola.x || 0) : 0;
    for (let i = 0; i < jogadores.length; i++) maxX = Math.max(maxX, Math.abs(jogadores[i].x || 0));
    return maxX > 0 && maxX <= 1.5;
  }

  function desenharGramado(ctx, dim, st, tempo) {
    const { W, H, MX, MY, CW, CH } = dim, fw = W / 12;
    for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#258442' : '#1f773a'; ctx.fillRect(i * fw, 0, fw + 1, H); }
    if (st && st.ambiente && window.EstadioAmbiente?.desenharEntorno) window.EstadioAmbiente.desenharEntorno(ctx, st.ambiente, dim);
    else { ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, 0, W, MY); ctx.fillRect(0, H - MY, W, MY); ctx.fillRect(0, MY, MX, CH); ctx.fillRect(W - MX, MY, MX, CH); }
    ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(MX, MY, CW, CH);
    const cx = MX + CW / 2, cy = MY + CH / 2;
    ctx.beginPath(); ctx.moveTo(cx, MY); ctx.lineTo(cx, MY + CH); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, CH * 0.135, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
    for (const [x0, y0, a0, a1] of [[MX, MY, 0, Math.PI / 2], [MX + CW, MY, Math.PI / 2, Math.PI], [MX + CW, MY + CH, Math.PI, Math.PI * 1.5], [MX, MY + CH, Math.PI * 1.5, Math.PI * 2]]) {
      ctx.beginPath(); ctx.arc(x0, y0, 11, a0, a1); ctx.stroke();
    }

    const golY = MY + CH * 0.39, golH = CH * 0.22, profGol = Math.max(22, MX * 0.66);
    const bolaXNorm = st && st.bola ? (st.bola.x <= 1.5 ? st.bola.x : (st.bola.x - MX) / CW) : 0.5;
    const faseGol = st && st.fase === 'gol';

    for (const s of [0, 1]) {
      const gx = (off, larg) => (s ? MX + CW - off - larg : MX + off), penX = s ? MX + CW - CW * 0.105 : MX + CW * 0.105;
      ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 2.5;
      ctx.strokeRect(gx(0, CW * 0.157), MY + CH * 0.204, CW * 0.157, CH * 0.592);
      ctx.strokeRect(gx(0, CW * 0.052), MY + CH * 0.365, CW * 0.052, CH * 0.27);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(penX, cy, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(penX, cy, CH * 0.135, s ? Math.PI - 0.65 : -0.65, s ? Math.PI + 0.65 : 0.65); ctx.stroke();

      // Gol com traves e rede (balança brevemente quando fase === 'gol')
      const balanca = faseGol && ((s === 0 && bolaXNorm < 0.5) || (s === 1 && bolaXNorm >= 0.5));
      const amp = balanca ? Math.sin(tempo * 34) * 5.5 : 0, linhaGolX = s ? MX + CW : MX, fundoX = s ? MX + CW + profGol : MX - profGol, dirF = s ? 1 : -1;
      ctx.save();
      ctx.fillStyle = 'rgba(10, 24, 18, 0.30)';
      ctx.beginPath(); ctx.moveTo(linhaGolX, golY); ctx.lineTo(fundoX, golY);
      ctx.quadraticCurveTo(fundoX + dirF * amp, cy, fundoX, golY + golH); ctx.lineTo(linhaGolX, golY + golH); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.34)'; ctx.lineWidth = 1;
      for (let k = 1; k < 5; k++) { const f = k / 5, xl = linhaGolX + dirF * profGol * f; ctx.beginPath(); ctx.moveTo(xl, golY); ctx.quadraticCurveTo(xl + dirF * amp * f, cy, xl, golY + golH); ctx.stroke(); }
      for (let k = 1; k < 10; k++) { const yl = golY + (golH * k) / 10; ctx.beginPath(); ctx.moveTo(linhaGolX, yl); ctx.lineTo(fundoX + dirF * amp * Math.sin((k / 10) * Math.PI), yl); ctx.stroke(); }
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(linhaGolX, golY); ctx.lineTo(fundoX, golY); ctx.lineTo(fundoX, golY + golH); ctx.lineTo(linhaGolX, golY + golH); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.4;
      for (const pyP of [golY, golY + golH]) { ctx.beginPath(); ctx.arc(linhaGolX, pyP, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
  }

  function desenharBoneco(ctx, p, x, y, esc, st, cfg, tempo, simInput) {
    const ehEu = !!(p.ehEu || (st && st.eu === p));
    const ehGol = !!(p.ehGol || p.goleiro || p.k === 0);
    const corCamisa = p.corCamisa || (p.time === 1 || p.lado === 1 ? (cfg.corFora || '#d93829') : (cfg.corCasa || '#1b66c9'));
    const corCalcao = p.corCalcao || '#1c2433', corPele = p.corPele || '#eab996', corCabelo = p.corCabelo || '#241a14';
    const corTxt = corContraste(corCamisa);
    const num = p.numero != null ? p.numero : (p.num != null ? p.num : '');

    let dx = p.dirX != null ? p.dirX : (p.ang != null ? Math.cos(p.ang) : 1);
    let dy = p.dirY != null ? p.dirY : (p.ang != null ? Math.sin(p.ang) : 0);
    if (ehEu && simInput && Math.hypot(simInput.mx || 0, simInput.my || 0) > 0.12) { dx = simInput.mx; dy = simInput.my; }
    const norm = Math.hypot(dx, dy) || 1;
    dx /= norm; dy /= norm;
    const esq = dx < -0.15;

    const vel = Math.hypot(p.vx || 0, p.vy || 0);
    const passo = Math.sin(p.faseCorrida || 0) * (vel > 0.01 ? 1 : 0);
    const caido = Math.max(0, p.caido || 0), levC = caido > 0 && caido < 0.25 ? (0.25 - caido) / 0.25 : 0, deit = caido > 0 ? 1 - levC : 0;
    const angC = p.caidoDir != null ? p.caidoDir : (p.dir != null ? p.dir : Math.atan2(dy, dx)), ladoC = Math.cos(angC) < 0 ? -1 : 1;
    const mergulho = !caido && (p.mergulhoT || 0) > 0, carrinho = !caido && (p.carrinhoT || 0) > 0, chute = !caido && (p.chuteT || 0) > 0;
    const progM = mergulho ? Math.max(0, Math.min(1, 1 - (p.mergulhoT || 0) / (p.mergulhoDur || 0.52))) : 0, arcoM = mergulho ? Math.sin(progM * Math.PI) : 0;
    const lm = (st && st.ladoMeu === -1) ? -1 : 1, dirM = p.mergulhoDirY != null ? Math.sign(p.mergulhoDirY || 1) : (dy >= 0 ? 1 : -1), frenteM = p.frenteM || ((p.time === 1 || p.lado === 1) ? -lm : lm);
    const com = st && st.fase === 'comemoracao' ? st.comemoracao : null, ehAutorCom = !!(com && (p.id === com.autorId || ehEu));
    const gestoCom = (ehAutorCom && com && com.gestoT > 0) ? com.gesto : null, saltandoCom = !caido && (gestoCom === 'pulo' || (!gestoCom && p.comemorando));
    const poseSiu = (!caido && gestoCom === 'siuuu' && window.JogarComemoracao?.calcularPoseSiuuu) ? window.JogarComemoracao.calcularPoseSiuuu(com, esc) : null;
    const saltoY = caido ? 0 : (poseSiu ? poseSiu.saltoY : (mergulho ? -arcoM * 17 * esc : (gestoCom === 'pulo' ? -Math.abs(Math.sin(tempo * 11)) * 16 * esc : (saltandoCom ? -Math.abs(Math.sin(tempo * 8 + (p.id || 0))) * 7 * esc : 0))));

    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${(poseSiu ? 0.32 * poseSiu.sombra : (mergulho ? 0.30 - arcoM * 0.12 : 0.32)).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(x + (mergulho ? frenteM * 3 * esc : ladoC * 2 * esc * deit), y + 12 * esc, (poseSiu ? 11 * poseSiu.sombra : (mergulho ? 17 - arcoM * 3 : carrinho ? 16 : 11 + 5 * deit)) * esc, (poseSiu ? 5 * poseSiu.sombra : (mergulho ? 6.2 - arcoM * 1.6 : 5 + 0.8 * deit)) * esc, 0, 0, Math.PI * 2); ctx.fill();
    if (mergulho) {
      if (progM < 0.78) {
        ctx.strokeStyle = `rgba(255,255,255,${(0.45 * (1 - progM)).toFixed(2)})`; ctx.lineWidth = 2 * esc; ctx.lineCap = 'round';
        for (const ox of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(x + ox * esc, y + saltoY - dirM * 8 * esc); ctx.lineTo(x + ox * esc, y + saltoY - dirM * (20 + arcoM * 10) * esc); ctx.stroke(); }
      }
      if (progM > 0.68) {
        const pM = Math.min(1, (progM - 0.68) / 0.32), espM = pM * 9 * esc;
        ctx.fillStyle = `rgba(215, 236, 196, ${(0.5 * (1 - pM * 0.7)).toFixed(2)})`;
        for (const [ox, oy, r] of [[-6 - espM, 8, 4], [6 + espM, 10, 3.4], [0, 12 + espM * 0.4, 3]]) { ctx.beginPath(); ctx.arc(x + ox * esc, y + oy * esc, r * esc, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    if (caido > 0.78) {
      const pT = Math.min(1, (caido - 0.78) / 0.37), esp = (1 - pT) * 9 * esc;
      ctx.fillStyle = `rgba(215, 236, 196, ${(0.52 * pT).toFixed(2)})`;
      for (const [ox, oy, r] of [[-7 - esp, 8, 4.2], [7 + esp, 10, 3.6], [ladoC * (4 + esp * 0.6), 13, 3]]) {
        ctx.beginPath(); ctx.arc(x + ox * esc, y + oy * esc, r * esc * pT, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Anel pulsante + seta de mira sob os pés do jogador controlado
    if (ehEu) {
      const pulso = 1 + Math.sin(tempo * 7) * 0.08, ang = Math.atan2(dy, dx);
      ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 2.8 * esc;
      ctx.beginPath(); ctx.ellipse(x, y + 10 * esc, 17 * esc * pulso, 8.5 * esc * pulso, 0, 0, Math.PI * 2); ctx.stroke();
      if (!cfg?.semSeta) {
        ctx.save(); ctx.translate(x + Math.cos(ang) * 23 * esc, y + 9 * esc + Math.sin(ang) * 12 * esc); ctx.rotate(ang);
        ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#14171a'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(6.5 * esc, 0); ctx.lineTo(-3.5 * esc, -4.2 * esc); ctx.lineTo(-1.5 * esc, 0); ctx.lineTo(-3.5 * esc, 4.2 * esc); ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }

    // Corpo do bonequinho com pose (caído / corrida / chute / carrinho / mergulho / comemoração)
    ctx.save();
    ctx.translate(x, y + saltoY);
    if (caido > 0) {
      ctx.translate(0, 7.5 * esc * deit);
      ctx.rotate((ladoC * 1.42 + Math.sin(angC) * 0.18) * deit);
    } else if (poseSiu) { ctx.rotate(poseSiu.rot); ctx.scale(poseSiu.sx, poseSiu.sy); } else if (mergulho) { ctx.rotate(dirM < 0 ? frenteM * (0.42 + arcoM * 0.25) : frenteM * (2.52 - arcoM * 0.22)); ctx.scale(1, 1 + arcoM * 0.14); } else if (carrinho || gestoCom === 'deslize') {
      ctx.fillStyle = 'rgba(210, 235, 195, 0.45)';
      ctx.beginPath(); ctx.arc(-dx * 12 * esc, 10 * esc - dy * 4 * esc, 5 * esc, 0, Math.PI * 2); ctx.fill();
      ctx.translate(0, 4 * esc); ctx.rotate((esq ? 1 : -1) * (carrinho ? 0.78 : 0.45));
    }

    const perna = (ox, oy, angP, comp) => {
      ctx.save(); ctx.translate(ox * esc, oy * esc); ctx.rotate(angP); ctx.lineCap = 'round';
      ctx.strokeStyle = corPele; ctx.lineWidth = 3.6 * esc;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, comp * esc); ctx.stroke();
      ctx.strokeStyle = corCamisa;
      ctx.beginPath(); ctx.moveTo(0, comp * 0.45 * esc); ctx.lineTo(0, comp * 0.85 * esc); ctx.stroke();
      ctx.fillStyle = '#151922';
      ctx.beginPath(); ctx.ellipse((esq ? -1.4 : 1.4) * esc, comp * esc, 3.2 * esc, 1.9 * esc, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };
    if (caido > 0) { perna(-3, 4.5, -0.32 * deit, 9.5); perna(3, 4.5, 0.48 * deit, 9.8); }
    else if (poseSiu) { perna(-3.6, 4.5, poseSiu.pernaE, poseSiu.compP); perna(3.6, 4.5, poseSiu.pernaD, poseSiu.compP); }
    else if (carrinho) { perna(2, 4, esq ? 0.95 : -0.95, 11); perna(-3, 5, esq ? -0.35 : 0.35, 7); }
    else if (chute) { perna(-3, 4, 0.12, 8.5); perna(3, 4, esq ? 0.95 : -0.95, 10); }
    else if (mergulho) { perna(-2.6, 5, 0.08 + arcoM * 0.14, 10.5); perna(2.6, 5, -0.08 - arcoM * 0.14, 10.5); }
    else { perna(-3.2, 4.5, passo * 0.52, 8.5); perna(3.2, 4.5, -passo * 0.52, 8.5); }

    // Shorts
    ctx.fillStyle = corCalcao; ctx.strokeStyle = '#11161f'; ctx.lineWidth = 1.2 * esc;
    retRedondo(ctx, -6.5 * esc, 1.5 * esc, 13 * esc, 5.2 * esc, 2 * esc); ctx.fill(); ctx.stroke();

    // Braços (e luvas no goleiro)
    const braco = (lado, angB) => {
      ctx.save(); ctx.translate(lado * 7.2 * esc, -6.5 * esc); ctx.rotate(angB); ctx.lineCap = 'round';
      ctx.strokeStyle = corCamisa; ctx.lineWidth = 3.4 * esc;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 4.2 * esc); ctx.stroke();
      ctx.strokeStyle = corPele; ctx.lineWidth = 2.8 * esc;
      ctx.beginPath(); ctx.moveTo(0, 4.2 * esc); ctx.lineTo(0, (mergulho ? 12.2 : 7.8) * esc); ctx.stroke();
      if (ehGol) {
        ctx.fillStyle = '#fff59d'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1 * esc;
        ctx.beginPath(); ctx.arc(0, (mergulho ? 12.8 : 8.4) * esc, (mergulho ? 3.5 : 2.9) * esc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    };
    if (caido > 0) { braco(-1, 1.95 * deit); braco(1, -1.65 * deit); }
    else if (poseSiu) { braco(-1, poseSiu.bracoE); braco(1, poseSiu.bracoD); }
    else if (mergulho || (st?.fase === 'lateral' && st.bolaParada?.cobId === p.id)) { braco(-1, 2.98); braco(1, -2.98); }
    else if (gestoCom === 'pulo' || (!gestoCom && p.comemorando)) { braco(-1, 2.85); braco(1, -2.85); }
    else if (gestoCom === 'abraco') { braco(-1, 1.55); braco(1, -1.55); }
    else if (gestoCom === 'coracao' || gestoCom === 'silencio') { braco(-1, -0.75); braco(1, 0.75); }
    else if (chute) { braco(-1, 0.65); braco(1, -0.65); }
    else { braco(-1, -passo * 0.45 + 0.15); braco(1, passo * 0.45 - 0.15); }

    // Camisa + número
    ctx.fillStyle = corCamisa; ctx.strokeStyle = '#11161f'; ctx.lineWidth = 1.3 * esc;
    retRedondo(ctx, -7.4 * esc, -9.2 * esc, 14.8 * esc, 11.4 * esc, 3.2 * esc); ctx.fill(); ctx.stroke();
    if (num !== '') {
      ctx.fillStyle = corTxt; ctx.font = `800 ${Math.round((ehEu ? 8.6 : 7.6) * esc)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(num), 0, -3.2 * esc);
    }

    ctx.fillStyle = corPele; ctx.strokeStyle = '#1b1714'; ctx.lineWidth = 1.2 * esc;
    ctx.beginPath(); ctx.arc(0, -14.2 * esc, 5.4 * esc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (typeof desenharCabeloEstilo === 'function') desenharCabeloEstilo(ctx, p, 0, -14.2 * esc, p.visual, corCabelo);
    else if (p.visual !== 'careca') { ctx.fillStyle = corCabelo; ctx.beginPath(); ctx.arc(0, -15.2 * esc, 5.3 * esc, Math.PI * 0.92, Math.PI * 2.08); ctx.closePath(); ctx.fill(); }
    ctx.restore();

    if ((p.amarelos || 0) > 0 && !p.expulso) {
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#14171a'; ctx.lineWidth = 1.1 * esc;
      retRedondo(ctx, x + 8.5 * esc, y + saltoY - 22 * esc, 6.2 * esc, 8.8 * esc, 1.4 * esc); ctx.fill(); ctx.stroke();
    }

    // HUD discreta do jogador controlado (stamina, carga de chute, balão PASSA!)
    if (ehEu) {
      const stamRaw = p.stamina != null ? p.stamina : p.energia;
      if (stamRaw != null) {
        const stam = Math.max(0, Math.min(1, stamRaw > 1 ? stamRaw / 100 : stamRaw));
        const bw = 26 * esc, bh = 3.8 * esc, bx = x - bw / 2, by = y + 19 * esc;
        ctx.fillStyle = 'rgba(0,0,0,0.58)'; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        ctx.fillStyle = stam > 0.45 ? '#3dd685' : stam > 0.22 ? '#facc15' : '#ef4444';
        ctx.fillRect(bx, by, bw * stam, bh);
      }
      if (st && st.carga && st.carga.ativa) {
        const pct = Math.max(0, Math.min(1, st.carga.valor ?? st.carga.forca ?? st.carga.pct ?? 0));
        const cw = 34 * esc, ch = 5.5 * esc, cxB = x - cw / 2, cyB = y - 28 * esc;
        ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(cxB - 1.5, cyB - 1.5, cw + 3, ch + 3);
        ctx.fillStyle = pct < 0.55 ? '#22c55e' : pct < 0.82 ? '#facc15' : '#ef4444';
        ctx.fillRect(cxB, cyB, cw * pct, ch);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.strokeRect(cxB - 1, cyB - 1, cw + 2, ch + 2);
      }
      if ((p.pedirT || 0) > 0) {
        const txt = tr('jogar.passaGrito', 'Toca!');
        ctx.font = `800 ${Math.round(9.5 * esc)}px sans-serif`;
        const tw = ctx.measureText(txt).width + 12 * esc, th = 16 * esc, bx = x - tw / 2, by = y - 42 * esc;
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#14171a'; ctx.lineWidth = 1.5;
        retRedondo(ctx, bx, by, tw, th, 5 * esc); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 4 * esc, by + th); ctx.lineTo(x, by + th + 5 * esc); ctx.lineTo(x + 4 * esc, by + th); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#14171a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, x, by + th / 2 + 0.5);
      }
    }
    ctx.restore();
  }

  function desenharBola(ctx, bx, by, zPx, ang, esc) {
    const rb = 6.2 * esc, alt = Math.max(0, zPx), rVis = rb * (1 + Math.min(0.62, alt / 46));
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${Math.max(0.14, 0.38 - alt * 0.005).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(bx + 2 + alt * 0.42, by + 4 + alt * 0.24, rb * (1 + alt * 0.012), rb * 0.65, 0, 0, Math.PI * 2); ctx.fill();

    ctx.translate(bx, by - alt);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#14171a'; ctx.lineWidth = 1.5 * esc;
    ctx.beginPath(); ctx.arc(0, 0, rVis, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, rVis - 0.6, 0, Math.PI * 2); ctx.clip();
    ctx.rotate(ang);
    ctx.fillStyle = '#1d2430'; ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5, px = Math.cos(a) * rVis * 0.42, py = Math.sin(a) * rVis * 0.42;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(29,36,48,0.65)'; ctx.lineWidth = 1 * esc;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * rVis * 0.4, Math.sin(a) * rVis * 0.4); ctx.lineTo(Math.cos(a) * rVis, Math.sin(a) * rVis); ctx.stroke();
    }
    ctx.restore(); ctx.restore();
  }

  function montar(elControles, canvas, sim, cfg) {
    const ctx = canvas.getContext('2d'), config = cfg || {}, limpezas = [], teclas = new Set(), pcChips = {};
    const ouvir = (alvo, ev, fn, opts) => { alvo.addEventListener(ev, fn, opts); limpezas.push(() => alvo.removeEventListener(ev, fn, opts)); };
    let chuteTecla = false, pedirNoPasse = false, joyPtr = null, joyX = 0, joyY = 0, joySprint = false, sprintBtnPtr = null, chuteBtnPtr = null;
    const emComemoracao = () => !!(sim && sim.estado && sim.estado.fase === 'comemoracao' && !sim.estado.euExpulso);
    const dispararGesto = g => { if (!sim || !g) return; if (sim.input) sim.input.gesto = g; if (typeof sim.acao === 'function') sim.acao(g, 'tap'); };
    const destacarChip = (nome, ativo) => { if (pcChips[nome]) pcChips[nome].classList.toggle('ativo', !!ativo); };

    function sincronizarInput() {
      if (!sim || !sim.input) return;
      const kx = (teclas.has('KeyD') || teclas.has('ArrowRight') ? 1 : 0) - (teclas.has('KeyA') || teclas.has('ArrowLeft') ? 1 : 0);
      const ky = (teclas.has('KeyS') || teclas.has('ArrowDown') ? 1 : 0) - (teclas.has('KeyW') || teclas.has('ArrowUp') ? 1 : 0);
      if (kx || ky) { const len = Math.hypot(kx, ky); sim.input.mx = kx / len; sim.input.my = ky / len; }
      else { sim.input.mx = joyX; sim.input.my = joyY; }
      sim.input.sprint = !!(teclas.has('ShiftLeft') || teclas.has('ShiftRight') || joySprint || sprintBtnPtr !== null);
      destacarChip('mover', !!(kx || ky));
      destacarChip('sprint', teclas.has('ShiftLeft') || teclas.has('ShiftRight'));
    }

    const TECLAS_BLOQ = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);
    const MAPA_GESTO = {
      Digit1: ['deslize', 'chute'], Numpad1: ['deslize', 'chute'], KeyJ: ['deslize', 'chute'],
      Digit2: ['pulo', 'passe'], Numpad2: ['pulo', 'passe'], KeyK: ['pulo', 'passe'],
      Digit3: ['coracao', 'especial'], Numpad3: ['coracao', 'especial'], KeyL: ['coracao', 'especial'],
      Digit4: ['abraco', 'pedir'], Numpad4: ['abraco', 'pedir'], KeyE: ['abraco', 'pedir']
    };
    const MAPA_ACAO = { Space: 'chute', KeyJ: 'chute', KeyZ: 'chute', KeyK: 'passe', KeyX: 'passe', KeyL: 'especial', KeyC: 'especial', KeyE: 'pedir' };

    const barraComAtivaFn = () => { const s = sim?.estado; return Boolean(s && s.fase === 'comemoracao' && !s.euExpulso && (window.JogarComemoracao?.estaAtivo?.() || (s.comemoracao && !s.comemoracao._escolhaFeita && s.comemoracao.t > 0 && s.eu && s.comemoracao.autorId === s.eu.id))); };
    ouvir(window, 'keydown', e => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || sim?.estado?.fase === 'sorteio') return;
      if (TECLAS_BLOQ.has(e.code)) e.preventDefault();
      teclas.add(e.code); sincronizarInput();
      if (emComemoracao() && MAPA_GESTO[e.code]) {
        if (barraComAtivaFn()) return;
        const [gesto, chip] = MAPA_GESTO[e.code]; destacarChip(chip, true); if (!e.repeat) dispararGesto(gesto); return;
      }
      const acao = MAPA_ACAO[e.code];
      if (!acao) return;
      destacarChip(acao === 'pedir' && pedirNoPasse ? 'passe' : acao, true);
      if (e.repeat || !sim || typeof sim.acao !== 'function') return;
      if (acao === 'chute') { chuteTecla = true; sim.acao('chute', 'down'); }
      else sim.acao(acao, 'tap');
    }, { passive: false });

    ouvir(window, 'keyup', e => {
      teclas.delete(e.code); sincronizarInput();
      if (MAPA_GESTO[e.code] && !MAPA_ACAO[e.code]) destacarChip(MAPA_GESTO[e.code][1], false);
      const acao = MAPA_ACAO[e.code];
      if (!acao) return;
      if (acao === 'chute') {
        destacarChip('chute', teclas.has('Space') || teclas.has('KeyJ') || teclas.has('KeyZ'));
        if (chuteTecla) { chuteTecla = false; if (sim && typeof sim.acao === 'function') sim.acao('chute', 'up'); }
      } else if (acao === 'passe' || (acao === 'pedir' && pedirNoPasse)) {
        destacarChip('passe', teclas.has('KeyK') || teclas.has('KeyX') || (pedirNoPasse && teclas.has('KeyE')));
      } else if (acao === 'especial') destacarChip('especial', teclas.has('KeyL') || teclas.has('KeyC'));
      else destacarChip('pedir', false);
    });

    ouvir(window, 'blur', () => {
      teclas.clear();
      if (chuteTecla && sim && typeof sim.acao === 'function') sim.acao('chute', 'up');
      chuteTecla = false; joyPtr = null; joyX = 0; joyY = 0; joySprint = false; sprintBtnPtr = null; chuteBtnPtr = null;
      for (const k in pcChips) destacarChip(k, false);
      sincronizarInput();
    });

    let btnChute = null, btnPasse = null, btnEsp = null, btnSprint = null, joyBase = null, joyKnob = null;
    let wrapControles = null, elDicasPc = null, elExpulsoAviso = null, elAcoesTouch = null, elJoyZona = null;
    if (elControles) {
      const ehGolInit = !!config.ehGol;
      elControles.innerHTML =
        `<div class="jg-controles"><div class="jg-joy-zona"><div class="jg-joy-base"><div class="jg-joy-knob"></div></div></div>` +
        `<div class="jg-dicas-pc" aria-label="${tr('jogar.atalhosAria', 'Atalhos do teclado')}">` +
          `<div class="jg-atalho" data-atalho="mover"><span class="jg-teclas"><kbd>WASD</kbd><kbd>↑↓←→</kbd></span><span class="jg-acao-lbl">${ehGolInit ? tr('jogar.posicionar', 'Posicionar') : tr('jogar.dicaMover', 'Mover')}</span></div>` +
          `<div class="jg-atalho" data-atalho="sprint"><span class="jg-teclas"><kbd>Shift</kbd></span><span class="jg-acao-lbl">${tr('jogar.correr', 'Correr')}</span></div>` +
          `<div class="jg-atalho jg-atalho-prim" data-atalho="chute"><span class="jg-teclas"><kbd>${tr('jogar.teclaEspaco', 'Espaço')}</kbd><kbd>J</kbd><kbd>Z</kbd></span><span class="jg-acao-lbl">${tr('jogar.chutar', 'Chutar')}</span></div>` +
          `<div class="jg-atalho jg-atalho-sec" data-atalho="passe"><span class="jg-teclas"><kbd>K</kbd><kbd>X</kbd></span><span class="jg-acao-lbl">${tr('jogar.passar', 'Passe')}</span></div>` +
          `<div class="jg-atalho jg-atalho-esp" data-atalho="especial"><span class="jg-teclas"><kbd>L</kbd><kbd>C</kbd></span><span class="jg-acao-lbl">${tr('jogar.lancar', 'Lançar')}</span></div>` +
          `<div class="jg-atalho" data-atalho="pedir" hidden><span class="jg-teclas"><kbd>E</kbd></span><span class="jg-acao-lbl">${tr('jogar.pedirBola', 'Pedir bola')}</span></div>` +
        `</div>` +
        `<div class="jg-expulso-aviso" hidden><span class="jg-expulso-badge">${tr('jogar.cartaoVermelho', 'CARTÃO VERMELHO')}</span><span class="jg-acao-lbl">${tr('jogar.expulsoAviso', 'Você foi expulso — simulando o resto do jogo.')}</span></div>` +
        `<div class="jg-acoes">` +
          `<button type="button" class="jg-btn secundario" data-acao="passe"><span>${tr('jogar.passar', 'Passe')}</span></button>` +
          `<button type="button" class="jg-btn especial" data-acao="especial"><span>${tr('jogar.lancar', 'Lançar')}</span></button>` +
          `<button type="button" class="jg-btn sprint" data-acao="sprint"><span>${tr('jogar.correr', 'Correr')}</span></button>` +
          `<button type="button" class="jg-btn primario" data-acao="chute"><span>${tr('jogar.chutar', 'Chutar')}</span></button>` +
        `</div></div>`;

      const qs = s => elControles.querySelector(s);
      wrapControles = qs('.jg-controles'); elDicasPc = qs('.jg-dicas-pc'); elExpulsoAviso = qs('.jg-expulso-aviso');
      elAcoesTouch = qs('.jg-acoes'); elJoyZona = qs('.jg-joy-zona'); joyBase = qs('.jg-joy-base'); joyKnob = qs('.jg-joy-knob');
      btnChute = qs('[data-acao="chute"]'); btnPasse = qs('[data-acao="passe"]'); btnEsp = qs('[data-acao="especial"]'); btnSprint = qs('[data-acao="sprint"]');
      for (const elChip of elControles.querySelectorAll('[data-atalho]')) pcChips[elChip.dataset.atalho] = elChip;

      const atualizarJoy = e => {
        const r = joyBase.getBoundingClientRect(), raio = r.width * 0.42 || 44;
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const mag = Math.min(1, Math.hypot(dx, dy) / raio), ang = Math.atan2(dy, dx);
        joyKnob.style.transform = `translate(${(Math.cos(ang) * mag * raio).toFixed(1)}px,${(Math.sin(ang) * mag * raio).toFixed(1)}px)`;
        if (mag < 0.08) { joyX = 0; joyY = 0; joySprint = false; } else { joyX = Math.cos(ang) * mag; joyY = Math.sin(ang) * mag; joySprint = mag > 0.85; }
        joyBase.classList.toggle('sprint', joySprint); sincronizarInput();
      };
      const soltarJoy = e => {
        if (joyPtr === null || e.pointerId !== joyPtr) return;
        joyPtr = null; joyX = 0; joyY = 0; joySprint = false;
        joyKnob.classList.remove('ativo'); joyKnob.style.transform = 'translate(0px,0px)'; joyBase.classList.remove('sprint'); sincronizarInput();
      };
      ouvir(joyBase, 'pointerdown', e => { if (joyPtr !== null) return; e.preventDefault(); joyPtr = e.pointerId; joyKnob.classList.add('ativo'); try { joyBase.setPointerCapture(e.pointerId); } catch (_) {} atualizarJoy(e); });
      ouvir(joyBase, 'pointermove', e => { if (e.pointerId === joyPtr) { e.preventDefault(); atualizarJoy(e); } });
      ouvir(joyBase, 'pointerup', soltarJoy); ouvir(joyBase, 'pointercancel', soltarJoy);

      const ligarSegurar = (btn, getPtr, setPtr, onDown, onUp, gestoCom) => {
        ouvir(btn, 'pointerdown', e => {
          if (getPtr() !== null) return;
          e.preventDefault(); setPtr(e.pointerId); btn.classList.add('ativo');
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}
          if (emComemoracao()) dispararGesto(gestoCom); else onDown();
        });
        const soltar = e => { if (getPtr() === null || e.pointerId !== getPtr()) return; setPtr(null); btn.classList.remove('ativo'); if (!emComemoracao()) onUp(); };
        ouvir(btn, 'pointerup', soltar); ouvir(btn, 'pointercancel', soltar);
      };
      ligarSegurar(btnChute, () => chuteBtnPtr, v => { chuteBtnPtr = v; }, () => sim?.acao?.('chute', 'down'), () => sim?.acao?.('chute', 'up'), 'deslize');
      ligarSegurar(btnSprint, () => sprintBtnPtr, v => { sprintBtnPtr = v; }, sincronizarInput, sincronizarInput, 'abraco');
      for (const [btn, acao, gestoCom] of [[btnPasse, 'passe', 'pulo'], [btnEsp, 'especial', 'coracao']]) {
        ouvir(btn, 'pointerdown', e => { e.preventDefault(); btn.classList.add('ativo'); if (emComemoracao()) dispararGesto(gestoCom); else sim?.acao?.(acao, 'tap'); });
        const off = () => btn.classList.remove('ativo');
        ouvir(btn, 'pointerup', off); ouvir(btn, 'pointercancel', off); ouvir(btn, 'pointerleave', off);
      }
    }

    let modoRotulos = -1;
    const setChip = (nome, teclasHtml, label, visivel) => {
      const chip = pcChips[nome]; if (!chip) return;
      chip.hidden = !visivel;
      if (teclasHtml != null) chip.querySelector('.jg-teclas').innerHTML = teclasHtml;
      if (label != null) chip.querySelector('.jg-acao-lbl').textContent = label;
    };

    function atualizarRotulos(st) {
      if (!btnChute || !btnPasse || !btnEsp || !btnSprint) return;
      const ehGol = !!(st && st.eu ? st.eu.ehGol : config.ehGol), temBola = !!(st && st.temBola);
      const euExpulso = !!(st && st.euExpulso), emCom = !!(st && st.fase === 'comemoracao' && !euExpulso);
      const barraCom = emCom && barraComAtivaFn();
      const modo = euExpulso ? 99 : (barraCom ? 51 : (emCom ? 50 : ((ehGol ? 2 : 0) + (temBola ? 1 : 0))));
      if (modo === modoRotulos) return;
      modoRotulos = modo;

      if (elControles) elControles.classList.toggle('jg-comemorando', emCom);
      if (elExpulsoAviso) elExpulsoAviso.hidden = !euExpulso;
      if (elDicasPc) elDicasPc.style.display = euExpulso ? 'none' : '';
      if (elAcoesTouch) elAcoesTouch.style.display = (euExpulso || barraCom) ? 'none' : '';
      if (elJoyZona) elJoyZona.style.display = euExpulso ? 'none' : '';
      if (euExpulso) { pedirNoPasse = false; return; }

      if (barraCom) { pedirNoPasse = false; for (const k of ['chute', 'passe', 'especial', 'pedir']) setChip(k, null, null, false); return; }
      if (emCom) {
        pedirNoPasse = false;
        const [g1, g2, g3, g4] = [tr('jogar.comDeslize', 'Joelhada'), tr('jogar.comPulo', 'Pulo'), tr('jogar.comCoracao', 'Coração'), tr('jogar.comAbraco', 'Abraço')];
        btnChute.firstElementChild.textContent = g1; btnPasse.firstElementChild.textContent = g2; btnEsp.firstElementChild.textContent = g3; btnSprint.firstElementChild.textContent = g4;
        setChip('chute', '<kbd>1</kbd><kbd>J</kbd>', g1, true); setChip('passe', '<kbd>2</kbd><kbd>K</kbd>', g2, true); setChip('especial', '<kbd>3</kbd><kbd>L</kbd>', g3, true); setChip('pedir', '<kbd>4</kbd><kbd>E</kbd>', g4, true);
        return;
      }

      const [c, p, e] = ehGol
        ? (temBola ? [tr('jogar.chutarFrente', 'Chutão'), tr('jogar.passar', 'Passar'), tr('jogar.lancar', 'Lançar')] : [tr('jogar.pular', 'Pular'), tr('jogar.defender', 'Defender'), tr('jogar.posicionar', 'Posicionar')])
        : (temBola ? [tr('jogar.chutar', 'Chutar'), tr('jogar.passar', 'Passe'), tr('jogar.lancar', 'Lançar')] : [tr('jogar.desarmar', 'Desarmar'), tr('jogar.pedirBola', 'Pedir bola'), tr('jogar.carrinho', 'Carrinho')]);
      btnChute.firstElementChild.textContent = c; btnPasse.firstElementChild.textContent = p;
      btnEsp.firstElementChild.textContent = e; btnSprint.firstElementChild.textContent = tr('jogar.correr', 'Correr');
      pedirNoPasse = !ehGol && !temBola;
      setChip('chute', `<kbd>${tr('jogar.teclaEspaco', 'Espaço')}</kbd><kbd>J</kbd><kbd>Z</kbd>`, c, true);
      setChip('passe', pedirNoPasse ? '<kbd>K</kbd><kbd>X</kbd><kbd>E</kbd>' : '<kbd>K</kbd><kbd>X</kbd>', p, true);
      setChip('especial', '<kbd>L</kbd><kbd>C</kbd>', e, true); setChip('pedir', null, null, false);
    }

    let bolaAng = 0, ultBx = null, ultBy = null, tempoAnim = 0, ultTs = 0;

    function desenhar() {
      const agora = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const dt = ultTs ? Math.min(0.1, (agora - ultTs) / 1000) : 0.016;
      tempoAnim += dt; ultTs = agora;
      const st = sim && sim.estado ? sim.estado : {}, dim = calcularDimensoes(canvas, st), esc = dim.W / LARG_PADRAO;
      const jogadores = Array.isArray(st.jogadores) ? st.jogadores : (Array.isArray(st.times) ? st.times.flat() : []);
      const norm = detectarNormalizado(st, jogadores), ov = window.JogarOverlays;
      const mapX = v => (norm ? dim.MX + v * dim.CW : v), mapY = v => (norm ? dim.MY + v * dim.CH : v), mapZ = v => (norm && v <= 1 ? v * dim.H : v);

      atualizarRotulos(st);
      desenharGramado(ctx, dim, st, tempoAnim);
      if (typeof desenharClimaCampo === 'function') desenharClimaCampo(ctx, st, tempoAnim);
      ov?.desenharVarLinhas?.(ctx, dim, st, mapX, mapY, esc, tempoAnim);
      for (const p of jogadores.slice().sort((a, b) => (a.y || 0) - (b.y || 0))) {
        if (!p.expulso) desenharBoneco(ctx, p, mapX(p.x || 0), mapY(p.y || 0), esc, st, config, tempoAnim, sim && sim.input);
      }
      if (st.ambiente) window.EstadioAmbiente?.desenharArbitragem?.(ctx, st.ambiente, dim);
      ov?.desenharComemoracaoCampo?.(ctx, dim, st, jogadores, mapX, mapY, esc, tempoAnim);
      if (st.bola) {
        const bx = mapX(st.bola.x || 0), by = mapY(st.bola.y || 0);
        if (ultBx !== null) bolaAng += Math.hypot(bx - ultBx, by - ultBy) * 0.14;
        ultBx = bx; ultBy = by;
        desenharBola(ctx, bx, by, mapZ(st.bola.z || 0), bolaAng, esc);
      }
      if (typeof desenharInvasaoCampo === 'function') desenharInvasaoCampo(ctx, st, tempoAnim);
      if (typeof desenharClimaSobre === 'function') desenharClimaSobre(ctx, st, tempoAnim);
      ov?.desenharOverlays?.(ctx, dim, st, mapX, mapY, esc, tempoAnim, dt);
      if (st.ambiente) window.EstadioAmbiente?.desenharReplayVar?.(ctx, st.ambiente, dim);
    }
    function destruir() {
      for (const fn of limpezas) fn();
      limpezas.length = 0; teclas.clear();
      if (sim && sim.input) { sim.input.mx = 0; sim.input.my = 0; sim.input.sprint = false; sim.input.gesto = null; }
      window.PartidaSom?.pararTudo?.(); window.JogarOverlays?.limpar?.();
      if (elControles) { elControles.classList.remove('jg-comemorando'); elControles.innerHTML = ''; }
    }
    return { desenhar, destruir };
  }
  window.JogarRender = { montar, desenharBoneco, desenharBola };
})();
