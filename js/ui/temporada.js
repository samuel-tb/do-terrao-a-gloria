// ===== TELAS: HUB DA CARREIRA E PRÉ-TEMPORADA =====
// ---------- tela principal ----------
function telaCarreira() {
  garantirFinancas();
  if (typeof garantirRedeSocial === 'function') garantirRedeSocial(E);
  if (aba === 'social' && typeof marcarRedeSocialLida === 'function') marcarRedeSocialLida(E);
  const j = E.j, c = meuClube(), papelRaw = situacaoNoElenco(chanceDeJogar(), j.ovr - c.f);
  const papelTxt = _tempPapel(papelRaw);
  const conti = E.conti[c.id] ? CONTINENTAIS[PAISES[c.pais].conf][E.conti[c.id]] : '';
  const metade = E.metade || 1, semLabel = _tempSem(metade);
  const faseLabel = {
    temporada: semLabel,
    agenda: semLabel,
    decisao: _tempTr('fase.emCampo', 'Em campo · {sem}', { sem: semLabel }),
    meio: _tempTr('fase.meioTemporada', 'Meio de temporada'),
    resultado: _tempTr('fase.fimTemporada', 'Fim de temporada'),
    mercado: _tempTr('fase.janela', 'Janela')
  }[E.fase] || '';
  const ultimo = E.hist[E.hist.length - 1], deltaOvr = ultimo ? ultimo.ovr - ultimo.ovrAntes : 0;
  const pat = resumoPatrimonial();
  const ovrVal = ovr();
  const nacAtual = _tempNacionalidadeAtual();
  const paisClubeNome = _tempPais(c.pais, PAISES[c.pais]?.nome);

  const badgeSocial = typeof badgeRedeSocial === 'function' ? badgeRedeSocial(E) : '';
  const abasNav = [
    ['temporada', _tempTr('abas.temporada', 'Temporada'), faseLabel, false],
    ['financas', _tempTr('abas.financas', 'Finanças'), _tempDin(pat.caixa, E), false],
    ['social', _tempTr('abas.social', 'Social'), badgeSocial, true],
    ['carreira', _tempTr('abas.carreira', 'Carreira'), E.hist.length ? _tempPl(E.hist.length, 'comum.ano', 'comum.anos', 'ano', 'anos') : '', false],
    ['trofeus', _tempTr('abas.trofeus', 'Troféus'), String(E.titulos.length), false]
  ];

  app.innerHTML = `
  <header class="heroi">
    <div class="heroi-inner">
      <div class="ovr-escudo grande ${ovrTier(ovrVal)} ${_tempOvrCls(ovrVal)}" data-ovr-faixa="${_tempOvrFaixa(ovrVal)}">
        <strong>${ovrVal}</strong>
        <span>${esc(typeof tPos === 'function' ? tPos(j.pos) : j.pos)}</span>
        ${deltaOvr ? `<em class="ovr-delta ${deltaOvr > 0 ? 'sobe' : 'desce'}">${deltaOvr > 0 ? '+' : ''}${deltaOvr}</em>` : ''}
      </div>
      <div class="heroi-info">
        <div class="heroi-tags">
          <span class="tag-temporada">${temporada(E.ano, c.pais)} · ${esc(faseLabel)}</span>
          <span class="selo selo-heroi">${esc(papelTxt)}</span>
          <span class="heroi-fin-strip">${esc(_tempTr('hub.caixa', 'Caixa'))} ${_tempDinStripHtml(pat.caixa, E)} · ${esc(_tempTr('hub.patrimonio', 'Patrimônio'))} ${_tempDinStripHtml(pat.patrimonioTotal, E)}</span>
        </div>
        <h1>${esc(j.nome)}</h1>
        <div class="heroi-clube">
          <div class="heroi-escudo-wrap">${distintivo(c, 'medio')}</div>
          <div class="heroi-clube-txt">
            <strong>${esc(c.nome)}</strong>
            <span>${esc(_tempComp(ligaDe(c).nome))} · ${esc(paisClubeNome)}${conti ? ` · ${esc(_tempComp(conti))}` : ''}${E.dono ? ` · ${esc(_tempTr('hub.emprestadoPelo', 'emprestado por {clube}', { clube: clube(E.dono).nome }))}` : ''}</span>
          </div>
          <div class="heroi-nac" title="${esc(_tempTr('inicio.selecaoDefendida', 'Seleção: {pais}', { pais: nacAtual.nomeTrad }))}">${bandeira(nacAtual.id)}<span>${esc(nacAtual.nomeTrad)} · ${esc(_tempPl(j.idade, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</span></div>
        </div>
      </div>
      <div class="heroi-camisa">${camisa(c, j.nome, typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : NUMERO[j.pos])}</div>
    </div>
  </header>

  <nav class="abas-bar" aria-label="${esc(_tempTr('abas.navAria', 'Navegação da carreira'))}">
    <div class="abas-inner">
      ${abasNav.map(([k, rot, b, alerta]) => `<button data-a="aba" data-v="${k}" class="aba-btn ${aba === k ? 'on' : ''}" aria-pressed="${aba === k}">${typeof iconeAbaNav === 'function' ? iconeAbaNav(k) : ''}<span class="aba-rot">${esc(rot)}</span>${b ? `<i class="aba-badge${alerta ? ' aba-badge-alerta' : ''}">${esc(b)}</i>` : ''}</button>`).join('')}
    </div>
  </nav>

  <div class="miolo workspace">
    <div class="principal">
      ${falhaAoSalvar ? `<div class="alerta-box" role="alert">${esc(_vel('falhaSalvar'))}</div>` : ''}
      ${aviso ? `<div class="aviso" role="status">${esc(aviso)}</div>` : ''}
      ${aba === 'financas' ? abaFinancas() : aba === 'social' ? (typeof telaRedeSocial === 'function' ? telaRedeSocial() : '') : aba === 'carreira' ? abaCarreira() : aba === 'trofeus' ? abaTrofeus() : abaTemporada()}
    </div>
    ${lateral(pat)}
  </div>`;
  aviso = '';
}
ACOES.aba = v => {
  aba = v;
  if (v !== 'financas') finMsg = null;
  if (v === 'social' && typeof marcarRedeSocialLida === 'function') { marcarRedeSocialLida(E); salvar(); }
  desenhar(false);
};

