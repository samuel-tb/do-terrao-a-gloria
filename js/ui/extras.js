// ===== TELAS: COMPONENTES DE ESTILO, DESAFIOS, IDOLATRIA, RIVALIDADES, FEED E SAVE =====

function _exTr(chave, fallback, vars) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res !== chave) return res;
  }
  return vars ? String(fallback).replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`)) : fallback;
}

function seletorEstiloJogo(atual) {
  const est = normalizarEstilo(atual);
  return `<div class="estilos-grid" role="group" aria-label="${esc(_exTr('ext.estiloAria', 'Estilo de jogo'))}">${Object.values(ESTILOS_JOGO).map(x => `
    <button type="button" class="estilo-card ${x.id === est ? 'on' : ''}" data-a="estilo" data-v="${x.id}" aria-pressed="${x.id === est}">
      <div class="estilo-topo"><b>${esc(_exTr('ext.estilo.' + x.id + '.nome', x.nome))}</b><span class="estilo-tag">${esc(_exTr('ext.estilo.' + x.id + '.tag', x.tag))}</span></div>
      <small>${esc(_exTr('ext.estilo.' + x.id + '.resumo', x.resumo))}</small>
    </button>`).join('')}</div>`;
}

function seletorDesafios(atual) {
  const feitos = desafiosConcluidos();
  const totalFeitos = DESAFIOS.filter(d => feitos[d.id]).length;
  return `<div class="desafios-cab-meta"><small>${esc(_exTr('ext.desafiosMeta', 'Opcional · {feitas}/{total} medalhas conquistadas', { feitas: totalFeitos, total: DESAFIOS.length }))}</small></div>
    <div class="desafios-grid" role="group" aria-label="${esc(_exTr('ext.desafiosAria', 'Desafios de carreira'))}">
      <button type="button" class="desafio-card ${!atual ? 'on' : ''}" data-a="desafio" data-v="" aria-pressed="${!atual}">
        <div class="desafio-topo"><b>${esc(_exTr('ext.carreiraLivre', 'Carreira Livre'))}</b><span class="desafio-selo">${esc(_exTr('ext.semRestricao', 'Sem restrição'))}</span></div>
        <small>${esc(_exTr('ext.carreiraLivreDesc', 'Escolha qualquer país e construa sua história do jeito que quiser.'))}</small>
      </button>
      ${DESAFIOS.map(d => {
        const ganho = !!feitos[d.id];
        return `<button type="button" class="desafio-card ${d.id === atual ? 'on' : ''} ${ganho ? 'concluido' : ''}" data-a="desafio" data-v="${d.id}" aria-pressed="${d.id === atual}">
          <div class="desafio-topo"><b>${esc(_exTr('ext.desafio.' + d.id + '.nome', d.nome))}</b><span class="desafio-selo ${ganho ? 'ouro' : ''}">${esc(ganho ? _exTr('ext.concluido', 'Concluído') : _exTr('ext.desafioSelo', 'Desafio'))}</span></div>
          <small>${esc(_exTr('ext.desafio.' + d.id + '.desc', d.desc))}</small>
        </button>`;
      }).join('')}
    </div>`;
}

function blocoImportarSaveInicio() {
  return `<details class="painel save-import-inicio">
    <summary class="save-summary"><span class="save-summary-txt"><b>${esc(_exTr('ext.saveJaTem', 'Já tem um save?'))}</b><span class="save-summary-sub">${esc(_exTr('ext.saveImportSub', 'Importar carreira por código ou arquivo JSON'))}</span></span></summary>
    <div class="save-import-body">
      <textarea id="inp-import-save" class="save-textarea" rows="3" placeholder="${esc(_exTr('ext.savePlaceholderInicio', 'Cole aqui o código DTG1:... ou o conteúdo JSON do save'))}"></textarea>
      <div class="save-acoes">
        <button type="button" class="btn-sec" data-a="importarSave" data-v="texto">${esc(_exTr('ext.saveBtnImportarCod', 'Importar código'))}</button>
        <label class="btn-sec save-file-btn">${esc(_exTr('ext.saveBtnAbrirJson', 'Abrir arquivo JSON'))}<input type="file" id="inp-file-save" class="save-file-input" accept=".json,application/json,text/plain"></label>
      </div>
      <p class="dica save-msg" id="msg-import-save" role="alert"></p>
    </div>
  </details>`;
}

function cardIdolatriaLateral(c) {
  if (!E || !c) return '';
  garantirExtras();
  const id = E.idolatria?.[c.nome] || { pts: 0, anos: 0, titulos: 0, capitao: false, estatua: false };
  const nv = nivelIdolatria(id.pts);
  const pct = Math.min(100, Math.round((id.pts / 120) * 100));
  const est = estiloAtual();
  const desObj = E.desafio ? DESAFIOS.find(d => d.id === E.desafio) : null;
  const desGanho = desObj && E.desafiosGanhos?.includes(desObj.id);
  const atr = E.atrasoSalario && E.atrasoSalario.clube === c.nome && E.atrasoSalario.mesesRestantes > 0 ? E.atrasoSalario : null;
  const mesUn = atr ? (atr.mesesRestantes === 1 ? _exTr('ext.mes', 'mês') : _exTr('ext.meses', 'meses')) : '';
  return `<section class="card-dossie">
    <div class="card-dossie-cab"><h2>${esc(_exTr('ext.idolatriaPerfil', 'Idolatria & Perfil'))}</h2><small>${esc(_exTr('ext.estilo.' + est.id + '.nome', est.nome))}</small></div>
    <div class="idol-box">
      <div class="rep-linha"><b>${esc(_exTr('ext.idolNivel.' + nv.nivel, nv.rotulo))}</b><span>${id.pts} ${esc(_exTr('comum.pts', 'pts'))}</span></div>
      <div class="rep-barra"><span style="width:${pct}%"></span></div>
      <div class="idol-tags">
        ${id.capitao ? `<span class="idol-pill ouro">${esc(_exTr('ext.capitaoFixo', 'Capitão fixo'))}</span>` : ''}
        ${id.estatua ? `<span class="idol-pill ouro">${esc(_exTr('ext.estatuaEstadio', 'Estátua no estádio'))}</span>` : ''}
        ${!id.capitao && !id.estatua ? `<small class="dica">${esc(_exTr('ext.idolDica', 'Fique no clube e ganhe títulos para virar ídolo e aposentar sua camisa.'))}</small>` : ''}
      </div>
    </div>
    ${desObj ? `<div class="desafio-ativo-box ${desGanho ? 'ok' : ''}"><span>${esc(desGanho ? _exTr('ext.desafioConcluido', 'Desafio concluído:') : _exTr('ext.desafioAtivo', 'Desafio ativo:'))}</span><b>${esc(_exTr('ext.desafio.' + desObj.id + '.nome', desObj.nome))}</b></div>` : ''}
    ${atr ? `<div class="desafio-ativo-box"><span>${esc(_exTr('ext.salarioAtrasado', 'Salário atrasado ({n} {mes}):', { n: atr.mesesRestantes, mes: mesUn }))}</span><b>${esc(atr.jogando ? _exTr('ext.jogandoSemReceber', 'Jogando sem receber') : _exTr('ext.emGreve', 'Em greve (fora de campo)'))}</b></div>` : ''}
    ${blocoExClubesLateral()}
  </section>`;
}

function cardSaveLateral() {
  return `<section class="card-dossie">
    <div class="card-dossie-cab"><h2>${esc(_exTr('ext.savePortatil', 'Save Portátil'))}</h2><small>${esc(_exTr('ext.savePcCelular', 'PC ↔ Celular'))}</small></div>
    <div class="save-acoes">
      <button type="button" class="btn-sec" data-a="exportarSave" data-v="json">${esc(_exTr('ext.saveBaixarJson', 'Baixar JSON'))}</button>
      <button type="button" class="btn-sec" data-a="exportarSave" data-v="copiar">${esc(_exTr('ext.saveCopiarCod', 'Copiar código'))}</button>
    </div>
    <details class="save-mini-import">
      <summary>${esc(_exTr('ext.saveImportarOutro', 'Importar outro save'))}</summary>
      <div class="save-mini-body">
        <textarea id="inp-import-save" class="save-textarea" rows="2" placeholder="${esc(_exTr('ext.savePlaceholderMini', 'Cole DTG1:... ou JSON'))}"></textarea>
        <div class="save-acoes">
          <button type="button" class="btn-sec" data-a="importarSave" data-v="texto">${esc(_exTr('ext.saveCarregar', 'Carregar'))}</button>
          <label class="btn-sec save-file-btn">${esc(_exTr('ext.saveArquivo', 'Arquivo'))}<input type="file" id="inp-file-save" class="save-file-input" accept=".json,application/json,text/plain"></label>
        </div>
        <p class="dica save-msg" id="msg-import-save" role="alert"></p>
      </div>
    </details>
  </section>`;
}

function blocoRivalidadesCarreira() {
  const { carrascos, fregueses } = resumoRivalidades();
  if (!carrascos.length && !fregueses.length) return '';
  const sV = _exTr('ext.siglaV', 'V'), sE = _exTr('ext.siglaE', 'E'), sD = _exTr('ext.siglaD', 'D'), sG = _exTr('comum.colG', 'G');
  const item = (r, cls) => `<li class="rival-pill ${cls}">${escudoInline(r.nome)}<div><b>${esc(r.nome)}</b><small>${r.v}${esc(sV)} ${r.e}${esc(sE)} ${r.d}${esc(sD)}${!ehGoleiro() ? ` · ${r.gols}${esc(sG)}` : ''}</small></div></li>`;
  return `<div class="bloco-sub rivalidades-bloco">
    <h3>${esc(_exTr('ext.rivalidadesTitulo', 'Rivalidades Pessoais'))}</h3>
    <div class="rivalidades-cols">
      ${carrascos.length ? `<div><span class="sub-etiqueta">${esc(_exTr('ext.carrascoSub', 'Carrasco (vítimas favoritas)'))}</span><ul class="rival-lista">${carrascos.map(r => item(r, 'carrasco')).join('')}</ul></div>` : ''}
      ${fregueses.length ? `<div><span class="sub-etiqueta">${esc(_exTr('ext.freguesiaSub', 'Freguesia (pedra no sapato)'))}</span><ul class="rival-lista">${fregueses.map(r => item(r, 'fregues')).join('')}</ul></div>` : ''}
    </div>
  </div>`;
}

function blocoFeedSocial(feed) {
  if (!Array.isArray(feed) || !feed.length) return '';
  return `<div class="feed-social">
    <div class="feed-cab"><span class="sub-etiqueta">${esc(_exTr('ext.feedSub', 'Repercussão'))}</span><h3>${esc(_exTr('ext.feedTitulo', 'Futebol nas Redes'))}</h3></div>
    <ul class="feed-lista">${feed.map(p => `<li class="feed-post">
      <div class="feed-autor"><b>${esc(p.user)}</b><span>${esc(p.handle)}</span></div>
      <p>${esc(p.txt)}</p>
      <small>♥ ${num(p.likes)}</small>
    </li>`).join('')}</ul>
  </div>`;
}

function tagConfrontoExtra(jogo) {
  if (!jogo || jogo.k === 'sel') return '';
  const tags = [];
  if (ehExClube(jogo.adv?.nome)) tags.push(`<span class="confronto-tag ex">${esc(_exTr('ext.leiDoExTag', 'Lei do Ex'))}</span>`);
  const st = statusRivalidade(jogo.adv?.nome);
  if (st?.tipo === 'carrasco') tags.push(`<span class="confronto-tag carrasco">${esc(_exTr('ext.carrascoTag', 'Carrasco'))}</span>`);
  else if (st?.tipo === 'fregues') tags.push(`<span class="confronto-tag fregues">${esc(_exTr('ext.freguesTag', 'Freguês'))}</span>`);
  return tags.length ? `<div class="confronto-tags">${tags.join('')}</div>` : '';
}

function _fmtDinExtras(v) {
  return typeof _tempDin === 'function' ? _tempDin(v, E) : reais(v);
}

function _rotuloMoralEx(moral) {
  if (moral <= -40) return { txt: _exTr('ext.moralEx.hostil', 'Hostil'), cls: 'desce' };
  if (moral < 0) return { txt: _exTr('ext.moralEx.ressentida', 'Ressentida'), cls: 'desce' };
  if (moral >= 20) return { txt: _exTr('ext.moralEx.carinhosa', 'Carinhosa'), cls: 'sobe' };
  return { txt: _exTr('ext.moralEx.neutra', 'Neutra'), cls: 'neutro' };
}

function cardResultadoLeiDoEx() {
  const r = E?.ultimoResultadoLeiDoEx;
  if (!r) return '';
  const fmtD = (rot, val, sufixo = '') => val
    ? `<span class="lei-ex-delta ${val > 0 ? 'sobe' : 'desce'}">${esc(rot)} <b>${val > 0 ? '+' : ''}${String(val).replace('.', ',')}${sufixo}</b></span>` : '';
  const repNom = (k, fb) => (typeof tRep === 'function' ? tRep(k) : fb);
  const deltas = [
    fmtD(_exTr('ext.idolClube', 'Idolatria ({clube})', { clube: r.clubeAtual }), r.deltaIdolatriaAtual),
    fmtD(_exTr('ext.exTorcidaClube', 'Ex-torcida ({clube})', { clube: r.clubeEx }), r.deltaMoralEx),
    fmtD(repNom('mid', 'Mídia'), r.deltaMid),
    fmtD(repNom('vest', 'Vestiário'), r.deltaVest),
    fmtD(repNom('tec', 'Técnico'), r.deltaTec),
    r.custo ? `<span class="lei-ex-delta desce">${esc(_exTr('ext.doacao', 'Doação'))} <b>-${esc(_fmtDinExtras(r.custo))}</b></span>` : ''
  ].filter(Boolean).join('');
  const statusFaixa = r.reconciliou
    ? `<div class="lei-ex-status ok"><b>${esc(_exTr('ext.portasReabertas', 'Portas reabertas no {clube}!', { clube: r.clubeEx }))}</b><span>${esc(_exTr('ext.portasReabertasDesc', 'A torcida retirou o veto e o clube pode voltar a te procurar no mercado.'))}</span></div>`
    : r.vetado
      ? `<div class="lei-ex-status veto"><b>${esc(_exTr('ext.retornoVetadoProg', 'Retorno ao {clube} vetado · Reconquista {pts}/{meta}', { clube: r.clubeEx, pts: r.pontosReconquista, meta: r.metaReconquista }))}</b><span>${esc(_exTr('ext.retornoVetadoDesc', 'Para voltar ao clube, reconquiste a torcida na barra lateral, no mercado ou não comemore ao marcar contra eles.'))}</span></div>`
      : '';
  return `<div class="lei-ex-res ${r.reconciliou ? 'ok' : r.vetado ? 'veto' : ''}" role="status">
    <div class="lei-ex-res-topo">
      <div><span class="sub-etiqueta">${esc(r.tipo === 'reconquista' ? _exTr('ext.reconquistaTorcida', 'Reconquista da Torcida') : _exTr('ext.repercussaoLeiEx', 'Repercussão da Lei do Ex'))}</span><strong>${esc(r.titulo)}</strong></div>
      <button type="button" class="lei-ex-fechar" data-a="fecharLeiEx" aria-label="${esc(_exTr('ext.fecharResumo', 'Fechar resumo'))}">×</button>
    </div>
    <div class="lei-ex-reacoes">
      <div class="lei-ex-lado"><b>${escudoInline(r.clubeAtual, 'mini')} ${esc(_exTr('ext.torcidaAtualClube', 'Torcida atual ({clube})', { clube: r.clubeAtual }))}</b><p>${esc(r.torcidaAtualReacao)}</p></div>
      <div class="lei-ex-lado"><b>${escudoInline(r.clubeEx, 'mini')} ${esc(_exTr('ext.exTorcidaClube', 'Ex-torcida ({clube})', { clube: r.clubeEx }))}</b><p>${esc(r.torcidaExReacao)}</p></div>
    </div>
    ${deltas ? `<div class="lei-ex-deltas">${deltas}</div>` : ''}
    ${statusFaixa}
  </div>`;
}

function bannerLeiDoEx() {
  const pend = E?.leiDoExPendente;
  if (!pend) return cardResultadoLeiDoEx();
  const rel = typeof obterRelacaoExClube === 'function' ? obterRelacaoExClube(pend.clube, false) : null;
  const vetado = !!rel?.vetado;
  const golsTxt = typeof tPlural === 'function' ? tPlural(pend.gols, 'comum.gol', 'comum.gols') : plural(pend.gols, 'gol', 'gols');
  return `<div class="lei-ex-box">
    <div class="lei-ex-cab">
      <span class="sub-etiqueta">${esc(_exTr('ext.leiExAcao', 'Lei do Ex em ação!'))}</span>
      ${vetado ? `<span class="ex-badge veto">${esc(_exTr('ext.retornoVetadoCurto', 'Retorno vetado · {pts}/{meta}', { pts: rel.pontosReconquista, meta: rel.metaReconquista }))}</span>` : ''}
    </div>
    <p>${_exTr('ext.leiExPergunta', 'Você marcou {gols} contra seu ex-clube, o {clube}. Como você reage?', { gols: `<b>${esc(golsTxt)}</b>`, clube: `<b>${esc(pend.clube)}</b>` })}</p>
    <div class="lei-ex-opcoes">
      <button type="button" class="lei-ex-btn provocar" data-a="leiDoEx" data-v="comemorar">
        <b>${esc(_exTr('ext.leiExProvocar', 'Comemorar provocando'))}</b><small>${esc(_exTr('ext.leiExProvocarDesc', 'Corre para a arquibancada, vibra forte e aponta para o escudo.'))}</small>
      </button>
      <button type="button" class="lei-ex-btn contido" data-a="leiDoEx" data-v="contido">
        <b>${esc(_exTr('ext.leiExContido', 'Comemoração contida'))}</b><small>${esc(_exTr('ext.leiExContidoDesc', 'Apenas abraça os companheiros e volta rápido para o meio-campo.'))}</small>
      </button>
      <button type="button" class="lei-ex-btn respeito" data-a="leiDoEx" data-v="respeito">
        <b>${esc(_exTr('ext.leiExRespeito', 'Levantar as mãos (respeito)'))}</b><small>${esc(_exTr('ext.leiExRespeitoDesc', 'Não comemora e ergue as mãos em sinal de respeito ao ex-clube.'))}</small>
      </button>
    </div>
  </div>`;
}

function blocoReconquistaEx(lista, { compacto = false } = {}) {
  if (!Array.isArray(lista) || !lista.length) return '';
  const custoDoa = typeof custoReconquistaDoacao === 'function' ? custoReconquistaDoacao() : 40000;
  const temSaldo = (E?.j?.fortuna || 0) >= custoDoa;
  return `<div class="ex-vetados-lista ${compacto ? 'compacto' : ''}">${lista.map(r => {
    const pct = Math.min(100, Math.round((r.pontosReconquista / r.metaReconquista) * 100));
    const emCooldown = r.cooldownAno === E?.ano;
    const moralInfo = _rotuloMoralEx(r.moral);
    const dis = emCooldown ? 'disabled' : '';
    const disDoa = emCooldown || !temSaldo ? 'disabled' : '';
    return `<article class="ex-vetado-card">
      <div class="ex-vetado-topo">
        <div class="ex-vetado-clube">${escudoInline(r.nome, 'mini')}<div><b>${esc(r.nome)}</b><small>${esc(r.motivo || _exTr('ext.motivoHostilFallback', 'Torcida hostil após provocação'))}</small></div></div>
        <span class="ex-badge veto">${esc(_exTr('ext.vetadoCurto', 'Vetado · {pts}/{meta}', { pts: r.pontosReconquista, meta: r.metaReconquista }))}</span>
      </div>
      <div class="ex-vetado-prog">
        <div class="rep-linha"><span>${esc(_exTr('ext.reconquistaTorcida', 'Reconquista da torcida'))}</span><span class="ex-moral ${moralInfo.cls}">${esc(_exTr('ext.climaMoral', 'Clima: {txt} ({moral})', { txt: moralInfo.txt, moral: r.moral }))}</span></div>
        <div class="rep-barra"><span style="width:${pct}%"></span></div>
      </div>
      ${emCooldown
        ? `<p class="dica ex-cooldown-msg">${esc(_exTr('ext.cooldownMsg', 'Ação anual já realizada em {ano}. Você também avança (+2) se marcar e não comemorar contra o {clube}.', { ano: E.ano, clube: r.nome }))}</p>`
        : `<div class="ex-recon-acoes">
            <button type="button" class="ex-recon-btn" data-a="reconquistarEx" data-v="desculpas" data-clube="${esc(r.nome)}" ${dis}><b>${esc(_exTr('ext.pedirDesculpas', 'Pedir desculpas'))}</b><small>${esc(_exTr('ext.pedirDesculpasDesc', '+1 reconquista · -idolatria atual/mídia'))}</small></button>
            <button type="button" class="ex-recon-btn" data-a="reconquistarEx" data-v="doacao" data-clube="${esc(r.nome)}" ${disDoa}><b>${esc(_exTr('ext.doarBase', 'Doar p/ base ({valor})', { valor: _fmtDinExtras(custoDoa) }))}</b><small>${esc(temSaldo ? _exTr('ext.doarBaseDesc', '+2 reconquista · sem atrito atual') : _exTr('ext.caixaInsuficiente', 'Caixa insuficiente'))}</small></button>
            <button type="button" class="ex-recon-btn" data-a="reconquistarEx" data-v="elogio" data-clube="${esc(r.nome)}" ${dis}><b>${esc(_exTr('ext.elogiarImprensa', 'Elogiar na imprensa'))}</b><small>${esc(_exTr('ext.elogiarImprensaDesc', '+1 reconquista · -idolatria/técnico'))}</small></button>
          </div>`}
    </article>`;
  }).join('')}</div>`;
}

function blocoExClubesLateral() {
  if (typeof listarRelacoesExClubes !== 'function') return '';
  const rels = listarRelacoesExClubes();
  if (!rels.length) return '';
  const vetados = rels.filter(r => r.vetado);
  const outros = rels.filter(r => !r.vetado).slice(0, 3);
  return `<div class="ex-rel-lateral">
    <div class="ex-rel-cab"><span>${esc(_exTr('ext.exClubes', 'Ex-Clubes'))}</span>${vetados.length ? `<span class="ex-badge veto">${vetados.length} ${esc(vetados.length === 1 ? _exTr('ext.vetadoSing', 'vetado') : _exTr('ext.vetadoPlur', 'vetados'))}</span>` : ''}</div>
    ${vetados.length ? blocoReconquistaEx(vetados, { compacto: true }) : ''}
    ${outros.length ? `<ul class="ex-rel-resumo">${outros.map(r => {
      const m = _rotuloMoralEx(r.moral);
      return `<li><span>${escudoInline(r.nome, 'mini')} ${esc(r.nome)}</span><span class="ex-moral ${m.cls}">${esc(m.txt)} (${r.moral > 0 ? '+' : ''}${r.moral})</span></li>`;
    }).join('')}</ul>` : ''}
  </div>`;
}

function blocoExClubesMercado() {
  const vetados = typeof listarExClubesVetados === 'function' ? listarExClubesVetados() : [];
  const cardRes = E?.ultimoResultadoLeiDoEx?.tipo === 'reconquista' ? cardResultadoLeiDoEx() : '';
  if (!vetados.length && !cardRes) return '';
  return `<div class="bloco-sub ex-vetados-bloco">
    ${cardRes}
    ${vetados.length ? `<h3>${esc(_exTr('ext.exClubesVetadosTitulo', 'Ex-clubes com torcida hostil (retorno vetado)'))}</h3>
    <p class="dica">${esc(_exTr('ext.exClubesVetadosDesc', 'Esses clubes não enviam propostas enquanto a torcida estiver contra você. Reconquiste a arquibancada para reabrir as portas.'))}</p>
    ${blocoReconquistaEx(vetados)}` : ''}
  </div>`;
}

function blocoHonrariasFim() {
  finalizarIdolatriaCarreira();
  avaliarDesafiosCarreira(true);
  const camisas = camisasAposentadas();
  const desGanhos = (E.desafiosGanhos || []).map(id => DESAFIOS.find(d => d.id === id)).filter(Boolean);
  if (!camisas.length && !desGanhos.length) return '';
  return `<div class="bloco-sub honrarias-fim">
    ${camisas.length ? `<h3>${esc(_exTr('ext.honrariasCamisaTitulo', 'Camisa Aposentada & Estátua'))}</h3><ul class="marcos-lista">${camisas.map(x => `<li><span class="marco-ano">#${x.numero}</span><b>${escudoInline(x.clube)} ${esc(_exTr('ext.camisaAposentadaLinha', '{clube} aposentou sua camisa nº {num}', { clube: x.clube, num: x.numero }))}</b><span class="badge-ouro">${esc(_exTr('ext.anosTacas', '{anos} anos · {titulos} taças', { anos: x.anos, titulos: x.titulos }))}</span></li>`).join('')}</ul>` : ''}
    ${desGanhos.length ? `<h3 style="margin-top:1rem">${esc(_exTr('ext.honrariasDesafiosTitulo', 'Medalhas de Desafio Conquistadas'))}</h3><div class="clubes-carreira">${desGanhos.map(d => `<span class="clube-pill desafio-pill"><b>${esc(_exTr('ext.desafio.' + d.id + '.nome', d.nome))}</b></span>`).join('')}</div>` : ''}
  </div>`;
}

// ---------- ações ----------
ACOES.estilo = (v, b) => {
  criacao.estilo = normalizarEstilo(v);
  marcar('.estilo-card', b);
  const p = document.getElementById('previa');
  if (p) p.innerHTML = cardPrevia();
};

ACOES.desafio = (v, b) => {
  criacao.desafio = v || null;
  marcar('.desafio-card', b);
  const desObj = DESAFIOS.find(d => d.id === criacao.desafio);
  if (desObj?.pais) {
    criacao.pais = desObj.pais;
    const btnPais = app.querySelector(`.pais[data-v="${desObj.pais}"]`);
    if (btnPais) marcar('.pais', btnPais);
  }
  const p = document.getElementById('previa');
  if (p) p.innerHTML = cardPrevia();
};

ACOES.leiDoEx = v => {
  const msg = resolverLeiDoEx(v);
  if (msg) aviso = msg;
  salvar();
  desenhar(false);
};

ACOES.fecharLeiEx = () => {
  fecharResultadoLeiDoEx();
  salvar();
  desenhar(false);
};

ACOES.reconquistarEx = (v, b) => {
  const clubeNome = b?.dataset?.clube || '';
  const res = executarReconquistaEx(clubeNome, v);
  if (res?.msg) aviso = res.msg;
  salvar();
  desenhar(false);
};

ACOES.exportarSave = v => {
  if (v === 'json') {
    const blob = new Blob([exportarSaveJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `do-terrao-a-gloria-${(E?.j?.nome || 'save').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    aviso = _exTr('ext.saveBaixado', 'Arquivo de save baixado!');
    desenhar(false);
    return;
  }
  const cod = exportarSaveCodigo();
  const promptTxt = _exTr('ext.savePromptCopiar', 'Copie seu código de save:');
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(cod).then(() => { aviso = _exTr('ext.saveCopiado', 'Código do save copiado para a área de transferência!'); desenhar(false); })
      .catch(() => { prompt(promptTxt, cod); });
  } else {
    prompt(promptTxt, cod);
  }
};

