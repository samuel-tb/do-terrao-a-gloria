// ===== TELAS =====
const app = document.getElementById('app');
const CHAVE = 'terrao-carreira';
const CHAVE_TEMA = 'dtg_tema';
let aba = 'temporada', catFin = 'staff', criacao = { nome: '', nac: 'BRA', nacionalidade: 'BRA', pais: 'BRA', pos: 'CA', idade: 17, pele: 'nd' }, aviso = '', finMsg = null;
const NUMERO = { GOL: 1, LD: 2, ZAG: 3, LE: 6, VOL: 5, MC: 8, PD: 7, CA: 9, MEI: 10, PE: 11 };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => Math.round(n).toLocaleString('pt-BR');
function curto(v) {
  const neg = v < 0, a = Math.abs(v);
  const f = (x, u) => (x >= 100 ? Math.round(x) : Math.round(x * 10) / 10).toLocaleString('pt-BR') + ' ' + u;
  const s = a >= 1e9 ? f(a / 1e9, 'bi') : a >= 1e6 ? f(a / 1e6, 'mi') : a >= 1e3 ? f(a / 1e3, 'mil') : num(a);
  return (neg && a > 0 ? '-' : '') + s;
}
const reais = v => (v < 0 ? '-R$ ' : 'R$ ') + curto(Math.abs(v));
const reaisSinal = v => (v > 0 ? '+R$ ' : v < 0 ? '-R$ ' : 'R$ ') + curto(Math.abs(v));
const euros = v => '€ ' + curto(v);
const pct = v => (v > 0 ? '+' : '') + String(Math.round(v * 1000) / 10).replace('.', ',') + '%';
const temporada = (ano, pais) => ['UEFA', 'AFC'].includes(PAISES[pais].conf) && pais !== 'JAP' ? `${ano}/${String(ano + 1).slice(2)}` : String(ano);
const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const nota1 = n => n ? n.toFixed(1).replace('.', ',') : '-';
const notaClasse = n => !n ? '' : n >= 7.6 ? 'nota-elite' : n >= 7.0 ? 'nota-boa' : n >= 6.4 ? 'nota-ok' : 'nota-baixa';
function ovrFaixaPes(o) {
  const v = Number(o) || 0;
  return v >= 95 ? 'vermelho' : v >= 90 ? 'laranja' : v >= 80 ? 'amarelo' : v >= 75 ? 'verde' : 'base';
}
const ovrClassePes = o => `ovr-pes-${ovrFaixaPes(o)}`;
const ovrTier = o => {
  const v = Number(o) || 0;
  return v >= 95 ? 'tier-lenda' : v >= 90 ? 'tier-elite' : v >= 80 ? 'tier-ouro' : v >= 75 ? 'tier-prata' : 'tier-base';
};
function aplicarFaixasOvrPes() {
  app.querySelectorAll('.ovr-escudo').forEach(el => {
    if (el.dataset.ovrFaixa) return;
    const val = parseInt(el.querySelector('strong')?.textContent, 10);
    if (Number.isNaN(val)) return;
    const faixa = ovrFaixaPes(val);
    el.dataset.ovrFaixa = faixa;
    el.classList.add(`ovr-pes-${faixa}`);
  });
}
const papelClasse = s => ({ 'Craque do time': 'papel-craque', Titular: 'papel-titular', Rotação: 'papel-rotacao', Reserva: 'papel-reserva', 'Não relacionado': 'papel-fora' }[s] || '');
const perfilIdade = i => i <= 17 ? 'Prodígio da base · teto alto, começa cru' : i <= 20 ? 'Jovem promessa · boa margem de evolução' : i <= 24 ? 'Em ascensão · pronto pra brigar por vaga' : 'Experiente · chega pronto, menos anos no auge';

