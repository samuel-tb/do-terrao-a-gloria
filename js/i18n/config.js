// ===== INTERNACIONALIZAÇÃO (i18n) & FORMATAÇÃO DE MOEDAS =====
// Suporta os idiomas de todos os 16 países jogáveis em PAISES (incluindo pt-BR e pt-PT),
// moeda real da liga atual e moeda opcional de estimativa/conversão.
// Unidade monetária base do motor: BRL (salários, caixa, finanças, prêmios, multas e resgates);
// valor de mercado e taxas de transferência são calculados em EUR (motor-base.js).

const CHAVE_IDIOMA = 'dtg_idioma';
const CHAVE_MOEDA_ESTIMATIVA = 'dtg_moeda_estimativa';
const UNIDADE_BASE_MOEDA = 'BRL';
const TAXA_BRL_POR_EUR = 6.0;

const IDIOMAS_UI = [
  { codigo: 'pt-BR', codCurto: 'PT-BR', nome: 'Português (Brasil)', nomeNativo: 'Português (Brasil)', pais: 'BRA', bandeira: '🇧🇷', locale: 'pt-BR', dir: 'ltr' },
  { codigo: 'pt-PT', codCurto: 'PT-PT', nome: 'Português (Portugal)', nomeNativo: 'Português (Portugal)', pais: 'POR', bandeira: '🇵🇹', locale: 'pt-PT', dir: 'ltr' },
  { codigo: 'es', codCurto: 'ES', nome: 'Espanhol', nomeNativo: 'Español', pais: 'ESP', bandeira: '🇪🇸', locale: 'es-ES', dir: 'ltr' },
  { codigo: 'en', codCurto: 'EN', nome: 'Inglês', nomeNativo: 'English', pais: 'ING', bandeira: '🇬🇧', locale: 'en-GB', dir: 'ltr' },
  { codigo: 'it', codCurto: 'IT', nome: 'Italiano', nomeNativo: 'Italiano', pais: 'ITA', bandeira: '🇮🇹', locale: 'it-IT', dir: 'ltr' },
  { codigo: 'de', codCurto: 'DE', nome: 'Alemão', nomeNativo: 'Deutsch', pais: 'ALE', bandeira: '🇩🇪', locale: 'de-DE', dir: 'ltr' },
  { codigo: 'fr', codCurto: 'FR', nome: 'Francês', nomeNativo: 'Français', pais: 'FRA', bandeira: '🇫🇷', locale: 'fr-FR', dir: 'ltr' },
  { codigo: 'nl', codCurto: 'NL', nome: 'Holandês', nomeNativo: 'Nederlands', pais: 'HOL', bandeira: '🇳🇱', locale: 'nl-NL', dir: 'ltr' },
  { codigo: 'tr', codCurto: 'TR', nome: 'Turco', nomeNativo: 'Türkçe', pais: 'TUR', bandeira: '🇹🇷', locale: 'tr-TR', dir: 'ltr' },
  { codigo: 'ja', codCurto: 'JA', nome: 'Japonês', nomeNativo: '日本語', pais: 'JAP', bandeira: '🇯🇵', locale: 'ja-JP', dir: 'ltr' },
  { codigo: 'ar', codCurto: 'AR', nome: 'Árabe', nomeNativo: 'العربية', pais: 'ARA', bandeira: '🇸🇦', locale: 'ar-SA', dir: 'rtl' }
];

const MAPA_IDIOMAS = Object.fromEntries(IDIOMAS_UI.map(x => [x.codigo, x]));

const IDIOMA_POR_PAIS = {
  BRA: 'pt-BR', POR: 'pt-PT',
  ARG: 'es', URU: 'es', COL: 'es', MEX: 'es', ESP: 'es',
  EUA: 'en', ING: 'en',
  ITA: 'it', ALE: 'de', FRA: 'fr', HOL: 'nl', TUR: 'tr', JAP: 'ja', ARA: 'ar'
};

