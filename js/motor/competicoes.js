// ===== MOTOR: LIGAS, MATA-MATAS E VAGAS CONTINENTAIS =====
// ---------- competições ----------
function simularLiga(times, jogos) {
  const media = soma(times, t => t.fs) / times.length;
  const tab = times.map(t => ({ id: t.id, ppg: limitar(1.37 + (t.fs - media) * 0.085 + normal(0, 0.19), 0.35, 2.6) }));
  tab.sort((a, b) => b.ppg - a.ppg);
  return tab.map(l => ({ id: l.id, pts: Math.round(l.ppg * jogos) }));
}

const RIVAIS_ESTADUAL_EXTRA = {
  BA: ['Juazeirense|57|#f5c400|#0c7a3d', 'Jacuipense|57|#7a1230|#ffffff', 'Atlético de Alagoinhas|56|#111111|#ffffff', 'Bahia de Feira|56|#0b4fc2|#ffffff'],
  PE: ['Retrô|59|#0b2350|#f5c400', 'Central|56|#111111|#ffffff', 'Salgueiro|55|#0c7a3d|#ffffff'],
  CE: ['Ferroviário|57|#d3142a|#111111', 'Atlético-CE|55|#1553b5|#d3142a', 'Iguatu|55|#0b4fc2|#ffffff'],
  GO: ['Aparecidense|58|#0b4fc2|#f5c400', 'Anápolis|57|#d3142a|#ffffff', 'CRAC|56|#6cb8e6|#ffffff'],
  PA: ['Tuna Luso|57|#0c7a3d|#ffffff', 'Águia de Marabá|57|#0b4fc2|#d3142a', 'Castanhal|55|#f5c400|#111111'],
  MT: ['Mixto|57|#111111|#ffffff', 'Luverdense|57|#0c7a3d|#ffffff', 'Operário-VG|56|#0c7a3d|#d3142a'],
  AL: ['CSA|59|#0b4fc2|#ffffff', 'CSE|55|#d3142a|#0c7a3d', 'Murici|55|#0c7a3d|#ffffff'],
  PB: ['Treze|57|#111111|#ffffff', 'Campinense|57|#d3142a|#111111', 'Sousa|57|#0c7a3d|#ffffff'],
  SE: ['Sergipe|57|#d3142a|#ffffff', 'Itabaiana|58|#0b4fc2|#d3142a', 'Lagarto|56|#0c7a3d|#ffffff']
};

const CLUBES_ESTADUAL_EXTRA_MAP = (() => {
  const map = {};
  for (const [uf, lista] of Object.entries(RIVAIS_ESTADUAL_EXTRA)) {
    lista.forEach((txt, i) => {
      const [nome, f, c1, c2] = txt.split('|');
      const obj = { id: `est_${uf}_${i}`, nome, f: +f, c1, c2, uf, pais: 'BRA' };
      map[obj.id] = obj;
      map[nome] = obj;
    });
  }
  return map;
})();

const CLUBES_CONTINENTAL_EXTRA_MAP = (() => {
  const map = {};
  const todas = { ...EXTRAS, ...(typeof EXTRAS_CAF !== 'undefined' ? { CAF: EXTRAS_CAF } : {}) };
  for (const [conf, lista] of Object.entries(todas)) {
    lista.forEach((txt, i) => {
      const [nome, f, c1 = '#252d37', c2 = '#e5be54', pais = 'ESP'] = txt.split('|');
      const obj = { id: `${conf}${i}`, nome, f: +f, c1, c2, pais, conf };
      map[obj.id] = obj;
      map[nome] = obj;
    });
  }
  return map;
})();

const clubeExtraContinental = idOuNome => CLUBES_CONTINENTAL_EXTRA_MAP[idOuNome] || null;
const clubeExtra = idOuNome => CLUBES_ESTADUAL_EXTRA_MAP[idOuNome]
  || CLUBES_CONTINENTAL_EXTRA_MAP[idOuNome]
  || (typeof selecaoConvidada === 'function' ? selecaoConvidada(idOuNome) : null);
const clubeExtraEstadual = idOuNome => clubeExtra(idOuNome);
const montarTimesExtrasConti = cf => (EXTRAS[cf] || []).map((txt, i) => {
  const [nome, f, c1 = '#252d37', c2 = '#e5be54', pais = 'ESP'] = txt.split('|');
  return { id: `${cf}${i}`, nome, f: +f, fs: +f + normal(0, 1.5), c1, c2, pais, conf: cf };
});
const montarTimesExtrasCAF = () => (typeof EXTRAS_CAF !== 'undefined' ? EXTRAS_CAF : []).map((txt, i) => {
  const [nome, f, c1 = '#252d37', c2 = '#e5be54', pais = 'EG'] = txt.split('|');
  return { id: `CAF${i}`, nome, f: +f, fs: +f + normal(0, 1.5), c1, c2, pais, conf: 'CAF' };
});
const temEstadualPara = c => !!(c && c.pais === 'BRA' && ESTADUAIS[c.uf] && !(c.div === 3 && c.uf === 'ES'));

