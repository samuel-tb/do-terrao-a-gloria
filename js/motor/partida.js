// ===== MOTOR: PARTIDA (usado nos modos mês a mês e jogo a jogo) =====
// Cada partida é sorteada antes de a bola rolar e guardada em E.agenda.aoVivo.
// A tela só encena o que já foi decidido: recarregar a página não muda o placar.

const TEMPOS_JOGO = {
  instante: { segundos: 0 },   // sem ver os jogadores
  padrao: { segundos: 300 },   // 2min30 por tempo
  rapido: { segundos: 180 },   // 1min30 por tempo
  jogar: { segundos: 240, jogavel: true } // 2 min por tempo · modo jogável (chave i18n: vel.tempo.jogar)
};
const POS_DEFESA = ['ZAG', 'LD', 'LE', 'VOL'];
const BONUS_ESCALACAO = { estadual: 0.12, copa: 0.1 };

const golsEsperados = dif => limitar(1.22 * Math.exp(dif * 0.068), 0.14, 4.1);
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
function minutoLivre(usados, desde, ate = 89) {
  const fim = Math.max(desde + 1, Math.min(89, ate));
  for (const folga of [4, 3, 2, 1]) {
    for (let i = 0; i < 60; i++) {
      const m = desde + rnd() * (fim - desde);
      if (m > 44 && m < 48 && fim > 48) continue;
      if (usados.every(u => Math.abs(u - m) >= folga)) { usados.push(m); return +m.toFixed(1); }
    }
  }
  const base = fim > 48 ? Math.max(desde, 48) : desde;
  const m = Math.min(fim, base + rnd() * Math.max(1, fim - base));
  usados.push(m);
  return +m.toFixed(1);
}

function nomesDaEscalacao(esc, fallbackFn) {
  if (esc?.titulares?.length) {
    const tit = esc.titulares.filter(p => !p.ehUsuario && p.pos !== 'GOL').map(p => p.nome);
    const ent = (esc.subs || []).filter(s => !s.ehUsuario && s.pos !== 'GOL' && s.entra).map(s => s.entra);
    const lista = [...new Set([...tit, ...ent])];
    if (lista.length) return lista;
  }
  return fallbackFn();
}

function autorNoMinuto(escTime, m, fallback) {
  if (escTime?.titulares?.length) {
    const sairam = new Set(), entraram = [];
    for (const s of (escTime.subs || [])) {
      if (s.min <= m) {
        sairam.add(s.sai);
        if (!s.ehUsuario && s.pos !== 'GOL' && s.entra) entraram.push(s.entra);
      }
    }
    const emCampo = [
      ...escTime.titulares.filter(p => !p.ehUsuario && p.pos !== 'GOL' && !sairam.has(p.nome)).map(p => p.nome),
      ...entraram
    ];
    if (emCampo.length) return sorteia(emCampo);
  }
  return sorteia(fallback);
}

