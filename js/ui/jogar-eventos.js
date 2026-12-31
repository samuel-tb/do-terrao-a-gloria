// ===== MODO JOGAR: ACRÉSCIMOS, SUBSTITUIÇÕES E OVERLAYS DE TV =====
(() => {
  'use strict';

  const MAX_SUBS = 5;
  const FASES_PARADA = new Set(['falta', 'penalti', 'impedimento', 'lateral', 'escanteio', 'tiroMeta', 'gol', 'comemoracao', 'intervalo', 'contagem']);
  const FASES_CRITICAS = new Set(['falta', 'penalti', 'lateral', 'escanteio', 'tiroMeta', 'var']);
  const SETOR_POS = {
    ZAG: 'def', LD: 'def', LE: 'def',
    VOL: 'mei', MC: 'mei', MEI: 'mei',
    PD: 'ata', PE: 'ata', CA: 'ata'
  };
  const RESERVAS_PADRAO = [
    'Barros', 'Campos', 'Farias', 'Pinto', 'Cardoso', 'Correia', 'Freitas',
    'Moreira', 'Azevedo', 'Cavalcanti', 'Borges', 'Machado', 'Batista',
    'Monteiro', 'Andrade', 'Nogueira', 'Peixoto', 'Rezende', 'Tavares', 'Queiroz'
  ];

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function tr(chave, fallback, vars) {
    const fn = (typeof window !== 'undefined' && typeof window.t === 'function')
      ? window.t : (typeof t === 'function' ? t : null);
    let txt = fn ? fn(chave, vars) : '';
    if (!txt || txt === chave) txt = fallback;
    if (vars && typeof txt === 'string') {
      txt = txt.replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`));
    }
    return txt;
  }

  function retRedondo(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function criar(ctx) {
    const { estado, cfg, geom, banner, evento } = ctx;
    const { CX } = geom;
    const { jogadores, bola } = estado;
    const durSeg = Math.max(30, Number(cfg.duracaoSeg) || (typeof TEMPOS_JOGO !== 'undefined' && TEMPOS_JOGO.jogar?.segundos) || 240);
    const minPorSeg = 90 / durSeg;

    estado.acrescimo1 = 0;
    estado.acrescimo2 = 0;
    estado.acrescimoAtivo = 0;
    estado.minExtra = 0;
    if (!Array.isArray(estado.subsFeitas)) estado.subsFeitas = [];
    if (!Array.isArray(estado.subsPendentes)) estado.subsPendentes = [0, 0];
    estado.subAviso = null;

    const pontosAcr = [0, 0];
    let acr1Calc = false, acr2Calc = false;
    let acr1Anunciado = false, acr2Anunciado = false;
    let ultFase = estado.fase;
    let subIntervaloChecado = false;

    // Configuração de substituições por time (2 a 4 em média, até MAX_SUBS)
    const contarSubs = time => (Array.isArray(estado.subsFeitas)
      ? estado.subsFeitas.reduce((n, s) => n + (s && (s.lado === time || (s.lado == null && s.time === time)) ? 1 : 0), 0)
      : 0);
    const subsPendentes = estado.subsPendentes;
    const metaSubs = [2 + Math.floor(Math.random() * 3), 2 + Math.floor(Math.random() * 3)];
    const proxSubMin = [56 + Math.random() * 7, 57 + Math.random() * 7];
    const temBancoEscalacao = [
      Array.isArray(cfg.bancoMeu) && cfg.bancoMeu.length > 0,
      Array.isArray(cfg.bancoAdv) && cfg.bancoAdv.length > 0
    ];
    const bancos = [
      Array.isArray(cfg.bancoMeu) ? cfg.bancoMeu.map(b => ({ ...b })) : [],
      Array.isArray(cfg.bancoAdv) ? cfg.bancoAdv.map(b => ({ ...b })) : []
    ];
    const filaAvisos = [];
    let idxReservaGen = 0;

    // Fator leve de desgaste por jogador para variar quem cansa primeiro
    const taxaDesgaste = new Map();
    for (const p of jogadores) {
      const basePos = p.ehGol ? 0.08 : (p.vaga >= 5 ? 1.05 : 0.78);
      taxaDesgaste.set(p.id, basePos * (0.75 + Math.random() * 0.55));
    }

    function registrarEvento(tipo, extra = {}) {
      const idx = estado.tempoParte === 1 ? 0 : 1;
      if (tipo === 'gol') pontosAcr[idx] += 0.65;
      else if (tipo === 'var' || tipo === 'var_anulado') pontosAcr[idx] += 1.1;
      else if (tipo === 'penalti') pontosAcr[idx] += 0.6;
      else if (tipo === 'falta') pontosAcr[idx] += 0.16;
      else if (tipo === 'cartao') pontosAcr[idx] += (extra.cor === 'amarelo' ? 0.35 : 0.75);
      else if (tipo === 'substituicao') pontosAcr[idx] += 0.45;
    }

    function calcularAcrescimo(parte) {
      const pts = pontosAcr[parte - 1];
      if (parte === 1) {
        const bruto = 1 + Math.round(pts * 0.85 + (pts > 0.4 && Math.random() < 0.35 ? 0.6 : 0));
        return clamp(bruto, 1, 4);
      }
      const bruto = 2 + Math.round(pts * 0.8 + (Math.random() < 0.35 ? 0.6 : 0));
      return clamp(bruto, 2, 6);
    }

    function escolherReserva(time, posSai) {
      const usadosNomes = new Set(jogadores.filter(p => p.time === time).map(p => p.nome));
      const usadosNums = new Set(jogadores.filter(p => p.time === time).map(p => p.num));
      const banco = bancos[time];
      let escolhido = null;
      if (banco.length) {
        let idx = banco.findIndex(b => b && b.nome && !usadosNomes.has(b.nome) && b.pos === posSai);
        if (idx < 0) {
          const setor = SETOR_POS[posSai] || 'mei';
          idx = banco.findIndex(b => b && b.nome && !usadosNomes.has(b.nome) && SETOR_POS[b.pos] === setor);
        }
        if (idx < 0) idx = banco.findIndex(b => b && b.nome && !usadosNomes.has(b.nome) && b.pos !== 'GOL');
        if (idx < 0) idx = banco.findIndex(b => b && b.nome && !usadosNomes.has(b.nome));
        if (idx >= 0) escolhido = banco.splice(idx, 1)[0];
      }

      if (!escolhido && temBancoEscalacao[time]) return null;

      let num = escolhido && Number(escolhido.num) > 0 && !usadosNums.has(Number(escolhido.num))
        ? Number(escolhido.num) : 0;
      if (!num && escolhido && Number(escolhido.num) > 0) num = Number(escolhido.num);
      if (!num) {
        const numsBanco = new Set(banco.map(b => Number(b?.num)).filter(n => n > 0));
        for (let n = 12; n <= 35; n++) {
          if (!usadosNums.has(n) && !numsBanco.has(n)) { num = n; break; }
        }
        if (!num) num = 12 + contarSubs(time);
      }

      let nome = escolhido && escolhido.nome ? String(escolhido.nome) : '';
      if (!nome) {
        for (let i = 0; i < RESERVAS_PADRAO.length; i++) {
          const cand = RESERVAS_PADRAO[(idxReservaGen + i) % RESERVAS_PADRAO.length];
          if (!usadosNomes.has(cand)) { nome = cand; idxReservaGen = (idxReservaGen + i + 1) % RESERVAS_PADRAO.length; break; }
        }
        if (!nome) nome = `Reserva ${num}`;
      }
      return { nome, num };
    }

    function escolherQuemSai(time) {
      const cands = jogadores.filter(p =>
        p.time === time && !p.ehEu && !p.ehGol && !p.expulso && !p._jaSubstituido
      );
      if (!cands.length) return null;
      const cobId = estado.bolaParada && estado.bolaParada.cobId;
      const pool = cobId && cands.length > 1 ? cands.filter(p => p.id !== cobId) : cands;
      let melhor = null, melhorNota = -Infinity;
      for (const p of pool) {
        const nota = (1 - (p.stamina ?? 1)) * 2.4 + (p.amarelos > 0 ? 1.25 : 0)
          + (p.vaga >= 5 ? 0.22 : 0) + Math.random() * 0.25;
        if (nota > melhorNota) { melhorNota = nota; melhor = p; }
      }
      return melhor;
    }

    function temJogadorUrgente(time, limStam = 0.34) {
      return jogadores.some(p =>
        p.time === time && !p.ehEu && !p.ehGol && !p.expulso && !p._jaSubstituido
        && ((p.stamina ?? 1) < limStam || p.amarelos > 0)
      );
    }

    function limiteSubsTime(time) {
      const temUrgente = temJogadorUrgente(time, 0.34);
      return Math.min(MAX_SUBS, temUrgente ? metaSubs[time] + 1 : metaSubs[time]);
    }

    function executarSub(time) {
      if (!FASES_PARADA.has(estado.fase) || contarSubs(time) >= MAX_SUBS) return false;
      const p = escolherQuemSai(time);
      if (!p) return false;
      const res = escolherReserva(time, p.pos);
      if (!res || !res.nome) return false;
      const saiRes = window.JogarEstado?.resolverJogadorEscalacao?.(cfg, time, p);
      const sai = saiRes?.nome || p.nome, saiNum = saiRes?.num || p.num;
      p.nome = res.nome;
      p.num = res.num;
      p.stamina = 1.0;
      p.amarelos = 0;
      p.caido = 0;
      p._jaSubstituido = true;

      const minAtual = Math.floor(estado.min);
      const reg = { min: minAtual, lado: time, sai, saiNum, entra: p.nome, entraNum: p.num, pos: p.pos };
      estado.subsFeitas.push(reg);

      const aviso = {
        lado: time, sai, saiNum, entra: p.nome, entraNum: p.num,
        min: minAtual, t: 3.4, dur: 3.4
      };
      if (!estado.subAviso || estado.subAviso.t <= 0) estado.subAviso = aviso;
      else filaAvisos.push(aviso);

      evento('substituicao', { time, lado: time, sai, saiNum, entra: p.nome, entraNum: p.num });
      return true;
    }

    function enfileirarSubstituicoes() {
      if (estado.encerrado || estado.fase === 'sorteio' || estado.fase === 'encerrando' || estado.fase === 'fim') return;

      if (estado.fase === 'intervalo' && !subIntervaloChecado) {
        subIntervaloChecado = true;
        for (let time = 0; time < 2; time++) {
          const limite = limiteSubsTime(time);
          if (contarSubs(time) + subsPendentes[time] >= limite) continue;
          const perdendo = time === 0 ? estado.gp < estado.gc : estado.gc < estado.gp;
          if (temJogadorUrgente(time, 0.58) || perdendo) subsPendentes[time]++;
        }
      }

      if (estado.tempoParte !== 2 || estado.min < 55 || estado.min > 88) return;
      for (let time = 0; time < 2; time++) {
        const limite = limiteSubsTime(time);
        if (contarSubs(time) + subsPendentes[time] >= limite) continue;
        if (estado.min >= proxSubMin[time]) {
          subsPendentes[time]++;
          proxSubMin[time] = estado.min + 5.5 + Math.random() * 5.5;
        }
      }
    }

    function atualizarSubstituicoes() {
      enfileirarSubstituicoes();
      if (estado.encerrado || !FASES_PARADA.has(estado.fase)) return;
      for (let time = 0; time < 2; time++) {
        while (subsPendentes[time] > 0 && contarSubs(time) < MAX_SUBS) {
          if (!executarSub(time)) {
            subsPendentes[time] = 0;
            break;
          }
          subsPendentes[time]--;
        }
      }
    }

    function emLanceCritico() {
      if (FASES_CRITICAS.has(estado.fase)) return true;
      if (!bola.donoId) {
        const chuteDir = bola.vx > 180 && bola.x > CX + 80;
        const chuteEsq = bola.vx < -180 && bola.x < CX - 80;
        if (chuteDir || chuteEsq) return true;
      }
      return false;
    }

    function passoTempo(dt) {
      if (estado.subAviso) {
        estado.subAviso.t -= dt;
        if (estado.subAviso.t <= 0) {
          estado.subAviso = filaAvisos.length ? filaAvisos.shift() : null;
        }
      }
      if (estado.fase === 'var' && ultFase !== 'var') registrarEvento('var');
      ultFase = estado.fase;

      // Desgaste gradual de stamina dos jogadores da IA durante a partida
      if (estado.fase === 'jogando') {
        for (const p of jogadores) {
          if (p.ehEu || p.expulso) continue;
          const vel = Math.hypot(p.vx || 0, p.vy || 0);
          const fator = taxaDesgaste.get(p.id) || 1;
          const dStam = (0.0045 + (vel / 180) * 0.0055) * fator * dt * minPorSeg;
          p.stamina = clamp((p.stamina ?? 1) - dStam, 0.14, 1);
        }
      }

      atualizarSubstituicoes();
    }

    function avancarRelogio(dt) {
      estado.min += dt * minPorSeg;
      if (estado.tempoParte === 1) {
        if (!acr1Calc && estado.min >= 44) {
          acr1Calc = true;
          estado.acrescimo1 = calcularAcrescimo(1);
        }
        if (estado.min >= 45) {
          if (!acr1Calc) { acr1Calc = true; estado.acrescimo1 = calcularAcrescimo(1); }
          if (!acr1Anunciado) {
            acr1Anunciado = true;
            estado.acrescimoAtivo = estado.acrescimo1;
            const n = estado.acrescimo1;
            banner(
              `${tr('jogar.acrescimo', 'ACRÉSCIMOS')} +${n}'`,
              tr('jogar.acrescimoSub', '+{n} min de acréscimo', { n }),
              '#38bdf8',
              2.2
            );
            evento('acrescimo', { tempo: 1, min: n });
          }
          estado.minExtra = Math.max(0, Math.floor(estado.min - 45));
          const limite = 45 + estado.acrescimo1;
          if (estado.min >= limite) {
            if (emLanceCritico() && estado.min < limite + 1.5) return null;
            estado.acrescimoAtivo = 0;
            estado.minExtra = 0;
            return 'intervalo';
          }
        }
      } else {
        if (!acr2Calc && estado.min >= 89) {
          acr2Calc = true;
          estado.acrescimo2 = calcularAcrescimo(2);
        }
        if (estado.min >= 90) {
          if (!acr2Calc) { acr2Calc = true; estado.acrescimo2 = calcularAcrescimo(2); }
          if (!acr2Anunciado) {
            acr2Anunciado = true;
            estado.acrescimoAtivo = estado.acrescimo2;
            const n = estado.acrescimo2;
            banner(
              `${tr('jogar.acrescimo', 'ACRÉSCIMOS')} +${n}'`,
              tr('jogar.acrescimoSub', '+{n} min de acréscimo', { n }),
              '#38bdf8',
              2.2
            );
            evento('acrescimo', { tempo: 2, min: n });
          }
          estado.minExtra = Math.max(0, Math.floor(estado.min - 90));
          const limite = 90 + estado.acrescimo2;
          if (estado.min >= limite) {
            if (emLanceCritico() && estado.min < limite + 1.5) return null;
            estado.acrescimoAtivo = 0;
            estado.minExtra = 0;
            return 'fim';
          }
        }
      }
      return null;
    }

    return { registrarEvento, passoTempo, avancarRelogio };
  }

  function desenharBadgeAcrescimo(ctx, dim, st, esc) {
    if (!st || !(st.acrescimoAtivo > 0) || st.encerrado) return;
    const base = st.min < 60 ? 45 : 90;
    const ext = Math.max(0, Math.floor(st.minExtra || 0));
    const relTxt = `${base}${ext > 0 ? `+${ext}` : ''}'`;
    const acrTxt = `+${Math.floor(st.acrescimoAtivo)}'`;

    const bx = dim.MX + 10 * esc;
    const by = dim.MY + (st.euExpulso ? 44 : 10) * esc;
    const h = 26 * esc, wRel = 58 * esc, wAcr = 38 * esc;

    ctx.save();
    ctx.fillStyle = 'rgba(7, 16, 34, 0.88)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 1.5 * esc;
    retRedondo(ctx, bx, by, wRel + wAcr, h, 6 * esc);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#0ea5e9';
    retRedondo(ctx, bx + wRel, by + 2 * esc, wAcr - 2 * esc, h - 4 * esc, 4 * esc);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 ${Math.round(13.5 * esc)}px "Barlow Condensed", sans-serif`;
    ctx.fillText(relTxt, bx + wRel / 2, by + h / 2 + 0.5);

    ctx.fillStyle = '#071022';
    ctx.font = `900 ${Math.round(14 * esc)}px "Barlow Condensed", sans-serif`;
    ctx.fillText(acrTxt, bx + wRel + (wAcr - 2 * esc) / 2, by + h / 2 + 0.5);
    ctx.restore();
  }

  function desenharPlacaSub(ctx, dim, st, esc) {
    const sub = st && st.subAviso;
    if (!sub || sub.t <= 0) return;
    const dur = sub.dur || 3.4;
    const entr = clamp((dur - sub.t) / 0.24, 0, 1);
    const saida = clamp(sub.t / 0.3, 0, 1);
    const alpha = Math.min(entr, saida);

    const cw = 236 * esc, ch = 72 * esc;
    const cx = dim.MX + 10 * esc - (1 - entr) * 34 * esc;
    const cy = dim.MY + dim.CH - ch - 12 * esc;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(7, 16, 34, 0.92)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.lineWidth = 1.6 * esc;
    retRedondo(ctx, cx, cy, cw, ch, 8 * esc);
    ctx.fill(); ctx.stroke();

    // Cabeçalho
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    retRedondo(ctx, cx + 2 * esc, cy + 2 * esc, cw - 4 * esc, 20 * esc, 6 * esc);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `800 ${Math.round(11.5 * esc)}px "Barlow Condensed", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${tr('jogar.substituicao', 'SUBSTITUIÇÃO').toUpperCase()}  ·  ${sub.min}'`, cx + 10 * esc, cy + 12.5 * esc);

    const desenharLinha = (yLinha, corSeta, seta, rotulo, num, nome) => {
      ctx.fillStyle = corSeta;
      ctx.font = `900 ${Math.round(12 * esc)}px sans-serif`;
      ctx.fillText(seta, cx + 10 * esc, yLinha);
      ctx.font = `800 ${Math.round(11 * esc)}px "Barlow Condensed", sans-serif`;
      ctx.fillText(rotulo.toUpperCase(), cx + 24 * esc, yLinha);
      ctx.fillStyle = '#f8fafc';
      ctx.font = `700 ${Math.round(12.5 * esc)}px "IBM Plex Sans", sans-serif`;
      const numTxt = num ? `#${num} ` : '';
      ctx.fillText(`${numTxt}${nome || ''}`, cx + 64 * esc, yLinha);
    };

    desenharLinha(cy + 36 * esc, '#22c55e', '▲', tr('jogar.entra', 'Entra'), sub.entraNum, sub.entra);
    desenharLinha(cy + 56 * esc, '#ef4444', '▼', tr('jogar.sai', 'Sai'), sub.saiNum, sub.sai);
    ctx.restore();
  }

  function desenharOverlaysExtras(ctx, dim, st, esc) {
    desenharBadgeAcrescimo(ctx, dim, st, esc);
    desenharPlacaSub(ctx, dim, st, esc);
  }

  window.JogarEventos = { criar, desenharOverlaysExtras };
})();