let salvamentoPausado = false, falhaAoSalvar = false;
function _ehErroCota(err) {
  return err?.name === 'QuotaExceededError' || err?.code === 22 || err?.code === 1014 || /quota/i.test(String(err?.message || ''));
}
function _podarParaSalvar(estado, agressivo = false) {
  if (!estado || typeof estado !== 'object') return estado;
  const c = { ...estado };
  if (c.redeSocial && Array.isArray(c.redeSocial.posts)) c.redeSocial = { ...c.redeSocial, posts: c.redeSocial.posts.slice(0, agressivo ? 5 : 20) };
  if (Array.isArray(c.notificacoes)) c.notificacoes = c.notificacoes.slice(-(agressivo ? 5 : 15));
  if (Array.isArray(c.vistos) && c.vistos.length > (agressivo ? 40 : 120)) c.vistos = c.vistos.slice(-(agressivo ? 40 : 120));
  if (Array.isArray(c.hist)) {
    const keep = agressivo ? 0 : 3;
    c.hist = c.hist.map((h, i) => {
      if (!h || typeof h !== 'object' || i >= c.hist.length - keep) return h;
      const { feed, lances, partidas, detalhes, ...resto } = h;
      return resto;
    });
  }
  if (c.agenda && typeof c.agenda === 'object') {
    const ag = { ...c.agenda };
    const limparLances = arr => Array.isArray(arr) ? arr.map(p => (p && typeof p === 'object' && p.lances ? { ...p, lances: undefined } : p)) : arr;
    if (ag.partidas) ag.partidas = limparLances(ag.partidas);
    if (ag.jogos) ag.jogos = limparLances(ag.jogos);
    c.agenda = ag;
  }
  return c;
}
function salvar() {
  if (salvamentoPausado) return true;
  try { localStorage.setItem(CHAVE, JSON.stringify(E)); falhaAoSalvar = false; return true; } catch (err) {
    if (_ehErroCota(err)) {
      for (const agr of [false, true]) {
        try { localStorage.setItem(CHAVE, JSON.stringify(_podarParaSalvar(E, agr))); falhaAoSalvar = false; return true; } catch { /* tenta proximo nivel */ }
      }
    }
    falhaAoSalvar = true;
    return false;
  }
}
function carregar() {
  try {
    const e = JSON.parse(localStorage.getItem(CHAVE));
    if (e?.v === 1) {
      Object.assign(e, { v: 2, rep: { vest: 50, tec: 50, mid: 40 }, mod: {}, decisoes: [], resposta: null, vistos: [], banido: false });
      e.j.sujeira = 0; e.j.pego = 0;
    }
    if (e?.v === 2) { garantirFinancas(e); return e; }
    return null;
  } catch { return null; }
}
function apagar() { try { localStorage.removeItem(CHAVE); } catch { /* idem */ } E = null; }

// "do Santos", mas "da Chapecoense"
const FEMININOS = ['Chapecoense', 'Ferroviária', 'Inter de Limeira', 'Ponte Preta', 'Portuguesa', 'Juventus', 'Inter de Milão', 'Roma', 'Lazio', 'Atalanta', 'Fiorentina', 'Udinese', 'Sampdoria', 'Cremonese', 'Real Sociedad', 'Académica', 'Universidad de Chile', 'Philadelphia Union'];
const comArtigo = (prep, nome) => { const f = FEMININOS.includes(nome); return `${{ o: f ? 'a' : 'o', O: f ? 'A' : 'O', do: f ? 'da' : 'do', no: f ? 'na' : 'no', ao: f ? 'à' : 'ao', pelo: f ? 'pela' : 'pelo' }[prep]} ${nome}`; };

const ACOES = {};
ACOES.seguirMeio = () => {
  ficarMeio();
  aba = 'temporada';
  const nomeClube = meuClube().nome;
  aviso = tt('mercado.avisoSeguirMeio', `Você segue ${comArtigo('no', nomeClube)} para o 2º semestre.`, { clube: nomeClube });
  salvar();
  desenhar();
};
ACOES.pedirSaidaMeio = () => {
  pedirSaidaMeio();
  salvar();
  desenhar(false);
};
app.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (b && !b.disabled && typeof ACOES[b.dataset.a] === 'function') ACOES[b.dataset.a](b.dataset.v, b);
});
app.addEventListener('error', ev => {
  const img = ev.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.fb) return;
  if (img.dataset.fb === 'clube') {
    const c = (typeof resolverClubeVisual === 'function' && resolverClubeVisual(img.dataset.nome, true)) || (E?.clubes && Object.values(E.clubes).find(x => x.nome === img.dataset.nome));
    if (c) img.outerHTML = distintivoSvg(c, img.dataset.classe || '');
  } else if (img.dataset.fb === 'trofeu') {
    img.outerHTML = trofeuSvg(img.dataset.nome || '', img.dataset.forma || 'copa', img.dataset.ano || '');
  } else if (img.dataset.fb === 'bandeira') {
    img.outerHTML = bandeiraSvg(img.dataset.id || '');
  }
}, true);