// Moedas padrão dos 16 países (espelha PAISES[cod].moeda com símbolos não-ambíguos para exibição)
const MOEDAS_FALLBACK = {
  BRA: { codigo: 'BRL', simbolo: 'R$', taxaPorEur: 6.0, taxaPorBrl: 1, casasDecimais: 2 },
  ARG: { codigo: 'ARS', simbolo: 'AR$', taxaPorEur: 1080, taxaPorBrl: 180, casasDecimais: 0 },
  URU: { codigo: 'UYU', simbolo: '$U', taxaPorEur: 44, taxaPorBrl: 44 / 6, casasDecimais: 0 },
  COL: { codigo: 'COP', simbolo: 'COP$', taxaPorEur: 4400, taxaPorBrl: 4400 / 6, casasDecimais: 0 },
  MEX: { codigo: 'MXN', simbolo: 'MX$', taxaPorEur: 21, taxaPorBrl: 3.5, casasDecimais: 2 },
  EUA: { codigo: 'USD', simbolo: 'US$', taxaPorEur: 1.08, taxaPorBrl: 0.18, casasDecimais: 2 },
  POR: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 1 / 6, casasDecimais: 2 },
  ESP: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 1 / 6, casasDecimais: 2 },
  ING: { codigo: 'GBP', simbolo: '£', taxaPorEur: 0.85, taxaPorBrl: 0.85 / 6, casasDecimais: 2 },
  ITA: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 1 / 6, casasDecimais: 2 },
  ALE: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 1 / 6, casasDecimais: 2 },
  FRA: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 1 / 6, casasDecimais: 2 },
  HOL: { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 1 / 6, casasDecimais: 2 },
  TUR: { codigo: 'TRY', simbolo: '₺', taxaPorEur: 38, taxaPorBrl: 38 / 6, casasDecimais: 2 },
  ARA: { codigo: 'SAR', simbolo: 'SAR', taxaPorEur: 4.05, taxaPorBrl: 0.675, casasDecimais: 2 },
  JAP: { codigo: 'JPY', simbolo: '¥', taxaPorEur: 165, taxaPorBrl: 27.5, casasDecimais: 0 }
};

const SIMBOLO_EXIBICAO_MOEDA = {
  BRL: 'R$', EUR: '€', GBP: '£', USD: 'US$', ARS: 'AR$',
  UYU: '$U', COP: 'COP$', MXN: 'MX$', TRY: '₺', SAR: 'SAR', JPY: '¥'
};

const MOEDAS_SUPORTADAS = [
  { codigo: 'BRL', simbolo: 'R$', taxaPorEur: 6.0, taxaPorBrl: 1, casasDecimais: 2 },
  { codigo: 'EUR', simbolo: '€', taxaPorEur: 1, taxaPorBrl: 1 / 6, casasDecimais: 2 },
  { codigo: 'USD', simbolo: 'US$', taxaPorEur: 1.08, taxaPorBrl: 0.18, casasDecimais: 2 },
  { codigo: 'GBP', simbolo: '£', taxaPorEur: 0.85, taxaPorBrl: 0.85 / 6, casasDecimais: 2 },
  { codigo: 'JPY', simbolo: '¥', taxaPorEur: 165, taxaPorBrl: 27.5, casasDecimais: 0 },
  { codigo: 'SAR', simbolo: 'SAR', taxaPorEur: 4.05, taxaPorBrl: 0.675, casasDecimais: 2 },
  { codigo: 'ARS', simbolo: 'AR$', taxaPorEur: 1080, taxaPorBrl: 180, casasDecimais: 0 },
  { codigo: 'MXN', simbolo: 'MX$', taxaPorEur: 21, taxaPorBrl: 3.5, casasDecimais: 2 },
  { codigo: 'TRY', simbolo: '₺', taxaPorEur: 38, taxaPorBrl: 38 / 6, casasDecimais: 2 },
  { codigo: 'UYU', simbolo: '$U', taxaPorEur: 44, taxaPorBrl: 44 / 6, casasDecimais: 0 },
  { codigo: 'COP', simbolo: 'COP$', taxaPorEur: 4400, taxaPorBrl: 4400 / 6, casasDecimais: 0 }
];

const MAPA_MOEDAS = Object.fromEntries(MOEDAS_SUPORTADAS.map(m => [m.codigo, m]));

