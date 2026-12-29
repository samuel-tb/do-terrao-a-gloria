// =====================================================================
// FORMATAÇÃO NUMÉRICA E MONETÁRIA (MOEDA REAL DA LIGA + ESTIMATIVA)
// =====================================================================
function escHtmlI18n(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function nomeMoedaTrad(codigo, idiomaForcado) {
  const cod = String(codigo || '').trim().toUpperCase();
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  return NOMES_MOEDAS_TRAD[cod]?.[lang] || NOMES_MOEDAS_TRAD[cod]?.['pt-BR'] || cod;
}

function normalizarCodigoMoeda(codigo) {
  if (!codigo) return '';
  if (typeof codigo === 'object' && codigo.codigo) return normalizarCodigoMoeda(codigo.codigo);
  const up = String(codigo).trim().toUpperCase();
  if (!up || up === 'NONE' || up === 'LIGA' || up === 'AUTO') return '';
  if (MAPA_MOEDAS[up]) return up;
  const dePais = obterTabelaMoedaPais(up);
  if (dePais?.codigo && MAPA_MOEDAS[dePais.codigo]) return dePais.codigo;
  return '';
}

function obterMoedaInfo(codigoOuObj, idiomaForcado) {
  const cod = normalizarCodigoMoeda(codigoOuObj) || 'BRL';
  const base = MAPA_MOEDAS[cod] || MAPA_MOEDAS.BRL;
  return {
    codigo: base.codigo,
    simbolo: SIMBOLO_EXIBICAO_MOEDA[base.codigo] || base.simbolo,
    nome: nomeMoedaTrad(base.codigo, idiomaForcado),
    taxaPorEur: base.taxaPorEur,
    taxaPorBrl: base.codigo === 'BRL' ? 1 : base.taxaPorEur / TAXA_BRL_POR_EUR,
    casasDecimais: base.casasDecimais
  };
}

function listarMoedasSuportadas(idiomaForcado) {
  return MOEDAS_SUPORTADAS.map(m => ({
    codigo: m.codigo,
    simbolo: SIMBOLO_EXIBICAO_MOEDA[m.codigo] || m.simbolo,
    nome: nomeMoedaTrad(m.codigo, idiomaForcado),
    taxaPorEur: m.taxaPorEur,
    taxaPorBrl: m.codigo === 'BRL' ? 1 : m.taxaPorEur / TAXA_BRL_POR_EUR,
    casasDecimais: m.casasDecimais
  }));
}

function obterTabelaMoedaPais(paisCod, idiomaForcado) {
  if (!paisCod) return null;
  const cod = String(paisCod).trim().toUpperCase();
  const base = (typeof PAISES !== 'undefined' && PAISES?.[cod]?.moeda)
    ? PAISES[cod].moeda
    : MOEDAS_FALLBACK[cod];
  if (!base) return null;
  const taxaEur = Number(base.taxaPorEur) || MAPA_MOEDAS[base.codigo]?.taxaPorEur || 1;
  const taxaBrl = base.codigo === 'BRL'
    ? 1
    : (taxaEur ? taxaEur / TAXA_BRL_POR_EUR : (Number(base.taxaPorBrl) || 1));
  return {
    codigo: base.codigo,
    simbolo: SIMBOLO_EXIBICAO_MOEDA[base.codigo] || base.simbolo,
    nome: nomeMoedaTrad(base.codigo, idiomaForcado),
    taxaPorEur: taxaEur,
    taxaPorBrl: taxaBrl,
    casasDecimais: typeof base.casasDecimais === 'number' ? base.casasDecimais : 2,
    pais: cod
  };
}

function obterPaisDaLiga(estado) {
  if (typeof estado === 'string') {
    const up = estado.trim().toUpperCase();
    if (obterTabelaMoedaPais(up)) return up;
  }
  const st = (estado && typeof estado === 'object')
    ? estado
    : (typeof E !== 'undefined' && E ? E : null);
  if (st) {
    if (st.clube && st.clubes?.[st.clube]?.pais && obterTabelaMoedaPais(st.clubes[st.clube].pais)) {
      return String(st.clubes[st.clube].pais).toUpperCase();
    }
    if (!st.clubes && st.pais && obterTabelaMoedaPais(st.pais)) {
      return String(st.pais).toUpperCase();
    }
    if (st.paisInicial && obterTabelaMoedaPais(st.paisInicial)) {
      return String(st.paisInicial).toUpperCase();
    }
    if (st.j?.nac && obterTabelaMoedaPais(st.j.nac)) {
      return String(st.j.nac).toUpperCase();
    }
  }
  return 'BRA';
}

function obterPaisOrigemPadrao(paisOrigemCod) {
  return obterPaisDaLiga(paisOrigemCod);
}

function obterMoedaDaLiga(estado, idiomaForcado) {
  const paisCod = obterPaisDaLiga(estado);
  return obterTabelaMoedaPais(paisCod, idiomaForcado) || { ...obterMoedaInfo('BRL', idiomaForcado), pais: 'BRA' };
}

function obterMoedaEstimativa() {
  if (_moedaEstimativa !== null) return _moedaEstimativa;
  let salvo = '';
  try {
    if (typeof localStorage !== 'undefined') salvo = localStorage.getItem(CHAVE_MOEDA_ESTIMATIVA) || '';
  } catch { /* sem armazenamento */ }
  _moedaEstimativa = normalizarCodigoMoeda(salvo);
  return _moedaEstimativa;
}

function definirMoedaEstimativa(codigo, salvar = true) {
  const novo = normalizarCodigoMoeda(codigo);
  const atual = obterMoedaEstimativa();
  const mudou = atual !== novo;
  _moedaEstimativa = novo;
  if (salvar) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(CHAVE_MOEDA_ESTIMATIVA, novo);
    } catch { /* sem armazenamento */ }
  }
  const moeda = novo ? obterMoedaInfo(novo) : null;
  for (const fn of _ouvintesMoedaEstimativa) {
    try { fn(novo, moeda); } catch { /* ignora erro em ouvinte */ }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    window.dispatchEvent(new CustomEvent('dtg:moeda-estimativa', { detail: { codigo: novo, moeda, mudou } }));
  }
  return novo;
}