function lateral(pat = resumoPatrimonial()) {
  const j = E.j, c = meuClube();
  const moralTxt = j.forma > .3
    ? _tempTr('hub.moralAlturas', 'Nas alturas')
    : j.forma > .05
      ? _tempTr('hub.moralBoa', 'Boa')
      : j.forma > -.2
        ? _tempTr('hub.moralNormal', 'Normal')
        : _tempTr('hub.moralBaixa', 'Baixa');
  const moralCls = j.forma > .3 ? 'dot-elite' : j.forma > .05 ? 'dot-ok' : j.forma > -.2 ? 'dot-neutro' : 'dot-baixa';
  const nacAtual = _tempNacionalidadeAtual();
  const paisClubeNome = _tempPais(c.pais, PAISES[c.pais]?.nome);
  const dado = (n, v) => `<div><dt>${esc(n)}</dt><dd>${v}</dd></div>`;
  const emAoVivo = Boolean(E.fase === 'agenda' && E.agenda?.aoVivo);
  const camisaNum = typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : (j.camisa || NUMERO[j.pos]);
  const visAtual = typeof VISUAIS_CABELO !== 'undefined' ? VISUAIS_CABELO.find(v => v.id === (j.visual || 'normal')) : null;
  const visNome = visAtual ? _tempTr('nov.visual.' + visAtual.id, visAtual.nome) : '';
  const vestTit = _tempTr('nov.vestiarioVisual', 'Vestiário & Visual');
  const blocoVestiario = (!emAoVivo && typeof abrirModalVestiarioVisual === 'function')
    ? `<section class="card-dossie">
      <div class="card-dossie-cab"><h2>${esc(vestTit)}</h2><small>#${camisaNum}${visNome ? ` · ${esc(visNome)}` : ''}</small></div>
      <button type="button" class="btn-sec" style="width:100%" data-a="vestiarioVisual">${esc(vestTit)} · #${camisaNum}</button>
    </section>`
    : '';
  const blocoCarrasco = E.carrasco && typeof renderCardCarrasco === 'function' ? renderCardCarrasco(E) : '';
  return `<aside class="dossie">
    <section class="card-dossie">
      <div class="card-dossie-cab"><h2>${esc(_tempTr('hub.reputacao', 'Reputação'))}</h2><small>${esc(_tempTr('hub.bastidores', 'Bastidores'))}</small></div>
      <div class="reps">${['vest', 'tec', 'mid'].map(k => {
        const v = Math.round(E.rep[k]), nv = _tempNivel(k, v), nomeRep = _tempRep(k);
        return `<div class="rep-item ${v < 25 ? 'baixa' : v >= 75 ? 'alta' : ''}">
          <div class="rep-linha"><b>${esc(nomeRep)}</b><span>${esc(nv)} <em>${v}</em></span></div>
          <div class="rep-barra" role="img" aria-label="${esc(nomeRep)}: ${v}/100"><span style="width:${v}%"></span></div>
        </div>`;
      }).join('')}</div>
    </section>

    <section class="card-dossie">
      <div class="card-dossie-cab"><h2>${esc(_tempTr('hub.contratoFicha', 'Contrato & Ficha'))}</h2><small>${esc(c.nome)} · ${esc(paisClubeNome)}</small></div>
      <dl class="dados-lista">
        ${dado(_tempTr('inicio.nacionalidade', 'Nacionalidade'), `<span class="clube-linha">${bandeira(nacAtual.id)}<span>${esc(nacAtual.nomeTrad)}</span></span>`)}
        ${dado(_tempTr('hub.salario', 'Salário'), _tempSalarioHtml(E.contrato.sal, E))}
        ${dado(_tempTr('hub.contrato', 'Contrato'), E.contrato.anos > 0 ? esc(_tempPl(E.contrato.anos, 'comum.ano', 'comum.anos', 'ano', 'anos')) : `<span class="desce">${esc(_tempTr('hub.encerrado', 'Encerrado'))}</span>`)}
        ${dado(_tempTr('hub.valorMercado', 'Valor de mercado'), _tempValMercHtml(valorDeMercado(), E))}
        ${dado(_tempTr('hub.caixaDisponivel', 'Caixa disponível'), `<b>${_tempDinHtml(pat.caixa, E)}</b>`)}
        ${dado(_tempTr('hub.patrimonioTotal', 'Patrimônio total'), `<b>${_tempDinHtml(pat.patrimonioTotal, E)}</b>`)}
        ${dado(_tempTr('hub.moral', 'Moral'), `<span class="moral-tag"><i class="dot ${moralCls}"></i>${esc(moralTxt)}</span>`)}
        ${dado(_tempTr('hub.nivelClube', 'Nível do clube'), _tempOvrBadge(c.f))}
      </dl>
      ${alertaAusenciaLateral()}
    </section>
    ${blocoVestiario}
    ${blocoCarrasco}
    ${typeof cardIdolatriaLateral === 'function' ? cardIdolatriaLateral(c) : ''}
    ${typeof cardSaveLateral === 'function' ? cardSaveLateral() : ''}
  </aside>`;
}
ACOES.vestiarioVisual = () => {
  if (E?.fase === 'agenda' && E?.agenda?.aoVivo) return;
  if (typeof abrirModalVestiarioVisual === 'function') abrirModalVestiarioVisual();
};

