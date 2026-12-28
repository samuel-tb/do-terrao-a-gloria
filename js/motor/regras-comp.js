// ===== MOTOR: REGRAS REAIS DE FORMATO DAS COMPETIÇÕES =====
// Define ida/volta vs jogo único e campo neutro para todas as competições do jogo.

const COPAS_SEMI_IDA_VOLTA = new Set(['ESP', 'ITA', 'POR']);

function regraSupercopaNacional(pais) {
  const idaVolta = pais === 'COL';
  return { unico: !idaVolta, neutro: !idaVolta, pernas: idaVolta ? 2 : 1 };
}

function regraSupercopaContinental(conf) {
  const idaVolta = conf === 'CONMEBOL';
  return { unico: !idaVolta, neutro: !idaVolta, pernas: idaVolta ? 2 : 1 };
}

function regraFaseMata({ tipo = '', pais = null, conf = null, tam = 2 } = {}) {
  const final = tam <= 2;
  if (tipo === 'estadual') {
    return { unico: false, neutro: false, pernas: 2 };
  }
  if (tipo === 'copa') {
    if (pais === 'COL') return { unico: false, neutro: false, pernas: 2 };
    if (pais === 'BRA') return final
      ? { unico: true, neutro: true, pernas: 1 }
      : { unico: false, neutro: false, pernas: 2 };
    if (COPAS_SEMI_IDA_VOLTA.has(pais)) {
      if (final) return { unico: true, neutro: true, pernas: 1 };
      if (tam === 4) return { unico: false, neutro: false, pernas: 2 };
      return { unico: true, neutro: false, pernas: 1 };
    }
    return { unico: true, neutro: final, pernas: 1 };
  }
  if (tipo === 'conti') {
    if (conf === 'AFC') {
      return tam <= 8
        ? { unico: true, neutro: true, pernas: 1 }
        : { unico: false, neutro: false, pernas: 2 };
    }
    return final
      ? { unico: true, neutro: true, pernas: 1 }
      : { unico: false, neutro: false, pernas: 2 };
  }
  if (tipo === 'supercopa') return regraSupercopaNacional(pais);
  if (tipo === 'superConti') return regraSupercopaContinental(conf);
  if (tipo === 'inter' || tipo === 'mundial' || tipo === 'sel') {
    return { unico: true, neutro: true, pernas: 1 };
  }
  return { unico: true, neutro: final, pernas: 1 };
}

function maiorPotenciaDe2(n) {
  let p = 1;
  while (p * 2 <= n) p *= 2;
  return p;
}

function totalJogosMataMata(nTimes, meta = {}) {
  let tam = maiorPotenciaDe2(Math.max(1, nTimes)), total = 0;
  while (tam >= 2) {
    total += regraFaseMata({ ...meta, tam }).pernas;
    tam = Math.floor(tam / 2);
  }
  return total;
}

function jogosDisputadosMata(tamInicial, rodadasFeitas, meta = {}) {
  let tam = maiorPotenciaDe2(Math.max(1, tamInicial)), total = 0;
  for (let i = 0; i < rodadasFeitas && tam >= 2; i++) {
    total += regraFaseMata({ ...meta, tam }).pernas;
    tam = Math.floor(tam / 2);
  }
  return total;
}

function placarNeutro(fa, fb) {
  if (typeof golsEsperados !== 'function') return [1, 0];
  return [poisson(golsEsperados(fa - fb)), poisson(golsEsperados(fb - fa))];
}

function sortearPenaltis(venceA) {
  const pW = 4 + Math.floor(rnd() * 3);
  const pL = Math.max(1, pW - (rnd() < 0.72 ? 1 : 2));
  return venceA ? [pW, pL] : [pL, pW];
}

// Simula um confronto completo (jogo único ou ida/volta) no contrato padrão:
// { ga, gb, pen, unico, neutro, pernas: null | [{ ga, gb, casa }, { ga, gb, casa }] }
function placarPorRegra(fa, fb, venceA, regra, idA = null, idB = null, casaIda = null) {
  const r = regra || { unico: true, neutro: false, pernas: 1 };
  const unico = !!r.unico, neutro = !!r.neutro;
  if (unico) {
    let ga, gb;
    if (neutro) [ga, gb] = placarNeutro(fa, fb);
    else {
      const mandA = !casaIda || casaIda === idA;
      if (mandA) [ga, gb] = placarRapido(fa, fb);
      else { const [gb1, ga1] = placarRapido(fb, fa); ga = ga1; gb = gb1; }
    }
    if ((venceA && ga < gb) || (!venceA && gb < ga)) [ga, gb] = [gb, ga];
    let pen = null;
    if (ga === gb) {
      if (rnd() < 0.7) { if (venceA) ga++; else gb++; }
      else pen = sortearPenaltis(venceA);
    }
    return { ga, gb, pen, unico: true, neutro, pernas: null };
  }

  // Ida e volta: casaIda define quem manda o jogo 1 (default: sorteio entre idA e idB)
  const mand1 = casaIda || (rnd() < 0.5 ? idA : idB);
  const mand2 = mand1 === idA ? idB : idA;
  const jogarPerna = mand => {
    if (mand === idA) return placarRapido(fa, fb);
    const [gb1, ga1] = placarRapido(fb, fa);
    return [ga1, gb1];
  };
  let [g1a, g1b] = jogarPerna(mand1);
  let [g2a, g2b] = jogarPerna(mand2);
  let ga = g1a + g2a, gb = g1b + g2b;
  if ((venceA && ga < gb) || (!venceA && gb < ga)) {
    [g1a, g1b] = [g1b, g1a];
    [g2a, g2b] = [g2b, g2a];
    ga = g1a + g2a;
    gb = g1b + g2b;
  }
  let pen = null;
  if (ga === gb) {
    if (rnd() < 0.65) {
      if (venceA) { g2a++; ga++; }
      else { g2b++; gb++; }
    } else {
      pen = sortearPenaltis(venceA);
    }
  }
  return {
    ga, gb, pen, unico: false, neutro: false,
    pernas: [
      { ga: g1a, gb: g1b, casa: mand1 },
      { ga: g2a, gb: g2b, casa: mand2 }
    ]
  };
}