function aoMudarMoedaEstimativa(cb) {
  if (typeof cb !== 'function') return () => {};
  _ouvintesMoedaEstimativa.add(cb);
  return () => _ouvintesMoedaEstimativa.delete(cb);
}

function converterValorBase(valorBase, moedaDestino, unidadeBase = UNIDADE_BASE_MOEDA) {
  const n = Number(valorBase) || 0;
  const m = typeof moedaDestino === 'object' && moedaDestino?.codigo
    ? moedaDestino
    : obterMoedaInfo(moedaDestino);
  const base = String(unidadeBase || UNIDADE_BASE_MOEDA).trim().toUpperCase();
  if (base === 'EUR') {
    return n * (m.taxaPorEur || 1);
  }
  if (base === m.codigo) return n;
  if (base !== 'BRL' && MAPA_MOEDAS[base]) {
    const origem = obterMoedaInfo(base);
    return (n / (origem.taxaPorEur || 1)) * (m.taxaPorEur || 1);
  }
  return m.codigo === 'BRL' ? n : n * (m.taxaPorBrl ?? 1);
}

function formatarNumero(valor, idiomaForcado, casasDecimais = 0) {
  const info = obterInfoIdioma(idiomaForcado);
  const casas = Math.max(0, Number(casasDecimais) || 0);
  const numV = Number(valor) || 0;
  const n = casas > 0 ? numV : Math.round(numV);
  try {
    return n.toLocaleString(info.locale, { minimumFractionDigits: casas, maximumFractionDigits: casas });
  } catch {
    return casas > 0 ? n.toFixed(casas) : String(Math.round(n));
  }
}

