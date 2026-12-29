// ===== TELAS: MEIO DE TEMPORADA, DECISÕES E MERCADO =====
// ---------- meio de temporada ----------
function telaMeio() {
  const p = E.parcial, c = meuClube(), m = E.ofertas || { propostas: [], emprestimos: [] };
  if (!p) {
    return `<section class="painel-jogo"><p class="lead-txt">${esc(_tempTr('meio.indisponivel', 'Resumo parcial indisponível.'))}</p><div class="acoes"><button class="btn-primario btn-xl" data-a="seguirMeio">${esc(_tempTr('meio.btnSeguirSem2', 'Seguir para o 2º semestre'))}</button></div></section>`;
  }
  const propostas = m.propostas || [], emprestimos = m.emprestimos || [];
  const temOfertas = propostas.length > 0 || emprestimos.length > 0;
  const st = p.statsSem1 || null;
  const qtdJogos = typeof p.jogos === 'number' ? p.jogos : (st?.jogos ?? 0);
  const listaJogos = Array.isArray(p.partidas) ? p.partidas : (Array.isArray(p.jogos) ? p.jogos : []);
  const kpis = ehGoleiro() && st
    ? `<div class="kpi-box"><strong>${_tempNum(qtdJogos)}</strong><span>${esc(_tempTr('comum.jogos', 'jogos'))}</span></div>
       <div class="kpi-box"><strong>${_tempNum(st.def || 0)}</strong><span>${esc(_tempTr('comum.defesas', 'defesas'))}</span></div>
       <div class="kpi-box"><strong>${_tempNum(st.sg || 0)}</strong><span>${esc(_tempTr('comum.semSofrerGol', 'sem sofrer gol'))}</span></div>`
    : `<div class="kpi-box"><strong>${_tempNum(qtdJogos)}</strong><span>${esc(_tempTr('comum.jogos', 'jogos'))}</span></div>
       <div class="kpi-box"><strong>${_tempNum(p.gols)}</strong><span>${esc(_tempTr('comum.gols', 'gols'))}</span></div>
       <div class="kpi-box"><strong>${_tempNum(p.ass)}</strong><span>${esc(_tempTr('comum.assistencias', 'assistências'))}</span></div>`;

  return `<section class="painel-jogo meio-temporada">
    <div class="secao-topo">
      <div>
        <div class="sem-topo-linha">
          <span class="badge-semestre sem-1">${esc(_tempTr('meio.fimSem1', 'Fim do 1º Semestre'))}</span>
          <span class="sub-etiqueta">${esc(_tempTr('hub.temporadaTitulo', 'Temporada {temp}', { temp: temporada(E.ano, c.pais) }))} · ${esc(p.clubeNome)}</span>
        </div>
        <h2>${esc(_tempTr('meio.titulo', 'Resumo do 1º Semestre'))}</h2>
      </div>
      <div class="clube-badge-duplo">${escudoInline(p.clubeNome, 'mini')}<div><small>${esc(_tempSem(1))}</small><b>${esc(p.clubeNome)}</b></div></div>
    </div>

    ${_tempImprevistos(p.imprevistos, E)}
    ${typeof bannerLeiDoEx === 'function' ? bannerLeiDoEx() : ''}
    ${p.lesao ? `<div class="lesao-alerta" role="status"><div class="lesao-alerta-topo"><b>${esc(_tempTr('meio.deptMedico', 'Departamento médico:'))}</b><span class="lesao-alerta-volta">${esc(_tempTr('esc.motivo.lesao', 'Lesionado'))}</span></div><span>${esc(p.lesao)}</span></div>` : ''}

    <div class="kpi-strip">
      ${kpis}
      <div class="kpi-box ${notaClasse(p.nota)}"><strong>${_tempNota(p.nota)}</strong><span>${esc(_tempTr('resultado.notaMedia', 'nota média'))}</span></div>
    </div>

    ${(p.estadoLiga || p.estadual) ? `<div class="meio-resumo-grid">
      ${p.estadoLiga ? `<div class="meio-status-card">
        <span class="sub-etiqueta">${esc(_tempComp(p.estadoLiga.liga))} · ${esc(_tempTr('meio.parcial', 'Parcial'))}</span>
        <h3>${esc(_tempTr('meio.lugarDe', '{pos}º lugar de {total}', { pos: p.estadoLiga.pos, total: p.estadoLiga.total }))}</h3>
        <p class="meio-status-det"><b>${esc(_tempTr('meio.pontos', '{pts} pontos', { pts: _tempNum(p.estadoLiga.pts) }))}</b> · ${esc(_tempTr('meio.lider', 'Líder: {clube}', { clube: p.estadoLiga.lider }))}</p>
      </div>` : ''}
      ${p.estadual ? `<div class="meio-status-card ${p.estadual.ganho ? 'meio-status-ouro desfecho-campeao' : `desfecho-${p.estadual.pos === 2 ? 'vice' : 'eliminado'}`}">
        <span class="sub-etiqueta">${esc(_tempTr('meio.estadual', 'Estadual'))} · ${esc(_tempComp(p.estadual.nome))}</span>
        <h3>${p.estadual.ganho ? `<span class="badge-ouro">${esc(_tempFase(p.estadual.fase))}</span>` : `${esc(_tempFase(p.estadual.fase))} <span class="desfecho-badge">${esc(_tempTr(p.estadual.pos === 2 ? 'desf.vice' : 'desf.eliminado', p.estadual.pos === 2 ? 'Vice-campeão' : 'Eliminado'))}</span>`}</h3>
        <p class="meio-status-det">${p.estadual.ganho
          ? esc(_tempTr('meio.tacaGarantidaSem1', 'Taça garantida ainda no 1º semestre.'))
          : p.estadual.elimPor
            ? _tempTr('meio.eliminadoPor', 'Eliminado por {clube}', { clube: `<b>${esc(p.estadual.elimPor)}</b>` })
            : esc(_tempTr('meio.campanhaEncerradaSem1', 'Campanha encerrada no 1º semestre.'))}</p>
      </div>` : ''}
    </div>` : ''}
    ${blocoDesfechosMeio(p, c)}
    ${typeof renderPainelQuadros === 'function' ? renderPainelQuadros(p.quadros, { escopo: 'meio', aberto: true, estilo: 'bloco', ocultarSeVazio: true }) : ''}
    ${typeof blocoRetrospectivaTemporada === 'function' && listaJogos.length ? blocoRetrospectivaTemporada({ ...p, jogos: listaJogos, ano: E.ano, pais: c.pais }, { escopo: `meio-${E.ano}`, titulo: _tempTr('retro.tituloSem1', 'Retrospectiva do 1º Semestre'), aberto: false }) : ''}

    <div class="bloco-sub meio-bloco-janela">
      <div class="meio-janela-cab">
        <div>
          <h3>${esc(_tempTr('meio.janelaTitulo', 'Janela de Meio de Temporada'))}</h3>
          <p class="dica">${esc(_tempTr('meio.janelaDica', 'Você pode seguir em {clube} para a reta decisiva ou mudar de ares agora.', { clube: c.nome }))}</p>
        </div>
      </div>

      ${E.ofertas?.forcada ? `<div class="meio-saida-msg" role="alert">${esc(_msgSaidaForcada())}</div>` : ''}
      ${p.saidaMsg && !E.ofertas?.forcada ? `<div class="meio-saida-msg" role="status">${esc(p.saidaMsg)}</div>` : ''}

      ${propostas.length ? `<ul class="cards-propostas">${propostas.map((o, i) => cardOfertaMercado(o, i, 'propostas')).join('')}</ul>` : ''}

      ${emprestimos.length ? `<div class="bloco-sub"><h3>${esc(_tempTr('meio.opcoesEmprestimo', 'Opções de empréstimo'))}</h3><ul class="cards-propostas">${emprestimos.map((o, i) => cardOfertaMercado(o, i, 'emprestimos')).join('')}</ul></div>` : ''}

      ${!temOfertas ? `<p class="meio-vazio">${esc(p.pediuSaida
        ? _tempTr('meio.semPropostasPediu', 'Nenhum clube apresentou proposta nesta janela de meio de temporada.')
        : _tempTr('meio.semPropostasAinda', 'Nenhum clube procurou você ainda nesta janela. Você pode pedir para sair para movimentar o mercado ou seguir no clube atual.'))}</p>` : ''}

      ${typeof blocoExClubesMercado === 'function' ? blocoExClubesMercado() : ''}

      ${E.ofertas?.forcada && temOfertas ? '' : `<div class="acoes barra-mercado">
        <button class="btn-primario btn-xl" data-a="seguirMeio">${esc(_tempTr('meio.btnContinuarClube', 'Continuar no clube (2º semestre)'))}</button>
        <button class="btn-sec" data-a="pedirSaidaMeio" ${p.pediuSaida ? 'disabled' : ''}>${esc(p.pediuSaida ? _tempTr('meio.btnPedirSaidaFeito', 'Pedido de saída já feito') : _tempTr('meio.btnPedirSaida', 'Pedir para sair agora'))}</button>
      </div>`}
    </div>
  </section>`;
}

