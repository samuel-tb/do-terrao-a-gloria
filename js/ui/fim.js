// ===== TELAS: HISTÓRICO, TROFÉUS E FIM DA CARREIRA =====
// ---------- histórico e troféus ----------
function blocoIdentidadeCarreira() {
  if (!E?.j) return '';
  const numCam = typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : (E.j.camisa || null);
  const visObj = typeof VISUAIS_CABELO !== 'undefined' ? VISUAIS_CABELO.find(v => v.id === (E.j.visual || 'normal')) : null;
  const cap = typeof ehCapitaoClube === 'function' && ehCapitaoClube(E);
  const tags = [];
  if (numCam) tags.push(`<span class="clube-pill"><b>${esc(_resTr('nov.camisaNum', 'Camisa #{n}', { n: numCam }))}</b>${cap ? ` · ${esc(_resTr('nov.capitao', 'Capitão'))}` : ''}</span>`);
  if (visObj) tags.push(`<span class="clube-pill"><b>${esc(_resTr('nov.visual.' + visObj.id, visObj.nome))}</b></span>`);
  const cardCar = E.carrasco && typeof renderCardCarrasco === 'function' ? renderCardCarrasco(E) : '';
  if (!tags.length && !cardCar) return '';
  return `<div class="bloco-sub">${tags.length ? `<h3>${esc(_resTr('nov.identidadeVisual', 'Identidade & Visual'))}</h3><div class="clubes-carreira">${tags.join('')}</div>` : ''}${cardCar}</div>`;
}