function montarLances(r, nomes, nomesAdv) {
  const usados = [], lances = [], desde = Math.max(3, r.entrou || 0);
  const ateEu = r.saiu ? Math.max(desde + 1, r.saiu - 1) : 89;
  const outro = m => autorNoMinuto(r.escalacao, m, nomes);
  const adv = m => autorNoMinuto(r.escalacao?.adversario, m, nomesAdv);
  const pickAssist = (fn, m, exceto) => {
    if (rnd() >= 0.72) return '';
    for (let k = 0; k < 5; k++) { const c = fn(m); if (c && c !== exceto) return c; }
    return '';
  };
  for (let i = 0; i < r.gols; i++) {
    const m = minutoLivre(usados, desde, ateEu), assist = pickAssist(outro, m, E.j.nome);
    lances.push({ m, t: 'gol', lado: 0, eu: true, autor: E.j.nome, ...(assist ? { assist } : {}) });
  }
  for (let i = 0; i < r.ass; i++) {
    const m = minutoLivre(usados, desde, ateEu);
    lances.push({ m, t: 'gol', lado: 0, assEu: true, autor: outro(m), assist: E.j.nome });
  }
  for (let i = r.gols + r.ass; i < r.gp; i++) {
    const m = minutoLivre(usados, 3), autor = outro(m), assist = pickAssist(outro, m, autor);
    lances.push({ m, t: 'gol', lado: 0, autor, ...(assist ? { assist } : {}) });
  }
  for (let i = 0; i < r.gc; i++) {
    const m = minutoLivre(usados, 3), autor = adv(m), assist = pickAssist(adv, m, autor);
    lances.push({ m, t: 'gol', lado: 1, autor, ...(assist ? { assist } : {}) });
  }

  // chances que não entram: defesas, impedimentos (com possível gol anulado) e chutes para fora
  const probMeu = limitar(0.5 + (r.dif || 0) * 0.022, 0.18, 0.86);
  const cabem = Math.max(0, 17 - lances.length);
  const minhasDefesas = r.jogou && ehGoleiro() ? Math.min(r.def, 7, cabem) : 0;
  for (let i = 0; i < minhasDefesas; i++) { const m = minutoLivre(usados, 3); lances.push({ m, t: 'defesa', lado: 1, eu: true, autor: adv(m) }); }

  // lances de impedimento (~2 por jogo em média), incluindo gols anulados sem alterar o placar
  const probMeuImp = limitar(0.5 + (r.dif || 0) * 0.022, 0.22, 0.78);
  const qtdImp = Math.min(Math.max(0, 17 - lances.length), limitar(poisson(2.1), 0, 4));
  let anulados = 0;
  for (let i = 0; i < qtdImp; i++) {
    const lado = rnd() < probMeuImp ? 0 : 1;
    const eu = lado === 0 && r.jogou && !ehGoleiro() && rnd() < limitar(0.12 + POSICOES[E.j.pos].g * 0.9, 0.05, 0.45);
    const m = minutoLivre(usados, eu ? desde : 3, eu ? ateEu : 89);
    const ehAnulado = anulados < 2 && rnd() < 0.22;
    if (ehAnulado) anulados++;
    const item = { m, t: ehAnulado ? 'gol_anulado' : 'impedimento', lado, eu, autor: eu ? E.j.nome : lado ? adv(m) : outro(m) };
    if (ehAnulado && rnd() < 0.48) item.var = true;
    lances.push(item);
  }

  const extras = Math.min(Math.max(0, 17 - lances.length), 3 + Math.floor(rnd() * 3));
  for (let i = 0; i < extras; i++) {
    const lado = ehGoleiro() && r.jogou ? 0 : (rnd() < probMeu ? 0 : 1);
    const eu = lado === 0 && r.jogou && !ehGoleiro() && rnd() < 0.15 + POSICOES[E.j.pos].g;
    const m = minutoLivre(usados, eu ? desde : 3, eu ? ateEu : 89);
    lances.push({ m, t: rnd() < 0.5 ? 'defesa' : 'fora', lado, eu, autor: eu ? E.j.nome : lado ? adv(m) : outro(m) });
  }
  return lances.sort((a, b) => a.m - b.m);
}

