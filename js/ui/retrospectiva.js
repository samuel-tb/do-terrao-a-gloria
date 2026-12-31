// ===== TELAS: RETROSPECTIVA DA TEMPORADA (RESUMO + JOGO A JOGO) =====
// Expõe blocoRetrospectivaTemporada, abrirModalRetrospectiva e fecharModalRetrospectiva.

const _retroEstado = {};
const _retroDadosEscopo = {};
let _retroModalEscFn = null;

if (typeof DICIONARIO !== 'undefined') {
  const txtPt = {
    'retro.titulo': 'Retrospectiva da Temporada', 'retro.tituloSem1': 'Retrospectiva do 1º Semestre',
    'retro.tituloSem2': 'Retrospectiva do 2º Semestre', 'retro.tituloAtual': 'Jogos da Temporada até aqui',
    'retro.jogosCount': '{n} jogos', 'retro.todos': 'Todas ({n})', 'retro.semTodos': 'Ano todo',
    'retro.vitorias': 'Vitórias', 'retro.empates': 'Empates', 'retro.derrotas': 'Derrotas',
    'retro.aprov': 'Aproveitamento', 'retro.atuou': 'Atuou', 'retro.titularCurto': 'Titular',
    'retro.reservaCurto': 'Entrou', 'retro.destaque': 'Jogo destaque', 'retro.verTodos': 'Ver retrospectiva ({n})',
    'retro.verJogos': 'Jogos ({n})', 'retro.fechar': 'Fechar', 'retro.ordemCron': '1º → último',
    'retro.ordemRec': 'Mais recentes', 'retro.semJogosFiltro': 'Nenhuma partida encontrada para este filtro.',
    'retro.ultimoTitulo': 'Última partida disputada', 'retro.fimSem1Titulo': 'Fim do 1º Semestre',
    'retro.fimTempTitulo': 'Fim da Temporada', 'retro.btnIrMeio': 'Fechar 1º semestre e ver resumo',
    'retro.btnIrResultado': 'Encerrar e ver resultado da temporada', 'retro.defesas': '{n} defesa(s)',
    'retro.sofridos': '{n} sofrido(s)', 'retro.desarmes': '{n} desarme(s)', 'retro.leiDoEx': 'Lei do Ex'
  };
  const txtEn = {
    'retro.titulo': 'Season Recap', 'retro.tituloSem1': '1st Half Recap',
    'retro.tituloSem2': '2nd Half Recap', 'retro.tituloAtual': 'Season Matches So Far',
    'retro.jogosCount': '{n} matches', 'retro.todos': 'All ({n})', 'retro.semTodos': 'Full season',
    'retro.vitorias': 'Wins', 'retro.empates': 'Draws', 'retro.derrotas': 'Losses',
    'retro.aprov': 'Win rate', 'retro.atuou': 'Played', 'retro.titularCurto': 'Starter',
    'retro.reservaCurto': 'Subbed in', 'retro.destaque': 'Best match', 'retro.verTodos': 'View recap ({n})',
    'retro.verJogos': 'Matches ({n})', 'retro.fechar': 'Close', 'retro.ordemCron': '1st → last',
    'retro.ordemRec': 'Most recent', 'retro.semJogosFiltro': 'No matches found for this filter.',
    'retro.ultimoTitulo': 'Last match played', 'retro.fimSem1Titulo': 'End of 1st Half',
    'retro.fimTempTitulo': 'End of Season', 'retro.btnIrMeio': 'Close 1st half and view summary',
    'retro.btnIrResultado': 'Finish and view season result', 'retro.defesas': '{n} save(s)',
    'retro.sofridos': '{n} conceded', 'retro.desarmes': '{n} tackle(s)', 'retro.leiDoEx': 'Ex-club goal'
  };
  const txtEs = {
    'retro.titulo': 'Retrospectiva de la Temporada', 'retro.tituloSem1': 'Retrospectiva del 1.er Semestre',
    'retro.tituloSem2': 'Retrospectiva del 2.º Semestre', 'retro.tituloAtual': 'Partidos de la Temporada hasta ahora',
    'retro.jogosCount': '{n} partidos', 'retro.todos': 'Todas ({n})', 'retro.semTodos': 'Todo el año',
    'retro.vitorias': 'Victorias', 'retro.empates': 'Empates', 'retro.derrotas': 'Derrotas',
    'retro.aprov': 'Efectividad', 'retro.atuou': 'Jugó', 'retro.titularCurto': 'Titular',
    'retro.reservaCurto': 'Entró', 'retro.destaque': 'Partido destacado', 'retro.verTodos': 'Ver retrospectiva ({n})',
    'retro.verJogos': 'Partidos ({n})', 'retro.fechar': 'Cerrar', 'retro.ordemCron': '1.º → último',
    'retro.ordemRec': 'Más recientes', 'retro.semJogosFiltro': 'No se encontraron partidos para este filtro.',
    'retro.ultimoTitulo': 'Último partido disputado', 'retro.fimSem1Titulo': 'Fin del 1.er Semestre',
    'retro.fimTempTitulo': 'Fin de la Temporada', 'retro.btnIrMeio': 'Cerrar 1.er semestre y ver resumen',
    'retro.btnIrResultado': 'Terminar y ver resultado de la temporada', 'retro.defesas': '{n} parada(s)',
    'retro.sofridos': '{n} encajado(s)', 'retro.desarmes': '{n} entrada(s)', 'retro.leiDoEx': 'Ley del Ex'
  };
  if (DICIONARIO['pt-BR']) Object.assign(DICIONARIO['pt-BR'], txtPt);
  if (DICIONARIO['pt-PT']) Object.assign(DICIONARIO['pt-PT'], txtPt);
  if (DICIONARIO.en) Object.assign(DICIONARIO.en, txtEn);
  if (DICIONARIO.es) Object.assign(DICIONARIO.es, txtEs);
}

