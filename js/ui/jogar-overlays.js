// ===== MODO JOGAR: OVERLAYS DE CANVAS (BANNER, VAR, CARTÕES, COMEMORAÇÃO) =====
(function () {
  'use strict';

  const CORES_CONFETE = ['#ffd84a', '#22c55e', '#38bdf8', '#ef4444', '#f97316', '#e879f9', '#f8fafc'];
  let confetes = [];
  let ultFaseConfete = '';

  function tr(chave, fallback) {
    if (typeof t === 'function') {
      const v = t(chave);
      if (v && v !== chave) return v;
    }
    return fallback;
  }

  function retRedondo(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function gerarConfetes(W, H, qtd) {
    const lista = [];
    for (let i = 0; i < qtd; i++) {
      lista.push({
        x: Math.random() * W,
        y: -Math.random() * H * 0.45,
        vx: (Math.random() - 0.5) * 90,
        vy: 95 + Math.random() * 145,
        tam: 5 + Math.random() * 6,
        ang: Math.random() * Math.PI * 2,
        vang: (Math.random() - 0.5) * 10,
        cor: CORES_CONFETE[i % CORES_CONFETE.length],
        vida: 2.2 + Math.random() * 2.0
      });
    }
    return lista;
  }

  function atualizarEDesenharConfetes(ctx, dim, st, esc, dt) {
    const fase = st && st.fase || '';
    const emGol = fase === 'gol' || fase === 'comemoracao';
    if (emGol && ultFaseConfete !== 'gol' && ultFaseConfete !== 'comemoracao') {
      confetes = gerarConfetes(dim.W, dim.H, 68);
    }
    ultFaseConfete = fase;
    if (!confetes.length) return;

    const passo = Math.min(0.05, Math.max(0.008, dt || 0.016));
    ctx.save();
    for (let i = confetes.length - 1; i >= 0; i--) {
      const c = confetes[i];
      c.vida -= passo;
      c.x += c.vx * passo + Math.sin(c.ang * 0.8) * 18 * passo;
      c.y += c.vy * passo;
      c.ang += c.vang * passo;
      if (c.vida <= 0 || c.y > dim.H + 24) {
        confetes.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, c.vida / 0.6));
      ctx.translate(c.x, c.y);
      ctx.rotate(c.ang);
      ctx.fillStyle = c.cor;
      const w = c.tam * esc;
      ctx.fillRect(-w * 0.5, -w * 0.28, w, w * 0.56);
      ctx.restore();
    }
    ctx.restore();
  }

  function desenharVarLinhas(ctx, dim, st, mapX, mapY, esc, tempo) {
    const v = st && st.varInfo;
    if (!v || !v.ativo) return;
    const { MX, MY, CW, CH } = dim;
    const defX = mapX(v.linhaDefX);
    const atqX = mapX(v.linhaAtqX);

    ctx.save();
    // Vinheta leve de replay/revisão
    ctx.fillStyle = 'rgba(7, 18, 38, 0.16)';
    ctx.fillRect(MX, MY, CW, CH);

    // Faixa entre as duas linhas para leitura imediata da margem
    const xMin = Math.min(defX, atqX);
    const xDif = Math.abs(atqX - defX);
    if (xDif > 1) {
      ctx.fillStyle = v.decidido
        ? (v.anulado ? 'rgba(239, 68, 68, 0.22)' : 'rgba(34, 197, 94, 0.20)')
        : 'rgba(56, 189, 248, 0.18)';
      ctx.fillRect(xMin, MY, xDif, CH);
    }

    const desenharLinha = (lx, cor, rotulo, cima) => {
      ctx.save();
      ctx.strokeStyle = cor;
      ctx.lineWidth = 3 * esc;
      ctx.setLineDash([10 * esc, 6 * esc]);
      ctx.lineDashOffset = -(tempo || 0) * 28 * esc;
      ctx.beginPath();
      ctx.moveTo(lx, MY);
      ctx.lineTo(lx, MY + CH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Etiqueta discreta na ponta da linha
      const bw = 38 * esc, bh = 18 * esc;
      const by = cima ? MY + 6 * esc : MY + CH - bh - 6 * esc;
      const bx = Math.max(MX + 4 * esc, Math.min(MX + CW - bw - 4 * esc, lx - bw / 2));
      ctx.fillStyle = cor;
      retRedondo(ctx, bx, by, bw, bh, 4 * esc);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 ${Math.round(10 * esc)}px "IBM Plex Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(rotulo, bx + bw / 2, by + bh / 2 + 0.5);
      ctx.restore();
    };

    desenharLinha(defX, '#38bdf8', 'DEF', true);
    desenharLinha(atqX, '#ef4444', 'ATQ', false);
    ctx.restore();
  }

  function desenharCoracao(ctx, cx, cy, tam, cor) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = cor;
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = Math.max(1, tam * 0.12);
    ctx.beginPath();
    ctx.moveTo(0, tam * 0.35);
    ctx.bezierCurveTo(-tam * 0.75, -tam * 0.25, -tam * 0.65, -tam * 0.95, 0, -tam * 0.42);
    ctx.bezierCurveTo(tam * 0.65, -tam * 0.95, tam * 0.75, -tam * 0.25, 0, tam * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function desenharComemoracaoCampo(ctx, dim, st, jogadores, mapX, mapY, esc, tempo) {
    const com = st && st.comemoracao;
    if (!com || st.fase !== 'comemoracao') return;
    const autor = (jogadores && jogadores.find(p => p.id === com.autorId && !p.expulso)) || (st.eu && !st.eu.expulso ? st.eu : null);

    if (autor && com.gesto && com.gestoT > 0) {
      const ax = mapX(autor.x || 0), ay = mapY(autor.y || 0);
      const prog = 1 - Math.max(0, Math.min(1, com.gestoT / 1.4));
      ctx.save();
      if (com.gesto === 'deslize') {
        const dx = autor.dirX || 1, dy = autor.dirY || 0;
        for (let i = 1; i <= 6; i++) {
          const rx = ax - dx * i * 9 * esc + Math.sin(tempo * 20 + i) * 3 * esc;
          const ry = ay + 10 * esc - dy * i * 5 * esc;
          ctx.fillStyle = i % 2 ? 'rgba(134, 239, 172, 0.65)' : 'rgba(255, 255, 255, 0.55)';
          ctx.beginPath();
          ctx.arc(rx, ry, (5.5 - i * 0.6) * esc, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (com.gesto === 'siuuu') {
        window.JogarComemoracao?.desenharEfeitoSiuuu?.(ctx, ax, ay, com, esc);
      } else if (com.gesto === 'pulo') {
        const r = (18 + prog * 28) * esc;
        ctx.strokeStyle = `rgba(255, 216, 74, ${(1 - prog).toFixed(2)})`;
        ctx.lineWidth = 3 * esc;
        ctx.beginPath();
        ctx.ellipse(ax, ay + 11 * esc, r, r * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (com.gesto === 'coracao') {
        for (let i = 0; i < 3; i++) {
          const offY = (26 + prog * 34 + i * 11) * esc;
          const offX = Math.sin(tempo * 6 + i * 2.1) * 14 * esc;
          ctx.globalAlpha = Math.max(0, 1 - prog * 0.85);
          desenharCoracao(ctx, ax + offX, ay - offY, (11 - i * 1.8) * esc, i === 0 ? '#ef4444' : '#fb7185');
        }
      } else if (com.gesto === 'silencio') {
        const txt = 'SHHH!';
        ctx.font = `800 ${Math.round(13 * esc)}px "Barlow Condensed", sans-serif`;
        const tw = ctx.measureText(txt).width + 16 * esc, th = 22 * esc;
        const bx = ax - tw / 2, by = ay - (44 + prog * 14) * esc;
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#ffd84a';
        ctx.lineWidth = 1.8 * esc;
        retRedondo(ctx, bx, by, tw, th, 6 * esc);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffd84a';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, ax, by + th / 2 + 0.5);
      } else if (com.gesto === 'abraco') {
        const pulso = 1 + Math.sin(tempo * 12) * 0.12;
        const grad = ctx.createRadialGradient(ax, ay, 4 * esc, ax, ay, 38 * esc * pulso);
        grad.addColorStop(0, 'rgba(255, 216, 74, 0.42)');
        grad.addColorStop(1, 'rgba(255, 216, 74, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ax, ay, 38 * esc * pulso, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Barra discreta de dica de comemoração na base do campo
    if (!st.euExpulso) {
      const { W, MY, CH } = dim;
      const itens = [
        `1 ${tr('jogar.comDeslize', 'Joelhada')}`,
        `2 ${tr('jogar.comPulo', 'Pulo')}`,
        `3 ${tr('jogar.comCoracao', 'Coração')}`,
        `4 ${tr('jogar.comAbraco', 'Abraço')}`
      ];
      const txt = `${tr('jogar.comemorar', 'Comemorar').toUpperCase()}  ·  ${itens.join('   ')}`;
      ctx.save();
      ctx.font = `700 ${Math.round(12.5 * esc)}px "IBM Plex Sans", sans-serif`;
      const bw = Math.min(W - 40 * esc, ctx.measureText(txt).width + 32 * esc);
      const bh = 28 * esc, bx = (W - bw) / 2, by = MY + CH - bh - 10 * esc;
      ctx.fillStyle = 'rgba(7, 18, 38, 0.84)';
      ctx.strokeStyle = 'rgba(255, 216, 74, 0.78)';
      ctx.lineWidth = 1.6 * esc;
      retRedondo(ctx, bx, by, bw, bh, 999);
      ctx.fill(); ctx.stroke();
      const pct = Math.max(0, Math.min(1, com.t / (com.dur || 3.6)));
      ctx.fillStyle = 'rgba(255, 216, 74, 0.25)';
      retRedondo(ctx, bx + 2 * esc, by + bh - 4 * esc, (bw - 4 * esc) * pct, 2.5 * esc, 2 * esc);
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, W / 2, by + bh / 2);
      ctx.restore();
    }
  }

  function desenharVarCard(ctx, dim, st, esc, tempo) {
    const v = st && st.varInfo;
    if (!v || !v.ativo) return;
    const { W, MY } = dim;
    const cor = !v.decidido ? '#38bdf8' : (v.anulado ? '#ef4444' : '#22c55e');
    const tit = !v.decidido
      ? tr('jogar.varChecando', 'Revisando lance...')
      : (v.anulado ? tr('jogar.varAnulado', 'GOL ANULADO') : tr('jogar.varConfirmado', 'GOL CONFIRMADO'));
    const sub = v.decidido && v.anulado ? tr('jogar.varImpedimento', 'Impedimento confirmado') : '';

    const cw = 330 * esc, ch = (sub ? 62 : 48) * esc;
    const cx = (W - cw) / 2, cy = MY + 10 * esc;

    ctx.save();
    ctx.fillStyle = 'rgba(7, 16, 34, 0.92)';
    ctx.strokeStyle = cor;
    ctx.lineWidth = 2.2 * esc;
    retRedondo(ctx, cx, cy, cw, ch, 8 * esc);
    ctx.fill(); ctx.stroke();

    // Caixa de TV "VAR" à esquerda
    const lw = 74 * esc;
    ctx.fillStyle = cor;
    retRedondo(ctx, cx + 6 * esc, cy + 6 * esc, lw, ch - 12 * esc, 5 * esc);
    ctx.fill();
    ctx.fillStyle = '#071022';
    ctx.font = `900 ${Math.round(22 * esc)}px "Barlow Condensed", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(tr('jogar.varTitulo', 'VAR'), cx + 6 * esc + lw / 2, cy + ch / 2 + 1 * esc);

    // Texto de status
    const tx = cx + lw + 18 * esc;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 ${Math.round(18 * esc)}px "Barlow Condensed", sans-serif`;
    ctx.fillText(tit, tx, cy + (sub ? 22 * esc : ch / 2));
    if (sub) {
      ctx.fillStyle = '#fca5a5';
      ctx.font = `600 ${Math.round(12 * esc)}px "IBM Plex Sans", sans-serif`;
      ctx.fillText(sub, tx, cy + 43 * esc);
    } else if (!v.decidido) {
      // Barra de varredura animada enquanto revisa
      const bw = cw - lw - 30 * esc, bx = tx, by = cy + ch - 10 * esc;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.fillRect(bx, by, bw, 3 * esc);
      const pos = ((Math.sin((tempo || 0) * 5.5) + 1) * 0.5) * (bw * 0.65);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(bx + pos, by, bw * 0.35, 3 * esc);
    }
    ctx.restore();
  }

  function desenharCartaoAnim(ctx, dim, st, esc) {
    const ca = st && st.cartaoAnim;
    if (!ca || ca.t <= 0) return;
    const dur = ca.dur || 2.6;
    const entr = Math.max(0, Math.min(1, (dur - ca.t) / 0.22));
    const saida = Math.max(0, Math.min(1, ca.t / 0.3));
    const alpha = Math.min(entr, saida);

    const ehVerm = ca.cor === 'vermelho';
    const ehSeg = ca.cor === 'segundo_amarelo';
    const corBorda = (ehVerm || ehSeg) ? '#ef4444' : '#facc15';
    const titulo = ehSeg
      ? tr('jogar.segundoAmarelo', '2º AMARELO · EXPULSO')
      : (ehVerm ? tr('jogar.cartaoVermelho', 'CARTÃO VERMELHO') : tr('jogar.cartaoAmarelo', 'CARTÃO AMARELO'));

    const cw = 236 * esc, ch = 58 * esc;
    const cx = dim.W - dim.MX - cw - 8 * esc + (1 - entr) * 32 * esc;
    const cy = dim.MY + 10 * esc;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(9, 16, 32, 0.92)';
    ctx.strokeStyle = corBorda;
    ctx.lineWidth = 2 * esc;
    retRedondo(ctx, cx, cy, cw, ch, 8 * esc);
    ctx.fill(); ctx.stroke();

    // Ícone do cartão (amarelo, vermelho ou 2º amarelo + vermelho)
    const ix = cx + 22 * esc, iy = cy + ch / 2;
    const desenharRetCartao = (ox, oy, ang, cor) => {
      ctx.save();
      ctx.translate(ix + ox * esc, iy + oy * esc);
      ctx.rotate(ang);
      ctx.fillStyle = cor;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4 * esc;
      retRedondo(ctx, -9 * esc, -13 * esc, 18 * esc, 26 * esc, 3 * esc);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    };
    if (ehSeg) {
      desenharRetCartao(-4, -1, -0.18, '#facc15');
      desenharRetCartao(4, 2, 0.14, '#ef4444');
    } else {
      desenharRetCartao(0, 0, -0.12, ehVerm ? '#ef4444' : '#facc15');
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = corBorda;
    ctx.font = `800 ${Math.round(14.5 * esc)}px "Barlow Condensed", sans-serif`;
    ctx.fillText(titulo, cx + 44 * esc, cy + 21 * esc);
    ctx.fillStyle = '#f1f5f9';
    ctx.font = `700 ${Math.round(12.5 * esc)}px "IBM Plex Sans", sans-serif`;
    ctx.fillText(ca.nome || '', cx + 44 * esc, cy + 40 * esc);
    ctx.restore();
  }

  function desenharAvisoExpulso(ctx, dim, st, esc) {
    if (!st || !st.euExpulso) return;
    const txt = tr('jogar.expulsoAviso', 'Você foi expulso — simulando o resto do jogo.');
    ctx.save();
    ctx.font = `700 ${Math.round(12 * esc)}px "IBM Plex Sans", sans-serif`;
    const bw = Math.min(dim.CW * 0.52, ctx.measureText(txt).width + 38 * esc);
    const bh = 28 * esc, bx = dim.MX + 10 * esc, by = dim.MY + 10 * esc;
    ctx.fillStyle = 'rgba(127, 29, 29, 0.90)';
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 1.5 * esc;
    retRedondo(ctx, bx, by, bw, bh, 6 * esc);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1 * esc;
    retRedondo(ctx, bx + 9 * esc, by + 6 * esc, 11 * esc, 16 * esc, 2 * esc);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fff5f5';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, bx + 27 * esc, by + bh / 2 + 0.5);
    ctx.restore();
  }

  function desenharFeedbacks(ctx, dim, st, mapX, mapY, esc) {
    const { W, H } = dim;
    const fbs = Array.isArray(st.feedback) ? st.feedback : (st.feedback ? [st.feedback] : []);
    for (const fb of fbs) {
      if (!fb) continue;
      const txt = fb.txt || fb.texto || (typeof fb === 'string' ? fb : '');
      const tRest = fb.t ?? fb.vida ?? 1;
      if (!txt || tRest <= 0) continue;
      const dur = fb.dur || fb.maxT || 1.2;
      const fx = fb.x != null ? mapX(fb.x) : W / 2;
      const fy = (fb.y != null ? mapY(fb.y) : H * 0.38) - (1 - Math.min(1, tRest / dur)) * 22 * esc;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, tRest / Math.min(0.35, dur)));
      ctx.font = `800 ${Math.round(18 * esc)}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4 * esc; ctx.strokeStyle = 'rgba(8,14,26,0.85)';
      ctx.strokeText(txt, fx, fy);
      ctx.fillStyle = fb.cor || '#ffd84a';
      ctx.fillText(txt, fx, fy);
      ctx.restore();
    }
  }

  const FASES_BP = new Set(['falta', 'penalti', 'lateral', 'escanteio', 'tiroMeta']);
  function desenharBolaParada(ctx, dim, st, mapX, mapY, esc, tempo) {
    const bp = st && st.bolaParada;
    if (!bp || !FASES_BP.has(st.fase)) return;
    const bx = mapX(bp.x || 0), by = mapY(bp.y || 0), pulso = 1 + Math.sin((tempo || 0) * 8) * 0.12;
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)'; ctx.lineWidth = 2.2 * esc; ctx.setLineDash([6 * esc, 4 * esc]);
    ctx.beginPath(); ctx.arc(bx, by, 16 * esc * pulso, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    if (bp.ehEuCob && !st.euExpulso) {
      const ang = Math.atan2(bp.dirY || 0, bp.dirX != null ? bp.dirX : 1), comp = (bp.tipo === 'escanteio' || bp.tipo === 'tiroMeta' ? 74 : 58) * esc;
      const sx = bx + Math.cos(ang) * 14 * esc, sy = by + Math.sin(ang) * 14 * esc, ex = bx + Math.cos(ang) * comp, ey = by + Math.sin(ang) * comp;
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3 * esc; ctx.setLineDash([7 * esc, 5 * esc]);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang); ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4 * esc;
      ctx.beginPath(); ctx.moveTo(10 * esc, 0); ctx.lineTo(-4 * esc, -6 * esc); ctx.lineTo(-1.5 * esc, 0); ctx.lineTo(-4 * esc, 6 * esc); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      const dicas = { penalti: ['jogar.dicaPenalti', 'CHUTAR para cobrar o pênalti'], lateral: ['jogar.dicaLateral', 'Mire e PASSE/CHUTE para cobrar o lateral'], escanteio: ['jogar.dicaEscanteio', 'Mire e CRUZE na área'], tiroMeta: ['jogar.dicaTiroMeta', 'PASSE curto ou CHUTÃO para repor'] };
      const [ch, fb] = dicas[bp.tipo] || ['jogar.dicaFalta', 'CHUTAR ou PASSAR para cobrar'];
      const txt = tr(ch, fb);
      ctx.font = `700 ${Math.round(12.5 * esc)}px "IBM Plex Sans", sans-serif`;
      const bw = Math.min(dim.W - 40 * esc, ctx.measureText(txt).width + 28 * esc), bh = 26 * esc, x0 = (dim.W - bw) / 2, y0 = dim.MY + dim.CH - bh - 10 * esc;
      ctx.fillStyle = 'rgba(7, 18, 38, 0.86)'; ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)'; ctx.lineWidth = 1.6 * esc;
      retRedondo(ctx, x0, y0, bw, bh, 999); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, dim.W / 2, y0 + bh / 2);
    }
    ctx.restore();
  }

  function desenharBanner(ctx, dim, st, esc) {
    const ban = st && st.banner;
    if (!ban) return;
    const ehObj = typeof ban === 'object';
    const titulo = typeof ban === 'string' ? ban : (ban.txt || ban.texto || ban.titulo || '');
    const tRest = ehObj && ban.t != null ? ban.t : 1;
    const fixo = Boolean((ehObj && ban.fixo) || st.fase === 'fim' || st.encerrado);
    if (!titulo || (!fixo && tRest <= 0)) return;

    const sub = ehObj ? (ban.sub || ban.subtitulo || '') : '';
    const dur = (ehObj && ban.dur) ? ban.dur : 2.5;
    const prog = fixo ? 1 : Math.max(0.2, Math.min(1, (dur - tRest) / 0.16));
    const cor = (ehObj && ban.cor) || '#ffd84a';
    const { W, H } = dim;
    const destaque = st.fase === 'intervalo' || st.fase === 'encerrando' || st.fase === 'fim';
    const centroY = (st.varInfo && st.varInfo.ativo) ? H * 0.54 : (destaque ? H * 0.44 : H * 0.38);

    ctx.save();
    ctx.globalAlpha = fixo ? 1 : Math.min(prog, Math.max(0, Math.min(1, tRest / 0.28)));
    if (destaque) {
      ctx.fillStyle = 'rgba(5, 12, 26, 0.38)';
      ctx.fillRect(0, 0, W, H);
    }
    const faixaH = (sub ? 114 : 84) * esc, y0 = centroY - faixaH / 2;
    const grad = ctx.createLinearGradient(0, y0, W, y0);
    grad.addColorStop(0, 'rgba(6, 15, 34, 0.72)');
    grad.addColorStop(0.5, 'rgba(8, 22, 48, 0.94)');
    grad.addColorStop(1, 'rgba(6, 15, 34, 0.72)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y0, W, faixaH);

    ctx.fillStyle = cor;
    ctx.fillRect(0, y0, W, 4.5 * esc);
    ctx.fillRect(0, y0 + faixaH - 4.5 * esc, W, 4.5 * esc);

    ctx.translate(W / 2, centroY);
    ctx.scale(0.86 + prog * 0.14, 0.86 + prog * 0.14);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(54 * esc)}px "Barlow Condensed", sans-serif`;
    ctx.lineWidth = 7 * esc; ctx.strokeStyle = 'rgba(0, 0, 0, 0.72)';
    const ty = sub ? -15 * esc : 2 * esc;
    ctx.strokeText(titulo, 0, ty);
    ctx.fillStyle = cor;
    ctx.fillText(titulo, 0, ty);

    if (sub) {
      ctx.font = `700 ${Math.round(18.5 * esc)}px "IBM Plex Sans", sans-serif`;
      ctx.lineWidth = 3.5 * esc;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.strokeText(sub, 0, 27 * esc);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(sub, 0, 27 * esc);
    }
    ctx.restore();
  }

  function desenharOverlays(ctx, dim, st, mapX, mapY, esc, tempo, dt) {
    atualizarEDesenharConfetes(ctx, dim, st, esc, dt);
    desenharBolaParada(ctx, dim, st, mapX, mapY, esc, tempo);
    desenharFeedbacks(ctx, dim, st, mapX, mapY, esc);
    desenharAvisoExpulso(ctx, dim, st, esc);
    desenharVarCard(ctx, dim, st, esc, tempo);
    desenharCartaoAnim(ctx, dim, st, esc);
    window.JogarEventos?.desenharOverlaysExtras?.(ctx, dim, st, esc, tempo);
    desenharBanner(ctx, dim, st, esc);
    window.JogarContagem?.desenhar?.(ctx, dim, st, esc);
  }

  function limpar() {
    confetes = [];
    ultFaseConfete = '';
  }

  window.JogarOverlays = {
    desenharVarLinhas,
    desenharComemoracaoCampo,
    desenharOverlays,
    limpar
  };
})();