// jogo: { k, nome, adv: {id, nome, fs}, casa, mes, nivel, decide, saldo }
// Jogo da seleção traz também { time, prob, neutro }.
// Sorteia tudo sem mexer na agenda; quem aplica o resultado é aplicarPartida().
function prepararPartida(ag, jogo, comLances = false) {
  const j = E.j, c = jogo.time || meuClube(), efFin = efeitosFinanceiros(), p = jogo.time ? jogo.prob : chanceDeJogar(c);
  const ausente = ag.fora > 0 ? ag.foraMotivo : null;
  const ehNeutro = !!(jogo.neutro || jogo.rot?.neutro);
  const mando = ehNeutro ? 0 : jogo.casa ? 1.5 : -1.5;
  const nivel = jogo.adv.fs - mando;
  const l = jogarCompeticao({ j, c, p, disponivel: ausente ? 0 : 1, efFin }, jogo.nome, 1, nivel, jogo.rot?.fase || '', BONUS_ESCALACAO[jogo.k] || 0);
  const jogou = l.jogos > 0, gol = ehGoleiro();
  const leiDoEx = !jogo.time && typeof ehExClube === 'function' && ehExClube(jogo.adv.nome);
  const rivSt = !jogo.time && typeof statusRivalidade === 'function' ? statusRivalidade(jogo.adv.nome) : null;
  const dif = c.fs + (jogou ? impactoEmCampo(c, j) : 0) + (rivSt?.tipo === 'carrasco' ? 0.6 : rivSt?.tipo === 'fregues' ? -0.5 : 0) - jogo.adv.fs + mando;
  const entrou = jogou && !gol && rnd() > p * 1.15 ? 55 + Math.floor(rnd() * 21) : 0;

  const bonusEstilo = jogou && !gol ? (leiDoEx ? 0.14 : 0) + (j.estilo === 'falta' ? 0.08 : 0) : 0;
  const gp = poisson(limitar(golsEsperados(dif) + bonusEstilo, 0.14, 4.3));
  if (jogou && !gol) {
    const pp = POSICOES[j.pos], super99 = ehSuper99(j), fatorMin = entrou ? (90 - entrou) / 90 : 1;
    const cal = Math.exp(limitar(j.ovr - c.fs, -16, super99 ? 22 : 14) / 22) * Math.exp(j.forma * 0.18 + (E.mod.rende || 0) + efFin.rende);
    const ehMata = /Final|Semi|Quartas|Oitavas|Campeão|Vice/.test(String(jogo.rot?.fase || ''));
    const foco = j.foco === 'decisao' ? 1.12 : 1;
    const estG = (j.estilo === 'falta' ? 1.14 : 1) * (j.estilo === 'decisivo' ? (ehMata ? 1.16 : 0.96) : 1) * (leiDoEx ? 1.2 : 1);
    const estA = j.estilo === 'decisivo' ? (ehMata ? 1.14 : 0.97) : 1;
    const shareG = limitar((pp.g / 1.22) * fatorMin * cal * foco * estG * (super99 ? 1.45 : 1), 0.01, super99 ? 0.82 : 0.68);
    const shareA = limitar((pp.a / Math.max(0.45, 1.22 * (1 - shareG))) * fatorMin * cal * foco * estA * (super99 ? 1.35 : 1), 0.01, super99 ? 0.68 : 0.58);
    l.gols = binomial(gp, shareG);
    l.ass = binomial(gp - l.gols, shareA);
  } else {
    l.gols = 0; l.ass = 0;
  }

  const fatorGol = jogou && gol
    ? Math.exp(limitar((c.fs - j.ovr) / 26, -0.45, 0.45)) / (j.foco === 'decisao' ? 1.1 : 1) / (ehSuper99(j) ? 1.6 : 1)
    : 1;
  const gc = poisson(limitar(golsEsperados(-dif) * fatorGol, 0.12, 4.1));
  if (jogou && gol) {
    l.sofridos = gc;
    l.sg = gc === 0 ? 1 : 0;
    l.def = poisson(limitar(2.0 + golsEsperados(-dif) * 1.35 * Math.exp(limitar((j.ovr - nivel) / 55, -0.3, 0.35)) * (ehSuper99(j) ? 1.35 : 1), 0.5, 9));
  } else if (jogou && POS_DEFESA.includes(j.pos)) {
    l.sg = gc === 0 ? 1 : 0;
  }

  const r = {
    k: jogo.k, comp: jogo.comp || jogo.k, nome: jogo.nome, rot: jogo.rot, adv: { id: jogo.adv.id, nome: jogo.adv.nome }, casa: jogo.casa, mes: jogo.mes,
    neutro: ehNeutro, unico: !!(jogo.rot?.unico), taca: jogo.rot?.taca || null, ida: jogo.rot?.ida || null,
    gp, gc, dif: +dif.toFixed(1), jogou, ausente, entrou, nota: 0, pen: null, leiDoEx, rivalidade: rivSt?.tipo || null,
    gols: l.gols, ass: l.ass, des: l.des, def: l.def, sg: l.sg, sofridos: l.sofridos
  };
  if (ausente === 'lesao') {
    const avisoLes = ag.lesaoAtual || (ag.avisos ? [...ag.avisos].reverse().find(a => a.tipo === 'lesao') : null);
    r.foraRestante = Math.max(0, ag.fora - 1);
    r.lesaoTxt = ag.lesaoAtual?.texto || ag.lesao || null;
    r.lesaoJogosTotal = avisoLes?.jogos ?? null;
  }
  if (jogo.time) r.time = { id: c.id, nome: c.nome };
  if (jogou) r.nota = notaDaPartida(l, nivel, gp, gc, efFin);
  // mata-mata empatado no agregado vai para os pênaltis
  if (jogo.decide) {
    const saldo = (jogo.saldo || 0) + gp - gc;
    if (saldo === 0) {
      const venci = rnd() < logistica(dif / 12), perde = 2 + Math.floor(rnd() * 3);
      r.pen = venci ? [perde + 1, perde] : [perde, perde + 1];
    }
    r.passou = saldo > 0 || (saldo === 0 && r.pen[0] > r.pen[1]);
  }
  if (typeof anexarEscalacaoPartida === 'function') anexarEscalacaoPartida(ag, jogo, r);
  if (comLances) {
    const paisAdv = E.clubes[jogo.adv.id]?.pais || (typeof clubeExtra === 'function' && clubeExtra(jogo.adv.id)?.pais) || (SELECOES[jogo.adv.id] ? jogo.adv.id : 'ESP');
    const colegas = nomesDaEscalacao(r.escalacao, () => (jogo.time ? Array.from({ length: 9 }, () => sobrenomeDe(c.id)) : ag.nomes));
    const nomesAdv = nomesDaEscalacao(r.escalacao?.adversario, () => Array.from({ length: 6 }, () => sobrenomeDe(paisAdv)));
    r.lances = montarLances(r, colegas, nomesAdv);
  }
  return r;
}
