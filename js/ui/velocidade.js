// ===== TELAS: ESCOLHA DA VELOCIDADE (GERAÇÃO) =====
const _vel = (chave, vars) => t('vel.' + chave, vars);

function seletorVelocidade() {
  const atual = velocidadeAtual();
  return `<div class="geracoes" role="group" aria-label="${esc(_vel('titulo'))}">${VELOCIDADES.map(v => `
    <button type="button" class="geracao ${v === atual ? 'on' : ''}" data-a="velocidade" data-v="${v}" aria-pressed="${v === atual}">
      <b>${esc(_vel(v + '.nome'))}${v === 'tiktok' ? ` <small>(${esc(_vel('tiktok.extra'))})</small>` : ''}</b><strong>${esc(_vel(v + '.passo'))}</strong><span>${esc(_vel(v + '.desc'))}</span>
    </button>`).join('')}</div>`;
}
function blocoVelocidade() {
  return `<div class="bloco-sub"><h3>${esc(_vel('titulo'))}</h3>${seletorVelocidade()}<p class="dica">${esc(_vel('dica'))}</p></div>`;
}
ACOES.velocidade = (v, b) => {
  definirVelocidade(v);
  if (emTelaInicial()) { marcar('.geracao', b); return; }
  salvar(); desenhar(false);
};

// texto do botão principal da pré-temporada
function textoBotaoJogar(semLabel, tempStr) {
  const vel = velocidadeAtual(), metade = E.metade || 1;
  if (vel === 'tiktok') return _vel('btnCarreira');
  if (vel === 'z' && metade === 1) return _vel('btnTemporada', { temp: tempStr });
  return _tempTr('hub.btnJogarSemestre', 'Jogar {sem} · {temp}', { sem: semLabel, temp: tempStr });
}
// a carreira inteira não tem volta: pede um segundo clique
function confirmarCarreiraInteira(b) {
  if (b.dataset.certeza) return true;
  b.dataset.certeza = 1;
  b.textContent = _vel('btnCarreiraConfirma');
  return false;
}
ACOES.jogar = (_, b) => {
  if (velocidadeAtual() === 'tiktok') {
    if (!confirmarCarreiraInteira(b)) return;
    simularCarreiraInteira(); aba = 'temporada';
  } else sortearDecisoes();
  salvar(); desenhar();
};
