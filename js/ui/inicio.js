// ===== TELAS: CRIAÇÃO DO JOGADOR, SORTEIO INICIAL & CARDS DE PROPOSTA =====
// ---------- ajudantes locais de i18n e formatação ----------
function _iniInterp(texto, vars) {
  if (!vars || typeof texto !== 'string') return texto;
  return texto.replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`));
}
function _iniTr(chave, fallback, vars) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  return _iniInterp(fallback || chave, vars);
}
function _iniPl(n, chSing, chPlur, fbSing, fbPlur) {
  const v = Number(n) || 0;
  if (typeof tPlural === 'function' && typeof t === 'function') {
    const ch = Math.abs(v) === 1 ? chSing : chPlur;
    if (t(ch) !== ch) return tPlural(v, chSing, chPlur);
  }
  return plural(v, fbSing, fbPlur);
}
function _iniDin(v, paisOuEstado = null, opcoes) {
  if (typeof formatarMoeda === 'function') return formatarMoeda(v, paisOuEstado, opcoes);
  return opcoes?.sinal ? reaisSinal(v) : reais(v);
}
function _iniDinHtml(v, paisOuEstado = null, opcoes) {
  if (typeof formatarValorComEstimativaHtml === 'function') {
    return formatarValorComEstimativaHtml(v, paisOuEstado, opcoes);
  }
  return esc(_iniDin(v, paisOuEstado, opcoes));
}
function _iniSalarioHtml(v, paisOuEstado = null, opcoes) {
  const suf = `<small>${esc(_iniTr('comum.porMes', '/mês'))}</small>`;
  const html = _iniDinHtml(v, paisOuEstado, opcoes);
  return html.includes('</span>') ? html.replace('</span>', `${suf}</span>`) : `${html}${suf}`;
}
function _iniValMercHtml(v, paisOuEstado = null, opcoes) {
  if (typeof formatarValorMercadoHtml === 'function') return formatarValorMercadoHtml(v, paisOuEstado, opcoes);
  return euros(v);
}
function _iniPais(cod, nomeFallback) {
  if (typeof tPais === 'function') {
    const tr = tPais(cod);
    if (tr && tr !== cod) return tr;
    if (nomeFallback) {
      const trNome = tPais(nomeFallback);
      if (trNome && trNome !== nomeFallback) return trNome;
    }
  }
  return nomeFallback || PAISES[cod]?.nome || cod;
}
function _iniPos(pos) {
  return typeof tPosicao === 'function' ? tPosicao(pos) : (POSICOES[pos]?.nome || pos);
}
function _iniPosSigla(pos) {
  return typeof tPos === 'function' ? tPos(pos) : pos;
}
function _iniComp(nome) {
  if (!nome) return '';
  return typeof tCompeticao === 'function' ? tCompeticao(nome) : nome;
}
function _iniPapel(papel) {
  return typeof tPapel === 'function' ? tPapel(papel) : papel;
}
function _iniGrau(g) {
  if (!g) return '';
  return typeof tGrauClube === 'function' ? tGrauClube(g) : (g.rotulo || String(g));
}
function _iniPerfilIdade(i) {
  if (i <= 17) return _iniTr('inicio.perfilProdigio', 'Prodígio da base · teto alto, começa cru');
  if (i <= 20) return _iniTr('inicio.perfilJovem', 'Jovem promessa · boa margem de evolução');
  if (i <= 24) return _iniTr('inicio.perfilAscensao', 'Em ascensão · pronto pra brigar por vaga');
  return _iniTr('inicio.perfilExperiente', 'Experiente · chega pronto, menos anos no auge');
}
function _iniTitulos3Html(lista) {
  const rotulo = esc(_iniTr('oferta.titulos3Anos', 'Últimos 3 anos'));
  if (!lista || !lista.length) {
    return `<div class="oferta-titulos3"><small>${rotulo}: ${esc(_iniTr('oferta.semTitulosRecentes', 'Sem títulos recentes'))}</small></div>`;
  }
  const agrupados = new Map();
  for (const it of lista) {
    if (!it || !it.nome) continue;
    let entry = agrupados.get(it.nome);
    if (!entry) {
      entry = { nome: it.nome, anos: [] };
      agrupados.set(it.nome, entry);
    }
    if (it.ano != null && !entry.anos.includes(it.ano)) entry.anos.push(it.ano);
  }
  const chips = [...agrupados.values()].slice(0, 4).map(x => {
    const anosOrd = [...x.anos].sort((a, b) => b - a);
    const suf = anosOrd.length > 1 ? ` (${anosOrd.length}x)` : anosOrd.length === 1 ? ` ${anosOrd[0]}` : '';
    return `<span class="oferta-titulo-chip">${trofeuInline(x.nome)}<span>${esc(_iniComp(x.nome))}${esc(suf)}</span></span>`;
  });
  const extras = agrupados.size > 4 ? `<span class="oferta-titulo-chip">+${agrupados.size - 4}</span>` : '';
  return `<div class="oferta-titulos3"><small>${rotulo}:</small>${chips.join('')}${extras}</div>`;
}

// ---------- criar jogador ----------
function _iniNacAtual() {
  const cod = criacao.nac || criacao.nacionalidade || 'BRA';
  const sel = lerSelecao(cod);
  criacao.nac = sel.id;
  criacao.nacionalidade = sel.id;
  return sel;
}
const camisaSelecao = () => {
  const sel = _iniNacAtual();
  const cs = sel.flag.split('+')[0].split(':')[1].split(','), c1 = sel.id === 'BRA' ? '#ffdf00' : cs[0];
  return camisa({ nome: '', c1, c2: sel.id === 'BRA' ? '#009b3a' : cs.find(x => x !== c1) || (luz(c1) > .5 ? '#14171a' : '#ffffff') }, criacao.nome.trim() || _iniTr('comum.voce', 'Você'), NUMERO[criacao.pos]);
};
function _iniPeleNome(t) { return _iniTr('inicio.pele.' + t, { nd: 'Não informar', claro: 'Claro', pardo: 'Pardo', negro: 'Negro' }[t]); }
function cardPrevia() {
  const c = criacao, sel = _iniNacAtual(), pais = PAISES[c.pais];
  const selNome = _iniPais(sel.id, sel.nome);
  const paisNome = _iniPais(c.pais, pais.nome);
  const estId = normalizarEstilo(c.estilo);
  const estNome = _iniTr('ext.estilo.' + estId + '.nome', ESTILOS_JOGO[estId].nome);
  const desObj = c.desafio ? DESAFIOS.find(d => d.id === c.desafio) : null;
  const desNome = desObj ? _iniTr('ext.desafio.' + desObj.id + '.nome', desObj.nome) : '';
  return `<div class="ficha-card">
    <div class="ficha-topo">
      <div class="ficha-meta"><span class="badge-pos">${esc(_iniPosSigla(c.pos))}</span><span class="ficha-idade">${esc(_iniPl(c.idade, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</span></div>
      <div class="ficha-nac">${bandeira(sel.id)}<span>${esc(selNome)}</span></div>
    </div>
    <div class="ficha-camisa">${camisaSelecao()}</div>
    <div class="ficha-rodape">
      <h3>${esc(c.nome.trim() || _iniTr('inicio.seuJogador', 'Seu Jogador'))}</h3>
      <p>${esc(_iniPos(c.pos))} · ${esc(_iniTr('inicio.estreiaEm', 'Estreia em {pais}', { pais: paisNome }))}</p>
      <p class="ficha-selecao">${esc(_iniTr('inicio.selecaoDefendida', 'Seleção: {pais}', { pais: selNome }))}</p>
      <p class="ficha-pele"><i class="pele-amostra pele-${normalizarPele(c.pele)}" aria-hidden="true"></i>${esc(_iniTr('inicio.tomPele', 'Tom de pele'))}: ${esc(_iniPeleNome(normalizarPele(c.pele)))}</p>
      <p class="ficha-selecao">${esc(_iniTr('inicio.estiloCurto', 'Estilo'))}: <b>${esc(estNome)}</b>${desNome ? ` · ${esc(desNome)}` : ''}</p>
    </div>
  </div>`;
}
function telaCriar() {
  const c = criacao;
  const selAtual = _iniNacAtual();
  const locale = typeof obterInfoIdioma === 'function' ? obterInfoIdioma().locale : 'pt-BR';
  const baseNacs = typeof listarNacionalidades === 'function'
    ? listarNacionalidades()
    : Object.keys(SELECOES).map(id => lerSelecao(id));
  const selecoesOrdenadas = baseNacs
    .map(item => {
      const s = lerSelecao(item.id || item.codigo);
      return { ...item, ...s, nomeTrad: _iniPais(s.id, s.nome) };
    })
    .sort((a, b) => a.nomeTrad.localeCompare(b.nomeTrad, locale));

  app.innerHTML = `
  <div class="palco-inicio">
    <header class="topo-inicio">
      <div class="marca-kicker">
        <span>${esc(_iniTr('jogo.edicaoEspecial', 'Edição Especial · Simulador de Carreira'))}</span>
        <span>${esc(_iniTr('jogo.guiaTemporada', 'Guia de Temporada'))}</span>
      </div>
      <h1>${esc(_iniTr('jogo.titulo', 'Do Terrão à Glória'))}</h1>
      <p>${esc(_iniTr('jogo.descricaoInicio', 'Comece num clube modesto, encare bastidores e decisões fora das quatro linhas, administre seu patrimônio e construa sua história ano a ano.'))}</p>
    </header>
    <form class="desk-criar" id="form">
      <aside class="coluna-previa" id="previa">${cardPrevia()}</aside>
      <div class="coluna-config">
        <section class="painel">
          <div class="painel-cab"><h2>${esc(_iniTr('inicio.identidadeAtleta', 'Identidade do Atleta'))}</h2><span class="painel-nota">${esc(_iniTr('inicio.fichaCadastral', 'Ficha cadastral'))}</span></div>
          <div class="campos-duplos">
            <label>${esc(_iniTr('inicio.nomeCamisa', 'Nome na camisa'))}<input id="nome" maxlength="22" autocomplete="off" placeholder="${esc(_iniTr('inicio.nomePlaceholder', 'Ex.: Samuca, Pedrinho...'))}" value="${esc(c.nome)}"></label>
            <label class="campo-nacionalidade" for="nac">
              <span>${esc(_iniTr('inicio.nacionalidade', 'Nacionalidade'))}</span>
              <div class="nacionalidade-preview">
                <span class="bandeira-nacionalidade" id="nac-bandeira" aria-hidden="true">${bandeira(selAtual.id)}</span>
                <select id="nac" aria-describedby="nac-dica">${selecoesOrdenadas.map(s => `<option value="${esc(s.id)}" ${s.id === selAtual.id ? 'selected' : ''}>${esc(s.nomeTrad)}</option>`).join('')}</select>
              </div>
              <small id="nac-dica" style="display:block;margin-top:.22rem;text-transform:none;letter-spacing:0;font-weight:500;">${esc(_iniTr('inicio.nacionalidadeDica', 'Define a seleção nacional que você vai defender na carreira.'))}</small>
            </label>
            <div class="campo-pele" role="group" aria-labelledby="pele-titulo">
              <span id="pele-titulo">${esc(_iniTr('inicio.tomPele', 'Tom de pele'))}</span>
              <div class="pele-opcoes">${TONS_PELE.map(t => `<button type="button" class="pele-opc ${t === normalizarPele(c.pele) ? 'on' : ''}" data-a="pele" data-v="${t}" aria-pressed="${t === normalizarPele(c.pele)}"><i class="pele-amostra pele-${t}" aria-hidden="true"></i><span>${esc(_iniPeleNome(t))}</span></button>`).join('')}</div>
            </div>
          </div>
          <label class="campo-range">
            <span class="range-topo"><span>${esc(_iniTr('inicio.idadeInicial', 'Idade inicial'))}</span><output id="vi">${esc(_iniPl(c.idade, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</output></span>
            <input type="range" id="idade" min="15" max="30" value="${c.idade}">
            <small id="perfil-idade">${esc(_iniPerfilIdade(c.idade))}</small>
          </label>
        </section>

        <section class="painel">
          <div class="painel-cab"><h2>${esc(_iniTr('inicio.posicaoCampo', 'Posição em Campo'))}</h2><strong class="pos-atual" id="npos">${esc(_iniPos(c.pos))}</strong></div>
          <div class="campinho-wrap">
            <div class="campinho">
              <div class="area-topo"></div>
              <div class="area-base"></div>
              <div class="circulo-centro"></div>
              ${Object.entries(POSICOES).map(([k, p]) => `<button type="button" class="pos ${k === c.pos ? 'on' : ''}" data-a="pos" data-v="${k}" style="left:${p.x}%;top:${p.y}%" aria-pressed="${k === c.pos}" aria-label="${esc(_iniPos(k))}">${esc(_iniPosSigla(k))}</button>`).join('')}
            </div>
          </div>
        </section>

        <section class="painel">
          <div class="painel-cab"><h2>${esc(_iniTr('inicio.paisEstreia', 'País de Estreia'))}</h2><span class="painel-nota">${esc(_iniTr('inicio.ligasCount', '{n} ligas', { n: Object.keys(PAISES).length }))}</span></div>
          <div class="paises">${Object.entries(PAISES).map(([k, p]) => `<button type="button" class="pais ${k === c.pais ? 'on' : ''}" data-a="pais" data-v="${k}" aria-pressed="${k === c.pais}">${bandeira(k)}<span class="pais-info"><b>${esc(_iniPais(k, p.nome))}</b><small>${esc(_iniPl(p.ligas.length, 'inicio.divisao', 'inicio.divisoes', 'divisão', 'divisões'))}</small></span></button>`).join('')}</div>
        </section>

        <section class="painel">
          <div class="painel-cab"><h2>${esc(_iniTr('inicio.estiloJogoTitulo', 'Estilo de Jogo'))}</h2><span class="painel-nota">${esc(_iniTr('inicio.perfilEmCampo', 'Perfil em campo'))}</span></div>
          ${seletorEstiloJogo(c.estilo)}
        </section>

        <section class="painel">
          <div class="painel-cab"><h2>${esc(_iniTr('inicio.desafiosCarreiraTitulo', 'Desafios de Carreira'))}</h2><span class="painel-nota">${esc(_iniTr('inicio.medalhasNota', 'Medalhas'))}</span></div>
          ${seletorDesafios(c.desafio)}
        </section>

        <section class="painel">
          <div class="painel-cab"><h2>${esc(_vel('titulo'))}</h2></div>
          ${seletorVelocidade()}
          <p class="dica">${esc(_vel('dica'))}</p>
        </section>

        ${blocoImportarSaveInicio()}

        <div class="barra-cta">
          <button class="btn-primario btn-xl">${esc(_iniTr('inicio.btnSortearClube', 'Sortear meu primeiro clube'))}</button>
        </div>
      </div>
    </form>
  </div>`;
  const f = id => document.getElementById(id), previa = () => f('previa').innerHTML = cardPrevia();
  f('nome').oninput = e => { c.nome = e.target.value; previa(); };
  f('nac').onchange = e => {
    const sel = lerSelecao(e.target.value);
    c.nac = sel.id;
    c.nacionalidade = sel.id;
    const bandEl = f('nac-bandeira');
    if (bandEl) bandEl.innerHTML = bandeira(sel.id);
    previa();
  };
  f('idade').oninput = e => { c.idade = +e.target.value; f('vi').textContent = _iniPl(c.idade, 'comum.ano', 'comum.anos', 'ano', 'anos'); f('perfil-idade').textContent = _iniPerfilIdade(c.idade); previa(); };
  f('form').onsubmit = e => {
    e.preventDefault();
    const sel = _iniNacAtual();
    novaCarreira({ ...c, pele: normalizarPele(c.pele), nac: sel.id, nacionalidade: sel.id, nome: c.nome.trim() || _iniTr('inicio.craquePadrao', 'Craque') });
    sortearClubesIniciais();
    salvar();
    desenhar();
    girar();
  };
}
const marcar = (sel, b) => app.querySelectorAll(sel).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
ACOES.pos = (v, b) => { criacao.pos = v; marcar('.pos', b); document.getElementById('npos').textContent = _iniPos(v); document.getElementById('previa').innerHTML = cardPrevia(); };
ACOES.pele = (v, b) => { criacao.pele = normalizarPele(v); marcar('.pele-opc', b); document.getElementById('previa').innerHTML = cardPrevia(); };
ACOES.pais = (v, b) => {
  criacao.pais = v;
  marcar('.pais', b);
  document.getElementById('previa').innerHTML = cardPrevia();
  if (typeof atualizarTituloSeletorMoeda === 'function') atualizarTituloSeletorMoeda();
};

// ---------- sorteio inicial ----------
function telaSorteio() {
  limparTimersGirar();
  const j = E.j;
  const paisNome = _iniPais(E.paisInicial, PAISES[E.paisInicial]?.nome);
  app.innerHTML = `
  <div class="palco-sorteio">
    <header class="cab-sorteio">
      <div class="cab-sorteio-inner">
        <div class="ovr-escudo ${ovrTier(ovr())} ${typeof ovrClassePes === 'function' ? ovrClassePes(ovr()) : ''}" data-ovr-faixa="${typeof ovrFaixaPes === 'function' ? ovrFaixaPes(ovr()) : ''}"><strong>${ovr()}</strong><span>${esc(_iniPosSigla(j.pos))}</span></div>
        <div>
          <span class="etiqueta-liga">${esc(_iniTr('sorteio.primeiraJanela', 'Primeira Janela · {pais}', { pais: paisNome }))}</span>
          <h1>${esc(_iniTr('sorteio.titulo', 'Três clubes querem você'))}</h1>
          <p>${_iniTr('sorteio.subtitulo', '{nome} começa aos {idade} anos com overall {ovr}. Num elenco mais modesto você joga mais minutos e evolui mais rápido.', { nome: `<b>${esc(j.nome)}</b>`, idade: j.idade, ovr: `<b>${ovr()}</b>` })}</p>
        </div>
      </div>
    </header>
    <div class="miolo">
      <ul class="cards-propostas">${E.ofertas.map((o, i) => cardOferta(o, i)).join('')}</ul>
      <div class="acoes acoes-centro">
        <button class="btn-sec" data-a="resortear" ${E.resorteios ? '' : 'disabled'}>${esc(E.resorteios ? _iniTr('sorteio.btnResortear', 'Sortear outros clubes (1 vez)') : _iniTr('sorteio.btnResortearUsado', 'Novo sorteio já usado'))}</button>
        <button class="btn-link" data-a="recomecar">${esc(_iniTr('sorteio.btnVoltarEditar', 'Voltar e editar jogador'))}</button>
      </div>
    </div>
  </div>`;
}
let _girarTimers = [];
function limparTimersGirar() {
  for (const [tipo, id] of _girarTimers) (tipo === 'i' ? clearInterval : clearTimeout)(id);
  _girarTimers = [];
}
function girar() {
  limparTimersGirar();
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const nomes = Object.values(E.clubes).filter(c => c.pais === E.paisInicial).map(c => c.nome);
  if (!nomes.length) return;
  app.querySelectorAll('.cards-propostas li').forEach((el, i) => {
    const h = el.querySelector('h3'); if (!h) return;
    const certo = h.textContent; el.classList.add('girando');
    const iv = setInterval(() => {
      if (!el.isConnected || !h.isConnected) { clearInterval(iv); return; }
      h.textContent = sorteia(nomes);
    }, 65);
    const to = setTimeout(() => {
      clearInterval(iv);
      if (el.isConnected && h.isConnected) { h.textContent = certo; el.classList.remove('girando'); }
    }, 580 + i * 420);
    _girarTimers.push(['i', iv], ['t', to]);
  });
}
ACOES.resortear = () => { E.resorteios--; sortearClubesIniciais(); salvar(); desenhar(false); girar(); };
ACOES.recomecar = () => { limparTimersGirar(); apagar(); aba = 'temporada'; catFin = 'staff'; finMsg = null; desenhar(); };

function cardOferta(o, i, lista = 'propostas') {
  const c = clube(o.clube), p = o.p ?? chanceDeJogar(c), papelRaw = situacaoNoElenco(p, E.j.ovr - c.f);
  const papelTxt = _iniPapel(papelRaw);
  const texto = {
    inicio: _iniTr('oferta.assinarContrato', 'Assinar contrato'),
    transferencia: _iniTr('oferta.assinar', 'Assinar'),
    emprestimo: _iniTr('oferta.irEmprestado', 'Ir emprestado'),
    renovacao: _iniTr('oferta.renovarContrato', 'Renovar contrato')
  }[o.tipo] || _iniTr('oferta.assinar', 'Assinar');
  const conti = E.conti[c.id], nomeConti = conti ? CONTINENTAIS[PAISES[c.pais].conf][conti] : '';
  const dif = Math.round(E.j.ovr - c.f);
  const compTxt = dif >= 3
    ? _iniTr('oferta.voceSobra', 'Você sobra')
    : dif >= -2
      ? _iniTr('oferta.nivelParelho', 'Nível parelho')
      : _iniTr('oferta.desafioAlto', 'Desafio alto');

  const repVal = Math.round(o.clubeRep ?? c.rep ?? (typeof repBaseClube === 'function' ? repBaseClube(c) : c.f));
  const grauObj = o.grau || (typeof grauClube === 'function' ? grauClube(c) : null);
  const estrelas = Math.max(1, Math.min(5, grauObj?.estrelas || Math.ceil(repVal / 20)));
  const grauTxt = _iniGrau(grauObj);
  const titulos3 = Array.isArray(o.titulos3Anos)
    ? o.titulos3Anos
    : (typeof titulosUltimos3Anos === 'function' ? titulosUltimos3Anos(c, E.ano) : []);
  const ehArabe = !!o.arabeMilionaria;

  return `<li class="oferta-card${ehArabe ? ' oferta-arabe' : ''}" data-clube="${esc(c.id)}" style="${corDoClube(c)}">
    ${ehArabe ? `<span class="badge-arabe" style="align-self:flex-start">★ ${esc(_iniTr('oferta.arabeMilionaria', 'Proposta Árabe Milionária'))}</span>` : ''}
    <div class="oferta-topo">
      <div class="oferta-escudo">${distintivo(c)}</div>
      <div class="oferta-clube">
        <h3>${esc(c.nome)}</h3>
        <p class="oferta-liga">${bandeira(c.pais)} <span>${esc(_iniComp(ligaDe(c).nome))}</span></p>
        ${nomeConti ? `<span class="tag-conti">${trofeuInline(nomeConti)} ${esc(_iniComp(nomeConti))}</span>` : ''}
      </div>
    </div>
    <div class="oferta-rep">
      <span>${esc(_iniTr('oferta.reputacaoClube', 'Reputação'))}: <strong>${esc(grauTxt)}</strong> (${repVal})</span>
      <span class="estrelas" aria-label="${estrelas}/5">${'★'.repeat(estrelas)}${'☆'.repeat(5 - estrelas)}</span>
    </div>
    ${_iniTitulos3Html(titulos3)}
    <div class="oferta-papel">
      <span class="selo ${papelClasse(papelRaw)}">${esc(papelTxt)}</span>
      <span class="oferta-comp">${esc(compTxt)}</span>
    </div>
    <dl class="oferta-grid">
      <div><dt>${esc(_iniTr('oferta.forcaTime', 'Força do time'))}</dt><dd><b>${Math.round(c.f)}</b></dd></div>
      <div><dt>${esc(_iniTr('oferta.salario', 'Salário'))}</dt><dd>${_iniSalarioHtml(o.sal, c.pais)}</dd></div>
      <div><dt>${esc(o.tipo === 'emprestimo' ? _iniTr('oferta.duracao', 'Duração') : _iniTr('oferta.contrato', 'Contrato'))}</dt><dd>${esc(_iniPl(o.anos, 'comum.ano', 'comum.anos', 'ano', 'anos'))}</dd></div>
      ${o.tipo === 'transferencia'
        ? `<div><dt>${esc(_iniTr('oferta.passe', 'Passe'))}</dt><dd>${o.taxa ? _iniValMercHtml(o.taxa, c.pais) : esc(_iniTr('comum.livre', 'Livre'))}</dd></div>`
        : `<div><dt>${esc(_iniTr('oferta.pais', 'País'))}</dt><dd>${esc(_iniPais(c.pais, PAISES[c.pais]?.nome))}</dd></div>`}
    </dl>
    <div class="oferta-acoes">
      <button class="btn-clube" data-a="aceitar" data-v="${lista}:${i}">${esc(texto)}</button>
      ${o.tipo === 'transferencia' ? `<button class="btn-sec" data-a="negociar" data-v="${i}" ${o.negociou ? 'disabled' : ''}>${esc(o.negociou ? _iniTr('oferta.jaNegociado', 'Já negociado') : _iniTr('oferta.pedirMais', 'Pedir mais'))}</button>` : ''}
    </div>
  </li>`;
}
ACOES.aceitar = v => {
  const [lista, i] = v.split(':'), eraMeio = E.fase === 'meio';
  const o = E.fase === 'sorteio' ? E.ofertas[i] : lista === 'renovacao' ? E.ofertas.renovacao : E.ofertas[lista][i];
  if (!o) return;
  const nome = clube(o.clube).nome;
  aceitar(o); aba = 'temporada';
  aviso = o.tipo === 'renovacao'
    ? _iniTr('oferta.avisoRenovado', 'Contrato renovado com {clube}.', { clube: nome })
    : o.tipo === 'emprestimo'
      ? (eraMeio
        ? _iniTr('oferta.avisoEmprestadoMeio', 'Emprestado para {clube} no 2º semestre.', { clube: nome })
        : _iniTr('oferta.avisoEmprestadoAno', 'Emprestado para {clube} por uma temporada.', { clube: nome }))
      : eraMeio
        ? _iniTr('oferta.avisoTransfMeio', 'Transferência de meio de temporada! Você defende {clube} no 2º semestre.', { clube: nome })
        : _iniTr('oferta.avisoAssinado', 'Assinado! Você agora defende {clube}.', { clube: nome });
  salvar(); desenhar();
};
ACOES.negociar = v => {
  const item = E.ofertas?.propostas?.[v];
  if (!item) return;
  const c = clube(item.clube);
  const nome = c.nome, o = negociar(+v);
  aviso = o
    ? _iniTr('oferta.avisoSubiuOferta', '{clube} subiu a oferta para {sal}/mês.', { clube: nome, sal: _iniDin(o.sal, c.pais) })
    : _iniTr('oferta.avisoRetirouOferta', '{clube} achou caro e retirou a proposta da mesa.', { clube: nome });
  salvar(); desenhar(false);
};
