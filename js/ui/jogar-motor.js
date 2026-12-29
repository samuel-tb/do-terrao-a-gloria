// ===== MOTOR: JOGAR PARTIDA (física 2D+Z, IA tática, controles linha e goleiro) =====
(() => {
  const X0 = 55, X1 = 995, Y0 = 45, Y1 = 635, FW = 940, FH = 590, CX = 525, CY = 340;
  const GOL_Y0 = 285, GOL_Y1 = 395, GOL_Z = 48, MIN_SEP = 28, GRAV = 460;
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
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const distSeg = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy, t = l2 > 1e-5 ? clamp(((px - ax) * vx + (py - ay) * vy) / l2, 0, 1) : 0; return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)); };
  const norm = (x, y) => { const d = Math.hypot(x, y); return d > 1e-5 ? [x / d, y / d] : [1, 0]; };
  const _t = (c, fb) => { const fn = (typeof window !== 'undefined' && typeof window.t === 'function') ? window.t : (typeof t === 'function' ? t : null); const v = fn ? fn(c) : ''; return (v && v !== c) ? v : fb; };

  function criar(cfg = {}) {
    const ehGol = Boolean(cfg.ehGol || cfg.pos === 'GOL'), vagaEu = ehGol ? 0 : (MAPA_VAGA[cfg.pos] ?? 9);
    const ovrEu = clamp(Number(cfg.ovr || 72), 45, 99), forcaMeu = clamp(Number(cfg.r?.time?.f || ovrEu), 50, 96);
    const forcaAdv = clamp(Number(cfg.r?.adv?.f || (forcaMeu - 2 + Math.random() * 5)), 50, 96);
    const corCasa = cfg.corCasa || '#1d6fd8', corFora = cfg.corFora || '#d83838', corGolCasa = cfg.corGolCasa || '#f5c542', corGolFora = cfg.corGolFora || '#38c77a';
    const som = () => (typeof window !== 'undefined' ? window.PartidaSom : null);
    const amb = () => (typeof window !== 'undefined' ? window.EstadioAmbiente : null);
    const geomAmb = { W: 1050, H: 680, MX: X0, MY: Y0, x0: X0, x1: X1, y0: Y0, y1: Y1, cx: CX, cy: CY, golY0: GOL_Y0, golY1: GOL_Y1 };
    const ambiente = amb()?.criar?.({ geom: geomAmb, ladoMeu: cfg.ladoMeu === -1 ? -1 : 1, cores: { meu: { c1: corCasa, c2: corGolCasa }, adv: { c1: corFora, c2: corGolFora } }, bancos: { meu: cfg.bancoMeu, adv: cfg.bancoAdv } }) || null;
    const jogadores = [];
    const titListas = [Array.isArray(cfg.titularesMeu) ? cfg.titularesMeu : [], Array.isArray(cfg.titularesAdv) ? cfg.titularesAdv : []];
    for (let time = 0, uid = 1; time < 2; time++) {
      const tits = titListas[time];
      for (let v = 0; v < 11; v++) {
        const [posV, numPadrao] = VAGAS[v];
        const tit = tits.find(t => t && t.slot === v) || tits[v] || null;
        const ehEu = time === 0 && v === vagaEu, gol = v === 0, s = (time * 13 + v * 7) % 5;
        const num = Number(tit?.num) > 0 ? Number(tit.num) : numPadrao;
        const nomeTit = tit && tit.nome ? String(tit.nome).trim() : '';
        jogadores.push({
          id: uid++, time, vaga: v, pos: ehEu ? (cfg.pos || posV) : (tit?.pos || posV), num, ehEu, ehGol: gol,
          x: CX, y: CY, vx: 0, vy: 0, dirX: time === 0 ? 1 : -1, dirY: 0,
          faseCorrida: v * 0.7, stamina: 1, carrinhoT: 0, mergulhoT: 0, mergulhoDirY: 0, chuteT: 0, pedirT: 0,
          caido: 0, caidoDir: 0, amarelos: 0, expulso: false, comemorando: false,
          corCamisa: gol ? (time === 0 ? corGolCasa : corGolFora) : (time === 0 ? corCasa : corFora),
          corCalcao: time === 0 ? '#f4f6f9' : '#1b2028',
          corPele: PELES[s], corCabelo: CABELOS[(s + time * 2) % 5],
          nome: ehEu ? (cfg.nomeJogador || nomeTit || 'Você') : (nomeTit || NOMES_IA[(time * 11 + v) % 22]),
          _cdCar: 0, _cdBote: 0, _cdAcao: 0, _cdFalta: 0, _sairT: 0, _iaT: 0.25 + (v % 4) * 0.12
        });
      }
    }

    const eu = jogadores.find(j => j.ehEu);
    const bola = { x: CX, y: CY, z: 0, vx: 0, vy: 0, vz: 0, donoId: null, ultimoTime: 0, ultimoJogadorId: null,
      passeDeId: null, passeT: 0, chuteAlvoMeuGol: false, _travaDono: 0, _cdAereo: 0, _toquesAr: 0, _proxSaida: 0 };
    const estado = {
      min: 0, tempoParte: 1, pausado: false, encerrado: false, fase: cfg.comSorteio ? 'sorteio' : 'jogando', banner: null,
      ladoMeu: cfg.ladoMeu === -1 ? -1 : 1, saidaInicial: cfg.saidaInicial === 1 ? 1 : 0,
      euExpulso: false, varInfo: null, cartaoAnim: null, comemoracao: null, bolaParada: null,
      gp: 0, gc: 0, stats: { gols: 0, ass: 0, des: 0, def: 0, passesCertos: 0, chutes: 0 }, golsLista: [],
      acrescimo1: 0, acrescimo2: 0, acrescimoAtivo: 0, minExtra: 0, subsFeitas: [], subsPendentes: [0, 0], subAviso: null,
      jogadores, bola, carga: { ativa: false, tipo: null, valor: 0 },
      eu, temBola: false, timeTemBola: false, feedback: null, ambiente, campo: { mx: X0, my: Y0, cw: FW, ch: FH }
    };
    const input = { mx: 0, my: 0, sprint: false, gesto: null };
    let faseT = 0, relogio = 0, chamarZagT = 0, penCache = null;

    const dirTime = tm => (tm === 0 ? estado.ladoMeu : -estado.ladoMeu);
    const porId = id => (id ? jogadores.find(j => j.id === id) || null : null);
    const velBase = p => p.ehEu ? 148 + (ovrEu - 60) * 1.15 : (p.ehGol ? 128 : 134) + ((p.time === 0 ? forcaMeu : forcaAdv) - 60) * 0.85;
    const feedback = (txt, x, y, cor = '#ffe066') => { estado.feedback = { txt, x: clamp(x, X0 + 40, X1 - 40), y: clamp(y, Y0 + 25, Y1 - 25), t: 1.15, cor }; };
    const banner = (txt, sub, cor, t = 2, fixo = false) => { estado.banner = { txt, texto: txt, sub: sub || '', cor: cor || '#f8fafc', t, dur: t, fixo }; };
    const placarSub = (pen = null) => `${cfg.nomeMeu || 'Seu Time'} ${estado.gp} x ${estado.gc} ${cfg.nomeAdv || 'Adversário'}${pen ? ` · Pênaltis ${pen[0]} x ${pen[1]}` : ''}`;
    const evento = (tipo, extra = {}) => { eventos?.registrarEvento(tipo, extra); if (typeof cfg.onEvento === 'function') cfg.onEvento({ tipo, min: Math.floor(estado.min), ...extra }); };
    let regras = null, eventos = null;

    function posicionarSaida(timeSaida) {
      regras?.limparImpedimento();
      for (const p of jogadores) {
        if (p.expulso) continue;
        let nx = VAGAS[p.vaga][2] * 0.56, ny = VAGAS[p.vaga][3];
        if (p.time === timeSaida) { if (p.vaga === 9) { nx = 0.49; ny = 0.50; } else if (p.vaga === 7) { nx = 0.44; ny = 0.58; } }
        else { nx = Math.min(nx, 0.37); if (p.vaga === 9) { nx = 0.38; ny = 0.50; } }
        const d = dirTime(p.time); p.x = d > 0 ? X0 + nx * FW : X1 - nx * FW; p.y = d > 0 ? Y0 + ny * FH : Y0 + (1 - ny) * FH;
        p.vx = p.vy = p.dirY = p.carrinhoT = p.mergulhoT = p._sairT = p.caido = 0; p.dirX = d;
      }
      const cob = jogadores.find(p => p.time === timeSaida && p.vaga === 9 && !p.expulso) || jogadores.find(p => p.time === timeSaida && !p.expulso && !p.ehGol) || jogadores.find(p => p.time === timeSaida && !p.expulso);
      Object.assign(bola, { x: CX, y: CY, z: 0, vx: 0, vy: 0, vz: 0, donoId: cob ? cob.id : null, ultimoTime: timeSaida, ultimoJogadorId: cob ? cob.id : null, passeDeId: null, passeT: 0, chuteAlvoMeuGol: false, _travaDono: 0.15, _cdAereo: 0, _toquesAr: 0 });
      estado.carga = { ativa: false, tipo: null, valor: 0 };
    }
    function darPosse(p, trava = 0.14, ignorarImped = false) {
      if (!p || p.expulso || p.caido > 0) return;
      if (!ignorarImped && regras?.verificarRecepcao(p)) return;
      if (bola.passeDeId === eu.id && bola.passeT > 0 && p.time === 0 && !p.ehEu) estado.stats.passesCertos++;
      const mudouTime = p.time !== bola.ultimoTime;
      Object.assign(bola, { donoId: p.id, ultimoTime: p.time, ultimoJogadorId: p.id, vx: 0, vy: 0, vz: 0, z: 0, chuteAlvoMeuGol: false, _travaDono: trava, _cdAereo: 0, _toquesAr: 0 });
      if (mudouTime) { bola.passeDeId = null; bola.passeT = 0; }
    }
    function lancarBola(p, dx, dy, vel, vz = 0, tipo = 'passe') {
      const [nx, ny] = norm(dx, dy);
      p.dirX = nx; p.dirY = ny; p.chuteT = 0.24;
      bola.donoId = null; bola._travaDono = 0.16; bola._cdAereo = 0; bola._toquesAr = 0;
      bola.ultimoTime = p.time; bola.ultimoJogadorId = p.id;
      bola.x = p.x + nx * 16; bola.y = p.y + ny * 16; bola.z = Math.max(bola.z, 2);
      bola.vx = nx * vel; bola.vy = ny * vel; bola.vz = vz;
      if (tipo === 'passe') { bola.passeDeId = p.id; bola.passeT = 6.0; regras?.registrarPasse(p); }
      else if (p.time !== 0) { bola.passeDeId = null; bola.passeT = 0; }
      bola.chuteAlvoMeuGol = p.time === 1 && tipo === 'chute' && nx * estado.ladoMeu < -0.25;
      if (p.ehEu && tipo === 'chute') estado.stats.chutes++;
      som()?.chute?.(tipo === 'chute' && vel >= 520);
    }
    function escolherAlvoPasse(p, dirX, dirY, longo = false) {
      const [ux, uy] = norm(dirX, dirY);
      let melhor = null, melhorNota = -Infinity;
      for (const q of jogadores) {
        if (q.time !== p.time || q.id === p.id || q.expulso || q.caido > 0) continue;
        const d = dist(p.x, p.y, q.x, q.y);
        if (d < 45 || d > (longo ? 540 : 390) || (q.ehGol && !longo && d > 260)) continue;
        const [tx, ty] = norm(q.x - p.x, q.y - p.y);
        const alin = tx * ux + ty * uy;
        if (alin < (longo ? 0.15 : -0.1)) continue;
        const av = ((q.x - p.x) * dirTime(p.time)) / 300;
        const nota = alin * 2.4 + av * (longo ? 1.4 : 0.4) - Math.abs(d - (longo ? 280 : 165)) / 320;
        if (nota > melhorNota) { melhorNota = nota; melhor = q; }
      }
      return melhor;
    }
    function executarChuteEu(forca) {
      const f = clamp(forca, 0.25, 1), temDir = Math.hypot(input.mx, input.my) > 0.2, dMeu = estado.ladoMeu, golAlvo = dMeu > 0 ? X1 : X0;
      let dx = temDir ? input.mx : (golAlvo - eu.x), dy = temDir ? input.my : (CY - eu.y);
      if (temDir && (dMeu > 0 ? eu.x > X1 - 355 : eu.x < X0 + 355) && input.mx * dMeu > 0.15) {
        dx = golAlvo - eu.x; dy = clamp(CY + input.my * 52, GOL_Y0 + 10, GOL_Y1 - 10) - eu.y;
      }
      if (ehGol) { lancarBola(eu, dMeu, clamp(input.my * 0.55, -0.45, 0.45), 520 + f * 220, 145 + f * 85, 'chute'); feedback('TIRO DE META', eu.x, eu.y - 24, '#7dd3fc'); }
      else { lancarBola(eu, dx, dy, 470 + f * 300 + (ovrEu - 70) * 2.2, 50 + f * 155, 'chute'); feedback(f > 0.78 ? 'BOMBA!' : 'CHUTE!', eu.x, eu.y - 24, '#fbbf24'); }
      estado.carga = { ativa: false, tipo: null, valor: 0 };
    }
    function tentarRoubo(p, raio, ehCarrinho = false) {
      if (p.expulso || p.caido > 0 || bola.z > 28) return false;
      const dono = porId(bola.donoId);
      const gkAdvProt = dono && dono.ehGol && dono.time === 1 && (dirTime(1) > 0 ? bola.x < X0 + 95 : bola.x > X1 - 95);
      if (dono && (dono.time === p.time || gkAdvProt)) return false;
      const acertouBola = dist(p.x, p.y, bola.x, bola.y) <= raio;
      if (regras?.avaliarFalta(p, dono, ehCarrinho, acertouBola)) return false;
      if (!acertouBola) return false;
      if (ehCarrinho && dono && dono.time !== p.time && !dono.expulso && dist(p.x, p.y, dono.x, dono.y) <= 36) {
        dono.caido = 1.15; dono.caidoDir = Math.atan2(dono.y - p.y, dono.x - p.x);
      }
      darPosse(p, 0.22, true);
      if (p.ehEu) { estado.stats.des++; feedback(ehCarrinho ? _t('jogar.carrinho', 'CARRINHO!') : _t('jogar.desarme', 'DESARME!'), p.x, p.y - 24, '#4ade80'); evento('desarme'); }
      return true;
    }
    function acao(nome, fase = 'tap') {
      if (estado.pausado || estado.encerrado || estado.euExpulso || estado.fase === 'sorteio') return;
      if (estado.fase !== 'jogando') { regras?.acaoFase(nome, fase); return; }
      if (eu.caido > 0) return;
      const temBola = bola.donoId === eu.id, temDir = Math.hypot(input.mx, input.my) > 0.15, dMeu = estado.ladoMeu;
      const dx = temDir ? input.mx : eu.dirX, dy = temDir ? input.my : eu.dirY;
      if (ehGol) {
        if (temBola) {
          if (nome === 'chute') {
            if (fase === 'down') estado.carga = { ativa: true, tipo: 'chute', valor: 0.15 };
            else executarChuteEu(fase === 'tap' ? 0.72 : estado.carga.valor || 0.65);
          } else if (nome === 'passe' && fase !== 'up') {
            const a = escolherAlvoPasse(eu, temDir ? dx : dMeu, temDir ? dy : 0, false);
            lancarBola(eu, a ? a.x - eu.x : dMeu, a ? a.y - eu.y : dy * 0.5, a ? clamp(dist(eu.x, eu.y, a.x, a.y) * 2.1, 340, 480) : 410, 25, 'passe');
            feedback('PASSE', eu.x, eu.y - 24, '#93c5fd');
          } else if (nome === 'especial' && fase !== 'up') {
            const a = escolherAlvoPasse(eu, dMeu, dy * 0.4, true);
            lancarBola(eu, a ? a.x + 55 * dMeu - eu.x : dMeu, a ? a.y - eu.y : dy * 0.35, 560, 175, 'passe');
            feedback('LANÇAMENTO', eu.x, eu.y - 24, '#a78bfa');
          }
        } else if (fase !== 'up') {
          if (nome === 'chute' && eu._cdAcao <= 0) {
            eu.mergulhoT = eu.mergulhoDur = 0.48; eu._cdAcao = 0.85;
            eu.mergulhoDirY = Math.abs(input.my) > 0.18 ? Math.sign(input.my) : Math.sign(bola.y - eu.y || 1);
            feedback('PONTE!', eu.x, eu.y - 24, '#38bdf8');
          } else if (nome === 'passe' && eu._cdAcao <= 0) {
            eu._sairT = 0.45; eu._cdAcao = 0.6; feedback('ABAFAR!', eu.x, eu.y - 24, '#4ade80');
          } else if (nome === 'especial') {
            chamarZagT = 2.0;
            const xBase = dMeu > 0 ? X0 + 26 : X1 - 26;
            eu.x = clamp(eu.x + (xBase - eu.x) * 0.45, dMeu > 0 ? X0 + 12 : X1 - 95, dMeu > 0 ? X0 + 95 : X1 - 12);
            eu.y = clamp(eu.y + (clamp(CY + (bola.y - CY) * 0.45, GOL_Y0 + 16, GOL_Y1 - 16) - eu.y) * 0.55, GOL_Y0, GOL_Y1);
            feedback('MARCAÇÃO!', eu.x, eu.y - 24, '#facc15');
          }
        }
        return;
      }
      if (temBola) {
        if (nome === 'chute') {
          if (fase === 'down') estado.carga = { ativa: true, tipo: 'chute', valor: 0.12 };
          else executarChuteEu(fase === 'tap' ? 0.58 : estado.carga.valor || 0.45);
        } else if (nome === 'passe' && fase !== 'up') {
          const a = escolherAlvoPasse(eu, dx, dy, false);
          lancarBola(eu, a ? a.x + a.vx * 0.2 - eu.x : dx, a ? a.y + a.vy * 0.2 - eu.y : dy, a ? clamp(dist(eu.x, eu.y, a.x, a.y) * 2.15, 360, 520) : 430, 12, 'passe');
          feedback('PASSE', eu.x, eu.y - 24, '#93c5fd');
        } else if (nome === 'especial' && fase !== 'up') {
          const a = escolherAlvoPasse(eu, temDir ? dx : dMeu, temDir ? dy : 0, true);
          lancarBola(eu, a ? a.x + 65 * dMeu - eu.x : (temDir ? dx : dMeu), a ? a.y - eu.y : dy * 0.5, a ? clamp(dist(eu.x, eu.y, a.x, a.y) * 1.9, 430, 590) : 520, 168, 'passe');
          feedback('ENFIADA!', eu.x, eu.y - 24, '#c084fc');
        }
      } else if (fase !== 'up') {
        if (nome === 'chute' && eu._cdBote <= 0) {
          eu._cdBote = 0.62; eu.chuteT = 0.18;
          const [nx, ny] = norm(bola.x - eu.x, bola.y - eu.y); eu.vx += nx * 120; eu.vy += ny * 120;
          if (!tentarRoubo(eu, 30, false)) feedback('BOTE', eu.x, eu.y - 22, '#e2e8f0');
        } else if (nome === 'passe' || nome === 'pedir') {
          eu.pedirT = 1.65; feedback('TOCA!', eu.x, eu.y - 24, '#fde047');
        } else if (nome === 'especial' && eu._cdCar <= 0) {
          const [nx, ny] = norm(dx, dy);
          eu.dirX = nx; eu.dirY = ny; eu.carrinhoT = 0.36; eu._cdCar = 1.55;
          eu.vx = nx * 315; eu.vy = ny * 315; tentarRoubo(eu, 35, true);
        }
      }
    }

    function atualizarEu(dt) {
      if (eu.expulso || estado.euExpulso) return;
      if (eu.caido > 0) { const f = Math.exp(-8 * dt); eu.vx *= f; eu.vy *= f; eu.x = clamp(eu.x + eu.vx * dt, X0 + 8, X1 - 8); eu.y = clamp(eu.y + eu.vy * dt, Y0 + 8, Y1 - 8); return; }
      if (ehGol && eu.mergulhoT > 0) { const f = Math.sin((eu.mergulhoT / (eu.mergulhoDur || 0.48)) * Math.PI); eu.vx = 0; eu.vy = eu.mergulhoDirY * (55 + 140 * f); eu.y = clamp(eu.y + eu.vy * dt, GOL_Y0 - 24, GOL_Y1 + 24); return; }
      if (ehGol && eu._sairT > 0) {
        const [nx, ny] = norm(bola.x - eu.x, bola.y - eu.y), v = velBase(eu) * 1.45, dMeu = estado.ladoMeu;
        eu.vx = nx * v; eu.vy = ny * v; eu.dirX = nx; eu.dirY = ny;
        eu.x = clamp(eu.x + eu.vx * dt, dMeu > 0 ? X0 + 10 : X1 - 155, dMeu > 0 ? X0 + 155 : X1 - 10); eu.y = clamp(eu.y + eu.vy * dt, Y0 + 35, Y1 - 35); return;
      }
      if (!ehGol && eu.carrinhoT > 0) {
        const f = Math.exp(-3.2 * dt); eu.vx *= f; eu.vy *= f;
        eu.x = clamp(eu.x + eu.vx * dt, X0 + 8, X1 - 8); eu.y = clamp(eu.y + eu.vy * dt, Y0 + 8, Y1 - 8);
        tentarRoubo(eu, 35, true); return;
      }
      const mag = Math.hypot(input.mx, input.my), correndo = input.sprint && mag > 0.15 && eu.stamina > 0.04, dMeu = estado.ladoMeu;
      eu.stamina = clamp(eu.stamina + (correndo ? -0.24 : 0.14) * dt, 0, 1);
      const vel = velBase(eu) * (correndo ? 1.33 : 1) * (bola.donoId === eu.id ? 0.92 : 1);
      if (mag > 0.08) { const [nx, ny] = norm(input.mx, input.my), k = vel * Math.min(1, mag); eu.vx = nx * k; eu.vy = ny * k; eu.dirX = nx; eu.dirY = ny; eu.faseCorrida += dt * (correndo ? 14 : 10); }
      else { const f = Math.exp(-10 * dt); eu.vx *= f; eu.vy *= f; }
      eu.x = clamp(eu.x + eu.vx * dt, ehGol && dMeu < 0 ? X1 - 165 : X0 + 8, ehGol && dMeu > 0 ? X0 + 165 : X1 - 8); eu.y = clamp(eu.y + eu.vy * dt, Y0 + 8, Y1 - 8);
    }
    function alvoIA(p, dono) {
      const bxN = clamp((bola.x - X0) / FW, 0, 1), byN = clamp((bola.y - Y0) / FH, 0, 1), d = dirTime(p.time);
      if (p.ehGol) {
        const xA = d > 0 ? X0 + 22 + Math.min(35, bxN * 45) : X1 - 22 - Math.min(35, (1 - bxN) * 45);
        return [xA, clamp(CY + (bola.y - CY) * 0.34, GOL_Y0 + 12, GOL_Y1 - 12), 1.05];
      }
      const [, , spx, spy] = VAGAS[p.vaga];
      const atk = dono && dono.time === p.time;
      const bAtk = d > 0 ? bxN : 1 - bxN, bY = d > 0 ? byN : 1 - byN;
      let nx = atk ? clamp(spx * 0.56 + bAtk * 0.42 + (p.vaga >= 8 ? 0.06 : 0.02), 0.12, 0.89)
        : clamp(Math.min(bAtk - 0.04, spx * 0.55 + bAtk * 0.42), 0.11, 0.72);
      let ny = clamp(spy + (bY - spy) * (atk ? 0.22 : 0.34), 0.07, 0.93);
      nx += Math.sin(relogio * 0.9 + p.vaga) * 0.015;
      ny += Math.cos(relogio * 0.8 + p.vaga) * 0.018;
      return [d > 0 ? X0 + nx * FW : X1 - nx * FW, d > 0 ? Y0 + ny * FH : Y0 + (1 - ny) * FH, atk ? 0.95 : 1];
    }
    function atualizarIA(dt) {
      const dono = porId(bola.donoId), pressor = [null, null];
      for (let t = 0; t < 2; t++) {
        let bd = Infinity;
        for (const p of jogadores) { if (p.time !== t || p.ehEu || p.ehGol || p.expulso) continue; const d = dist(p.x, p.y, bola.x, bola.y); if (d < bd) { bd = d; pressor[t] = p; } }
      }
      for (const p of jogadores) {
        if (p.ehEu || p.expulso) continue;
        if (p.caido > 0) { const f = Math.exp(-8 * dt); p.vx *= f; p.vy *= f; p.x = clamp(p.x + p.vx * dt, X0 + 8, X1 - 8); p.y = clamp(p.y + p.vy * dt, Y0 + 8, Y1 - 8); continue; }
        if (p.ehGol && p.mergulhoT > 0) { const f = Math.sin((p.mergulhoT / (p.mergulhoDur || 0.48)) * Math.PI); p.vx = 0; p.vy = p.mergulhoDirY * (55 + 135 * f); p.y = clamp(p.y + p.vy * dt, GOL_Y0 - 22, GOL_Y1 + 22); continue; }
        const dT = dirTime(p.time);
        if (p.ehGol && !dono && p._cdAcao <= 0) {
          const indo = bola.vx * dT < -145, distX = (bola.x - p.x) * dT;
          if (indo && distX > 8 && distX < 245) {
            const tCheg = distX / Math.abs(bola.vx), yPrev = bola.y + bola.vy * tCheg;
            if (tCheg < 0.45 && yPrev >= GOL_Y0 - 22 && yPrev <= GOL_Y1 + 22 && (Math.abs(yPrev - p.y) > 12 || bola.z > 18)) { p.mergulhoT = p.mergulhoDur = 0.48; p._cdAcao = 0.92; p.mergulhoDirY = Math.sign(yPrev - p.y || bola.vy || 1); continue; }
          }
        }
        if (dono && dono.id === p.id) {
          const golX = dT > 0 ? X1 : X0, distGol = dist(p.x, p.y, golX, CY);
          p._iaT -= dt;
          if (p.time === 0 && eu.pedirT > 0 && !eu.ehGol && !eu.expulso && dist(p.x, p.y, eu.x, eu.y) < 390) {
            const d = dist(p.x, p.y, eu.x, eu.y);
            lancarBola(p, eu.x + eu.vx * 0.22 - p.x, eu.y + eu.vy * 0.22 - p.y, clamp(d * 2.1, 360, 520), d > 270 ? 110 : 12, 'passe');
            eu.pedirT = 0; p._iaT = 0.7; continue;
          }
          if (p._iaT <= 0) {
            p._iaT = p.ehGol ? 0.55 : (0.55 + Math.random() * 0.75);
            if (!p.ehGol && distGol < 245) {
              const fT = p.time === 0 ? forcaMeu : forcaAdv;
              lancarBola(p, golX - p.x, CY + (Math.random() - 0.5) * 86 - p.y, 500 + (fT - 60) * 3.5 + Math.random() * 90, 55 + Math.random() * 85, 'chute');
              continue;
            }
            const press = jogadores.some(r => r.time !== p.time && !r.ehGol && !r.expulso && dist(p.x, p.y, r.x, r.y) < 62);
            if (p.ehGol || press || Math.random() < 0.45) {
              const a = escolherAlvoPasse(p, dT, (CY - p.y) * 0.002, p.ehGol);
              if (a) { lancarBola(p, a.x - p.x, a.y - p.y, clamp(dist(p.x, p.y, a.x, a.y) * 2.05, 350, 520), p.ehGol ? 120 : 15, 'passe'); continue; }
            }
          }
          const [nx, ny] = norm(golX - p.x, CY + Math.sin(relogio + p.vaga) * 85 - p.y), v = velBase(p) * 0.9;
          p.vx = nx * v; p.vy = ny * v; p.dirX = nx; p.dirY = ny; p.faseCorrida += dt * 9;
        } else {
          let tx, ty, mult = 1;
          const marca = (!dono || dono.time !== p.time) && (pressor[p.time] === p || (chamarZagT > 0 && p.time === 0 && p.vaga <= 4 && dist(p.x, p.y, bola.x, bola.y) < 220));
          if (marca && !p.ehGol) {
            tx = bola.x; ty = bola.y; mult = 1.08;
            if (dono && dono.time !== p.time && dist(p.x, p.y, bola.x, bola.y) < 24 && p._cdBote <= 0) {
              p._cdBote = 1.65;
              const ehCar = p._cdCar <= 0 && Math.random() < 0.09;
              if (ehCar) { p._cdCar = 4.5; p.carrinhoT = 0.28; }
              const acertou = Math.random() < (dono.ehEu ? 0.36 : 0.48);
              if (!regras?.avaliarFalta(p, dono, ehCar, acertou) && acertou) {
                if (ehCar) { dono.caido = 1.15; dono.caidoDir = Math.atan2(dono.y - p.y, dono.x - p.x); }
                darPosse(p, 0.25, true);
              }
            }
          } else [tx, ty, mult] = alvoIA(p, dono);
          const d = dist(p.x, p.y, tx, ty);
          if (d > 8) { const [nx, ny] = norm(tx - p.x, ty - p.y), v = Math.min(velBase(p) * mult, d * 4.5); p.vx = nx * v; p.vy = ny * v; p.dirX = nx; p.dirY = ny; p.faseCorrida += dt * (v / 17); }
          else { const f = Math.exp(-8 * dt); p.vx *= f; p.vy *= f; }
        }
        p.x = clamp(p.x + p.vx * dt, X0 + 8, X1 - 8); p.y = clamp(p.y + p.vy * dt, Y0 + 8, Y1 - 8);
      }
    }

    function resolverColisoes() {
      for (let i = 0; i < jogadores.length; i++) for (let j = i + 1; j < jogadores.length; j++) {
        const a = jogadores[i], b = jogadores[j];
        if (a.expulso || b.expulso) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= MIN_SEP || d < 1e-4) continue;
        const pen = (MIN_SEP - d) * 0.5, ox = (dx / d) * pen, oy = (dy / d) * pen;
        a.x = clamp(a.x - ox, X0 + 8, X1 - 8); a.y = clamp(a.y - oy, Y0 + 8, Y1 - 8);
        b.x = clamp(b.x + ox, X0 + 8, X1 - 8); b.y = clamp(b.y + oy, Y0 + 8, Y1 - 8);
      }
    }
    function registrarGol(timeMarcou) {
      const autor = porId(bola.ultimoJogadorId), contra = Boolean(autor && autor.time !== timeMarcou);
      const assist = (bola.passeDeId && bola.passeT > 0 && bola.passeDeId !== bola.ultimoJogadorId) ? porId(bola.passeDeId) : null;
      const dados = { time: timeMarcou, autor, assist, contra };
      if (regras?.verificarVarGol(timeMarcou, dados)) return;
      if (regras) { faseT = regras.confirmarGol(dados); return; }
      if (timeMarcou === 0) { estado.gp++; if (!contra && autor?.ehEu) estado.stats.gols++; else if (!contra && assist?.ehEu && assist.time === 0) estado.stats.ass++; }
      else estado.gc++;
      const assistOk = !contra && assist && assist.time === timeMarcou && assist.id !== autor?.id ? (assist.nome || '') : '';
      estado.golsLista.push({ min: Math.max(0, Math.min(90, Math.floor(estado.min) || 0)), time: timeMarcou, autor: contra ? '' : (autor?.nome || ''), assist: assistOk, contra });
      const sub = `${cfg.nomeMeu || 'Seu Time'} ${estado.gp} x ${estado.gc} ${cfg.nomeAdv || 'Adversário'}`;
      banner(_t(contra ? 'jogar.golContra' : 'jogar.gol', contra ? 'GOL CONTRA!' : 'GOOOL!'), sub, timeMarcou === 0 ? '#22c55e' : '#ef4444', 3.0);
      if (typeof cfg.onPlacar === 'function') cfg.onPlacar(estado.gp, estado.gc);
      evento('gol', { time: timeMarcou, autor: autor?.nome || '', assist: assist?.nome || '', contra, gp: estado.gp, gc: estado.gc });
      amb()?.acionarEvento?.(estado.ambiente, 'gol', { lado: dirTime(timeMarcou) }); som()?.apito?.('gol'); som()?.gol?.(timeMarcou === 0);
      estado.fase = 'gol'; faseT = 3.0; bola._proxSaida = timeMarcou === 0 ? 1 : 0;
    }
    function goleiroEncostou(p, px, py, pz) {
      const frente = dirTime(p.time), amostras = [1, 0.5], emPulo = p.mergulhoT > 0;
      if ((px - p.x) * (bola.x - p.x) <= 0 && Math.abs(bola.x - px) > 1e-3) amostras.push(clamp((p.x - px) / (bola.x - px), 0, 1));
      const arco = emPulo ? Math.sin(clamp(1 - p.mergulhoT / (p.mergulhoDur || 0.48), 0, 1) * Math.PI) : 0, dirM = p.mergulhoDirY || 1;
      const indoGol = bola.vx * frente < -80;
      for (const s of amostras) {
        const bx = px + (bola.x - px) * s, by = py + (bola.y - py) * s, bz = pz + (bola.z - pz) * s;
        if (indoGol && (bx - p.x) * frente < -9) continue;
        if (emPulo ? (bz <= 18 + arco * 20 && distSeg(bx, by, p.x - frente * 2, p.y - dirM * 7, p.x + frente * 4, p.y + dirM * (14 + 8 * arco)) <= 13)
          : (p._sairT > 0 ? (bz <= 26 && dist(p.x, p.y, bx, by) <= 18) : (bz <= 24 && Math.hypot((bx - p.x) / 13, (by - p.y) / 16) <= 1))) return true;
      }
      return false;
    }
    function atualizarBola(dt) {
      if (bola._travaDono > 0) bola._travaDono = Math.max(0, bola._travaDono - dt); if (bola._cdAereo > 0) bola._cdAereo = Math.max(0, bola._cdAereo - dt);
      if (bola.passeT > 0 && (bola.passeT = Math.max(0, bola.passeT - dt)) === 0) bola.passeDeId = null;
      const dono = porId(bola.donoId);
      if (dono) {
        const emPulo = dono.ehGol && dono.mergulhoT > 0, arcoP = emPulo ? Math.sin((dono.mergulhoT / (dono.mergulhoDur || 0.48)) * Math.PI) : 0;
        Object.assign(bola, { x: dono.x + (emPulo ? dirTime(dono.time) * 11 : dono.dirX * 13), y: dono.y + (emPulo ? (dono.mergulhoDirY || 1) * 16 : dono.dirY * 13), z: arcoP * 14, vx: dono.vx, vy: dono.vy, vz: 0 }); return;
      }
      const prevX = bola.x, prevY = bola.y, prevZ = bola.z;
      const drag = Math.exp((bola.z > 1 ? -0.35 : -1.55) * dt);
      bola.vx *= drag; bola.vy *= drag; bola.vz -= GRAV * dt;
      bola.x += bola.vx * dt; bola.y += bola.vy * dt; bola.z += bola.vz * dt;
      if (bola.z < 0) { bola.z = 0; bola.vz = Math.abs(bola.vz) > 45 ? -bola.vz * 0.52 : 0; bola._toquesAr = 0; }
      if (Math.min(prevZ, bola.z) < 39) {
        for (const p of jogadores) {
          if (p.expulso || p.caido > 0 || (bola._travaDono > 0 && p.id === bola.ultimoJogadorId)) continue;
          if (p.ehGol) { if (!goleiroEncostou(p, prevX, prevY, prevZ)) continue; }
          else if (bola.z >= 38 || dist(p.x, p.y, bola.x, bola.y) > (p.carrinhoT > 0 ? 32 : 19)) continue;
          const velB = Math.hypot(bola.vx, bola.vy);
          if (p.ehGol && velB > 220 && bola.ultimoTime !== p.time) {
            if (p.mergulhoT <= 0.14 && Math.abs(bola.y - p.y) > 5) { p.mergulhoT = p.mergulhoDur = 0.44; p.mergulhoDirY = Math.sign((bola.y - p.y) || p.vy || 1); }
            if (p.ehEu && (bola.chuteAlvoMeuGol || bola.vx * dirTime(p.time) < -140)) { estado.stats.def++; feedback(_t('jogar.defesa', 'DEFESAÇA!'), p.x, p.y - 26, '#38bdf8'); evento('defesa'); som()?.quaseGol?.(); amb()?.acionarEvento?.(estado.ambiente, 'quase', { lado: dirTime(1) }); }
            else if (!p.ehEu && velB > 350) { feedback(_t('jogar.defesa', 'DEFESAÇA!'), p.x, p.y - 26, '#38bdf8'); som()?.quaseGol?.(); amb()?.acionarEvento?.(estado.ambiente, 'quase', { lado: dirTime(p.time === 0 ? 1 : 0) }); }
            if (velB > 440 && Math.random() < 0.5) {
              Object.assign(bola, { ultimoTime: p.time, ultimoJogadorId: p.id, passeDeId: null, passeT: 0, vx: dirTime(p.time) * 210, vy: (Math.random() - 0.5) * 240, vz: 90, _travaDono: 0.25, _cdAereo: 0, _toquesAr: 0, chuteAlvoMeuGol: false });
              break;
            }
          } else if (!p.ehGol && (bola.z >= 30 || (velB > 440 && bola.ultimoTime !== p.time))) {
            const noAr = bola.z >= 30;
            if (noAr && (bola._cdAereo > 0 || bola._toquesAr >= 2)) { if (bola._toquesAr >= 2 && bola._travaDono <= 0) { darPosse(p, 0.16); break; } continue; }
            const [hx, hy] = norm(p.dirX || dirTime(p.time), p.dirY || 0);
            Object.assign(bola, { ultimoTime: p.time, ultimoJogadorId: p.id, passeDeId: null, passeT: 0, chuteAlvoMeuGol: false, _travaDono: 0.18, _cdAereo: noAr ? 0.3 : 0.22, _toquesAr: noAr ? bola._toquesAr + 1 : 0, vx: noAr ? hx * 210 + bola.vx * 0.25 : -bola.vx * 0.45 + hx * 90, vy: noAr ? hy * 210 + bola.vy * 0.25 + (Math.random() - 0.5) * 80 : bola.vy * 0.55 + (Math.random() - 0.5) * 140, vz: noAr ? Math.min(bola.vz * 0.2, -25) : clamp(bola.vz * 0.35, 25, 85) }); break;
          }
          if (bola._travaDono <= 0) { darPosse(p, 0.16); break; }
        }
      }
      if (estado.fase !== 'jogando') return;
      const naBoca = bola.y >= GOL_Y0 && bola.y <= GOL_Y1, naTrave = Math.abs(bola.y - GOL_Y0) < 8 || Math.abs(bola.y - GOL_Y1) < 8;
      if ((bola.x <= X0 + 4 || bola.x >= X1 - 4) && naTrave && bola.z < GOL_Z + 8) {
        bola.vx = -bola.vx * 0.72; bola.vy += bola.y < CY ? -80 : 80; bola.x = clamp(bola.x, X0 + 6, X1 - 6);
        feedback('NA TRAVE!', bola.x, bola.y - 22, '#fb923c'); som()?.trave?.(); som()?.quaseGol?.(); amb()?.acionarEvento?.(estado.ambiente, 'quase', { lado: bola.x < CX ? -1 : 1 }); return;
      }
      if (bola.x < X0 && naBoca && bola.z <= GOL_Z) return registrarGol(estado.ladoMeu > 0 ? 1 : 0);
      if (bola.x > X1 && naBoca && bola.z <= GOL_Z) return registrarGol(estado.ladoMeu > 0 ? 0 : 1);
      if (bola.y < Y0 || bola.y > Y1) {
        if (regras?.tratarSaida?.('lateral', bola.x, bola.y)) return;
        bola.y = clamp(bola.y, Y0 + 10, Y1 - 10);
        const perto = jogadores.filter(p => p.time === (bola.ultimoTime === 0 ? 1 : 0) && !p.ehGol && !p.expulso).sort((a, b) => dist(a.x, a.y, bola.x, bola.y) - dist(b.x, b.y, bola.x, bola.y))[0];
        if (perto) { perto.x = clamp(bola.x, X0 + 20, X1 - 20); perto.y = bola.y; darPosse(perto, 0.25, true); }
      } else if (bola.x < X0 || bola.x > X1) {
        if (regras?.tratarSaida?.('fundo', bola.x, bola.y)) return;
        const esq = bola.x < X0, golDono = esq ? (estado.ladoMeu > 0 ? 0 : 1) : (estado.ladoMeu > 0 ? 1 : 0);
        const gk = jogadores.find(p => p.time === golDono && p.ehGol && !p.expulso) || jogadores.find(p => p.time === golDono && !p.expulso);
        if (gk) { gk.x = esq ? X0 + 34 : X1 - 34; gk.y = CY; darPosse(gk, 0.3, true); }
      }
    }
    function finalizarPartida() {
      if (estado.encerrado) return;
      estado.encerrado = true; estado.fase = 'fim'; estado.min = 90; estado.acrescimoAtivo = 0; estado.minExtra = 0; estado.bolaParada = null;
      amb()?.encerrarVar?.(estado.ambiente);
      const res = obterResultado(); banner(_t('jogar.fimDeJogo', 'FIM DE JOGO'), placarSub(res.pen), '#ffd84a', 99, true);
      if (typeof cfg.onFim === 'function') cfg.onFim(res);
    }
    function passo(dtRaw) {
      const dt = clamp(Number(dtRaw) || 0, 0, 0.05);
      if (estado.pausado || estado.encerrado || estado.fase === 'sorteio' || dt <= 0) return;
      relogio += dt;
      if (estado.ambiente) {
        const jogsAmb = jogadores.filter(p => !p.expulso).map(p => ({ x: p.x, y: p.y, time: p.time, t: p.time, eu: p.ehEu, gk: p.ehGol }));
        if (estado.fase !== 'var') amb()?.gravarFrameReplay?.(estado.ambiente, { bx: bola.x, by: bola.y, bz: bola.z / 680, jogs: jogsAmb }, dt);
        amb()?.atualizar?.(estado.ambiente, dt, { geom: geomAmb, ladoMeu: estado.ladoMeu, varAtivo: estado.fase === 'var' || Boolean(estado.varInfo?.ativo), bola, jogadores: jogsAmb });
      }
      if (estado.feedback && (estado.feedback.t -= dt) <= 0) estado.feedback = null;
      if (estado.banner && !estado.banner.fixo && (estado.banner.t -= dt) <= 0) estado.banner = null;
      for (const p of jogadores) if (!p.expulso && p.caido > 0) {
        p.caido = Math.max(0, p.caido - dt);
        if (estado.fase !== 'jogando') { const f = Math.exp(-8 * dt); p.vx *= f; p.vy *= f; p.x = clamp(p.x + p.vx * dt, X0 + 8, X1 - 8); p.y = clamp(p.y + p.vy * dt, Y0 + 8, Y1 - 8); }
      }
      eventos?.passoTempo(dt);
      if (regras?.passoRegras(dt)) return;
      if (estado.fase === 'encerrando') { if ((faseT -= dt) <= 0) finalizarPartida(); return; }
      if (estado.fase === 'gol' || estado.fase === 'intervalo') {
        if ((faseT -= dt) <= 0) {
          const ehInt = estado.fase === 'intervalo';
          if (ehInt) { estado.ladoMeu = -estado.ladoMeu; banner(_t('jogar.trocaLado', 'Troca de lado!'), placarSub(), '#38bdf8', 2.0); }
          estado.fase = 'jogando'; posicionarSaida(ehInt ? (estado.saidaInicial === 0 ? 1 : 0) : bola._proxSaida); som()?.apito?.('curto');
        } return;
      }
      for (const p of jogadores) { if (!p.expulso) for (const k of ['carrinhoT', 'mergulhoT', 'chuteT', 'pedirT', '_cdCar', '_cdBote', '_cdAcao', '_cdFalta', '_sairT']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt); }
      if (chamarZagT > 0) chamarZagT = Math.max(0, chamarZagT - dt);
      if (estado.carga.ativa) {
        if (bola.donoId !== eu.id || estado.euExpulso || eu.caido > 0) estado.carga = { ativa: false, tipo: null, valor: 0 };
        else if ((estado.carga.valor = clamp(estado.carga.valor + dt * 1.25, 0, 1)) >= 1) executarChuteEu(1);
      }
      atualizarEu(dt); atualizarIA(dt); resolverColisoes(); atualizarBola(dt);
      const dono = porId(bola.donoId);
      estado.temBola = Boolean(dono && dono.ehEu); estado.timeTemBola = Boolean(dono && dono.time === 0);
      const fimTempo = eventos ? eventos.avancarRelogio(dt) : ((estado.min = Math.min(90, estado.min + dt * (90 / Math.max(30, Number(cfg.duracaoSeg) || (typeof TEMPOS_JOGO !== 'undefined' && TEMPOS_JOGO.jogar?.segundos) || 240)))), (estado.tempoParte === 1 && estado.min >= 45 ? 'intervalo' : estado.min >= 90 ? 'fim' : null));
      if (fimTempo === 'intervalo') {
        estado.tempoParte = 2; estado.min = 45; estado.fase = 'intervalo'; faseT = 2.3;
        estado.carga = { ativa: false, tipo: null, valor: 0 }; Object.assign(bola, { vx: 0, vy: 0, vz: 0 });
        banner(_t('jogar.intervalo', 'INTERVALO'), `${_t('jogar.fimPrimeiroTempo', 'Fim do 1º tempo')} · ${placarSub()}`, '#38bdf8', 2.3); evento('intervalo'); som()?.apito?.('longo');
      } else if (fimTempo === 'fim') {
        estado.fase = 'encerrando'; faseT = 2.2;
        estado.carga = { ativa: false, tipo: null, valor: 0 }; Object.assign(bola, { donoId: null, vx: 0, vy: 0, vz: 0 });
        banner(_t('jogar.fimDeJogo', 'FIM DE JOGO'), placarSub(obterResultado().pen), '#ffd84a', 2.5); evento('fim'); som()?.apito?.('fim');
      }
    }
    function simularResto() {
      if (estado.encerrado) return;
      const frac = clamp((90 - estado.min) / 90, 0, 1), dif = (forcaMeu - forcaAdv) / 14;
      const pois = lam => { let L = Math.exp(-lam), k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; };
      const gAdd = pois(Math.max(0.15, (1.25 + dif * 0.45) * frac)), cAdd = pois(Math.max(0.15, (1.15 - dif * 0.45) * frac));
      estado.gp += gAdd; estado.gc += cAdd;
      const linhaMeu = jogadores.filter(p => p.time === 0 && !p.expulso && !p.ehGol && !p.ehEu);
      const linhaAdv = jogadores.filter(p => p.time === 1 && !p.expulso && !p.ehGol);
      const sortJog = (lista, exc) => { const f = lista.filter(p => p.nome !== exc); return f.length ? f[Math.floor(Math.random() * f.length)].nome : ''; };
      const minSim = () => Math.max(Math.min(89, Math.floor(estado.min) + 1), Math.min(90, Math.floor(estado.min + Math.random() * Math.max(1, 90 - estado.min))));
      if (!estado.euExpulso) {
        if (ehGol) estado.stats.def += Math.round((2 + Math.random() * 3) * frac);
        else {
          for (let i = 0; i < gAdd; i++) {
            const r = Math.random();
            if (r < (ovrEu > 80 ? 0.42 : 0.28)) { estado.stats.gols++; estado.golsLista.push({ min: minSim(), time: 0, autor: eu.nome, assist: Math.random() < 0.7 ? sortJog(linhaMeu, eu.nome) : '', contra: false }); }
            else if (r < 0.56) { estado.stats.ass++; estado.golsLista.push({ min: minSim(), time: 0, autor: sortJog(linhaMeu, ''), assist: eu.nome, contra: false }); }
            else { const aut = sortJog(linhaMeu, ''); estado.golsLista.push({ min: minSim(), time: 0, autor: aut, assist: Math.random() < 0.7 ? sortJog(linhaMeu, aut) : '', contra: false }); }
          }
          estado.stats.des += Math.round(Math.random() * 2 * frac);
        }
      } else {
        for (let i = 0; i < gAdd; i++) { const aut = sortJog(linhaMeu, ''); estado.golsLista.push({ min: minSim(), time: 0, autor: aut, assist: Math.random() < 0.7 ? sortJog(linhaMeu, aut) : '', contra: false }); }
      }
      if (ehGol && !estado.euExpulso) {
        for (let i = 0; i < gAdd; i++) { const aut = sortJog(linhaMeu, ''); estado.golsLista.push({ min: minSim(), time: 0, autor: aut, assist: Math.random() < 0.7 ? sortJog(linhaMeu, aut) : '', contra: false }); }
      }
      for (let i = 0; i < cAdd; i++) { const aut = sortJog(linhaAdv, ''); estado.golsLista.push({ min: minSim(), time: 1, autor: aut, assist: Math.random() < 0.7 ? sortJog(linhaAdv, aut) : '', contra: false }); }
      if (typeof cfg.onPlacar === 'function') cfg.onPlacar(estado.gp, estado.gc);
      finalizarPartida();
    }
    function obterResultado() {
      const s = estado.stats, sg = estado.gc === 0;
      const bruto = ehGol ? 6.3 + (sg ? 0.9 : 0) + s.def * 0.35 - estado.gc * 0.45 + (estado.gp > estado.gc ? 0.2 : 0)
        : 6.2 + s.gols * 1.05 + s.ass * 0.65 + s.des * 0.22 + Math.min(0.6, s.passesCertos * 0.06) + (estado.gp > estado.gc ? 0.25 : estado.gp < estado.gc ? -0.2 : 0);
      let pen = null;
      if (cfg.mataMata && estado.gp === estado.gc) {
        if (!penCache) { let a = 0, b = 0; for (let i = 0; i < 5; i++) { if (Math.random() < 0.78) a++; if (Math.random() < 0.76) b++; } while (a === b) { if (Math.random() < 0.76) a++; if (Math.random() < 0.75) b++; } penCache = [a, b]; }
        pen = penCache;
      }
      return { gp: estado.gp, gc: estado.gc, gols: s.gols, ass: s.ass, des: s.des, def: s.def, sg, sofridos: estado.gc, nota: +clamp(bruto, 4.5, 10).toFixed(1), pen, cartoes: { euAmarelos: eu.amarelos, euVermelho: eu.expulso }, subsFeitas: estado.subsFeitas.slice(), golsLista: estado.golsLista.map(g => ({ ...g })) };
    }
    const aplicarSorteio = (ladoMeu, saidaInicial) => { estado.ladoMeu = ladoMeu === -1 ? -1 : 1; estado.saidaInicial = saidaInicial === 1 ? 1 : 0; estado.pausado = false; estado.fase = 'jogando'; posicionarSaida(estado.saidaInicial); som()?.apito?.('curto'); };
    function exportarEstado() {
      const emInt = estado.fase === 'intervalo', fim = estado.encerrado || estado.fase === 'encerrando';
      const proxSaida = emInt ? (estado.saidaInicial === 0 ? 1 : 0) : (estado.fase === 'gol' || estado.fase === 'comemoracao' ? bola._proxSaida : null);
      return {
        v: 1, sorteioFeito: estado.fase !== 'sorteio', min: +estado.min.toFixed(2), tempoParte: estado.tempoParte,
        fase: fim ? 'fim' : (estado.fase === 'sorteio' ? 'sorteio' : 'jogando'), encerrado: fim,
        gp: estado.gp, gc: estado.gc, ladoMeu: emInt ? -estado.ladoMeu : estado.ladoMeu, saidaInicial: estado.saidaInicial,
        euExpulso: estado.euExpulso, acrescimo1: estado.acrescimo1, acrescimo2: estado.acrescimo2, acrescimoAtivo: estado.acrescimoAtivo, minExtra: estado.minExtra,
        stats: { ...estado.stats }, golsLista: estado.golsLista.map(g => ({ ...g })), subsFeitas: estado.subsFeitas.map(s => ({ ...s })), subsPendentes: [estado.subsPendentes[0] || 0, estado.subsPendentes[1] || 0],
        pen: penCache ? [...penCache] : null, proxSaida,
        bola: estado.fase === 'jogando' ? { x: Math.round(bola.x), y: Math.round(bola.y), z: Math.round(bola.z), donoId: bola.donoId, ultimoTime: bola.ultimoTime, ultimoJogadorId: bola.ultimoJogadorId } : null,
        jogadores: jogadores.map(p => ({ id: p.id, nome: p.nome, num: p.num, x: Math.round(p.x), y: Math.round(p.y), dirX: +p.dirX.toFixed(2), dirY: +p.dirY.toFixed(2), stamina: +p.stamina.toFixed(2), amarelos: p.amarelos, expulso: p.expulso, sub: Boolean(p._jaSubstituido) }))
      };
    }
    function restaurarEstado(snap) {
      if (!snap || typeof snap !== 'object') return false;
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
      if (Array.isArray(snap.pen) && snap.pen.length === 2) penCache = [Number(snap.pen[0]) || 0, Number(snap.pen[1]) || 0];
      if (Array.isArray(snap.jogadores)) for (const sj of snap.jogadores) {
        const p = porId(sj?.id); if (!p) continue;
        if (sj.nome) p.nome = String(sj.nome); if (Number(sj.num) > 0) p.num = Number(sj.num);
        p.stamina = clamp(Number(sj.stamina ?? 1), 0, 1); p.amarelos = Math.max(0, Math.floor(Number(sj.amarelos) || 0)); p.expulso = Boolean(sj.expulso); p._jaSubstituido = Boolean(sj.sub);
        if (snap.bola && Number.isFinite(sj.x) && Number.isFinite(sj.y)) { p.x = clamp(sj.x, X0 - 60, X1 + 60); p.y = clamp(sj.y, Y0 - 40, Y1 + 40); if (Number.isFinite(sj.dirX)) p.dirX = sj.dirX; if (Number.isFinite(sj.dirY)) p.dirY = sj.dirY; p.vx = p.vy = p.carrinhoT = p.mergulhoT = p.caido = 0; }
      }
      if (snap.encerrado || snap.fase === 'fim') {
        estado.encerrado = true; estado.fase = 'fim'; estado.min = 90; estado.acrescimoAtivo = 0; estado.minExtra = 0; estado.pausado = false;
        banner(_t('jogar.fimDeJogo', 'FIM DE JOGO'), placarSub(obterResultado().pen), '#ffd84a', 99, true);
      } else if (snap.sorteioFeito) {
        estado.encerrado = false; estado.fase = 'jogando'; estado.pausado = true;
        if (snap.bola) Object.assign(bola, { x: clamp(snap.bola.x, X0 + 8, X1 - 8), y: clamp(snap.bola.y, Y0 + 8, Y1 - 8), z: Math.max(0, Number(snap.bola.z) || 0), vx: 0, vy: 0, vz: 0, donoId: snap.bola.donoId ?? null, ultimoTime: snap.bola.ultimoTime === 1 ? 1 : 0, ultimoJogadorId: snap.bola.ultimoJogadorId ?? null, passeDeId: null, passeT: 0, chuteAlvoMeuGol: false, _travaDono: 0.15 });
        else posicionarSaida(snap.proxSaida === 1 || snap.proxSaida === 0 ? snap.proxSaida : estado.saidaInicial);
        const dono = porId(bola.donoId); estado.temBola = Boolean(dono && dono.ehEu); estado.timeTemBola = Boolean(dono && dono.time === 0);
      } else { estado.fase = cfg.comSorteio ? 'sorteio' : 'jogando'; posicionarSaida(estado.saidaInicial); }
      return true;
    }
    const geom = { X0, X1, Y0, Y1, CX, CY, GOL_Y0, GOL_Y1 };
    if (typeof window !== 'undefined' && typeof window.JogarEventos?.criar === 'function') eventos = window.JogarEventos.criar({ estado, cfg, geom, banner, evento });
    if (typeof window !== 'undefined' && typeof window.JogarRegras?.criar === 'function') regras = window.JogarRegras.criar({ estado, input, cfg, geom, porId, velBase, feedback, banner, evento, posicionarSaida, darPosse, lancarBola, escolherAlvoPasse, setFaseT: v => { faseT = v; } });
    posicionarSaida(estado.saidaInicial);
    if (cfg.estadoInicial) restaurarEstado(cfg.estadoInicial);
    return { estado, input, acao, passo, aplicarSorteio, exportarEstado, restaurarEstado, pausar: b => { estado.pausado = Boolean(b); }, simularResto, obterResultado, resultado: obterResultado };
  }
  window.JogarMotor = { criar };
})();
