// ===== MOTOR: PARTIDA (usado nos modos mês a mês e jogo a jogo) =====
// Cada partida é sorteada antes de a bola rolar e guardada em E.agenda.aoVivo.
// A tela só encena o que já foi decidido: recarregar a página não muda o placar.

const TEMPOS_JOGO = {
  instante: { segundos: 0 },   // sem ver os jogadores
  padrao: { segundos: 300 },   // 2min30 por tempo
  rapido: { segundos: 180 }    // 1min30 por tempo
};
const POS_DEFESA = ['ZAG', 'LD', 'LE', 'VOL'];
const BONUS_ESCALACAO = { estadual: 0.12, copa: 0.1 };

const golsEsperados = dif => limitar(1.28 * Math.exp(dif * 0.055), 0.15, 5.5);
const placarRapido = (fsCasa, fsFora) => [poisson(golsEsperados(fsCasa - fsFora + 1.5)), poisson(golsEsperados(fsFora - fsCasa - 1.5))];

// quanto o time melhora (ou piora) com você em campo
function impactoEmCampo(c = meuClube(), j = E.j) {
  const catimba = j.estilo === 'catimbeiro' ? 0.9 : 0;
  if (ehSuper99(j)) return limitar(6.8 + Math.max(0, (99 - c.f) * 0.38), 6.8, 13.5);
  const dif = j.ovr - c.f;
  if (dif <= 0) return limitar(dif * 0.22 + catimba, -1.2, 1.2);
  return limitar((dif <= 12 ? dif * 0.3 : 3.6 + (dif - 12) * 0.16) + catimba, 0, 7.2);
}

function notaDaPartida(l, nivel, gp, gc, efFin) {
  const j = E.j, pp = POSICOES[j.pos];
  let bonus;
  if (ehGoleiro()) bonus = ((l.sg ? 1 : 0) - 0.32) * 1.1 + (l.def - 3) * 0.06;
  else {
    const esp = Math.max(0.05, pp.g + pp.a);
    bonus = Math.min(1.2, 0.3 / esp) * (l.gols + l.ass - esp);
  }
  const resultado = gp > gc ? 0.15 : gp < gc ? -0.15 : 0;
  const bruto = 6.55 + (j.ovr - nivel) * 0.035 + bonus + resultado + (ehSuper99(j) ? 1.15 : 0)
    + j.forma * 0.25 + ((E.mod.rende || 0) + efFin.rende) * 0.7 + normal(0, 0.35);
  return +limitar(bruto, 4.3, 10).toFixed(1);
}

function sobrenomeDe(pais) {
  const nome = gerarNomeRegenParaPais(pais, E.ano).split(' ');
  return nome.slice(1).join(' ') || nome[0];
}

// espalha os lances pelos 90 minutos, com folga para a animação de cada um
function minutoLivre(usados, desde) {
  for (const folga of [4, 3, 2, 1]) {
    for (let i = 0; i < 60; i++) {
      const m = desde + rnd() * (89 - desde);
      if (m > 44 && m < 48) continue;
      if (usados.every(u => Math.abs(u - m) >= folga)) { usados.push(m); return +m.toFixed(1); }
    }
  }
  const m = 48 + rnd() * 41;
  usados.push(m);
  return +m.toFixed(1);
}

function montarLances(r, nomes, nomesAdv) {
  const usados = [], lances = [], desde = Math.max(3, r.entrou || 0);
  const outro = () => sorteia(nomes), adv = () => sorteia(nomesAdv);
  for (let i = 0; i < r.gols; i++) lances.push({ m: minutoLivre(usados, desde), t: 'gol', lado: 0, eu: true, autor: E.j.nome });
  for (let i = 0; i < r.ass; i++) lances.push({ m: minutoLivre(usados, desde), t: 'gol', lado: 0, assEu: true, autor: outro() });
  for (let i = r.gols + r.ass; i < r.gp; i++) lances.push({ m: minutoLivre(usados, 3), t: 'gol', lado: 0, autor: outro() });
  for (let i = 0; i < r.gc; i++) lances.push({ m: minutoLivre(usados, 3), t: 'gol', lado: 1, autor: adv() });

  // chances que não entram: dão vida ao jogo e mostram as suas defesas, se você for goleiro
  const cabem = Math.max(0, 14 - lances.length);
  const minhasDefesas = r.jogou && ehGoleiro() ? Math.min(r.def, 7, cabem) : 0;
  for (let i = 0; i < minhasDefesas; i++) lances.push({ m: minutoLivre(usados, 3), t: 'defesa', lado: 1, eu: true, autor: adv() });
  const extras = Math.min(cabem - minhasDefesas, 3 + Math.floor(rnd() * 3));
  for (let i = 0; i < extras; i++) {
    const lado = ehGoleiro() && r.jogou ? 0 : (rnd() < 0.55 ? 0 : 1);
    const eu = lado === 0 && r.jogou && !ehGoleiro() && rnd() < 0.15 + POSICOES[E.j.pos].g;
    lances.push({ m: minutoLivre(usados, eu ? desde : 3), t: rnd() < 0.5 ? 'defesa' : 'fora', lado, eu, autor: eu ? E.j.nome : lado ? adv() : outro() });
  }
  return lances.sort((a, b) => a.m - b.m);
}