function alertaAusenciaLateral() {
  const ag = E.fase === 'agenda' ? E.agenda : null;
  if (!ag || (!ag.lesaoAtual && !(ag.fora > 0))) return '';
  const ehLes = !!(ag.lesaoAtual || ag.foraMotivo === 'lesao');
  const rest = ag.lesaoAtual?.restante ?? ag.fora;
  const total = ag.lesaoAtual?.jogos ?? null;
  const titulo = ehLes ? _tempTr('esc.motivo.lesao', 'Lesionado') : _tempTr('esc.motivo.' + (ag.foraMotivo || 'imprevisto'), 'Afastado');
  const volta = rest > 0 ? _tempTr('esc.voltaJogos', 'volta em {n} jogo(s)', { n: rest }) : _tempTr('esc.ultimoJogoFora', 'retorna no próximo jogo');
  const prog = total && total > rest ? ` · ${total - rest}/${total}` : '';
  const txt = ehLes ? (ag.lesaoAtual?.texto || ag.lesao || '') : '';
  return `<div class="lesao-alerta" role="status"><div class="lesao-alerta-topo"><b>${esc(titulo)}</b><span class="lesao-alerta-volta">${esc(volta + prog)}</span></div>${txt ? `<span>${esc(txt)}</span>` : ''}</div>`;
}

