// ===== i18n: CONTAGEM 3..2..1 DO MODO JOGAR (11 IDIOMAS) =====
(function () {
  const UI = {
    'pt-BR': { 'jogar.contagemJa': 'JÁ!' },
    'pt-PT': { 'jogar.contagemJa': 'JÁ!' },
    es: { 'jogar.contagemJa': '¡YA!' },
    en: { 'jogar.contagemJa': 'GO!' },
    fr: { 'jogar.contagemJa': 'PARTEZ !' },
    de: { 'jogar.contagemJa': 'LOS!' },
    it: { 'jogar.contagemJa': 'VIA!' },
    nl: { 'jogar.contagemJa': 'START!' },
    tr: { 'jogar.contagemJa': 'BAŞLA!' },
    ar: { 'jogar.contagemJa': 'انطلق!' },
    ja: { 'jogar.contagemJa': 'スタート！' }
  };
  for (const [lang, mapa] of Object.entries(UI)) {
    if (!DICIONARIO[lang]) DICIONARIO[lang] = {};
    Object.assign(DICIONARIO[lang], mapa);
  }
})();
