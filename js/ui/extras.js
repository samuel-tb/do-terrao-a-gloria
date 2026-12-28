// ===== TELAS: COMPONENTES DE ESTILO, DESAFIOS, IDOLATRIA, RIVALIDADES, FEED E SAVE =====

function seletorEstiloJogo(atual) {
  const est = normalizarEstilo(atual);
  return `<div class="estilos-grid" role="group" aria-label="Estilo de jogo">${Object.values(ESTILOS_JOGO).map(x => `
    <button type="button" class="estilo-card ${x.id === est ? 'on' : ''}" data-a="estilo" data-v="${x.id}" aria-pressed="${x.id === est}">
      <div class="estilo-topo"><b>${esc(x.nome)}</b><span class="estilo-tag">${esc(x.tag)}</span></div>
      <small>${esc(x.resumo)}</small>
    </button>`).join('')}</div>`;
}

function seletorDesafios(atual) {
  const feitos = desafiosConcluidos();
  const totalFeitos = DESAFIOS.filter(d => feitos[d.id]).length;
  return `<div class="desafios-cab-meta"><small>Opcional · ${totalFeitos}/${DESAFIOS.length} medalhas conquistadas</small></div>
    <div class="desafios-grid" role="group" aria-label="Desafios de carreira">
      <button type="button" class="desafio-card ${!atual ? 'on' : ''}" data-a="desafio" data-v="" aria-pressed="${!atual}">
        <div class="desafio-topo"><b>Carreira Livre</b><span class="desafio-selo">Sem restrição</span></div>
        <small>Escolha qualquer país e construa sua história do jeito que quiser.</small>
      </button>
      ${DESAFIOS.map(d => {
        const ganho = !!feitos[d.id];
        return `<button type="button" class="desafio-card ${d.id === atual ? 'on' : ''} ${ganho ? 'concluido' : ''}" data-a="desafio" data-v="${d.id}" aria-pressed="${d.id === atual}">
          <div class="desafio-topo"><b>${esc(d.nome)}</b><span class="desafio-selo ${ganho ? 'ouro' : ''}">${ganho ? '🏅 Concluído' : 'Desafio'}</span></div>
          <small>${esc(d.desc)}</small>
        </button>`;
      }).join('')}
    </div>`;
}

function blocoImportarSaveInicio() {
  return `<details class="painel save-import-inicio">
    <summary class="save-summary"><span class="save-summary-txt"><b>Já tem um save?</b><span class="save-summary-sub">Importar carreira por código ou arquivo JSON</span></span></summary>
    <div class="save-import-body">
      <textarea id="inp-import-save" class="save-textarea" rows="3" placeholder="Cole aqui o código DTG1:... ou o conteúdo JSON do save"></textarea>
      <div class="save-acoes">
        <button type="button" class="btn-sec" data-a="importarSave" data-v="texto">Importar código</button>
        <label class="btn-sec save-file-btn">Abrir arquivo JSON<input type="file" id="inp-file-save" class="save-file-input" accept=".json,application/json,text/plain"></label>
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
  return `<section class="card-dossie">
    <div class="card-dossie-cab"><h2>Idolatria & Perfil</h2><small>${esc(est.nome)}</small></div>
    <div class="idol-box">
      <div class="rep-linha"><b>${esc(nv.rotulo)}</b><span>${id.pts} pts</span></div>
      <div class="rep-barra"><span style="width:${pct}%"></span></div>
      <div class="idol-tags">
        ${id.capitao ? '<span class="idol-pill ouro">© Capitão fixo</span>' : ''}
        ${id.estatua ? '<span class="idol-pill ouro">🗿 Estátua no estádio</span>' : ''}
        ${!id.capitao && !id.estatua ? `<small class="dica">Fique no clube e ganhe títulos para virar ídolo e aposentar sua camisa.</small>` : ''}
      </div>
    </div>
    ${desObj ? `<div class="desafio-ativo-box ${desGanho ? 'ok' : ''}"><span>${desGanho ? '🏅 Desafio concluído:' : '🎯 Desafio ativo:'}</span><b>${esc(desObj.nome)}</b></div>` : ''}
    ${E.atrasoSalario && E.atrasoSalario.clube === c.nome && E.atrasoSalario.mesesRestantes > 0 ? `<div class="desafio-ativo-box"><span>💸 Salário atrasado (${E.atrasoSalario.mesesRestantes} ${E.atrasoSalario.mesesRestantes === 1 ? 'mês' : 'meses'}):</span><b>${E.atrasoSalario.jogando ? 'Jogando sem receber' : 'Em greve (fora de campo)'}</b></div>` : ''}
  </section>`;
}

function cardSaveLateral() {
  return `<section class="card-dossie">
    <div class="card-dossie-cab"><h2>Save Portátil</h2><small>PC ↔ Celular</small></div>
    <div class="save-acoes">
      <button type="button" class="btn-sec" data-a="exportarSave" data-v="json">Baixar JSON</button>
      <button type="button" class="btn-sec" data-a="exportarSave" data-v="copiar">Copiar código</button>
    </div>
    <details class="save-mini-import">
      <summary>Importar outro save</summary>
      <div class="save-mini-body">
        <textarea id="inp-import-save" class="save-textarea" rows="2" placeholder="Cole DTG1:... ou JSON"></textarea>
        <div class="save-acoes">
          <button type="button" class="btn-sec" data-a="importarSave" data-v="texto">Carregar</button>
          <label class="btn-sec save-file-btn">Arquivo<input type="file" id="inp-file-save" class="save-file-input" accept=".json,application/json,text/plain"></label>
        </div>
        <p class="dica save-msg" id="msg-import-save" role="alert"></p>
      </div>
    </details>
  </section>`;
}

function blocoRivalidadesCarreira() {
  const { carrascos, fregueses } = resumoRivalidades();
  if (!carrascos.length && !fregueses.length) return '';
  const item = (r, cls) => `<li class="rival-pill ${cls}">${escudoInline(r.nome)}<div><b>${esc(r.nome)}</b><small>${r.v}V ${r.e}E ${r.d}D${!ehGoleiro() ? ` · ${r.gols}G` : ''}</small></div></li>`;
  return `<div class="bloco-sub rivalidades-bloco">
    <h3>Rivalidades Pessoais</h3>
    <div class="rivalidades-cols">
      ${carrascos.length ? `<div><span class="sub-etiqueta">🔥 Carrasco (vítimas favoritas)</span><ul class="rival-lista">${carrascos.map(r => item(r, 'carrasco')).join('')}</ul></div>` : ''}
      ${fregueses.length ? `<div><span class="sub-etiqueta">😰 Freguesia (pedra no sapato)</span><ul class="rival-lista">${fregueses.map(r => item(r, 'fregues')).join('')}</ul></div>` : ''}
    </div>
  </div>`;
}

function blocoFeedSocial(feed) {
  if (!Array.isArray(feed) || !feed.length) return '';
  return `<div class="feed-social">
    <div class="feed-cab"><span class="sub-etiqueta">Repercussão</span><h3>Futebol nas Redes</h3></div>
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
  if (ehExClube(jogo.adv?.nome)) tags.push('<span class="confronto-tag ex">⚡ Lei do Ex</span>');
  const st = statusRivalidade(jogo.adv?.nome);
  if (st?.tipo === 'carrasco') tags.push('<span class="confronto-tag carrasco">🔥 Carrasco</span>');
  else if (st?.tipo === 'fregues') tags.push('<span class="confronto-tag fregues">😰 Freguês</span>');
  return tags.length ? `<div class="confronto-tags">${tags.join('')}</div>` : '';
}