// ---------- pré-temporada ----------
function competicoesDoAno(c) {
  const pais = PAISES[c.pais], liga = ligaDe(c), conf = CONTINENTAIS[pais.conf], lista = [];
  lista.push({ k: 'liga', tipo: _tempTr('hub.compLiga', 'Liga'), nome: liga.nome });
  lista.push({ k: 'copa', tipo: _tempTr('hub.compCopa', 'Copa'), nome: pais.copa });
  if (temEstadualPara(c)) lista.push({ k: 'estadual', tipo: _tempTr('hub.compEstadual', 'Estadual'), nome: ESTADUAIS[c.uf] });
  if (E.conti[c.id]) lista.push({ k: 'conti', tipo: _tempTr('hub.compContinental', 'Continental'), nome: conf[E.conti[c.id]] });
  if (E.ano % 4 === 1 && c.div === 0) lista.push({ k: 'mundial', tipo: _tempTr('hub.compMundial', 'Mundial'), nome: 'Copa do Mundo de Clubes' });
  return lista;
}

function statusCompPre(x, metade, veioNoMeio) {
  if (metade !== 2 || !E.parcial || veioNoMeio) return '';
  if (x.k === 'estadual' && E.parcial.estadual) return E.parcial.estadual.ganho ? 'campeao' : E.parcial.estadual.pos === 2 ? 'vice' : 'eliminado';
  if (x.k === 'copa' && E.parcial.copaFora) return 'eliminado';
  return '';
}