function blocoDesfechosMeio(p, c) {
  if (typeof renderCardDesfecho !== 'function') return '';
  const lista = [];
  if (p.copaFora && PAISES[c.pais]?.copa) {
    lista.push({ k: 'copa', nome: PAISES[c.pais].copa, status: 'eliminado', fase: '1ª fase', para: null });
  }
  for (const T of (p.sel?.tors || [])) {
    if (T.cortado) lista.push({ k: 'sel', nome: T.nome, status: 'cortado', fase: null, para: null });
    else if (T.item && !T.naoFoi) {
      const rest = T.fim?.restavam;
      const status = rest === 1 ? 'campeao' : rest === 2 ? 'vice' : 'eliminado';
      lista.push({ k: 'sel', nome: T.nome, status, fase: T.item.fase, para: status === 'campeao' ? null : (T.item.perdeuParaId || T.item.perdeuPara || null) });
    }
  }
  return lista.length ? `<div class="desfechos-lista">${lista.map(renderCardDesfecho).join('')}</div>` : '';
}

// ---------- decisões ----------
const CAT_CLASSE = {
  Esquema: 'cat-neutro', 'Base & Início': 'cat-jovem', Clássico: 'cat-classico', Vestiário: 'cat-vestiario',
  Treinador: 'cat-tecnico', Imprensa: 'cat-midia', Torcida: 'cat-torcida', Mercado: 'cat-mercado',
  'Vida Pessoal': 'cat-vida', Carreira: 'cat-carreira', Seleção: 'cat-selecao', Veterano: 'cat-veterano', Goleiro: 'cat-goleiro'
};

