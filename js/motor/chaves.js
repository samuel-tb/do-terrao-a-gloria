// ===== MOTOR: LIGA POR RODADAS, GRUPOS E CHAVES DE MATA-MATA =====
// Versões "passo a passo" de simularLiga() e mataMata(). No fim devolvem o mesmo formato delas.

// ---------- pontos corridos ----------
const linhaTabela = () => ({ pts: 0, j: 0, gp: 0, gc: 0 });
function somarPlacar(tab, a, b, ga, gb) {
  const x = tab[a], y = tab[b];
  x.j++; y.j++; x.gp += ga; x.gc += gb; y.gp += gb; y.gc += ga;
  if (ga > gb) x.pts += 3; else if (gb > ga) y.pts += 3; else { x.pts++; y.pts++; }
}
const ordenarTabela = tab => Object.keys(tab)
  .map(id => ({ id, ...tab[id] }))
  .sort((a, b) => b.pts - a.pts || (b.gp - b.gc) - (a.gp - a.gc) || b.gp - a.gp);

function criarLigaRodadas(pais, div) {
  const ordem = Object.values(E.clubes).filter(x => x.pais === pais && x.div === div).map(x => x.id).sort(() => rnd() - 0.5);
  return { pais, div, ordem, tab: Object.fromEntries(ordem.map(id => [id, linhaTabela()])), prox: 0 };
}

// método do círculo: devolve [mandante, visitante] de cada jogo da rodada r
function jogosDaRodada(lg, r) {
  const t = lg.ordem.length % 2 ? [...lg.ordem, null] : lg.ordem, n = t.length, volta = Math.floor(r / (n - 1)), k = r % (n - 1);
  const roda = t.slice(1), pares = [];
  const gira = [t[0], ...roda.slice(k), ...roda.slice(0, k)];
  for (let i = 0; i < n / 2; i++) {
    const a = gira[i], b = gira[n - 1 - i];
    if (!a || !b) continue; // folga
    const inverte = ((i === 0 ? k : i) + volta) % 2 === 1;
    pares.push(inverte ? [b, a] : [a, b]);
  }
  return pares;
}
// rodadas necessárias para o clube completar tantos jogos (ligas ímpares têm folga)
function rodadaDoJogo(lg, id, jogos) {
  let r = 0, feitos = 0;
  while (feitos < jogos && r < 200) { if (jogosDaRodada(lg, r).some(x => x.includes(id))) feitos++; r++; }
  return r;
}
// joga todas as rodadas antes de "ate"; meu = { id, rodada, gp, gc } troca o meu jogo pelo placar real
function rodarLiga(lg, ate, meu = null) {
  for (; lg.prox < ate; lg.prox++) {
    for (const [a, b] of jogosDaRodada(lg, lg.prox)) {
      if (meu && lg.prox === meu.rodada && (a === meu.id || b === meu.id)) {
        somarPlacar(lg.tab, a, b, ...(a === meu.id ? [meu.gp, meu.gc] : [meu.gc, meu.gp]));
      } else somarPlacar(lg.tab, a, b, ...placarRapido(clube(a).fs, clube(b).fs));
    }
  }
}
// encaixa uma tabela de 1º turno que veio da simulação por semestre
function herdarTabela(lg, tab1) {
  const linhas = ordenarTabela(lg.tab);
  tab1.forEach((l, i) => { if (lg.tab[l.id] && linhas[i]) lg.tab[l.id] = { pts: l.pts, j: linhas[i].j, gp: linhas[i].gp, gc: linhas[i].gc }; });
}