const NOMES_MOEDAS_TRAD = {
  BRL: { 'pt-BR': 'Real brasileiro', 'pt-PT': 'Real brasileiro', es: 'Real brasileño', en: 'Brazilian Real', it: 'Real brasiliano', de: 'Brasilianischer Real', fr: 'Réal brésilien', nl: 'Braziliaanse real', tr: 'Brezilya Reali', ja: 'ブラジル・レアル', ar: 'ريال برازيلي' },
  EUR: { 'pt-BR': 'Euro', 'pt-PT': 'Euro', es: 'Euro', en: 'Euro', it: 'Euro', de: 'Euro', fr: 'Euro', nl: 'Euro', tr: 'Euro', ja: 'ユーロ', ar: 'يورو' },
  USD: { 'pt-BR': 'Dólar americano', 'pt-PT': 'Dólar americano', es: 'Dólar estadounidense', en: 'US Dollar', it: 'Dollaro USA', de: 'US-Dollar', fr: 'Dollar américain', nl: 'Amerikaanse dollar', tr: 'ABD Doları', ja: '米ドル', ar: 'دولار أمريكي' },
  GBP: { 'pt-BR': 'Libra esterlina', 'pt-PT': 'Libra esterlina', es: 'Libra esterlina', en: 'British Pound', it: 'Sterlina britannica', de: 'Britisches Pfund', fr: 'Livre sterling', nl: 'Britse pond', tr: 'İngiliz Sterlini', ja: '英ポンド', ar: 'جنيه إسترليني' },
  JPY: { 'pt-BR': 'Iene japonês', 'pt-PT': 'Iene japonês', es: 'Yen japonés', en: 'Japanese Yen', it: 'Yen giapponese', de: 'Japanischer Yen', fr: 'Yen japonais', nl: 'Japanse yen', tr: 'Japon Yeni', ja: '日本円', ar: 'ين ياباني' },
  SAR: { 'pt-BR': 'Riyal saudita', 'pt-PT': 'Riyal saudita', es: 'Riyal saudí', en: 'Saudi Riyal', it: 'Riyal saudita', de: 'Saudi-Riyal', fr: 'Riyal saoudien', nl: 'Saudische riyal', tr: 'Suudi Riyali', ja: 'サウジ・リヤル', ar: 'ريال سعودي' },
  ARS: { 'pt-BR': 'Peso argentino', 'pt-PT': 'Peso argentino', es: 'Peso argentino', en: 'Argentine Peso', it: 'Peso argentino', de: 'Argentinischer Peso', fr: 'Peso argentin', nl: 'Argentijnse peso', tr: 'Arjantin Pesosu', ja: 'アルゼンチン・ペソ', ar: 'بيزو أرجنتيني' },
  MXN: { 'pt-BR': 'Peso mexicano', 'pt-PT': 'Peso mexicano', es: 'Peso mexicano', en: 'Mexican Peso', it: 'Peso messicano', de: 'Mexikanischer Peso', fr: 'Peso mexicain', nl: 'Mexicaanse peso', tr: 'Meksika Pesosu', ja: 'メキシコ・ペソ', ar: 'بيزو مكسيكي' },
  TRY: { 'pt-BR': 'Lira turca', 'pt-PT': 'Lira turca', es: 'Lira turca', en: 'Turkish Lira', it: 'Lira turca', de: 'Türkische Lira', fr: 'Livre turque', nl: 'Turkse lira', tr: 'Türk Lirası', ja: 'トルコ・リラ', ar: 'ليرة تركية' },
  UYU: { 'pt-BR': 'Peso uruguaio', 'pt-PT': 'Peso uruguaio', es: 'Peso uruguayo', en: 'Uruguayan Peso', it: 'Peso uruguaiano', de: 'Uruguayischer Peso', fr: 'Peso uruguayen', nl: 'Uruguayaanse peso', tr: 'Uruguay Pesosu', ja: 'ウルグアイ・ペソ', ar: 'بيزو أوروغواياني' },
  COP: { 'pt-BR': 'Peso colombiano', 'pt-PT': 'Peso colombiano', es: 'Peso colombiano', en: 'Colombian Peso', it: 'Peso colombiano', de: 'Kolumbianischer Peso', fr: 'Peso colombien', nl: 'Colombiaanse peso', tr: 'Kolombiya Pesosu', ja: 'コロンビア・ペソ', ar: 'بيزو كولومبي' }
};

