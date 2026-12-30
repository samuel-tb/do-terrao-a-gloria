// ===== TELAS: PARTIDA AO VIVO =====
// O resultado já está salvo em E.agenda.aoVivo. Aqui só corre o relógio de 0 a 90 minutos.
let aoVivoPausado = true; // depois de recarregar a página, a partida espera você apertar continuar
let aoVivoQuadro = 0;
let jogarSessao = null;
let aoVivoFocadoAv = null;

function focarCampoAoVivo(av, canvas) {
  if (!av || !canvas || aoVivoFocadoAv === av) return;
  aoVivoFocadoAv = av;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!canvas.isConnected || E?.agenda?.aoVivo !== av) return;
    const sec = canvas.closest('.ao-vivo');
    const placar = sec?.querySelector('.placar-vivo');
    const palco = canvas.closest('.jogar-palco, .campo-wrap') || canvas;
    const compacto = window.innerWidth <= 760 || window.innerHeight <= 720;
    const alvo = compacto ? (placar || palco) : palco;
    try { alvo.scrollIntoView({ behavior: 'smooth', block: compacto ? 'start' : 'center' }); }
    catch (_) { alvo.scrollIntoView(compacto); }
  }));
}

function destruirJogar() {
  cancelAnimationFrame(aoVivoQuadro);
  aoVivoQuadro = 0;
  window.PartidaSom?.pararTudo?.();
  if (jogarSessao) {
    try { jogarSessao.sorteio?.destruir?.(); } catch (_) {}
    try { jogarSessao.render?.destruir(); } catch (_) {}
    jogarSessao = null;
  }
}

function btnSomHtml() {
  const m = !!window.PartidaSom?.mutado?.(), lbl = m ? _tempTr('som.ativar', 'Ativar som') : _tempTr('som.mutar', 'Silenciar som');
  return `<button type="button" class="btn-sec btn-som-vivo${m ? ' mutado' : ''}" data-a="aoVivo" data-v="som" id="av-som" aria-pressed="${m}" aria-label="${esc(lbl)}" title="${esc(lbl)}">${m ? '🔇' : '🔊'}</button>`;
}

const golsAte = (r, lado, min) => r.lances.filter(l => l.t === 'gol' && l.lado === lado && l.m <= min).length;
const minutoTxt = min => `${Math.min(90, Math.floor(min))}'`;