function abaCarreira() {
  if (!E.hist.length) {
    return `<section class="painel-jogo vazio"><h2>${esc(_resTr('carreira.recemIniciada', 'Carreira recém-iniciada'))}</h2><p class="lead-txt">${esc(_resTr('carreira.recemIniciadaDesc', 'Jogue sua primeira temporada para desbloquear estatísticas, gráfico de evolução e linha do tempo.'))}</p>${blocoIdentidadeCarreira()}</section>`;
  }
  const cs = _resColunas(), tot = totais(), s = E.j, l = legado(), selJog = _resSelecaoAtual();
  const selNome = _resPais(selJog.id) || selJog.nome;
  tot.sofridos = soma(E.hist, h => h.t.sofridos);
  return `<section class="painel-jogo historia">
    <div class="secao-topo">
      <div><span class="sub-etiqueta">${esc(_resTr('carreira.linhaTempo', 'Linha do Tempo'))}</span><h2>${esc(_resTr('carreira.titulo', 'Números da Carreira'))}</h2></div>
      <span class="badge-ouro" data-ovr-faixa="${_resOvrFaixa(l.pico)}">${esc(_resTr('carreira.augeOvr', 'Auge OVR {ovr}', { ovr: l.pico }))}</span>
    </div>

    <div class="kpi-strip">
      <div class="kpi-box"><strong>${_resNum(tot.jogos)}</strong><span>${esc(_resTr('carreira.jogosClubes', 'jogos em clubes'))}</span></div>
      ${ehGoleiro()
        ? `<div class="kpi-box"><strong>${_resNum(tot.def)}</strong><span>${esc(_resTr('comum.defesas', 'defesas'))}</span></div><div class="kpi-box"><strong>${_resNum(tot.sg)}</strong><span>${esc(_resTr('comum.semSofrerGol', 'sem sofrer gol'))}</span></div>`
        : `<div class="kpi-box"><strong>${_resNum(tot.gols)}</strong><span>${esc(_resTr('comum.gols', 'gols'))}</span></div><div class="kpi-box"><strong>${_resNum(tot.ass)}</strong><span>${esc(_resTr('comum.assistencias', 'assistências'))}</span></div>`}
      <div class="kpi-box"><strong>${_resNum(s.jogosSel)}</strong><span>${esc(_resTr('carreira.jogosSelecao', 'jogos seleção'))}</span></div>
      <div class="kpi-box kpi-ouro"><strong>${E.titulos.length}</strong><span>${esc(_resTr('carreira.conquistas', 'conquistas'))}</span></div>
    </div>

    ${grafico()}

    <div class="tabela-wrap">
      <table>
        <thead><tr><th>${esc(_resTr('carreira.ano', 'Ano'))}</th><th>${esc(_resTr('carreira.clube', 'Clube'))}</th><th>${esc(_resTr('comum.ovr', 'OVR'))}</th>${cs.map(k => `<th><abbr title="${esc(k[2])}">${esc(k[1])}</abbr></th>`).join('')}<th>${esc(_resTr('comum.nota', 'Nota'))}</th></tr></thead>
        <tbody>
          ${[...E.hist].reverse().map((h, revIdx) => { const idx = E.hist.length - 1 - revIdx; return `<tr>
            <td class="hist-ano-cel"><b>${temporada(h.ano, h.pais)}</b> <small>${esc(_resPl(h.idade, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</small></td>
            <td class="hist-clube-cel">
              <span class="clube-linha">${escudoInline(h.clube)}<b>${esc(h.clube)}</b>${h.titulos.length ? `<span class="mini-tacas">${h.titulos.length} ★</span>` : ''}${h.jogos?.length && typeof abrirModalRetrospectiva === 'function' ? `<button type="button" class="btn-retro-mini" data-a="retroModal" data-v="hist-${idx}">${esc(_resTr('retro.verJogos', 'Jogos ({n})', { n: h.jogos.length }))}</button>` : ''}</span>
              <small>${h.pos}º · ${esc(_resComp(h.liga))}${h.emprestimo ? ` · ${esc(_resTr('carreira.emprestado', 'emprestado'))}` : ''}${h.clubeMeio ? ` · ${esc(_resTr('resultado.sem1Curto', '1º sem: {clube}', { clube: h.clubeMeio.deNome }))} → ${esc(h.clubeMeio.paraNome)}` : ''}${h.saida ? ` · → ${esc(h.saida.para)}${h.saida.taxa ? ' (' + _resValMercHtml(h.saida.taxa, _resPaisClube(h.saida.para, h.pais)) + ')' : ''}` : ''}</small>
              ${(h.clubeMeio || (h.imprevistos && h.imprevistos.length)) ? `<div class="hist-tags">${h.clubeMeio ? `<span class="hist-tag hist-tag-meio">${esc(_resTr('carreira.doisClubesNoAno', '2 clubes no ano'))}</span>` : ''}${(h.imprevistos || []).map(im => `<span class="hist-tag hist-tag-imp" title="${esc(im.titulo || im.nomeReal || '')}">${esc(_resImprevistoCurto(im))}</span>`).join('')}</div>` : ''}
            </td>
            <td data-l="${esc(_resTr('comum.ovr', 'OVR'))}"><span class="ovr-mini ${_resOvrCls(h.ovr)}" data-ovr-faixa="${_resOvrFaixa(h.ovr)}">${h.ovr}</span></td>
            ${cs.map(k => `<td data-l="${esc(k[1])}">${_resNum(h.t[k[0]])}</td>`).join('')}
            <td data-l="${esc(_resTr('comum.nota', 'Nota'))}"><span class="nota-pill ${notaClasse(h.nota)}">${_resNota(h.nota)}</span></td>
          </tr>`; }).join('')}
        </tbody>
        <tfoot>
          <tr><td colspan="3">${esc(_resTr('carreira.totalClubes', 'Total em Clubes'))}</td>${cs.map(k => `<td data-l="${esc(k[1])}">${_resNum(tot[k[0]])}</td>`).join('')}<td></td></tr>
          <tr><td colspan="3"><span class="clube-linha">${_resBandeiraSelecao(selJog)} ${esc(_resTr('carreira.selecao', 'Seleção ({pais})', { pais: selNome }))}</span></td><td data-l="${esc(_resTr('comum.colJ', 'J'))}">${_resNum(s.jogosSel)}</td>${ehGoleiro() ? '<td colspan="4"></td>' : `<td data-l="${esc(_resTr('comum.colG', 'G'))}">${_resNum(s.golsSel)}</td><td data-l="${esc(_resTr('comum.colA', 'A'))}">${_resNum(s.assSel)}</td><td colspan="2"></td>`}</tr>
        </tfoot>
      </table>
    </div>
    ${_resLegenda()}
    ${blocoIdentidadeCarreira()}
    ${typeof blocoRivalidadesCarreira === 'function' ? blocoRivalidadesCarreira() : ''}
  </section>`;
}

function grafico() {
  const h = E.hist; if (h.length < 2) return '';
  const v = [h[0].ovrAntes, ...h.map(x => x.ovr)], min = Math.floor((Math.min(...v) - 3) / 5) * 5, max = Math.ceil((Math.max(...v) + 3) / 5) * 5;
  const X = i => 42 + i * 560 / (v.length - 1), Y = o => 136 - (o - min) / Math.max(1, max - min) * 106;
  const pico = v.indexOf(Math.max(...v)), pts = v.map((o, i) => `${X(i).toFixed(1)},${Y(o).toFixed(1)}`).join(' ');
  const linhas = [min, Math.round((min + max) / 2), max].map(val => `<line x1="42" x2="602" y1="${Y(val)}" y2="${Y(val)}" class="g-grid"/><text x="34" y="${Y(val) + 4}" text-anchor="end" class="g-axis">${val}</text>`).join('');
  return `<div class="grafico-box">
    <div class="grafico-cab"><span>${esc(_resTr('carreira.evolucaoOvr', 'Evolução do Overall'))}</span><small>${esc(_resTr('carreira.idadeAIdade', '{ini} aos {fim} anos', { ini: E.j.idadeInicial, fim: E.j.idade }))}</small></div>
    <svg class="grafico" viewBox="0 0 620 162" role="img" aria-label="${esc(_resTr('carreira.graficoAria', 'Evolução do overall, com pico de {pico}', { pico: v[pico] }))}">
      ${linhas}
      <polygon points="42,136 ${pts} 602,136" class="g-area"/>
      <polyline points="${pts}" class="g-linha"/>
      ${v.map((o, i) => `<circle cx="${X(i)}" cy="${Y(o)}" r="${i === pico ? 5.5 : 3.2}" class="${i === pico ? 'g-pico' : 'g-ponto'}"/>`).join('')}
      <text x="${limitar(X(pico), 58, 586)}" y="${Math.max(16, Y(v[pico]) - 11)}" text-anchor="middle" class="g-label">${esc(_resTr('carreira.auge', 'Auge {ovr}', { ovr: v[pico] }))}</text>
      <text x="42" y="156" class="g-axis">${esc(_resPl(E.j.idadeInicial, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</text>
      <text x="602" y="156" text-anchor="end" class="g-axis">${esc(_resPl(E.j.idade, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</text>
    </svg>
  </div>`;
}

function abaTrofeus() {
  const col = agrupar(false), ind = agrupar(true);
  const totCol = E.titulos.filter(x => !x.ind).length, totInd = E.titulos.filter(x => x.ind).length;
  const bloco = (nome, sub, lista, vazio) => `<section class="painel-jogo sala-bloco">
    <div class="secao-topo"><div><span class="sub-etiqueta">${esc(sub)}</span><h2>${esc(nome)}</h2></div></div>
    ${lista.length ? _resEstante(lista) : `<p class="lead-txt">${esc(vazio)}</p>`}
  </section>`;
  return `<div class="sala-trofeus">
    ${bloco(
      _resTr('trofeus.coletivos', 'Títulos Coletivos'),
      _resPl(totCol, 'trofeus.tacaLevantada', 'trofeus.tacasLevantadas', 'taça levantada', 'taças levantadas'),
      col,
      _resTr('trofeus.vazioColetivos', 'A galeria ainda está vazia. O primeiro troféu a gente nunca esquece.')
    )}
    ${bloco(
      _resTr('trofeus.individuais', 'Prêmios Individuais'),
      _resPl(totInd, 'trofeus.premioConquistado', 'trofeus.premiosConquistados', 'prêmio conquistado', 'prêmios conquistados'),
      ind,
      _resTr('trofeus.vazioIndividuais', 'Nenhum prêmio individual até o momento.')
    )}
  </div>`;
}

// ---------- fim da carreira ----------
function telaFim() {
  garantirFinancas();
  const l = legado(), tot = totais(), c = meuClube();
  const clubes = [...new Set(E.hist.flatMap(h => h.clubeMeio ? [h.clubeMeio.deNome, h.clube] : [h.clube]))];
  const selJog = _resSelecaoAtual();
  const selNome = _resPais(selJog.id) || selJog.nome;
  const impFatal = E.imprevistoFatal || [...E.hist].reverse().find(h => h?.imprevistoFatal)?.imprevistoFatal || null;
  const impEnc = [...E.hist].reverse().flatMap(h => Array.isArray(h?.imprevistos) ? h.imprevistos : []).find(im => im?.encerraCarreira || im?.origemProtocolo99) || null;
  const fmBase = E.motivoFim || E.fimMotivo || E.encerradoPor || impFatal || impEnc || null;
  const fm = (fmBase || impFatal || impEnc) ? {
    ...(impEnc || {}),
    ...(impFatal || {}),
    ...(fmBase || {}),
    nomeReal: fmBase?.nomeReal || impFatal?.nomeReal || impEnc?.nomeReal || '',
    motivo: fmBase?.motivo || impFatal?.motivo || impEnc?.motivo || '',
    desfecho: fmBase?.desfecho || impFatal?.desfecho || impEnc?.desfecho || '',
    afastamento: fmBase?.afastamento || impFatal?.afastamento || impEnc?.afastamento || '',
    impactoFinanceiro: fmBase?.impactoFinanceiro ?? impFatal?.impactoFinanceiro ?? impEnc?.impactoFinanceiro ?? null
  } : null;
  const ehFalecido = !!(fm?.falecido || fm?.fatal || impFatal?.fatal || (fm?.tipo === 'infarto' && fm.falecido));
  const ehInfarto = fm?.tipo === 'infarto' || impFatal?.tipo === 'infarto';
  const ehDoenca = fm?.tipo === 'doenca' || impFatal?.tipo === 'doenca';
  const ehBanido = !!E.banido || fm?.tipo === 'banido';
  const veredito = ehBanido ? _resTr('fim.banidoTitulo', 'Banido do futebol') : _resLegado(l.nome);
  const tagFim = ehFalecido
    ? _resTr('fim.tagMemoria', 'Em Memória · {nome} ({idade} anos)', { nome: E.j.nome, idade: E.j.idade })
    : (ehInfarto || ehBanido)
      ? _resTr('fim.tagInfarto', 'Carreira Interrompida · {nome} aos {idade} anos', { nome: E.j.nome, idade: E.j.idade })
      : ehDoenca
        ? _resTr('fim.tagDoenca', 'Aposentadoria Médica · {nome} aos {idade} anos', { nome: E.j.nome, idade: E.j.idade })
        : _resTr('fim.tagAposentou', 'Fim de Carreira · {nome} parou aos {idade} anos', { nome: E.j.nome, idade: E.j.idade });
  const blocoMotivo = fm
    ? (() => {
        const clsCard = ehFalecido ? 'fim-luto' : ((ehInfarto || ehDoenca || ehBanido) ? 'fim-medico' : '');
        const subCard = ehFalecido
          ? _resTr('fim.homenagemSub', 'Homenagem & Memória')
          : ehInfarto
            ? _resTr('fim.emergenciaSub', 'Emergência cardíaca')
            : ehDoenca
              ? _resTr('fim.juntaMedicaSub', 'Junta médica')
              : ehBanido
                ? _resTr('fim.banidoTitulo', 'Banido do futebol')
                : _resTr('imprevisto.motivoContexto', 'Motivo / Contexto');
        const titCard = fm.titulo || fm.nomeReal || (ehFalecido
          ? _resTr('fim.memoriaFallback', 'Eternizado dentro das quatro linhas')
          : _resTr('fim.motivoMedicoFallback', 'Carreira encerrada por motivo médico'));
        return `<div class="fim-motivo-card ${clsCard}">
          <span class="sub-etiqueta">${esc(subCard)}</span>
          <h3>${esc(titCard)}</h3>
          ${_resImprevistoDetalhesHtml(fm, c?.pais || E, l.epilogo)}
        </div>`;
      })()
    : '';
  const vestTxt = _resNivel('vest', E.rep.vest).toLowerCase();
  const midTxt = _resNivel('mid', E.rep.mid).toLowerCase();
  const fraseRep = ehFalecido
    ? _resTr('fim.fraseRepFalecido', 'Deixou saudade e ficou marcado como {vest} no vestiário e {mid} na mídia.', { vest: `<b>${esc(vestTxt)}</b>`, mid: `<b>${esc(midTxt)}</b>` })
    : _resTr('fim.fraseRepNormal', 'Encerrou a carreira como {vest} no vestiário e {mid} na mídia.', { vest: `<b>${esc(vestTxt)}</b>`, mid: `<b>${esc(midTxt)}</b>` });

  app.innerHTML = `
  <header class="heroi final ${ehFalecido ? 'final-luto' : ''}">
    <div class="heroi-inner">
      <div class="ovr-escudo grande ${ovrTier(l.pico)} ${_resOvrCls(l.pico)}" data-ovr-faixa="${_resOvrFaixa(l.pico)}"><strong>${l.pico}</strong><span>${esc(_resTr('fim.auge', 'AUGE'))}</span></div>
      <div class="heroi-info">
        <span class="tag-temporada">${esc(tagFim)}</span>
        <h1>${esc(veredito)}</h1>
        <p class="final-sub">
          <span class="final-sub-item final-sub-nac">${_resBandeiraSelecao(selJog)} <b>${esc(selNome)}</b></span>
          <span class="final-sub-item">${esc(_resPos(E.j.pos))}</span>
          <span class="final-sub-item">${esc(_resPl(E.hist.length, 'comum.temporada', 'comum.temporadas', 'temporada', 'temporadas'))}</span>
          <span class="final-sub-item final-sub-pat">${esc(_resTr('hub.patrimonioTotal', 'Patrimônio total'))}: <b>${_resDinHtml(l.patrimonioTotal, E)}</b></span>
        </p>
      </div>
      <div class="heroi-camisa">${camisa(c, E.j.nome, typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : NUMERO[E.j.pos])}</div>
    </div>
  </header>

  <div class="miolo final-miolo">
    <section class="painel-jogo">
      ${blocoMotivo}
      <div class="kpi-strip">
        <div class="kpi-box"><strong>${E.hist.length}</strong><span>${esc(_resTr('comum.temporadas', 'temporadas'))}</span></div>
        <div class="kpi-box"><strong>${_resNum(tot.jogos)}</strong><span>${esc(_resTr('comum.jogos', 'jogos'))}</span></div>
        ${ehGoleiro()
          ? `<div class="kpi-box"><strong>${_resNum(tot.def)}</strong><span>${esc(_resTr('comum.defesas', 'defesas'))}</span></div><div class="kpi-box"><strong>${_resNum(tot.sg)}</strong><span>${esc(_resTr('comum.semSofrerGol', 'sem sofrer gol'))}</span></div>`
          : `<div class="kpi-box"><strong>${_resNum(tot.gols)}</strong><span>${esc(_resTr('comum.gols', 'gols'))}</span></div><div class="kpi-box"><strong>${_resNum(tot.ass)}</strong><span>${esc(_resTr('comum.assistencias', 'assistências'))}</span></div>`}
        <div class="kpi-box kpi-ouro"><strong>${E.titulos.length}</strong><span>${esc(_resTr('carreira.conquistas', 'conquistas'))}</span></div>
        <div class="kpi-box"><strong>${_resNum(E.j.jogosSel)}</strong><span>${esc(_resTr('carreira.jogosSelecao', 'jogos seleção'))}</span></div>
      </div>

      <div class="bloco-sub">
        <h3>${esc(_resTr('fim.patrimonioLegado', 'Patrimônio & Legado Fora de Campo'))}</h3>
        <div class="kpi-strip fin-fim-kpis">
          <div class="kpi-box kpi-ouro"><strong>${_resDinHtml(l.patrimonioTotal, E)}</strong><span>${esc(_resTr('hub.patrimonioTotal', 'Patrimônio total'))}</span></div>
          <div class="kpi-box"><strong>${_resDinHtml(l.caixa, E)}</strong><span>${esc(_resTr('hub.caixaDisponivel', 'Caixa disponível'))}</span></div>
          <div class="kpi-box kpi-sobe"><strong>+${_resNum(l.ptsLegadoForaCampo)}</strong><span>${esc(_resTr('fim.ptsLegado', 'Pontos de legado'))}</span></div>
        </div>
        ${l.marcos.length
          ? `<ul class="marcos-lista">${l.marcos.map(m => `<li><span class="marco-ano">${m.ano}</span><b>${esc(_resMarcoNome(m))}</b><span class="badge-ouro">+${m.pts} ${esc(_resTr('comum.pts', 'pts'))}</span></li>`).join('')}</ul>`
          : `<p class="dica">${esc(_resTr('fim.semMarcos', 'Nenhum marco patrimonial ou social registrado fora de campo.'))}</p>`}
      </div>

      ${clubes.length ? `<div class="bloco-sub"><h3>${esc(_resTr('fim.clubesDefendidos', 'Clubes defendidos'))}</h3><div class="clubes-carreira">${clubes.map(nome => `<span class="clube-pill">${escudoInline(nome)}<b>${esc(nome)}</b></span>`).join('')}</div></div>` : ''}
      ${typeof blocoHonrariasFim === 'function' ? blocoHonrariasFim() : ''}

      ${blocoHistoricoBolaDeOuro()}

      <p class="lead-txt" style="margin-top:1.2rem">${fraseRep}</p>

      <div class="acoes">
        <button class="btn-primario btn-xl" data-a="copiar">${esc(_resTr('fim.btnCopiarResumo', 'Copiar resumo da carreira'))}</button>
        <button class="btn-sec" data-a="recomecar">${esc(_resTr('fim.btnNovaCarreira', 'Começar nova carreira'))}</button>
      </div>
    </section>

    ${abaTrofeus()}
    ${abaCarreira()}
  </div>`;
}

ACOES.copiar = async (_, b) => {
  const txtOriginal = b.textContent;
  const txtCopiada = _resTr('fim.btnImagemCopiada', 'Imagem copiada!');
  b.disabled = true;
  b.textContent = _resTr('fim.btnGerandoImagem', 'Gerando imagem...');
  try {
    const { blob } = await gerarImagemResumoCarreira();
    const copiou = await copiarBlobImagem(blob);
    const statusMsg = copiou
      ? _resTr('resumo.copiadoClipboard', 'Imagem copiada para a área de transferência! Cole onde quiser (Ctrl+V) ou baixe em PNG.')
      : _resTr('resumo.geradoFallback', 'Imagem gerada! Use "Baixar PNG" ou clique com o botão direito na imagem para copiar.');
    abrirModalResumoImagem(blob, statusMsg, copiou);
    b.textContent = copiou ? txtCopiada : _resTr('fim.btnVerImagem', 'Ver imagem da carreira');
  } catch {
    const txt = gerarTextoResumoCarreira();
    try {
      await navigator.clipboard.writeText(txt);
      b.textContent = _resTr('fim.btnTextoCopiado', 'Resumo em texto copiado!');
    } catch {
      const a = document.createElement('textarea');
      a.value = txt; a.rows = 8;
      b.closest('section').append(a); a.select();
      b.textContent = _resTr('fim.btnCopieTexto', 'Copie o texto abaixo');
    }
  } finally {
    b.disabled = false;
    setTimeout(() => { if (b.isConnected && b.textContent === txtCopiada) b.textContent = txtOriginal; }, 3500);
  }
};