function tagsImpacto(op) {
  const efs = [op.ef, ...(op.sorte || []).map(s => s.ef)].filter(Boolean);
  if (!efs.length) return '';
  const tem = (...ks) => efs.some(e => ks.some(k => e[k]));
  const tags = [];
  if (tem('vest')) tags.push(`<span class="imp-tag">${esc(_tempTr('decisao.impVestiario', 'Vestiário'))}</span>`);
  if (tem('tec', 'jogar')) tags.push(`<span class="imp-tag">${esc(_tempTr('decisao.impTreinador', 'Treinador'))}</span>`);
  if (tem('mid')) tags.push(`<span class="imp-tag">${esc(_tempTr('decisao.impMidia', 'Mídia'))}</span>`);
  if (tem('sal', 'divida', 'agiota')) tags.push(`<span class="imp-tag imp-dinheiro">${esc(_tempTr('decisao.impDinheiro', 'Dinheiro'))}</span>`);
  if (tem('rende', 'ovr', 'ovrPara', 'pot', 'clube', 'forma')) tags.push(`<span class="imp-tag imp-futebol">${esc(_tempTr('decisao.impFutebol', 'Futebol'))}</span>`);
  if (tem('querSair', 'saidaForcada')) tags.push(`<span class="imp-tag imp-mercado">${esc(_tempTr('decisao.impMercado', 'Mercado'))}</span>`);
  return tags.join('');
}