function _retroTr(chave, fallback, vars) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  if (!vars) return fallback || chave;
  return String(fallback || chave).replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`));
}

function _retroCompNome(nome) {
  if (!nome) return '';
  if (typeof _resComp === 'function') return _resComp(nome);
  if (typeof _tempComp === 'function') return _tempComp(nome);
  return nome;
}

function _retroNomeTime(time) {
  if (!time) return '?';
  if (typeof nomeTime === 'function') return nomeTime(time);
  return time.nome || '?';
}

function _retroEscudo(time, cls = 'mini') {
  if (!time) return '';
  if (typeof escudoTime === 'function') return escudoTime(time, cls);
  if (typeof escudoInline === 'function') return escudoInline(time.nome || '');
  return '';
}

function _retroPlacar(r) {
  if (typeof placarTxt === 'function') return placarTxt(r);
  return `${r.gp}–${r.gc}${r.pen ? ` (${r.pen[0]}–${r.pen[1]} ${_retroTr('retro.penAbrev', 'pên.')})` : ''}`;
}

function _retroNotaFmt(n) {
  if (!n) return '-';
  if (typeof _resNota === 'function') return _resNota(n);
  if (typeof _tempNota === 'function') return _tempNota(n);
  return Number(n).toFixed(1);
}

function _retroMesNome(m) {
  if (m == null) return '';
  if (typeof nomeMes === 'function') return nomeMes(m).slice(0, 3);
  return '';
}

function _retroParticipacaoDetalhe(r) {
  if (r.ausente) {
    if (r.ausente === 'lesao' && r.foraRestante != null) {
      return r.foraRestante > 0
        ? _retroTr('desf.lesionadoVolta', 'Lesionado · volta em {n} jogo(s)', { n: r.foraRestante })
        : _retroTr('desf.lesionadoUltimo', 'Lesionado · retorna no próximo jogo');
    }
    return typeof _vel === 'function' ? _vel('ausente.' + r.ausente) : r.ausente;
  }
  if (!r.jogou) return typeof _vel === 'function' ? _vel('banco') : 'Não saiu do banco';
  const partes = [];
  const gol = typeof ehGoleiro === 'function' && ehGoleiro();
  if (gol) {
    if (r.def) partes.push(_retroTr('retro.defesas', '{n} defesa(s)', { n: r.def }));
    if (r.sg) partes.push(_retroTr('comum.semSofrerGol', 'sem sofrer gol'));
    else if (r.sofridos || r.gc) partes.push(_retroTr('retro.sofridos', '{n} sofrido(s)', { n: r.sofridos ?? r.gc }));
  } else {
    if (r.gols) partes.push(`${r.gols} ${_retroTr(r.gols === 1 ? 'comum.gol' : 'comum.gols', r.gols === 1 ? 'gol' : 'gols')}`);
    if (r.ass) partes.push(`${r.ass} ${_retroTr(r.ass === 1 ? 'comum.assistencia' : 'comum.assistencias', r.ass === 1 ? 'assistência' : 'assistências')}`);
    if (r.sg) partes.push(_retroTr('comum.semSofrerGol', 'sem sofrer gol'));
    if (!r.gols && !r.ass && r.des) partes.push(_retroTr('retro.desarmes', '{n} desarme(s)', { n: r.des }));
  }
  if (r.entrou) partes.push(typeof _vel === 'function' ? _vel('entrou', { min: r.entrou }) : `entrou aos ${r.entrou}'`);
  if (r.saiu) partes.push(_retroTr('esc.saiu', "Saiu {min}'", { min: r.saiu }));
  return partes.join(' · ') || (typeof _vel === 'function' ? _vel('jogou') : 'Jogou');
}