function textoLance(l) {
  const v = { nome: l.autor };
  if (l.t === 'gol') {
    if (l.lado) return _vel('lance.golRival', v);
    return l.eu ? _vel('lance.golEu', v) : l.assEu ? _vel('lance.golAss', { nome: l.autor, eu: E.j.nome }) : _vel('lance.gol', v);
  }
  if (l.t === 'gol_anulado') {
    if (l.var) {
      if (l.lado) return _tempTr('vel.lance.golAnuladoVarRival', 'Alívio! Gol do adversário ({nome}) anulado pelo VAR por impedimento.', v);
      return l.eu
        ? _tempTr('vel.lance.golAnuladoVarEu', 'Gol anulado pelo VAR! {nome} manda para a rede, mas estava impedido no passe.', v)
        : _tempTr('vel.lance.golAnuladoVar', 'Gol anulado pelo VAR! {nome} balança a rede, mas o impedimento é confirmado.', v);
    }
    if (l.lado) return _tempTr('vel.lance.golAnuladoRival', 'Não valeu! {nome} marca, mas o gol adversário é anulado por impedimento.', v);
    return l.eu
      ? _tempTr('vel.lance.golAnuladoEu', 'Gol anulado! {nome} marca, mas o assistente já levantava a bandeira por impedimento.', v)
      : _tempTr('vel.lance.golAnulado', 'Gol anulado! {nome} empurra para o gol, mas o bandeirinha marca impedimento.', v);
  }
  if (l.t === 'impedimento') {
    if (l.lado) return _tempTr('vel.lance.impRival', 'Impedimento do adversário! {nome} é flagrado adiantado pela bandeirinha.', v);
    return l.eu
      ? _tempTr('vel.lance.impEu', 'Impedimento! {nome} recebe adiantado nas costas da zaga e o assistente ergue a bandeira.', v)
      : _tempTr('vel.lance.imp', 'Impedimento no ataque! {nome} estava à frente da linha defensiva.', v);
  }
  if (l.t === 'defesa') return l.lado && l.eu ? _vel('lance.minhaDefesa', { nome: E.j.nome }) : _vel('lance.defesa', v);
  return _vel('lance.fora', v);
}
function badgeLanceHtml(l) {
  if (l.t === 'gol_anulado') {
    const lbl = l.var ? _tempTr('vel.badge.golAnuladoVar', 'VAR · GOL ANULADO') : _tempTr('vel.badge.golAnulado', 'GOL ANULADO');
    return `<em class="nar-badge nar-anulado">${esc(lbl)}</em>`;
  }
  return l.t === 'impedimento' ? `<em class="nar-badge nar-imp">${esc(_tempTr('vel.badge.impedimento', 'IMPEDIMENTO'))}</em>` : '';
}
function narracao(r, min) {
  const itens = r.lances.filter(l => l.m <= min).map(l => ({
    m: l.m, txt: textoLance(l), badge: badgeLanceHtml(l),
    cls: l.t === 'gol' ? (l.lado ? 'contra' : 'gol') : l.t === 'gol_anulado' ? 'anulado' : l.t === 'impedimento' ? 'impedimento' : ''
  }));
  const subs = Array.isArray(r.escalacao?.subs) ? r.escalacao.subs.filter(s => s.min <= min) : [];
  let temSubEntrou = false;
  for (const s of subs) {
    if (s.tipoUsuario === 'entrou') temSubEntrou = true;
    const raw = _tempTr('esc.subLinha', "{min}' · Sai {sai}, entra {entra}", { min: s.min, sai: s.sai, entra: s.entra });
    itens.push({ m: s.min, txt: raw.replace(/^\d+'\s*·\s*/, ''), badge: '', cls: s.ehUsuario ? 'eu' : 'marco' });
  }
  if (r.entrou && min >= r.entrou && !temSubEntrou) itens.push({ m: r.entrou, txt: _vel('lance.entrou', { nome: E.j.nome }), badge: '', cls: 'eu' });
  if (min >= 45) itens.push({ m: 45, txt: _vel('intervalo'), badge: '', cls: 'marco' });
  return itens.sort((a, b) => b.m - a.m).map(x => `<li class="${x.cls}"><b>${minutoTxt(x.m)}</b><span>${x.badge}${esc(x.txt)}</span></li>`).join('') || `<li><b>0'</b><span>${esc(_vel('comeco'))}</span></li>`;
}

function statusJogadorAoVivo(r, min) {
  if (r.ausente === 'lesao' && r.foraRestante != null) {
    return r.foraRestante > 0
      ? _tempTr('desf.lesionadoVolta', 'Lesionado · volta em {n} jogo(s)', { n: r.foraRestante })
      : _tempTr('desf.lesionadoUltimo', 'Lesionado · retorna no próximo jogo');
  }
  if (r.ausente) return _vel('ausente.' + r.ausente);
  if (!r.jogou) return _vel('banco');
  if (r.saiu && min >= r.saiu) return _tempTr('esc.saiu', "Saiu {min}'", { min: r.saiu });
  if (r.entrou) return min >= r.entrou ? _tempTr('esc.entrou', "Entrou {min}'", { min: r.entrou }) : _vel('comecaBanco');
  return _vel('titular');
}

function desfechoAoVivo(r) {
  if (r.desfecho) return r.desfecho;
  if (r.passou === undefined) return null;
  const taca = r.taca || r.rot?.taca || null;
  if (r.rot?.fase === 'Final' || (taca && r.passou)) {
    return { k: r.k, nome: taca || r.nome, status: r.passou ? 'campeao' : 'vice', fase: r.passou ? 'Campeão' : 'Vice', para: r.passou ? null : r.adv.nome };
  }
  if (!r.passou) return { k: r.k, nome: r.nome, status: 'eliminado', fase: r.rot?.fase || null, para: r.adv.nome };
  return null;
}

function sincronizarSubsJogavel(r, subsFeitas) {
  if (!r?.escalacao) return;
  const lista = Array.isArray(subsFeitas) ? subsFeitas : [];
  const mapear = (dados, ehMeu) => {
    if (!dados) return;
    const tits = Array.isArray(dados.titulares) ? dados.titulares : [];
    const usados = new Set();
    dados.subs = lista
      .filter(s => s && (ehMeu ? (s.lado === 0 || s.lado === 'meu') : (s.lado !== 0 && s.lado !== 'meu')))
      .map(s => {
        let sai = String(s.sai || '');
        if (!tits.some(t => t.nome === sai)) {
          const cand = tits.find(t => !t.ehUsuario && !usados.has(t.nome) && s.saiNum && t.num === s.saiNum)
            || tits.find(t => !t.ehUsuario && !usados.has(t.nome) && s.pos && t.pos === s.pos)
            || tits.find(t => !t.ehUsuario && !usados.has(t.nome) && t.pos !== 'GOL');
          if (cand) sai = cand.nome;
        }
        usados.add(sai);
        return { min: Math.max(1, Math.min(90, Math.floor(Number(s.min) || 0))), sai, entra: String(s.entra || ''), ehUsuario: false, tipoUsuario: null };
      });
  };
  mapear(r.escalacao, true);
  mapear(r.escalacao.adversario, false);
}

function sincronizarStatsJogavel(r, golsLista) {
  if (!r?.escalacao) return;
  const lista = Array.isArray(golsLista) ? golsLista : [];
  r.escalacao._golsDeJogavel = true;
  const mapear = ehMeu => lista
    .filter(g => g && (ehMeu ? g.time === 0 : g.time !== 0))
    .map(g => ({ min: Math.max(0, Math.min(90, Math.floor(Number(g.min) || 0))), autor: String(g.autor || ''), assist: String(g.assist || '') }));
  r.escalacao.golsEventos = mapear(true);
  if (r.escalacao.adversario) r.escalacao.adversario.golsEventos = mapear(false);
}

function renderEscExpansivel(r, min, ctx, confrontoLbl, mostrarAbas = false) {
  if (!r?.escalacao || typeof renderPainelEscalacao !== 'function') return '';
  const fim = ctx === 'fim';
  const escCtxLbl = _tempTr('esc.ctx.' + ctx, fim ? 'Esta partida' : 'Ao vivo');
  const escSumTit = _tempTr(fim ? 'esc.btnFim' : 'esc.btnVivo', fim ? 'Escalação desta partida' : 'Escalação ao vivo');
  return `<details class="esc-expansivel esc-ctx-${ctx}" id="av-esc-det"><summary><span class="esc-sum-esq"><span class="esc-ctx-badge esc-ctx-${ctx}" id="av-esc-badge">${esc(escCtxLbl)}</span><b id="av-esc-tit">${esc(escSumTit)}</b><span class="esc-sum-jogo" id="av-esc-jogo">${esc(confrontoLbl)}</span></span><small>${esc(r.escalacao.formacao || '4-3-3')}</small></summary><div id="av-esc-corpo">${renderPainelEscalacao(r.escalacao, min, { compacto: true, mostrarAbas, contexto: ctx, confronto: confrontoLbl })}</div></details>`;
}

function metaCabAoVivo(r) {
  const taca = r.taca || r.rot?.taca || null, ida = r.ida || r.rot?.ida || null;
  const compCls = typeof classeCompAgenda === 'function' ? classeCompAgenda(r.comp || r.k) : '';
  const badgeDec = typeof badgeFaseDecisiva === 'function' ? badgeFaseDecisiva(r.rot) : '';
  const tagsFmt = typeof tagsFormatoPartida === 'function' ? tagsFormatoPartida(r.rot, { neutro: !!(r.neutro || r.rot?.neutro), taca, ida, nomeComp: r.nome }) : '';
  const topo = `<p class="ao-vivo-comp">${trofeuInline(taca || r.nome)} <b>${esc(_tempComp(r.nome))}</b> · ${esc(rotuloRodada(r.rot))}${badgeDec ? `<br>${badgeDec}` : ''}</p>${tagsFmt}`;
  return { compCls, topo, ida };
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
    + `<span class="jogar-nota"><span class="jogar-stat-lbl">${esc(_vel('nota'))}</span><strong id="jg-st-nota">${ehGol ? '6,3' : '6,2'}</strong></span>`;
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
      ${btnEsc}${btnSomHtml()}
      <button type="button" class="btn-link" data-a="aoVivo" data-v="pular" id="jg-pular">${esc(_tempTr('jogar.simularResto', 'Simular resto'))}</button>
      <button type="button" class="btn-primario btn-xl" data-a="aoVivo" data-v="fim" id="jg-fim" hidden>${esc(_vel('continuar'))}</button>
    </div>
    <p class="dica" id="av-status">${esc(E.j.nome)} · ${esc(E.j.pos)}</p>
    ${renderEscExpansivel(r, 0, 'vivo', confrontoLbl, true)}
  </section>`;
}

function telaAoVivo() {
  if (E.agenda.aoVivo?.tempo === 'jogar') return telaAoVivoJogavel(E.agenda.aoVivo);
  const { r, min, tempo } = E.agenda.aoVivo, eu = meuTimeEm(r), fim = min >= 90;
  if (!r.escalacao && typeof anexarEscalacaoPartida === 'function') anexarEscalacaoPartida(E.agenda, E.agenda.prox || r, r);
  if (typeof sincronizarGolsAssistido === 'function') sincronizarGolsAssistido(r);
  const [casa, fora] = r.casa ? [eu, r.adv] : [r.adv, eu], ctx = fim ? 'fim' : 'vivo';
  const placarFim = r.casa ? placarTxt(r) : placarTxt({ gp: r.gc, gc: r.gp, pen: r.pen && [r.pen[1], r.pen[0]] });
  const confrontoLbl = fim ? `${nomeTime(casa)} ${placarFim} ${nomeTime(fora)}` : `${nomeTime(casa)} × ${nomeTime(fora)}`;
  const { compCls, topo, ida: idaJogo } = metaCabAoVivo(r);
  const desfFim = fim ? desfechoAoVivo(r) : null;
  const btnEsc = typeof renderBotaoEscalacao === 'function'
    ? renderBotaoEscalacao('btn-esc-vivo', { valor: 'vivo', contexto: ctx, texto: _tempTr('esc.btn', 'Escalação'), title: _tempTr(fim ? 'esc.fimResumo' : 'esc.vivoResumo', fim ? 'Partida encerrada: {confronto}' : 'Partida em andamento: {confronto}', { confronto: confrontoLbl }) })
    : '';
  const alertaLesao = r.ausente === 'lesao'
    ? `<div class="lesao-alerta" role="status"><div class="lesao-alerta-topo"><b>${esc(_tempTr('meio.deptMedico', 'Departamento médico:'))}</b><span class="lesao-alerta-volta">${esc(r.foraRestante != null ? (r.foraRestante > 0 ? _tempTr('esc.voltaJogos', 'volta em {n} jogo(s)', { n: r.foraRestante }) : _tempTr('esc.ultimoJogoFora', 'retorna no próximo jogo')) : _vel('ausente.lesao'))}</span></div>${r.lesaoTxt ? `<span>${esc(r.lesaoTxt)}</span>` : ''}</div>`
    : '';
  const idaFimTxt = fim && r.rot?.perna === 2 && idaJogo
    ? `<small class="av-ida-resumo" dir="ltr">${esc(_tempTr('vel.placarIda', 'Ida: {pro}×{contra}', { pro: idaJogo.pro, contra: idaJogo.contra }))}</small>`
    : '';

  return `<section class="painel-jogo ao-vivo ${compCls}">${topo}${alertaLesao}
    <div class="placar-vivo">
      <div>${escudoTime(casa)}<b>${esc(nomeTime(casa))}</b></div>
      <div class="placar-num" dir="ltr"><strong id="av-placar"></strong><span id="av-relogio"></span></div>
      <div>${escudoTime(fora)}<b>${esc(nomeTime(fora))}</b></div>
    </div>
    <div class="campo-wrap">
      <canvas id="campo" width="1050" height="680" role="img" aria-label="${esc(_vel('campoAria'))}"></canvas>
      <div class="faixa-gol" id="av-faixa" aria-hidden="true"></div>
      ${fim ? `<div class="campo-aviso"><h3>${esc(_vel('fimJogo'))}</h3><strong dir="ltr">${esc(placarFim)}</strong>
        ${idaFimTxt}<p>${esc(participacao(r))}${r.jogou ? ` · ${esc(_vel('nota'))} ${_tempNota(r.nota)}` : ''}</p>
        ${desfFim && typeof renderCardDesfecho === 'function' ? renderCardDesfecho(desfFim) : ''}
        <div class="acoes"><button class="btn-primario btn-xl" data-a="aoVivo" data-v="fim">${esc(_vel('continuar'))}</button>${btnEsc}</div></div>` : ''}
    </div>
    ${fim ? '' : `<div class="acoes ao-vivo-acoes">
      <button class="btn-primario" data-a="aoVivo" data-v="pausa" id="av-pausa">${esc(_vel(aoVivoPausado ? 'continuar' : 'pausar'))}</button>
      ${['padrao', 'rapido'].map(k => `<button class="btn-sec ${k === tempo ? 'on' : ''}" data-a="aoVivo" data-v="${k}" aria-pressed="${k === tempo}">${esc(_vel('tempo.' + k))}</button>`).join('')}
      ${btnEsc}${btnSomHtml()}
      <button class="btn-link" data-a="aoVivo" data-v="pular">${esc(_vel('pular'))}</button>
    </div>`}
    <p class="dica" id="av-status">${esc(E.j.nome)}: ${esc(statusJogadorAoVivo(r, min))}</p>
    <ol class="narracao" id="av-lances" aria-live="polite"></ol>
    ${renderEscExpansivel(r, min, ctx, confrontoLbl, false)}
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
  let motor = null;
  const cfg = {
    ehGol, pos: E.j.pos, ovr: typeof ovr === 'function' ? ovr() : (E.j.ovr || 72), casa: !!r.casa,
    mataMata: !!(E.agenda?.prox?.decide || r.decide || r.rot?.perna === 2 || r.rot?.unico),
    r: { ...r, time: { ...(r.time || {}), f: forcaMeu }, adv: { ...(r.adv || {}), f: forcaAdv } },
    corCasa: cores[0].fundo, corFora: cores[1].fundo, corGolCasa, corGolFora,
    nomeJogador: E.j.nome, nomeMeu: nomeTime(meuTimeEm(r)), nomeAdv: nomeTime(r.adv),
    titularesMeu: mapTitulares(escObj?.titulares), titularesAdv: mapTitulares(escObj?.adversario?.titulares),
    bancoMeu: mapBanco(escObj?.banco), bancoAdv: mapBanco(escObj?.adversario?.banco),
    ladoMeu: snap ? snap.ladoMeu : undefined, saidaInicial: snap ? snap.saidaInicial : undefined,
    comSorteio: !snap && typeof window.JogarSorteio?.montar === 'function',
    onEvento: ev => { if (motor && ev && (ev.tipo === 'gol' || ev.tipo === 'intervalo' || ev.tipo === 'substituicao' || ev.tipo === 'fim')) salvarSnapshotJogar(av, motor); },
    onFim: () => { if (motor) salvarSnapshotJogar(av, motor); window.OrientacaoPartida?.sair?.(); }
  };
  motor = window.JogarMotor.criar(cfg);
  if (snap) motor.restaurarEstado(snap);
  const render = window.JogarRender.montar(el('jogar-controles'), canvas, motor, cfg);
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
    if (bPausa) { bPausa.hidden = st.encerrado || st.fase === 'sorteio'; bPausa.textContent = _vel(st.pausado ? 'continuar' : 'pausar'); }
    if (bPular) bPular.hidden = st.encerrado;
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
  jogarSessao = { av, motor, render, sorteio, atualizarHud };

  const quadro = ts => {
    if (!canvas.isConnected || E?.agenda?.aoVivo !== av || jogarSessao?.motor !== motor) { destruirJogar(); return; }
    const dt = ultimoTs ? Math.min(0.05, (ts - ultimoTs) / 1000) : 0;
    ultimoTs = ts;
    motor.passo(dt); render.desenhar(); atualizarHud();
    if (!motor.estado.pausado && motor.estado.fase !== 'sorteio' && (salvoHa += dt) > 3) { salvoHa = 0; salvarSnapshotJogar(av, motor); }
    if (!motor.estado.encerrado) aoVivoQuadro = requestAnimationFrame(quadro);
  };
  render.desenhar(); atualizarHud(true); focarCampoAoVivo(av, canvas);
  if (motor.estado.encerrado) window.OrientacaoPartida?.sair?.();
  else window.OrientacaoPartida?.entrar?.('jogar');
  aoVivoQuadro = requestAnimationFrame(quadro);
}

// chamada por desenhar(): religa o canvas toda vez que a tela é refeita
function montarAoVivo() {
  destruirJogar();
  const canvas = document.getElementById('campo'), av = E?.agenda?.aoVivo;
  if (!canvas || !av) { window.OrientacaoPartida?.sair?.(); return; }
  window.PartidaSom?.desbloquear?.();
  if (av.tempo === 'jogar') { montarAoVivoJogavel(canvas, av); return; }
  const el = id => document.getElementById(id), { r } = av;
  let chave = '', ultimo = 0, salvoHa = 0, faixaAte = 0;
  const campo = criarCampo(canvas, {
    lances: r.lances, min: av.min, minuto: () => av.min, jogou: r.jogou, entrou: r.entrou, vaga: VAGA_POSICAO[E.j.pos],
    dif: r.dif || 0, nome: E.j.nome, cores: coresDoJogo(coresSelecao(r.time?.id) || meuClube(), E.clubes[r.adv.id] || clubeExtraEstadual(r.adv.id) || clubeExtraEstadual(r.adv.nome) || coresSelecao(r.adv.id)),
    aoLance: l => {
      const fx = el('av-faixa');
      if (!fx) return;
      if (l.t === 'gol') {
        fx.textContent = _vel('gol');
        fx.className = `faixa-gol mostra ${l.lado ? 'contra' : ''}`;
        faixaAte = 2.2;
      } else if (l.t === 'gol_anulado') {
        const tit = _tempTr('vel.golAnulado', 'GOL ANULADO');
        const sub = l.var
          ? _tempTr('vel.golAnuladoSubVar', 'IMPEDIMENTO · CONFIRMADO PELO VAR')
          : _tempTr('vel.golAnuladoSub', 'IMPEDIMENTO · BANDEIRA ERGUIDA');
        fx.innerHTML = `<span>${esc(tit)}</span><small>${esc(sub)}</small>`;
        fx.className = `faixa-gol mostra anulado ${l.lado ? 'rival' : 'meu'}`;
        faixaAte = 2.75;
      } else if (l.t === 'impedimento') {
        const tit = _tempTr('vel.impedimento', 'IMPEDIMENTO!');
        const sub = _tempTr('vel.impedimentoSub', '{nome} · bandeira erguida', { nome: l.autor });
        fx.innerHTML = `<span>${esc(tit)}</span><small>${esc(sub)}</small>`;
        fx.className = `faixa-gol mostra impedimento ${l.lado ? 'rival' : 'meu'}`;
        faixaAte = 2.25;
      }
    }
  });
  const painel = () => {
    const g = golsAte(r, 0, av.min), s = golsAte(r, 1, av.min);
    const subsN = (r.escalacao?.subs || []).filter(x => x.min <= av.min).length;
    const saiu = !!(r.saiu && av.min >= r.saiu);
    const nova = `${g}-${s}-${r.lances.filter(l => l.m <= av.min).length}-${av.min >= 45}-${av.min >= r.entrou}-${saiu}-${subsN}`;
    el('av-relogio').textContent = minutoTxt(av.min);
    if (typeof atualizarModalEscalacao === 'function' && r.escalacao) atualizarModalEscalacao(r.escalacao, av.min);
    if (nova === chave) return;
    chave = nova;
    el('av-placar').textContent = r.casa ? `${g} – ${s}` : `${s} – ${g}`;
    el('av-lances').innerHTML = narracao(r, av.min);
    const stEl = el('av-status');
    if (stEl) stEl.textContent = `${E.j.nome}: ${statusJogadorAoVivo(r, av.min)}`;
    const escEl = el('av-esc-corpo');
    if (escEl && r.escalacao && typeof renderPainelEscalacao === 'function') {
      const eu = meuTimeEm(r), [casa, fora] = r.casa ? [eu, r.adv] : [r.adv, eu];
      const pl = r.casa ? `${g}–${s}` : `${s}–${g}`;
      const confLive = `${nomeTime(casa)} ${pl} ${nomeTime(fora)}`;
      const jogoEl = el('av-esc-jogo');
      if (jogoEl) jogoEl.textContent = confLive;
      escEl.innerHTML = renderPainelEscalacao(r.escalacao, av.min, { compacto: true, mostrarAbas: false, contexto: av.min >= 90 ? 'fim' : 'vivo', confronto: confLive });
    }
  };
  const quadro = ts => {
    if (!canvas.isConnected || E?.agenda?.aoVivo !== av) return;
    const dt = ultimo ? Math.min(0.1, (ts - ultimo) / 1000) : 0;
    ultimo = ts;
    if (!aoVivoPausado) {
      const segMin = TEMPOS_JOGO[av.tempo].segundos / 90;
      av.min = Math.min(90, av.min + dt / segMin);
      campo.passo(dt, av.min, segMin);
      if (faixaAte > 0 && (faixaAte -= dt) <= 0) el('av-faixa').className = 'faixa-gol';
      if ((salvoHa += dt) > 3) { salvoHa = 0; salvar(); }
      if (av.min >= 90) { window.OrientacaoPartida?.sair?.(); salvar(); desenhar(false); return; }
    }
    campo.desenhar(); painel();
    aoVivoQuadro = requestAnimationFrame(quadro);
  };
  campo.desenhar(); painel();
  if (av.min < 90) { window.OrientacaoPartida?.entrar?.('assistido'); focarCampoAoVivo(av, canvas); aoVivoQuadro = requestAnimationFrame(quadro); }
  else window.OrientacaoPartida?.sair?.();
}

function pausarAoVivo(pausar) {
  if (pausar) window.PartidaSom?.pararTudo?.();
  if (jogarSessao?.motor) {
    if (pausar && jogarSessao.motor.estado.fase === 'sorteio') return;
    aoVivoPausado = pausar;
    jogarSessao.motor.pausar(pausar);
    jogarSessao.atualizarHud(true);
    return;
  }
  aoVivoPausado = pausar;
  const b = document.getElementById('av-pausa');
  if (b) b.textContent = _vel(pausar ? 'continuar' : 'pausar');
}
ACOES.aoVivo = v => {
  const av = E.agenda.aoVivo;
  if (!av) return;
  if (v === 'som') {
    const m = !!window.PartidaSom?.alternarMute?.(), b = document.getElementById('av-som');
    if (b) {
      const lbl = m ? _tempTr('som.ativar', 'Ativar som') : _tempTr('som.mutar', 'Silenciar som');
      b.textContent = m ? '🔇' : '🔊'; b.classList.toggle('mutado', m); b.setAttribute('aria-pressed', String(m)); b.setAttribute('aria-label', lbl); b.title = lbl;
    }
    return;
  }
  if (av.tempo === 'jogar' && jogarSessao?.motor) {
    const { motor, render, sorteio, atualizarHud } = jogarSessao;
    if (v === 'pausar' || v === 'pausa') { if (motor.estado.fase === 'sorteio') return; pausarAoVivo(!motor.estado.pausado); salvarSnapshotJogar(av, motor); return; }
    if (v === 'pular') { window.PartidaSom?.pararTudo?.(); window.OrientacaoPartida?.sair?.(); sorteio?.destruir?.(); motor.simularResto(); salvarSnapshotJogar(av, motor); render.desenhar(); atualizarHud(true); return; }
    if (v === 'fim') {
      window.OrientacaoPartida?.sair?.();
      const res = motor.obterResultado();
      sincronizarSubsJogavel(av.r, res?.subsFeitas);
      sincronizarStatsJogavel(av.r, res?.golsLista);
      delete av.jogar;
      aoVivoFocadoAv = null;
      destruirJogar();
      if (typeof fecharModalEscalacao === 'function') fecharModalEscalacao();
      finalizarAoVivoJogado(res);
      desenhar(true);
      return;
    }
    return;
  }
  if (v === 'pausa') { pausarAoVivo(!aoVivoPausado); salvar(); return; }
  if (v === 'fim') { window.OrientacaoPartida?.sair?.(); aoVivoFocadoAv = null; window.PartidaSom?.pararTudo?.(); if (typeof fecharModalEscalacao === 'function') fecharModalEscalacao(); jogarProxima(false); salvar(); desenhar(true); return; }
  if (v === 'pular') { window.OrientacaoPartida?.sair?.(); window.PartidaSom?.pararTudo?.(); av.min = 90; salvar(); desenhar(false); return; }
  av.tempo = v; definirTempoJogo(v); salvar();
  for (const b of app.querySelectorAll('.ao-vivo-acoes [aria-pressed]:not(#av-som)')) {
    b.classList.toggle('on', b.dataset.v === v);
    b.setAttribute('aria-pressed', b.dataset.v === v);
  }
};

// fechar a aba, trocar de app ou bloquear o celular: pausa e guarda o minuto exato
function guardarAoSair() {
  const av = E?.agenda?.aoVivo;
  if (!av) return;
  window.PartidaSom?.pararTudo?.();
  if (av.tempo === 'jogar' && jogarSessao?.motor) {
    if (jogarSessao.motor.estado.fase !== 'sorteio' && !jogarSessao.motor.estado.encerrado) pausarAoVivo(true);
    salvarSnapshotJogar(av, jogarSessao.motor);
    return;
  }
  if (!aoVivoPausado) pausarAoVivo(true);
  salvar();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) guardarAoSair(); });
window.addEventListener('pagehide', guardarAoSair);
window.addEventListener('beforeunload', guardarAoSair);