function abaTemporada() {
  if (E.fase === 'decisao') return telaDecisao();
  if (E.fase === 'meio') return telaMeio();
  if (E.fase === 'agenda') return telaAgenda();
  if (E.fase === 'resultado') {
    const reg = E.hist[E.hist.length - 1];
    const encerrou = !!(E.banido || E.fimMotivo || E.motivoFim || E.encerradoPor || E.imprevistoFatal || reg?.encerradoPor || reg?.imprevistoFatal);
    const btnTxt = encerrou
      ? _tempTr('hub.btnVerFim', 'Ver o fim da carreira')
      : _tempTr('hub.btnAbrirJanela', 'Abrir janela de transferências');
    return painelResultado(reg) + `<div class="barra-fim-bloco"><button class="btn-primario btn-xl" data-a="${encerrou ? 'encerrar' : 'mercado'}">${esc(btnTxt)}</button></div>`;
  }
  if (E.fase === 'mercado') return telaMercado();

  const c = meuClube(), comps = competicoesDoAno(c), papelRaw = situacaoNoElenco(chanceDeJogar(), E.j.ovr - c.f);
  const papelTxt = _tempPapel(papelRaw);
  const metade = E.metade || 1, veioNoMeio = metade === 2 && E.parcial && E.parcial.transferido;
  const semLabel = _tempSem(metade);
  const periodoTxt = metade === 1
    ? _tempTr('hub.inicioTemporada', 'início de temporada')
    : _tempTr('hub.segundoSemestre', '2º semestre');
  const focos = {
    tecnica: [
      _tempTr('hub.focoTecnica', 'Técnica'),
      _tempTr('hub.focoTecnicaDesc', 'Evolui seu overall mais rápido nos treinos e jogos')
    ],
    fisico: [
      _tempTr('hub.focoFisico', 'Físico'),
      _tempTr('hub.focoFisicoDesc', 'Reduz risco de lesão e freia a queda com a idade')
    ],
    decisao: [
      _tempTr('hub.focoDecisao', 'Decisão'),
      ehGoleiro()
        ? _tempTr('hub.focoDecisaoDescGol', 'Mais defesas decisivas e jogos sem sofrer gol')
        : _tempTr('hub.focoDecisaoDescLinha', 'Mais gols e assistências nos momentos quentes')
    ]
  };
  const tempStr = temporada(E.ano, c.pais);
  return `<section class="painel-jogo pre">
    <div class="secao-topo">
      <div>
        <div class="sem-topo-linha">
          <span class="badge-semestre sem-${metade}">${esc(semLabel)}</span>
          <span class="sub-etiqueta">${esc(metade === 1 ? _tempTr('fase.preTemporada', 'Pré-temporada') : _tempTr('fase.retaDecisiva', 'Reta decisiva'))} · ${esc(c.nome)}</span>
        </div>
        <h2>${esc(_tempTr('hub.temporadaTitulo', 'Temporada {temp}', { temp: tempStr }))}</h2>
      </div>
      <div class="clube-badge-duplo">${distintivo(c, 'mini')}<div><small>${esc(_tempTr('hub.elenco', 'Elenco'))}</small>${_tempOvrBadge(c.f, _tempTr('comum.ovr', 'OVR'))}</div></div>
    </div>

    ${veioNoMeio ? `<div class="banner-transfer-meio"><b>${esc(_tempTr('hub.reforcoMeioTitulo', 'Reforço de meio de temporada:'))}</b> ${esc(_tempTr('hub.reforcoMeioDesc', 'você deixou {clubeAntes} após o 1º semestre e chega a {clubeAgora} para o 2º semestre.', { clubeAntes: E.parcial.clubeNome, clubeAgora: c.nome }))}</div>` : ''}

    <p class="lead-txt">${_tempTr('hub.leadPreparacao', 'O técnico te enxerga como {papel} neste {periodo}. Escolha o foco da sua preparação e entre em campo.', { papel: `<b>${esc(papelTxt.toLowerCase())}</b>`, periodo: esc(periodoTxt) })}</p>
    ${E.mod.fora ? `<div class="alerta-box"><b>${esc(_tempTr('hub.suspensaoAtiva', 'Suspensão ativa:'))}</b> ${esc(_tempTr('hub.suspensaoDesc', 'você começa a temporada suspenso e vai perder boa parte dos jogos.'))}</div>` : ''}

    <div class="bloco-sub">
      <h3>${esc(_tempTr('hub.calendarioComp', 'Calendário de Competições'))}</h3>
      <div class="comps-grid">${comps.map(x => { const st = statusCompPre(x, metade, veioNoMeio); return `<div class="comp-chip${st ? ` desfecho-${st}` : ''}"><div class="comp-taca">${trofeuInline(x.nome) || ICO.trofeu}</div><div><small>${esc(x.tipo)}</small><b>${esc(_tempComp(x.nome))}</b>${st ? ` <span class="desfecho-badge">${esc(_tempTr('desf.' + st, st))}</span>` : ''}</div></div>`; }).join('')}</div>
    </div>

    <div class="bloco-sub">
      <h3>${esc(_tempTr('hub.focoPreparacao', 'Foco da preparação'))}</h3>
      <div class="focos">${Object.entries(focos).map(([k, [n, d]]) => `<button data-a="foco" data-v="${k}" class="foco-card ${E.j.foco === k ? 'on' : ''}" aria-pressed="${E.j.foco === k}"><span class="foco-ico ico-${k}">${ICO[k]}</span><div><b>${esc(n)}</b><span class="foco-desc">${esc(d)}</span></div></button>`).join('')}</div>
    </div>

    ${blocoVelocidade()}

    <div class="acoes-pre">
      <button class="btn-primario btn-xl" data-a="jogar">${esc(textoBotaoJogar(semLabel, tempStr))}</button>
      ${E.hist.length && metade === 1 ? `<button class="btn-link" data-a="aposentar">${esc(_tempTr('hub.btnAposentar', 'Pendurar as chuteiras'))}</button>` : ''}
    </div>
  </section>`;
}
ACOES.foco = v => { E.j.foco = v; salvar(); desenhar(false); };