function telaDecisao() {
  const n = E.totalDecisoes, r = E.resposta, atual = n - E.decisoes.length + (r ? 0 : 1);
  const metade = E.metade || 1;
  const passos = `<div class="passos" aria-label="${esc(_tempTr('decisao.progressoAria', 'Decisão {atual} de {total}', { atual, total: n }))}">${Array.from({ length: n }, (_, idx) => `<span class="${idx + 1 < atual ? 'feito' : idx + 1 === atual ? 'atual' : ''}"></span>`).join('')}</div>`;

  if (r) {
    let tituloRes = r.t, escolhaRes = r.escolha;
    if (typeof EVENTOS !== 'undefined' && Array.isArray(EVENTOS) && typeof tEvento === 'function') {
      const evOrig = EVENTOS.find(x => x.t === r.t);
      if (evOrig) {
        const evTr = tEvento(evOrig);
        if (evTr?.t) tituloRes = evTr.t;
        const idxOp = Array.isArray(evOrig.op) ? evOrig.op.findIndex(o => o.t === r.escolha) : -1;
        if (idxOp >= 0 && evTr?.op?.[idxOp]?.t) escolhaRes = evTr.op[idxOp].t;
      }
    }
    const ch = [...['vest', 'tec', 'mid'].map(k => [_tempRep(k), r.rep[k]]), [_tempTr('comum.ovr', 'OVR'), r.ovr]]
      .filter(x => x[1])
      .map(([k, v]) => `<li class="delta-pill ${v > 0 ? 'sobe' : 'desce'}">${esc(k)} <b>${v > 0 ? '+' : ''}${String(v).replace('.', ',')}</b></li>`);
    if (r.dinheiro) ch.push(`<li class="delta-pill ${r.dinheiro > 0 ? 'sobe' : 'desce'}"><b>${_tempDinHtml(r.dinheiro, E, { sinal: true })}</b></li>`);
    if (r.perdeTudo) ch.push(`<li class="delta-pill desce"><b>${esc(_tempTr('decisao.perdaTotalPatrimonio', 'Perda total do patrimônio'))}</b></li>`);
    if (r.devendo) ch.push(`<li class="delta-pill desce"><b>${esc(_div('ficouDevendo'))} ${_tempDinHtml(r.devendo, E)}</b></li>`);
    if (r.fora) ch.push(`<li class="delta-pill desce"><b>${esc(_tempTr('decisao.vaiPerderTemporada', 'Vai perder parte da temporada'))}</b></li>`);
    if (r.fimCarreira) ch.push(`<li class="delta-pill desce"><b>${esc(r.fimCarreira.titulo)}</b></li>`);
    const textoSeguir = E.decisoes.length
      ? _tempTr('decisao.btnProxima', 'Próxima situação')
      : ['x', 'boomer'].includes(velocidadeAtual()) && !r.fimCarreira
      ? _vel('btnIrJogos')
      : (metade === 1 && !r.fimCarreira && velocidadeAtual() === 'y'
        ? _tempTr('decisao.btnFecharSem1', 'Fechar 1º semestre e ver resumo')
        : _tempTr('decisao.btnEncerrarTemporada', 'Encerrar e ver resultado da temporada'));
    return `<section class="painel-jogo decisao-card decisao-res">
      <div class="dec-topo">
        <span class="cat-badge cat-neutro">${esc(_tempTr('decisao.desfecho', 'Desfecho · {titulo}', { titulo: tituloRes }))}</span>
        ${passos}
      </div>
      <p class="dec-escolhido">${esc(_tempTr('decisao.suaEscolha', 'Sua escolha:'))} <b>${esc(escolhaRes)}</b></p>
      <h2 class="dec-narrativa">${esc(r.txt)}</h2>
      ${ch.length ? `<ul class="deltas">${ch.join('')}</ul>` : `<p class="dica">${esc(_tempTr('decisao.nenhumAtributo', 'Nenhum atributo foi alterado diretamente.'))}</p>`}
      <div class="acoes"><button class="btn-primario btn-xl" data-a="seguir">${esc(textoSeguir)}</button></div>
    </section>`;
  }

  if (!r && typeof limparDecisoesInvalidas === 'function') {
    limparDecisoesInvalidas();
    if (!E.decisoes.length) {
      avancarAposDecisoes();
      if (typeof salvar === 'function') salvar();
      if (E.fase !== 'decisao' && typeof abaTemporada === 'function') return abaTemporada();
      return `<section class="painel-jogo"><div class="acoes"><button class="btn-primario btn-xl" data-a="seguir">${esc(_tempTr('decisao.btnProxima', 'Próxima situação'))}</button></div></section>`;
    }
  }

  const eOrig = decisaoAtual();
  const e = eOrig && typeof tEvento === 'function' ? tEvento(eOrig) : eOrig;
  if (!e || !Array.isArray(e.op) || !e.op.length) {
    if (E.decisoes.length) E.decisoes.shift();
    return `<section class="painel-jogo"><div class="acoes"><button class="btn-primario btn-xl" data-a="seguir">${esc(_tempTr('decisao.btnProxima', 'Próxima situação'))}</button></div></section>`;
  }
  const cat = eOrig.cat || 'Carreira';
  const catRotulo = e.catTrad || (typeof tCatEvento === 'function' ? tCatEvento(cat) : (cat === 'Esquema' ? 'Bastidores' : cat));
  return `<section class="painel-jogo decisao-card">
    <div class="dec-topo">
      <div class="dec-meta">
        <span class="cat-badge ${CAT_CLASSE[cat] || 'cat-carreira'}">${esc(catRotulo)}</span>
        <span class="dec-quem">${esc(e.quem)}</span>
      </div>
      ${passos}
    </div>
    <h2>${esc(e.t)}</h2>
    <p class="dec-desc">${esc(e.d)}</p>
    <div class="escolhas">${e.op.map((o, i) => {
      const tags = tagsImpacto(o);
      return `<button class="escolha-btn" data-a="decidir" data-v="${i}">
        <span class="escolha-num">${String.fromCharCode(65 + i)}</span>
        <span class="escolha-corpo">
          <b>${esc(o.t)}</b>
          ${tags ? `<span class="imp-tags">${tags}</span>` : ''}
        </span>
      </button>`;
    }).join('')}</div>
  </section>`;
}
ACOES.decidir = v => { decidir(+v); salvar(); desenhar(); };
ACOES.seguir = () => {
  E.resposta = null;
  if (typeof limparDecisoesInvalidas === 'function') limparDecisoesInvalidas();
  if (!E.decisoes.length) { avancarAposDecisoes(); aba = 'temporada'; }
  salvar(); desenhar();
};
ACOES.encerrar = () => { E.fase = 'fim'; salvar(); desenhar(); };

