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
    try { jogarSessao.destruirPenaltis?.(); } catch (_) {}
    try { if (typeof destruirSeletorComemoracao === 'function') destruirSeletorComemoracao(jogarSessao.palco); } catch (_) {}
    try { jogarSessao.sorteio?.destruir?.(); } catch (_) {}
    try { jogarSessao.render?.destruir(); } catch (_) {}
    jogarSessao = null;
  }
}

function iconeSomSvg(mutado) {
  return mutado
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
}

function btnSomHtml() {
  const m = !!window.PartidaSom?.mutado?.(), lbl = m ? _tempTr('som.ativar', 'Ativar som') : _tempTr('som.mutar', 'Silenciar som');
  return `<button type="button" class="btn-sec btn-som-vivo${m ? ' mutado' : ''}" data-a="aoVivo" data-v="som" id="av-som" aria-pressed="${m}" aria-label="${esc(lbl)}" title="${esc(lbl)}">${iconeSomSvg(m)}</button>`;
}

function btnTelaCheiaHtml() {
  const emTc = !!window.OrientacaoPartida?.estaEmTelaCheia?.();
  const lbl = emTc ? _tempTr('partida.sairTelaCheia', 'Sair da tela cheia') : _tempTr('partida.telaCheia', 'Tela cheia');
  return `<button type="button" class="btn-sec btn-tela-cheia-vivo${emTc ? ' ativo' : ''}" data-a="aoVivo" data-v="telaCheia" id="av-tela-cheia" aria-pressed="${emTc}" aria-label="${esc(lbl)}" title="${esc(lbl)}">${emTc ? '⤡' : '⛶'}</button>`;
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
    return { k: r.k, nome: taca || r.nome, status: r.passou ? 'campeao' : 'vice', fase: r.passou ? _tempTr('partida.campeao', 'Campeão') : _tempTr('partida.vice', 'Vice'), para: r.passou ? null : r.adv.nome };
  }
  if (!r.passou) return { k: r.k, nome: r.nome, status: 'eliminado', fase: r.rot?.fase || null, para: r.adv.nome };
  return null;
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

function telaAoVivo() {
  if (E.agenda.aoVivo?.tempo === 'jogar') return telaAoVivoJogavel(E.agenda.aoVivo);
  const { r, min, tempo } = E.agenda.aoVivo, eu = meuTimeEm(r), fim = min >= 90;
  if (!r.escalacao && typeof anexarEscalacaoPartida === 'function') anexarEscalacaoPartida(E.agenda, E.agenda.prox || r, r);
  if (r.escalacao?.adversario && typeof aplicarRivalNaEscalacaoClube === 'function') {
    const advEsc = r.escalacao.adversario;
    aplicarRivalNaEscalacaoClube(advEsc.titulares, advEsc.banco, { clubeId: advEsc.timeId ?? r.adv?.id, clubeNome: advEsc.nomeTime ?? r.adv?.nome, ehSelecao: !!advEsc.ehSelecao }, false);
  }
  if (r.escalacao && typeof garantirCamisasUnicasEscalacao === 'function') garantirCamisasUnicasEscalacao(r.escalacao);
  if (typeof reconciliarLancesComEscalacao === 'function') reconciliarLancesComEscalacao(r);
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
      ${btnEsc}${btnSomHtml()}${btnTelaCheiaHtml()}
      <button class="btn-link" data-a="aoVivo" data-v="pular">${esc(_vel('pular'))}</button>
    </div>`}
    <p class="dica" id="av-status">${esc(E.j.nome)}: ${esc(statusJogadorAoVivo(r, min))}</p>
    <ol class="narracao" id="av-lances" aria-live="polite"></ol>
    ${renderEscExpansivel(r, min, ctx, confrontoLbl, false)}
  </section>`;
}

