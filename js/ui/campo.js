// ===== CAMPO ANIMADO (canvas, visto de cima) =====
// Encena uma partida já decidida usando física/IA de campo-fisica.js.

function criarCampo(canvas, cfg) {
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height, MX = W * 0.045, MY = H * 0.05, CW = W - MX * 2, CH = H - MY * 2;
  const px = x => MX + x * CW, py = y => MY + y * CH, dif = cfg.dif || 0;
  const acaso = (a, b) => a + Math.random() * (b - a);
  const coresGol = [corGoleiro(cfg.cores, 0), corGoleiro(cfg.cores, 1)];
  const PELES = ['#f2c9a0', '#e0a97c', '#c68652', '#8d5524', '#6b3e1b'], CABELOS = ['#1a1412', '#3b2618', '#6b4a2b', '#c29b4a', '#111111'];
  const ehTipoImp = t => t === 'impedimento' || t === 'gol_anulado';

  let relogio = 0, tempo = cfg.min >= 45 ? 2 : 1, contagem = null;
  let dono = null, voo = null, cron = 1.0, fase = 0, festa = 0, pausaRepor = 0, imuneDesarme = 0, ator = null, impedimento = null;
  let i = cfg.lances.findIndex(l => l.m > cfg.min);
  if (i < 0) i = cfg.lances.length;
  const bola = { x: 0.5, y: 0.5, z: 0, vx: 0, vy: 0, rastro: [] };
  const paraDireita = lado => (lado === 0) === (tempo === 1);
  const paraCampo = (lado, x, y) => (paraDireita(lado) ? [x, y] : [1 - x, 1 - y]);
  const dim = { W, H, MX, MY, CW, CH, px, py }, env = criarAmbienteCampo(dim, cfg, paraDireita(0) ? 1 : -1);
  const escTime = lado => (lado ? cfg.escalacao?.adversario : cfg.escalacao) || null;
  const numSlot = (lado, k) => { const l = lado ? cfg.titularesAdv : cfg.titularesMeu, t = Array.isArray(l) && (l.find(a => a && a.slot === k) || l[k]); return Number(t?.num) > 0 ? Number(t.num) : (!lado && cfg.camisa && k !== cfg.vaga && NUM_CAMISA[k] === cfg.camisa ? (NUM_CAMISA[cfg.vaga] || 19) : NUM_CAMISA[k]); };
  const nomeSlot = (lado, k) => { const l = lado ? cfg.titularesAdv : cfg.titularesMeu, t = Array.isArray(l) && (l.find(a => a && a.slot === k) || l[k]); return t?.nome || ''; };
  const times = [0, 1].map(lado => FORMACAO.map(([x, y], k) => ({
    id: lado * 11 + k + 1, lado, k, numero: numSlot(lado, k), numBase: numSlot(lado, k), nome: nomeSlot(lado, k), ehGol: k === 0, x, y, vx: 0, vy: 0, dirX: lado ? -1 : 1, dirY: 0,
    fase: Math.random() * 6.3, faseCorrida: k * 0.7, chuteT: 0, mergulhoT: 0, mergulhoDur: 0.52, mergulhoDirY: 0,
    corCamisa: k ? cfg.cores[lado].fundo : coresGol[lado].fundo, corCalcao: lado === 0 ? '#f4f6f9' : '#1b2028',
    corPele: PELES[(lado * 13 + k * 7) % 5], corCabelo: CABELOS[((lado * 13 + k * 7) % 5 + lado * 2) % 5]
  })));
  const todos = times.flat(), jogador = d => times[d.lado][d.k];
  const souEu = p => p.lado === 0 && cfg.jogou && p.k === cfg.vaga && cfg.minuto() >= cfg.entrou && !(cfg.saiu && cfg.minuto() >= cfg.saiu);
  let ultSubSig = '';
  function sincronizarSubsCampo(minuto) {
    if (typeof jogadoresEmCampoNoMinuto !== 'function' || !cfg.escalacao) return;
    const m = Math.floor(Number(minuto) || 0);
    const sig = `${(cfg.escalacao.subs || []).filter(s => s.min <= m).length}-${(cfg.escalacao.adversario?.subs || []).filter(s => s.min <= m).length}`;
    if (sig === ultSubSig) return;
    ultSubSig = sig;
    for (const lado of [0, 1]) {
      for (const a of jogadoresEmCampoNoMinuto(escTime(lado), m)) {
        const p = times[lado][a.slot];
        if (!p) continue;
        if (a.num > 0) { p.numBase = a.num; p.numero = a.num; }
        if (a.nome) p.nome = a.nome;
      }
    }
  }

  function saida(lado, semApito = false, espera = 0) {
    const pos = () => posicionarSaidaCampo(times, lado, paraCampo);
    contagem = typeof iniciarContagemCampo === 'function' && !(cfg.semContagem && relogio === 0) ? iniciarContagemCampo(todos, pos, espera, relogio === 0) : (pos(), null);
    for (const p of todos) { p.chuteT = 0; p.mergulhoT = 0; }
    dono = { lado, k: 9 }; voo = null; fase = 0; festa = 0; ator = null; impedimento = null; cron = 0.85; imuneDesarme = 1.0; pausaRepor = 0;
    Object.assign(bola, { x: 0.5, y: 0.5, z: 0, vx: 0, vy: 0, rastro: [] }); encerrarVarCampo(env); if (!semApito && !contagem && relogio > 0) somCampo('apito', 'curto');
  }

  function encerrarImpedimento() {
    if (!impedimento) return;
    const ladoDef = 1 - impedimento.lado;
    const cobr = times[ladoDef][impedimento.cobradorK] || rivalMaisPerto(times[ladoDef], impedimento.posCobranca[0], impedimento.posCobranca[1]);
    dono = { lado: ladoDef, k: cobr.k }; voo = null;
    Object.assign(bola, { x: limitar(cobr.x, 0.03, 0.97), y: limitar(cobr.y, 0.04, 0.96), z: 0, vx: 0, vy: 0, rastro: [] });
    pausaRepor = 0.25; cron = 0.72; imuneDesarme = 1.15; impedimento = null; encerrarVarCampo(env);
  }

  function passar(alvo, dur, ponto = null, opts = {}) {
    if (dono) jogador(dono).chuteT = opts.chute ? 0.28 : 0.20;
    const dAlvo = ponto ? distMetrica(bola.x, bola.y, ponto[0], ponto[1]) : distMetrica(bola.x, bola.y, jogador(alvo).x, jogador(alvo).y);
    voo = {
      x: bola.x, y: bola.y, t: 0, dur: Math.max(0.06, dur), alvo, ponto,
      alto: opts.alto ?? (dAlvo > 0.30 && !opts.chute),
      chute: !!opts.chute,
      deLado: dono?.lado ?? opts.deLado ?? null,
      lead: opts.lead || null
    };
    dono = null;
    if (opts.chute) { bola.rastro = []; somCampo('chute', true); }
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
    const { q, d } = escolha, v = viesForca(dono.lado, dif);
    const dur = tempoPasse(d, v);
    // passe adiantado no espaço (lead) se o receptor estiver se movendo
    const leadX = limitar(q.x + q.vx * dur * (0.42 + v * 0.15), 0.04, 0.96);
    const leadY = limitar(q.y + q.vy * dur * (0.42 + v * 0.15), 0.05, 0.95);
    passar({ lado: dono.lado, k: q.k }, dur, null, {
      alto: d > 0.32,
      deLado: dono.lado,
      lead: [leadX - q.x, leadY - q.y]
    });
    const rit = 1 - v * 0.25;
    cron = (pressao > 0.45 ? acaso(0.42, 0.80) : acaso(0.62, 1.28)) * rit;
  }

  // desarme físico e interceptação de passe em voo (troca de posse orgânica)
  function checarDisputas(dt) {
    if (imuneDesarme > 0) imuneDesarme = Math.max(0, imuneDesarme - dt);
    if (impedimento) return;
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

  function prepararLance(l, resta) {
    if (contagem) return false;
    if (festa > 0) { if (resta > 2.8) return false; festa = 0; saida(l.lado); if (contagem) return false; }
    if (impedimento) { if (resta > 2.8) return false; encerrarImpedimento(); }
    pausaRepor = 0; sincronizarSubsCampo(l.m);
    const ehImp = ehTipoImp(l.t), eu = l.eu && l.lado === 0, tm = times[l.lado];
    const excluiEu = k => cfg.jogou && l.lado === 0 && k === cfg.vaga;
    const acharSlot = (num, nome, slot) => {
      const p = (num > 0 && tm.find(q => q.k > 0 && q.numBase === num)) || (nome && tm.find(q => q.k > 0 && q.nome === nome)) || (slot > 0 && tm[slot]);
      return p ? p.k : null;
    };
    const livresFin = [7, 8, 9, 10].filter(k => !excluiEu(k));
    const slotAut = eu ? cfg.vaga : acharSlot(l.autorNum, l.autor, l.autorSlot);
    const final = slotAut != null ? slotAut : livresFin.slice().sort((a, b) =>
      paraCampo(l.lado, tm[b].x, 0.5)[0] - paraCampo(l.lado, tm[a].x, 0.5)[0]
    )[Math.random() < 0.65 ? 0 : Math.floor(Math.random() * livresFin.length)];
    const pFin = tm[final], [finX, finY] = paraCampo(l.lado, pFin.x, pFin.y);
    const direto = !ehImp && !l.assEu && !l.assist && dono && dono.lado === l.lado && dono.k === final && finX >= 0.54;
    const outrosPas = [6, 7, 8, 10, 5].filter(k => k !== final && !excluiEu(k));
    const slotAss = l.assEu ? cfg.vaga : acharSlot(l.assistNum, l.assist, l.assistSlot);
    const jaTem = dono && dono.lado === l.lado && dono.k !== final && dono.k !== 0 && !excluiEu(dono.k) ? dono.k : null;
    const passe = (slotAss != null && slotAss !== final) ? slotAss : (jaTem || outrosPas.slice().sort((a, b) => distEnt(tm[a], bola) - distEnt(tm[b], bola))[0]);

    const pPas = times[l.lado][passe], [pasX, pasY] = paraCampo(l.lado, pPas.x, pPas.y), lateral = pasY < 0.5 ? -1 : 1;
    const linhaImp = ehImp ? acaso(0.71, 0.76) : null;
    const pxAlvo = ehImp ? limitar(Math.min(linhaImp - 0.10, Math.max(0.50, pasX + 0.02)), 0.50, linhaImp - 0.08) : limitar(Math.max(pasX + 0.02, 0.58), 0.58, Math.max(0.76, Math.min(0.86, pasX + 0.02)));
    const pyAlvo = limitar(0.5 + lateral * acaso(0.18, 0.30), 0.14, 0.86);
    const fxAlvo = ehImp ? limitar(linhaImp + acaso(0.065, 0.105), 0.78, 0.89) : direto ? limitar(Math.max(finX + 0.07, 0.79), 0.79, 0.89) : limitar(Math.max(pxAlvo + 0.04, acaso(0.79, 0.87)), 0.79, 0.89);
    const fyAlvo = ehImp ? limitar(0.5 - lateral * acaso(0.04, 0.16), 0.28, 0.72) : direto ? limitar(finY + (0.5 - finY) * 0.45, 0.32, 0.68) : limitar(0.5 - lateral * acaso(0.03, 0.14), 0.32, 0.68);
    const canto = Math.random() < 0.5 ? -1 : 1;
    const alvo = (l.t === 'gol' || l.t === 'gol_anulado') ? [1.022, 0.5 + canto * acaso(0.028, 0.046)] : l.t === 'impedimento' ? [fxAlvo, fyAlvo] : l.t === 'defesa' ? [0.972, 0.5 + canto * acaso(0.025, 0.045)] : [1.035, 0.5 + canto * acaso(0.085, 0.145)];
    ator = { lado: l.lado, final, passe, direto, px: pxAlvo, py: pyAlvo, fx: fxAlvo, fy: fyAlvo, alvo, contrape: Math.random() < 0.45, impTipo: ehImp ? l.t : null, linhaImp, snapImp: null };
    fase = direto ? 2 : 1; return true;
  }

  // conduz o lance ensaiado até o minuto exato: 1 = recuperação/armação, 2 = último passe, 3 = chute
  function conduzirLance(l, resta) {
    if (fase === 0 && !prepararLance(l, resta)) return;
    const ehImpSimples = l.t === 'impedimento';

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
      const durChute = ehImpSimples ? 0 : limitar(distMetrica(fxC, fyC, axC, ayC) / VEL_CHUTE, 0.16, 0.42);
      const durPasse = tempoPasse(distMetrica(bola.x, bola.y, pFin.x, pFin.y));
      const pronto = !voo && dono && dono.lado === l.lado;
      const gatilho = ehImpSimples ? durPasse + 0.16 : durPasse + SEG_DOMINIO + durChute;
      const emerg = ehImpSimples ? 0.45 : Math.max(0.55, durChute + 0.35);
      if ((pronto && resta <= gatilho) || resta <= emerg) {
        fase = 2;
        if (ator.impTipo) ator.snapImp = registrarSnapshotImpedimento(times[1 - l.lado], pFin, l.lado, ator.linhaImp, paraCampo);
        if (!dono || dono.lado !== l.lado || dono.k !== ator.final) {
          const durLim = ehImpSimples ? Math.max(0.14, resta - 0.05) : Math.max(0.14, resta - durChute - 0.12);
          const dur = limitar(Math.min(durPasse, durLim), 0.14, 0.7);
          passar({ lado: l.lado, k: ator.final }, dur, null, { deLado: l.lado, lead: [(fxC - pFin.x) * 0.35, (fyC - pFin.y) * 0.35] });
        }
      }
    }

    if (fase === 2 && !ehImpSimples) {
      const [axC, ayC] = paraCampo(l.lado, ...ator.alvo);
      const durChute = limitar(distMetrica(bola.x, bola.y, axC, ayC) / VEL_CHUTE, 0.14, 0.45);
      const comFinalizador = !voo && dono && dono.lado === l.lado && dono.k === ator.final;
      // só dispara o chute quando o finalizador realmente dominou (ou emergência final para bater no relógio)
      if ((comFinalizador && resta <= durChute + 0.04) || resta <= Math.min(0.24, durChute)) {
        fase = 3;
        const gDef = times[1 - l.lado][0];
        if (gDef) { gDef.mergulhoDur = 0.52; gDef.mergulhoT = 0.52; gDef.mergulhoDirY = (ayC - gDef.y) >= 0 ? 1 : -1; }
        passar(null, Math.max(0.08, resta), [axC, ayC], { chute: true, alto: false, deLado: l.lado });
      }
    }

    if (resta > 0) return;
    if (typeof resolverAtletaEscalacao === 'function' && escTime(l.lado) && ator) {
      const pF = times[l.lado][ator.final], ehEuLance = !!(l.eu && !l.lado);
      const aRes = resolverAtletaEscalacao(escTime(l.lado), { num: ehEuLance ? (Number(cfg.camisa) || pF?.numBase) : pF?.numBase, nome: l.autor, slot: ator.final, min: l.m, ehUsuario: ehEuLance });
      if (aRes.nome) { l.autor = aRes.nome; if (aRes.num) l.autorNum = aRes.num; }
      if (l.assist || l.assistNum || l.assEu) {
        const pP = ator.passe != null && ator.passe !== ator.final ? times[l.lado][ator.passe] : null, ehAssEu = !!(l.assEu && !l.lado);
        const sRes = resolverAtletaEscalacao(escTime(l.lado), { num: ehAssEu ? (Number(cfg.camisa) || pP?.numBase) : pP?.numBase, nome: l.assist, slot: pP ? ator.passe : null, min: l.m, ehUsuario: ehAssEu, semFallback: true, exceto: l.autor });
        if (sRes.nome && sRes.nome !== l.autor) { l.assist = sRes.nome; if (sRes.num) l.assistNum = sRes.num; }
        else { l.assist = ''; l.assistNum = 0; }
      }
    }
    i++; fase = 0; voo = null;
    const [axC, ayC] = paraCampo(l.lado, ...ator.alvo);
    if (l.t === 'gol') {
      Object.assign(bola, { x: axC, y: ayC, z: 0, vx: paraDireita(l.lado) ? 0.04 : -0.04, vy: 0 });
      festa = 3.0; dono = null;
    } else if (ehTipoImp(l.t)) {
      const pFin = times[l.lado][ator.final], anulado = l.t === 'gol_anulado';
      const snap = ator.snapImp || registrarSnapshotImpedimento(times[1 - l.lado], pFin, l.lado, ator.linhaImp || 0.74, paraCampo);
      const posCobranca = anulado ? [snap.atacTelaX, snap.atacTelaY] : [limitar(pFin.x, 0.05, 0.95), limitar(pFin.y, 0.06, 0.94)];
      const cobr = rivalMaisPerto(times[1 - l.lado].slice(1, 5), posCobranca[0], posCobranca[1]);
      if (anulado) Object.assign(bola, { x: axC, y: ayC, z: 0, vx: paraDireita(l.lado) ? 0.04 : -0.04, vy: 0 });
      else Object.assign(bola, { x: posCobranca[0], y: posCobranca[1], z: 0, vx: 0, vy: 0 });
      dono = null; ator = null;
      const durImp = anulado ? 2.75 : 2.25;
      impedimento = { ...snap, t: durImp, dur: durImp, anulado, var: !!l.var, posCobranca, cobradorK: cobr.k };
    } else {
      Object.assign(bola, { x: axC, y: ayC, z: 0 }); ator = null;
      dono = { lado: 1 - l.lado, k: 0 }; pausaRepor = l.t === 'defesa' ? 0.75 : 0.55; cron = 1.05; imuneDesarme = 1.1;
    }
    acionarLanceAmbiente(env, l, { bola, imp: impedimento, dir: paraDireita(l.lado) ? 1 : -1 });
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
    } else if (festa > 0 || (impedimento && impedimento.anulado)) {
      if (impedimento && impedimento.anulado && impedimento.t <= 0.65) {
        // reposiciona a bola suavemente no ponto do tiro livre indireto para reiniciar o jogo
        bola.x += (impedimento.posCobranca[0] - bola.x) * Math.min(1, dt * 8);
        bola.y += (impedimento.posCobranca[1] - bola.y) * Math.min(1, dt * 8);
        bola.vx = 0; bola.vy = 0;
      } else {
        // bola desacelera suavemente no fundo da rede após o gol (ou gol anulado)
        bola.x = limitar(bola.x + bola.vx * dt, -0.024, 1.024);
        bola.vx *= Math.pow(0.08, dt);
      }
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
        } else if (ator.impTipo && fase === 1 && p.k >= 1 && p.k <= 4) {
          // linha defensiva segura posição adiantada para caracterizar a linha de impedimento
          x = limitar(1 - ator.linhaImp + (p.k === 1 || p.k === 4 ? 0.02 : 0), 0.20, 0.36);
          vel = 0.14; pressa = 4.2;
        } else if (fase === 3 && p.k === 0) {
          // goleiro defensor reage ao chute: encaixa na defesa, falha/contrapé no gol
          const desvio = 0.5 - ator.alvo[1];
          const tipo = cfg.lances[i]?.t;
          x = 0.024;
          y = tipo === 'defesa' ? 0.5 + desvio : (tipo === 'gol' || tipo === 'gol_anulado') ? 0.5 + desvio * (ator.contrape ? -0.55 : 0.42) : 0.5 + desvio * 0.7;
          vel = 0.36; pressa = 13;
        }
      }

      // parada da jogada após marcação do impedimento: cobrador vai até a bola e os demais desaceleram
      if (impedimento) {
        if (p.lado === 1 - impedimento.lado && p.k === impedimento.cobradorK) {
          alvoTela = impedimento.posCobranca; vel = 0.15; pressa = 4.6;
        } else {
          alvoTela = [p.x, p.y]; vel = 0.02; pressa = 2.0;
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
        vel = (pressao > 0.4 ? 0.105 : 0.125) * (1 + viesForca(p.lado, dif) * 0.15); pressa = 3.8 * (1 + viesForca(p.lado, dif) * 0.16);
      }

      // marcador fecha o lado do gol (à distância segura, sem atravessar o portador)
      if (p === marcador && !fase && dono) {
        const avDono = paraDireita(dono.lado) ? 1 : -1;
        cx = limitar(bola.x + avDono * (MIN_SEP * 1.12), 0.05, 0.95);
        cy = limitar(bola.y + (0.5 - bola.y) * 0.08, 0.05, 0.95);
        vel = 0.132 * (1 + viesForca(p.lado, dif) * 0.15); pressa = 4.4 * (1 + viesForca(p.lado, dif) * 0.16);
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

      // atualiza direção de olhar/condução suave e animações de corrida/chute/mergulho
      p.chuteT = Math.max(0, p.chuteT - dt);
      p.mergulhoT = Math.max(0, p.mergulhoT - dt);
      const spd = Math.hypot(p.vx, p.vy * ASP_CAMPO);
      if (spd > 0.015) {
        p.faseCorrida += spd * dt * 58;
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
    relogio += dt; sincronizarSubsCampo(minuto);
    if (tempo === 1 && minuto >= 45) { tempo = 2; festa = 0; impedimento = null; somCampo('apito', 'longo'); saida(1, true, 2.0); }
    // contagem 3..2..1: jogadores vão para a saída, bola parada e relógio congelado (partida.js)
    if (contagem) { env.ini = true; if (passoContagemCampo(contagem, todos, dt)) { contagem = null; somCampo('apito', 'curto'); } atualizarAmbienteCampo(env, dt, { ladoMeu: paraDireita(0) ? 1 : -1, bola, todos, souEu, minuto, impedimento }); return; }
    const l = cfg.lances[i], resta = l ? (l.m - minuto) * segMin : Infinity;
    if (festa > 0) { festa = Math.max(0, festa - dt); if (festa === 0) saida(ator ? 1 - ator.lado : 0); }
    if (impedimento) { impedimento.t = Math.max(0, impedimento.t - dt); if (impedimento.t === 0) encerrarImpedimento(); }
    if (pausaRepor > 0) pausaRepor = Math.max(0, pausaRepor - dt);

    if (l && resta <= SEG_LANCE) conduzirLance(l, resta);
    else if (dono && festa <= 0 && !impedimento && pausaRepor <= 0) {
      // sob pressão próxima do marcador, o portador toca mais rápido em vez de esperar o bote
      const pDono = jogador(dono);
      const { pressao } = dono.k ? pressaoFrontal(pDono, times[1 - dono.lado], paraCampo) : { pressao: 0 };
      cron -= dt * (pressao > 0.45 ? 1.85 : 1);
      if (cron <= 0) decidirPasse();
    } else if (!dono && !voo && festa <= 0 && !impedimento && !fase) {
      // salvaguarda: se a bola ficar solta sem dono nem voo, o jogador mais próximo assume
      const perto = rivalMaisPerto(todos, bola.x, bola.y);
      dono = { lado: perto.lado, k: perto.k }; cron = 0.45;
    }

    atualizarBola(dt); mover(dt); checarDisputas(dt);
    atualizarAmbienteCampo(env, dt, { ladoMeu: paraDireita(0) ? 1 : -1, bola, todos, souEu, minuto, impedimento });
  }

  // divide dt grande em substeps curtos para manter colisão e física estáveis em qualquer FPS
  function passo(dt, minuto, segMin) {
    const passos = Math.max(1, Math.ceil(dt / 0.025));
    const sub = dt / passos;
    for (let s = 0; s < passos; s++) passoSub(sub, minuto - (dt - sub * (s + 1)) / segMin, segMin);
  }

  function desenharCampo() {
    desenharGramadoCampo(ctx, dim, env);
    if (impedimento) desenharImpedimentoCampo(ctx, impedimento, dim, relogio);
    desenharEnvCampo(ctx, env, 'desenharArbitragem');
    const R = W * 0.0145, esc = W / 1050, jr = typeof window !== 'undefined' ? window.JogarRender : null;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const p of todos.slice().sort((a, b) => a.y - b.y)) {
      const x = px(p.x), y = py(p.y), eu = souEu(p), temBola = dono && dono.lado === p.lado && dono.k === p.k;
      if (jr?.desenharBoneco) {
        p.ehEu = eu; p.numero = eu && cfg.camisa ? cfg.camisa : p.numBase; p.visual = eu ? (cfg.visual || 'normal') : 'normal'; p.frenteM = paraDireita(p.lado) ? 1 : -1;
        p.comemorando = festa > 0 && ator && p.lado === ator.lado && p.k !== 0;
        if (temBola && !eu) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + 10 * esc, 15 * esc, 7.5 * esc, 0, 0, Math.PI * 2); ctx.stroke(); }
        jr.desenharBoneco(ctx, p, x, y, esc, null, { semSeta: true }, relogio, null);
      } else {
        const cor = cfg.cores[p.lado], golCor = coresGol[p.lado];
        ctx.fillStyle = p.k ? cor.fundo : golCor.fundo; ctx.strokeStyle = p.k ? cor.borda : '#14171a'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (eu) {
        ctx.font = `700 ${R * 1.15}px sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.78)';
        const ny = y < H * 0.12 ? y + R * 2.5 : y - R * 2.5;
        ctx.strokeText(cfg.nome, x, ny); ctx.fillStyle = '#ffd84a'; ctx.fillText(cfg.nome, x, ny);
      }
    }
    desenharBolaCampo(ctx, bola, dim); desenharEnvCampo(ctx, env, 'desenharReplayVar');
    if (contagem && typeof desenharContagemCampo === 'function') desenharContagemCampo(ctx, dim, contagem, esc);
  }

  sincronizarSubsCampo(cfg.min);
  saida(tempo === 1 ? 0 : 1);
  return { passo, desenhar: desenharCampo, emContagem: () => !!contagem, estado: () => ({ bola: { ...bola }, fase, tempo, i, dono, impedimento, times }) };
}
