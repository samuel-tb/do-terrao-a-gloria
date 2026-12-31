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

function jogadoresEmCampoNoMinuto(escTime, m) {
  if (!escTime?.titulares?.length) return [];
  const lim = Number(m) || 0;
  const slots = escTime.titulares.map((p, idx) => p ? {
    slot: p.slot != null ? p.slot : idx, num: Number(p.num) || 0, pos: p.pos || '', nome: p.nome || '', ehUsuario: !!p.ehUsuario
  } : null);
  const banco = Array.isArray(escTime.banco) ? escTime.banco : [];
  const subs = Array.isArray(escTime.subs) ? escTime.subs.filter(s => s && s.min <= lim).sort((a, b) => a.min - b.min) : [];
  for (const s of subs) {
    const idxSai = slots.findIndex(p => p && ((Number(s.numSai) > 0 && p.num === Number(s.numSai)) || (s.sai && p.nome === s.sai)));
    if (idxSai < 0) continue;
    const res = banco.find(b => b && ((Number(s.numEntra) > 0 && Number(b.num) === Number(s.numEntra)) || (s.entra && b.nome === s.entra)));
    const nomeEntra = res?.nome || s.entra;
    if (!nomeEntra) continue;
    slots[idxSai] = {
      slot: slots[idxSai].slot, num: Number(res?.num || s.numEntra) || slots[idxSai].num,
      pos: res?.pos || s.pos || slots[idxSai].pos, nome: nomeEntra, ehUsuario: !!(res?.ehUsuario || s.tipoUsuario === 'entrou')
    };
  }
  return slots.filter(Boolean);
}

function resolverAtletaEscalacao(escTime, opts = {}) {
  const numAlvo = Number(opts.num) || 0, nomeAlvo = String(opts.nome || '').trim();
  if (!escTime?.titulares?.length) return { nome: nomeAlvo, num: numAlvo, slot: opts.slot ?? null };
  const emCampo = jogadoresEmCampoNoMinuto(escTime, opts.min ?? 0);
  const todos = [...(escTime.titulares || []), ...(escTime.banco || [])].filter(p => p && p.nome);
  let ach = opts.ehUsuario ? (emCampo.find(p => p.ehUsuario) || todos.find(p => p.ehUsuario) || null) : null;
  if (!ach && numAlvo > 0) ach = emCampo.find(p => p.num === numAlvo) || todos.find(p => Number(p.num) === numAlvo) || null;
  if (!ach && nomeAlvo) ach = emCampo.find(p => p.nome === nomeAlvo) || todos.find(p => p.nome === nomeAlvo) || null;
  if (!ach && opts.slot != null) ach = emCampo.find(p => p.slot === opts.slot) || null;
  if (!ach && !opts.semFallback) {
    ach = emCampo.find(p => p.pos !== 'GOL' && (!opts.exceto || p.nome !== opts.exceto))
      || todos.find(p => p.pos !== 'GOL' && (!opts.exceto || p.nome !== opts.exceto))
      || emCampo[0] || todos[0] || null;
  }
  if (!ach) return { nome: '', num: 0, slot: null };
  const slotCampo = emCampo.find(p => p.nome === ach.nome || (Number(ach.num) > 0 && p.num === Number(ach.num)))?.slot;
  return { nome: ach.nome, num: Number(ach.num) || numAlvo, slot: slotCampo != null ? slotCampo : (ach.slot ?? null) };
}

function sortearAtletaNoMinuto(escTime, m, fallback, excetoNome = '') {
  if (escTime?.titulares?.length) {
    const emCampo = jogadoresEmCampoNoMinuto(escTime, m)
      .filter(p => !p.ehUsuario && p.pos !== 'GOL' && (!excetoNome || p.nome !== excetoNome));
    if (emCampo.length) return sorteia(emCampo);
  }
  const pool = Array.isArray(fallback) ? fallback.filter(n => n && n !== excetoNome) : [];
  return { nome: pool.length ? sorteia(pool) : '', num: 0, slot: null };
}

function autorNoMinuto(escTime, m, fallback) {
  return sortearAtletaNoMinuto(escTime, m, fallback).nome;
}

