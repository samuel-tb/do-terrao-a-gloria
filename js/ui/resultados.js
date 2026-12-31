// ===== TELAS: RESULTADO DA TEMPORADA =====
function iconeAdversario(l) {
  if (l.sel) {
    const conv = typeof selecaoConvidada === 'function' ? selecaoConvidada(l.perdeuParaId || l.perdeuPara) : null;
    const id = (l.perdeuParaId && SELECOES[l.perdeuParaId] ? l.perdeuParaId : null)
      || Object.keys(SELECOES).find(k => lerSelecao(k).nome === l.perdeuPara)
      || conv?.id;
    return id && (SELECOES[id] || conv) ? bandeira(id) : '';
  }
  return escudoInline(l.perdeuPara);
}

function celulaCampanha(l) {
  const champ = /^Campeão/.test(l.fase);
  const faseTxt = _resFase(l.fase);
  if (champ) return `<span class="badge-ouro">${esc(faseTxt)}</span>`;
  if (!l.perdeuPara) return esc(faseTxt);
  const advNome = l.sel ? _resPais(l.perdeuParaId || l.perdeuPara) : l.perdeuPara;
  return `<span class="campanha-fase">${esc(faseTxt)}</span><small class="campanha-adv"><span>${esc(_resTr('resultado.perdeuPara', 'Perdeu para'))} </span>${iconeAdversario(l)}<b>${esc(advNome)}</b></small>`;
}

function _resPosBolaDeOuro(h) {
  const sel = h?.sel;
  const vencedor = sel?.bolaDeOuroVencedor || null;
  const podio = Array.isArray(sel?.bolaDeOuroTop3) ? sel.bolaDeOuroTop3.filter(Boolean) : [];
  const raw = h?.bolaDeOuroPosicao ?? sel?.bolaDeOuroPosicao ?? sel?.bolaDeOuro
    ?? (vencedor?.ehJogador ? 1 : (podio.find(x => x?.ehJogador)?.pos ?? null));
  return (typeof raw === 'number' && raw >= 1 && raw <= 30) ? Math.round(raw) : null;
}

function blocoCopaMundoTemporada(h) {
  const ehAnoCopa = !!(h?.copaMundoAno ?? h?.sel?.copaMundoAno);
  const camp = h?.copaCampeao || h?.sel?.copaCampeao || null;
  if (!ehAnoCopa || !camp) return '';

  const trId = camp.id ? _resPais(camp.id) : '';
  const selNome = (trId && trId !== camp.id) ? trId : (_resPais(camp.nome) || camp.nome || camp.id);
  const band = _resBandeiraSelecao(camp);
  const voceTag = esc(_resTr('comum.voce', 'Você'));
  const tituloTxt = _resTr('resultados.copaMundoTitulo', 'Copa do Mundo {ano}', { ano: h.ano });
  const msgTxt = camp.selecaoJogador
    ? _resTr('resultados.copaMundoCampea', '{selecao} conquistou a Copa do Mundo de {ano}!', { ano: h.ano, selecao: selNome })
    : _resTr('resultados.copaMundoCampeaOutra', 'Campeã da Copa do Mundo de {ano}: {selecao}.', { ano: h.ano, selecao: selNome });
  const badgeTxt = camp.selecaoJogador
    ? _resTr('resultado.campeao', 'Campeão')
    : selNome;

  return `<div class="bloco-conquistas">
    <div class="bloco-conquistas-cab">
      <div>
        <span class="sub-etiqueta">${esc(_resTr('resultado.selecaoTag', 'Seleção'))} · ${h.ano}</span>
        <h3>${trofeuInline('Copa do Mundo', 'copadomundo') || ''} ${esc(tituloTxt)}</h3>
      </div>
      <span class="badge-ouro">${esc(badgeTxt)}</span>
    </div>
    <p class="lead-txt" style="margin:0;display:flex;align-items:center;gap:.45rem;flex-wrap:wrap">${band}<span>${esc(msgTxt)}</span>${camp.selecaoJogador ? `<span class="eu-tag">${voceTag}</span>` : ''}</p>
  </div>`;
}