function desenhar(topo = true) {
  if (typeof limparTimersGirar === 'function') limparTimersGirar();
  if (typeof fecharModalResumoImagem === 'function') fecharModalResumoImagem();
  if (typeof fecharModalConfirmarReset === 'function') fecharModalConfirmarReset(false);
  const inicio = emTelaInicial();
  document.body.style.cssText = !inicio && E?.clube ? corDoClube(meuClube()) : '';
  document.body.className = inicio ? 'inicio' : E.fase;
  atualizarBotaoVoltarInicio();
  atualizarTituloSeletorMoeda();
  if (inicio) telaCriar();
  else if (E.fase === 'sorteio') telaSorteio();
  else if (E.fase === 'fim') telaFim();
  else telaCarreira();
  aplicarFaixasOvrPes();
  montarAoVivo();
  if (topo) scrollTo(0, 0);
}

// ---------- ícones vetoriais limpos (24x24, traço uniforme) ----------
const ICO = {
  tecnica: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
  fisico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 3h5M12 3v3M17.5 7.5l1.5-1.5"/></svg>',
  decisao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l2-10 4.5 4.5L12 5l2.5 6.5L19 7l2 10H3z"/><path d="M4 20h16"/></svg>',
  trofeu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v6a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/><path d="M12 15v4M8 20h8"/></svg>',
  sol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>',
  lua: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.8 6.8 0 0 0 11 11z"/></svg>',
  globo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  moeda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M14.8 9.2a2.6 2.6 0 0 0-2.6-2h-.6a2.3 2.3 0 0 0 0 4.6h.8a2.3 2.3 0 0 1 0 4.6h-.6a2.6 2.6 0 0 1-2.6-2M12 5.5v13"/></svg>',
  voltar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  alerta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3L2.5 19.5h19L12 3z"/><path d="M12 9v4.5M12 16.8h.01"/></svg>'
};

// ---------- utilitários de i18n, barra superior & reset de carreira ----------
function tt(chave, fallback = '', vars) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  return fallback || chave;
}

function emTelaInicial() {
  return typeof E === 'undefined' || !E || E.fase === 'inicio';
}

function sincronizarCriacaoDoDom() {
  if (!emTelaInicial()) return;
  const elNome = document.getElementById('nome');
  const elNac = document.getElementById('nac');
  const elIdade = document.getElementById('idade');
  if (elNome && typeof elNome.value === 'string') criacao.nome = elNome.value;
  if (elNac && elNac.value) {
    criacao.nac = elNac.value;
    criacao.nacionalidade = elNac.value;
  }
  if (elIdade && elIdade.value) {
    const v = Number(elIdade.value);
    if (!Number.isNaN(v)) criacao.idade = v;
  }
}

function atualizarBotaoVoltarInicio() {
  const btn = document.getElementById('btn-voltar-inicio');
  if (!btn) return;
  const mostrar = !emTelaInicial();
  btn.hidden = !mostrar;
  btn.setAttribute('aria-hidden', String(!mostrar));
}

function atualizarTituloSeletorMoeda() {
  const selMoeda = document.getElementById('select-moeda');
  if (!selMoeda) return;
  const aria = tt('barra.ariaMoedaEstimativa', 'Selecionar moeda de estimativa');
  selMoeda.setAttribute('aria-label', aria);
  const moedaEst = typeof obterMoedaEstimativa === 'function' ? obterMoedaEstimativa() : '';
  if (typeof obterMoedaDaLiga === 'function') {
    const refEstado = emTelaInicial() ? criacao : E;
    const moedaLiga = obterMoedaDaLiga(refEstado);
    const txtLiga = tt('barra.moedaDaLigaAtual', 'Moeda da liga: {moeda}', { moeda: `${moedaLiga.codigo} (${moedaLiga.simbolo})` });
    selMoeda.title = moedaEst
      ? `${txtLiga} · ${tt('barra.estimativaEm', 'Estimativa em {moeda}', { moeda: moedaEst })}`
      : txtLiga;
  } else {
    selMoeda.title = aria;
  }
}