function montarLances(r, nomes, nomesAdv) {
  const usados = [], lances = [], desde = Math.max(3, r.entrou || 0);
  const ateEu = r.saiu ? Math.max(desde + 1, r.saiu - 1) : 89;
  const outro = (m, exc = '') => sortearAtletaNoMinuto(r.escalacao, m, nomes, exc);
  const adv = (m, exc = '') => sortearAtletaNoMinuto(r.escalacao?.adversario, m, nomesAdv, exc);
  const euAtleta = m => {
    const a = resolverAtletaEscalacao(r.escalacao, { ehUsuario: true, nome: E.j.nome, min: m });
    return { nome: a.nome || E.j.nome, num: a.num || 0, slot: a.slot };
  };
  const pickAssist = (fn, m, exceto) => (rnd() < 0.72 ? fn(m, exceto) : null);
  const mkAssist = a => (a && a.nome ? { assist: a.nome, ...(a.num ? { assistNum: a.num } : {}), ...(a.slot != null ? { assistSlot: a.slot } : {}) } : {});
  const mkAutor = a => ({ autor: a.nome, ...(a.num ? { autorNum: a.num } : {}), ...(a.slot != null ? { autorSlot: a.slot } : {}) });
  for (let i = 0; i < r.gols; i++) {
    const m = minutoLivre(usados, desde, ateEu), euA = euAtleta(m), assist = pickAssist(outro, m, euA.nome);
    lances.push({ m, t: 'gol', lado: 0, eu: true, ...mkAutor(euA), ...mkAssist(assist) });
  }
  for (let i = 0; i < r.ass; i++) {
    const m = minutoLivre(usados, desde, ateEu), euA = euAtleta(m), aut = outro(m, euA.nome);
    lances.push({ m, t: 'gol', lado: 0, assEu: true, ...mkAutor(aut), ...mkAssist(euA) });
  }
  for (let i = r.gols + r.ass; i < r.gp; i++) {
    const m = minutoLivre(usados, 3), aut = outro(m), assist = pickAssist(outro, m, aut.nome);
    lances.push({ m, t: 'gol', lado: 0, ...mkAutor(aut), ...mkAssist(assist) });
  }
  for (let i = 0; i < r.gc; i++) {
    const m = minutoLivre(usados, 3), aut = adv(m), assist = pickAssist(adv, m, aut.nome);
    lances.push({ m, t: 'gol', lado: 1, ...mkAutor(aut), ...mkAssist(assist) });
  }

  // chances que não entram: defesas, impedimentos (com possível gol anulado) e chutes para fora
  const probMeu = limitar(0.5 + (r.dif || 0) * 0.022, 0.18, 0.86);
  const cabem = Math.max(0, 17 - lances.length);
  const minhasDefesas = r.jogou && ehGoleiro() ? Math.min(r.def, 7, cabem) : 0;
  for (let i = 0; i < minhasDefesas; i++) { const m = minutoLivre(usados, 3); lances.push({ m, t: 'defesa', lado: 1, eu: true, ...mkAutor(adv(m)) }); }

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
    const aut = eu ? euAtleta(m) : (lado ? adv(m) : outro(m));
    const item = { m, t: ehAnulado ? 'gol_anulado' : 'impedimento', lado, eu, ...mkAutor(aut) };
    if (ehAnulado && rnd() < 0.48) item.var = true;
    lances.push(item);
  }

  const extras = Math.min(Math.max(0, 17 - lances.length), 3 + Math.floor(rnd() * 3));
  for (let i = 0; i < extras; i++) {
    const lado = ehGoleiro() && r.jogou ? 0 : (rnd() < probMeu ? 0 : 1);
    const eu = lado === 0 && r.jogou && !ehGoleiro() && rnd() < 0.15 + POSICOES[E.j.pos].g;
    const m = minutoLivre(usados, eu ? desde : 3, eu ? ateEu : 89);
    const aut = eu ? euAtleta(m) : (lado ? adv(m) : outro(m));
    lances.push({ m, t: rnd() < 0.5 ? 'defesa' : 'fora', lado, eu, ...mkAutor(aut) });
  }
  return lances.sort((a, b) => a.m - b.m);
}

function reconciliarLancesComEscalacao(r) {
  if (!r?.escalacao || !Array.isArray(r.lances)) return;
  for (const l of r.lances) {
    if (!l) continue;
    const escTime = l.lado ? r.escalacao.adversario : r.escalacao;
    if (!escTime?.titulares?.length) continue;
    const aut = resolverAtletaEscalacao(escTime, {
      num: l.autorNum, nome: l.autor, slot: l.autorSlot, min: l.m, ehUsuario: !!(l.eu && !l.lado)
    });
    if (aut.nome) {
      l.autor = aut.nome;
      if (aut.num) l.autorNum = aut.num;
      if (aut.slot != null) l.autorSlot = aut.slot;
    }
    if (l.assist || l.assEu || l.assistNum) {
      const ass = resolverAtletaEscalacao(escTime, {
        num: l.assistNum, nome: l.assist, slot: l.assistSlot, min: l.m,
        ehUsuario: !!(l.assEu && !l.lado), exceto: l.autor, semFallback: !l.assEu
      });
      if (ass.nome && ass.nome !== l.autor) {
        l.assist = ass.nome;
        if (ass.num) l.assistNum = ass.num;
        if (ass.slot != null) l.assistSlot = ass.slot;
      } else {
        delete l.assist; delete l.assistNum; delete l.assistSlot;
      }
    }
  }
}

// jogo: { k, nome, adv: {id, nome, fs}, casa, mes, nivel, decide, saldo }
// Jogo da seleção traz também { time, prob, neutro }.
// Sorteia tudo sem mexer na agenda; quem aplica o resultado é aplicarPartida().
function prepararPartida(ag, jogo, comLances = false) {
  const j = E.j, c = jogo.time || meuClube(), efFin = efeitosFinanceiros(), p = jogo.time ? jogo.prob : chanceDeJogar(c);
  const ausente = ag.fora > 0 ? ag.foraMotivo : ((E?.novidades?.suspensoCPI || 0) > 0 ? 'suspensao' : null);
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
  if (r.escalacao && typeof garantirCamisasUnicasEscalacao === 'function') garantirCamisasUnicasEscalacao(r.escalacao);
  if (comLances) {
    const paisAdv = E.clubes[jogo.adv.id]?.pais || (typeof clubeExtra === 'function' && clubeExtra(jogo.adv.id)?.pais) || (SELECOES[jogo.adv.id] ? jogo.adv.id : 'ESP');
    const colegas = nomesDaEscalacao(r.escalacao, () => (jogo.time ? Array.from({ length: 9 }, () => sobrenomeDe(c.id)) : ag.nomes));
    const nomesAdv = nomesDaEscalacao(r.escalacao?.adversario, () => Array.from({ length: 6 }, () => sobrenomeDe(paisAdv)));
    r.lances = montarLances(r, colegas, nomesAdv);
  }
  return r;
}