function resumoRetrospectiva(jogos) {
  const lista = Array.isArray(jogos) ? jogos.filter(Boolean) : [];
  let v = 0, e = 0, d = 0, atuou = 0, titular = 0, reserva = 0, banco = 0, ausente = 0;
  let gols = 0, ass = 0, def = 0, sg = 0, des = 0, somaNotas = 0, qtdNotas = 0;
  let melhor = null;
  const compMap = new Map();
  const semsSet = new Set();
  const clubesSet = new Set();

  const scoreJogo = r => {
    const prod = (typeof ehGoleiro === 'function' && ehGoleiro())
      ? ((r.def || 0) * 0.2 + (r.sg ? 1.5 : 0))
      : ((r.gols || 0) * 1.4 + (r.ass || 0) * 0.9);
    return (r.nota || 0) * 10 + prod + (r.gp > r.gc ? 0.4 : 0);
  };

  for (const r of lista) {
    if (r.gp > r.gc) v++;
    else if (r.gp < r.gc) d++;
    else e++;

    if (r.ausente) ausente++;
    else if (!r.jogou) banco++;
    else {
      atuou++;
      if (r.entrou) reserva++; else titular++;
      gols += r.gols || 0;
      ass += r.ass || 0;
      def += r.def || 0;
      sg += r.sg || 0;
      des += r.des || 0;
      if (r.nota > 0) { somaNotas += r.nota; qtdNotas++; }
      if (!melhor || scoreJogo(r) > scoreJogo(melhor)) melhor = r;
    }

    const ck = r.comp || r.k || 'liga';
    const cur = compMap.get(ck);
    if (cur) cur.qtd++;
    else compMap.set(ck, { k: ck, nome: r.nome || ck, qtd: 1 });

    if (r.sem) semsSet.add(r.sem);
    if (r.clubeNome && r.k !== 'sel') clubesSet.add(r.clubeNome);
  }

  const total = lista.length;
  const aprov = total ? Math.round(((v * 3 + e) / (total * 3)) * 100) : 0;
  const mediaNota = qtdNotas ? somaNotas / qtdNotas : 0;
  return {
    total, v, e, d, aprov, atuou, titular, reserva, banco, ausente,
    gols, ass, def, sg, des, mediaNota, melhor,
    comps: [...compMap.values()],
    sems: [...semsSet].sort(),
    clubesDistintos: clubesSet.size > 1
  };
}