// jogo: { k, nome, adv: {id, nome, fs}, casa, mes, nivel, decide, saldo }
// Jogo da seleção traz também { time, prob, neutro }.
// Sorteia tudo sem mexer na agenda; quem aplica o resultado é aplicarPartida().
function prepararPartida(ag, jogo, comLances = false) {
  const j = E.j, c = jogo.time || meuClube(), efFin = efeitosFinanceiros(), p = jogo.time ? jogo.prob : chanceDeJogar(c);
  const ausente = ag.fora > 0 ? ag.foraMotivo : null;
  const nivel = jogo.nivel + (jogo.adv.fs - jogo.nivel) * 0.5;
  const l = jogarCompeticao({ j, c, p, disponivel: ausente ? 0 : 1, efFin }, jogo.nome, 1, nivel, jogo.rot?.fase || '', BONUS_ESCALACAO[jogo.k] || 0);
  const jogou = l.jogos > 0, gol = ehGoleiro();
  const leiDoEx = !jogo.time && typeof ehExClube === 'function' && ehExClube(jogo.adv.nome);
  const rivSt = !jogo.time && typeof statusRivalidade === 'function' ? statusRivalidade(jogo.adv.nome) : null;
  if (jogou && !gol && leiDoEx && rnd() < 0.22) l.gols++;
  if (jogou && !gol && j.estilo === 'falta' && rnd() < 0.12) l.gols++;
  const dif = c.fs + (jogou ? impactoEmCampo(c, j) : 0) + (rivSt?.tipo === 'carrasco' ? 0.6 : rivSt?.tipo === 'fregues' ? -0.5 : 0) - jogo.adv.fs + (jogo.neutro ? 0 : jogo.casa ? 1.5 : -1.5);

  const doTime = Math.max(0.15, golsEsperados(dif) - (jogou ? POSICOES[j.pos].g : 0));
  const outros = Math.max(l.ass, poisson(doTime));
  const gp = l.gols + outros;
  const gc = jogou && gol ? l.sofridos : poisson(golsEsperados(-dif));
  if (jogou && POS_DEFESA.includes(j.pos)) l.sg = gc === 0 ? 1 : 0;

  const r = {
    k: jogo.k, nome: jogo.nome, rot: jogo.rot, adv: { id: jogo.adv.id, nome: jogo.adv.nome }, casa: jogo.casa, mes: jogo.mes,
    gp, gc, jogou, ausente, entrou: 0, nota: 0, pen: null, leiDoEx, rivalidade: rivSt?.tipo || null,
    gols: l.gols, ass: l.ass, des: l.des, def: l.def, sg: l.sg, sofridos: l.sofridos
  };
  if (jogo.time) { r.time = { id: c.id, nome: c.nome }; r.neutro = !!jogo.neutro; }
  if (jogou) {
    if (!gol && rnd() > p * 1.15) r.entrou = 55 + Math.floor(rnd() * 21);
    r.nota = notaDaPartida(l, nivel, gp, gc, efFin);
  }
  // mata-mata empatado no agregado vai para os pênaltis
  if (jogo.decide) {
    const saldo = (jogo.saldo || 0) + gp - gc;
    if (saldo === 0) {
      const venci = rnd() < logistica(dif / 12), perde = 2 + Math.floor(rnd() * 3);
      r.pen = venci ? [perde + 1, perde] : [perde, perde + 1];
    }
    r.passou = saldo > 0 || (saldo === 0 && r.pen[0] > r.pen[1]);
  }
  if (comLances) {
    const paisAdv = E.clubes[jogo.adv.id]?.pais || (SELECOES[jogo.adv.id] ? jogo.adv.id : 'ESP');
    const colegas = jogo.time ? Array.from({ length: 9 }, () => sobrenomeDe(c.id)) : ag.nomes;
    r.lances = montarLances(r, colegas, Array.from({ length: 6 }, () => sobrenomeDe(paisAdv)));
  }
  return r;
}