// ---------- mata-mata ----------
// t guarda nome e força de todos, porque há times que não existem em E.clubes
function criarChave(times, meuId, classificados = null) {
  let n = 1; while (n * 2 <= times.length) n *= 2;
  let lista = classificados ? classificados.slice(0, n) : [...times].sort((a, b) => b.fs - a.fs).slice(0, n);
  const eu = times.find(t => t.id === meuId);
  if (!classificados && eu && !lista.includes(eu)) lista = [...lista.slice(0, -1), eu];
  const vivos = lista.map(t => t.id).sort(() => rnd() - 0.5);
  return {
    vivos, participantes: [...vivos], parou: {}, rodadas: 0, perna: 0, saldo: 0,
    t: Object.fromEntries(times.map(x => [x.id, [x.nome || null, +x.fs.toFixed(2)]]))
  };
}
const vivoNaChave = (ch, id) => ch.vivos.length > 1 && ch.vivos.includes(id);
const rivalNaChave = (ch, id) => ch.vivos[ch.vivos.indexOf(id) ^ 1];

function avancarChave(ch, meuId = null, venci = null, desvio = 5.5) {
  const prox = [], restavam = ch.vivos.length;
  for (let i = 0; i < restavam; i += 2) {
    const a = ch.vivos[i], b = ch.vivos[i + 1];
    const meu = venci !== null && (a === meuId || b === meuId);
    const venceA = meu ? (a === meuId) === venci : rnd() < logistica((ch.t[a][1] - ch.t[b][1]) / desvio);
    const [v, p] = venceA ? [a, b] : [b, a];
    prox.push(v);
    ch.parou[p] = { restavam, rodadas: ch.rodadas + 1, para: v, paraNome: ch.t[v][0] };
  }
  ch.rodadas++; ch.vivos = prox; ch.perna = 0; ch.saldo = 0;
  if (prox.length === 1) ch.parou[prox[0]] = { restavam: 1, rodadas: ch.rodadas };
}
function resultadoChave(ch) {
  while (ch.vivos.length > 1) avancarChave(ch);
  return { campeao: ch.vivos[0], parou: ch.parou, participantes: ch.participantes };
}

// ---------- grupo continental (4 times, ida e volta) ----------
const PARES_GRUPO = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]];
function criarGrupoConti(nivel, meuId) {
  const cf = PAISES[clube(meuId).pais].conf;
  const times = Object.keys(E.conti).filter(id => E.conti[id] === nivel && PAISES[clube(id).pais].conf === cf)
    .map(id => ({ id, nome: clube(id).nome, fs: clube(id).fs }));
  if (nivel === 'A') EXTRAS[cf].forEach((t, i) => times.push({ id: cf + i, nome: t.split('|')[0], fs: +t.split('|')[1] + normal(0, 1.5) }));
  const ids = [meuId, ...sorteiaVarios(times.filter(t => t.id !== meuId), 3).map(t => t.id)];
  return { nivel, times, ids, tab: Object.fromEntries(ids.map(id => [id, linhaTabela()])), dia: 0, chave: null };
}
const forcaNoGrupo = (g, id) => g.times.find(t => t.id === id).fs;
function rodarGrupo(g, meu = null) {
  const [a, b, x, y] = PARES_GRUPO[g.dia % 3].map(i => g.ids[i]);
  somarPlacar(g.tab, a, b, ...(meu ? [meu.gp, meu.gc] : placarRapido(forcaNoGrupo(g, a), forcaNoGrupo(g, b))));
  somarPlacar(g.tab, x, y, ...placarRapido(forcaNoGrupo(g, x), forcaNoGrupo(g, y)));
  g.dia++;
}
// passar de fase no grupo vale como a primeira rodada da chave
function fecharGrupo(g, meuId) {
  const ordem = ordenarTabela(g.tab).map(l => l.id), passou = ordem.indexOf(meuId) < 2;
  const ch = criarChave(g.times, meuId);
  const lider = ordem.find(id => id !== meuId), i = ch.vivos.indexOf(lider), par = ch.vivos.indexOf(meuId) ^ 1;
  if (i >= 0) [ch.vivos[i], ch.vivos[par]] = [ch.vivos[par], ch.vivos[i]];
  else { ch.vivos[par] = lider; ch.participantes = [...ch.vivos]; }
  avancarChave(ch, meuId, passou);
  g.passou = passou; g.chave = ch;
}