function _retroLinhaJogo(r, numJogo, clubesDistintos) {
  const cls = r.gp > r.gc ? 'v' : r.gp < r.gc ? 'd' : 'e';
  const sigla = typeof _vel === 'function' ? _vel('sigla.' + cls) : cls.toUpperCase();
  const rotTxt = r.rot && typeof rotuloRodada === 'function' ? rotuloRodada(r.rot) : '';
  const mandoTxt = r.neutro
    ? _retroTr('vel.campoNeutro', 'Campo neutro')
    : (typeof _vel === 'function' ? _vel(r.casa ? 'casa' : 'fora') : (r.casa ? 'casa' : 'fora'));
  const mesTxt = _retroMesNome(r.mes);
  const metaPartes = [_retroCompNome(r.nome)];
  if (rotTxt) metaPartes.push(rotTxt);
  if (mandoTxt) metaPartes.push(mandoTxt);
  if (mesTxt) metaPartes.push(mesTxt);
  if (clubesDistintos && r.clubeNome && r.k !== 'sel') metaPartes.push(r.clubeNome);

  const badges = [];
  if (r.desfecho) {
    const st = r.desfecho.status || 'fim';
    badges.push(`<span class="retro-tag retro-tag-${esc(st)}">${esc(_retroTr('desf.' + st, st))}</span>`);
  }
  if (r.leiDoEx && r.jogou && r.gols > 0) {
    badges.push(`<span class="retro-tag retro-tag-ex">${esc(_retroTr('retro.leiDoEx', 'Lei do Ex'))}</span>`);
  }
  const statusTag = r.jogou
    ? (!r.entrou ? `<span class="retro-papel">${esc(_retroTr('retro.titularCurto', 'Titular'))}</span>` : '')
    : '';

  return `<li class="retro-item ${typeof classeCompAgenda === 'function' ? classeCompAgenda(r.comp || r.k) : ''}">
    <span class="retro-num">#${numJogo}</span>
    <i class="res-${cls}">${esc(sigla)}</i>
    <strong class="retro-placar" dir="ltr">${esc(_retroPlacar(r))}</strong>
    <span class="uj-adv">
      ${_retroEscudo(r.adv, 'mini')}
      <span>
        <b>${esc(_retroNomeTime(r.adv))}</b>${badges.length ? `<span class="retro-tags">${badges.join('')}</span>` : ''}
        <small>${esc(metaPartes.filter(Boolean).join(' · '))}</small>
      </span>
    </span>
    <span class="uj-eu">${statusTag}${esc(_retroParticipacaoDetalhe(r))}</span>
    ${r.jogou && r.nota ? `<em class="${notaClasse(r.nota)}">${_retroNotaFmt(r.nota)}</em>` : '<em class="retro-sem-nota">—</em>'}
  </li>`;
}

function _retroEstadoDe(escopo, ordemPadrao = 'cron') {
  if (!_retroEstado[escopo]) _retroEstado[escopo] = { comp: 'todos', sem: 0, ordem: ordemPadrao };
  return _retroEstado[escopo];
}