function bannerLeiDoEx() {
  const pend = E?.leiDoExPendente;
  if (!pend) return '';
  return `<div class="lei-ex-box">
    <div><span class="sub-etiqueta">⚡ Lei do Ex em ação!</span>
    <p>Você marcou <b>${plural(pend.gols, 'gol', 'gols')}</b> contra seu ex-clube, o <b>${esc(pend.clube)}</b>. Como você reage?</p></div>
    <div class="acoes">
      <button type="button" class="btn-primario" data-a="leiDoEx" data-v="comemorar">Comemorar provocando</button>
      <button type="button" class="btn-sec" data-a="leiDoEx" data-v="respeito">Levantar as mãos (respeito)</button>
    </div>
  </div>`;
}

function blocoHonrariasFim() {
  finalizarIdolatriaCarreira();
  avaliarDesafiosCarreira(true);
  const camisas = camisasAposentadas();
  const desGanhos = (E.desafiosGanhos || []).map(id => DESAFIOS.find(d => d.id === id)).filter(Boolean);
  if (!camisas.length && !desGanhos.length) return '';
  return `<div class="bloco-sub honrarias-fim">
    ${camisas.length ? `<h3>Camisa Aposentada & Estátua</h3><ul class="marcos-lista">${camisas.map(x => `<li><span class="marco-ano">#${x.numero}</span><b>${escudoInline(x.clube)} ${esc(x.clube)} aposentou sua camisa nº ${x.numero}</b><span class="badge-ouro">${x.anos} anos · ${x.titulos} taças</span></li>`).join('')}</ul>` : ''}
    ${desGanhos.length ? `<h3 style="margin-top:1rem">Medalhas de Desafio Conquistadas</h3><div class="clubes-carreira">${desGanhos.map(d => `<span class="clube-pill desafio-pill">🏅 <b>${esc(d.nome)}</b></span>`).join('')}</div>` : ''}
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

ACOES.exportarSave = v => {
  if (v === 'json') {
    const blob = new Blob([exportarSaveJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `do-terrao-a-gloria-${(E?.j?.nome || 'save').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    aviso = 'Arquivo de save baixado!';
    desenhar(false);
    return;
  }
  const cod = exportarSaveCodigo();
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(cod).then(() => { aviso = 'Código do save copiado para a área de transferência!'; desenhar(false); })
      .catch(() => { prompt('Copie seu código de save:', cod); });
  } else {
    prompt('Copie seu código de save:', cod);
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
  aviso = `Save carregado: ${res.nome} (${res.ano})!`;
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
    aviso = `Save importado: ${res.nome} (${res.ano})!`;
    desenhar();
  };
  reader.readAsText(file);
});