function blocoBolaDeOuroTemporada(h) {
  const sel = h?.sel;
  const vencedor = sel?.bolaDeOuroVencedor || null;
  const podio = Array.isArray(sel?.bolaDeOuroTop3) ? sel.bolaDeOuroTop3.filter(Boolean) : [];
  const posJogador = _resPosBolaDeOuro(h);
  if (!vencedor && !podio.length && !posJogador) return '';

  const badgeTxt = posJogador === 1
    ? _resTr('resultado.bolaOuroVoceGanhou', 'Você venceu a Bola de Ouro!')
    : posJogador
      ? _resTr('resultados.bolaDeOuroTop30Badge', 'Top 30 · {pos}º lugar', { pos: posJogador })
      : _resTr('resultado.bolaOuroPodio', 'Pódio Top 3');
  const voceTag = esc(_resTr('comum.voce', 'Você'));

  const selJog = _resSelecaoAtual(h);
  const paisDe = item => (item?.ehJogador ? (item.pais || selJog.id) : item?.pais);
  const vencedorPais = paisDe(vencedor);
  const mostrarForaPodio = !!(posJogador && (posJogador > 3 || !podio.length));
  const suaColocacaoTxt = posJogador
    ? _resTr('resultados.bolaDeOuroSuaColocacao', 'Sua colocação na Bola de Ouro: {pos}º lugar', { pos: posJogador })
    : '';
  const posSemVies = sel?.bolaDeOuroPosicaoSemVies ?? h?.bolaDeOuroPosicaoSemVies ?? null;
  const prejudicado = typeof posSemVies === 'number' && posSemVies >= 1 && (!posJogador || posSemVies < posJogador);
  const polemicaTxt = prejudicado
    ? _resTr('resultados.bolaDeOuroPolemica', 'Polêmica: sem o viés dos votantes você teria terminado em {pos}º lugar.', { pos: posSemVies })
    : '';

  return `<div class="bola-ouro-card">
    <div class="bloco-conquistas-cab">
      <div>
        <span class="sub-etiqueta">${esc(_resTr('resultado.bolaOuroSub', 'Premiação Mundial · {ano}', { ano: h.ano }))}</span>
        <h3>${trofeuInline("Bola de Ouro (Ballon d'Or)") || ''} ${esc(_resTr('resultado.bolaOuroTitulo', "Bola de Ouro (Ballon d'Or)"))}</h3>
      </div>
      <span class="badge-ouro">${esc(badgeTxt)}</span>
    </div>
    ${vencedor ? `<p class="lead-txt" style="margin-top:.15rem">${esc(_resTr('resultado.bolaOuroVencedor', 'Vencedor'))}: ${_resBandeiraSelecao(vencedorPais)} <b>${esc(vencedor.nome)}</b>${vencedor.ehJogador ? ` <span class="eu-tag">${voceTag}</span>` : ''}${vencedor.clubeNome ? ` · <span class="clube-linha">${escudoInline(vencedor.clubeNome)}<span>${esc(vencedor.clubeNome)}</span></span>` : ''}</p>` : ''}
    ${podio.length ? `<ol class="bola-ouro-podio">${podio.slice(0, 3).map((item, idx) => {
      const pos = item.pos || idx + 1;
      const cls = `bola-ouro-item${pos === 1 ? ' vencedor' : ''}${item.ehJogador ? ' eu' : ''}`;
      const itemPais = paisDe(item);
      return `<li class="${cls}">
        <span class="pos-podio">${pos}º</span>
        <div style="min-width:0">
          <div>${_resBandeiraSelecao(itemPais)} <strong>${esc(item.nome)}</strong>${item.ehJogador ? ` <span class="eu-tag">${voceTag}</span>` : ''}</div>
          ${item.clubeNome ? `<small class="clube-linha">${escudoInline(item.clubeNome)}<span>${esc(item.clubeNome)}</span></small>` : ''}
        </div>
      </li>`;
    }).join('')}</ol>` : ''}
    ${mostrarForaPodio ? `<div class="bola-ouro-item eu" style="margin-top:.65rem">
      <span class="pos-podio">${posJogador}º</span>
      <div style="min-width:0">
        <div>${_resBandeiraSelecao(selJog)} <strong>${esc(suaColocacaoTxt)}</strong> <span class="eu-tag">${voceTag}</span></div>
        ${h.clube ? `<small class="clube-linha">${escudoInline(h.clube)}<span>${esc(h.clube)}</span></small>` : ''}
      </div>
    </div>` : ''}
    ${polemicaTxt ? `<p class="bola-ouro-polemica" style="margin:.55rem 0 0;font-size:.85em;opacity:.8">${esc(polemicaTxt)}</p>` : ''}
  </div>`;
}

