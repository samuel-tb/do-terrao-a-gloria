// ===== TELAS: PARTIDA AO VIVO — MODO JOGÁVEL =====
function sincronizarSubsJogavel(r, subsFeitas) {
  if (!r?.escalacao) return;
  const lista = Array.isArray(subsFeitas) ? subsFeitas : [];
  const mapear = (dados, ehMeu) => {
    if (!dados) return;
    const tits = Array.isArray(dados.titulares) ? dados.titulares : [];
    const ban = Array.isArray(dados.banco) ? dados.banco : [];
    const usadosSai = new Set(), usadosEnt = new Set();
    dados.subs = lista
      .filter(s => s && (ehMeu ? (s.lado === 0 || s.lado === 'meu') : (s.lado !== 0 && s.lado !== 'meu')))
      .map(s => {
        const titPorNum = Number(s.saiNum) > 0 ? tits.find(t => !t.ehUsuario && !usadosSai.has(t.nome) && Number(t.num) === Number(s.saiNum)) : null;
        const titPorNome = s.sai ? tits.find(t => !t.ehUsuario && !usadosSai.has(t.nome) && t.nome === s.sai) : null;
        const titCand = titPorNum || titPorNome
          || tits.find(t => !t.ehUsuario && !usadosSai.has(t.nome) && s.pos && t.pos === s.pos)
          || tits.find(t => !t.ehUsuario && !usadosSai.has(t.nome) && t.pos !== 'GOL');
        const sai = titCand ? titCand.nome : String(s.sai || '');
        const numSai = titCand ? titCand.num : (Number(s.saiNum) || 0);
        if (sai) usadosSai.add(sai);
        const banPorNum = Number(s.entraNum) > 0 ? ban.find(b => !b.ehUsuario && !usadosEnt.has(b.nome) && Number(b.num) === Number(s.entraNum)) : null;
        const banPorNome = s.entra ? ban.find(b => !b.ehUsuario && !usadosEnt.has(b.nome) && b.nome === s.entra) : null;
        const banCand = banPorNum || banPorNome
          || ban.find(b => !b.ehUsuario && !usadosEnt.has(b.nome) && s.pos && b.pos === s.pos)
          || ban.find(b => !b.ehUsuario && !usadosEnt.has(b.nome) && b.pos !== 'GOL');
        const entra = banCand ? banCand.nome : String(s.entra || '');
        const numEntra = banCand ? banCand.num : (Number(s.entraNum) || 0);
        if (entra) usadosEnt.add(entra);
        return { min: Math.max(1, Math.min(90, Math.floor(Number(s.min) || 0))), sai, entra, numSai, numEntra, pos: titCand?.pos || s.pos || '', ehUsuario: false, tipoUsuario: null };
      })
      .filter(s => s.sai && s.entra);
  };
  mapear(r.escalacao, true);
  mapear(r.escalacao.adversario, false);
}

function sincronizarStatsJogavel(r, golsLista) {
  if (!r?.escalacao) return;
  const lista = Array.isArray(golsLista) ? golsLista : [];
  r.escalacao._golsDeJogavel = true;
  const resolver = (dados, num, nome) => {
    if (!dados) return String(nome || '');
    const todos = [...(dados.titulares || []), ...(dados.banco || [])].filter(p => p && p.nome);
    if (!todos.length) return String(nome || '');
    const porNum = Number(num) > 0 ? todos.find(p => Number(p.num) === Number(num)) : null;
    if (porNum) return porNum.nome;
    const porNome = nome ? todos.find(p => p.nome === nome) : null;
    return porNome ? porNome.nome : '';
  };
  const mapear = (dados, ehMeu) => lista
    .filter(g => g && (ehMeu ? g.time === 0 : g.time !== 0))
    .map(g => {
      const autor = g.contra ? '' : resolver(dados, g.autorNum, g.autor);
      const assist = g.contra ? '' : resolver(dados, g.assistNum, g.assist);
      return { min: Math.max(0, Math.min(90, Math.floor(Number(g.min) || 0))), autor, assist: assist !== autor ? assist : '' };
    });
  r.escalacao.golsEventos = mapear(r.escalacao, true);
  if (r.escalacao.adversario) r.escalacao.adversario.golsEventos = mapear(r.escalacao.adversario, false);
}

