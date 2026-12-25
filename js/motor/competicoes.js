// ===== MOTOR: LIGAS, MATA-MATAS E VAGAS CONTINENTAIS =====
// ---------- competições ----------
function simularLiga(times, jogos) {
  const media = soma(times, t => t.fs) / times.length;
  const tab = times.map(t => ({ id: t.id, ppg: limitar(1.37 + (t.fs - media) * 0.085 + normal(0, 0.19), 0.35, 2.6) }));
  tab.sort((a, b) => b.ppg - a.ppg);
  return tab.map(l => ({ id: l.id, pts: Math.round(l.ppg * jogos) }));
}

const RIVAIS_ESTADUAL_EXTRA = {
  MT: ['Mixto', 'Luverdense', 'Operário-VG'],
  PB: ['Treze', 'Campinense', 'Sousa'],
  SE: ['Sergipe', 'Itabaiana', 'Lagarto']
};

function mataMata(times, desvio = 5.5) {
  let n = 1; while (n * 2 <= times.length) n *= 2;
  let vivos = [...times].sort((a, b) => b.fs - a.fs).slice(0, n).sort(() => rnd() - 0.5);
  const participantes = vivos.map(t => t.id);
  const parou = {}; let rodadas = 0;
  while (vivos.length > 1) {
    const prox = [];
    for (let i = 0; i < vivos.length; i += 2) {
      const [a, b] = [vivos[i], vivos[i + 1]];
      const venceA = rnd() < logistica((a.fs - b.fs) / desvio);
      const vencedor = venceA ? a : b, perdedor = venceA ? b : a;
      prox.push(vencedor);
      parou[perdedor.id] = { restavam: vivos.length, rodadas: rodadas + 1, para: vencedor.id, paraNome: vencedor.nome || null };
    }
    rodadas++; vivos = prox;
  }
  parou[vivos[0].id] = { restavam: 1, rodadas };
  return { campeao: vivos[0].id, parou, participantes };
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