function popularSeletorMoeda() {
  const selMoeda = document.getElementById('select-moeda');
  if (!selMoeda) return;
  const opcoes = [`<option value="">${esc(tt('barra.soMoedaLiga', 'Só moeda da liga'))}</option>`];
  if (typeof listarMoedasSuportadas === 'function') {
    for (const m of listarMoedasSuportadas()) {
      opcoes.push(`<option value="${esc(m.codigo)}">${esc(m.codigo)} (${esc(m.simbolo)}) · ${esc(m.nome)}</option>`);
    }
  }
  selMoeda.innerHTML = opcoes.join('');
  selMoeda.value = typeof obterMoedaEstimativa === 'function' ? (obterMoedaEstimativa() || '') : '';
  atualizarTituloSeletorMoeda();
}

function atualizarTextosBarraSuperior() {
  const escuro = temaAtual() === 'escuro';
  document.title = tt('jogo.titulo', 'Do Terrão à Glória');
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', tt('jogo.descricaoInicio', metaDesc.getAttribute('content') || ''));

  const btnTemaEl = document.getElementById('btn-tema');
  if (btnTemaEl) {
    btnTemaEl.setAttribute('aria-label', tt('barra.ariaTema', 'Alternar entre modo claro e modo escuro'));
    btnTemaEl.title = escuro ? tt('barra.mudarParaClaro', 'Mudar para modo claro') : tt('barra.mudarParaEscuro', 'Mudar para modo escuro');
    const txt = btnTemaEl.querySelector('.btn-tema-txt');
    if (txt) txt.textContent = escuro ? tt('barra.temaClaro', 'Modo claro') : tt('barra.temaEscuro', 'Modo escuro');
  }

  const lblMoeda = document.getElementById('lbl-moeda');
  if (lblMoeda) lblMoeda.textContent = tt('barra.moedaEstimativa', tt('barra.moeda', 'Moeda'));
  popularSeletorMoeda();

  const lblIdioma = document.getElementById('lbl-idioma');
  if (lblIdioma) lblIdioma.textContent = tt('barra.idioma', 'Idioma');

  const selIdioma = document.getElementById('select-idioma');
  if (selIdioma) {
    selIdioma.setAttribute('aria-label', tt('barra.ariaIdioma', 'Selecionar idioma'));
    if (typeof obterIdioma === 'function') selIdioma.value = obterIdioma();
  }

  const btnVoltar = document.getElementById('btn-voltar-inicio');
  if (btnVoltar) {
    const aria = tt('barra.ariaVoltarInicio', 'Voltar à tela inicial e iniciar nova carreira');
    btnVoltar.setAttribute('aria-label', aria);
    btnVoltar.title = aria;
    const txt = btnVoltar.querySelector('.btn-voltar-txt');
    if (txt) txt.textContent = tt('barra.voltarInicio', 'Voltar ao início');
  }
}

// ---------- modal de confirmação: voltar ao início / resetar carreira ----------
let _modalResetEl = null;
let _focoAntesModalReset = null;

function _aoTeclarModalReset(ev) {
  if (!_modalResetEl) return;
  if (ev.key === 'Escape') { ev.preventDefault(); fecharModalConfirmarReset(true); return; }
  if (ev.key === 'Tab') {
    const focaveis = [..._modalResetEl.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')];
    if (!focaveis.length) return;
    const primeiro = focaveis[0], ultimo = focaveis[focaveis.length - 1];
    if (ev.shiftKey && document.activeElement === primeiro) { ev.preventDefault(); ultimo.focus(); }
    else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primeiro.focus(); }
  }
}

