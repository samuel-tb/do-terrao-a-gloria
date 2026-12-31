// ===== REGRAS DO MODO JOGAR: IMPEDIMENTO, VAR, FALTAS, PÊNALTI, LATERAL, ESCANTEIO, TIRO DE META E COMEMORAÇÃO =====
(() => {
  const GESTOS_VALIDOS = new Set(['deslize', 'pulo', 'coracao', 'abraco', 'silencio', 'siuuu']);
  const GESTO_CHAVE = {
    deslize: ['jogar.comDeslize', 'Joelhada'], pulo: ['jogar.comPulo', 'Pulo'],
    coracao: ['jogar.comCoracao', 'Coração'], abraco: ['jogar.comAbraco', 'Abraço'], silencio: ['jogar.comSilencio', 'Silêncio'], siuuu: ['jogar.comSiuuu', 'SIUUU!']
  };
  const FASES_BP = new Set(['falta', 'lateral', 'escanteio', 'tiroMeta']);
  const _t = (c, fb) => (typeof tt === 'function' ? tt(c, fb) : (typeof t === 'function' && t(c) !== c ? t(c) : fb));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const norm = (x, y) => { const d = Math.hypot(x, y); return d > 1e-5 ? [x / d, y / d] : [1, 0]; };

  function criar(ctx) {
    const { estado, input, cfg, geom, porId, velBase, feedback, banner, evento, posicionarSaida, iniciarContagem, lancarBola, escolherAlvoPasse, setFaseT } = ctx;
    const { X0, X1, Y0, Y1, CX, CY, GOL_Y0, GOL_Y1 } = geom;
    const { jogadores, bola, eu } = estado;
    const som = () => (typeof window !== 'undefined' ? window.PartidaSom : null);
    const amb = () => (typeof window !== 'undefined' ? window.EstadioAmbiente : null);
    let impedSnap = null, varCandidato = null, varGolDados = null, bpPend = null, penPend = null, comCompanheiros = [];
    const amarelosTime = [0, 0];
    const dirT = tm => (tm === 0 ? (estado.ladoMeu === -1 ? -1 : 1) : (estado.ladoMeu === -1 ? 1 : -1));
    const limparImpedimento = () => { impedSnap = null; varCandidato = null; };
    const naGrandeArea = (timeDef, x, y) => (y >= Y0 + 118 && y <= Y1 - 118) && (dirT(timeDef) > 0 ? x <= X0 + 150 : x >= X1 - 150);

    function registrarPasse(passador) {
      const timeAtq = passador.time, d = dirT(timeAtq);
      const defs = jogadores.filter(q => q.time !== timeAtq && !q.expulso).sort((a, b) => (d > 0 ? b.x - a.x : a.x - b.x));
      const penultimoX = defs.length >= 2 ? defs[1].x : (defs[0] ? defs[0].x : (d > 0 ? X1 : X0));
      const linhaDefX = d > 0 ? Math.max(CX, penultimoX, bola.x) : Math.min(CX, penultimoX, bola.x);
      const alvos = new Map();
      for (const q of jogadores) {
        if (q.time !== timeAtq || q.id === passador.id || q.expulso) continue;
        const noCampoAtk = d > 0 ? q.x > CX : q.x < CX;
        alvos.set(q.id, { margem: noCampoAtk ? (q.x - linhaDefX) * d : -999, atqX: q.x, defX: linhaDefX });
      }
      impedSnap = { time: timeAtq, passadorId: passador.id, t: 4.5, alvos };
    }

    function zerarMovimento() {
      for (const p of jogadores) {
        if (p.expulso) continue;
        p.carrinhoT = p.mergulhoT = 0;
        if (!(p.caido > 0)) { p.vx = 0; p.vy = 0; }
      }
    }

    function prepararEstadoBP(tipo, timeCob, cob, bx, by, bz, dirX, dirY, tempo, prontoT, extra = {}) {
      const ehEuCob = Boolean(cob && cob.ehEu);
      bpPend = { tipo, time: timeCob, cobId: cob ? cob.id : null, x: bx, y: by, dirX, dirY, t: tempo, prontoT, cobrada: false, ehEuCob, ...extra };
      estado.fase = tipo;
      estado.bolaParada = { tipo, x: bx, y: by, time: timeCob, cobId: cob ? cob.id : null, ehEuCob, dirX, dirY };
      estado.carga = { ativa: false, tipo: null, valor: 0 };
      Object.assign(bola, { donoId: null, vx: 0, vy: 0, vz: 0, z: bz, x: bx, y: by, ultimoTime: timeCob, ultimoJogadorId: cob ? cob.id : null, passeDeId: null, passeT: 0, chuteAlvoMeuGol: false, _travaDono: 0.25 });
    }

    function iniciarFalta(timeCob, x, y, titulo, sub, dur = 1.45) {
      const fx = clamp(x, X0 + 36, X1 - 36), fy = clamp(y, Y0 + 28, Y1 - 28), golX = dirT(timeCob) > 0 ? X1 : X0;
      const euPode = timeCob === 0 && !estado.euExpulso && !eu.ehGol && !(eu.caido > 0) && dist(eu.x, eu.y, fx, fy) < 320;
      const cob = euPode ? eu : (jogadores.filter(p => p.time === timeCob && !p.expulso && !p.ehGol && !(p.caido > 0)).sort((a, b) => dist(a.x, a.y, fx, fy) - dist(b.x, b.y, fx, fy))[0] || jogadores.find(p => p.time === timeCob && !p.expulso));
      const [gx, gy] = norm(golX - fx, CY - fy);
      const barreira = dist(fx, fy, golX, CY) < 330 ? jogadores.filter(p => p.time !== timeCob && !p.expulso && !p.ehGol && !(p.caido > 0)).sort((a, b) => dist(a.x, a.y, fx, fy) - dist(b.x, b.y, fx, fy)).slice(0, 2) : [];
      const barIds = new Set(barreira.map(p => p.id));
      zerarMovimento();
      for (const p of jogadores) {
        if (p.expulso) continue;
        if (p === cob) { p.x = clamp(fx - gx * 14, X0 + 14, X1 - 14); p.y = clamp(fy - gy * 14, Y0 + 14, Y1 - 14); p.dirX = gx; p.dirY = gy; }
        else if (barIds.has(p.id)) { const lat = (barreira.indexOf(p) === 0 ? -1 : 1) * 14; p.x = clamp(fx + gx * 98 - gy * lat, X0 + 20, X1 - 20); p.y = clamp(fy + gy * 98 + gx * lat, Y0 + 20, Y1 - 20); p.dirX = -gx; p.dirY = -gy; }
        else if (p.time !== timeCob && !(p.caido > 0) && dist(p.x, p.y, fx, fy) < 105) { const [nx, ny] = norm(p.x - fx || -dirT(p.time), p.y - fy); p.x = clamp(fx + nx * 108, X0 + 18, X1 - 18); p.y = clamp(fy + ny * 108, Y0 + 18, Y1 - 18); }
        else if (p.time === timeCob && !(p.caido > 0) && dist(p.x, p.y, fx, fy) < 38) { const [nx, ny] = norm(p.x - fx || -gx, p.y - fy || 1); p.x = clamp(fx + nx * 46, X0 + 18, X1 - 18); p.y = clamp(fy + ny * 46, Y0 + 18, Y1 - 18); }
      }
      prepararEstadoBP('falta', timeCob, cob, fx, fy, 0, gx, gy, (cob && cob.ehEu) ? Math.max(dur, 2.5) : dur, 0.42);
      banner(titulo, sub, '#f59e0b', Math.min(dur, 1.5));
    }

    function iniciarLateral(timeCob, lx, topo) {
      const ly = topo ? Y0 : Y1, inY = topo ? 1 : -1, av = dirT(timeCob);
      const euPode = timeCob === 0 && !estado.euExpulso && !eu.ehGol && !(eu.caido > 0) && dist(eu.x, eu.y, lx, ly) < 300;
      const cob = euPode ? eu : (jogadores.filter(p => p.time === timeCob && !p.expulso && !p.ehGol && !(p.caido > 0)).sort((a, b) => dist(a.x, a.y, lx, ly) - dist(b.x, b.y, lx, ly))[0] || jogadores.find(p => p.time === timeCob && !p.expulso));
      zerarMovimento();
      const opcoes = jogadores.filter(p => p.time === timeCob && p !== cob && !p.expulso && !p.ehGol && !(p.caido > 0)).sort((a, b) => dist(a.x, a.y, lx, ly) - dist(b.x, b.y, lx, ly)).slice(0, 3);
      const alvosOp = [[72 * av, 68 * inY], [-56 * av, 82 * inY], [126 * av, 122 * inY]];
      opcoes.forEach((p, i) => { p.x = clamp(lx + alvosOp[i][0], X0 + 34, X1 - 34); p.y = clamp(ly + alvosOp[i][1], Y0 + 34, Y1 - 34); p.dirX = -av; p.dirY = -inY; });
      for (const p of jogadores) {
        if (p.expulso || p === cob || (p.caido > 0)) continue;
        if (p.time !== timeCob && dist(p.x, p.y, lx, ly) < 92) {
          const [nx, ny] = norm(p.x - lx || -av, p.y - ly || inY);
          p.x = clamp(lx + nx * 96, X0 + 24, X1 - 24); p.y = clamp(ly + ny * 96, Y0 + 24, Y1 - 24);
        }
      }
      const [dx, dy] = norm(0.35 * av, inY);
      if (cob) { cob.x = lx; cob.y = topo ? Y0 - 4 : Y1 + 4; cob.dirX = dx; cob.dirY = dy; }
      prepararEstadoBP('lateral', timeCob, cob, cob ? cob.x : lx, cob ? cob.y : ly, 23, dx, dy, (cob && cob.ehEu) ? 2.8 : 1.25, 0.38, { topo, inY });
      banner(_t('jogar.lateral', 'LATERAL'), cob?.nome || '', '#38bdf8', 1.35);
      evento('lateral', { time: timeCob });
    }

    function iniciarEscanteio(timeCob, esq, topo) {
      const cx = esq ? X0 + 6 : X1 - 6, cy = topo ? Y0 + 6 : Y1 - 6, inX = esq ? 1 : -1, inY = topo ? 1 : -1;
      const euPode = timeCob === 0 && !estado.euExpulso && !eu.ehGol && !(eu.caido > 0) && ([7, 8, 10].includes(eu.vaga) || dist(eu.x, eu.y, cx, cy) < 250);
      const cob = euPode ? eu : (jogadores.find(p => p.time === timeCob && p.vaga === (topo ? 10 : 8) && !p.expulso && !(p.caido > 0)) || jogadores.filter(p => p.time === timeCob && !p.expulso && !p.ehGol && !(p.caido > 0)).sort((a, b) => dist(a.x, a.y, cx, cy) - dist(b.x, b.y, cx, cy))[0] || jogadores.find(p => p.time === timeCob && !p.expulso));
      zerarMovimento();
      const gkDef = jogadores.find(p => p.time !== timeCob && p.ehGol && !p.expulso);
      if (gkDef) { gkDef.x = esq ? X0 + 20 : X1 - 20; gkDef.y = CY + (topo ? -14 : 14); gkDef.dirX = inX; gkDef.dirY = 0; }
      const atks = jogadores.filter(p => p.time === timeCob && p !== cob && !p.expulso && !p.ehGol && !(p.caido > 0)).sort((a, b) => b.vaga - a.vaga);
      const defs = jogadores.filter(p => p.time !== timeCob && !p.expulso && !p.ehGol && !(p.caido > 0)).sort((a, b) => a.vaga - b.vaga);
      const ptsAtk = [[82, -48], [104, 6], [88, 52], [148, -14], [162, 34]];
      const ptsDef = [[56, -46], [64, 4], [58, 48], [94, -18], [112, 34], [156, 8]];
      atks.slice(0, ptsAtk.length).forEach((p, i) => { p.x = esq ? X0 + ptsAtk[i][0] : X1 - ptsAtk[i][0]; p.y = CY + ptsAtk[i][1]; p.dirX = -inX; p.dirY = 0; });
      defs.slice(0, ptsDef.length).forEach((p, i) => { p.x = esq ? X0 + ptsDef[i][0] : X1 - ptsDef[i][0]; p.y = CY + ptsDef[i][1]; p.dirX = inX; p.dirY = 0; });
      const [dx, dy] = norm((esq ? X0 + 94 : X1 - 94) - cx, CY - cy);
      if (cob) { cob.x = clamp(cx - inX * 6, X0 - 4, X1 + 4); cob.y = clamp(cy - inY * 6, Y0 - 4, Y1 + 4); cob.dirX = dx; cob.dirY = dy; }
      prepararEstadoBP('escanteio', timeCob, cob, cx, cy, 0, dx, dy, (cob && cob.ehEu) ? 2.8 : 1.35, 0.4, { esq, topo, inX, inY });
      banner(_t('jogar.escanteio', 'ESCANTEIO'), cob?.nome || '', '#f59e0b', 1.45);
      evento('escanteio', { time: timeCob });
    }

    function iniciarTiroMeta(timeCob, esq, topo) {
      const tx = esq ? X0 + 44 : X1 - 44, ty = topo ? CY - 34 : CY + 34, dirF = esq ? 1 : -1;
      const cob = jogadores.find(p => p.time === timeCob && p.ehGol && !p.expulso) || jogadores.find(p => p.time === timeCob && !p.expulso);
      zerarMovimento();
      const comp = jogadores.filter(p => p.time === timeCob && p !== cob && !p.expulso && !(p.caido > 0)).sort((a, b) => a.vaga - b.vaga);
      const ptsComp = [[112, -118], [112, 118], [186, -42], [186, 46]];
      comp.slice(0, ptsComp.length).forEach((p, i) => { p.x = esq ? X0 + ptsComp[i][0] : X1 - ptsComp[i][0]; p.y = clamp(CY + ptsComp[i][1], Y0 + 40, Y1 - 40); p.dirX = dirF; p.dirY = 0; });
      for (const p of jogadores) {
        if (p.expulso || p === cob || (p.caido > 0)) continue;
        if (p.time !== timeCob) {
          p.x = esq ? Math.max(p.x, X0 + 174) : Math.min(p.x, X1 - 174);
          p.dirX = -dirF; p.dirY = 0;
        }
      }
      if (cob) { cob.x = tx - dirF * 14; cob.y = ty; cob.dirX = dirF; cob.dirY = 0; }
      prepararEstadoBP('tiroMeta', timeCob, cob, tx, ty, 0, dirF, 0, (cob && cob.ehEu) ? 2.8 : 1.2, 0.38, { esq, dirF });
      banner(_t('jogar.tiroMeta', 'TIRO DE META'), cob?.nome || '', '#38bdf8', 1.35);
      evento('tiroMeta', { time: timeCob });
    }

    function tratarSaida(tipo, sx, sy) {
      limparImpedimento();
      if (tipo === 'lateral') { iniciarLateral(bola.ultimoTime === 0 ? 1 : 0, clamp(sx, X0 + 36, X1 - 36), sy < Y0); return true; }
      if (tipo === 'fundo') {
        const esq = sx < X0, golDono = esq ? (dirT(0) > 0 ? 0 : 1) : (dirT(0) > 0 ? 1 : 0), topo = sy < CY;
        if (bola.ultimoTime === golDono) iniciarEscanteio(golDono === 0 ? 1 : 0, esq, topo);
        else iniciarTiroMeta(golDono, esq, topo);
        return true;
      }
      return false;
    }

    function cobrarBolaParada(modo = 'auto') {
      const f = bpPend;
      if (!f || f.cobrada) return;
      f.cobrada = true; bpPend = null; estado.bolaParada = null;
      const cob = porId(f.cobId) || jogadores.find(p => p.time === f.time && !p.expulso && !p.ehGol && !(p.caido > 0)) || jogadores.find(p => p.time === f.time && !p.expulso);
      if (cob) {
        const pedirEu = !cob.ehEu && f.time === 0 && eu.pedirT > 0 && !eu.ehGol && !eu.expulso && dist(f.x, f.y, eu.x, eu.y) < 420;
        bola.x = f.x; bola.y = f.y; bola.z = f.tipo === 'lateral' ? 20 : 0;
        if (f.tipo === 'falta') {
          const dF = dirT(f.time), golX = dF > 0 ? X1 : X0, dirPadX = golX - f.x, dirPadY = CY - f.y;
          const temDir = cob.ehEu && Math.hypot(input.mx || 0, input.my || 0) > 0.15;
          const dxEu = temDir ? input.mx : dirPadX, dyEu = temDir ? input.my : dirPadY;
          if (modo === 'chute' || (modo === 'auto' && !cob.ehEu && dist(f.x, f.y, golX, CY) < 285)) {
            lancarBola(cob, cob.ehEu && temDir ? dxEu : dirPadX, cob.ehEu && temDir ? dyEu : (CY + (Math.random() - 0.5) * 70 - f.y), 585, 92, 'chute');
            if (cob.ehEu) feedback(_t('jogar.cobranca', 'COBRANÇA!'), cob.x, cob.y - 24, '#fbbf24');
          } else {
            const longo = modo === 'especial', alvo = escolherAlvoPasse?.(cob, cob.ehEu ? dxEu : dF, cob.ehEu ? dyEu : (CY - f.y) * 0.002, longo);
            if (alvo) lancarBola(cob, alvo.x - f.x, alvo.y - f.y, clamp(dist(f.x, f.y, alvo.x, alvo.y) * 2.05, 370, 540), longo ? 145 : 20, 'passe');
            else lancarBola(cob, cob.ehEu ? dxEu : dirPadX, cob.ehEu ? dyEu : dirPadY * 0.4, 440, 28, 'passe');
            if (cob.ehEu) feedback(_t('jogar.fb.passe', 'PASSE'), cob.x, cob.y - 24, '#93c5fd');
          }
        } else if (f.tipo === 'lateral') {
          let ax = f.dirX, ay = f.dirY, vel = modo === 'chute' || modo === 'especial' ? 430 : 355, vz = modo === 'chute' || modo === 'especial' ? 132 : 98;
          if (pedirEu) { ax = eu.x - f.x; ay = eu.y - f.y; vel = clamp(dist(f.x, f.y, eu.x, eu.y) * 2.1, 320, 440); eu.pedirT = 0; }
          else if (!cob.ehEu) { const alvo = escolherAlvoPasse?.(cob, f.dirX, f.inY, false); if (alvo) { ax = alvo.x - f.x; ay = alvo.y - f.y; vel = clamp(dist(f.x, f.y, alvo.x, alvo.y) * 2.0, 320, 430); } }
          let [nx, ny] = norm(ax, ay); ny = f.topo ? Math.max(0.28, ny) : Math.min(-0.28, ny); [nx, ny] = norm(nx, ny);
          lancarBola(cob, nx, ny, vel, vz, 'passe');
          bola.x = clamp(bola.x, X0 + 10, X1 - 10); bola.y = clamp(bola.y, Y0 + 10, Y1 - 10); bola.z = 20;
          limparImpedimento();
        } else if (f.tipo === 'escanteio') {
          let ax = f.dirX, ay = f.dirY, vel = modo === 'passe' ? 375 : 445, vz = modo === 'passe' ? 168 : 210;
          if (pedirEu) { ax = eu.x - f.x; ay = eu.y - f.y; vel = clamp(dist(f.x, f.y, eu.x, eu.y) * 1.5, 340, 470); eu.pedirT = 0; }
          else if (!cob.ehEu) {
            const tx = f.esq ? X0 + 92 : X1 - 92, ty = CY + (Math.random() - 0.5) * 76;
            ax = tx - f.x; ay = ty - f.y; vel = clamp(dist(f.x, f.y, tx, ty) * 1.48, 355, 470);
          }
          let [nx, ny] = norm(ax, ay); nx = f.esq ? Math.max(0.24, nx) : Math.min(-0.24, nx); ny = f.topo ? Math.max(0.2, ny) : Math.min(-0.2, ny); [nx, ny] = norm(nx, ny);
          lancarBola(cob, nx, ny, vel, vz, 'passe');
          bola.x = clamp(bola.x, X0 + 10, X1 - 10); bola.y = clamp(bola.y, Y0 + 10, Y1 - 10);
          limparImpedimento();
        } else if (f.tipo === 'tiroMeta') {
          if (pedirEu) { lancarBola(cob, eu.x - f.x, eu.y - f.y, clamp(dist(f.x, f.y, eu.x, eu.y) * 2.0, 380, 560), 115, 'passe'); eu.pedirT = 0; }
          else if (cob.ehEu) {
            const [nx, ny] = norm(f.dirX, f.dirY);
            if (modo === 'passe') { const a = escolherAlvoPasse?.(cob, nx, ny, false); lancarBola(cob, a ? a.x - f.x : nx, a ? a.y - f.y : ny, a ? clamp(dist(f.x, f.y, a.x, a.y) * 2.05, 350, 470) : 410, 26, 'passe'); }
            else if (modo === 'especial') lancarBola(cob, nx, ny, 550, 168, 'passe');
            else lancarBola(cob, nx, ny, 620, 195, 'chute');
          } else {
            const curto = Math.random() < 0.45, a = escolherAlvoPasse?.(cob, f.dirF, (Math.random() - 0.5) * 0.7, !curto);
            if (a) lancarBola(cob, a.x - f.x, a.y - f.y, clamp(dist(f.x, f.y, a.x, a.y) * (curto ? 2.05 : 1.7), 370, 590), curto ? 30 : 175, 'passe');
            else lancarBola(cob, f.dirF, (Math.random() - 0.5) * 0.35, 590, 185, 'chute');
          }
          limparImpedimento();
        }
      }
      estado.fase = 'jogando';
    }

    function moverEuLivre(dt, restriTiroMeta) {
      if (eu.expulso || estado.euExpulso || eu.caido > 0) return;
      const mx = input.mx || 0, my = input.my || 0, mag = Math.hypot(mx, my);
      if (mag > 0.08) {
        const [nx, ny] = norm(mx, my), v = velBase(eu) * (input.sprint ? 1.25 : 1.0) * Math.min(1, mag);
        eu.vx = nx * v; eu.vy = ny * v; eu.dirX = nx; eu.dirY = ny; eu.faseCorrida += dt * 10;
      } else { const f = Math.exp(-9 * dt); eu.vx *= f; eu.vy *= f; }
      const dMeu = dirT(0);
      let nx = clamp(eu.x + eu.vx * dt, eu.ehGol && dMeu < 0 ? X1 - 165 : X0 + 8, eu.ehGol && dMeu > 0 ? X0 + 165 : X1 - 8);
      if (restriTiroMeta && bpPend && bpPend.time !== eu.time) nx = bpPend.esq ? Math.max(nx, X0 + 170) : Math.min(nx, X1 - 170);
      eu.x = nx; eu.y = clamp(eu.y + eu.vy * dt, Y0 + 8, Y1 - 8);
    }

    function verificarRecepcao(receptor) {
      if (!impedSnap || impedSnap.t <= 0) return false;
      if (receptor.time !== impedSnap.time) { limparImpedimento(); return false; }
      if (receptor.id === impedSnap.passadorId) return false;
      const info = impedSnap.alvos.get(receptor.id);
      impedSnap = null;
      if (!info) return false;
      if (info.margem > 22) {
        varCandidato = null; evento('impedimento', { time: receptor.time, jogador: receptor.nome });
        amb()?.acionarEvento?.(estado.ambiente, 'impedimento', { x: receptor.x, lado: dirT(receptor.time) }); som()?.impedimento?.();
        iniciarFalta(receptor.time === 0 ? 1 : 0, receptor.x, receptor.y, _t('jogar.impedimento', 'IMPEDIMENTO!'), _t('jogar.impedimentoSub', 'Bandeira erguida'), 1.6);
        return true;
      }
      if (info.margem >= -8 && info.margem <= 22) varCandidato = { time: receptor.time, linhaDefX: info.defX, linhaAtqX: info.atqX, anulado: info.margem > 0, t: 6.5 };
      return false;
    }

    function verificarVarGol(timeMarcou, golDados) {
      if (!varCandidato || varCandidato.t <= 0 || varCandidato.time !== timeMarcou || golDados.contra) return false;
      const cand = varCandidato; varCandidato = null; impedSnap = null; varGolDados = golDados;
      estado.fase = 'var';
      estado.varInfo = { ativo: true, tipo: 'impedimento', linhaDefX: cand.linhaDefX, linhaAtqX: cand.linhaAtqX, anulado: cand.anulado, decidido: false, t: 3.0, dur: 3.0, timeGol: timeMarcou };
      estado.carga = { ativa: false, tipo: null, valor: 0 };
      Object.assign(bola, { donoId: null, vx: 0, vy: 0, vz: 0 });
      banner(_t('jogar.varTitulo', 'VAR'), _t('jogar.varChecando', 'Revisando lance...'), '#38bdf8', 1.7);
      amb()?.iniciarReplayVar?.(estado.ambiente, { titulo: _t('campo.varReplay', 'VAR · REPLAY'), subtitulo: _t('jogar.varChecando', 'Revisando lance...'), linhaImpX: cand.linhaDefX, atacX: cand.linhaAtqX, lado: dirT(timeMarcou), sintetica: { dir: dirT(timeMarcou) } });
      som()?.varInicio?.();
      return true;
    }

    function atualizarVar(dt) {
      const v = estado.varInfo;
      if (!v) { estado.fase = 'jogando'; return; }
      v.t = Math.max(0, v.t - dt);
      if (!v.decidido && (v.dur - v.t) >= 1.7) {
        v.decidido = true; som()?.varDecisao?.(v.anulado);
        if (estado.ambiente?.replay) { estado.ambiente.replay.veredito = v.anulado ? _t('jogar.varAnulado', 'GOL ANULADO') : _t('jogar.varConfirmado', 'GOL CONFIRMADO'); estado.ambiente.replay.corVeredito = v.anulado ? '#ef4444' : '#22c55e'; }
        if (v.anulado) { amb()?.acionarEvento?.(estado.ambiente, 'impedimento', { x: v.linhaAtqX, lado: dirT(v.timeGol) }); banner(_t('jogar.varAnulado', 'GOL ANULADO'), _t('jogar.varImpedimento', 'Impedimento confirmado'), '#ef4444', 1.3); evento('var_anulado', { time: v.timeGol }); }
        else banner(_t('jogar.varConfirmado', 'GOL CONFIRMADO'), _t('jogar.varTitulo', 'VAR'), '#22c55e', 1.3);
      }
      if (v.t <= 0) {
        const anulado = v.anulado, timeDef = v.timeGol === 0 ? 1 : 0, dados = varGolDados;
        estado.varInfo = null; varGolDados = null; amb()?.encerrarVar?.(estado.ambiente);
        if (anulado) iniciarFalta(timeDef, dirT(timeDef) > 0 ? X0 + 85 : X1 - 85, CY, _t('jogar.impedimento', 'IMPEDIMENTO!'), _t('jogar.varImpedimento', 'Impedimento confirmado'), 1.35);
        else if (dados) { const t = confirmarGol(dados); if (setFaseT && t) setFaseT(t); }
        else estado.fase = 'jogando';
      }
    }

    function aplicarCartao(p, tipo) {
      if (!p || p.expulso) return null;
      let cor = tipo;
      if (tipo === 'amarelo') { p.amarelos = (p.amarelos || 0) + 1; amarelosTime[p.time] = (amarelosTime[p.time] || 0) + 1; if (p.amarelos >= 2) { cor = 'segundo_amarelo'; p.expulso = true; } }
      else if (tipo === 'vermelho') p.expulso = true;
      else return null;
      estado.cartaoAnim = { cor, nome: p.nome, time: p.time, t: 2.6, dur: 2.6 };
      evento('cartao', { cor, nome: p.nome, ehEu: p.ehEu, time: p.time });
      if (p.expulso) {
        p.vx = p.vy = p.carrinhoT = p.mergulhoT = p.caido = 0; p.comemorando = false;
        p.x = dirT(p.time) > 0 ? X0 - 60 : X1 + 60; p.y = Y0 - 40;
        if (bola.donoId === p.id) bola.donoId = null;
        if (p.ehEu) {
          estado.euExpulso = true;
          banner(cor === 'segundo_amarelo' ? _t('jogar.segundoAmarelo', '2º AMARELO · EXPULSO') : _t('jogar.cartaoVermelho', 'CARTÃO VERMELHO'), _t('jogar.expulsoAviso', 'Você foi expulso — simulando o resto do jogo.'), '#ef4444', 2.8);
        }
      }
      return cor;
    }

    function iniciarPenalti(timeCob, infrator) {
      const esq = dirT(timeCob) < 0, penX = esq ? X0 + 99 : X1 - 99;
      const gk = jogadores.find(p => p.time !== timeCob && p.ehGol && !p.expulso) || jogadores.find(p => p.time !== timeCob && !p.expulso);
      const cob = (timeCob === 0 && !estado.euExpulso && !eu.ehGol) ? eu : (jogadores.filter(p => p.time === timeCob && !p.expulso && !p.ehGol).sort((a, b) => b.vaga - a.vaga)[0] || jogadores.find(p => p.time === timeCob && !p.expulso));
      zerarMovimento();
      for (const p of jogadores) {
        if (p.expulso) continue;
        if (p === gk) { p.x = esq ? X0 + 18 : X1 - 18; p.y = CY; p.dirX = esq ? 1 : -1; p.dirY = 0; }
        else if (p === cob) { p.x = penX + (esq ? 14 : -14); p.y = CY; p.dirX = esq ? -1 : 1; p.dirY = 0; }
        else { const bordaX = esq ? X0 + 178 : X1 - 178; p.x = bordaX + (p.time === timeCob ? (esq ? 22 : -22) : (esq ? 44 : -44)); p.y = clamp(Y0 + 70 + ((p.vaga * 47) % (Y1 - Y0 - 140)), Y0 + 40, Y1 - 40); p.dirX = esq ? -1 : 1; p.dirY = 0; }
      }
      Object.assign(bola, { x: penX, y: CY, z: 0, vx: 0, vy: 0, vz: 0, donoId: null, ultimoTime: timeCob, ultimoJogadorId: cob ? cob.id : null, _travaDono: 0.25 });
      const ehEuCob = Boolean(cob && cob.ehEu);
      penPend = { timeCob, cobId: cob ? cob.id : null, gkId: gk ? gk.id : null, penX, t: ehEuCob ? 2.5 : 1.5, prontoT: 0.4, cobrado: false };
      estado.fase = 'penalti';
      estado.bolaParada = { tipo: 'penalti', x: penX, y: CY, time: timeCob, cobId: cob ? cob.id : null, ehEuCob, dirX: esq ? -1 : 1, dirY: 0 };
      estado.carga = { ativa: false, tipo: null, valor: 0 };
      evento('penalti', { time: timeCob, infrator: infrator?.nome || '' });
      amb()?.acionarEvento?.(estado.ambiente, 'falta', { lado: dirT(timeCob) }); som()?.falta?.(true);
      if (!estado.euExpulso || infrator !== eu) banner(_t('jogar.penalti', 'PÊNALTI!'), infrator?.nome || '', '#f59e0b', 1.7);
    }

    function cobrarPenalti(mirarY) {
      if (!penPend || penPend.cobrado) return;
      penPend.cobrado = true;
      const cob = porId(penPend.cobId), gk = porId(penPend.gkId), alvoX = dirT(penPend.timeCob) > 0 ? X1 : X0;
      const alvoY = clamp(mirarY != null ? mirarY : (CY + (Math.random() < 0.5 ? -36 : 36)), GOL_Y0 + 12, GOL_Y1 - 12);
      if (gk && !gk.ehEu) { gk.mergulhoT = 0.48; gk.mergulhoDirY = Math.random() < 0.5 ? -1 : 1; }
      if (cob) lancarBola(cob, alvoX - penPend.penX, alvoY - CY, 680, 62, 'chute');
      penPend = null; estado.bolaParada = null; estado.fase = 'jogando';
    }

    function avaliarFalta(infrator, dono, ehCarrinho, acertouBola) {
      if (!infrator || infrator.expulso || estado.fase !== 'jogando' || (infrator._cdFalta || 0) > 0) return false;
      const vitima = (dono && dono.time !== infrator.time && !dono.expulso && dist(infrator.x, infrator.y, dono.x, dono.y) <= (ehCarrinho ? 44 : 30))
        ? dono : jogadores.find(q => q.time !== infrator.time && !q.expulso && !q.ehGol && dist(infrator.x, infrator.y, q.x, q.y) <= (ehCarrinho ? 36 : 24));
      if (!vitima) return false;
      infrator._cdFalta = 0.65;
      const dotDir = infrator.dirX * vitima.dirX + infrator.dirY * vitima.dirY;
      const porTras = dotDir > 0.35 && ((vitima.x - infrator.x) * vitima.dirX + (vitima.y - infrator.y) * vitima.dirY > 4);
      const atrasado = !acertouBola || (ehCarrinho && dist(infrator.x, infrator.y, bola.x, bola.y) > 24);
      let chance = 0;
      if (ehCarrinho) chance = !acertouBola ? (porTras ? 0.78 : 0.56) : (porTras ? 0.28 : (atrasado ? 0.14 : 0));
      else if (!acertouBola) chance = porTras ? 0.15 : 0.05;
      if (chance <= 0 || Math.random() > chance) return false;

      limparImpedimento();
      vitima.caido = 1.15; vitima.caidoDir = Math.atan2(vitima.y - infrator.y, vitima.x - infrator.x);
      vitima.vx = Math.cos(vitima.caidoDir) * 65; vitima.vy = Math.sin(vitima.caidoDir) * 65;
      const ehPenalti = naGrandeArea(infrator.time, vitima.x, vitima.y);
      const dInf = dirT(infrator.time);
      const defsFrente = jogadores.filter(q => q.time === infrator.time && !q.expulso && !q.ehGol && q.id !== infrator.id && (dInf > 0 ? q.x < vitima.x : q.x > vitima.x)).length;
      const ultimoHomem = defsFrente === 0 && (dInf > 0 ? vitima.x < CX : vitima.x > CX);
      let tipoCartao = null;
      if (ehCarrinho && porTras && !acertouBola && Math.random() < (ultimoHomem || ehPenalti ? 0.05 : 0.025)) tipoCartao = 'vermelho';
      else {
        let chanceAm = ehCarrinho && (!acertouBola || porTras) ? (porTras ? 0.26 : 0.18) : (ehPenalti ? 0.20 : (porTras && !acertouBola ? 0.14 : 0));
        const amTime = amarelosTime[infrator.time] || 0;
        if (amTime >= 4) chanceAm *= 0.25; else if (amTime >= 3) chanceAm *= 0.45;
        if ((infrator.amarelos || 0) >= 1) chanceAm *= 0.45;
        if (chanceAm > 0 && Math.random() < chanceAm) tipoCartao = 'amarelo';
      }
      if (ehPenalti) iniciarPenalti(vitima.time, infrator);
      else { evento('falta', { time: vitima.time, infrator: infrator.nome }); amb()?.acionarEvento?.(estado.ambiente, 'falta', { lado: dirT(vitima.time) }); som()?.falta?.(Boolean(tipoCartao || (ehCarrinho && porTras))); iniciarFalta(vitima.time, vitima.x, vitima.y, _t('jogar.falta', 'FALTA!'), infrator.nome, 1.45); }
      if (tipoCartao) aplicarCartao(infrator, tipoCartao);
      return true;
    }

    function confirmarGol(dados) {
      const { time: timeMarcou, autor, assist, contra } = dados;
      limparImpedimento();
      const resEsc = window.JogarEstado?.resolverJogadorEscalacao;
      const assistOk = !contra && assist && assist.time === timeMarcou && assist.id !== autor?.id ? assist : null;
      const autorTime = autor ? autor.time : timeMarcou;
      const autorRes = autor ? (resEsc ? resEsc(cfg, autorTime, autor) : { nome: autor.nome || '', num: autor.num || 0 }) : (resEsc ? resEsc(cfg, timeMarcou, null) : { nome: '', num: 0 });
      const assistRes = assistOk ? (resEsc ? resEsc(cfg, timeMarcou, assistOk) : { nome: assistOk.nome || '', num: assistOk.num || 0 }) : null;
      const autorNome = autorRes?.nome || autor?.nome || '', autorNum = autorRes?.num || autor?.num || 0;
      const assistNome = assistRes?.nome && assistRes.nome !== autorNome ? assistRes.nome : '', assistNum = assistNome ? (assistRes?.num || assistOk?.num || 0) : 0;
      if (timeMarcou === 0) { estado.gp++; if (!contra) { if (autor?.ehEu) estado.stats.gols++; else if (assistOk?.ehEu) estado.stats.ass++; } }
      else estado.gc++;
      if (Array.isArray(estado.golsLista)) {
        estado.golsLista.push({ min: Math.max(0, Math.min(90, Math.floor(estado.min) || 0)), time: timeMarcou, autor: contra ? '' : autorNome, autorNum: contra ? 0 : autorNum, assist: assistNome, assistNum, contra: Boolean(contra), ...(contra && autorNome ? { autorContra: autorNome, autorContraNum: autorNum } : {}) });
      }
      if (typeof cfg.onPlacar === 'function') cfg.onPlacar(estado.gp, estado.gc);
      evento('gol', { time: timeMarcou, autor: autorNome, autorNum, assist: assistNome, assistNum, contra: Boolean(contra), gp: estado.gp, gc: estado.gc });
      amb()?.acionarEvento?.(estado.ambiente, 'gol', { lado: dirT(timeMarcou) }); som()?.apito?.('gol'); som()?.gol?.(timeMarcou === 0);
      const placar = `${cfg.nomeMeu || _t('jogar.seuTime', 'Seu Time')} ${estado.gp} x ${estado.gc} ${cfg.nomeAdv || _t('jogar.adversario', 'Adversário')}`;
      const sub = autorNome ? `${placar} · ${autorNome}` : placar, titulo = contra ? _t('jogar.golContra', 'GOL CONTRA!') : _t('jogar.gol', 'GOOOL!'), cor = timeMarcou === 0 ? '#22c55e' : '#ef4444';
      bola._proxSaida = timeMarcou === 0 ? 1 : 0;
      if (timeMarcou === 0 && !estado.euExpulso) {
        banner(titulo, sub, cor, 3.0);
        const autorId = (autor && autor.time === 0 && !autor.expulso) ? autor.id : eu.id;
        estado.fase = 'comemoracao'; estado.comemoracao = { autorId, time: 0, gesto: null, gestoT: 0, t: 3.6, dur: 3.6 };
        comCompanheiros = jogadores.filter(p => p.time === 0 && !p.expulso && !p.ehGol && p.id !== eu.id && p.id !== autorId).sort((a, b) => dist(a.x, a.y, eu.x, eu.y) - dist(b.x, b.y, eu.x, eu.y)).slice(0, 3);
        for (const p of jogadores) p.comemorando = false;
        eu.comemorando = true; const aut = porId(autorId); if (aut) aut.comemorando = true;
        for (const c of comCompanheiros) c.comemorando = true;
        return 3.6;
      }
      banner(titulo, sub, cor, 3.0); estado.fase = 'gol'; return 3.0;
    }

    function atualizarComemoracao(dt) {
      const com = estado.comemoracao;
      if (!com) { estado.fase = 'jogando'; return; }
      com.t = Math.max(0, com.t - dt);
      if (com.gestoT > 0) com.gestoT = Math.max(0, com.gestoT - dt);
      if (input.gesto && GESTOS_VALIDOS.has(input.gesto)) {
        const durG = input.gesto === 'siuuu' ? 1.85 : 1.4;
        com.gesto = input.gesto; com.gestoDur = durG; com.gestoT = durG;
        const [ch, fb] = GESTO_CHAVE[com.gesto] || ['jogar.comemorar', 'Comemorar'];
        if (com.gesto !== 'siuuu') feedback(_t(ch, fb), eu.x, eu.y - 26, '#fde047');
        if (com.gesto === 'deslize') { eu.carrinhoT = 0.45; eu.vx = eu.dirX * 260; eu.vy = eu.dirY * 260; }
        input.gesto = null;
      }
      if (!eu.expulso) {
        if (eu.carrinhoT > 0) { eu.carrinhoT = Math.max(0, eu.carrinhoT - dt); const f = Math.exp(-3.0 * dt); eu.vx *= f; eu.vy *= f; eu.x = clamp(eu.x + eu.vx * dt, X0 + 8, X1 - 8); eu.y = clamp(eu.y + eu.vy * dt, Y0 + 8, Y1 - 8); }
        else moverEuLivre(dt, false);
      }
      const alvo = porId(com.autorId) || eu;
      for (const c of comCompanheiros) {
        if (c.expulso) continue;
        const d = dist(c.x, c.y, alvo.x, alvo.y);
        if (d > 26) { const [nx, ny] = norm(alvo.x - c.x, alvo.y - c.y), v = velBase(c) * 1.08; c.vx = nx * v; c.vy = ny * v; c.dirX = nx; c.dirY = ny; c.x = clamp(c.x + c.vx * dt, X0 + 8, X1 - 8); c.y = clamp(c.y + c.vy * dt, Y0 + 8, Y1 - 8); c.faseCorrida += dt * 11; }
        else { c.vx *= 0.8; c.vy *= 0.8; }
      }
      if (com.t <= 0) {
        for (const p of jogadores) p.comemorando = false;
        comCompanheiros = []; estado.comemoracao = null;
        if (typeof iniciarContagem === 'function') iniciarContagem(bola._proxSaida);
        else { estado.fase = 'jogando'; posicionarSaida(bola._proxSaida); som()?.apito?.('curto'); }
      }
    }

    function atualizarMiraBP() {
      if (!bpPend || !bpPend.ehEuCob || estado.euExpulso) return;
      const mx = input.mx || 0, my = input.my || 0;
      if (Math.hypot(mx, my) <= 0.15) return;
      let [nx, ny] = norm(mx, my);
      if (bpPend.tipo === 'lateral') ny = bpPend.topo ? Math.max(0.28, ny) : Math.min(-0.28, ny);
      else if (bpPend.tipo === 'escanteio') { nx = bpPend.esq ? Math.max(0.24, nx) : Math.min(-0.24, nx); ny = bpPend.topo ? Math.max(0.2, ny) : Math.min(-0.2, ny); }
      else if (bpPend.tipo === 'tiroMeta') nx = bpPend.dirF > 0 ? Math.max(0.35, nx) : Math.min(-0.35, nx);
      [nx, ny] = norm(nx, ny);
      bpPend.dirX = nx; bpPend.dirY = ny;
      if (estado.bolaParada) { estado.bolaParada.dirX = nx; estado.bolaParada.dirY = ny; }
      const cob = porId(bpPend.cobId); if (cob) { cob.dirX = nx; cob.dirY = ny; }
    }

    function passoRegras(dt) {
      if (impedSnap && (impedSnap.t -= dt) <= 0) impedSnap = null;
      if (varCandidato && (varCandidato.t -= dt) <= 0) varCandidato = null;
      if (estado.cartaoAnim && (estado.cartaoAnim.t -= dt) <= 0) estado.cartaoAnim = null;
      if (eu.pedirT > 0 && estado.fase !== 'jogando') eu.pedirT = Math.max(0, eu.pedirT - dt);
      if (estado.fase === 'var') { atualizarVar(dt); return true; }
      if (estado.fase === 'comemoracao') { atualizarComemoracao(dt); return true; }
      if (FASES_BP.has(estado.fase)) {
        if (!bpPend) { estado.bolaParada = null; estado.fase = 'jogando'; return true; }
        if (bpPend.prontoT > 0) bpPend.prontoT = Math.max(0, bpPend.prontoT - dt);
        if (bpPend.ehEuCob) atualizarMiraBP();
        else if (bpPend.tipo !== 'falta') moverEuLivre(dt, bpPend.tipo === 'tiroMeta');
        if ((bpPend.t -= dt) <= 0) cobrarBolaParada('auto');
        return true;
      }
      if (estado.fase === 'penalti') {
        if (!penPend) { estado.bolaParada = null; estado.fase = 'jogando'; return true; }
        if (penPend.prontoT > 0) penPend.prontoT = Math.max(0, penPend.prontoT - dt);
        if (estado.bolaParada?.ehEuCob && !estado.euExpulso) {
          const [nx, ny] = norm((dirT(penPend.timeCob) > 0 ? X1 : X0) - penPend.penX, (input.my || 0) * 48);
          estado.bolaParada.dirX = nx; estado.bolaParada.dirY = ny;
        }
        if ((penPend.t -= dt) <= 0) cobrarPenalti(null);
        return true;
      }
      return false;
    }

    function acaoFase(nome, fase) {
      if (estado.fase === 'comemoracao' && !estado.euExpulso) {
        if (GESTOS_VALIDOS.has(nome)) { input.gesto = nome; return true; }
        if ((nome === 'gesto' || nome === 'comemorar') && GESTOS_VALIDOS.has(fase)) { input.gesto = fase; return true; }
        return true;
      }
      if (FASES_BP.has(estado.fase) && bpPend && !bpPend.cobrada && !estado.euExpulso) {
        if (bpPend.ehEuCob && bpPend.prontoT <= 0) {
          if (nome === 'chute' && fase !== 'down') { cobrarBolaParada('chute'); return true; }
          if ((nome === 'passe' || nome === 'especial') && fase !== 'up') { cobrarBolaParada(nome); return true; }
        } else if (!bpPend.ehEuCob && !eu.ehGol && (nome === 'passe' || nome === 'pedir') && fase !== 'up') {
          eu.pedirT = 1.65; feedback(_t('jogar.passaGrito', 'TOCA!'), eu.x, eu.y - 24, '#fde047');
        }
        return true;
      }
      if (estado.fase === 'penalti' && penPend && !penPend.cobrado && penPend.cobId === eu.id && !estado.euExpulso && penPend.prontoT <= 0) {
        if (nome === 'chute' && fase !== 'down') { cobrarPenalti(CY + (input.my || 0) * 48); return true; }
      }
      return estado.fase !== 'jogando';
    }

    return { _t, registrarPasse, verificarRecepcao, verificarVarGol, confirmarGol, avaliarFalta, aplicarCartao, tratarSaida, passoRegras, acaoFase, limparImpedimento };
  }

  window.JogarRegras = { criar, _t };
})();