function formatarNumeroCurto(valor, idiomaForcado) {
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const info = obterInfoIdioma(lang);
  const suf = SUFIXOS_NUM[lang] || SUFIXOS_NUM['pt-BR'];
  const numV = Number(valor) || 0;
  const neg = numV < 0;
  const a = Math.abs(numV);
  const fmt = (x, u) => {
    const arred = x >= 100 ? Math.round(x) : Math.round(x * 10) / 10;
    let txt;
    try {
      txt = arred.toLocaleString(info.locale, { maximumFractionDigits: x >= 100 ? 0 : 1 });
    } catch {
      txt = String(arred);
    }
    const esp = (u === 'K' || u === 'M' || u === 'B' || u === 'T' || u === 'k') ? '' : ' ';
    return `${txt}${esp}${u}`;
  };
  let corpo;
  if (a >= 1e12 && suf.t) corpo = fmt(a / 1e12, suf.t);
  else if (a >= 1e9) corpo = fmt(a / 1e9, suf.b);
  else if (a >= 1e6) corpo = fmt(a / 1e6, suf.m);
  else if (a >= 1e3) corpo = fmt(a / 1e3, suf.k);
  else corpo = formatarNumero(a, lang, 0);
  return (neg && a > 0 ? '-' : '') + corpo;
}

function formatarComSimbolo(valor, moeda, opcoes = {}) {
  const lang = normalizarIdioma(opcoes.idioma || obterIdioma());
  const m = moeda || obterMoedaInfo('BRL', lang);
  const n = Number(valor) || 0;
  const neg = n < 0;
  const sinal = opcoes.sinal ? (n > 0 ? '+' : neg ? '-' : '') : (neg ? '-' : '');
  const compacto = opcoes.compacto !== false;
  const abs = Math.abs(n);
  const casas = m.casasDecimais === 0 ? 0 : (opcoes.mostrarDecimais ? m.casasDecimais : 0);
  const corpo = compacto ? formatarNumeroCurto(abs, lang) : formatarNumero(abs, lang, casas);
  const simb = m.simbolo || 'R$';
  return `${sinal}${simb} ${corpo}`;
}

/**
 * Formata um valor da unidade base do motor (BRL por padrão; passe opcoes.unidadeBase = 'EUR' para valor de mercado)
 * em qualquer moeda específica suportada.
 */
function formatarValorNaMoeda(valorBase, codigoMoeda, opcoes = {}) {
  const moeda = obterMoedaInfo(codigoMoeda, opcoes.idioma);
  const convertido = converterValorBase(valorBase, moeda, opcoes.unidadeBase);
  return formatarComSimbolo(convertido, moeda, opcoes);
}

/**
 * Formata um valor da unidade base do motor na moeda real da liga onde o jogador atua.
 */
function formatarValorLiga(valorBase, estado, opcoes = {}) {
  const ref = opcoes.pais || estado;
  const moedaLiga = obterMoedaDaLiga(ref, opcoes.idioma);
  const convertido = converterValorBase(valorBase, moedaLiga, opcoes.unidadeBase);
  return formatarComSimbolo(convertido, moedaLiga, opcoes);
}

/**
 * Formata valor na moeda da liga atual e, quando o usuário escolheu uma moeda de estimativa
 * diferente da moeda da liga, inclui a conversão aproximada (ex.: '≈ R$ 2,4 mi').
 */
function formatarValorComEstimativa(valorBase, estado, opcoes = {}) {
  const ref = opcoes.pais || estado;
  const moedaLigaObj = opcoes.moedaPrincipal
    ? obterMoedaInfo(opcoes.moedaPrincipal, opcoes.idioma)
    : obterMoedaDaLiga(ref, opcoes.idioma);
  const moedaLiga = moedaLigaObj.codigo;
  const principal = formatarValorNaMoeda(valorBase, moedaLiga, opcoes);
  const moedaEstimativa = ('moedaEstimativa' in opcoes)
    ? normalizarCodigoMoeda(opcoes.moedaEstimativa)
    : obterMoedaEstimativa();
  const mostrarEst = !opcoes.semEstimativa && !!moedaEstimativa && moedaEstimativa !== moedaLiga;
  const estimativa = mostrarEst
    ? `≈ ${formatarValorNaMoeda(valorBase, moedaEstimativa, opcoes)}`
    : '';
  const texto = estimativa ? `${principal} (${estimativa})` : principal;
  return { principal, estimativa, texto, moedaLiga, moedaEstimativa };
}

function formatarValorComEstimativaHtml(valorBase, estado, opcoes = {}) {
  const { principal, estimativa } = formatarValorComEstimativa(valorBase, estado, opcoes);
  if (!estimativa) return `<span class="valor-duplo"><span>${escHtmlI18n(principal)}</span></span>`;
  return `<span class="valor-duplo"><span>${escHtmlI18n(principal)}</span><span class="moeda-local">${escHtmlI18n(estimativa)}</span></span>`;
}

