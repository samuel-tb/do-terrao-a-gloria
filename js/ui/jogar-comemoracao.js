// ===== MODO JOGAR: ESCOLHA DE COMEMORAÇÃO DE GOL =====
(function () {
  'use strict';

  const COMEMORACOES_GOL = [
    { id: 'siuuu', tecla: '1', emoji: '', rotulo: 'Siuuu!', desc: 'Salto icônico', gestoMotor: 'siuuu', cor: '#009fe3', hype: 2, idolatria: 0, provocacao: 0, amareloAuto: false },
    { id: 'escudo', tecla: '2', emoji: '', rotulo: 'Beijar o Escudo', desc: 'Amor à camisa', gestoMotor: 'coracao', cor: '#22c55e', hype: 1, idolatria: 3, provocacao: 0, amareloAuto: false },
    { id: 'silenciar', tecla: '3', emoji: '', rotulo: 'Silenciar Torcida', desc: 'Polêmica na mídia', gestoMotor: 'silencio', cor: '#f0be2e', hype: 2, idolatria: 0, provocacao: 3, amareloAuto: false },
    { id: 'camisa', tecla: '4', emoji: '', rotulo: 'Tirar a Camisa', desc: 'Amarelo automático', gestoMotor: 'abraco', cor: '#dc2626', hype: 5, idolatria: 1, provocacao: 2, amareloAuto: true }
  ];

  let sessaoAtiva = null;

  const escHtml = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const _comT = (c, fb) => {
    const fn = (typeof window !== 'undefined' && typeof window.t === 'function') ? window.t : (typeof t === 'function' ? t : null);
    const v = fn ? fn(c) : '';
    return (v && v !== c) ? v : fb;
  };

  function injetarEstilos() {
    if (typeof document === 'undefined' || document.getElementById('jg-comem-css')) return;
    const st = document.createElement('style');
    st.id = 'jg-comem-css';
    st.textContent = [
      '.jg-comem-barra{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:45;width:min(94%,680px);padding:10px 12px 11px;border-radius:var(--r,3px);background:linear-gradient(180deg,rgba(22,51,99,.96) 0%,rgba(10,27,56,.96) 100%);border:1px solid #4d6485;border-top:3px solid var(--pes-ciano,#009fe3);box-shadow:0 10px 26px rgba(0,0,0,.58);color:#f2f8ff;font-family:var(--corpo,"IBM Plex Sans",sans-serif);transition:opacity .18s ease,transform .18s ease;}',
      '.jg-comem-barra[hidden]{display:none !important;}',
      '.jg-comem-topo{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;font:800 14px/1 var(--topo,"Barlow Condensed",sans-serif);letter-spacing:.05em;text-transform:uppercase;color:#f0be2e;}',
      '.jg-comem-dica{color:#b4c8e4;font:600 11px/1 var(--mono,monospace);text-transform:uppercase;letter-spacing:.03em;}',
      '.jg-comem-btns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;}',
      '.jg-comem-btn{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:7px 9px;border-radius:var(--r-sm,2px);border:1px solid rgba(180,200,228,.28);background:rgba(10,27,56,.72);color:#f2f8ff;cursor:pointer;text-align:left;transition:transform .12s ease,background .12s ease,border-color .12s ease;}',
      '.jg-comem-btn:hover,.jg-comem-btn:focus-visible{background:rgba(0,159,227,.24);border-color:#00c8ff;transform:translateY(-1px);outline:none;}',
      '.jg-comem-btn.jg-comem-risco{border-color:rgba(240,190,46,.55);background:rgba(180,31,40,.22);}',
      '.jg-comem-btn.jg-comem-risco:hover{background:rgba(180,31,40,.38);border-color:#f0be2e;}',
      '.jg-comem-linha{display:flex;align-items:center;gap:6px;width:100%;font:800 13.5px/1.1 var(--topo,"Barlow Condensed",sans-serif);letter-spacing:.03em;text-transform:uppercase;}',
      '.jg-comem-tecla{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:2px;background:#071226;border:1px solid rgba(180,200,228,.45);font:700 11px/1 var(--mono,monospace);color:#f0be2e;flex:0 0 auto;}',
      '.jg-comem-sub{font-size:10.5px;line-height:1.2;color:#b4c8e4;}',
      '.jg-comem-prog{height:3px;width:100%;margin-top:8px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden;}',
      '.jg-comem-prog-fill{height:100%;width:100%;background:linear-gradient(90deg,#009fe3,#f0be2e);transition:width .09s linear;}',
      '@media (max-width:640px){.jg-comem-btns{grid-template-columns:repeat(2,minmax(0,1fr));}.jg-comem-barra{bottom:8px;padding:8px 9px;}}'
    ].join('');
    document.head.appendChild(st);
  }

  function aplicarAmareloCamisa(st) {
    const eu = st && st.eu;
    if (!eu || eu.expulso) return { expulso: false, cor: null };
    eu.amarelos = (eu.amarelos || 0) + 1;
    const expulso = eu.amarelos >= 2;
    const cor = expulso ? 'segundo_amarelo' : 'amarelo';
    st.cartaoAnim = { cor, nome: eu.nome || _comT('jogar.voce', 'Você'), time: eu.time ?? 0, t: 2.8, dur: 2.8 };
    if (expulso) {
      eu.expulso = true;
      st.euExpulso = true;
      eu.vx = eu.vy = eu.carrinhoT = eu.mergulhoT = eu.caido = 0;
      eu.comemorando = false;
      eu.x = (st.ladoMeu || 1) > 0 ? -5 : 1055;
      eu.y = 5;
      if (st.bola && st.bola.donoId === eu.id) st.bola.donoId = null;
      const txtExp = _comT('jogar.comem.expulsoCamisa', 'EXPULSO POR TIRAR A CAMISA!');
      st.banner = {
        txt: txtExp, texto: txtExp,
        sub: _comT('jogar.comem.expulsoCamisaSub', '2º cartão amarelo · Você está fora da partida!'), cor: '#ef4444', t: 3.0, dur: 3.0, fixo: false
      };
      st.feedback = { txt: _comT('jogar.comem.expulsoFb', 'EXPULSO!'), x: 525, y: 310, t: 1.6, cor: '#ef4444' };
      window.PartidaSom?.falta?.(true);
    } else {
      const txtCam = _comT('jogar.comem.tirouCamisa', 'TIROU A CAMISA!');
      st.banner = {
        txt: txtCam, texto: txtCam,
        sub: _comT('jogar.comem.amareloAutoSub', 'Cartão amarelo automático'), cor: '#f59e0b', t: 2.6, dur: 2.6, fixo: false
      };
      st.feedback = { txt: _comT('jogar.cartaoAmarelo', 'CARTÃO AMARELO'), x: eu.x || 525, y: (eu.y || 340) - 28, t: 1.5, cor: '#facc15' };
      window.PartidaSom?.falta?.(false);
    }
    return { expulso, cor };
  }

  function destruirSeletorComemoracao() {
    if (!sessaoAtiva) return;
    const s = sessaoAtiva;
    sessaoAtiva = null;
    if (s.timerId) clearInterval(s.timerId);
    if (s.onKey) window.removeEventListener('keydown', s.onKey, true);
    if (s.el && s.el.parentNode) s.el.parentNode.removeChild(s.el);
  }

  function montarSeletorComemoracao(palcoEl, motor) {
    destruirSeletorComemoracao();
    if (!palcoEl || !motor) return null;
    injetarEstilos();
    if (getComputedStyle(palcoEl).position === 'static') palcoEl.style.position = 'relative';

    const obterEstado = () => (motor && motor.estado) ? motor.estado : motor;
    const stInit = obterEstado();
    if (stInit && !Array.isArray(stInit.comemoracoesEu)) stInit.comemoracoesEu = [];
    if (motor && !Array.isArray(motor.comemoracoesEu)) motor.comemoracoesEu = stInit ? stInit.comemoracoesEu : [];

    const el = document.createElement('div');
    el.className = 'jg-comem-barra';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', _comT('jogar.comem.aria', 'Escolha sua comemoração de gol'));
    el.hidden = true;
    el.innerHTML =
      `<div class="jg-comem-topo"><span>${escHtml(_comT('jogar.comem.topo', 'GOLAÇO · ESCOLHA A COMEMORAÇÃO'))}</span><span class="jg-comem-dica">${escHtml(_comT('jogar.comem.dicaTeclas', 'Clique ou tecle 1–4'))}</span></div>` +
      `<div class="jg-comem-btns">${COMEMORACOES_GOL.map(op =>
        `<button type="button" class="jg-comem-btn${op.amareloAuto ? ' jg-comem-risco' : ''}" data-comem-id="${escHtml(op.id)}">` +
          `<span class="jg-comem-linha"><span class="jg-comem-tecla">${escHtml(op.tecla)}</span><span>${escHtml(_comT(`jogar.comem.${op.id}`, op.rotulo))}</span></span>` +
          `<span class="jg-comem-sub">${escHtml(_comT(`jogar.comem.${op.id}Desc`, op.desc))}</span>` +
        `</button>`
      ).join('')}</div>` +
      `<div class="jg-comem-prog"><div class="jg-comem-prog-fill" data-el="prog"></div></div>`;

    palcoEl.appendChild(el);
    const elProg = el.querySelector('[data-el="prog"]');
    let visivel = false;

    function podeMostrar(st) {
      if (!st || st.encerrado || st.pausado || st.euExpulso) return false;
      if (st.fase !== 'comemoracao' || !st.comemoracao) return false;
      if (st.comemoracao._escolhaFeita || st.comemoracao.t <= 0) return false;
      const eu = st.eu;
      return Boolean(eu && !eu.expulso && st.comemoracao.autorId === eu.id);
    }

    function ocultar() {
      if (!visivel) return;
      visivel = false;
      el.hidden = true;
    }

    function escolher(id) {
      const st = obterEstado();
      if (!podeMostrar(st)) return false;
      const op = COMEMORACOES_GOL.find(c => c.id === id);
      if (!op) return false;

      st.comemoracao._escolhaFeita = true;
      st.comemoracao.escolha = op.id;
      st.comemoracao.gesto = op.gestoMotor;
      const durGesto = op.gestoMotor === 'siuuu' ? 1.85 : 1.6;
      st.comemoracao.gestoDur = durGesto;
      st.comemoracao.gestoT = durGesto;
      if (op.gestoMotor === 'siuuu' && st.comemoracao.t < 2.15) st.comemoracao.t = 2.15;
      if (typeof motor.acao === 'function') motor.acao('gesto', op.gestoMotor);

      const rotuloTr = _comT(`jogar.comem.${op.id}`, op.rotulo);
      const descTr = _comT(`jogar.comem.${op.id}Desc`, op.desc);
      const registro = {
        id: op.id, rotulo: rotuloTr, min: Math.max(0, Math.min(90, Math.floor(st.min || 0))),
        hype: op.hype, idolatria: op.idolatria, provocacao: op.provocacao, amarelo: op.amareloAuto, expulso: false
      };

      if (op.amareloAuto) {
        registro.expulso = aplicarAmareloCamisa(st).expulso;
      } else {
        const eu = st.eu;
        st.banner = {
          txt: rotuloTr.toUpperCase(), texto: rotuloTr.toUpperCase(),
          sub: descTr, cor: op.cor, t: op.id === 'siuuu' ? 1.5 : 2.2, dur: op.id === 'siuuu' ? 1.5 : 2.2, fixo: false
        };
        if (op.id !== 'siuuu') st.feedback = { txt: rotuloTr, x: eu?.x || 525, y: (eu?.y || 340) - 28, t: 1.4, cor: op.cor };
        window.PartidaSom?.apito?.('curto');
      }

      if (!Array.isArray(st.comemoracoesEu)) st.comemoracoesEu = [];
      st.comemoracoesEu.push(registro);
      if (motor && motor.comemoracoesEu !== st.comemoracoesEu) motor.comemoracoesEu = st.comemoracoesEu;
      ocultar();
      return true;
    }

    function atualizar() {
      if (!el.isConnected) { destruirSeletorComemoracao(); return; }
      const st = obterEstado();
      if (!podeMostrar(st)) { ocultar(); return; }
      if (!visivel) { visivel = true; el.hidden = false; }
      if (elProg) {
        const dur = Math.max(0.1, Number(st.comemoracao.dur) || 3.6);
        elProg.style.width = `${Math.max(0, Math.min(100, (st.comemoracao.t / dur) * 100)).toFixed(1)}%`;
      }
    }

    el.addEventListener('click', ev => {
      const btn = ev.target.closest('[data-comem-id]');
      if (!btn) return;
      ev.preventDefault();
      ev.stopPropagation();
      escolher(btn.dataset.comemId);
    });

    const onKey = ev => {
      if (!visivel) return;
      const tag = ev.target && ev.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const op = COMEMORACOES_GOL.find(c => c.tecla === ev.key);
      if (!op) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      escolher(op.id);
    };
    window.addEventListener('keydown', onKey, true);

    const timerId = setInterval(atualizar, 75);
    atualizar();

    sessaoAtiva = { el, timerId, onKey, atualizar, escolher, estaAtivo: () => visivel, destruir: destruirSeletorComemoracao };
    return sessaoAtiva;
  }

  function calcularPoseSiuuu(com, esc) {
    const dur = Math.max(0.4, (com && com.gestoDur) || 1.85);
    const p = Math.max(0, Math.min(1, 1 - ((com && com.gestoT) || 0) / dur));
    if (p < 0.15) {
      const k = p / 0.15, s = Math.sin(k * Math.PI);
      return { p, fase: 'impulso', saltoY: 2.4 * s * esc, sx: 1 + 0.08 * s, sy: 1 - 0.13 * s, rot: 0, bracoE: -0.35 * k, bracoD: 0.35 * k, pernaE: 0.16 * s, pernaD: -0.16 * s, compP: 7.8, sombra: 1 + 0.06 * s };
    }
    if (p < 0.55) {
      const k = (p - 0.15) / 0.40, arco = Math.sin(k * Math.PI);
      const rawCos = Math.cos(k * Math.PI);
      const sx = Math.abs(rawCos) < 0.2 ? (rawCos < 0 ? -0.2 : 0.2) : rawCos;
      const bAng = k < 0.52 ? (-0.75 + (k / 0.52) * 3.05) : (2.3 - ((k - 0.52) / 0.48) * 1.42);
      const pOpen = k < 0.6 ? 0.15 * arco : (0.15 + ((k - 0.6) / 0.4) * 0.27);
      return { p, fase: 'salto', saltoY: -arco * 27 * esc, sx, sy: 1 + 0.06 * arco, rot: Math.sin(k * Math.PI * 2) * 0.08, bracoE: bAng, bracoD: -bAng, pernaE: pOpen, pernaD: -pOpen, compP: 7.2 + (1 - arco) * 1.5, sombra: Math.max(0.42, 1 - arco * 0.52) };
    }
    const k = (p - 0.55) / 0.45;
    const imp = k < 0.24 ? Math.sin((k / 0.24) * Math.PI) : 0;
    const vib = k < 0.5 ? Math.sin(k * 28) * 0.05 * (1 - k * 2) : 0;
    return { p, fase: 'pouso', saltoY: 2.2 * imp * esc, sx: 1 + 0.16 * imp, sy: 1 - 0.14 * imp, rot: vib, bracoE: 0.92 + imp * 0.14, bracoD: -(0.92 + imp * 0.14), pernaE: 0.44, pernaD: -0.44, compP: 8.8, sombra: 1.12 + 0.08 * imp };
  }

  function desenharEfeitoSiuuu(ctx, ax, ay, com, esc) {
    const dur = Math.max(0.4, (com && com.gestoDur) || 1.85);
    const p = Math.max(0, Math.min(1, 1 - ((com && com.gestoT) || 0) / dur));
    if (p >= 0.15 && p < 0.55) {
      const k = (p - 0.15) / 0.40, alt = Math.sin(k * Math.PI) * 27 * esc;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.75 * Math.sin(k * Math.PI)).toFixed(2)})`;
      ctx.lineWidth = 2.4 * esc;
      ctx.beginPath();
      ctx.ellipse(ax, ay - alt * 0.55, 16 * esc, 6.5 * esc, 0, k * Math.PI * 2, k * Math.PI * 2 + Math.PI * 1.25);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(ax, ay - alt * 0.2, 13 * esc, 5 * esc, 0, k * Math.PI * 2 + Math.PI, k * Math.PI * 2 + Math.PI * 2.15);
      ctx.stroke();
    } else if (p >= 0.55) {
      const k = (p - 0.55) / 0.45;
      const r = (14 + k * 34) * esc;
      ctx.strokeStyle = `rgba(0, 195, 255, ${(Math.max(0, 1 - k * 1.15)).toFixed(2)})`;
      ctx.lineWidth = (3.4 - k * 1.8) * esc;
      ctx.beginPath();
      ctx.ellipse(ax, ay + 11 * esc, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (k < 0.55) {
        const dp = k / 0.55;
        ctx.fillStyle = `rgba(215, 236, 196, ${(0.65 * (1 - dp)).toFixed(2)})`;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(ax + s * (10 + dp * 16) * esc, ay + (10 - Math.sin(dp * Math.PI) * 5) * esc, (4.2 - dp * 2) * esc, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.font = `900 ${Math.round((15 + (k < 0.2 ? k * 25 : 5)) * esc)}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, k - 0.55) / 0.45);
      ctx.lineWidth = 3.5 * esc; ctx.strokeStyle = 'rgba(7, 18, 38, 0.9)';
      const ty = ay - (34 + k * 16) * esc;
      ctx.strokeText('SIUUU!', ax, ty);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('SIUUU!', ax, ty);
    }
  }

  window.COMEMORACOES_GOL = COMEMORACOES_GOL;
  window.montarSeletorComemoracao = montarSeletorComemoracao;
  window.destruirSeletorComemoracao = destruirSeletorComemoracao;
  window.JogarComemoracao = { COMEMORACOES_GOL, montar: montarSeletorComemoracao, destruir: destruirSeletorComemoracao, estaAtivo: () => Boolean(sessaoAtiva?.estaAtivo?.()), calcularPoseSiuuu, desenharEfeitoSiuuu };
})();
