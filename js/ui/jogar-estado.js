// ===== MOTOR: JOGAR PARTIDA — ESTADO, ELENCO, SNAPSHOT E RESULTADO =====
(() => {
  const VAGAS = [
    ['GOL', 1, 0.035, 0.50], ['LD', 2, 0.22, 0.84], ['ZAG', 3, 0.18, 0.62], ['ZAG', 4, 0.18, 0.38],
    ['LE', 6, 0.22, 0.16], ['VOL', 5, 0.36, 0.50], ['MC', 8, 0.48, 0.30], ['MEI', 10, 0.54, 0.68],
    ['PD', 7, 0.72, 0.82], ['CA', 9, 0.78, 0.50], ['PE', 11, 0.72, 0.18]
  ];
  const MAPA_VAGA = { GOL: 0, LD: 1, ZAG: 2, LE: 4, VOL: 5, MC: 6, MEI: 7, PD: 8, CA: 9, PE: 10 };
  const PELES = ['#f2c9a0', '#e0a97c', '#c68652', '#8d5524', '#6b3e1b'];
  const CABELOS = ['#1a1412', '#3b2618', '#6b4a2b', '#c29b4a', '#111111'];
  const NOMES_IA = ['Silva', 'Santos', 'Costa', 'Lima', 'Souza', 'Rocha', 'Alves', 'Mendes', 'Gomes', 'Dias', 'Ribeiro', 'Martins', 'Nunes', 'Pereira', 'Teixeira', 'Moura', 'Castro', 'Lopes', 'Ramos', 'Duarte', 'Ferreira', 'Vieira'];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const _t = (c, fb) => (typeof tt === 'function' ? tt(c, fb) : (typeof t === 'function' && t(c) !== c ? t(c) : fb));

  function elencoEscalacaoTime(cfg, time) {
    const esc = time === 0 ? cfg?.escalacao : cfg?.escalacao?.adversario;
    const tits = Array.isArray(esc?.titulares) && esc.titulares.length
      ? esc.titulares
      : (time === 0 ? (Array.isArray(cfg?.titularesMeu) ? cfg.titularesMeu : []) : (Array.isArray(cfg?.titularesAdv) ? cfg.titularesAdv : []));
    const ban = Array.isArray(esc?.banco) && esc.banco.length
      ? esc.banco
      : (time === 0 ? (Array.isArray(cfg?.bancoMeu) ? cfg.bancoMeu : []) : (Array.isArray(cfg?.bancoAdv) ? cfg.bancoAdv : []));
    return { titulares: tits.filter(p => p && p.nome), banco: ban.filter(p => p && p.nome) };
  }

  function resolverJogadorEscalacao(cfg, time, jog, opts = {}) {
    const { titulares, banco } = elencoEscalacaoTime(cfg, time);
    const todos = [...titulares, ...banco];
    const numAlvo = Number(opts.num ?? jog?.num) || 0;
    if (!todos.length) {
      return { nome: String(opts.nome ?? jog?.nome ?? ''), num: numAlvo };
    }
    let achado = numAlvo > 0 ? todos.find(p => Number(p.num) === numAlvo) : null;
    if (!achado && jog?.ehEu) achado = todos.find(p => p.ehUsuario) || null;
    const nomeAlvo = String(opts.nome ?? jog?.nome ?? '').trim();
    if (!achado && nomeAlvo) achado = todos.find(p => p.nome === nomeAlvo) || null;
    const slotAlvo = opts.slot != null ? opts.slot : (jog?.vaga != null ? jog.vaga : null);
    if (!achado && slotAlvo != null) achado = titulares.find(p => p.slot === slotAlvo) || titulares[slotAlvo] || null;
    if (!achado && !opts.semFallback) {
      achado = titulares.find(p => p.pos !== 'GOL') || todos.find(p => p.pos !== 'GOL') || todos[0];
    }
    if (!achado) return { nome: '', num: 0 };
    const numRes = Number(achado.num) || numAlvo;
    if (jog && typeof jog === 'object') {
      jog.nome = achado.nome;
      if (numRes > 0) jog.num = numRes;
    }
    return { nome: achado.nome, num: numRes };
  }

  function criarJogadores(cfg, vagaEu, cores, cx, cy) {
    const { corCasa, corFora, corGolCasa, corGolFora } = cores;
    const jogadores = [];
    const ovrEu = clamp(Number(cfg.ovr || 72), 45, 99);
    const forcas = [clamp(Number(cfg.r?.time?.f || ovrEu), 45, 99), clamp(Number(cfg.r?.adv?.f || cfg.r?.time?.f || ovrEu), 45, 99)];
    for (let time = 0, uid = 1; time < 2; time++) {
      const { titulares: tits, banco: ban } = elencoEscalacaoTime(cfg, time);
      const usadosTit = new Set();
      for (let v = 0; v < 11; v++) {
        const [posV, numPadrao] = VAGAS[v];
        let tit = tits.find(t => t && t.slot === v && !usadosTit.has(t.nome)) || (tits[v] && !usadosTit.has(tits[v].nome) ? tits[v] : null);
        if (!tit && tits.length) tit = tits.find(t => t && !usadosTit.has(t.nome)) || ban.find(b => b && !usadosTit.has(b.nome)) || null;
        if (tit?.nome) usadosTit.add(tit.nome);
        const ehEu = time === 0 && v === vagaEu, gol = v === 0, s = (time * 13 + v * 7) % 5;
        const camEu = ehEu ? (Number(cfg.camisa) > 0 ? Number(cfg.camisa) : (typeof obterCamisaJogador === 'function' && typeof E !== 'undefined' ? obterCamisaJogador(E) : null)) : null;
        const num = Number(camEu) > 0 ? Number(camEu) : (Number(tit?.num) > 0 ? Number(tit.num) : numPadrao);
        const visual = ehEu ? (cfg.visual || (typeof E !== 'undefined' && E?.j?.visual) || 'normal') : 'normal';
        const ressaca = Boolean(ehEu && (cfg.ressaca || (typeof E !== 'undefined' && E?.novidades?.ressaca)));
        const nomeTit = tit && tit.nome ? String(tit.nome).trim() : '';
        const ovrJog = ehEu ? ovrEu : (Number(tit?.ovr) > 0 ? clamp(Number(tit.ovr), 45, 99) : clamp(Math.round(forcas[time] + ((v * 5 + time * 3) % 5) - 2), 45, 99));
        jogadores.push({
          id: uid++, time, vaga: v, pos: ehEu ? (cfg.pos || posV) : (tit?.pos || posV), num, ehEu, ehGol: gol, ovr: ovrJog,
          x: cx, y: cy, vx: 0, vy: 0, dirX: time === 0 ? 1 : -1, dirY: 0,
          faseCorrida: v * 0.7, stamina: ressaca ? 0.5 : 1, visual, ressaca,
          carrinhoT: 0, mergulhoT: 0, mergulhoDirY: 0, chuteT: 0, pedirT: 0,
          caido: 0, caidoDir: 0, amarelos: 0, expulso: false, comemorando: false,
          corCamisa: gol ? (time === 0 ? corGolCasa : corGolFora) : (time === 0 ? corCasa : corFora),
          corCalcao: time === 0 ? '#f4f6f9' : '#1b2028',
          corPele: PELES[s], corCabelo: CABELOS[(s + time * 2) % 5],
          nome: ehEu ? (cfg.nomeJogador || nomeTit || _t('jogar.voce', 'Você')) : (nomeTit || NOMES_IA[(time * 11 + v) % 22]),
          _cdCar: 0, _cdBote: 0, _cdAcao: 0, _cdFalta: 0, _sairT: 0, _iaT: 0.25 + (v % 4) * 0.12
        });
      }
      const grupo = jogadores.slice(jogadores.length - 11), usados = new Set();
      const usadosBanco = new Set(ban.map(b => Number(b?.num)).filter(n => n > 0));
      const euJog = grupo.find(p => p.ehEu);
      if (euJog) usados.add(euJog.num);
      for (const p of grupo) {
        if (p.ehEu) continue;
        if (usados.has(p.num)) {
          let alt = 2; while ((usados.has(alt) || usadosBanco.has(alt)) && alt < 99) alt++;
          p.num = alt;
        }
        usados.add(p.num);
      }
    }
    return jogadores;
  }

  function simularResto(ctx) {
    const { estado, jogadores, eu, ehGol, ovrEu, forcaMeu, forcaAdv, cfg, finalizarPartida } = ctx;
    if (estado.encerrado) return;
    const frac = clamp((90 - estado.min) / 90, 0, 1), dif = (forcaMeu - forcaAdv) / 14;
    const pois = lam => { let L = Math.exp(-lam), k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; };
    const gAdd = pois(Math.max(0.15, (1.25 + dif * 0.45) * frac)), cAdd = pois(Math.max(0.15, (1.15 - dif * 0.45) * frac));
    estado.gp += gAdd; estado.gc += cAdd;
    const linhaMeu = jogadores.filter(p => p.time === 0 && !p.expulso && !p.ehGol && !p.ehEu);
    const linhaAdv = jogadores.filter(p => p.time === 1 && !p.expulso && !p.ehGol);
    const sortObj = (lista, exc) => { const f = lista.filter(p => p.nome !== exc); return f.length ? f[Math.floor(Math.random() * f.length)] : null; };
    const pushGol = (time, autorObj, assistObj) => {
      const a = autorObj ? resolverJogadorEscalacao(cfg, time, autorObj) : { nome: '', num: 0 };
      const s = assistObj ? resolverJogadorEscalacao(cfg, time, assistObj) : { nome: '', num: 0 };
      estado.golsLista.push({ min: minSim(), time, autor: a.nome, autorNum: a.num, assist: s.nome !== a.nome ? s.nome : '', assistNum: s.nome !== a.nome ? s.num : 0, contra: false });
    };
    const minSim = () => Math.max(Math.min(89, Math.floor(estado.min) + 1), Math.min(90, Math.floor(estado.min + Math.random() * Math.max(1, 90 - estado.min))));
    if (!estado.euExpulso) {
      if (ehGol) estado.stats.def += Math.round((2 + Math.random() * 3) * frac);
      else {
        for (let i = 0; i < gAdd; i++) {
          const r = Math.random();
          if (r < (ovrEu > 80 ? 0.42 : 0.28)) { estado.stats.gols++; pushGol(0, eu, Math.random() < 0.7 ? sortObj(linhaMeu, eu.nome) : null); }
          else if (r < 0.56) { estado.stats.ass++; pushGol(0, sortObj(linhaMeu, eu.nome), eu); }
          else { const aut = sortObj(linhaMeu, ''); pushGol(0, aut, Math.random() < 0.7 ? sortObj(linhaMeu, aut?.nome || '') : null); }
        }
        estado.stats.des += Math.round(Math.random() * 2 * frac);
      }
    } else {
      for (let i = 0; i < gAdd; i++) { const aut = sortObj(linhaMeu, ''); pushGol(0, aut, Math.random() < 0.7 ? sortObj(linhaMeu, aut?.nome || '') : null); }
    }
    if (ehGol && !estado.euExpulso) {
      for (let i = 0; i < gAdd; i++) { const aut = sortObj(linhaMeu, ''); pushGol(0, aut, Math.random() < 0.7 ? sortObj(linhaMeu, aut?.nome || '') : null); }
    }
    for (let i = 0; i < cAdd; i++) { const aut = sortObj(linhaAdv, ''); pushGol(1, aut, Math.random() < 0.7 ? sortObj(linhaAdv, aut?.nome || '') : null); }
    if (typeof cfg.onPlacar === 'function') cfg.onPlacar(estado.gp, estado.gc);
    finalizarPartida();
  }

  function criarExtras(cfg) {
    return {
      clima: typeof sortearClimaPartida === 'function' ? sortearClimaPartida(cfg) : { tipo: 'normal', altitude: { ativa: false, metros: 0 } },
      invasao: typeof criarEstadoInvasao === 'function' ? criarEstadoInvasao() : { ativo: false, jaOcorreu: false },
      comemoracoesEu: [],
      teveInvasao: false,
      penDisputado: false,
      penRes: null
    };
  }

  function obterResultado(ctx) {
    const { estado, ehGol, cfg, eu, getPenCache, setPenCache } = ctx;
    const s = estado.stats, sg = estado.gc === 0;
    const bruto = ehGol ? 6.3 + (sg ? 0.9 : 0) + s.def * 0.35 - estado.gc * 0.45 + (estado.gp > estado.gc ? 0.2 : 0)
      : 6.2 + s.gols * 1.05 + s.ass * 0.65 + s.des * 0.22 + Math.min(0.6, s.passesCertos * 0.06) + (estado.gp > estado.gc ? 0.25 : estado.gp < estado.gc ? -0.2 : 0);
    let pen = null;
    if (Array.isArray(estado.penRes) && estado.penRes.length === 2) {
      pen = [estado.penRes[0], estado.penRes[1]];
    } else if (cfg.mataMata && estado.gp === estado.gc) {
      let cache = getPenCache();
      if (!cache) { let a = 0, b = 0; for (let i = 0; i < 5; i++) { if (Math.random() < 0.78) a++; if (Math.random() < 0.76) b++; } while (a === b) { if (Math.random() < 0.76) a++; if (Math.random() < 0.75) b++; } cache = [a, b]; setPenCache(cache); }
      pen = cache;
    }
    const comemoracoesEu = Array.isArray(estado.comemoracoesEu)
      ? estado.comemoracoesEu.map(c => (typeof c === 'string' ? c : c?.id)).filter(Boolean) : [];
    return {
      gp: estado.gp, gc: estado.gc, gols: s.gols, ass: s.ass, des: s.des, def: s.def, sg, sofridos: estado.gc,
      nota: +clamp(bruto, 4.5, 10).toFixed(1), pen,
      cartoes: { euAmarelos: eu.amarelos, euVermelho: eu.expulso },
      amareloEu: (eu.amarelos || 0) > 0,
      comemoracoesEu,
      teveInvasao: Boolean(estado.teveInvasao),
      clima: estado.clima?.tipo || 'normal',
      altitude: estado.clima?.altitude?.ativa ? (Number(estado.clima.altitude.metros) || 0) : 0,
      subsFeitas: estado.subsFeitas.slice(), golsLista: estado.golsLista.map(g => ({ ...g }))
    };
  }

  function exportarEstado(ctx) {
    const { estado, bola, jogadores, getPenCache } = ctx;
    const emInt = estado.fase === 'intervalo', fim = estado.encerrado || estado.fase === 'encerrando';
    const proxSaida = emInt ? (estado.saidaInicial === 0 ? 1 : 0) : (estado.fase === 'gol' || estado.fase === 'comemoracao' ? bola._proxSaida : (estado.fase === 'contagem' ? (estado.contagem?.timeSaida ?? null) : null));
    const penCache = getPenCache();
    return {
      v: 1, sorteioFeito: estado.fase !== 'sorteio', min: +estado.min.toFixed(2), tempoParte: estado.tempoParte,
      fase: fim ? 'fim' : (estado.fase === 'sorteio' ? 'sorteio' : 'jogando'), encerrado: fim,
      gp: estado.gp, gc: estado.gc, ladoMeu: emInt ? -estado.ladoMeu : estado.ladoMeu, saidaInicial: estado.saidaInicial,
      euExpulso: estado.euExpulso, acrescimo1: estado.acrescimo1, acrescimo2: estado.acrescimo2, acrescimoAtivo: estado.acrescimoAtivo, minExtra: estado.minExtra,
      stats: { ...estado.stats }, golsLista: estado.golsLista.map(g => ({ ...g })), subsFeitas: estado.subsFeitas.map(s => ({ ...s })), subsPendentes: [estado.subsPendentes[0] || 0, estado.subsPendentes[1] || 0],
      comemoracoesEu: Array.isArray(estado.comemoracoesEu) ? estado.comemoracoesEu.map(c => (c && typeof c === 'object' ? { ...c } : c)) : [],
      teveInvasao: Boolean(estado.teveInvasao), invasaoJaOcorreu: Boolean(estado.invasao?.jaOcorreu || estado.teveInvasao),
      pen: penCache ? [...penCache] : null, proxSaida,
      clima: estado.clima ? { tipo: estado.clima.tipo || 'normal', altitude: { ativa: Boolean(estado.clima.altitude?.ativa), metros: Number(estado.clima.altitude?.metros) || 0 } } : null,
      bola: estado.fase === 'jogando' ? { x: Math.round(bola.x), y: Math.round(bola.y), z: Math.round(bola.z), donoId: bola.donoId, ultimoTime: bola.ultimoTime, ultimoJogadorId: bola.ultimoJogadorId } : null,
      jogadores: jogadores.map(p => ({ id: p.id, nome: p.nome, num: p.num, x: Math.round(p.x), y: Math.round(p.y), dirX: +p.dirX.toFixed(2), dirY: +p.dirY.toFixed(2), stamina: +p.stamina.toFixed(2), amarelos: p.amarelos, expulso: p.expulso, sub: Boolean(p._jaSubstituido) }))
    };
  }

  function restaurarEstado(ctx, snap) {
    if (!snap || typeof snap !== 'object') return false;
    const { estado, bola, cfg, geom, porId, banner, placarSub, obterResultadoFn, posicionarSaida, iniciarContagem, setPenCache, _t } = ctx;
    const { X0, X1, Y0, Y1 } = geom;
    estado.ladoMeu = snap.ladoMeu === -1 ? -1 : 1; estado.saidaInicial = snap.saidaInicial === 1 ? 1 : 0;
    estado.min = clamp(Number(snap.min) || 0, 0, 105); estado.tempoParte = snap.tempoParte === 2 ? 2 : 1;
    estado.gp = Math.max(0, Math.floor(Number(snap.gp) || 0)); estado.gc = Math.max(0, Math.floor(Number(snap.gc) || 0));
    estado.euExpulso = Boolean(snap.euExpulso);
    estado.acrescimo1 = Math.max(0, Math.floor(Number(snap.acrescimo1) || 0)); estado.acrescimo2 = Math.max(0, Math.floor(Number(snap.acrescimo2) || 0));
    estado.acrescimoAtivo = Math.max(0, Math.floor(Number(snap.acrescimoAtivo) || 0)); estado.minExtra = Math.max(0, Math.floor(Number(snap.minExtra) || 0));
    if (snap.stats && typeof snap.stats === 'object') for (const k of ['gols', 'ass', 'des', 'def', 'passesCertos', 'chutes']) estado.stats[k] = Math.max(0, Math.floor(Number(snap.stats[k]) || 0));
    estado.golsLista.length = 0; if (Array.isArray(snap.golsLista)) for (const g of snap.golsLista) if (g) estado.golsLista.push({ ...g });
    estado.subsFeitas.length = 0; if (Array.isArray(snap.subsFeitas)) for (const s of snap.subsFeitas) if (s) estado.subsFeitas.push({ ...s });
    if (Array.isArray(snap.subsPendentes)) { estado.subsPendentes[0] = Number(snap.subsPendentes[0]) || 0; estado.subsPendentes[1] = Number(snap.subsPendentes[1]) || 0; }
    if (Array.isArray(snap.comemoracoesEu)) {
      if (!Array.isArray(estado.comemoracoesEu)) estado.comemoracoesEu = [];
      estado.comemoracoesEu.length = 0;
      for (const c of snap.comemoracoesEu) if (c != null) estado.comemoracoesEu.push(typeof c === 'object' ? { ...c } : c);
    }
    if ('teveInvasao' in snap) estado.teveInvasao = Boolean(snap.teveInvasao);
    if (snap.invasaoJaOcorreu || snap.teveInvasao) {
      if (!estado.invasao || typeof estado.invasao !== 'object') estado.invasao = { ativo: false, jaOcorreu: true };
      else estado.invasao.jaOcorreu = true;
    }
    if (Array.isArray(snap.pen) && snap.pen.length === 2) setPenCache([Number(snap.pen[0]) || 0, Number(snap.pen[1]) || 0]);
    if (snap.clima && typeof sortearClimaPartida === 'function') estado.clima = sortearClimaPartida({ ...cfg, climaSalvo: snap.clima });
    if (Array.isArray(snap.jogadores)) for (const sj of snap.jogadores) {
      const p = porId(sj?.id); if (!p) continue;
      if (sj.nome) p.nome = String(sj.nome); if (Number(sj.num) > 0) p.num = Number(sj.num);
      resolverJogadorEscalacao(cfg, p.time, p);
      p.stamina = clamp(Number(sj.stamina ?? 1), 0, 1); p.amarelos = Math.max(0, Math.floor(Number(sj.amarelos) || 0)); p.expulso = Boolean(sj.expulso); p._jaSubstituido = Boolean(sj.sub);
      if (snap.bola && Number.isFinite(sj.x) && Number.isFinite(sj.y)) { p.x = clamp(sj.x, X0 - 60, X1 + 60); p.y = clamp(sj.y, Y0 - 40, Y1 + 40); if (Number.isFinite(sj.dirX)) p.dirX = sj.dirX; if (Number.isFinite(sj.dirY)) p.dirY = sj.dirY; p.vx = p.vy = p.carrinhoT = p.mergulhoT = p.caido = 0; }
    }
    for (const g of estado.golsLista) {
      if (!g || g.contra) continue;
      const a = resolverJogadorEscalacao(cfg, g.time === 0 ? 0 : 1, null, { num: g.autorNum, nome: g.autor });
      if (a.nome) { g.autor = a.nome; if (a.num) g.autorNum = a.num; }
      if (g.assist || g.assistNum) {
        const s = resolverJogadorEscalacao(cfg, g.time === 0 ? 0 : 1, null, { num: g.assistNum, nome: g.assist, semFallback: true });
        g.assist = s.nome && s.nome !== g.autor ? s.nome : '';
        g.assistNum = g.assist ? s.num : 0;
      }
    }
    if (snap.encerrado || snap.fase === 'fim') {
      estado.encerrado = true; estado.fase = 'fim'; estado.min = 90; estado.acrescimoAtivo = 0; estado.minExtra = 0; estado.pausado = false;
      banner(_t('jogar.fimDeJogo', 'FIM DE JOGO'), placarSub(obterResultadoFn().pen), '#ffd84a', 99, true);
    } else if (snap.sorteioFeito) {
      estado.encerrado = false; estado.fase = 'jogando'; estado.pausado = true;
      if (snap.bola) Object.assign(bola, { x: clamp(snap.bola.x, X0 + 8, X1 - 8), y: clamp(snap.bola.y, Y0 + 8, Y1 - 8), z: Math.max(0, Number(snap.bola.z) || 0), vx: 0, vy: 0, vz: 0, donoId: snap.bola.donoId ?? null, ultimoTime: snap.bola.ultimoTime === 1 ? 1 : 0, ultimoJogadorId: snap.bola.ultimoJogadorId ?? null, passeDeId: null, passeT: 0, chuteAlvoMeuGol: false, _travaDono: 0.15 });
      else { const ts = snap.proxSaida === 1 || snap.proxSaida === 0 ? snap.proxSaida : estado.saidaInicial; if (typeof iniciarContagem === 'function') iniciarContagem(ts); else posicionarSaida(ts); }
      const dono = porId(bola.donoId); estado.temBola = Boolean(dono && dono.ehEu); estado.timeTemBola = Boolean(dono && dono.time === 0);
    } else { estado.fase = cfg.comSorteio ? 'sorteio' : 'jogando'; posicionarSaida(estado.saidaInicial); if (estado.fase === 'jogando' && typeof iniciarContagem === 'function') iniciarContagem(estado.saidaInicial); }
    return true;
  }

  window.JogarEstado = { VAGAS, MAPA_VAGA, elencoEscalacaoTime, resolverJogadorEscalacao, criarJogadores, criarExtras, simularResto, obterResultado, exportarEstado, restaurarEstado };
})();