// chamada por desenhar(): religa o canvas toda vez que a tela é refeita
function montarAoVivo() {
  destruirJogar();
  const canvas = document.getElementById('campo'), av = E?.agenda?.aoVivo;
  if (!canvas || !av) { window.OrientacaoPartida?.sair?.(); return; }
  document.getElementById('modal-vestiario-nov')?.remove();
  window.PartidaSom?.desbloquear?.();
  if (av.tempo === 'jogar') {
    if (av.r) {
      av.r.mataMata = !!(E.agenda?.prox?.decide || av.r.decide || av.r.mataMata || av.r.rot?.perna === 2 || av.r.rot?.unico);
      av.r.ehContinental = !!(av.r.ehContinental || av.r.continental || /lib|sula|champ|europ|conf|mund|inter|conmebol|sel/i.test(String(av.r.k || av.r.comp || av.r.nome || '')));
      av.r.foraDeCasa = !av.r.casa;
    }
    montarAoVivoJogavel(canvas, av); return;
  }
  const el = id => document.getElementById(id), { r } = av;
  if (r.escalacao?.adversario && typeof aplicarRivalNaEscalacaoClube === 'function') {
    const advEsc = r.escalacao.adversario;
    aplicarRivalNaEscalacaoClube(advEsc.titulares, advEsc.banco, { clubeId: advEsc.timeId ?? r.adv?.id, clubeNome: advEsc.nomeTime ?? r.adv?.nome, ehSelecao: !!advEsc.ehSelecao }, false);
  }
  if (r.escalacao && typeof garantirCamisasUnicasEscalacao === 'function') garantirCamisasUnicasEscalacao(r.escalacao);
  if (typeof reconciliarLancesComEscalacao === 'function') reconciliarLancesComEscalacao(r);
  let chave = '', ultimo = 0, salvoHa = 0, faixaAte = 0;
  const campo = criarCampo(canvas, {
    lances: r.lances, min: av.min, minuto: () => av.min, semContagem: typeof deveContarAoMontarCampo === 'function' ? !deveContarAoMontarCampo(av) : false, jogou: r.jogou, entrou: r.entrou, saiu: r.saiu || 0, vaga: VAGA_POSICAO[E.j.pos],
    camisa: typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : (E.j.camisa || NUMERO[E.j.pos]),
    escalacao: r.escalacao, titularesMeu: r.escalacao?.titulares, titularesAdv: r.escalacao?.adversario?.titulares,
    visual: E.j.visual || 'normal',
    dif: r.dif || 0, nome: E.j.nome, cores: coresDoJogo(coresSelecao(r.time?.id) || meuClube(), E.clubes[r.adv.id] || clubeExtraEstadual(r.adv.id) || clubeExtraEstadual(r.adv.nome) || coresSelecao(r.adv.id)),
    aoLance: l => {
      if (l.t === 'gol' && typeof sincronizarGolsAssistido === 'function') sincronizarGolsAssistido(r);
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
      if (!campo.emContagem?.()) av.min = Math.min(90, av.min + dt / segMin);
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
      b.innerHTML = iconeSomSvg(m); b.classList.toggle('mutado', m); b.setAttribute('aria-pressed', String(m)); b.setAttribute('aria-label', lbl); b.title = lbl;
    }
    return;
  }
  if (v === 'telaCheia') {
    window.OrientacaoPartida?.alternarTelaCheia?.();
    return;
  }
  if (av.tempo === 'jogar' && jogarSessao?.motor) {
    const { motor, render, sorteio, atualizarHud } = jogarSessao;
    if (v === 'pausar' || v === 'pausa') { if (motor.estado.fase === 'sorteio' || motor.estado.fase === 'penaltis') return; pausarAoVivo(!motor.estado.pausado); salvarSnapshotJogar(av, motor); return; }
    if (v === 'pular') { if (motor.estado.fase === 'penaltis') return; window.PartidaSom?.pararTudo?.(); window.OrientacaoPartida?.sair?.(); sorteio?.destruir?.(); motor.simularResto(); salvarSnapshotJogar(av, motor); render.desenhar(); atualizarHud(true); return; }
    if (v === 'fim') {
      window.OrientacaoPartida?.sair?.();
      const res = motor.obterResultado();
      if (res && motor.estado) {
        if (!Array.isArray(res.comemoracoesEu)) res.comemoracoesEu = Array.isArray(motor.estado.comemoracoesEu) ? motor.estado.comemoracoesEu.map(c => (typeof c === 'string' ? c : c?.id)).filter(Boolean) : [];
        if (res.teveInvasao == null) res.teveInvasao = Boolean(motor.estado.teveInvasao);
        if (res.amareloEu == null) res.amareloEu = Boolean((motor.estado.eu?.amarelos || 0) > 0);
      }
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
  for (const b of app.querySelectorAll('.ao-vivo-acoes [aria-pressed]:not(#av-som):not(#av-tela-cheia)')) {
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
