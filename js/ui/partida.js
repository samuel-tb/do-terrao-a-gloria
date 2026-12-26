// ===== TELAS: PARTIDA AO VIVO =====
// O resultado já está salvo em E.agenda.aoVivo. Aqui só corre o relógio de 0 a 90 minutos.
let aoVivoPausado = true; // depois de recarregar a página, a partida espera você apertar continuar
let aoVivoQuadro = 0;

const golsAte = (r, lado, min) => r.lances.filter(l => l.t === 'gol' && l.lado === lado && l.m <= min).length;
const minutoTxt = min => `${Math.min(90, Math.floor(min))}'`;

function textoLance(l) {
  const v = { nome: l.autor };
  if (l.t === 'gol') {
    if (l.lado) return _vel('lance.golRival', v);
    return l.eu ? _vel('lance.golEu', v) : l.assEu ? _vel('lance.golAss', { nome: l.autor, eu: E.j.nome }) : _vel('lance.gol', v);
  }
  if (l.t === 'defesa') return l.lado && l.eu ? _vel('lance.minhaDefesa', { nome: E.j.nome }) : _vel('lance.defesa', v);
  return _vel('lance.fora', v);
}
function narracao(r, min) {
  const itens = r.lances.filter(l => l.m <= min).map(l => ({ m: l.m, txt: textoLance(l), cls: l.t === 'gol' ? (l.lado ? 'contra' : 'gol') : '' }));
  if (r.entrou && min >= r.entrou) itens.push({ m: r.entrou, txt: _vel('lance.entrou', { nome: E.j.nome }), cls: 'eu' });
  if (min >= 45) itens.push({ m: 45, txt: _vel('intervalo'), cls: 'marco' });
  return itens.sort((a, b) => b.m - a.m).map(x => `<li class="${x.cls}"><b>${minutoTxt(x.m)}</b><span>${esc(x.txt)}</span></li>`).join('') || `<li><b>0'</b><span>${esc(_vel('comeco'))}</span></li>`;
}

function telaAoVivo() {
  const { r, min, tempo } = E.agenda.aoVivo, eu = meuTimeEm(r), fim = min >= 90;
  const [casa, fora] = r.casa ? [eu, r.adv] : [r.adv, eu];
  const status = r.ausente ? _vel('ausente.' + r.ausente) : !r.jogou ? _vel('banco') : r.entrou ? _vel('comecaBanco') : _vel('titular');
  return `<section class="painel-jogo ao-vivo">
    <p class="ao-vivo-comp">${trofeuInline(r.nome)} <b>${esc(_tempComp(r.nome))}</b> · ${esc(rotuloRodada(r.rot))}</p>
    <div class="placar-vivo">
      <div>${escudoTime(casa)}<b>${esc(nomeTime(casa))}</b></div>
      <div class="placar-num" dir="ltr"><strong id="av-placar"></strong><span id="av-relogio"></span></div>
      <div>${escudoTime(fora)}<b>${esc(nomeTime(fora))}</b></div>
    </div>
    <div class="campo-wrap">
      <canvas id="campo" width="1050" height="680" role="img" aria-label="${esc(_vel('campoAria'))}"></canvas>
      <div class="faixa-gol" id="av-faixa" aria-hidden="true"></div>
      ${fim ? `<div class="campo-aviso"><h3>${esc(_vel('fimJogo'))}</h3><strong dir="ltr">${esc(r.casa ? placarTxt(r) : placarTxt({ gp: r.gc, gc: r.gp, pen: r.pen && [r.pen[1], r.pen[0]] }))}</strong>
        <p>${esc(participacao(r))}${r.jogou ? ` · ${esc(_vel('nota'))} ${_tempNota(r.nota)}` : ''}</p>
        <button class="btn-primario btn-xl" data-a="aoVivo" data-v="fim">${esc(_vel('continuar'))}</button></div>` : ''}
    </div>
    ${fim ? '' : `<div class="acoes ao-vivo-acoes">
      <button class="btn-primario" data-a="aoVivo" data-v="pausa" id="av-pausa">${esc(_vel(aoVivoPausado ? 'continuar' : 'pausar'))}</button>
      ${['padrao', 'rapido'].map(k => `<button class="btn-sec ${k === tempo ? 'on' : ''}" data-a="aoVivo" data-v="${k}" aria-pressed="${k === tempo}">${esc(_vel('tempo.' + k))}</button>`).join('')}
      <button class="btn-link" data-a="aoVivo" data-v="pular">${esc(_vel('pular'))}</button>
    </div>`}
    <p class="dica">${esc(E.j.nome)}: ${esc(status)}</p>
    <ol class="narracao" id="av-lances" aria-live="polite"></ol>
  </section>`;
}