function atualizarTextosModalReset() {
  if (!_modalResetEl) return;
  const q = s => _modalResetEl.querySelector(s);
  const tit = q('#modal-reset-titulo'), msg = q('#modal-reset-desc'), btnCanc = q('[data-modal-reset="cancelar"]'), btnConf = q('[data-modal-reset="confirmar"]'), btnFech = q('[data-modal-reset="fechar"]');
  if (tit) tit.textContent = tt('reset.titulo', 'Voltar ao início e resetar carreira?');
  if (msg) msg.textContent = tt('reset.mensagem', 'Todo o progresso da carreira atual será apagado permanentemente e você voltará para a criação do jogador. Deseja continuar?');
  if (btnCanc) btnCanc.textContent = tt('reset.cancelar', 'Cancelar');
  if (btnConf) btnConf.textContent = tt('reset.confirmar', 'Sim, começar nova carreira');
  if (btnFech) btnFech.setAttribute('aria-label', tt('comum.fechar', 'Fechar'));
}

function fecharModalConfirmarReset(restaurarFoco = true) {
  if (!_modalResetEl) return;
  document.removeEventListener('keydown', _aoTeclarModalReset);
  _modalResetEl.remove();
  _modalResetEl = null;
  document.body.classList.remove('modal-aberto');
  if (restaurarFoco && _focoAntesModalReset && _focoAntesModalReset.isConnected && !_focoAntesModalReset.hidden) {
    try { _focoAntesModalReset.focus(); } catch { /* ignora */ }
  }
  _focoAntesModalReset = null;
}

function confirmarResetCarreira() {
  fecharModalConfirmarReset(false); apagar();
  aba = 'temporada'; catFin = 'staff'; aviso = ''; finMsg = null;
  document.body.style.cssText = ''; document.body.className = 'inicio';
  desenhar(true);
}

function abrirModalConfirmarReset() {
  if (emTelaInicial() || _modalResetEl) return;
  _focoAntesModalReset = document.activeElement;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-confirm-backdrop';
  backdrop.innerHTML = `
    <div class="modal-confirm" role="dialog" aria-modal="true" aria-labelledby="modal-reset-titulo" aria-describedby="modal-reset-desc">
      <div class="modal-confirm-cab">
        <div class="modal-confirm-titulo-wrap">
          <span class="modal-confirm-ico" aria-hidden="true">${ICO.alerta}</span>
          <h2 id="modal-reset-titulo"></h2>
        </div>
        <button type="button" class="modal-confirm-fechar" data-modal-reset="fechar" aria-label="Fechar">×</button>
      </div>
      <p id="modal-reset-desc" class="modal-confirm-msg"></p>
      <div class="modal-confirm-acoes">
        <button type="button" class="btn-sec" data-modal-reset="cancelar"></button>
        <button type="button" class="btn-perigo" data-modal-reset="confirmar"></button>
      </div>
    </div>`;

  backdrop.addEventListener('click', ev => {
    if (ev.target === backdrop) fecharModalConfirmarReset(true);
  });
  backdrop.querySelector('[data-modal-reset="fechar"]').addEventListener('click', () => fecharModalConfirmarReset(true));
  backdrop.querySelector('[data-modal-reset="cancelar"]').addEventListener('click', () => fecharModalConfirmarReset(true));
  backdrop.querySelector('[data-modal-reset="confirmar"]').addEventListener('click', confirmarResetCarreira);

  _modalResetEl = backdrop;
  atualizarTextosModalReset();
  document.body.appendChild(backdrop);
  document.body.classList.add('modal-aberto');
  document.addEventListener('keydown', _aoTeclarModalReset);

  const btnCanc = backdrop.querySelector('[data-modal-reset="cancelar"]');
  if (btnCanc) btnCanc.focus();
}

// ---------- tema claro / escuro ----------
function temaAtual() {
  const ds = document.documentElement.dataset.tema;
  if (ds === 'escuro' || ds === 'claro') return ds;
  try { return localStorage.getItem(CHAVE_TEMA) === 'escuro' ? 'escuro' : 'claro'; }
  catch { return 'claro'; }
}

function atualizarCoresDinamicas() {
  if (typeof E === 'undefined' || !E) return;
  document.body.style.cssText = E.clube ? corDoClube(meuClube()) : '';
  app.querySelectorAll('[data-clube]').forEach(el => {
    const c = E.clubes?.[el.dataset.clube];
    if (c) el.style.cssText = corDoClube(c);
  });
}

