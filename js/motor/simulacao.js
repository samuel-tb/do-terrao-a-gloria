// ===== MOTOR: AJUDANTES DE SIMULAÇÃO =====
const _tmSim = (k, fb, v) => { const r = typeof t === 'function' ? t(k, v) : k; return r !== k ? r : (v ? String(fb).replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : `{${x}}`)) : fb); };
// ---------- ajudantes de simulação ----------
const criarTotais = () => ({ jogos: 0, gols: 0, ass: 0, des: 0, def: 0, sg: 0, sofridos: 0, total: 0 });
function somarComps(lista) {
  const t = criarTotais();
  lista.forEach(l => { for (const k in t) t[k] += l[k] || 0; });
  return t;
}
function calcularNota(t, nivelLiga, efFin) {
  if (!t.jogos) return 0;
  const j = E.j, pp = POSICOES[j.pos], super99 = ehSuper99(j);
  const esperado = Math.max(2, t.jogos * (pp.g + pp.a));
  const bonus = ehGoleiro()
    ? limitar((t.sg / t.jogos - 0.32) * 1.1, -0.35, super99 ? 0.85 : 0.4)
    : limitar(((t.gols + t.ass) / esperado - 1) * 0.3, -0.35, super99 ? 1.0 : 0.55);
  const extra99 = super99 ? 1.15 : 0;
  const estNota = j.estilo === 'vidro' ? 0.25 : 0;
  return limitar(6.55 + (j.ovr - nivelLiga) * 0.035 + bonus + extra99 + estNota + j.forma * 0.25 + ((E.mod.rende || 0) + efFin.rende) * 0.7 + normal(0, 0.12), super99 ? 8.3 : 5.2, super99 ? 9.9 : 9.4);
}
function jogarCompeticao(ctx, nome, jogos, nivel, fase, extra = 0, perdeuPara = null) {
  const { j, c, p, disponivel, efFin } = ctx;
  const super99 = ehSuper99(j);
  const pc = limitar(p + extra, 0, super99 ? 0.99 : 0.98) * disponivel;
  const n = jogos > 0 ? binomial(jogos, pc) : 0;
  const min = super99 ? Math.max(0.96, 0.42 + 0.58 * p) : (0.42 + 0.58 * p);
  const calibreBase = Math.exp(limitar(j.ovr - nivel, -20, super99 ? 26 : 16) / 24) * Math.exp(limitar(c.f - nivel, -14, 14) / 40) * Math.exp(j.forma * 0.22 + normal(0, 0.13) + (E.mod.rende || 0) + efFin.rende + (E.rep.vest - 50) * 0.0015);
  const calibre = super99 ? Math.min(3.65, Math.max(2.35, calibreBase * 1.55)) : Math.min(2.05, calibreBase);
  const foco = j.foco === 'decisao' ? 1.14 : 1;
  const ehMata = /Final|Semi|Quartas|Oitavas|Campeão|Vice/.test(String(fase || ''));
  const multEstiloG = (j.estilo === 'falta' ? 1.14 : 1) * (j.estilo === 'decisivo' ? (ehMata ? 1.18 : 0.96) : 1);
  const multEstiloA = j.estilo === 'decisivo' ? (ehMata ? 1.16 : 0.97) : 1;
  const pp = POSICOES[j.pos];
  const l = { nome, fase, total: jogos, jogos: n, gols: poisson(n * pp.g * min * calibre * foco * multEstiloG), ass: poisson(n * pp.a * min * calibre * foco * multEstiloA), des: 0, def: 0, sg: 0, sofridos: 0 };
  if (perdeuPara) l.perdeuPara = perdeuPara;
  if (ehGoleiro()) {
    for (let i = 0; i < n; i++) {
      const taxaGol = 1.2 * Math.exp((nivel - c.f) / 16) * Math.exp((nivel - j.ovr) / 26) / foco / (super99 ? 2.35 : 1);
      const s = poisson(taxaGol);
      l.sofridos += s; if (!s) l.sg++;
      l.def += poisson(2.9 * Math.exp((nivel - c.f) / 26) * Math.exp((j.ovr - nivel) / 60) * foco * (super99 ? 1.55 : 1));
    }
  } else {
    l.des = poisson(n * pp.d * min * Math.exp((j.ovr - nivel) / 45) * (super99 ? 1.35 : 1));
    if (['ZAG', 'LD', 'LE', 'VOL'].includes(j.pos)) l.sg = binomial(n, limitar(0.32 * Math.exp((c.f - nivel) / 22) * (super99 ? 1.55 : 1), 0.05, super99 ? 0.82 : 0.62));
  }
  return l;
}
function mesclarComp(c1, c2, total, fase, perdeuPara = null) {
  const m = {
    nome: c2.nome,
    fase,
    total,
    jogos: (c1?.jogos || 0) + (c2?.jogos || 0),
    gols: (c1?.gols || 0) + (c2?.gols || 0),
    ass: (c1?.ass || 0) + (c2?.ass || 0),
    des: (c1?.des || 0) + (c2?.des || 0),
    def: (c1?.def || 0) + (c2?.def || 0),
    sg: (c1?.sg || 0) + (c2?.sg || 0),
    sofridos: (c1?.sofridos || 0) + (c2?.sofridos || 0)
  };
  if (perdeuPara) m.perdeuPara = perdeuPara;
  return m;
}
function rolarLesaoSemestre(j, efFin) {
  const extraEst = j.estilo === 'vidro' ? 0.18 : j.estilo === 'catimbeiro' ? 0.04 : 0;
  const riscoLesao = limitar((0.2 + j.lesao + efFin.lesao + extraEst + (j.idade > 31 ? 0.1 : 0) + (j.foco === 'fisico' ? -0.1 : j.foco === 'tecnica' ? 0.02 : 0)) * 0.55, 0.02, 0.48);
  if (rnd() >= riscoLesao) return { lesao: null, disponivel: 1 };
  const meses = rnd() < 0.72 ? 1 : rnd() < 0.75 ? 2 + Math.floor(rnd() * 2) : 4 + Math.floor(rnd() * 2);
  const disponivel = Math.max(0.05, 1 - meses / 5);
  const tipoLesao = meses >= 4
    ? _tmSim('mot.sim.lesao.ligamento', 'Ruptura de ligamento')
    : meses >= 2
      ? _tmSim('mot.sim.lesao.joelho', 'Lesão no joelho')
      : sorteia([_tmSim('mot.sim.lesao.muscular', 'Lesão muscular'), _tmSim('mot.sim.lesao.tornozelo', 'Entorse no tornozelo'), _tmSim('mot.sim.lesao.coxa', 'Lesão na coxa')]);
  const lesao = meses === 1
    ? _tmSim('mot.sim.lesao.fora1', '{tipo}: {n} mês fora', { tipo: tipoLesao, n: meses })
    : _tmSim('mot.sim.lesao.foraN', '{tipo}: {n} meses fora', { tipo: tipoLesao, n: meses });
  return { lesao, disponivel };
}
const limparComp = l => { const { _tipo, ...resto } = l; return resto; };

function titulo(nome, forma, individual, onde) {
  E.titulos.push({ ano: E.ano, nome, forma, ind: individual, onde: onde || (individual ? '' : meuClube().nome) });
}
