// =====================================================================
// FUNÇÕES DE TRADUÇÃO
// =====================================================================
function interpolar(texto, vars) {
  if (!vars || typeof texto !== 'string') return texto;
  return texto.replace(/\{(\w+)\}/g, (_, k) => (k in vars && vars[k] != null ? String(vars[k]) : `{${k}}`));
}

function t(chave, vars, idiomaForcado) {
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const dic = DICIONARIO[lang];
  let val = dic && Object.prototype.hasOwnProperty.call(dic, chave) ? dic[chave] : undefined;
  if (val === undefined) val = DICIONARIO['pt-BR'][chave];
  if (val === undefined) return chave;
  return interpolar(val, vars);
}

function tPlural(n, chaveSing, chavePlur, vars = {}, idiomaForcado) {
  const numN = Number(n) || 0;
  const chave = Math.abs(numN) === 1 ? chaveSing : chavePlur;
  return `${numN} ${t(chave, { n: numN, ...vars }, idiomaForcado)}`;
}

function tPais(codOuNome, idiomaForcado) {
  if (!codOuNome) return '';
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const raw = String(codOuNome).trim();
  const up = raw.toUpperCase();
  const cod = PAISES_TRAD[up] ? up : PAIS_POR_NOME_PT[raw.toLowerCase()];
  if (!cod) return raw;
  const mapa = PAISES_TRAD[cod];
  return mapa[lang] || mapa['pt-BR'] || raw;
}

function tPosicao(pos, idiomaForcado) {
  if (!pos) return '';
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const raw = String(pos).trim();
  const up = raw.toUpperCase();
  const cod = POSICOES_TRAD[up] ? up : POS_POR_NOME_PT[raw.toLowerCase()];
  if (!cod) return raw;
  const mapa = POSICOES_TRAD[cod];
  return mapa[lang] || mapa['pt-BR'] || raw;
}

function tPos(pos, idiomaForcado) {
  if (!pos) return '';
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const raw = String(pos).trim();
  const up = raw.toUpperCase();
  const cod = POSICOES_SIGLAS_TRAD[up] ? up : POS_POR_NOME_PT[raw.toLowerCase()];
  if (!cod) return raw;
  const mapa = POSICOES_SIGLAS_TRAD[cod];
  return mapa[lang] || mapa['pt-BR'] || raw;
}

function siglaPosicao(pos, idiomaForcado) {
  return tPos(pos, idiomaForcado);
}

function tCompeticao(nome, idiomaForcado) {
  if (!nome) return '';
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const raw = String(nome).trim();
  if (lang === 'pt-BR') return raw;
  if (COMPETICOES_TRAD[raw]?.[lang]) return COMPETICOES_TRAD[raw][lang];
  for (const [pref, trads] of Object.entries(PREFIXOS_PREMIO)) {
    if (raw.startsWith(pref)) {
      const resto = raw.slice(pref.length);
      const prefTrad = trads[lang] || pref;
      return prefTrad + tCompeticao(resto, lang);
    }
  }
  return raw;
}

function tRep(chave, idiomaForcado) {
  if (!chave) return '';
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const raw = String(chave).trim();
  const norm = { vest: 'vest', 'vestiário': 'vest', tec: 'tec', treinador: 'tec', mid: 'mid', 'mídia': 'mid' }[raw.toLowerCase()] || raw;
  return REP_TRAD[norm]?.[lang] || REP_TRAD[norm]?.['pt-BR'] || raw;
}

function tNivel(chaveOuTexto, idxOuVal, idiomaForcado) {
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  if (chaveOuTexto && NIVEIS_TRAD[chaveOuTexto]) {
    const numIdx = typeof idxOuVal === 'number'
      ? (idxOuVal > 4 ? Math.min(4, Math.max(0, Math.floor(idxOuVal / 20))) : Math.min(4, Math.max(0, idxOuVal)))
      : 2;
    return NIVEIS_TRAD[chaveOuTexto][lang]?.[numIdx] || NIVEIS_TRAD[chaveOuTexto]['pt-BR'][numIdx] || '';
  }
  const raw = String(chaveOuTexto || '').trim();
  if (!raw) return '';
  for (const k of ['vest', 'tec', 'mid']) {
    const i = NIVEIS_TRAD[k]['pt-BR'].findIndex(x => x.toLowerCase() === raw.toLowerCase());
    if (i >= 0) return NIVEIS_TRAD[k][lang]?.[i] || raw;
  }
  return raw;
}

function tCatEvento(cat, idiomaForcado) {
  if (!cat) return '';
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const raw = String(cat).trim();
  return CAT_EVENTO_TRAD[raw]?.[lang] || CAT_EVENTO_TRAD[raw]?.['pt-BR'] || raw;
}

function tLegado(titulo, idiomaForcado) {
  if (!titulo) return '';
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const raw = String(titulo).trim();
  if (lang === 'pt-BR') return raw;
  if (LEGADO_TRAD[raw]?.[lang]) return LEGADO_TRAD[raw][lang];
  if (raw.includes(' · ')) {
    const [base, suf] = raw.split(' · ');
    const baseTr = LEGADO_TRAD[base]?.[lang] || base;
    const sufTr = LEGADO_SUFIXOS[suf]?.[lang] || suf;
    return `${baseTr} · ${sufTr}`;
  }
  return raw;
}