function aplicarTema(tema, salvar = true) {
  const tTema = tema === 'escuro' ? 'escuro' : 'claro';
  const escuro = tTema === 'escuro';
  document.documentElement.dataset.tema = tTema;
  const metaTema = document.querySelector('meta[name="theme-color"]');
  if (metaTema) metaTema.setAttribute('content', escuro ? '#14171a' : '#f2eee6');
  if (salvar) {
    try { localStorage.setItem(CHAVE_TEMA, tTema); } catch { /* sem armazenamento */ }
  }
  const btn = document.getElementById('btn-tema');
  if (btn) {
    btn.setAttribute('aria-pressed', String(escuro));
    btn.setAttribute('aria-label', tt('barra.ariaTema', 'Alternar entre modo claro e modo escuro'));
    btn.title = escuro ? tt('barra.mudarParaClaro', 'Mudar para modo claro') : tt('barra.mudarParaEscuro', 'Mudar para modo escuro');
    const ico = btn.querySelector('.btn-tema-ico');
    const txt = btn.querySelector('.btn-tema-txt');
    if (ico) ico.innerHTML = escuro ? ICO.sol : ICO.lua;
    if (txt) txt.textContent = escuro ? tt('barra.temaClaro', 'Modo claro') : tt('barra.temaEscuro', 'Modo escuro');
  }
  atualizarCoresDinamicas();
}

function alternarTema() {
  aplicarTema(temaAtual() === 'escuro' ? 'claro' : 'escuro', true);
}

function iniciarBarraSuperior() {
  const icoMoeda = document.querySelector('.controle-moeda-ico'), icoIdioma = document.querySelector('.seletor-idioma-ico');
  if (icoMoeda) icoMoeda.innerHTML = ICO.moeda;
  if (icoIdioma) icoIdioma.innerHTML = ICO.globo;
  const btnVoltar = document.getElementById('btn-voltar-inicio');
  if (btnVoltar) {
    const icoVoltar = btnVoltar.querySelector('.btn-voltar-ico');
    if (icoVoltar) icoVoltar.innerHTML = ICO.voltar;
    btnVoltar.addEventListener('click', abrirModalConfirmarReset);
  }
  const selMoeda = document.getElementById('select-moeda');
  if (selMoeda) {
    popularSeletorMoeda();
    selMoeda.addEventListener('change', ev => { if (typeof definirMoedaEstimativa === 'function') definirMoedaEstimativa(ev.target.value, true); });
  }
  if (typeof aoMudarMoedaEstimativa === 'function') {
    aoMudarMoedaEstimativa(novo => {
      const val = novo || '';
      if (selMoeda && selMoeda.value !== val) selMoeda.value = val;
      atualizarTituloSeletorMoeda();
      if (typeof telaCriar === 'function') { sincronizarCriacaoDoDom(); desenhar(false); }
    });
  }
  const selIdioma = document.getElementById('select-idioma');
  if (selIdioma && typeof IDIOMAS_UI !== 'undefined' && Array.isArray(IDIOMAS_UI)) {
    selIdioma.innerHTML = IDIOMAS_UI.map(info => `<option value="${esc(info.codigo)}">${esc(info.codCurto)} · ${esc(info.nomeNativo)}</option>`).join('');
    if (typeof obterIdioma === 'function') selIdioma.value = obterIdioma();
    selIdioma.addEventListener('change', ev => { if (typeof definirIdioma === 'function') definirIdioma(ev.target.value, true); });
  }
  if (typeof aoMudarIdioma === 'function') {
    aoMudarIdioma(novo => {
      if (selIdioma && selIdioma.value !== novo) selIdioma.value = novo;
      atualizarTextosBarraSuperior(); atualizarTextosModalReset();
      if (typeof telaCriar === 'function') { sincronizarCriacaoDoDom(); desenhar(false); }
    });
  }
  const btnTemaEl = document.getElementById('btn-tema');
  if (btnTemaEl) btnTemaEl.addEventListener('click', alternarTema);
  aplicarTema(temaAtual(), false); atualizarTextosBarraSuperior(); atualizarBotaoVoltarInicio();
}

iniciarBarraSuperior();