const SUFIXOS_NUM = {
  'pt-BR': { k: 'mil', m: 'mi', b: 'bi', t: 'tri' },
  'pt-PT': { k: 'mil', m: 'M', b: 'MM', t: 'B' },
  es: { k: 'mil', m: 'M', b: 'MM', t: 'B' },
  en: { k: 'K', m: 'M', b: 'B', t: 'T' },
  it: { k: 'mila', m: 'M', b: 'Mld', t: 'Bln' },
  de: { k: 'Tsd.', m: 'Mio.', b: 'Mrd.', t: 'Bio.' },
  fr: { k: 'k', m: 'M', b: 'Md', t: 'Bn' },
  nl: { k: 'k', m: 'mln.', b: 'mld.', t: 'bln.' },
  tr: { k: 'B', m: 'Mn', b: 'Mr', t: 'Tn' },
  ja: { k: 'K', m: 'M', b: 'B', t: 'T' },
  ar: { k: 'ألف', m: 'مليون', b: 'مليار', t: 'تريليون' }
};

let _moedaEstimativa = null;
const _ouvintesMoedaEstimativa = new Set();

let _idiomaAtual = null;
const _ouvintesIdioma = new Set();

function normalizarIdioma(cod) {
  if (!cod) return 'pt-BR';
  const raw = String(cod).trim();
  if (MAPA_IDIOMAS[raw]) return raw;
  const up = raw.toUpperCase();
  if (IDIOMA_POR_PAIS[up]) return IDIOMA_POR_PAIS[up];
  const low = raw.toLowerCase().replace('_', '-');
  if (low === 'pt' || low === 'pt-br') return 'pt-BR';
  if (low === 'pt-pt') return 'pt-PT';
  const base = low.split('-')[0];
  if (MAPA_IDIOMAS[base]) return base;
  return 'pt-BR';
}

function obterIdioma() {
  if (_idiomaAtual && MAPA_IDIOMAS[_idiomaAtual]) return _idiomaAtual;
  let salvo = null;
  try {
    if (typeof localStorage !== 'undefined') salvo = localStorage.getItem(CHAVE_IDIOMA);
  } catch { /* sem armazenamento */ }
  _idiomaAtual = normalizarIdioma(salvo || 'pt-BR');
  return _idiomaAtual;
}

function obterInfoIdioma(cod) {
  return MAPA_IDIOMAS[normalizarIdioma(cod || obterIdioma())] || IDIOMAS_UI[0];
}

function aplicarAtributosDocumentoIdioma(info) {
  if (typeof document === 'undefined' || !document.documentElement) return;
  document.documentElement.lang = info.locale;
  document.documentElement.dir = info.dir;
  document.documentElement.dataset.idioma = info.codigo;
}

function definirIdioma(cod, salvar = true) {
  const novo = normalizarIdioma(cod);
  const mudou = _idiomaAtual !== novo;
  _idiomaAtual = novo;
  const info = obterInfoIdioma(novo);
  if (salvar) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(CHAVE_IDIOMA, novo);
    } catch { /* sem armazenamento */ }
  }
  aplicarAtributosDocumentoIdioma(info);
  for (const fn of _ouvintesIdioma) {
    try { fn(novo, info); } catch { /* ignora erro em ouvinte */ }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    window.dispatchEvent(new CustomEvent('dtg:idioma', { detail: { ...info, mudou } }));
  }
  return info;
}

function aoMudarIdioma(cb) {
  if (typeof cb !== 'function') return () => {};
  _ouvintesIdioma.add(cb);
  return () => _ouvintesIdioma.delete(cb);
}

// Cada idioma preenche a sua parte no próprio arquivo (js/i18n/<idioma>.js)
const DICIONARIO = {};