// chamada por desenhar(): religa o canvas toda vez que a tela é refeita
function montarAoVivo() {
  cancelAnimationFrame(aoVivoQuadro);
  const canvas = document.getElementById('campo'), av = E?.agenda?.aoVivo;
  if (!canvas || !av) return;
  const el = id => document.getElementById(id), { r } = av;
  let chave = '', ultimo = 0, salvoHa = 0, faixaAte = 0;
  const campo = criarCampo(canvas, {
    lances: r.lances, min: av.min, minuto: () => av.min, jogou: r.jogou, entrou: r.entrou, vaga: VAGA_POSICAO[E.j.pos],
    nome: E.j.nome, cores: coresDoJogo(coresSelecao(r.time?.id) || meuClube(), E.clubes[r.adv.id] || clubeExtraEstadual(r.adv.id) || clubeExtraEstadual(r.adv.nome) || coresSelecao(r.adv.id)),
    aoLance: l => { if (l.t === 'gol') { el('av-faixa').textContent = _vel('gol'); el('av-faixa').className = `faixa-gol mostra ${l.lado ? 'contra' : ''}`; faixaAte = 2.2; } }
  });
  const painel = () => {
    const g = golsAte(r, 0, av.min), s = golsAte(r, 1, av.min), nova = `${g}-${s}-${r.lances.filter(l => l.m <= av.min).length}-${av.min >= 45}-${av.min >= r.entrou}`;
    el('av-relogio').textContent = minutoTxt(av.min);
    if (nova === chave) return;
    chave = nova;
    el('av-placar').textContent = r.casa ? `${g} – ${s}` : `${s} – ${g}`;
    el('av-lances').innerHTML = narracao(r, av.min);
  };
  const quadro = ts => {
    if (!canvas.isConnected || E?.agenda?.aoVivo !== av) return;
    const dt = ultimo ? Math.min(0.1, (ts - ultimo) / 1000) : 0;
    ultimo = ts;
    if (!aoVivoPausado) {
      const segMin = TEMPOS_JOGO[av.tempo].segundos / 90;
      av.min = Math.min(90, av.min + dt / segMin);
      campo.passo(dt, av.min, segMin);
      if (faixaAte > 0 && (faixaAte -= dt) <= 0) el('av-faixa').className = 'faixa-gol';
      if ((salvoHa += dt) > 3) { salvoHa = 0; salvar(); }
      if (av.min >= 90) { salvar(); desenhar(false); return; }
    }
    campo.desenhar(); painel();
    aoVivoQuadro = requestAnimationFrame(quadro);
  };
  campo.desenhar(); painel();
  if (av.min < 90) aoVivoQuadro = requestAnimationFrame(quadro);
}

function pausarAoVivo(pausar) {
  aoVivoPausado = pausar;
  const b = document.getElementById('av-pausa');
  if (b) b.textContent = _vel(pausar ? 'continuar' : 'pausar');
}
ACOES.aoVivo = v => {
  const av = E.agenda.aoVivo;
  if (!av) return;
  if (v === 'pausa') { pausarAoVivo(!aoVivoPausado); salvar(); return; }
  if (v === 'fim') { jogarProxima(); salvar(); desenhar(); return; }
  if (v === 'pular') { av.min = 90; salvar(); desenhar(false); return; }
  av.tempo = v; definirTempoJogo(v); salvar();
  for (const b of app.querySelectorAll('.ao-vivo-acoes [aria-pressed]')) {
    b.classList.toggle('on', b.dataset.v === v);
    b.setAttribute('aria-pressed', b.dataset.v === v);
  }
};

// fechar a aba, trocar de app ou bloquear o celular: pausa e guarda o minuto exato
function guardarAoSair() {
  if (!E?.agenda?.aoVivo) return;
  if (!aoVivoPausado) pausarAoVivo(true);
  salvar();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) guardarAoSair(); });
window.addEventListener('pagehide', guardarAoSair);