const NIVEIS = {
  vest: ['Isolado', 'Poucos amigos', 'Do grupo', 'Querido', 'Líder'],
  tec: ['Encostado', 'Desconfia', 'Te observa', 'Confia em você', 'Homem de confiança'],
  mid: ['Desconhecido', 'Pouco falado', 'Conhecido', 'Famoso', 'Estrela global']
};
const NOMES_REP = { vest: 'Vestiário', tec: 'Treinador', mid: 'Mídia' };

const colunas = () => ehGoleiro() ? [['jogos', 'J', 'jogos'], ['def', 'Def', 'defesas'], ['sg', 'SG', 'sem sofrer gol'], ['sofridos', 'GS', 'gols sofridos']]
  : [['jogos', 'J', 'jogos'], ['gols', 'G', 'gols'], ['ass', 'A', 'assistências'], ['des', 'D', 'desarmes']];
const legenda = () => `<p class="dica">${colunas().map(k => `<b>${k[1]}</b>: ${k[2]}`).join(' · ')}</p>`;

const estante = l => `<div class="estante">${l.map(t => `<figure class="trofeu-card">
  ${t.anos && t.anos.length > 1 ? `<span class="vezes" aria-label="${t.anos.length} títulos">${t.anos.length}x</span>` : ''}
  <div class="trofeu-palco">${trofeu(t.nome, t.forma, t.anos ? (t.anos.length > 1 ? t.anos.length + 'x' : String(t.anos[0]).slice(0, 4)) : t.ano)}</div>
  <figcaption><strong>${esc(t.nome)}</strong><small>${esc(t.anos ? t.anos.join(' · ') : t.onde)}</small></figcaption>
</figure>`).join('')}</div>`;

function agrupar(ind) {
  const g = {}, ordem = ['copadomundo', 'ballon', 'thebest', 'continental', 'mundial', 'medalha', 'liga', 'bola', 'chuteira', 'luva', 'copa', 'estrela', 'escudo', 'placa'];
  E.titulos.filter(t => t.ind === ind).forEach(t => (g[t.nome] ??= { ...t, anos: [] }).anos.push(t.ano + (t.onde ? ` ${t.onde}` : '')));
  return Object.values(g).sort((a, b) => ordem.indexOf(a.forma) - ordem.indexOf(b.forma) || b.anos.length - a.anos.length);
}

const IMPREVISTO_META = {
  doenca: { rotulo: 'Saúde · Doença rara', curto: 'Doença rara' }, infarto: { rotulo: 'Emergência em campo', curto: 'Infarto em campo' },
  assalto: { rotulo: 'Segurança · Assalto', curto: 'Assalto' }, sequestro: { rotulo: 'Segurança · Sequestro', curto: 'Sequestro' }
};

function blocoImprevistos(lista) {
  if (!lista || !lista.length) return '';
  const gravTxt = { fatal: tt('imprevisto.gravFatal', 'Fatal'), alta: tt('imprevisto.gravAlta', 'Grave'), media: tt('imprevisto.gravMedia', 'Alerta') };
  return `<div class="imprevistos-lista" role="region" aria-label="${esc(tt('imprevisto.ariaLista', 'Imprevistos dramáticos'))}">${lista.map(im => {
    const tipo = IMPREVISTO_META[im.tipo] ? im.tipo : 'doenca';
    const grav = ['fatal', 'alta', 'media'].includes(im.gravidade) ? im.gravidade : 'alta';
    return `<article class="imprevisto-card imp-tipo-${tipo} imp-grav-${grav}">
      <div class="imprevisto-topo">
        <span class="imprevisto-badge">${esc(tt('imprevisto.rotulo.' + tipo, IMPREVISTO_META[tipo].rotulo))}</span>
        <div class="imprevisto-meta">
          ${im.semestre ? `<span class="imprevisto-sem">${esc(tt('comum.semestreN', `${im.semestre}º semestre`, { n: im.semestre }))}</span>` : ''}
          <span class="imprevisto-grav">${esc(gravTxt[grav])}</span>
        </div>
      </div>
      <h3>${esc(im.titulo)}</h3>
      <p>${esc(im.texto)}</p>
    </article>`;
  }).join('')}</div>`;
}
