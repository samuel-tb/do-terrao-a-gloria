// ===== CAMPO ANIMADO (canvas, visto de cima) =====
// Encena uma partida já decidida: os lances têm minuto marcado e a bola chega ao gol na hora certa.
// Usa física/colisão e IA tática de campo-fisica.js para evitar sobreposição e passes sem sentido.

function coresSelecao(id) {
  if (!id) return null;
  if (!SELECOES[id]) {
    const conv = typeof selecaoConvidada === 'function' ? selecaoConvidada(id) : null;
    return conv ? { c1: conv.c1, c2: conv.c2 } : null;
  }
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
function corGoleiro(cores, lado) {
  const dist = (a, b) => { const x = hexParaRgb(a), y = hexParaRgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  const paleta = lado === 0 ? ['#f2a33a', '#35d0ba', '#e868b8', '#c8e64c'] : ['#35d0ba', '#e868b8', '#f2a33a', '#7da8ff'];
  const escolhida = paleta.find(cor => cores.every(t => dist(cor, t.fundo) > 125)) || paleta[0];
  return { fundo: escolhida, txt: contraste(escolhida) };
}

function criarCampo(canvas, cfg) {
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height, MX = W * 0.045, MY = H * 0.05, CW = W - MX * 2, CH = H - MY * 2;
  const px = x => MX + x * CW, py = y => MY + y * CH, dif = cfg.dif || 0;
  const acaso = (a, b) => a + Math.random() * (b - a);
  const coresGol = [corGoleiro(cfg.cores, 0), corGoleiro(cfg.cores, 1)];

  let relogio = 0, tempo = cfg.min >= 45 ? 2 : 1;
  let dono = null, voo = null, cron = 1.0, fase = 0, festa = 0, pausaRepor = 0, imuneDesarme = 0, ator = null;
  let i = cfg.lances.findIndex(l => l.m > cfg.min);
  if (i < 0) i = cfg.lances.length;
  const bola = { x: 0.5, y: 0.5, z: 0, vx: 0, vy: 0, rastro: [] };

  const paraDireita = lado => (lado === 0) === (tempo === 1);
  const paraCampo = (lado, x, y) => (paraDireita(lado) ? [x, y] : [1 - x, 1 - y]);
  const times = [0, 1].map(lado => FORMACAO.map(([x, y], k) => ({
    lado, k, x, y, vx: 0, vy: 0, dirX: lado ? -1 : 1, dirY: 0, fase: Math.random() * 6.3
  })));
  const todos = times.flat();
  const jogador = d => times[d.lado][d.k];
  const souEu = p => p.lado === 0 && cfg.jogou && p.k === cfg.vaga && cfg.minuto() >= cfg.entrou;

  function saida(lado) {
    posicionarSaidaCampo(times, lado, paraCampo);
    dono = { lado, k: 9 }; voo = null; fase = 0; festa = 0; ator = null; cron = 0.85; imuneDesarme = 1.0; pausaRepor = 0;
    Object.assign(bola, { x: 0.5, y: 0.5, z: 0, vx: 0, vy: 0, rastro: [] });
  }

  function passar(alvo, dur, ponto = null, opts = {}) {
    const dAlvo = ponto ? distMetrica(bola.x, bola.y, ponto[0], ponto[1]) : distMetrica(bola.x, bola.y, jogador(alvo).x, jogador(alvo).y);
    voo = {
      x: bola.x, y: bola.y, t: 0, dur: Math.max(0.06, dur), alvo, ponto,
      alto: opts.alto ?? (dAlvo > 0.30 && !opts.chute),
      chute: !!opts.chute,
      deLado: dono?.lado ?? opts.deLado ?? null,
      lead: opts.lead || null
    };
    dono = null;
    if (opts.chute) bola.rastro = [];
  }

  // toque de bola comum entre um lance e outro (sem recuar na cara do gol nem dar passe pro rival)
  function decidirPasse() {
    const p = jogador(dono), colegas = times[dono.lado], rivais = times[1 - dono.lado];
    const [px] = paraCampo(p.lado, p.x, p.y);
    const { pressao } = pressaoFrontal(p, rivais, paraCampo);
    const escolha = escolherPasse(p, colegas, rivais, paraCampo, souEu, dif);

    if (!escolha) {
      // sem opção limpa (ex.: atacando sem recuar): segue conduzindo e deixa a marcação disputar fisicamente
      cron = px > 0.68 ? acaso(0.35, 0.7) : acaso(0.45, 0.9);
      return;
    }
    const { q, d } = escolha;
    const dur = tempoPasse(d);
    // passe adiantado no espaço (lead) se o receptor estiver se movendo
    const leadX = limitar(q.x + q.vx * dur * 0.42, 0.04, 0.96);
    const leadY = limitar(q.y + q.vy * dur * 0.42, 0.05, 0.95);
    passar({ lado: dono.lado, k: q.k }, dur, null, {
      alto: d > 0.32,
      deLado: dono.lado,
      lead: [leadX - q.x, leadY - q.y]
    });
    cron = pressao > 0.45 ? acaso(0.45, 0.85) : acaso(0.65, 1.35);
  }

  // desarme físico e interceptação de passe em voo (troca de posse orgânica)
  function checarDisputas(dt) {
    if (imuneDesarme > 0) imuneDesarme = Math.max(0, imuneDesarme - dt);
    const travadoParaLance = fase >= 2 || (fase === 1 && ator && dono && dono.lado === ator.lado);

    // 1. interceptação de passe comum no meio do caminho
    if (voo && !voo.chute && !fase && voo.t > 0.10 && voo.t < voo.dur * 0.88 && (!voo.alto || bola.z < 0.013)) {
      const ladoAtaque = voo.deLado ?? voo.alvo?.lado;
      if (ladoAtaque !== null && ladoAtaque !== undefined) {
        const raioInt = RAIO_JOG * (1.48 - viesForca(ladoAtaque, dif) * 0.34);
        for (const r of times[1 - ladoAtaque]) {
          if (r.k === 0) continue;
          if (distMetrica(r.x, r.y, bola.x, bola.y) < raioInt) {
            dono = { lado: r.lado, k: r.k }; voo = null; cron = acaso(0.55, 1.15); imuneDesarme = 0.7;
            return;
          }
        }
      }
    }

    // 2. desarme físico no portador da bola
    if (!dono || dono.k === 0 || imuneDesarme > 0 || travadoParaLance) return;
    const p = jogador(dono), rivais = times[1 - dono.lado];
    const [px] = paraCampo(p.lado, p.x, p.y);
    const querRoubarParaLance = fase === 1 && ator && ator.lado !== dono.lado;

    for (const r of rivais) {
      if (r.k === 0) continue;
      const d = distMetrica(r.x, r.y, bola.x, bola.y);
      if (d > MIN_SEP * 1.38) continue;
      // chance cresce perto da área adversária e varia conforme a diferença de OVR entre os times
      const taxa = taxaDisputaCampo(dono.lado, px, dif, querRoubarParaLance);
      if (Math.random() < dt * taxa) {
        dono = { lado: r.lado, k: r.k }; voo = null; cron = acaso(0.45, 0.9); imuneDesarme = 1.05;
        return;
      }
    }
  }

  // escolhe atores e geometria do lance sem nunca mandar o atacante recuar na cara do gol
  function prepararLance(l, resta) {
    if (festa > 0) { if (resta > 2.8) return false; festa = 0; saida(l.lado); }
    pausaRepor = 0;
    const eu = l.eu && l.lado === 0;
    const excluiEu = k => cfg.jogou && l.lado === 0 && k === cfg.vaga;
    const livresFin = [7, 8, 9, 10].filter(k => !excluiEu(k));
    // prefere quem já está mais adiantado no ataque se não for gol do usuário
    let final = eu ? cfg.vaga : livresFin.slice().sort((a, b) =>
      paraCampo(l.lado, times[l.lado][b].x, 0.5)[0] - paraCampo(l.lado, times[l.lado][a].x, 0.5)[0]
    )[Math.random() < 0.65 ? 0 : Math.floor(Math.random() * livresFin.length)];

    const pFin = times[l.lado][final];
    const [finX, finY] = paraCampo(l.lado, pFin.x, pFin.y);
    // jogada individual se o finalizador já tem a bola lá na frente e não precisa de assistência do usuário
    const direto = !l.assEu && dono && dono.lado === l.lado && dono.k === final && finX >= 0.54;

    const outrosPas = [6, 7, 8, 10].filter(k => k !== final && !excluiEu(k));
    const jaTem = dono && dono.lado === l.lado && dono.k !== final && dono.k !== 0 && !excluiEu(dono.k) ? dono.k : null;
    const passe = l.assEu ? cfg.vaga : jaTem || outrosPas.slice().sort((a, b) =>
      distEnt(times[l.lado][a], bola) - distEnt(times[l.lado][b], bola)
    )[0];

    const pPas = times[l.lado][passe];
    const [pasX, pasY] = paraCampo(l.lado, pPas.x, pPas.y);
    const lateral = pasY < 0.5 ? -1 : 1;
    // o armador NUNCA recua: avança de onde está até a zona de assistência (ou linha de fundo se já entrou)
    const pxAlvo = limitar(Math.max(pasX + 0.02, 0.58), 0.58, Math.max(0.76, Math.min(0.86, pasX + 0.02)));
    const pyAlvo = limitar(0.5 + lateral * acaso(0.18, 0.30), 0.14, 0.86);
    // o finalizador sempre recebe à frente (ou na diagonal da grande área) para bater pro gol
    const fxAlvo = direto
      ? limitar(Math.max(finX + 0.07, 0.79), 0.79, 0.89)
      : limitar(Math.max(pxAlvo + 0.04, acaso(0.79, 0.87)), 0.79, 0.89);
    const fyAlvo = direto
      ? limitar(finY + (0.5 - finY) * 0.45, 0.32, 0.68)
      : limitar(0.5 - lateral * acaso(0.03, 0.14), 0.32, 0.68);

    const canto = Math.random() < 0.5 ? -1 : 1;
    const alvo = l.t === 'gol'
      ? [1.022, 0.5 + canto * acaso(0.028, 0.046)]
      : l.t === 'defesa'
        ? [0.972, 0.5 + canto * acaso(0.025, 0.045)]
        : [1.035, 0.5 + canto * acaso(0.085, 0.145)];

    ator = { lado: l.lado, final, passe, direto, px: pxAlvo, py: pyAlvo, fx: fxAlvo, fy: fyAlvo, alvo, contrape: Math.random() < 0.45 };
    fase = direto ? 2 : 1;
    return true;
  }

  // conduz o lance ensaiado até o minuto exato: 1 = recuperação/armação, 2 = último passe, 3 = chute
  function conduzirLance(l, resta) {
    if (fase === 0 && !prepararLance(l, resta)) return;

    if (fase === 1) {
      const pPas = times[l.lado][ator.passe];
      // se o time do lance já tem a bola com outro jogador, toca para o armador (ou se o rival está enrolando e o tempo apertou, intercepta)
      if (!voo && dono) {
        if (dono.lado === l.lado && dono.k !== ator.passe) {
          const d = distEnt(jogador(dono), pPas);
          passar({ lado: l.lado, k: ator.passe }, Math.min(tempoPasse(d), Math.max(0.2, resta * 0.28)), null, { deLado: l.lado });
        } else if (dono.lado !== l.lado && resta < 3.4) {
          // janela de segurança: o marcador mais perto do time do lance dá o bote rápido e lança o armador
          const rec = rivalMaisPerto(times[l.lado], bola.x, bola.y);
          const d = distEnt(rec, pPas);
          dono = { lado: l.lado, k: rec.k };
          if (rec.k !== ator.passe) passar({ lado: l.lado, k: ator.passe }, Math.min(tempoPasse(d), Math.max(0.2, resta * 0.25)), null, { deLado: l.lado });
        }
      }
      // na hora certa, dispara o passe decisivo para o finalizador (somente quando a bola não está em voo!)
      const pFin = times[l.lado][ator.final];
      const [fxC, fyC] = paraCampo(l.lado, ator.fx, ator.fy);
      const [axC, ayC] = paraCampo(l.lado, ...ator.alvo);
      const durChute = limitar(distMetrica(fxC, fyC, axC, ayC) / VEL_CHUTE, 0.16, 0.42);
      const durPasse = tempoPasse(distMetrica(bola.x, bola.y, pFin.x, pFin.y));
      const pronto = !voo && dono && dono.lado === l.lado;
      if ((pronto && resta <= durPasse + SEG_DOMINIO + durChute) || resta <= Math.max(0.55, durChute + 0.35)) {
        fase = 2;
        if (!dono || dono.lado !== l.lado || dono.k !== ator.final) {
          const dur = limitar(Math.min(durPasse, resta - durChute - 0.12), 0.14, 0.65);
          passar({ lado: l.lado, k: ator.final }, dur, null, { deLado: l.lado, lead: [(fxC - pFin.x) * 0.35, (fyC - pFin.y) * 0.35] });
        }
      }
    }

    if (fase === 2) {
      const [axC, ayC] = paraCampo(l.lado, ...ator.alvo);
      const durChute = limitar(distMetrica(bola.x, bola.y, axC, ayC) / VEL_CHUTE, 0.14, 0.45);
      const comFinalizador = !voo && dono && dono.lado === l.lado && dono.k === ator.final;
      // só dispara o chute quando o finalizador realmente dominou (ou emergência final para bater no relógio)
      if ((comFinalizador && resta <= durChute + 0.04) || resta <= Math.min(0.24, durChute)) {
        fase = 3;
        passar(null, Math.max(0.08, resta), [axC, ayC], { chute: true, alto: false, deLado: l.lado });
      }
    }

    if (resta > 0) return;
    i++; fase = 0; voo = null;
    const [axC, ayC] = paraCampo(l.lado, ...ator.alvo);
    bola.x = axC; bola.y = ayC; bola.z = 0;
    if (l.t === 'gol') {
      festa = 2.6; dono = null;
      bola.vx = (paraDireita(l.lado) ? 0.04 : -0.04); bola.vy = 0;
    } else {
      ator = null;
      dono = { lado: 1 - l.lado, k: 0 };
      pausaRepor = l.t === 'defesa' ? 0.75 : 0.55;
      cron = 1.05; imuneDesarme = 1.1;
    }
    cfg.aoLance?.(l);
  }

  function atualizarBola(dt) {
    if (voo) {
      voo.t += dt;
      const u = Math.min(1, voo.t / voo.dur);
      // passe rasteiro desacelera suavemente; chute mantém força constante
      const a = voo.chute ? u : 1 - Math.pow(1 - u, 1.35);
      let dx, dy;
      if (voo.ponto) { [dx, dy] = voo.ponto; }
      else {
        const q = jogador(voo.alvo);
        const lx = voo.lead ? voo.lead[0] * (1 - u) : 0;
        const ly = voo.lead ? voo.lead[1] * (1 - u) : 0;
        dx = limitar(q.x + lx, 0.02, 0.98); dy = limitar(q.y + ly, 0.03, 0.97);
      }
      bola.x = voo.x + (dx - voo.x) * a;
      bola.y = voo.y + (dy - voo.y) * a;
      bola.z = voo.alto ? Math.sin(u * Math.PI) * 0.032 : 0;
      if (voo.chute) {
        bola.rastro.push({ x: bola.x, y: bola.y });
        if (bola.rastro.length > 7) bola.rastro.shift();
      }
      if (u >= 1) { if (voo.alvo) dono = voo.alvo; voo = null; }
      return;
    }
    if (bola.rastro.length) bola.rastro.shift();
    if (dono) {
      const p = jogador(dono);
      const distPe = RAIO_JOG + 0.0075;
      const bxAlvo = limitar(p.x + p.dirX * distPe, 0.015, 0.985);
      const byAlvo = limitar(p.y + (p.dirY * distPe) / ASP_CAMPO, 0.025, 0.975);
      bola.x += (bxAlvo - bola.x) * Math.min(1, dt * 16);
      bola.y += (byAlvo - bola.y) * Math.min(1, dt * 16);
      bola.z = 0;
    } else if (festa > 0) {
      // bola desacelera suavemente no fundo da rede após o gol
      bola.x = limitar(bola.x + bola.vx * dt, -0.024, 1.024);
      bola.vx *= Math.pow(0.08, dt);
    }
  }

  function mover(dt) {
    const comBola = dono?.lado ?? voo?.alvo?.lado ?? ator?.lado ?? 0;
    const marcador = dono && dono.k !== 0 ? rivalMaisPerto(times[1 - dono.lado], bola.x, bola.y) : null;
    const cobertura = dono && dono.k !== 0 && marcador ? rivalMaisPerto(times[1 - dono.lado], bola.x, bola.y, marcador.k) : null;

    for (const p of todos) {
      const [bx, by] = paraCampo(p.lado, bola.x, bola.y);
      let { x, y, vel, pressa } = alvoTaticoBase(p, bx, by, comBola, relogio, dif);
      let alvoTela = null;

      // movimentação durante um lance ensaiado
      if (ator && fase) {
        if (p.lado === ator.lado) {
          if (p.k === ator.passe && !ator.direto) {
            if (fase === 1 && dono && dono.lado === p.lado && dono.k === p.k) {
              const [pxA] = paraCampo(p.lado, p.x, p.y);
              if (Math.abs(ator.px - pxA) < 0.04) ator.px = Math.min(0.85, ator.px + dt * 0.045);
            }
            x = ator.px; y = ator.py; vel = 0.16; pressa = 4.6;
          }
          else if (p.k === ator.final) { x = ator.fx; y = ator.fy; vel = fase === 1 ? 0.19 : 0.24; pressa = 6.2; }
          else if (fase === 1 && dono && dono.lado !== ator.lado && p === rivalMaisPerto(times[ator.lado], bola.x, bola.y)) {
            // acelera para desarmar o rival e iniciar o lance sem teletransporte
            alvoTela = [bola.x, bola.y]; vel = 0.21; pressa = 6.5;
          }
        } else if (fase === 3 && p.k === 0) {
          // goleiro defensor reage ao chute: encaixa na defesa, falha/contrapé no gol
          const desvio = 0.5 - ator.alvo[1];
          const tipo = cfg.lances[i]?.t;
          x = 0.024;
          y = tipo === 'defesa' ? 0.5 + desvio : tipo === 'gol' ? 0.5 + desvio * (ator.contrape ? -0.55 : 0.42) : 0.5 + desvio * 0.7;
          vel = 0.36; pressa = 13;
        }
      }

      // comemoração espalhada em arco (sem amontoar jogadores uns dentro dos outros)
      if (festa > 0 && ator && p.lado === ator.lado && p.k !== 0) {
        if (p.k === ator.final) {
          x = 0.89; y = 0.16; vel = 0.15; pressa = 4.5;
        } else if ([7, 8, 9, 10, 6].includes(p.k)) {
          const idx = [6, 7, 8, 9, 10].indexOf(p.k);
          const ang = -0.5 + idx * 0.62;
          x = limitar(0.89 - Math.cos(ang) * 0.075, 0.72, 0.94);
          y = limitar(0.16 + Math.sin(ang) * 0.11 + 0.04, 0.08, 0.42);
          vel = 0.135; pressa = 3.5;
        }
      }

      let [cx, cy] = alvoTela || paraCampo(p.lado, x, y);

      // portador conduz a bola buscando espaço livre à frente (e corta pro meio se estiver na linha lateral)
      if (dono && p.lado === dono.lado && p.k === dono.k && !fase && p.k !== 0) {
        const [pxQ, pyQ] = paraCampo(p.lado, p.x, p.y);
        const { pressao, bloqueioY } = pressaoFrontal(p, times[1 - p.lado], paraCampo);
        const avancoX = pxQ < 0.74 ? 0.095 : 0.04;
        const cortaCentro = (pyQ < 0.16 ? 0.06 : pyQ > 0.84 ? -0.06 : 0) + bloqueioY * 0.055;
        [cx, cy] = paraCampo(p.lado, limitar(pxQ + avancoX, 0.08, 0.82), limitar(pyQ + cortaCentro, 0.08, 0.92));
        vel = (pressao > 0.4 ? 0.105 : 0.125) * (1 + viesForca(p.lado, dif) * 0.08); pressa = 3.8;
      }

      // marcador fecha o lado do gol (à distância segura, sem atravessar o portador)
      if (p === marcador && !fase && dono) {
        const avDono = paraDireita(dono.lado) ? 1 : -1;
        cx = limitar(bola.x + avDono * (MIN_SEP * 1.12), 0.05, 0.95);
        cy = limitar(bola.y + (0.5 - bola.y) * 0.08, 0.05, 0.95);
        vel = 0.132 * (1 + viesForca(p.lado, dif) * 0.07); pressa = 4.4;
      } else if (p === cobertura && !fase && dono) {
        const [dpx] = paraCampo(dono.lado, bola.x, bola.y);
        if (dpx > 0.62) {
          const avDono = paraDireita(dono.lado) ? 1 : -1;
          cx = limitar(bola.x + avDono * 0.085, 0.06, 0.94);
          cy = limitar(bola.y + (0.5 - bola.y) * 0.35, 0.1, 0.9);
          vel = 0.135; pressa = 3.6;
        }
      }

      // aplica desvio suave contra outros jogadores antes de integrar
      const [sx, sy] = calcularDesvio(p, cx, cy, todos);
      const tx = cx + sx, ty = cy + sy;
      const dx = tx - p.x, dy = (ty - p.y) * ASP_CAMPO, d = Math.hypot(dx, dy) || 1;
      const v = Math.min(vel, d * pressa), k = Math.min(1, dt * (pressa > 10 ? 18 : 6.2));
      p.vx += ((dx / d) * v - p.vx) * k;
      p.vy += (((dy / d) * v) / ASP_CAMPO - p.vy) * k;
      p.x += p.vx * dt; p.y += p.vy * dt;

      // atualiza direção de olhar/condução suave
      const spd = Math.hypot(p.vx, p.vy * ASP_CAMPO);
      if (spd > 0.015) {
        const ndx = p.vx / spd, ndy = (p.vy * ASP_CAMPO) / spd;
        p.dirX += (ndx - p.dirX) * Math.min(1, dt * 10);
        p.dirY += (ndy - p.dirY) * Math.min(1, dt * 10);
      } else {
        const padX = paraDireita(p.lado) ? 1 : -1;
        p.dirX += (padX - p.dirX) * Math.min(1, dt * 5);
        p.dirY *= Math.pow(0.05, dt);
      }
      const norm = Math.hypot(p.dirX, p.dirY) || 1;
      p.dirX /= norm; p.dirY /= norm;
    }

    // colisão rígida: nenhum jogador passa por dentro de outro
    resolverColisoesCampo(todos);
  }

  function passoSub(dt, minuto, segMin) {
    relogio += dt;
    if (tempo === 1 && minuto >= 45) { tempo = 2; festa = 0; saida(1); }
    const l = cfg.lances[i], resta = l ? (l.m - minuto) * segMin : Infinity;
    if (festa > 0) { festa = Math.max(0, festa - dt); if (festa === 0) saida(ator ? 1 - ator.lado : 0); }
    if (pausaRepor > 0) pausaRepor = Math.max(0, pausaRepor - dt);

    if (l && resta <= SEG_LANCE) conduzirLance(l, resta);
    else if (dono && festa <= 0 && pausaRepor <= 0) {
      // sob pressão próxima do marcador, o portador toca mais rápido em vez de esperar o bote
      const pDono = jogador(dono);
      const { pressao } = dono.k ? pressaoFrontal(pDono, times[1 - dono.lado], paraCampo) : { pressao: 0 };
      cron -= dt * (pressao > 0.45 ? 1.85 : 1);
      if (cron <= 0) decidirPasse();
    } else if (!dono && !voo && festa <= 0 && !fase) {
      // salvaguarda: se a bola ficar solta sem dono nem voo, o jogador mais próximo assume
      const perto = rivalMaisPerto(todos, bola.x, bola.y);
      dono = { lado: perto.lado, k: perto.k }; cron = 0.45;
    }

    atualizarBola(dt);
    mover(dt);
    checarDisputas(dt);
  }

  // divide dt grande em substeps curtos para manter colisão e física estáveis em qualquer FPS
  function passo(dt, minuto, segMin) {
    const passos = Math.max(1, Math.ceil(dt / 0.025));
    const sub = dt / passos;
    for (let s = 0; s < passos; s++) passoSub(sub, minuto - (dt - sub * (s + 1)) / segMin, segMin);
  }

  function gramado() {
    for (let f = 0; f < 12; f++) { ctx.fillStyle = f % 2 ? '#24803f' : '#1f7539'; ctx.fillRect(f * W / 12, 0, W / 12 + 1, H); }
    ctx.strokeStyle = 'rgba(255,255,255,.82)'; ctx.lineWidth = 2.4;
    ctx.strokeRect(MX, MY, CW, CH);
    ctx.beginPath(); ctx.moveTo(W / 2, MY); ctx.lineTo(W / 2, H - MY); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, H / 2, CH * 0.135, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 3.2, 0, Math.PI * 2); ctx.fill();
    for (const s of [0, 1]) {
      const cx = (x, w) => (s ? px(1) - x - w : px(0) + x);
      const penX = s ? px(1) - CW * 0.105 : px(0) + CW * 0.105;
      ctx.strokeRect(cx(0, CW * 0.157), py(0.204), CW * 0.157, CH * 0.592);
      ctx.strokeRect(cx(0, CW * 0.052), py(0.365), CW * 0.052, CH * 0.27);
      // marca do pênalti e meia-lua da grande área
      ctx.beginPath(); ctx.arc(penX, H / 2, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(penX, H / 2, CH * 0.135, s ? Math.PI - 0.65 : -0.65, s ? Math.PI + 0.65 : 0.65); ctx.stroke();
      // balizas com rede suave
      ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.fillRect(cx(-MX * 0.62, MX * 0.62), py(0.444), MX * 0.62, CH * 0.112);
      ctx.strokeRect(cx(-MX * 0.62, MX * 0.62), py(0.444), MX * 0.62, CH * 0.112);
      ctx.fillStyle = 'rgba(255,255,255,.85)';
    }
  }

  function desenharCampo() {
    gramado();
    const R = W * 0.0145;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const p of todos.slice().sort((a, b) => a.y - b.y)) {
      const x = px(p.x), y = py(p.y), cor = cfg.cores[p.lado], golCor = coresGol[p.lado], eu = souEu(p);
      const temBola = dono && dono.lado === p.lado && dono.k === p.k;
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + 2, y + R * 0.82, R * 0.96, R * 0.48, 0, 0, Math.PI * 2); ctx.fill();
      if (temBola && !eu) {
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, R * 1.28, 0, Math.PI * 2); ctx.stroke();
      }
      if (eu) {
        ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(x, y, R * 1.52 + Math.sin(relogio * 4) * 1.4, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = p.k ? cor.fundo : golCor.fundo; ctx.strokeStyle = p.k ? cor.borda : '#14171a'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = p.k ? cor.txt : golCor.txt; ctx.font = `700 ${R * 1.04}px sans-serif`; ctx.fillText(NUM_CAMISA[p.k], x, y + 1);
      if (eu) {
        ctx.font = `700 ${R * 1.15}px sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.78)';
        const ny = y < H * 0.12 ? y + R * 2.7 : y - R * 2.5;
        ctx.strokeText(cfg.nome, x, ny); ctx.fillStyle = '#ffd84a'; ctx.fillText(cfg.nome, x, ny);
      }
    }
    // rastro sutil no chute forte
    if (bola.rastro.length > 1) {
      for (let r = 0; r < bola.rastro.length; r++) {
        const pt = bola.rastro[r], frac = (r + 1) / bola.rastro.length;
        ctx.fillStyle = `rgba(255,255,255,${(frac * 0.32).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(px(pt.x), py(pt.y), W * 0.0048 * frac, 0, Math.PI * 2); ctx.fill();
      }
    }
    const bx = px(bola.x), by = py(bola.y), rb = W * 0.0062, alt = bola.z * H;
    ctx.fillStyle = `rgba(0,0,0,${Math.max(0.14, 0.36 - bola.z * 5).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(bx + 1.5 + alt * 0.25, by + 3 + alt * 0.15, rb * (1 + bola.z * 3), rb * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#14171a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(bx, by - alt, rb * (1 + bola.z * 7.5), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  saida(tempo === 1 ? 0 : 1);
  return { passo, desenhar: desenharCampo, estado: () => ({ bola: { ...bola }, fase, tempo, i, dono, times }) };
}