function mostrarErroImportSave(msg) {
  const m = document.getElementById('msg-import-save');
  if (!m) return false;
  m.textContent = msg || '';
  m.classList.toggle('erro', !!msg);
  return true;
}

ACOES.importarSave = () => {
  const inp = document.getElementById('inp-import-save');
  const res = importarSaveTexto(inp?.value || '');
  if (!res.ok) {
    if (!mostrarErroImportSave(res.erro)) { aviso = res.erro; desenhar(false); }
    return;
  }
  mostrarErroImportSave('');
  aba = 'temporada';
  aviso = _exTr('ext.saveCarregado', 'Save carregado: {nome} ({ano})!', { nome: res.nome, ano: res.ano });
  desenhar();
};

document.addEventListener('change', ev => {
  if (ev.target?.id !== 'inp-file-save') return;
  const file = ev.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    ev.target.value = '';
    const res = importarSaveTexto(reader.result);
    if (!res.ok) {
      if (!mostrarErroImportSave(res.erro)) { aviso = res.erro; desenhar(false); }
      return;
    }
    mostrarErroImportSave('');
    aba = 'temporada';
    aviso = _exTr('ext.saveImportado', 'Save importado: {nome} ({ano})!', { nome: res.nome, ano: res.ano });
    desenhar();
  };
  reader.readAsText(file);
});