function montarTimesEstadual(uf) {
  const reais = Object.values(E.clubes).filter(x => x.pais === 'BRA' && x.uf === uf)
    .map(x => ({ id: x.id, nome: x.nome, fs: x.fs, c1: x.c1, c2: x.c2 }));
  const extras = (RIVAIS_ESTADUAL_EXTRA[uf] || []).map((txt, i) => {
    const [nome, f, c1, c2] = txt.split('|');
    return { id: `est_${uf}_${i}`, nome, fs: +f + normal(0, 1.5), c1, c2 };
  });
  return [...reais, ...extras];
}

function placarConfronto(fa, fb, venceA) {
  let [ga, gb] = typeof placarRapido === 'function' ? placarRapido(fa, fb) : [1, 0];
  if (venceA && ga < gb) [ga, gb] = [gb, ga];
  else if (!venceA && gb < ga) [ga, gb] = [gb, ga];
  if (ga === gb) {
    if (rnd() < 0.72) {
      if (venceA) ga++; else gb++;
    } else {
      const pW = 4 + Math.floor(rnd() * 3), pL = Math.max(1, pW - (rnd() < 0.7 ? 1 : 2));
      return { ga, gb, pen: venceA ? [pW, pL] : [pL, pW] };
    }
  }
  return { ga, gb };
}

function mataMata(times, desvio = 5.5, meta = null) {
  let n = 1; while (n * 2 <= times.length) n *= 2;
  let vivos = [...times].sort((a, b) => b.fs - a.fs).slice(0, n).sort(() => rnd() - 0.5);
  const participantes = vivos.map(t => t.id);
  const parou = {}, fases = []; let rodadas = 0;
  while (vivos.length > 1) {
    const prox = [], jogos = [];
    const regra = typeof regraFaseMata === 'function'
      ? regraFaseMata({ ...(meta || {}), tam: vivos.length })
      : { unico: true, neutro: vivos.length === 2, pernas: 1 };
    for (let i = 0; i < vivos.length; i += 2) {
      const [a, b] = [vivos[i], vivos[i + 1]];
      const venceA = rnd() < logistica((a.fs - b.fs) / desvio);
      const vencedor = venceA ? a : b, perdedor = venceA ? b : a;
      const pl = typeof placarPorRegra === 'function'
        ? placarPorRegra(a.fs, b.fs, venceA, regra, a.id, b.id)
        : { ...placarConfronto(a.fs, b.fs, venceA), unico: true, neutro: vivos.length === 2, pernas: null };
      jogos.push({
        a: a.id, b: b.id, ga: pl.ga, gb: pl.gb, pen: pl.pen || null, v: vencedor.id,
        unico: !!pl.unico, neutro: !!pl.neutro, pernas: pl.pernas || null
      });
      prox.push(vencedor);
      parou[perdedor.id] = { restavam: vivos.length, rodadas: rodadas + 1, para: vencedor.id, paraNome: vencedor.nome || null };
    }
    fases.push({ tam: vivos.length, jogos });
    rodadas++; vivos = prox;
  }
  parou[vivos[0].id] = { restavam: 1, rodadas };
  return { campeao: vivos[0].id, parou, participantes, fases };
}
function adversarioMataMata(res, meuId, pool, fallbackNomes = null) {
  const x = res.parou[meuId];
  if (x?.restavam === 1) return null;
  if (x?.para && x.para !== meuId) {
    const v = pool.find(t => t.id === x.para && t.nome);
    if (v) return { id: v.id, nome: v.nome };
  }
  const validos = pool.filter(t => t.id !== meuId && t.nome);
  const daChave = validos.filter(t => res.participantes.includes(t.id));
  const lista = daChave.length ? daChave : validos;
  if (lista.length) {
    const esc = sorteia(lista);
    return { id: esc.id, nome: esc.nome };
  }
  if (fallbackNomes?.length) return { id: null, nome: sorteia(fallbackNomes) };
  return null;
}
const nomeFase = r => ({ 1: 'Campeão', 2: 'Vice', 4: 'Semifinal', 8: 'Quartas', 16: 'Oitavas', 32: '1ª fase' }[r] || '1ª fase');

// guarda quem joga cada torneio continental no ano seguinte
function definirVagasContinentais(tabelas) {
  E.conti = {};
  for (const pais in PAISES) {
    const [a, b, c] = PAISES[pais].vagas;
    const ordem = tabelas ? tabelas[pais + 0].map(l => l.id)
      : Object.values(E.clubes).filter(x => x.pais === pais && x.div === 0).sort((x, y) => y.f - x.f).map(x => x.id);
    ordem.forEach((id, i) => { if (i < a) E.conti[id] = 'A'; else if (i < a + b) E.conti[id] = 'B'; else if (i < a + b + c) E.conti[id] = 'C'; });
  }
}