function blocoHistoricoBolaDeOuro() {
  let registros = Array.isArray(E?.historicoBolaDeOuro) ? E.historicoBolaDeOuro.filter(x => x && (x.vencedor || (x.top3 && x.top3.length))) : [];
  if (!registros.length && Array.isArray(E?.hist)) {
    registros = E.hist
      .filter(h => h?.sel && (h.sel.bolaDeOuroVencedor || (Array.isArray(h.sel.bolaDeOuroTop3) && h.sel.bolaDeOuroTop3.length)))
      .map(h => {
        const pos = _resPosBolaDeOuro(h);
        return {
          ano: h.ano,
          vencedor: h.sel.bolaDeOuroVencedor || h.sel.bolaDeOuroTop3[0],
          top3: h.sel.bolaDeOuroTop3 || [],
          posicaoJogador: pos,
          bolaDeOuroPosicao: pos
        };
      });
  }
  if (!registros.length) return '';

  const posReg = r => {
    const raw = r.bolaDeOuroPosicao ?? r.posicaoJogador
      ?? (r.vencedor?.ehJogador ? 1 : (Array.isArray(r.top3) ? r.top3.find(x => x?.ehJogador)?.pos : null));
    return (typeof raw === 'number' && raw >= 1 && raw <= 30) ? Math.round(raw) : null;
  };
  const voceTag = esc(_resTr('comum.voce', 'Você'));
  const titulosMeus = registros.filter(r => r.vencedor?.ehJogador).length;
  const posicoes = registros.map(posReg).filter(Boolean);
  const melhorPos = posicoes.length ? Math.min(...posicoes) : null;
  const badgeCab = titulosMeus
    ? `${titulosMeus}x ${voceTag}`
    : melhorPos
      ? esc(_resTr('resultados.bolaDeOuroTop30Badge', 'Top 30 · {pos}º lugar', { pos: melhorPos }))
      : String(registros.length);
  return `<div class="bola-ouro-card">
    <div class="bloco-conquistas-cab">
      <div>
        <span class="sub-etiqueta">${esc(_resTr('resultado.bolaOuroTitulo', "Bola de Ouro (Ballon d'Or)"))}</span>
        <h3>${esc(_resTr('fim.historicoBolaOuro', 'Histórico da Bola de Ouro'))}</h3>
      </div>
      <span class="badge-ouro">${badgeCab}</span>
    </div>
    <div class="tabela-wrap">
      <table>
        <thead>
          <tr>
            <th>${esc(_resTr('carreira.ano', 'Ano'))}</th>
            <th>${esc(_resTr('resultado.bolaOuroVencedor', 'Vencedor'))}</th>
            <th>${esc(_resTr('resultado.clube', 'Clube'))}</th>
            <th>${esc(_resTr('resultado.bolaOuroPodio', 'Pódio Top 3'))}</th>
          </tr>
        </thead>
        <tbody>
          ${[...registros].reverse().map(r => {
            const v = r.vencedor || r.top3?.[0] || {};
            const vPais = v.ehJogador ? (v.pais || _resSelecaoAtual().id) : v.pais;
            const demais = (Array.isArray(r.top3) ? r.top3.slice(1, 3) : [])
              .map((p, idx) => `${p.pos || idx + 2}º ${esc(p.nome)}${p.ehJogador ? ` (${voceTag})` : ''}`)
              .join(' · ');
            const posJog = posReg(r);
            const posExtra = posJog && posJog > 3
              ? ` <span class="eu-tag">${esc(_resTr('resultados.bolaDeOuroTop30Badge', 'Top 30 · {pos}º lugar', { pos: posJog }))}</span>`
              : '';
            return `<tr class="${v.ehJogador ? 'campeao' : ''}">
              <td><b>${r.ano}</b></td>
              <td><span class="clube-linha">${_resBandeiraSelecao(vPais)}<b>${esc(v.nome || '-')}</b>${v.ehJogador ? `<span class="eu-tag">${voceTag}</span>` : ''}</span></td>
              <td>${v.clubeNome ? `<span class="clube-linha">${escudoInline(v.clubeNome)}<span>${esc(v.clubeNome)}</span></span>` : '-'}</td>
              <td><small>${demais || '-'}</small>${posExtra}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

function painelResultado(h) {
  const cs = _resColunas(), d = h.ovr - h.ovrAntes;
  const pPais = PAISES[h.pais], ligaObj = pPais.ligas.find(l => l.nome === h.liga);
  const divIdx = ligaObj ? pPais.ligas.indexOf(ligaObj) : 0;
  const nTimes = (h.tabela || []).length, jogosLiga = h.jogosTabela || (ligaObj ? ligaObj.jogos : 0);
  const nSobe = pPais.sobe && divIdx > 0 ? Math.min(pPais.sobe, Math.floor(nTimes / 3)) : 0;
  const nCai = pPais.sobe && divIdx + 1 < pPais.ligas.length ? Math.min(pPais.sobe, Math.floor(pPais.ligas[divIdx + 1].clubes.length / 3)) : 0;
  const [vA, vB, vC] = divIdx === 0 ? pPais.vagas : [0, 0, 0];
  const confPais = CONTINENTAIS[pPais.conf] || {};

  const zonaClasse = pos => {
    if (pos === 1) return 'z-camp';
    if (divIdx === 0 && vA > 0 && confPais.A && pos <= vA) return 'z-contiA';
    if (divIdx === 0 && vB > 0 && confPais.B && pos <= vA + vB) return 'z-contiB';
    if (divIdx === 0 && vC > 0 && confPais.C && pos <= vA + vB + vC) return 'z-contiC';
    if (nSobe && pos <= nSobe) return 'z-sobe';
    if (nCai && pos > nTimes - nCai) return 'z-cai';
    return '';
  };

  const selJog = _resSelecaoAtual(h);
  const selNome = _resPais(selJog.id) || selJog.nome;
  const listaImprevistos = (Array.isArray(h.imprevistos) && h.imprevistos.length)
    ? h.imprevistos
    : (h.imprevistoFatal ? [h.imprevistoFatal] : (h.motivoFim && (h.motivoFim.tipo !== 'banido' || h.motivoFim.origemProtocolo99) ? [h.motivoFim] : []));
  const blocoCopaMundo = blocoCopaMundoTemporada(h);
  const blocoBdo = blocoBolaDeOuroTemporada(h);
  const posBdoLegado = _resPosBolaDeOuro(h);
  const mostrarNotaBdoLegado = !blocoBdo && !!posBdoLegado;
  const temNotas = !!(h.lesao || h.sel?.convocado || h.sel?.base || mostrarNotaBdoLegado || h.voltou || h.evolucaoClube);

  const escandaloHtml = h.escandalo ? (() => {
    const partes = [
      _resTr('resultado.escandaloMulta', 'Multa de {multa}', { multa: `<b>${_resDinHtml(h.escandalo.multa, h.pais || E)}</b>` })
    ];
    if (h.escandalo.cassado) {
      partes.push(`<b>${esc(_resPl(h.escandalo.cassado, 'resultado.tituloCassado', 'resultado.titulosCassados', 'título cassado', 'títulos cassados'))}</b>`);
    }
    partes.push(`<b>${esc(h.escandalo.banido
      ? _resTr('resultado.banimentoDefinitivo', 'banimento definitivo do futebol')
      : _resTr('resultado.suspensaoPesada', 'suspensão pesada na próxima temporada'))}</b>`);
    return `<div class="escandalo"><h3>${esc(_resTr('resultado.escandaloTitulo', 'Investigação confirmada'))}</h3><p>${partes.join(' · ')}.</p></div>`;
  })() : '';

  return `<section class="painel-jogo resultado">
    <div class="res-cab">
      <div class="res-clube">${escudoInline(h.clube, 'grande-inline')}<div>
        <span class="sub-etiqueta">${esc(h.encerradoPor ? _resTr('resultado.tempInterrompida', 'Temporada Interrompida') : _resTr('resultado.tempCompleta', 'Resultado da Temporada Completa'))} · ${temporada(h.ano, h.pais)}</span>
        <h2>${esc(_resTr('resultado.lugarCom', '{pos}º lugar com {clube}', { pos: h.pos, clube: h.clube }))}</h2>
      </div></div>
      <div class="res-badges">
        <span class="ovr-mini ${_resOvrCls(h.ovr)}" data-ovr-faixa="${_resOvrFaixa(h.ovr)}">${esc(_resTr('comum.ovr', 'OVR'))} ${h.ovr}</span>
        <span class="selo ${papelClasse(h.status)}">${esc(_resPapel(h.status))}</span>
        ${h.mov === 'Promovido'
          ? `<span class="selo pill-sobe">${esc(_resTr('resultado.acessoConquistado', 'Acesso conquistado'))}</span>`
          : h.mov ? `<span class="selo pill-cai">${esc(_resTr('resultado.rebaixado', 'Rebaixado'))}</span>` : ''}
      </div>
    </div>

    ${h.clubeMeio ? `<div class="res-meio-banner">
      <span class="badge-semestre sem-2">${esc(_resTr('resultado.transfMeioBadge', 'Transferência no meio do ano'))}</span>
      <div class="res-meio-rota">
        <span class="clube-linha">${escudoInline(h.clubeMeio.deNome)}<b>${esc(_resTr('resultado.sem1Curto', '1º sem: {clube}', { clube: h.clubeMeio.deNome }))}</b></span>
        <span class="res-meio-seta" aria-hidden="true">→</span>
        <span class="clube-linha">${escudoInline(h.clubeMeio.paraNome)}<b>${esc(_resTr('resultado.sem2Curto', '2º sem: {clube}', { clube: h.clubeMeio.paraNome }))}</b></span>
      </div>
      ${h.parcialSem1 ? `<small class="res-meio-detalhe">${esc(_resSem(1))}: ${esc(_resPl(h.parcialSem1.jogos, 'comum.jogo', 'comum.jogos', 'jogo', 'jogos'))}${ehGoleiro() ? '' : `, ${esc(_resPl(h.parcialSem1.gols, 'comum.gol', 'comum.gols', 'gol', 'gols'))}, ${esc(_resPl(h.parcialSem1.ass, 'comum.assistencia', 'comum.assistencias', 'assistência', 'assistências'))}`} · ${esc(_resTr('comum.nota', 'Nota'))} ${_resNota(h.parcialSem1.nota)}</small>` : ''}
    </div>` : ''}

    ${_resImprevistos(listaImprevistos, h.pais || E)}
    ${typeof bannerLeiDoEx === 'function' ? bannerLeiDoEx() : ''}
    ${escandaloHtml}

    <div class="kpi-strip">
      ${cs.map(k => `<div class="kpi-box"><strong>${_resNum(h.t[k[0]])}</strong><span>${esc(k[2])}</span></div>`).join('')}
      <div class="kpi-box ${notaClasse(h.nota)}"><strong>${_resNota(h.nota)}</strong><span>${esc(_resTr('resultado.notaMedia', 'nota média'))}</span></div>
      <div class="kpi-box ${d > 0 ? 'kpi-sobe' : d < 0 ? 'kpi-desce' : ''}" data-ovr-faixa="${_resOvrFaixa(h.ovr)}"><strong>${d > 0 ? '+' : ''}${d}</strong><span>${esc(_resTr('resultado.overall', 'overall'))} (${h.ovr})</span></div>
    </div>

    ${h.titulos.length ? `<div class="bloco-conquistas"><div class="bloco-conquistas-cab"><h3>${esc(_resTr('resultado.conquistasTemp', 'Conquistas da temporada'))}</h3><span class="badge-ouro">${esc(_resPl(h.titulos.length, 'resultado.trofeu', 'resultado.trofeus', 'troféu', 'troféus'))}</span></div>${_resEstante(h.titulos)}</div>` : ''}

    ${blocoCopaMundo}
    ${blocoBdo}

    <div class="tabela-wrap">
      <table>
        <thead><tr><th>${esc(_resTr('resultado.competicao', 'Competição'))}</th><th>${esc(_resTr('resultado.campanha', 'Campanha'))}</th>${cs.map(k => `<th><abbr title="${esc(k[2])}">${esc(k[1])}</abbr></th>`).join('')}</tr></thead>
        <tbody>
          ${[...h.comps, ...(h.sel?.torneios || []).map(x => ({ ...x, sel: 1 }))].map(l => {
            const champ = /^Campeão/.test(l.fase);
            return `<tr class="${champ ? 'campeao' : ''}">
              <td><span class="comp-cel">${trofeuInline(l.nome)}<span>${esc(_resComp(l.nome))}${l.sel ? ` <small class="tag-sel" title="${esc(selNome)}">${esc(selNome || _resTr('resultado.selecaoTag', 'Seleção'))}</small>` : ''}</span></span></td>
              <td>${celulaCampanha(l)}</td>
              ${cs.map(k => `<td>${l[k[0]] ?? '-'}</td>`).join('')}
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
    ${_resLegenda()}

    ${typeof blocoRetrospectivaTemporada === 'function' ? blocoRetrospectivaTemporada(h, { escopo: `fim-${h.ano}`, aberto: true }) : ''}

    ${blocoFinancasTemporada(h.financas)}
    ${typeof blocoFeedSocial === 'function' ? blocoFeedSocial(h.feed) : ''}

    ${temNotas ? `<ul class="notas-cards">
      ${h.lesao ? `<li class="nota-item nota-alerta">${esc(h.lesao)}</li>` : ''}
      ${h.sel?.convocado
        ? `<li class="nota-item">${_resBandeiraSelecao(selJog)} <b>${esc(selNome)}</b> · ${_resTr('resultado.selecaoPrincipal', 'Seleção principal: {jogos}, {gols} e {ass}', {
            jogos: `<b>${esc(_resPl(h.sel.jogos, 'comum.jogo', 'comum.jogos', 'jogo', 'jogos'))}</b>`,
            gols: esc(_resPl(h.sel.gols, 'comum.gol', 'comum.gols', 'gol', 'gols')),
            ass: esc(_resPl(h.sel.ass, 'comum.assistencia', 'comum.assistencias', 'assistência', 'assistências'))
          })}</li>`
        : h.sel?.base ? `<li class="nota-item">${_resBandeiraSelecao(selJog)} <b>${esc(selNome)}</b> · ${esc(_resTr('resultado.convocadoBase', 'Convocado para a seleção de base'))}</li>` : ''}
      ${mostrarNotaBdoLegado ? `<li class="nota-item nota-ouro">${esc(_resTr('resultados.bolaDeOuroSuaColocacao', 'Sua colocação na Bola de Ouro: {pos}º lugar', { pos: posBdoLegado }))}</li>` : ''}
      ${h.voltou ? `<li class="nota-item">${esc(_resTr('resultado.fimEmprestimo', 'Fim do empréstimo: você retornou a {clube}', { clube: h.voltou }))}</li>` : ''}
      ${h.evolucaoClube ? `<li class="nota-item nota-ouro">${escudoInline(h.clube)} <b>${esc(h.clube)}</b> · ${esc(h.evolucaoClube.anos >= 2
        ? _resTr('resultado.evolucaoClubeProjeto', 'Projeto em alta ({anos} temporadas): o clube se reforçou ao seu redor e subiu de força ({antes} → {depois}).', { anos: h.evolucaoClube.anos, antes: h.evolucaoClube.antes, depois: h.evolucaoClube.depois })
        : _resTr('resultado.evolucaoClubeElenco', 'Elenco reforçado: sua campanha impulsionou o clube para um novo patamar de força ({antes} → {depois}).', { antes: h.evolucaoClube.antes, depois: h.evolucaoClube.depois }))}</li>` : ''}
    </ul>` : ''}

    ${typeof renderPainelQuadros === 'function' && Array.isArray(h.quadros) && h.quadros.length
      ? renderPainelQuadros(h.quadros, { escopo: `fim-${h.ano}`, aberto: true, estilo: 'sanfona' })
      : `<details class="sanfona">
      <summary><span>${esc(_resTr('resultado.tabelaClassif', 'Tabela de Classificação · {liga}', { liga: _resComp(h.liga) }))}</span><small>${esc(_resTr('resultado.posDeTotal', '{pos}º de {total}', { pos: h.pos, total: nTimes }))}</small></summary>
      <div class="classif-wrap">
        <div class="tabela-wrap classif-tabela-wrap">
          <table class="tabela-classif">
            <thead>
              <tr>
                <th class="col-pos">#</th>
                <th class="col-clube">${esc(_resTr('resultado.clube', 'Clube'))}</th>
                <th class="col-pts">${esc(_resTr('resultado.ptsAbrev', 'PTS'))}</th>
                ${jogosLiga ? `<th class="col-j"><abbr title="${esc(_resTr('comum.jogos', 'jogos'))}">${esc(_resTr('comum.colJ', 'J'))}</abbr></th><th class="col-aprov"><abbr title="${esc(_resTr('resultado.aprovTitulo', 'Aproveitamento'))}">${esc(_resTr('resultado.aprovAbrev', '%'))}</abbr></th>` : ''}
              </tr>
            </thead>
            <tbody>
              ${(h.tabela || []).map((l, idx) => {
                const pos = idx + 1;
                const aprov = jogosLiga ? Math.round((l.p / (jogosLiga * 3)) * 100) + '%' : '';
                return `<tr class="${zonaClasse(pos)}${l.eu ? ' eu' : ''}">
                  <td class="col-pos">${pos}º</td>
                  <td class="col-clube"><span class="clube-linha">${escudoInline(l.n)}<span class="clube-nom">${esc(l.n)}</span>${l.eu ? `<span class="eu-tag">${esc(_resTr('comum.voce', 'Você'))}</span>` : ''}</span></td>
                  <td class="col-pts"><b>${l.p}</b></td>
                  ${jogosLiga ? `<td class="col-j">${jogosLiga}</td><td class="col-aprov">${aprov}</td>` : ''}
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div class="classif-legenda">
          <span><i class="lg-camp"></i>${esc(_resTr('resultado.campeao', 'Campeão'))}${divIdx === 0 && vA === 1 && confPais.A ? ` · ${esc(_resComp(confPais.A))}` : ''}</span>
          ${divIdx === 0 && vA > 1 && confPais.A ? `<span><i class="lg-sobe"></i>${esc(_resComp(confPais.A))}</span>` : ''}
          ${divIdx === 0 && vB > 0 && confPais.B ? `<span><i class="lg-contiB"></i>${esc(_resComp(confPais.B))}</span>` : ''}
          ${divIdx === 0 && vC > 0 && confPais.C ? `<span><i class="lg-contiC"></i>${esc(_resComp(confPais.C))}</span>` : ''}
          ${nSobe ? `<span><i class="lg-sobe"></i>${esc(_resTr('resultado.acesso', 'Acesso'))}</span>` : ''}
          ${nCai ? `<span><i class="lg-cai"></i>${esc(_resTr('resultado.rebaixamento', 'Rebaixamento'))}</span>` : ''}
        </div>
      </div>
    </details>`}
  </section>`;
}