/**
 * Formata valores monetários armazenados em BRL no motor (salário, caixa, patrimônio, finanças).
 * Usa a moeda real da liga atual como principal e inclui a estimativa quando selecionada pelo usuário.
 * Compatível com chamadas antigas: aceita paisOuEstado (código de país, objeto E ou null) e opcoes.forcarBrl / opcoes.moeda.
 */
function formatarMoeda(valorBrl, paisOuEstado, opcoes = {}) {
  if (opcoes.forcarBrl) {
    return formatarValorNaMoeda(valorBrl, 'BRL', opcoes);
  }
  if (opcoes.moeda) {
    if (opcoes.incluirEstimativa) {
      return formatarValorComEstimativa(valorBrl, paisOuEstado, { ...opcoes, moedaPrincipal: opcoes.moeda }).texto;
    }
    return formatarValorNaMoeda(valorBrl, opcoes.moeda, opcoes);
  }
  if (opcoes.semEstimativa) {
    return formatarValorLiga(valorBrl, paisOuEstado, opcoes);
  }
  return formatarValorComEstimativa(valorBrl, paisOuEstado, opcoes).texto;
}

/**
 * Formata valor de mercado (calculado em EUR pelo motor) na moeda da liga atual,
 * incluindo estimativa se o usuário tiver selecionado uma moeda de estimativa diferente.
 * Passe opcoes.apenasEur = true para exibir somente em EUR (compatibilidade legada).
 */
function formatarValorMercado(valorEur, paisOuEstado, opcoes = {}) {
  if (opcoes.apenasEur) {
    return formatarValorNaMoeda(valorEur, 'EUR', { ...opcoes, unidadeBase: 'EUR' });
  }
  return formatarValorComEstimativa(valorEur, paisOuEstado, { ...opcoes, unidadeBase: 'EUR' }).texto;
}

/**
 * Formata valor de mercado em HTML usando as classes CSS .valor-duplo e .moeda-local.
 */
function formatarValorMercadoHtml(valorEur, paisOuEstado, opcoes = {}) {
  if (opcoes.apenasEur) {
    const eurTxt = formatarValorNaMoeda(valorEur, 'EUR', { ...opcoes, unidadeBase: 'EUR' });
    return `<span class="valor-duplo"><span>${escHtmlI18n(eurTxt)}</span></span>`;
  }
  return formatarValorComEstimativaHtml(valorEur, paisOuEstado, { ...opcoes, unidadeBase: 'EUR' });
}

// =====================================================================
// INICIALIZAÇÃO & EXPOSIÇÃO GLOBAL
// =====================================================================
(function iniciarI18n() {
  const info = obterInfoIdioma(obterIdioma());
  aplicarAtributosDocumentoIdioma(info);

  const api = {
    CHAVE_IDIOMA,
    CHAVE_MOEDA_ESTIMATIVA,
    UNIDADE_BASE_MOEDA,
    IDIOMAS_UI,
    MOEDAS_SUPORTADAS,
    obterIdioma,
    obterInfoIdioma,
    normalizarIdioma,
    definirIdioma,
    aoMudarIdioma,
    t,
    tPlural,
    tPais,
    tPosicao,
    tPos,
    siglaPosicao,
    tCompeticao,
    tNivel,
    tRep,
    tCatEvento,
    tLegado,
    tPapel,
    tGrauClube,
    tFase,
    tEvento,
    tFinanca,
    listarMoedasSuportadas,
    obterPaisDaLiga,
    obterTabelaMoedaPais,
    obterMoedaDaLiga,
    obterMoedaEstimativa,
    definirMoedaEstimativa,
    aoMudarMoedaEstimativa,
    formatarNumero,
    formatarNumeroCurto,
    formatarValorNaMoeda,
    formatarValorLiga,
    formatarValorComEstimativa,
    formatarValorComEstimativaHtml,
    formatarMoeda,
    formatarValorMercado,
    formatarValorMercadoHtml
  };

  if (typeof window !== 'undefined') {
    Object.assign(window, api);
    window.I18N = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})();