// ---------- mercado ----------
ACOES.mercado = () => { gerarMercado(); salvar(); desenhar(); };
function telaMercado() {
  const m = E.ofertas, c = meuClube(), n = m.propostas.length;
  const tituloMercado = n > 1
    ? _tempTr('mercado.clubesDisputa', '{n} clubes na disputa por você', { n })
    : n
      ? _tempTr('mercado.umaProposta', 'Uma proposta na mesa')
      : _tempTr('mercado.mercadoSilencioso', 'Mercado silencioso');
  const papelPrev = _tempPapel(situacaoNoElenco(m.p, E.j.ovr - c.f));
  const leadMercado = m.livre
    ? `${esc(_tempTr('mercado.contratoTerminou', 'Seu contrato com {clube} terminou.', { clube: c.nome }))} ${esc(m.renovacao
      ? _tempTr('mercado.escolhaRenovarOuSair', 'Escolha renovar ou assinar com um novo clube.')
      : _tempTr('mercado.clubeNaoRenovou', 'O clube optou por não renovar.'))}`
    : _tempTr('mercado.restamContrato', 'Ainda restam {anos} de contrato com {clube}, onde seu papel previsto é {papel}.', {
      anos: `<b>${esc(_tempPl(E.contrato.anos, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</b>`,
      clube: esc(c.nome),
      papel: `<b>${esc(papelPrev.toLowerCase())}</b>`
    });

  return `<section class="painel-jogo mercado">
    <div class="secao-topo">
      <div>
        <span class="sub-etiqueta">${esc(_tempTr('mercado.janelaSub', 'Janela de Transferências · {temp}', { temp: temporada(E.ano, c.pais) }))}</span>
        <h2>${esc(tituloMercado)}</h2>
      </div>
      <div class="clube-badge-duplo">${distintivo(c, 'mini')}<div><small>${esc(_tempTr('mercado.clubeAtual', 'Clube atual'))}</small><b>${esc(c.nome)}</b></div></div>
    </div>
    <p class="lead-txt">${leadMercado}</p>
    ${E.ofertas?.forcada ? `<div class="meio-saida-msg" role="alert">${esc(_msgSaidaForcada())}</div>` : ''}

    ${n ? `<ul class="cards-propostas">${m.propostas.map((o, i) => cardOfertaMercado(o, i, 'propostas')).join('')}</ul>` : ''}

    ${m.renovacao ? `<div class="bloco-sub"><h3>${esc(_tempTr('mercado.renovarCom', 'Renovar com {clube}', { clube: c.nome }))}</h3><ul class="cards-propostas unica">${cardOfertaMercado(m.renovacao, 0, 'renovacao')}</ul></div>` : ''}

    ${m.emprestimos.length ? `<div class="bloco-sub"><h3>${esc(_tempTr('mercado.sairEmprestimo', 'Sair por empréstimo (1 temporada)'))}</h3><p class="dica">${esc(_tempTr('mercado.sairEmprestimoDica', 'Sem espaço no elenco principal. Seu salário continua igual e você volta no ano seguinte.'))}</p><ul class="cards-propostas">${m.emprestimos.map((o, i) => cardOfertaMercado(o, i, 'emprestimos')).join('')}</ul></div>` : ''}

    ${typeof blocoExClubesMercado === 'function' ? blocoExClubesMercado() : ''}

    <div class="acoes barra-mercado">
      ${m.livre || m.renovacao || (m.forcada && (n || m.emprestimos.length))
        ? (n || m.renovacao || m.emprestimos.length ? '' : `<button class="btn-primario btn-xl" data-a="mercado">${esc(_tempTr('mercado.aguardarLigacao', 'Aguardar nova ligação'))}</button>`)
        : `<button class="btn-primario btn-xl" data-a="ficar">${esc(_tempTr('mercado.permanecerClube', 'Permanecer em {clube}', { clube: c.nome }))}</button><button class="btn-sec" data-a="aumento" ${E.pediuAumento ? 'disabled' : ''}>${esc(E.pediuAumento ? _tempTr('mercado.aumentoDiscutido', 'Aumento já discutido') : _tempTr('mercado.pedirAumento', 'Pedir aumento salarial'))}</button>`}
      <button class="btn-link" data-a="aposentar">${esc(_tempTr('hub.btnAposentar', 'Pendurar as chuteiras'))}</button>
    </div>
  </section>`;
}
ACOES.ficar = () => { ficar(); salvar(); desenhar(); };
ACOES.aumento = () => {
  const r = pedirAumento();
  aviso = r.ok
    ? _tempTr('mercado.aumentoAprovado', 'Diretoria aprovou! Novo salário: {sal}/mês.', { sal: _tempDin(r.sal, E) })
    : _tempTr('mercado.aumentoRecusado', 'A diretoria recusou e o treinador não gostou da pressão.');
  salvar();
  desenhar();
};
ACOES.aposentar = (_, b) => {
  if (b.dataset.certeza) { E.fase = 'fim'; salvar(); desenhar(); return; }
  b.dataset.certeza = 1;
  b.textContent = _tempTr('hub.btnConfirmarAposentar', 'Confirmar aposentadoria');
  b.className = 'btn-perigo';
};

function _msgSaidaForcada() {
  const sf = E.saidaForcada || {};
  const motivo = sf.motivo || 'piramide';
  if (motivo === 'apostas') return _tempTr('mercado.saidaForcadaApostas', 'Seu nome apareceu no escândalo de apostas. A diretoria quer distância de você: escolha um novo clube.');
  if (motivo === 'retaliacao') return _tempTr('mercado.saidaForcadaRetaliacao', 'Depois da denúncia, a diretoria e parte do elenco se voltaram contra você. Não há mais clima: escolha um novo clube.');
  if (motivo === 'documento') return _tempTr('mercado.saidaForcadaDocumento', 'A fraude nos seus documentos veio à tona. O clube rescindiu com você: escolha um novo clube.');
  return _tempTr('mercado.saidaForcada', 'O elenco rachou depois do esquema de pirâmide{colega}. A diretoria não quer mais você no grupo: escolha um novo clube.', { colega: sf.colega ? ' de ' + sf.colega : '' });
}