function renderCorpoRetrospectiva(jogos, opts = {}) {
  const escopo = opts.escopo || 'padrao';
  const ordemPadrao = opts.ordemPadrao || 'cron';
  const st = _retroEstadoDe(escopo, ordemPadrao);
  const listaBase = Array.isArray(jogos) ? jogos.filter(Boolean) : [];
  _retroDadosEscopo[escopo] = { jogos: listaBase, opts };

  const resGeral = resumoRetrospectiva(listaBase);
  if (!resGeral.total) return '';

  // Valida filtros salvos contra os jogos disponíveis
  if (st.comp !== 'todos' && !resGeral.comps.some(c => c.k === st.comp)) st.comp = 'todos';
  if (st.sem && !resGeral.sems.includes(st.sem)) st.sem = 0;

  const filtrados = listaBase
    .map((r, i) => ({ r, num: i + 1 }))
    .filter(x => (st.comp === 'todos' || (x.r.comp || x.r.k) === st.comp) && (!st.sem || x.r.sem === st.sem));
  const res = (st.comp === 'todos' && !st.sem) ? resGeral : resumoRetrospectiva(filtrados.map(x => x.r));

  const pctV = res.total ? (res.v / res.total * 100).toFixed(1) : 0;
  const pctE = res.total ? (res.e / res.total * 100).toFixed(1) : 0;
  const pctD = res.total ? (res.d / res.total * 100).toFixed(1) : 0;
  const gol = typeof ehGoleiro === 'function' && ehGoleiro();

  const destaqueHtml = res.melhor ? (() => {
    const m = res.melhor;
    return `<div class="retro-destaque">
      <div class="retro-destaque-esq">
        <span class="retro-destaque-lbl">★ ${esc(_retroTr('retro.destaque', 'Jogo destaque'))}</span>
        <div class="retro-destaque-jogo">
          ${_retroEscudo(m.adv, 'mini')}
          <div>
            <b>${esc(_retroNomeTime(m.adv))} · <span dir="ltr">${esc(_retroPlacar(m))}</span></b>
            <small>${esc(_retroCompNome(m.nome))}${m.rot && typeof rotuloRodada === 'function' ? ` · ${esc(rotuloRodada(m.rot))}` : ''} · ${esc(_retroParticipacaoDetalhe(m))}</small>
          </div>
        </div>
      </div>
      <span class="nota-pill ${notaClasse(m.nota)}">${_retroNotaFmt(m.nota)}</span>
    </div>`;
  })() : '';

  const filtrosComp = resGeral.comps.length > 1
    ? `<div class="retro-filtros" role="group" aria-label="${esc(_retroTr('resultado.competicao', 'Competição'))}">
        <button type="button" class="retro-chip${st.comp === 'todos' ? ' on' : ''}" data-a="retroFiltro" data-v="${esc(escopo)}|todos">${esc(_retroTr('retro.todos', 'Todas ({n})', { n: resGeral.total }))}</button>
        ${resGeral.comps.map(c => `<button type="button" class="retro-chip${st.comp === c.k ? ' on' : ''}" data-a="retroFiltro" data-v="${esc(escopo)}|${esc(c.k)}">${esc(_retroCompNome(c.nome))} <b>${c.qtd}</b></button>`).join('')}
      </div>`
    : '';

  const filtrosSem = resGeral.sems.length > 1
    ? `<div class="retro-sem-filtros">
        <button type="button" class="retro-chip${st.sem === 0 ? ' on' : ''}" data-a="retroSem" data-v="${esc(escopo)}|0">${esc(_retroTr('retro.semTodos', 'Ano todo'))}</button>
        ${resGeral.sems.map(s => `<button type="button" class="retro-chip${st.sem === s ? ' on' : ''}" data-a="retroSem" data-v="${esc(escopo)}|${s}">${esc(typeof _resSem === 'function' ? _resSem(s) : `${s}º Semestre`)}</button>`).join('')}
      </div>`
    : '';

  const exibidos = st.ordem === 'rec' ? [...filtrados].reverse() : filtrados;

  return `<div class="retro-corpo" data-retro-escopo="${esc(escopo)}">
    <div class="retro-resumo">
      <div class="retro-ved-topo">
        <span class="retro-ved-item v"><b>${res.v}</b> ${esc(_retroTr('retro.vitorias', 'Vitórias'))}</span>
        <span class="retro-ved-item e"><b>${res.e}</b> ${esc(_retroTr('retro.empates', 'Empates'))}</span>
        <span class="retro-ved-item d"><b>${res.d}</b> ${esc(_retroTr('retro.derrotas', 'Derrotas'))}</span>
        <span class="retro-ved-aprov">${esc(_retroTr('retro.aprov', 'Aproveitamento'))}: <b>${res.aprov}%</b></span>
      </div>
      <div class="retro-ved-barra" aria-hidden="true">
        ${res.v ? `<span class="seg-v" style="width:${pctV}%"></span>` : ''}
        ${res.e ? `<span class="seg-e" style="width:${pctE}%"></span>` : ''}
        ${res.d ? `<span class="seg-d" style="width:${pctD}%"></span>` : ''}
      </div>
      <div class="kpi-strip retro-kpis">
        <div class="kpi-box"><strong>${res.atuou}/${res.total}</strong><span>${esc(_retroTr('retro.atuou', 'Atuou'))}</span></div>
        <div class="kpi-box"><strong>${gol ? res.def : res.gols}</strong><span>${esc(gol ? _retroTr('comum.defesas', 'defesas') : _retroTr('comum.gols', 'gols'))}</span></div>
        <div class="kpi-box"><strong>${gol ? res.sg : res.ass}</strong><span>${esc(gol ? _retroTr('comum.semSofrerGol', 'sem sofrer gol') : _retroTr('comum.assistencias', 'assistências'))}</span></div>
        <div class="kpi-box ${notaClasse(res.mediaNota)}"><strong>${_retroNotaFmt(res.mediaNota)}</strong><span>${esc(_retroTr('resultado.notaMedia', 'nota média'))}</span></div>
      </div>
      ${destaqueHtml}
    </div>

    <div class="retro-controles">
      ${filtrosComp}
      <div class="retro-barra-sec">
        ${filtrosSem}
        <button type="button" class="retro-ordem-btn" data-a="retroOrdem" data-v="${esc(escopo)}">${esc(st.ordem === 'rec' ? _retroTr('retro.ordemRec', 'Mais recentes') : _retroTr('retro.ordemCron', '1º → último'))}</button>
      </div>
    </div>

    ${exibidos.length
      ? `<ul class="ultimos-jogos retro-lista">${exibidos.map(x => _retroLinhaJogo(x.r, x.num, resGeral.clubesDistintos)).join('')}</ul>`
      : `<p class="dica">${esc(_retroTr('retro.semJogosFiltro', 'Nenhuma partida encontrada para este filtro.'))}</p>`}
  </div>`;
}