function salvarSnapshotJogar(av, motor) {
  if (!av || !motor || typeof motor.exportarEstado !== 'function') return;
  av.jogar = motor.exportarEstado();
  av.min = av.jogar.encerrado ? 90 : Math.min(90, Math.floor(av.jogar.min || 0));
  if (typeof salvar === 'function') salvar();
}

function telaAoVivoJogavel(av) {
  const { r } = av, eu = meuTimeEm(r), ehGol = ehGoleiro();
  if (!r.escalacao && typeof anexarEscalacaoPartida === 'function') anexarEscalacaoPartida(E.agenda, E.agenda.prox || r, r);
  sincronizarSubsJogavel(r, jogarSessao?.av === av ? jogarSessao.motor?.estado?.subsFeitas : (av.jogar?.subsFeitas || []));
  sincronizarStatsJogavel(r, jogarSessao?.av === av ? jogarSessao.motor?.estado?.golsLista : (av.jogar?.golsLista || []));
  const [casa, fora] = r.casa ? [eu, r.adv] : [r.adv, eu], confrontoLbl = `${nomeTime(casa)} × ${nomeTime(fora)}`;
  const { compCls, topo } = metaCabAoVivo(r);
  const btnEsc = typeof renderBotaoEscalacao === 'function'
    ? renderBotaoEscalacao('btn-esc-vivo', { valor: 'vivo', contexto: 'vivo', texto: _tempTr('esc.btn', 'Escalação'), title: _tempTr('esc.vivoResumo', 'Partida em andamento: {confronto}', { confronto: confrontoLbl }) })
    : '';
  const sp = (ch, fb, id) => `<span class="jogar-stat"><span class="jogar-stat-lbl">${esc(_tempTr(ch, fb))}</span><b id="${id}">0</b></span>`;
  const hudItens = (ehGol
    ? sp('jogar.stat.defesas', 'Defesas', 'jg-st-def') + sp('jogar.stat.sofridos', 'Sofridos', 'jg-st-gc') + sp('jogar.stat.passes', 'Passes', 'jg-st-pas')
    : sp('jogar.stat.gols', 'Gols', 'jg-st-gols') + sp('jogar.stat.ass', 'Assistências', 'jg-st-ass') + sp('jogar.stat.desarmes', 'Desarmes', 'jg-st-des') + sp('jogar.stat.passes', 'Passes', 'jg-st-pas'))
    + `<span class="jogar-nota"><span class="jogar-stat-lbl">${esc(_vel('nota'))}</span><strong id="jg-st-nota">${ehGol ? '6,3' : '6,2'}</strong></span>`
    + `<span class="jogar-stat" id="jg-clima-badge" hidden></span><span class="jogar-stat" id="jg-altitude-badge" hidden></span><span class="jogar-stat" id="jg-ressaca-badge" hidden></span>`;
  return `<section class="painel-jogo ao-vivo ao-vivo-jogar ${compCls}">${topo}
    <div class="placar-vivo">
      <div>${escudoTime(casa)}<b>${esc(nomeTime(casa))}</b></div>
      <div class="placar-num" dir="ltr"><strong id="av-placar">0 – 0</strong><span id="av-relogio">0'</span></div>
      <div>${escudoTime(fora)}<b>${esc(nomeTime(fora))}</b></div>
    </div>
    <div class="jogar-hud-mini" id="jg-hud">${hudItens}</div>
    <div class="jogar-palco"><canvas id="campo" width="1050" height="680" role="img" aria-label="${esc(_vel('campoAria'))}"></canvas><div id="jogar-controles" class="jogar-controles"></div></div>
    <div class="acoes ao-vivo-acoes" id="jg-acoes">
      <button type="button" class="btn-primario" data-a="aoVivo" data-v="pausar" id="av-pausa">${esc(_vel('pausar'))}</button>
      ${btnEsc}${btnSomHtml()}${btnTelaCheiaHtml()}
      <button type="button" class="btn-link" data-a="aoVivo" data-v="pular" id="jg-pular">${esc(_tempTr('jogar.simularResto', 'Simular resto'))}</button>
      <button type="button" class="btn-primario btn-xl" data-a="aoVivo" data-v="fim" id="jg-fim" hidden>${esc(_vel('continuar'))}</button>
    </div>
    <p class="dica" id="av-status">${esc(E.j.nome)} · ${esc(typeof tPos === 'function' ? tPos(E.j.pos) : E.j.pos)}</p>
    ${renderEscExpansivel(r, 0, 'vivo', confrontoLbl, true)}
  </section>`;
}

