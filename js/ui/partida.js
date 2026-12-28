// ===== TELAS: PARTIDA AO VIVO =====
// O resultado já está salvo em E.agenda.aoVivo. Aqui só corre o relógio de 0 a 90 minutos.
let aoVivoPausado = true; // depois de recarregar a página, a partida espera você apertar continuar
let aoVivoQuadro = 0;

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
    const lbl = l.var
      ? _tempTr('vel.badge.golAnuladoVar', 'VAR · GOL ANULADO')
      : _tempTr('vel.badge.golAnulado', 'GOL ANULADO');
    return `<em class="nar-badge nar-anulado">${esc(lbl)}</em>`;
  }
  if (l.t === 'impedimento') {
    return `<em class="nar-badge nar-imp">${esc(_tempTr('vel.badge.impedimento', 'IMPEDIMENTO'))}</em>`;
  }
  return '';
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

function telaAoVivo() {
  const { r, min, tempo } = E.agenda.aoVivo, eu = meuTimeEm(r), fim = min >= 90;
  if (!r.escalacao && typeof anexarEscalacaoPartida === 'function') anexarEscalacaoPartida(E.agenda, E.agenda.prox || r, r);
  const [casa, fora] = r.casa ? [eu, r.adv] : [r.adv, eu];
  const ctx = fim ? 'fim' : 'vivo';
  const placarFim = r.casa ? placarTxt(r) : placarTxt({ gp: r.gc, gc: r.gp, pen: r.pen && [r.pen[1], r.pen[0]] });
  const confrontoLbl = fim ? `${nomeTime(casa)} ${placarFim} ${nomeTime(fora)}` : `${nomeTime(casa)} × ${nomeTime(fora)}`;
  const tacaJogo = r.taca || r.rot?.taca || null;
  const neutroJogo = !!(r.neutro || r.rot?.neutro);
  const idaJogo = r.ida || r.rot?.ida || null;
  const compCls = typeof classeCompAgenda === 'function' ? classeCompAgenda(r.comp || r.k) : '';
  const badgeDec = typeof badgeFaseDecisiva === 'function' ? badgeFaseDecisiva(r.rot) : '';
  const tagsFmt = typeof tagsFormatoPartida === 'function'
    ? tagsFormatoPartida(r.rot, { neutro: neutroJogo, taca: tacaJogo, ida: idaJogo, nomeComp: r.nome })
    : '';
  const desfFim = fim ? desfechoAoVivo(r) : null;
  const btnEsc = typeof renderBotaoEscalacao === 'function'
    ? renderBotaoEscalacao('btn-esc-vivo', {
        valor: 'vivo',
        contexto: ctx,
        texto: _tempTr('esc.btn', 'Escalação'),
        title: _tempTr(fim ? 'esc.fimResumo' : 'esc.vivoResumo', fim ? 'Partida encerrada: {confronto}' : 'Partida em andamento: {confronto}', { confronto: confrontoLbl })
      })
    : '';
  const alertaLesao = r.ausente === 'lesao'
    ? `<div class="lesao-alerta" role="status"><div class="lesao-alerta-topo"><b>${esc(_tempTr('meio.deptMedico', 'Departamento médico:'))}</b><span class="lesao-alerta-volta">${esc(r.foraRestante != null ? (r.foraRestante > 0 ? _tempTr('esc.voltaJogos', 'volta em {n} jogo(s)', { n: r.foraRestante }) : _tempTr('esc.ultimoJogoFora', 'retorna no próximo jogo')) : _vel('ausente.lesao'))}</span></div>${r.lesaoTxt ? `<span>${esc(r.lesaoTxt)}</span>` : ''}</div>`
    : '';
  const escCtxLbl = _tempTr('esc.ctx.' + ctx, fim ? 'Esta partida' : 'Ao vivo');
  const escSumTit = _tempTr(fim ? 'esc.btnFim' : 'esc.btnVivo', fim ? 'Escalação desta partida' : 'Escalação ao vivo');
  const escPainel = r.escalacao && typeof renderPainelEscalacao === 'function'
    ? `<details class="esc-expansivel esc-ctx-${ctx}" id="av-esc-det"><summary><span class="esc-sum-esq"><span class="esc-ctx-badge esc-ctx-${ctx}">${esc(escCtxLbl)}</span><b>${esc(escSumTit)}</b><span class="esc-sum-jogo" id="av-esc-jogo">${esc(confrontoLbl)}</span></span><small>${esc(r.escalacao.formacao || '4-3-3')}</small></summary><div id="av-esc-corpo">${renderPainelEscalacao(r.escalacao, min, { compacto: true, mostrarAbas: false, contexto: ctx, confronto: confrontoLbl })}</div></details>`
    : '';
  const idaFimTxt = fim && r.rot?.perna === 2 && idaJogo
    ? `<small class="av-ida-resumo" dir="ltr">${esc(_tempTr('vel.placarIda', 'Ida: {pro}×{contra}', { pro: idaJogo.pro, contra: idaJogo.contra }))}</small>`
    : '';

  return `<section class="painel-jogo ao-vivo ${compCls}">
    <p class="ao-vivo-comp">${trofeuInline(tacaJogo || r.nome)} <b>${esc(_tempComp(r.nome))}</b> · ${esc(rotuloRodada(r.rot))}${badgeDec ? `<br>${badgeDec}` : ''}</p>
    ${tagsFmt}
    ${alertaLesao}
    <div class="placar-vivo">
      <div>${escudoTime(casa)}<b>${esc(nomeTime(casa))}</b></div>
      <div class="placar-num" dir="ltr"><strong id="av-placar"></strong><span id="av-relogio"></span></div>
      <div>${escudoTime(fora)}<b>${esc(nomeTime(fora))}</b></div>
    </div>
    <div class="campo-wrap">
      <canvas id="campo" width="1050" height="680" role="img" aria-label="${esc(_vel('campoAria'))}"></canvas>
      <div class="faixa-gol" id="av-faixa" aria-hidden="true"></div>
      ${fim ? `<div class="campo-aviso"><h3>${esc(_vel('fimJogo'))}</h3><strong dir="ltr">${esc(r.casa ? placarTxt(r) : placarTxt({ gp: r.gc, gc: r.gp, pen: r.pen && [r.pen[1], r.pen[0]] }))}</strong>
        ${idaFimTxt}
        <p>${esc(participacao(r))}${r.jogou ? ` · ${esc(_vel('nota'))} ${_tempNota(r.nota)}` : ''}</p>
        ${desfFim && typeof renderCardDesfecho === 'function' ? renderCardDesfecho(desfFim) : ''}
        <div class="acoes"><button class="btn-primario btn-xl" data-a="aoVivo" data-v="fim">${esc(_vel('continuar'))}</button>${btnEsc}</div></div>` : ''}
    </div>
    ${fim ? '' : `<div class="acoes ao-vivo-acoes">
      <button class="btn-primario" data-a="aoVivo" data-v="pausa" id="av-pausa">${esc(_vel(aoVivoPausado ? 'continuar' : 'pausar'))}</button>
      ${['padrao', 'rapido'].map(k => `<button class="btn-sec ${k === tempo ? 'on' : ''}" data-a="aoVivo" data-v="${k}" aria-pressed="${k === tempo}">${esc(_vel('tempo.' + k))}</button>`).join('')}
      ${btnEsc}
      <button class="btn-link" data-a="aoVivo" data-v="pular">${esc(_vel('pular'))}</button>
    </div>`}
    <p class="dica" id="av-status">${esc(E.j.nome)}: ${esc(statusJogadorAoVivo(r, min))}</p>
    <ol class="narracao" id="av-lances" aria-live="polite"></ol>
    ${escPainel}
  </section>`;
}