function tPapel(papel, idiomaForcado) {
  const mapa = {
    'Craque do time': 'papel.craque',
    Titular: 'papel.titular',
    'Rotação': 'papel.rotacao',
    Reserva: 'papel.reserva',
    'Não relacionado': 'papel.naoRelacionado'
  };
  const ch = mapa[String(papel || '').trim()];
  return ch ? t(ch, null, idiomaForcado) : String(papel || '');
}

function tGrauClube(grauOuKey, idiomaForcado) {
  if (!grauOuKey) return '';
  const key = typeof grauOuKey === 'object'
    ? (grauOuKey.rotuloKey || grauOuKey.rotulo)
    : String(grauOuKey);
  const mapaNome = {
    'Elite Mundial': 'elite_mundial',
    'Grande Potência': 'grande_potencia',
    Tradicional: 'tradicional',
    'Intermediário': 'intermediario',
    'Acesso / Base': 'acesso_base'
  };
  const norm = mapaNome[key] || key;
  const ch = `grau.${norm}`;
  const res = t(ch, null, idiomaForcado);
  return res === ch ? (typeof grauOuKey === 'object' ? grauOuKey.rotulo : String(grauOuKey)) : res;
}

function tFase(fase, idiomaForcado) {
  if (!fase) return '';
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const raw = String(fase).trim();
  if (lang === 'pt-BR') return raw;
  if (FASES_TRAD[raw]?.[lang]) return FASES_TRAD[raw][lang];
  const mLugar = raw.match(/^(\d+)º lugar(?:\s*\(1º turno\))?$/);
  if (mLugar) {
    const pos = mLugar[1];
    const ehTurno = raw.includes('1º turno');
    if (lang === 'en') return ehTurno ? `#${pos} (1st half)` : `#${pos}`;
    if (lang === 'ja') return ehTurno ? `${pos}位（前半戦）` : `${pos}位`;
    if (lang === 'ar') return ehTurno ? `المركز ${pos} (النصف الأول)` : `المركز ${pos}`;
    if (lang === 'de') return ehTurno ? `Platz ${pos} (Hinrunde)` : `Platz ${pos}`;
    if (lang === 'tr') return ehTurno ? `${pos}. sıra (1. yarı)` : `${pos}. sıra`;
    if (lang === 'fr') return ehTurno ? `${pos}e (1re moitié)` : `${pos}e`;
    if (lang === 'nl') return ehTurno ? `${pos}e (1e helft)` : `${pos}e`;
    if (lang === 'es') return ehTurno ? `${pos}.º (1.ª vuelta)` : `${pos}.º`;
    if (lang === 'it') return ehTurno ? `${pos}º (andata)` : `${pos}º`;
  }
  return raw;
}

function tEvento(ev, idiomaForcado) {
  if (!ev || typeof ev !== 'object') return ev;
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  const catTrad = tCatEvento(ev.cat || 'Carreira', lang);
  const tr = EVENTOS_TRAD[ev.id]?.[lang];
  if (!tr) {
    return { ...ev, catTrad };
  }
  const offset = (Array.isArray(ev.op) && Array.isArray(tr.op) && ev.op.length > tr.op.length)
    ? (ev.op.length - tr.op.length)
    : 0;
  const op = Array.isArray(ev.op)
    ? ev.op.map((o, i) => {
      const idx = i - offset;
      if (idx < 0) return o;
      const tOp = tr.op?.[idx] || o.t;
      const rTr = tr.r?.[idx];
      if (Array.isArray(o.sorte) && Array.isArray(rTr)) {
        return { ...o, t: tOp, sorte: o.sorte.map((s, k) => (rTr[k] ? { ...s, r: rTr[k] } : s)) };
      }
      return { ...o, t: tOp, r: typeof rTr === 'string' && rTr ? rTr : o.r };
    })
    : ev.op;
  return {
    ...ev,
    catTrad,
    quem: tr.quem || ev.quem,
    t: tr.t || ev.t,
    d: tr.d || ev.d,
    op
  };
}

function tFinanca(item, idiomaForcado) {
  if (!item || typeof item !== 'object') return item;
  const lang = normalizarIdioma(idiomaForcado || obterIdioma());
  // Categoria financeira
  if (FINANCAS_CAT_TRAD[item.id] && !('custo' in item)) {
    const trCat = FINANCAS_CAT_TRAD[item.id][lang] || FINANCAS_CAT_TRAD[item.id]['pt-BR'];
    return { ...item, nome: trCat.nome, sub: trCat.sub };
  }
  const trItem = FINANCAS_ITENS_TRAD[item.id]?.[lang];
  const retorno = item.retorno
    ? { ...item.retorno, riscoTxt: FINANCAS_RISCO_TRAD[item.retorno.riscoTxt]?.[lang] || item.retorno.riscoTxt }
    : item.retorno;
  if (!trItem) return retorno !== item.retorno ? { ...item, retorno } : item;
  return {
    ...item,
    nome: trItem[0] || item.nome,
    desc: trItem[1] || item.desc,
    retorno
  };
}