function blocoRetrospectivaTemporada(reg, opts = {}) {
  const jogos = Array.isArray(reg?.jogos) ? reg.jogos.filter(Boolean) : [];
  if (!jogos.length) return '';
  const titulo = opts.titulo || _retroTr('retro.titulo', 'Retrospectiva da Temporada');
  const aberto = opts.aberto !== false;
  const escopo = opts.escopo || `retro-${reg?.ano || 'atual'}`;
  return `<details class="sanfona retro-bloco"${aberto ? ' open' : ''}>
    <summary>
      <span>${esc(titulo)}</span>
      <small>${esc(_retroTr('retro.jogosCount', '{n} jogos', { n: jogos.length }))}</small>
    </summary>
    <div class="retro-wrap">${renderCorpoRetrospectiva(jogos, { ...opts, escopo })}</div>
  </details>`;
}

function _retroAtualizarEscopo(escopo) {
  const reg = _retroDadosEscopo[escopo];
  if (!reg) return;
  const el = document.querySelector(`[data-retro-escopo="${escopo}"]`);
  if (!el) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = renderCorpoRetrospectiva(reg.jogos, { ...reg.opts, escopo });
  const novo = tmp.firstElementChild;
  if (novo) el.replaceWith(novo);
}

function fecharModalRetrospectiva() {
  const m = document.getElementById('retro-modal');
  if (m) m.remove();
  if (_retroModalEscFn) {
    document.removeEventListener('keydown', _retroModalEscFn);
    _retroModalEscFn = null;
  }
}