// chamada por desenhar(): religa o canvas toda vez que a tela é refeita
function montarAoVivo() {
  cancelAnimationFrame(aoVivoQuadro);
  const canvas = document.getElementById('campo'), av = E?.agenda?.aoVivo;
  if (!canvas || !av) return;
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
      escEl.innerHTML = renderPainelEscalacao(r.escalacao, av.min, {
        compacto: true,
        mostrarAbas: false,
        contexto: av.min >= 90 ? 'fim' : 'vivo',
        confronto: confLive
      });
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
      if (av.min >= 90) { salvar(); desenhar(false); return; }
    }
    campo.desenhar(); painel();
    aoVivoQuadro = requestAnimationFrame(quadro);
  };
  campo.desenhar(); painel();
  if (av.min < 90) aoVivoQuadro = requestAnimationFrame(quadro);
}

function pausarAoVivo(pausar) {
  aoVivoPausado = pausar;
  const b = document.getElementById('av-pausa');
  if (b) b.textContent = _vel(pausar ? 'continuar' : 'pausar');
}
ACOES.aoVivo = v => {
  const av = E.agenda.aoVivo;
  if (!av) return;
  if (v === 'pausa') { pausarAoVivo(!aoVivoPausado); salvar(); return; }
  if (v === 'fim') { if (typeof fecharModalEscalacao === 'function') fecharModalEscalacao(); jogarProxima(false); salvar(); desenhar(true); return; }
  if (v === 'pular') { av.min = 90; salvar(); desenhar(false); return; }
  av.tempo = v; definirTempoJogo(v); salvar();
  for (const b of app.querySelectorAll('.ao-vivo-acoes [aria-pressed]')) {
    b.classList.toggle('on', b.dataset.v === v);
    b.setAttribute('aria-pressed', b.dataset.v === v);
  }
};

// fechar a aba, trocar de app ou bloquear o celular: pausa e guarda o minuto exato
function guardarAoSair() {
  if (!E?.agenda?.aoVivo) return;
  if (!aoVivoPausado) pausarAoVivo(true);
  salvar();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) guardarAoSair(); });
window.addEventListener('pagehide', guardarAoSair);