function montarAoVivoJogavel(canvas, av) {
  if (typeof window.JogarMotor?.criar !== 'function' || typeof window.JogarRender?.montar !== 'function') {
    av.tempo = 'padrao';
    desenhar(false);
    return;
  }
  const el = id => document.getElementById(id), { r } = av, ehGol = ehGoleiro();
  if (!r.escalacao && typeof anexarEscalacaoPartida === 'function') anexarEscalacaoPartida(E.agenda, E.agenda.prox || r, r);
  const escObj = r.escalacao || E.agenda?.prox?.escalacao;
  if (escObj?.adversario && typeof aplicarRivalNaEscalacaoClube === 'function') {
    const advEsc = escObj.adversario;
    aplicarRivalNaEscalacaoClube(advEsc.titulares, advEsc.banco, { clubeId: advEsc.timeId ?? r.adv?.id, clubeNome: advEsc.nomeTime ?? r.adv?.nome, ehSelecao: !!advEsc.ehSelecao }, false);
  }
  if (escObj && typeof garantirCamisasUnicasEscalacao === 'function') {
    const camUsr = typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : (Number(E?.j?.camisa) || null);
    garantirCamisasUnicasEscalacao(escObj, camUsr ? { numUsuario: camUsr } : undefined);
  }
  const mapTitulares = lista => Array.isArray(lista)
    ? lista.map((p, idx) => p && p.nome ? { slot: p.slot ?? idx, nome: p.nome, num: p.num || 0, pos: p.pos || '', ehUsuario: !!p.ehUsuario } : null)
    : [];
  const mapBanco = lista => Array.isArray(lista)
    ? lista.filter(p => p && !p.ehUsuario && p.nome).map(p => ({ nome: p.nome, num: p.num || 0, pos: p.pos || 'MC' }))
    : [];
  const cores = coresDoJogo(
    coresSelecao(r.time?.id) || meuClube(),
    E.clubes[r.adv.id] || clubeExtraEstadual(r.adv.id) || clubeExtraEstadual(r.adv.nome) || coresSelecao(r.adv.id)
  );
  const corGolCasa = corGoleiro(cores, 0).fundo, corGolFora = corGoleiro(cores, 1).fundo;
  const advClube = E.clubes[r.adv.id] || clubeExtraEstadual(r.adv.id) || clubeExtraEstadual(r.adv.nome) || SELECOES[r.adv.id];
  const forcaMeu = Number(r.time?.f ?? (SELECOES[r.time?.id]?.f) ?? meuClube()?.f ?? (typeof ovr === 'function' ? ovr() : E.j.ovr) ?? 72);
  const forcaAdv = Number(r.adv?.f ?? r.adv?.fs ?? advClube?.f ?? 72);
  const snap = av.jogar && av.jogar.sorteioFeito ? av.jogar : null;
  const palco = canvas.parentElement;
  const ehContinental = Boolean(r.ehContinental || r.continental || /lib|sula|champ|europ|conf|mund|inter|conmebol|sel/i.test(String(r.k || r.comp || r.nome || '')));
  const ehNeutro = Boolean(r.neutro || r.rot?.neutro || E.agenda?.prox?.neutro || E.agenda?.prox?.rot?.neutro);
  const foraDeCasa = !r.casa && !ehNeutro;
  const euTime = meuTimeEm(r), mandObj = r.casa ? euTime : r.adv, visObj = r.casa ? r.adv : euTime;
  const ehSelecao = Boolean(r.sel || r.k === 'sel' || (SELECOES && (SELECOES[r.time?.id] || SELECOES[r.adv?.id])));
  const climaSalvo = snap?.clima || r.climaPartida || E.agenda?.prox?.climaPartida || null;
  let motor = null, render = null, penaltisAtivo = null;
  const cfg = {
    ehGol, pos: E.j.pos, ovr: typeof ovr === 'function' ? ovr() : (E.j.ovr || 72), casa: !!r.casa,
    fora: foraDeCasa, foraDeCasa, neutro: ehNeutro, ehSelecao, continental: ehContinental, ehContinental, comp: r.comp || r.nome || '',
    temporada: E?.ano ?? E?.temp ?? 0, indiceJogo: E?.agenda?.i ?? r.rodada ?? r.rot?.num ?? 0,
    rodada: r.rodada ?? r.rot?.rodada ?? r.rot?.num ?? 0, perna: r.rot?.perna ?? 0,
    mandanteId: mandObj?.id || '', mandanteNome: mandObj?.nome || nomeTime(mandObj),
    visitanteId: visObj?.id || '', visitanteNome: visObj?.nome || nomeTime(visObj), climaSalvo,
    mataMata: !!(E.agenda?.prox?.decide || r.decide || r.mataMata || r.rot?.perna === 2 || r.rot?.unico),
    r: { ...r, time: { ...(r.time || {}), f: forcaMeu }, adv: { ...(r.adv || {}), f: forcaAdv } },
    corCasa: cores[0].fundo, corFora: cores[1].fundo, corGolCasa, corGolFora,
    camisa: typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : (E.j.camisa || null),
    visual: E.j.visual || 'normal',
    nomeJogador: E.j.nome, nomeMeu: nomeTime(meuTimeEm(r)), nomeAdv: nomeTime(r.adv),
    escalacao: escObj,
    titularesMeu: mapTitulares(escObj?.titulares), titularesAdv: mapTitulares(escObj?.adversario?.titulares),
    bancoMeu: mapBanco(escObj?.banco), bancoAdv: mapBanco(escObj?.adversario?.banco),
    ladoMeu: snap ? snap.ladoMeu : undefined, saidaInicial: snap ? snap.saidaInicial : undefined,
    comSorteio: !snap && typeof window.JogarSorteio?.montar === 'function',
    onEvento: ev => { if (motor && ev && (ev.tipo === 'gol' || ev.tipo === 'intervalo' || ev.tipo === 'substituicao' || ev.tipo === 'fim')) salvarSnapshotJogar(av, motor); },
    onFim: () => { if (motor) salvarSnapshotJogar(av, motor); window.OrientacaoPartida?.sair?.(); },
    onPenaltis: concluir => {
      if (typeof abrirDisputaPenaltis !== 'function' || !palco) { concluir(null); return; }
      penaltisAtivo = abrirDisputaPenaltis(palco, {
        nomeMeu: cfg.nomeMeu, nomeAdv: cfg.nomeAdv, corMeu: cfg.corCasa, corAdv: cfg.corFora,
        corGolCasa, corGolFora, ovr: cfg.ovr, ehGol, forcaMeu, forcaAdv, nomeJogador: cfg.nomeJogador,
        titularesMeu: cfg.titularesMeu, titularesAdv: cfg.titularesAdv,
        capitao: typeof ehCapitaoClube === 'function' ? ehCapitaoClube(E) : false
      }, resPen => {
        penaltisAtivo = null;
        concluir(resPen);
        if (motor) { salvarSnapshotJogar(av, motor); render?.desenhar(); atualizarHud(true); }
      });
    }
  };
  motor = window.JogarMotor.criar(cfg);
  if (snap) motor.restaurarEstado(snap);
  if (motor.estado.clima) {
    const clPersist = { tipo: motor.estado.clima.tipo || 'normal', altitude: { ativa: Boolean(motor.estado.clima.altitude?.ativa), metros: Number(motor.estado.clima.altitude?.metros) || 0 } };
    r.climaPartida = clPersist;
    if (E.agenda?.prox && !E.agenda.prox.climaPartida) E.agenda.prox.climaPartida = clPersist;
  }
  render = window.JogarRender.montar(el('jogar-controles'), canvas, motor, cfg);
  const seletorComem = (palco && typeof montarSeletorComemoracao === 'function') ? montarSeletorComemoracao(palco, motor) : null;
  const elClima = el('jg-clima-badge'), elAlt = el('jg-altitude-badge');
  if (typeof obterBadgeClima === 'function' && motor.estado.clima) {
    const bc = obterBadgeClima(motor.estado.clima);
    if (elClima) {
      elClima.innerHTML = `<span class="jogar-stat-lbl">${esc(_tempTr('jogar.clima.lbl', 'Clima'))}</span><b>${esc(bc.nome)}</b>`;
      elClima.title = bc.dica || '';
      elClima.hidden = false;
    }
    if (elAlt && bc.altitude) {
      elAlt.innerHTML = `<span class="jogar-stat-lbl">${esc(_tempTr('jogar.altitude.lbl', 'Altitude'))}</span><b style="color:var(--pes-azul-claro,#7dd3fc)">${esc(bc.altitudeVal)}</b>`;
      elAlt.title = bc.altitudeDica || '';
      elAlt.hidden = false;
    }
  }
  const elRes = el('jg-ressaca-badge');
  if (elRes && motor.estado.eu?.ressaca) {
    elRes.innerHTML = `<span class="jogar-stat-lbl">${esc(_tempTr('jogar.fisico.lbl', 'Físico'))}</span><b style="color:var(--pes-ouro,#f0be2e)">${esc(_tempTr('jogar.ressaca.lbl', 'Ressaca'))}</b>`;
    elRes.title = _tempTr('jogar.ressaca.dica', 'Ressaca do pagode: fôlego inicial pela metade e teto em 65%.');
    elRes.hidden = false;
  }
  aoVivoPausado = Boolean(snap && !motor.estado.encerrado);
  if (aoVivoPausado) motor.pausar(true);
  sincronizarSubsJogavel(r, motor.estado.subsFeitas);
  sincronizarStatsJogavel(r, motor.estado.golsLista);

  let ultChave = '', ultEscChave = '', ultimoTs = 0, salvoHa = 0, escAba = 'meu';
  const atualizarEscJogavel = (st, m) => {
    const subsN = Array.isArray(st.subsFeitas) ? st.subsFeitas.length : 0;
    const golsN = Array.isArray(st.golsLista) ? st.golsLista.length : 0;
    const minEsc = st.encerrado ? 90 : m;
    av.min = minEsc;
    sincronizarSubsJogavel(r, st.subsFeitas);
    sincronizarStatsJogavel(r, st.golsLista);
    if (typeof atualizarModalEscalacao === 'function' && r.escalacao) atualizarModalEscalacao(r.escalacao, minEsc);
    const escChave = `${st.gp}-${st.gc}-${golsN}-${st.encerrado}-${subsN}-${escAba}-${minEsc > 0 ? m : 0}`;
    if (escChave === ultEscChave) return;
    ultEscChave = escChave;
    const escEl = el('av-esc-corpo');
    if (!escEl || !r.escalacao || typeof renderPainelEscalacao !== 'function') return;
    const ctx = st.encerrado ? 'fim' : 'vivo', eu = meuTimeEm(r), [casa, fora] = r.casa ? [eu, r.adv] : [r.adv, eu];
    const confLive = `${nomeTime(casa)} ${r.casa ? `${st.gp}–${st.gc}` : `${st.gc}–${st.gp}`} ${nomeTime(fora)}`;
    const det = el('av-esc-det'), badge = el('av-esc-badge'), tit = el('av-esc-tit'), jogoEl = el('av-esc-jogo');
    if (det) det.className = `esc-expansivel esc-ctx-${ctx}`;
    if (badge) { badge.className = `esc-ctx-badge esc-ctx-${ctx}`; badge.textContent = _tempTr('esc.ctx.' + ctx, st.encerrado ? 'Esta partida' : 'Ao vivo'); }
    if (tit) tit.textContent = _tempTr(st.encerrado ? 'esc.btnFim' : 'esc.btnVivo', st.encerrado ? 'Escalação desta partida' : 'Escalação ao vivo');
    if (jogoEl) jogoEl.textContent = confLive;
    escEl.innerHTML = renderPainelEscalacao(r.escalacao, minEsc, { compacto: true, mostrarAbas: true, aba: escAba, contexto: ctx, confronto: confLive });
  };
  el('av-esc-det')?.addEventListener('click', ev => {
    const tab = ev.target.closest('[data-esc-aba]');
    if (!tab || tab.dataset.escAba === escAba) return;
    escAba = tab.dataset.escAba;
    ultEscChave = '';
    atualizarEscJogavel(motor.estado, Math.min(90, Math.floor(motor.estado.min)));
  });

  const atualizarHud = (forcar = false) => {
    const st = motor.estado, s = st.stats, m = Math.min(90, Math.floor(st.min));
    const acr = st.acrescimoAtivo > 0 ? Math.floor(st.acrescimoAtivo) : 0;
    const ext = st.minExtra > 0 ? Math.floor(st.minExtra) : 0;
    const subsN = Array.isArray(st.subsFeitas) ? st.subsFeitas.length : 0;
    const chave = `${m}-${acr}-${ext}-${st.gp}-${st.gc}-${s.gols}-${s.ass}-${s.des}-${s.def}-${s.passesCertos}-${st.encerrado}-${st.pausado}-${st.fase}-${st.euExpulso}-${subsN}`;
    if (!forcar && chave === ultChave) return;
    ultChave = chave;
    atualizarEscJogavel(st, m);
    const pl = el('av-placar'), rel = el('av-relogio');
    if (pl) pl.textContent = r.casa ? `${st.gp} – ${st.gc}` : `${st.gc} – ${st.gp}`;
    if (rel) {
      if (st.encerrado) rel.textContent = _tempTr('jogar.fimDeJogo', 'Fim de jogo');
      else if (acr > 0) {
        const base = st.min < 60 ? 45 : 90;
        rel.innerHTML = `${base}${ext > 0 ? `+${ext}` : ''}' <span class="jg-acr-badge">+${acr}</span>`;
      } else rel.textContent = `${m}'`;
    }
    const res = motor.obterResultado(), setTxt = (id, v) => { const n = el(id); if (n) n.textContent = String(v); };
    setTxt('jg-st-pas', s.passesCertos);
    if (ehGol) { setTxt('jg-st-def', s.def); setTxt('jg-st-gc', st.gc); }
    else { setTxt('jg-st-gols', s.gols); setTxt('jg-st-ass', s.ass); setTxt('jg-st-des', s.des); }
    setTxt('jg-st-nota', _tempNota(res.nota));
    const bPausa = el('av-pausa'), bPular = el('jg-pular'), bFim = el('jg-fim'), stEl = el('av-status');
    if (bPausa) { bPausa.hidden = st.encerrado || st.fase === 'sorteio' || st.fase === 'penaltis'; bPausa.textContent = _vel(st.pausado ? 'continuar' : 'pausar'); }
    if (bPular) bPular.hidden = st.encerrado || st.fase === 'penaltis';
    if (bFim) bFim.hidden = !st.encerrado;
    if (stEl) {
      if (st.encerrado) {
        const pen = res.pen ? ` · ${r.casa ? `${res.pen[0]}–${res.pen[1]}` : `${res.pen[1]}–${res.pen[0]}`} ${_vel('pen')}` : '';
        stEl.textContent = `${_tempTr('jogar.fimDeJogo', 'Fim de jogo')}${pen} · ${_vel('nota')} ${_tempNota(res.nota)}`;
      } else if (st.euExpulso) {
        stEl.innerHTML = `<span class="jg-expulso-badge">${esc(_tempTr('jogar.cartaoVermelho', 'CARTÃO VERMELHO'))}</span> ${esc(_tempTr('jogar.expulsoAviso', 'Você foi expulso — simulando o resto do jogo.'))}`;
      }
    }
  };

  const sorteio = cfg.comSorteio ? window.JogarSorteio.montar(canvas.parentElement, {
    nomeMeu: cfg.nomeMeu, nomeAdv: cfg.nomeAdv, corCasa: cfg.corCasa, corFora: cfg.corFora,
    onConcluir: res => { motor.aplicarSorteio(res.ladoMeu, res.saidaInicial); salvarSnapshotJogar(av, motor); render.desenhar(); atualizarHud(true); }
  }) : null;
  jogarSessao = { av, motor, render, sorteio, seletorComem, palco, destruirPenaltis: () => { penaltisAtivo?.destruir?.(); penaltisAtivo = null; }, atualizarHud };

  const quadro = ts => {
    if (!canvas.isConnected || E?.agenda?.aoVivo !== av || jogarSessao?.motor !== motor) { destruirJogar(); return; }
    const dt = ultimoTs ? Math.min(0.05, (ts - ultimoTs) / 1000) : 0;
    ultimoTs = ts;
    motor.passo(dt); render.desenhar(); atualizarHud();
    if (!motor.estado.pausado && motor.estado.fase !== 'sorteio' && (salvoHa += dt) > 3) { salvoHa = 0; salvarSnapshotJogar(av, motor); }
    if (!motor.estado.encerrado) aoVivoQuadro = requestAnimationFrame(quadro);
    else aoVivoQuadro = null;
  };
  render.desenhar(); atualizarHud(true); focarCampoAoVivo(av, canvas);
  if (motor.estado.encerrado) {
    aoVivoQuadro = null;
    window.OrientacaoPartida?.sair?.();
  } else {
    window.OrientacaoPartida?.entrar?.('jogar');
    aoVivoQuadro = requestAnimationFrame(quadro);
  }
}