function abrirModalRetrospectiva(jogos, opts = {}) {
  const lista = Array.isArray(jogos) ? jogos.filter(Boolean) : [];
  if (!lista.length) return;
  fecharModalRetrospectiva();
  const escopo = opts.escopo || 'modal-retro';
  const titulo = opts.titulo || _retroTr('retro.titulo', 'Retrospectiva da Temporada');
  const sub = opts.subtitulo || _retroTr('retro.jogosCount', '{n} jogos', { n: lista.length });

  const modal = document.createElement('div');
  modal.id = 'retro-modal';
  modal.className = 'esc-modal-backdrop retro-modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', titulo);
  modal.innerHTML = `<div class="esc-modal retro-modal">
    <div class="esc-modal-topo">
      <div class="esc-modal-head">
        <h2>${esc(titulo)}</h2>
        <p class="esc-modal-sub">${esc(sub)}</p>
      </div>
      <button type="button" class="btn-sec btn-fechar-modal" data-retro-fechar="1" aria-label="${esc(_retroTr('retro.fechar', 'Fechar'))}">${esc(_retroTr('retro.fechar', 'Fechar'))}</button>
    </div>
    <div class="esc-modal-corpo">${renderCorpoRetrospectiva(lista, { ...opts, escopo })}</div>
  </div>`;

  modal.addEventListener('click', ev => {
    if (ev.target === modal || ev.target.closest('[data-retro-fechar]')) {
      fecharModalRetrospectiva();
      return;
    }
    const btn = ev.target.closest('[data-a]');
    if (btn && typeof ACOES !== 'undefined' && ACOES[btn.dataset.a]) {
      ev.stopPropagation();
      ACOES[btn.dataset.a](btn.dataset.v, btn);
    }
  });

  _retroModalEscFn = ev => { if (ev.key === 'Escape') fecharModalRetrospectiva(); };
  document.addEventListener('keydown', _retroModalEscFn);
  document.body.appendChild(modal);
}

if (typeof ACOES !== 'undefined') {
  ACOES.retroFiltro = v => {
    const [escopo, comp] = String(v || '').split('|');
    if (!escopo || !comp) return;
    _retroEstadoDe(escopo).comp = comp;
    _retroAtualizarEscopo(escopo);
  };
  ACOES.retroSem = v => {
    const [escopo, semStr] = String(v || '').split('|');
    if (!escopo) return;
    _retroEstadoDe(escopo).sem = Number(semStr) || 0;
    _retroAtualizarEscopo(escopo);
  };
  ACOES.retroOrdem = escopo => {
    if (!escopo) return;
    const st = _retroEstadoDe(escopo);
    st.ordem = st.ordem === 'rec' ? 'cron' : 'rec';
    _retroAtualizarEscopo(escopo);
  };
  ACOES.retroModal = v => {
    if (v === 'atual') {
      const ag = E?.agenda;
      const listaSem1 = Array.isArray(E?.parcial?.partidas) ? E.parcial.partidas : (Array.isArray(E?.parcial?.jogos) ? E.parcial.jogos : []);
      const sem1 = ag?.metade === 2 ? listaSem1 : [];
      const atual = ag?.hist?.length
        ? ag.hist.map(r => ({ ...r, sem: r.sem || ag.metade || 1, clubeNome: r.clubeNome || meuClube()?.nome || '' }))
        : [];
      const todos = [...sem1, ...atual];
      if (!todos.length) return;
      abrirModalRetrospectiva(todos, {
        escopo: 'modal-atual',
        ordemPadrao: 'rec',
        titulo: _retroTr('retro.tituloAtual', 'Jogos da Temporada até aqui'),
        subtitulo: `${temporada(E.ano, meuClube().pais)} · ${_retroTr('retro.jogosCount', '{n} jogos', { n: todos.length })}`
      });
      return;
    }
    const m = String(v || '').match(/^hist-(\d+)$/);
    if (m && E?.hist?.[+m[1]]) {
      const h = E.hist[+m[1]];
      if (!h.jogos?.length) return;
      abrirModalRetrospectiva(h.jogos, {
        escopo: `modal-hist-${m[1]}`,
        ordemPadrao: 'cron',
        titulo: `${_retroTr('retro.titulo', 'Retrospectiva da Temporada')} · ${temporada(h.ano, h.pais)}`,
        subtitulo: `${h.clube} · ${_retroTr('retro.jogosCount', '{n} jogos', { n: h.jogos.length })}`
      });
    }
  };
}
