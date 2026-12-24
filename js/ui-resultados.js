// ===== TELAS: RESULTADOS, HISTÓRICO, TROFÉUS & FIM DE CARREIRA =====
// ---------- ajudantes locais de i18n e formatação ----------
function _resInterp(texto, vars) {
  if (!vars || typeof texto !== 'string') return texto;
  return texto.replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`));
}
function _resTr(chave, fallback, vars) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  return _resInterp(fallback || chave, vars);
}
function _resPl(n, chSing, chPlur, fbSing, fbPlur) {
  const v = Number(n) || 0;
  if (typeof tPlural === 'function' && typeof t === 'function') {
    const ch = Math.abs(v) === 1 ? chSing : chPlur;
    if (t(ch) !== ch) return tPlural(v, chSing, chPlur);
  }
  return plural(v, fbSing, fbPlur);
}
function _resDin(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorComEstimativa === 'function') {
    return formatarValorComEstimativa(v, paisOuEstado, opcoes).texto;
  }
  if (typeof formatarMoeda === 'function') return formatarMoeda(v, paisOuEstado, opcoes);
  return opcoes?.sinal ? reaisSinal(v) : reais(v);
}
function _resDinHtml(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorComEstimativaHtml === 'function') {
    return formatarValorComEstimativaHtml(v, paisOuEstado, opcoes);
  }
  return esc(_resDin(v, paisOuEstado, opcoes));
}
function _resValMercTxt(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorMercado === 'function') return formatarValorMercado(v, paisOuEstado, opcoes);
  return euros(v);
}
function _resValMercHtml(v, paisOuEstado = E, opcoes) {
  if (typeof formatarValorMercadoHtml === 'function') return formatarValorMercadoHtml(v, paisOuEstado, opcoes);
  return esc(_resValMercTxt(v, paisOuEstado, opcoes));
}
function _resPaisClube(nomeClube, fallback) {
  if (nomeClube && E?.clubes) {
    const c = Object.values(E.clubes).find(x => x && x.nome === nomeClube);
    if (c?.pais) return c.pais;
  }
  return fallback || E;
}
function _resSelecaoAtual(reg) {
  if (reg?.sel?.selecaoId) {
    const base = typeof lerSelecao === 'function' ? lerSelecao(reg.sel.selecaoId) : null;
    return {
      id: reg.sel.selecaoId,
      nome: reg.sel.selecaoNome || base?.nome || reg.sel.selecaoId,
      conf: reg.sel.selecaoConf || base?.conf || '',
      bandeira: reg.sel.bandeira || base?.bandeira || ''
    };
  }
  if (reg?.nacionalidade && typeof lerSelecao === 'function') return lerSelecao(reg.nacionalidade);
  if (typeof selecaoJogador === 'function') return selecaoJogador(E);
  const cod = typeof nacionalidadeJogador === 'function'
    ? nacionalidadeJogador(E)
    : (E?.nacionalidade || E?.j?.nac || 'BRA');
  return typeof lerSelecao === 'function' ? lerSelecao(cod) : { id: cod, nome: cod, bandeira: '' };
}
function _resBandeiraSelecao(selObj) {
  const id = typeof selObj === 'string' ? selObj : selObj?.id;
  if (id && typeof SELECOES !== 'undefined' && SELECOES[id] && typeof bandeira === 'function') {
    return bandeira(id);
  }
  return typeof selObj === 'object' && selObj?.bandeira ? `<span>${esc(selObj.bandeira)}</span>` : '';
}
function _resOvrFaixa(o) {
  if (typeof ovrFaixaPes === 'function') return ovrFaixaPes(o);
  const v = Number(o) || 0;
  return v >= 95 ? 'vermelho' : v >= 90 ? 'laranja' : v >= 80 ? 'amarelo' : v >= 75 ? 'verde' : 'base';
}
function _resOvrCls(o) {
  return typeof ovrClassePes === 'function' ? ovrClassePes(o) : `ovr-pes-${_resOvrFaixa(o)}`;
}
function _resNum(n) {
  return typeof formatarNumero === 'function' ? formatarNumero(n) : num(n);
}
function _resNota(n) {
  if (!n) return '-';
  if (typeof obterInfoIdioma === 'function') {
    try {
      const info = obterInfoIdioma();
      return Number(n).toLocaleString(info.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    } catch { /* fallback abaixo */ }
  }
  return nota1(n);
}
function _resComp(nome) {
  if (!nome) return '';
  if (typeof tCompeticao !== 'function') return nome;
  const m = String(nome).match(/^(.+?)\s+\(([^)]+)\)$/);
  if (m && tCompeticao(nome) === nome) {
    const baseTr = tCompeticao(m[1]);
    if (baseTr !== m[1]) return `${baseTr} (${m[2]})`;
  }
  return tCompeticao(nome);
}
function _resFase(fase) {
  if (!fase) return '';
  return typeof tFase === 'function' ? tFase(fase) : fase;
}
function _resPapel(papel) {
  return typeof tPapel === 'function' ? tPapel(papel) : papel;
}
function _resPais(codOuNome) {
  if (!codOuNome) return '';
  return typeof tPais === 'function' ? tPais(codOuNome) : codOuNome;
}
function _resPos(pos) {
  return typeof tPosicao === 'function' ? tPosicao(pos) : (POSICOES[pos]?.nome || pos);
}
function _resLegado(titulo) {
  return typeof tLegado === 'function' ? tLegado(titulo) : titulo;
}
function _resNivel(k, val) {
  return typeof tNivel === 'function' ? tNivel(k, val) : NIVEIS[k][Math.min(4, Math.floor(val / 20))];
}
function _resSem(m) {
  if (m === 1) return _resTr('comum.semestre1', '1º Semestre');
  if (m === 2) return _resTr('comum.semestre2', '2º Semestre');
  return _resTr('comum.semestreN', '{n}º Semestre', { n: m });
}
function _resColunas() {
  return ehGoleiro()
    ? [
        ['jogos', _resTr('comum.colJ', 'J'), _resTr('comum.jogos', 'jogos')],
        ['def', _resTr('comum.colDef', 'Def'), _resTr('comum.defesas', 'defesas')],
        ['sg', _resTr('comum.colSG', 'SG'), _resTr('comum.semSofrerGol', 'sem sofrer gol')],
        ['sofridos', _resTr('comum.colGS', 'GS'), _resTr('comum.golsSofridos', 'gols sofridos')]
      ]
    : [
        ['jogos', _resTr('comum.colJ', 'J'), _resTr('comum.jogos', 'jogos')],
        ['gols', _resTr('comum.colG', 'G'), _resTr('comum.gols', 'gols')],
        ['ass', _resTr('comum.colA', 'A'), _resTr('comum.assistencias', 'assistências')],
        ['des', _resTr('comum.colD', 'D'), _resTr('comum.desarmes', 'desarmes')]
      ];
}
function _resLegenda() {
  return `<p class="dica">${_resColunas().map(k => `<b>${esc(k[1])}</b>: ${esc(k[2])}`).join(' · ')}</p>`;
}
function _resEstante(l) {
  return `<div class="estante">${l.map(item => `<figure class="trofeu-card">
    ${item.anos && item.anos.length > 1 ? `<span class="vezes" aria-label="${esc(_resTr('trofeus.vezesAria', '{n} títulos', { n: item.anos.length }))}">${item.anos.length}x</span>` : ''}
    <div class="trofeu-palco">${trofeu(item.nome, item.forma, item.anos ? (item.anos.length > 1 ? item.anos.length + 'x' : String(item.anos[0]).slice(0, 4)) : item.ano)}</div>
    <figcaption><strong>${esc(_resComp(item.nome))}</strong><small>${esc(item.anos ? item.anos.join(' · ') : (item.onde || ''))}</small></figcaption>
  </figure>`).join('')}</div>`;
}
function _resRelatoImprevisto(im) {
  if (!im) return '';
  let relato = String(im.descricao || im.texto || '').trim();
  if (!relato) return '';
  if (im.desfecho) {
    const df = String(im.desfecho).trim();
    if (df && relato.endsWith(df)) relato = relato.slice(0, relato.length - df.length).trim();
  }
  if (im.motivo) {
    const mt = String(im.motivo).trim();
    if (mt) {
      const pref = `Motivo apurado: ${mt}`;
      if (relato.includes(pref)) relato = relato.replace(pref, '').replace(/\s{2,}/g, ' ').trim();
      else if (relato === mt) relato = '';
    }
  }
  return relato;
}
function _resImprevistoDetalhesHtml(im, paisRef = E, fallbackTexto = '') {
  if (!im) return '';
  const ehMedico = im.tipo === 'doenca' || im.tipo === 'infarto';
  const rotuloDiag = ehMedico
    ? _resTr('imprevisto.diagnostico', 'Diagnóstico')
    : _resTr('imprevisto.ocorrencia', 'Ocorrência');
  const cabItens = [];
  if (im.afastamento) {
    cabItens.push(`<span><b>${esc(_resTr('imprevisto.afastamento', 'Afastamento'))}:</b> ${esc(im.afastamento)}</span>`);
  }
  if (im.impactoFinanceiro != null && Number(im.impactoFinanceiro) > 0) {
    cabItens.push(`<span><b>${esc(_resTr('imprevisto.impactoFinanceiro', 'Impacto financeiro'))}:</b> ${_resDinHtml(-Math.abs(im.impactoFinanceiro), paisRef, { sinal: true })}</span>`);
  }
  const relato = _resRelatoImprevisto(im) || fallbackTexto;
  return `${cabItens.length ? `<div class="imprevisto-cabecalho-detalhe">${cabItens.join('')}</div>` : ''}
    ${im.nomeReal ? `<div class="imprevisto-diagnostico"><strong>${esc(rotuloDiag)}:</strong> ${esc(im.nomeReal)}</div>` : ''}
    ${im.motivo ? `<div class="imprevisto-motivo"><strong>${esc(_resTr('imprevisto.motivoContexto', 'Motivo / Contexto'))}:</strong> ${esc(im.motivo)}</div>` : ''}
    ${relato ? `<p>${esc(relato)}</p>` : ''}
    ${im.desfecho ? `<div class="imprevisto-desfecho"><strong>${esc(_resTr('imprevisto.desfecho', 'Desfecho'))}:</strong> ${esc(im.desfecho)}</div>` : ''}`;
}
function _resImprevistos(lista, paisRef = E) {
  if (!lista || !lista.length) return '';
  const meta = {
    doenca: _resTr('imprevisto.doencaRotulo', 'Saúde · Doença rara'),
    infarto: _resTr('imprevisto.infartoRotulo', 'Emergência em campo'),
    assalto: _resTr('imprevisto.assaltoRotulo', 'Segurança · Assalto'),
    sequestro: _resTr('imprevisto.sequestroRotulo', 'Segurança · Sequestro'),
    banido: _resTr('fim.banidoTitulo', 'Banido do futebol')
  };
  const gravTxt = {
    fatal: _resTr('imprevisto.gravFatal', 'Fatal'),
    alta: _resTr('imprevisto.gravAlta', 'Grave'),
    media: _resTr('imprevisto.gravMedia', 'Alerta')
  };
  return `<div class="imprevistos-lista" role="region" aria-label="${esc(_resTr('imprevisto.ariaLista', 'Imprevistos dramáticos'))}">${lista.map(im => {
    const tipo = meta[im.tipo] ? im.tipo : 'doenca';
    const tipoCls = tipo === 'banido' ? 'infarto' : tipo;
    const grav = (im.fatal || im.falecido) ? 'fatal' : (['fatal', 'alta', 'media'].includes(im.gravidade) ? im.gravidade : 'alta');
    return `<article class="imprevisto-card imp-tipo-${tipoCls} imp-grav-${grav}">
      <div class="imprevisto-topo">
        <span class="imprevisto-badge">${esc(meta[tipo])}</span>
        <div class="imprevisto-meta">
          ${im.semestre ? `<span class="imprevisto-sem">${esc(_resSem(im.semestre))}</span>` : ''}
          <span class="imprevisto-grav">${esc(gravTxt[grav])}</span>
        </div>
      </div>
      <h3>${esc(im.titulo || im.nomeReal || meta[tipo])}</h3>
      ${_resImprevistoDetalhesHtml(im, paisRef)}
    </article>`;
  }).join('')}</div>`;
}
function _resImprevistoCurto(im) {
  if (im?.nomeReal) return im.nomeReal;
  const mapa = {
    doenca: ['imprevisto.doencaCurto', 'Doença rara'],
    infarto: ['imprevisto.infartoCurto', 'Infarto em campo'],
    assalto: ['imprevisto.assaltoCurto', 'Assalto'],
    sequestro: ['imprevisto.sequestroCurto', 'Sequestro'],
    banido: ['fim.banidoTitulo', 'Banido do futebol']
  };
  const par = mapa[im?.tipo];
  return par ? _resTr(par[0], par[1]) : (im?.titulo || '');
}
function _resMarcoNome(m) {
  if (!m) return '';
  if (typeof CATALOGO_FINANCAS !== 'undefined' && typeof tFinanca === 'function') {
    const item = CATALOGO_FINANCAS.find(x => x.id === m.id || x.nome === m.nome);
    if (item) return tFinanca(item).nome || m.nome;
  }
  return m.nome || '';
}

function iconeAdversario(l) {
  if (l.sel) {
    const id = l.perdeuParaId || Object.keys(SELECOES).find(k => lerSelecao(k).nome === l.perdeuPara);
    return id && SELECOES[id] ? bandeira(id) : '';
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
  const nTimes = h.tabela.length, jogosLiga = h.jogosTabela || (ligaObj ? ligaObj.jogos : 0);
  const nSobe = pPais.sobe && divIdx > 0 ? Math.min(pPais.sobe, Math.floor(nTimes / 3)) : 0;
  const nCai = pPais.sobe && divIdx + 1 < pPais.ligas.length ? Math.min(pPais.sobe, Math.floor(pPais.ligas[divIdx + 1].clubes.length / 3)) : 0;
  const [vA, vB, vC] = divIdx === 0 ? pPais.vagas : [0, 0, 0];

  const zonaClasse = pos => {
    if (pos === 1) return 'z-camp';
    if (divIdx === 0 && pos <= vA) return 'z-contiA';
    if (divIdx === 0 && pos <= vA + vB) return 'z-contiB';
    if (divIdx === 0 && vC && pos <= vA + vB + vC) return 'z-contiC';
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
  const temNotas = !!(h.lesao || h.sel?.convocado || h.sel?.base || mostrarNotaBdoLegado || h.voltou);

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

    ${blocoFinancasTemporada(h.financas)}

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
    </ul>` : ''}

    <details class="sanfona">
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
              ${h.tabela.map((l, idx) => {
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
          <span><i class="lg-camp"></i>${esc(_resTr('resultado.campeao', 'Campeão'))}</span>
          ${divIdx === 0 && vA && CONTINENTAIS[pPais.conf]?.A ? `<span><i class="lg-sobe"></i>${esc(_resComp(CONTINENTAIS[pPais.conf].A))}</span>` : ''}
          ${divIdx === 0 && vB && CONTINENTAIS[pPais.conf]?.B ? `<span><i class="lg-contiB"></i>${esc(_resComp(CONTINENTAIS[pPais.conf].B))}</span>` : ''}
          ${divIdx === 0 && vC && CONTINENTAIS[pPais.conf]?.C ? `<span><i class="lg-contiC"></i>${esc(_resComp(CONTINENTAIS[pPais.conf].C))}</span>` : ''}
          ${nSobe ? `<span><i class="lg-sobe"></i>${esc(_resTr('resultado.acesso', 'Acesso'))}</span>` : ''}
          ${nCai ? `<span><i class="lg-cai"></i>${esc(_resTr('resultado.rebaixamento', 'Rebaixamento'))}</span>` : ''}
        </div>
      </div>
    </details>
  </section>`;
}

// ---------- histórico e troféus ----------
function abaCarreira() {
  if (!E.hist.length) {
    return `<section class="painel-jogo vazio"><h2>${esc(_resTr('carreira.recemIniciada', 'Carreira recém-iniciada'))}</h2><p class="lead-txt">${esc(_resTr('carreira.recemIniciadaDesc', 'Jogue sua primeira temporada para desbloquear estatísticas, gráfico de evolução e linha do tempo.'))}</p></section>`;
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
          ${[...E.hist].reverse().map(h => `<tr>
            <td><b>${temporada(h.ano, h.pais)}</b><small>${esc(_resPl(h.idade, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</small></td>
            <td>
              <span class="clube-linha">${escudoInline(h.clube)}<b>${esc(h.clube)}</b>${h.titulos.length ? `<span class="mini-tacas">${h.titulos.length} ★</span>` : ''}</span>
              <small>${h.pos}º · ${esc(_resComp(h.liga))}${h.emprestimo ? ` · ${esc(_resTr('carreira.emprestado', 'emprestado'))}` : ''}${h.clubeMeio ? ` · ${esc(_resTr('resultado.sem1Curto', '1º sem: {clube}', { clube: h.clubeMeio.deNome }))} → ${esc(h.clubeMeio.paraNome)}` : ''}${h.saida ? ` · → ${esc(h.saida.para)}${h.saida.taxa ? ' (' + _resValMercHtml(h.saida.taxa, _resPaisClube(h.saida.para, h.pais)) + ')' : ''}` : ''}</small>
              ${(h.clubeMeio || (h.imprevistos && h.imprevistos.length)) ? `<div class="hist-tags">${h.clubeMeio ? `<span class="hist-tag hist-tag-meio">${esc(_resTr('carreira.doisClubesNoAno', '2 clubes no ano'))}</span>` : ''}${(h.imprevistos || []).map(im => `<span class="hist-tag hist-tag-imp" title="${esc(im.titulo || im.nomeReal || '')}">${esc(_resImprevistoCurto(im))}</span>`).join('')}</div>` : ''}
            </td>
            <td data-l="${esc(_resTr('comum.ovr', 'OVR'))}"><span class="ovr-mini ${_resOvrCls(h.ovr)}" data-ovr-faixa="${_resOvrFaixa(h.ovr)}">${h.ovr}</span></td>
            ${cs.map(k => `<td data-l="${esc(k[1])}">${_resNum(h.t[k[0]])}</td>`).join('')}
            <td data-l="${esc(_resTr('comum.nota', 'Nota'))}"><span class="nota-pill ${notaClasse(h.nota)}">${_resNota(h.nota)}</span></td>
          </tr>`).join('')}
        </tbody>
        <tfoot>
          <tr><td colspan="3">${esc(_resTr('carreira.totalClubes', 'Total em Clubes'))}</td>${cs.map(k => `<td data-l="${esc(k[1])}">${_resNum(tot[k[0]])}</td>`).join('')}<td></td></tr>
          <tr><td colspan="3"><span class="clube-linha">${_resBandeiraSelecao(selJog)} ${esc(_resTr('carreira.selecao', 'Seleção ({pais})', { pais: selNome }))}</span></td><td data-l="${esc(_resTr('comum.colJ', 'J'))}">${_resNum(s.jogosSel)}</td>${ehGoleiro() ? '<td colspan="4"></td>' : `<td data-l="${esc(_resTr('comum.colG', 'G'))}">${_resNum(s.golsSel)}</td><td data-l="${esc(_resTr('comum.colA', 'A'))}">${_resNum(s.assSel)}</td><td colspan="2"></td>`}</tr>
        </tfoot>
      </table>
    </div>
    ${_resLegenda()}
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
    <div class="secao-topo"><div><span class="sub-etiqueta">${esc(sub)}</span><h2>${esc(nome)}</h2></div><span class="badge-ouro">${lista.reduce((s, x) => s + x.anos.length, 0)}</span></div>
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
        <p class="final-sub">${_resBandeiraSelecao(selJog)} <b>${esc(selNome)}</b> · ${esc(_resPos(E.j.pos))} · ${esc(_resPl(E.hist.length, 'comum.temporada', 'comum.temporadas', 'temporada', 'temporadas'))} · ${esc(_resTr('hub.patrimonioTotal', 'Patrimônio total'))}: ${_resDinHtml(l.patrimonioTotal, E)}</p>
      </div>
      <div class="heroi-camisa">${camisa(c, E.j.nome, NUMERO[E.j.pos])}</div>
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

E = carregar();
desenhar();
