// ===== MOTOR: JOGAR PARTIDA (física 2D+Z, IA tática, controles linha e goleiro) =====
(() => {
  const X0 = 55, X1 = 995, Y0 = 45, Y1 = 635, FW = 940, FH = 590, CX = 525, CY = 340;
  const GOL_Y0 = 285, GOL_Y1 = 395, GOL_Z = 48, MIN_SEP = 28, GRAV = 460;
  const JE = window.JogarEstado;
  const VAGAS = JE.VAGAS, MAPA_VAGA = JE.MAPA_VAGA;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const distSeg = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy, t = l2 > 1e-5 ? clamp(((px - ax) * vx + (py - ay) * vy) / l2, 0, 1) : 0; return Math.hypot(px - (ax + vx * t), py - (ay + vy * t)); };
  const norm = (x, y) => { const d = Math.hypot(x, y); return d > 1e-5 ? [x / d, y / d] : [1, 0]; };
  const _t = (c, fb) => (typeof tt === 'function' ? tt(c, fb) : (typeof t === 'function' && t(c) !== c ? t(c) : fb));

  function criar(cfg = {}) {
    const ehGol = Boolean(cfg.ehGol || cfg.pos === 'GOL'), vagaEu = ehGol ? 0 : (MAPA_VAGA[cfg.pos] ?? 9);
    const ovrEu = clamp(Number(cfg.ovr || 72), 45, 99), forcaMeu = clamp(Number(cfg.r?.time?.f || ovrEu), 50, 96);
    const forcaAdv = clamp(Number(cfg.r?.adv?.f || (forcaMeu - 2 + Math.random() * 5)), 50, 96);
    const IA = window.JogarIA;
    const perfis = [IA.criarPerfilTime(forcaMeu, forcaAdv), IA.criarPerfilTime(forcaAdv, forcaMeu)];
    const corCasa = cfg.corCasa || '#1d6fd8', corFora = cfg.corFora || '#d83838', corGolCasa = cfg.corGolCasa || '#f5c542', corGolFora = cfg.corGolFora || '#38c77a';
    const som = () => (typeof window !== 'undefined' ? window.PartidaSom : null);
    const amb = () => (typeof window !== 'undefined' ? window.EstadioAmbiente : null);
    const geomAmb = { W: 1050, H: 680, MX: X0, MY: Y0, x0: X0, x1: X1, y0: Y0, y1: Y1, cx: CX, cy: CY, golY0: GOL_Y0, golY1: GOL_Y1 };
    const ambiente = amb()?.criar?.({ geom: geomAmb, ladoMeu: cfg.ladoMeu === -1 ? -1 : 1, cores: { meu: { c1: corCasa, c2: corGolCasa }, adv: { c1: corFora, c2: corGolFora } }, bancos: { meu: cfg.bancoMeu, adv: cfg.bancoAdv } }) || null;
    const jogadores = JE.criarJogadores(cfg, vagaEu, { corCasa, corFora, corGolCasa, corGolFora }, CX, CY);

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
      eu, temBola: false, timeTemBola: false, feedback: null, ambiente, campo: { mx: X0, my: Y0, cw: FW, ch: FH }, perfis,
      ...(JE.criarExtras ? JE.criarExtras(cfg) : {})
    };
    const input = { mx: 0, my: 0, sprint: false, gesto: null };
    let faseT = 0, relogio = 0, chamarZagT = 0, penCache = null;

    const dirTime = tm => (tm === 0 ? estado.ladoMeu : -estado.ladoMeu);
    const porId = id => (id ? jogadores.find(j => j.id === id) || null : null);
    const velBase = p => IA.velBaseJogador(p, perfis, ovrEu);
    const feedback = (txt, x, y, cor = '#ffe066') => { estado.feedback = { txt, x: clamp(x, X0 + 40, X1 - 40), y: clamp(y, Y0 + 25, Y1 - 25), t: 1.15, cor }; };
    const banner = (txt, sub, cor, t = 2, fixo = false) => { estado.banner = { txt, texto: txt, sub: sub || '', cor: cor || '#f8fafc', t, dur: t, fixo }; };
    const placarSub = (pen = null) => `${cfg.nomeMeu || _t('jogar.seuTime', 'Seu Time')} ${estado.gp} x ${estado.gc} ${cfg.nomeAdv || _t('jogar.adversario', 'Adversário')}${pen ? ` · ${_t('jogar.pen.placarCurto', 'Pênaltis')} ${pen[0]} x ${pen[1]}` : ''}`;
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
    // contagem 3..2..1: alvos vêm de posicionarSaida; jogadores caminham até eles e nada mais se move
    const CONTAGEM_SEG = 3.2;
    function iniciarContagem(timeSaida, espera = 0) {
      const ant = jogadores.map(p => [p, p.x, p.y]);
      posicionarSaida(timeSaida);
      const mov = [];
      for (const [p, x0, y0] of ant) { if (p.expulso) continue; mov.push({ id: p.id, x0, y0, x1: p.x, y1: p.y }); p.x = x0; p.y = y0; }
      const dur = Math.max(0, Number(espera) || 0) + CONTAGEM_SEG;
      estado.fase = 'contagem'; estado.contagem = { t: dur, dur, espera: dur - CONTAGEM_SEG, timeSaida, mov }; faseT = 0;
    }
    function atualizarContagem(dt) {
      const c = estado.contagem;
      if (!c) { estado.fase = 'jogando'; return; }
      c.t = Math.max(0, c.t - dt);
      const k = clamp((c.dur - c.t) / Math.max(0.01, c.dur * 0.85), 0, 1), e = k * k * (3 - 2 * k);
      for (const m of c.mov) {
        const p = jogadores.find(j => j.id === m.id); if (!p || p.expulso) continue;
        const nx = m.x0 + (m.x1 - m.x0) * e, ny = m.y0 + (m.y1 - m.y0) * e;
        p.vx = (nx - p.x) / dt; p.vy = (ny - p.y) / dt; p.x = nx; p.y = ny;
        const sp = Math.hypot(p.vx, p.vy);
        if (sp > 1) { p.dirX = p.vx / sp; p.dirY = p.vy / sp; p.faseCorrida = (p.faseCorrida || 0) + dt * (sp / 17); }
      }
      Object.assign(bola, { x: CX, y: CY, z: 0, vx: 0, vy: 0, vz: 0 });
      if (c.t > 0) return;
      for (const m of c.mov) { const p = jogadores.find(j => j.id === m.id); if (p && !p.expulso) { p.x = m.x1; p.y = m.y1; p.vx = p.vy = p.dirY = 0; p.dirX = dirTime(p.time); } }
      estado.contagem = null; estado.fase = 'jogando'; som()?.apito?.('curto');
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
      if (ehGol) { lancarBola(eu, dMeu, clamp(input.my * 0.55, -0.45, 0.45), 520 + f * 220, 145 + f * 85, 'chute'); feedback(_t('jogar.tiroMeta', 'TIRO DE META'), eu.x, eu.y - 24, '#7dd3fc'); }
      else { lancarBola(eu, dx, dy, 470 + f * 300 + (ovrEu - 70) * 2.2, 50 + f * 155, 'chute'); feedback(f > 0.78 ? _t('jogar.fb.bomba', 'BOMBA!') : _t('jogar.fb.chute', 'CHUTE!'), eu.x, eu.y - 24, '#fbbf24'); }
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
            feedback(_t('jogar.fb.passe', 'PASSE'), eu.x, eu.y - 24, '#93c5fd');
          } else if (nome === 'especial' && fase !== 'up') {
            const a = escolherAlvoPasse(eu, dMeu, dy * 0.4, true);
            lancarBola(eu, a ? a.x + 55 * dMeu - eu.x : dMeu, a ? a.y - eu.y : dy * 0.35, 560, 175, 'passe');
            feedback(_t('jogar.fb.lancamento', 'LANÇAMENTO'), eu.x, eu.y - 24, '#a78bfa');
          }
        } else if (fase !== 'up') {
          if (nome === 'chute' && eu._cdAcao <= 0) {
            eu.mergulhoT = eu.mergulhoDur = 0.48; eu._cdAcao = 0.85;
            eu.mergulhoDirY = Math.abs(input.my) > 0.18 ? Math.sign(input.my) : Math.sign(bola.y - eu.y || 1);
            feedback(_t('jogar.fb.ponte', 'PONTE!'), eu.x, eu.y - 24, '#38bdf8');
          } else if (nome === 'passe' && eu._cdAcao <= 0) {
            eu._sairT = 0.45; eu._cdAcao = 0.6; feedback(_t('jogar.fb.abafar', 'ABAFAR!'), eu.x, eu.y - 24, '#4ade80');
          } else if (nome === 'especial') {
            chamarZagT = 2.0;
            const xBase = dMeu > 0 ? X0 + 26 : X1 - 26;
            eu.x = clamp(eu.x + (xBase - eu.x) * 0.45, dMeu > 0 ? X0 + 12 : X1 - 95, dMeu > 0 ? X0 + 95 : X1 - 12);
            eu.y = clamp(eu.y + (clamp(CY + (bola.y - CY) * 0.45, GOL_Y0 + 16, GOL_Y1 - 16) - eu.y) * 0.55, GOL_Y0, GOL_Y1);
            feedback(_t('jogar.fb.marcacao', 'MARCAÇÃO!'), eu.x, eu.y - 24, '#facc15');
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
          feedback(_t('jogar.fb.passe', 'PASSE'), eu.x, eu.y - 24, '#93c5fd');
        } else if (nome === 'especial' && fase !== 'up') {
          const a = escolherAlvoPasse(eu, temDir ? dx : dMeu, temDir ? dy : 0, true);
          lancarBola(eu, a ? a.x + 65 * dMeu - eu.x : (temDir ? dx : dMeu), a ? a.y - eu.y : dy * 0.5, a ? clamp(dist(eu.x, eu.y, a.x, a.y) * 1.9, 430, 590) : 520, 168, 'passe');
          feedback(_t('jogar.fb.enfiada', 'ENFIADA!'), eu.x, eu.y - 24, '#c084fc');
        }
      } else if (fase !== 'up') {
        if (nome === 'chute' && eu._cdBote <= 0) {
          eu._cdBote = 0.62; eu.chuteT = 0.18;
          const [nx, ny] = norm(bola.x - eu.x, bola.y - eu.y); eu.vx += nx * 120; eu.vy += ny * 120;
          if (!tentarRoubo(eu, 30, false)) feedback(_t('jogar.fb.bote', 'BOTE'), eu.x, eu.y - 22, '#e2e8f0');
        } else if (nome === 'passe' || nome === 'pedir') {
          eu.pedirT = 1.65; feedback(_t('jogar.passaGrito', 'TOCA!'), eu.x, eu.y - 24, '#fde047');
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
      eu.stamina = clamp(eu.stamina + (correndo ? -0.24 : 0.14) * dt, 0, eu.ressaca ? 0.65 : 1);
      const vel = velBase(eu) * (correndo ? 1.33 : 1) * (bola.donoId === eu.id ? 0.92 : 1);
      if (mag > 0.08) { const [nx, ny] = norm(input.mx, input.my), k = vel * Math.min(1, mag); eu.vx = nx * k; eu.vy = ny * k; eu.dirX = nx; eu.dirY = ny; eu.faseCorrida += dt * (correndo ? 14 : 10); }
      else { const f = Math.exp(-10 * dt); eu.vx *= f; eu.vy *= f; }
      eu.x = clamp(eu.x + eu.vx * dt, ehGol && dMeu < 0 ? X1 - 165 : X0 + 8, ehGol && dMeu > 0 ? X0 + 165 : X1 - 8); eu.y = clamp(eu.y + eu.vy * dt, Y0 + 8, Y1 - 8);
    }
    function atualizarIA(dt) {
      IA.atualizarIA(dt, {
        jogadores, bola, eu, geom: { X0, X1, Y0, Y1, FW, FH, CX, CY, GOL_Y0, GOL_Y1 },
        VAGAS, dirTime, porId, perfis, velBase, lancarBola, darPosse, regras, chamarZagT, ovrEu, relogio
      });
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
      let autor = porId(bola.ultimoJogadorId);
      if (!autor) {
        autor = jogadores.filter(p => p.time === timeMarcou && !p.expulso && !p.ehGol)
          .sort((a, b) => dist(a.x, a.y, bola.x, bola.y) - dist(b.x, b.y, bola.x, bola.y))[0] || null;
      }
      const contra = Boolean(autor && autor.time !== timeMarcou);
      const assist = (bola.passeDeId && bola.passeT > 0 && bola.passeDeId !== bola.ultimoJogadorId) ? porId(bola.passeDeId) : null;
      const dados = { time: timeMarcou, autor, assist, contra };
      if (regras?.verificarVarGol(timeMarcou, dados)) return;
      if (regras) { faseT = regras.confirmarGol(dados); return; }
      const autorRes = JE.resolverJogadorEscalacao ? JE.resolverJogadorEscalacao(cfg, autor ? autor.time : timeMarcou, autor) : { nome: autor?.nome || '', num: autor?.num || 0 };
      const assistCand = !contra && assist && assist.time === timeMarcou && assist.id !== autor?.id ? assist : null;
      const assistRes = assistCand && JE.resolverJogadorEscalacao ? JE.resolverJogadorEscalacao(cfg, timeMarcou, assistCand) : { nome: assistCand?.nome || '', num: assistCand?.num || 0 };
      const autorNome = autorRes.nome || autor?.nome || '', autorNum = autorRes.num || autor?.num || 0;
      const assistOk = assistRes.nome && assistRes.nome !== autorNome ? assistRes.nome : '', assistNum = assistOk ? assistRes.num : 0;
      if (timeMarcou === 0) { estado.gp++; if (!contra && autor?.ehEu) estado.stats.gols++; else if (!contra && assistCand?.ehEu) estado.stats.ass++; }
      else estado.gc++;
      estado.golsLista.push({ min: Math.max(0, Math.min(90, Math.floor(estado.min) || 0)), time: timeMarcou, autor: contra ? '' : autorNome, autorNum: contra ? 0 : autorNum, assist: assistOk, assistNum, contra, ...(contra && autorNome ? { autorContra: autorNome, autorContraNum: autorNum } : {}) });
      const placar = `${cfg.nomeMeu || _t('jogar.seuTime', 'Seu Time')} ${estado.gp} x ${estado.gc} ${cfg.nomeAdv || _t('jogar.adversario', 'Adversário')}`;
      const sub = autorNome ? `${placar} · ${autorNome}` : placar;
      banner(_t(contra ? 'jogar.golContra' : 'jogar.gol', contra ? 'GOL CONTRA!' : 'GOOOL!'), sub, timeMarcou === 0 ? '#22c55e' : '#ef4444', 3.0);
      if (typeof cfg.onPlacar === 'function') cfg.onPlacar(estado.gp, estado.gc);
      evento('gol', { time: timeMarcou, autor: autorNome, autorNum, assist: assistOk, assistNum, contra, gp: estado.gp, gc: estado.gc });
      amb()?.acionarEvento?.(estado.ambiente, 'gol', { lado: dirTime(timeMarcou) }); som()?.apito?.('gol'); som()?.gol?.(timeMarcou === 0);
      estado.fase = 'gol'; faseT = 3.0; bola._proxSaida = timeMarcou === 0 ? 1 : 0;
    }
    function goleiroEncostou(p, px, py, pz) {
      const frente = dirTime(p.time), amostras = [1, 0.5], emPulo = p.mergulhoT > 0;
      const alc = p.ehEu ? clamp(1 + (ovrEu - 72) * 0.004, 0.95, 1.12) : perfis[p.time].gkAlcance;
      if ((px - p.x) * (bola.x - p.x) <= 0 && Math.abs(bola.x - px) > 1e-3) amostras.push(clamp((p.x - px) / (bola.x - px), 0, 1));
      const arco = emPulo ? Math.sin(clamp(1 - p.mergulhoT / (p.mergulhoDur || 0.48), 0, 1) * Math.PI) : 0, dirM = p.mergulhoDirY || 1;
      const indoGol = bola.vx * frente < -80;
      for (const s of amostras) {
        const bx = px + (bola.x - px) * s, by = py + (bola.y - py) * s, bz = pz + (bola.z - pz) * s;
        if (indoGol && (bx - p.x) * frente < -9) continue;
        if (emPulo ? (bz <= (18 + arco * 20) * alc && distSeg(bx, by, p.x - frente * 2, p.y - dirM * 7 * alc, p.x + frente * 4, p.y + dirM * (14 + 8 * arco) * alc) <= 13 * alc)
          : (p._sairT > 0 ? (bz <= 26 * alc && dist(p.x, p.y, bx, by) <= 18 * alc) : (bz <= 24 * alc && Math.hypot((bx - p.x) / (13 * alc), (by - p.y) / (16 * alc)) <= 1))) return true;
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
          else {
            const raioDom = p.carrinhoT > 0 ? 32 : (!p.ehEu && bola.ultimoTime !== p.time ? perfis[p.time].raioInt : 19);
            if (bola.z >= 38 || dist(p.x, p.y, bola.x, bola.y) > raioDom) continue;
          }
          const velB = Math.hypot(bola.vx, bola.vy);
          if (p.ehGol && velB > 220 && bola.ultimoTime !== p.time) {
            if (p.mergulhoT <= 0.14 && Math.abs(bola.y - p.y) > 5) { p.mergulhoT = p.mergulhoDur = 0.44; p.mergulhoDirY = Math.sign((bola.y - p.y) || p.vy || 1); }
            if (p.ehEu && (bola.chuteAlvoMeuGol || bola.vx * dirTime(p.time) < -140)) { estado.stats.def++; feedback(_t('jogar.defesa', 'DEFESAÇA!'), p.x, p.y - 26, '#38bdf8'); evento('defesa'); som()?.quaseGol?.(); amb()?.acionarEvento?.(estado.ambiente, 'quase', { lado: dirTime(1) }); }
            else if (!p.ehEu && velB > 350) { feedback(_t('jogar.defesa', 'DEFESAÇA!'), p.x, p.y - 26, '#38bdf8'); som()?.quaseGol?.(); amb()?.acionarEvento?.(estado.ambiente, 'quase', { lado: dirTime(p.time === 0 ? 1 : 0) }); }
            if (velB > 440 && Math.random() < (p.ehEu ? 0.45 : perfis[p.time].gkChanceRebote)) {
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
        feedback(_t('jogar.fb.trave', 'NA TRAVE!'), bola.x, bola.y - 22, '#fb923c'); som()?.trave?.(); som()?.quaseGol?.(); amb()?.acionarEvento?.(estado.ambiente, 'quase', { lado: bola.x < CX ? -1 : 1 }); return;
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
      if (estado.pausado || estado.encerrado || estado.fase === 'sorteio' || estado.fase === 'penaltis' || dt <= 0) return;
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
          iniciarContagem(ehInt ? (estado.saidaInicial === 0 ? 1 : 0) : bola._proxSaida, ehInt ? 2.0 : 0);
        } return;
      }
      if (estado.fase === 'contagem') { atualizarContagem(dt); return; }
      if (typeof atualizarInvasaoCampo === 'function') { atualizarInvasaoCampo(estado, dt); if (estado.invasao?.ativo) return; }
      for (const p of jogadores) { if (!p.expulso) for (const k of ['carrinhoT', 'mergulhoT', 'chuteT', 'pedirT', '_cdCar', '_cdBote', '_cdAcao', '_cdFalta', '_sairT']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt); }
      if (chamarZagT > 0) chamarZagT = Math.max(0, chamarZagT - dt);
      if (estado.carga.ativa) {
        if (bola.donoId !== eu.id || estado.euExpulso || eu.caido > 0) estado.carga = { ativa: false, tipo: null, valor: 0 };
        else if ((estado.carga.valor = clamp(estado.carga.valor + dt * 1.25, 0, 1)) >= 1) executarChuteEu(1);
      }
      atualizarEu(dt); atualizarIA(dt); resolverColisoes(); atualizarBola(dt);
      if (typeof atualizarClimaPartida === 'function') atualizarClimaPartida(estado, dt);
      const dono = porId(bola.donoId);
      estado.temBola = Boolean(dono && dono.ehEu); estado.timeTemBola = Boolean(dono && dono.time === 0);
      const fimTempo = eventos ? eventos.avancarRelogio(dt) : ((estado.min = Math.min(90, estado.min + dt * (90 / Math.max(30, Number(cfg.duracaoSeg) || (typeof TEMPOS_JOGO !== 'undefined' && TEMPOS_JOGO.jogar?.segundos) || 240)))), (estado.tempoParte === 1 && estado.min >= 45 ? 'intervalo' : estado.min >= 90 ? 'fim' : null));
      if (fimTempo === 'intervalo') {
        estado.tempoParte = 2; estado.min = 45; estado.fase = 'intervalo'; faseT = 2.3;
        estado.carga = { ativa: false, tipo: null, valor: 0 }; Object.assign(bola, { vx: 0, vy: 0, vz: 0 });
        banner(_t('jogar.intervalo', 'INTERVALO'), `${_t('jogar.fimPrimeiroTempo', 'Fim do 1º tempo')} · ${placarSub()}`, '#38bdf8', 2.3); evento('intervalo'); som()?.apito?.('longo');
      } else if (fimTempo === 'fim') {
        estado.carga = { ativa: false, tipo: null, valor: 0 }; Object.assign(bola, { donoId: null, vx: 0, vy: 0, vz: 0 });
        if (cfg.mataMata && estado.gp === estado.gc && !estado.penDisputado && typeof cfg.onPenaltis === 'function') {
          estado.fase = 'penaltis'; som()?.apito?.('fim');
          cfg.onPenaltis(resPen => {
            estado.penRes = Array.isArray(resPen) && resPen.length === 2 ? resPen : null;
            if (estado.penRes) penCache = estado.penRes;
            estado.penDisputado = true; estado.fase = 'encerrando'; faseT = 1.6;
            banner(_t('jogar.fimDeJogo', 'FIM DE JOGO'), placarSub(estado.penRes), '#ffd84a', 2.2);
          });
        } else {
          estado.fase = 'encerrando'; faseT = 2.2;
          banner(_t('jogar.fimDeJogo', 'FIM DE JOGO'), placarSub(obterResultado().pen), '#ffd84a', 2.5); evento('fim'); som()?.apito?.('fim');
        }
      }
    }
    const geom = { X0, X1, Y0, Y1, CX, CY, GOL_Y0, GOL_Y1 };
    const ctxEstado = {
      estado, jogadores, bola, eu, ehGol, ovrEu, forcaMeu, forcaAdv, cfg, geom,
      porId, banner, placarSub, posicionarSaida, iniciarContagem, finalizarPartida, _t,
      getPenCache: () => penCache, setPenCache: v => { penCache = v; },
      obterResultadoFn: () => obterResultado()
    };
    const simularResto = () => JE.simularResto(ctxEstado);
    const obterResultado = () => JE.obterResultado(ctxEstado);
    const aplicarSorteio = (ladoMeu, saidaInicial) => { estado.ladoMeu = ladoMeu === -1 ? -1 : 1; estado.saidaInicial = saidaInicial === 1 ? 1 : 0; estado.pausado = false; iniciarContagem(estado.saidaInicial); };
    const exportarEstado = () => JE.exportarEstado(ctxEstado);
    const restaurarEstado = snap => JE.restaurarEstado(ctxEstado, snap);
    if (typeof window !== 'undefined' && typeof window.JogarEventos?.criar === 'function') eventos = window.JogarEventos.criar({ estado, cfg, geom, banner, evento });
    if (typeof window !== 'undefined' && typeof window.JogarRegras?.criar === 'function') regras = window.JogarRegras.criar({ estado, input, cfg, geom, porId, velBase, feedback, banner, evento, posicionarSaida, iniciarContagem, darPosse, lancarBola, escolherAlvoPasse, setFaseT: v => { faseT = v; } });
    posicionarSaida(estado.saidaInicial);
    if (cfg.estadoInicial) restaurarEstado(cfg.estadoInicial);
    else if (estado.fase === 'jogando') iniciarContagem(estado.saidaInicial);
    return { estado, input, acao, passo, aplicarSorteio, exportarEstado, restaurarEstado, pausar: b => { estado.pausado = Boolean(b); }, simularResto, obterResultado, resultado: obterResultado };
  }
  window.JogarMotor = { criar };
})();
