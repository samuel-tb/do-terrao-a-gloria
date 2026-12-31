// ===== MOTOR: ESCALAÇÃO E SUBSTITUIÇÕES (CLUBE E SELEÇÃO) =====
// Gera e persiste elencos de 18 jogadores (11 titulares em 4-3-3 + 7 reservas),
// calcula a escalação prevista no pré-jogo e anexa escalação + substituições na partida.

const ESC_FORMACAO_NOME = '4-3-3';
// Alinhado com FORMACAO / NUM_CAMISA / VAGA_POSICAO em js/ui/campo-fisica.js
const ESC_SLOTS = [
  { slot: 0, pos: 'GOL', setor: 'GOL', num: 1 },
  { slot: 1, pos: 'LD',  setor: 'LAT', num: 2 },
  { slot: 2, pos: 'ZAG', setor: 'ZAG', num: 3 },
  { slot: 3, pos: 'ZAG', setor: 'ZAG', num: 4 },
  { slot: 4, pos: 'LE',  setor: 'LAT', num: 6 },
  { slot: 5, pos: 'VOL', setor: 'VOL', num: 5 },
  { slot: 6, pos: 'MC',  setor: 'MEI', num: 8 },
  { slot: 7, pos: 'MEI', setor: 'MEI', num: 10 },
  { slot: 8, pos: 'PD',  setor: 'PON', num: 7 },
  { slot: 9, pos: 'CA',  setor: 'ATA', num: 9 },
  { slot: 10, pos: 'PE', setor: 'PON', num: 11 }
];
const ESC_BANCO_SLOTS = [
  { pos: 'GOL', setor: 'GOL', num: 12 },
  { pos: 'ZAG', setor: 'ZAG', num: 13 },
  { pos: 'LD',  setor: 'LAT', num: 14 },
  { pos: 'VOL', setor: 'VOL', num: 15 },
  { pos: 'MC',  setor: 'MEI', num: 16 },
  { pos: 'PD',  setor: 'PON', num: 17 },
  { pos: 'CA',  setor: 'ATA', num: 18 }
];
const ESC_VAGA_FALLBACK = { GOL: 0, LD: 1, ZAG: 2, LE: 4, VOL: 5, MC: 6, MEI: 7, PD: 8, CA: 9, PE: 10 };
const ESC_SETOR_POS = { GOL: 'GOL', LD: 'LAT', LE: 'LAT', ZAG: 'ZAG', VOL: 'VOL', MC: 'MEI', MEI: 'MEI', PD: 'PON', PE: 'PON', CA: 'ATA' };

const escVagaPosicao = pos => {
  const mapa = typeof VAGA_POSICAO !== 'undefined' ? VAGA_POSICAO : ESC_VAGA_FALLBACK;
  return mapa[pos] != null ? mapa[pos] : 9;
};
const escNumCamisa = slot => (typeof NUM_CAMISA !== 'undefined' ? NUM_CAMISA[slot] : ESC_SLOTS[slot]?.num) || (slot + 1);
const escNormNome = nome => String(nome || '').trim().toLowerCase().replace(/\s+/g, ' ');
const escNumeroValido = n => { const num = Number(n); return Number.isInteger(num) && num >= 1 && num <= 99 ? num : null; };

function garantirCamisasUnicasTime(titulares, banco, opts = {}) {
  const tits = Array.isArray(titulares) ? titulares : [];
  const ban = Array.isArray(banco) ? banco : [];
  const todos = [...tits, ...ban].filter(Boolean);
  if (!todos.length) return;

  const usuario = todos.find(p => p.ehUsuario) || null;
  const numUsuarioForcado = escNumeroValido(opts.numUsuario);
  let numPreferido = escNumeroValido(opts.numPreferido);
  let numVagaEu = null;

  if (usuario) {
    const vaga = usuario.slot != null && usuario.slot < 11 ? usuario.slot : escVagaPosicao(usuario.pos);
    numVagaEu = escNumeroValido(escNumCamisa(vaga));
    if (numUsuarioForcado && usuario.num !== numUsuarioForcado) {
      if (!numPreferido && escNumeroValido(usuario.num)) numPreferido = usuario.num;
      usuario.num = numUsuarioForcado;
    }
  }

  const usados = new Set(), reservados = new Set();
  for (const p of todos) { const n = escNumeroValido(p.num); if (n) reservados.add(n); }
  if (usuario) {
    const nEu = escNumeroValido(usuario.num) || numVagaEu || numPreferido || 99;
    usuario.num = nEu;
    usados.add(nEu);
    reservados.add(nEu);
  }

  const escolherLivre = p => {
    const ehGol = p.pos === 'GOL', cands = [];
    for (const c of [numVagaEu, numPreferido]) {
      if (c && (!ehGol || c === 1 || c === 12 || c === 23)) cands.push(c);
    }
    if (ehGol) cands.push(1, 12, 23, 22, 13);
    for (const c of cands) if (!usados.has(c) && !reservados.has(c)) return c;
    for (let n = 2; n <= 99; n++) if (!usados.has(n) && !reservados.has(n)) return n;
    for (let n = 1; n <= 99; n++) if (!usados.has(n)) return n;
    return 99;
  };

  for (const p of todos) {
    if (p === usuario) continue;
    const n = escNumeroValido(p.num);
    if (n && !usados.has(n)) { p.num = n; usados.add(n); }
    else { const novo = escolherLivre(p); p.num = novo; usados.add(novo); reservados.add(novo); }
  }
}

function garantirCamisasUnicasEscalacao(escalacao, opts = {}) {
  if (!escalacao) return escalacao;
  garantirCamisasUnicasTime(escalacao.titulares, escalacao.banco, opts);
  if (Array.isArray(escalacao.subs) && escalacao.subs.length) {
    const mapa = new Map();
    for (const p of [...(escalacao.titulares || []), ...(escalacao.banco || [])]) {
      if (p?.nome && escNumeroValido(p.num)) mapa.set(p.nome, p.num);
    }
    for (const s of escalacao.subs) {
      if (!s) continue;
      if (s.sai && mapa.has(s.sai)) s.numSai = mapa.get(s.sai);
      if (s.entra && mapa.has(s.entra)) s.numEntra = mapa.get(s.entra);
    }
  }
  if (escalacao.adversario) garantirCamisasUnicasTime(escalacao.adversario.titulares, escalacao.adversario.banco);
  return escalacao;
}

function escEmbaralhar(lista) {
  const arr = [...lista];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function escPaisDoTime(timeId, ehSelecao) {
  if (ehSelecao) {
    if (SELECOES[timeId]) return timeId;
    return (typeof selecaoConvidada === 'function' && selecaoConvidada(timeId)?.pais) || 'ESP';
  }
  const c = E?.clubes?.[timeId];
  if (c?.pais) return c.pais;
  const ex = typeof clubeExtra === 'function' ? clubeExtra(timeId) : (typeof clubeExtraEstadual === 'function' ? clubeExtraEstadual(timeId) : null);
  if (ex) return ex.pais || 'BRA';
  return 'ESP';
}

function escNomesReaisPool({ clubeNome, pais, ehSelecao, div }) {
  const ano = E?.ano || ANO_INICIAL;
  const usados = new Set(E?.j?.nome ? [escNormNome(E.j.nome)] : []);
  const nomes = [];
  const add = nome => {
    const n = String(nome || '').trim(), k = escNormNome(n);
    if (!n || usados.has(k)) return;
    usados.add(k);
    nomes.push(n);
  };
  const temAtivos = typeof extrairJogadoresAtivos === 'function';
  const temReal = typeof jogadorRealAtivoNoAno === 'function';

  if (ehSelecao) {
    if (temAtivos && typeof JOGADORES_REAIS_PAIS !== 'undefined' && JOGADORES_REAIS_PAIS[pais]) {
      for (const n of escEmbaralhar(extrairJogadoresAtivos(JOGADORES_REAIS_PAIS[pais], ano))) add(n);
    }
    if (temReal && typeof ESTRELAS_MUNDIAIS !== 'undefined') {
      for (const s of escEmbaralhar(ESTRELAS_MUNDIAIS)) if (s.pais === pais && jogadorRealAtivoNoAno(s.nome, s.nasc, ano)) add(s.nome);
    }
  } else {
    if (temAtivos && clubeNome && typeof JOGADORES_REAIS_CLUBE !== 'undefined' && JOGADORES_REAIS_CLUBE[clubeNome]) {
      for (const n of escEmbaralhar(extrairJogadoresAtivos(JOGADORES_REAIS_CLUBE[clubeNome], ano))) add(n);
    }
    if (temReal && clubeNome && typeof ESTRELAS_MUNDIAIS !== 'undefined') {
      for (const s of escEmbaralhar(ESTRELAS_MUNDIAIS)) if (s.clube === clubeNome && jogadorRealAtivoNoAno(s.nome, s.nasc, ano)) add(s.nome);
    }
    if (!nomes.length && div === 0 && temAtivos && typeof JOGADORES_REAIS_PAIS !== 'undefined' && JOGADORES_REAIS_PAIS[pais]) {
      for (const n of escEmbaralhar(extrairJogadoresAtivos(JOGADORES_REAIS_PAIS[pais], ano)).slice(0, 4)) add(n);
    }
  }
  return { nomes, usados };
}

function gerarNomeColegaUnico(pais, usados) {
  const ano = E?.ano || ANO_INICIAL;
  for (let i = 0; i < 40; i++) {
    const n = gerarNomeRegenParaPais(pais, ano), k = escNormNome(n);
    if (n && !usados.has(k)) { usados.add(k); return n; }
  }
  const nome = `${gerarNomeRegenParaPais(pais, ano)} ${Math.floor(10 + rnd() * 89)}`;
  usados.add(escNormNome(nome));
  return nome;
}

function criarBaseElenco({ clubeId = null, clubeNome = '', pais = 'BRA', ehSelecao = false, div = 0, chave = '' }) {
  // Elenco persistente e evolutivo (js/motor/elencos-mundo.js); abaixo, fallback sorteado
  if (typeof elencoMundoParaBase === 'function') return elencoMundoParaBase({ clubeId, clubeNome, pais, ehSelecao, chave });
  const { nomes, usados } = escNomesReaisPool({ clubeNome, pais, ehSelecao, div });
  let idx = 0;
  const pegar = () => (idx < nomes.length ? { nome: nomes[idx++], real: true } : { nome: gerarNomeColegaUnico(pais, usados), real: false });
  const titulares = ESC_SLOTS.map(s => {
    const p = pegar();
    return { slot: s.slot, num: escNumCamisa(s.slot), pos: s.pos, setor: s.setor, nome: p.nome, real: p.real };
  });
  const banco = ESC_BANCO_SLOTS.map((b, i) => {
    const p = pegar();
    return { slot: 11 + i, num: b.num, pos: b.pos, setor: b.setor, nome: p.nome, real: p.real };
  });
  return { clubeId, chave, pais, ehSelecao, ano: E?.ano || ANO_INICIAL, titulares, banco };
}

function obterElencoClube(ag, c = meuClube()) {
  if (!ag || !c) return null;
  if (!ag.elenco || !ag.elenco.persist || ag.elenco.clubeId !== c.id || ag.elenco.ano !== (E?.ano || ANO_INICIAL)) {
    ag.elenco = criarBaseElenco({ clubeId: c.id, clubeNome: c.nome, pais: c.pais, ehSelecao: false, div: c.div, chave: c.id });
  }
  return ag.elenco;
}

function obterElencoSelecao(ag, prox) {
  if (!ag) return null;
  if (!ag.sel) ag.sel = { tors: [] };
  const nac = prox?.time?.id || selecaoJogador().id;
  const torChave = prox?.tor != null ? `tor-${prox.tor}-${prox.nome}` : 'am';
  const chave = `${nac}|${torChave}|${E?.ano || ANO_INICIAL}`;
  if (!ag.sel.elenco || !ag.sel.elenco.persist || ag.sel.elenco.chave !== chave) {
    ag.sel.elenco = criarBaseElenco({ clubeId: nac, clubeNome: prox?.time?.nome || nac, pais: nac, ehSelecao: true, div: 0, chave });
  }
  return ag.sel.elenco;
}

function obterRivalDoClube({ clubeId = null, clubeNome = '', ehSelecao = false } = {}) {
  if (ehSelecao || typeof E === 'undefined' || !E) return null;
  const rival = E.carrasco || E.carreiraNov?.rival || null;
  if (!rival || !rival.nome) return null;
  const idMatch = clubeId != null && rival.clubeId != null && String(clubeId) === String(rival.clubeId);
  const nomeA = escNormNome(clubeNome), nomeB = escNormNome(rival.clubeNome);
  return (idMatch || (nomeA && nomeB && nomeA === nomeB)) ? rival : null;
}

function escolherSlotTitularParaRival(titulares, pos, setor) {
  const ehGol = pos === 'GOL';
  let idx = titulares.findIndex(t => t && !t.ehUsuario && t.pos === pos);
  if (idx < 0 && setor) idx = titulares.findIndex(t => t && !t.ehUsuario && (t.pos === 'GOL') === ehGol && (ESC_SETOR_POS[t.pos] || '') === setor);
  if (idx < 0) idx = titulares.findIndex(t => t && !t.ehUsuario && (t.pos === 'GOL') === ehGol);
  if (idx < 0) idx = titulares.findIndex(t => t && !t.ehUsuario);
  return idx;
}

function aplicarRivalNaEscalacaoClube(titulares, banco, infoClube = {}, optsCamisa = null) {
  if (!Array.isArray(titulares) || !Array.isArray(banco)) return false;
  const rival = obterRivalDoClube(infoClube);
  if (!rival) return false;
  const rivalNorm = escNormNome(rival.nome);
  if (titulares.some(p => p && escNormNome(p.nome) === rivalNorm)) return false;

  const rivalPos = (rival.pos && ESC_SETOR_POS[rival.pos]) ? rival.pos : 'MEI';
  const rivalSetor = ESC_SETOR_POS[rivalPos] || 'MEI';
  const rivalNum = escNumeroValido(rival.camisa ?? rival.num);
  const idxB = banco.findIndex(p => p && escNormNome(p.nome) === rivalNorm);
  const idxT = escolherSlotTitularParaRival(titulares, idxB >= 0 ? (banco[idxB].pos || rivalPos) : rivalPos, rivalSetor);
  if (idxT < 0) return false;

  const antigo = titulares[idxT];
  if (idxB >= 0) {
    const prom = banco[idxB];
    titulares[idxT] = { slot: antigo.slot, num: prom.num || rivalNum || antigo.num, pos: prom.pos || rivalPos, nome: prom.nome, ehUsuario: false };
    banco[idxB] = { slot: prom.slot, num: antigo.num, pos: antigo.pos, nome: antigo.nome, ehUsuario: false };
  } else {
    titulares[idxT] = { slot: antigo.slot, num: rivalNum || antigo.num || escNumCamisa(antigo.slot), pos: rivalPos, nome: rival.nome, ehUsuario: false };
  }
  if (optsCamisa !== false) garantirCamisasUnicasTime(titulares, banco, optsCamisa || {});
  return true;
}

function montarElencoAdversario(prox) {
  if (!prox?.adv) return null;
  const ehSelecao = prox.k === 'sel', advId = prox.adv.id, advNome = prox.adv.nome;
  const cAdv = !ehSelecao ? E?.clubes?.[advId] : null;
  const base = criarBaseElenco({ clubeId: advId, clubeNome: advNome, pais: escPaisDoTime(advId, ehSelecao), ehSelecao, div: cAdv?.div ?? 0, chave: `adv-${advId}` });
  const mapJog = p => ({ slot: p.slot, num: p.num, pos: p.pos, nome: p.nome, ehUsuario: false });
  const titulares = base.titulares.map(mapJog), banco = base.banco.map(mapJog);
  aplicarRivalNaEscalacaoClube(titulares, banco, { clubeId: advId, clubeNome: advNome, ehSelecao }, false);
  garantirCamisasUnicasTime(titulares, banco);
  return { formacao: ESC_FORMACAO_NOME, timeId: advId, nomeTime: advNome, ehSelecao, titulares, banco, ausentes: [], subs: [] };
}

function montarTimeComUsuario(base, statusUsuario, dadosAusente = null, infoClube = null) {
  const j = E.j, posEu = j.pos, vagaEu = escVagaPosicao(posEu), setorEu = ESC_SETOR_POS[posEu] || 'ATA';
  const numEu = typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : null;
  const mapJog = p => ({ slot: p.slot, num: p.num, pos: p.pos, nome: p.nome, ehUsuario: false });
  const titulares = base.titulares.map(mapJog);
  const banco = base.banco.map(mapJog);
  const ausentes = [];
  let numPreferido = escNumCamisa(vagaEu);

  if (statusUsuario === 'titular') {
    const antigo = titulares[vagaEu];
    numPreferido = antigo?.num || numPreferido;
    titulares[vagaEu] = { slot: vagaEu, num: numEu || escNumCamisa(vagaEu), pos: posEu, nome: j.nome, ehUsuario: true };
    if (antigo) {
      let idxB = banco.findIndex(b => (ESC_SETOR_POS[b.pos] || '') === setorEu);
      if (idxB < 0) idxB = banco.length - 1;
      banco[idxB] = { slot: banco[idxB].slot, num: banco[idxB].num, pos: antigo.pos, nome: antigo.nome, ehUsuario: false };
    }
  } else if (statusUsuario === 'banco') {
    let idxB = banco.findIndex(b => (ESC_SETOR_POS[b.pos] || '') === setorEu);
    if (idxB < 0) idxB = posEu === 'GOL' ? 0 : banco.length - 1;
    numPreferido = banco[idxB]?.num || numPreferido;
    banco[idxB] = { slot: banco[idxB].slot, num: numEu || (posEu === 'GOL' ? 12 : (banco[idxB].num || 19)), pos: posEu, nome: j.nome, ehUsuario: true };
  } else {
    ausentes.push({
      nome: j.nome, pos: posEu, motivo: dadosAusente?.motivo || statusUsuario || 'lesao',
      detalhe: dadosAusente?.detalhe || null, restante: dadosAusente?.restante ?? null,
      jogosTotal: dadosAusente?.jogosTotal ?? null, ehUsuario: true
    });
  }
  if (infoClube && !infoClube.ehSelecao) aplicarRivalNaEscalacaoClube(titulares, banco, infoClube, false);
  garantirCamisasUnicasTime(titulares, banco, { numPreferido });
  return { titulares, banco, ausentes };
}

function escolherReservaParaTitular(titular, bancoDisponivel) {
  const setorAlvo = ESC_SETOR_POS[titular.pos] || 'MEI';
  const mesmoSetor = bancoDisponivel.filter(b => b.pos !== 'GOL' && (ESC_SETOR_POS[b.pos] || '') === setorAlvo);
  if (mesmoSetor.length) return sorteia(mesmoSetor);
  const linha = bancoDisponivel.filter(b => b.pos !== 'GOL');
  return linha.length ? sorteia(linha) : null;
}

function sortearMinutoSub(usados, minBase = 55, minMax = 88) {
  const lo = Math.max(55, Math.min(minMax, Math.round(minBase))), hi = Math.max(lo, minMax);
  for (let i = 0; i < 30; i++) {
    const m = lo + Math.floor(rnd() * (hi - lo + 1));
    if (!usados.has(m)) { usados.add(m); return m; }
  }
  for (let m = lo; m <= hi; m++) if (!usados.has(m)) { usados.add(m); return m; }
  return hi;
}

function ultimoMinutoLanceUsuario(r) {
  let max = 0;
  for (const l of (r?.lances || [])) if ((l.eu || l.assEu) && l.m > max) max = l.m;
  return max;
}

function sortearSubstituicoes(titulares, banco, opcoes = {}) {
  const { r = null, podeSubUsuario = false, usuarioEntrouMin = 0 } = opcoes;
  const totalSubs = 3 + Math.floor(rnd() * 3); // 3 a 5 substituições
  const subs = [], usadosMin = new Set(), sairam = new Set(), entraram = new Set();

  if (usuarioEntrouMin > 0) {
    const userBanco = banco.find(b => b.ehUsuario);
    const vagaEu = escVagaPosicao(E.j.pos);
    const ehGolEu = userBanco?.pos === 'GOL' || E.j.pos === 'GOL';
    const titVaga = ehGolEu
      ? (titulares.find(t => t.pos === 'GOL' && !sairam.has(t.nome)) || titulares[0])
      : (titulares[vagaEu]?.pos !== 'GOL' ? titulares[vagaEu] : titulares.find(t => t.pos !== 'GOL' && !sairam.has(t.nome)));
    if (userBanco && titVaga) {
      const m = limitar(Math.round(usuarioEntrouMin), 46, 89);
      usadosMin.add(m); sairam.add(titVaga.nome); entraram.add(userBanco.nome);
      subs.push({ min: m, sai: titVaga.nome, entra: userBanco.nome, pos: userBanco.pos, numSai: titVaga.num, numEntra: userBanco.num, ehUsuario: true, tipoUsuario: 'entrou' });
    }
  }

  if (podeSubUsuario && !ehGoleiro() && subs.length < totalSubs) {
    const userTit = titulares.find(t => t.ehUsuario);
    const ultLance = ultimoMinutoLanceUsuario(r), idade = E?.j?.idade || 22, nota = r?.nota || 6.8;
    let chance = 0.20 + (nota < 6.1 ? 0.34 : nota < 6.5 ? 0.16 : 0) + (idade >= 33 ? 0.22 : idade >= 30 ? 0.10 : 0);
    if (typeof ehSuper99 === 'function' && ehSuper99(E.j)) chance *= 0.25;
    if (ultLance >= 83) chance = 0;
    if (userTit && rnd() < chance) {
      const disp = banco.filter(b => !entraram.has(b.nome) && !b.ehUsuario && b.pos !== 'GOL');
      const res = escolherReservaParaTitular(userTit, disp);
      const minLo = Math.max(58, Math.ceil(ultLance + 2));
      if (res && minLo <= 88) {
        const m = sortearMinutoSub(usadosMin, minLo, 88);
        sairam.add(userTit.nome); entraram.add(res.nome);
        subs.push({ min: m, sai: userTit.nome, entra: res.nome, pos: userTit.pos, numSai: userTit.num, numEntra: res.num, ehUsuario: true, tipoUsuario: 'saiu' });
        if (r) r.saiu = m;
      }
    }
  }

  for (const tit of escEmbaralhar(titulares.filter(t => t.pos !== 'GOL' && !t.ehUsuario && !sairam.has(t.nome)))) {
    if (subs.length >= totalSubs) break;
    const res = escolherReservaParaTitular(tit, banco.filter(b => !entraram.has(b.nome) && !b.ehUsuario && b.pos !== 'GOL'));
    if (!res) break;
    const m = sortearMinutoSub(usadosMin, 55, 88);
    sairam.add(tit.nome); entraram.add(res.nome);
    subs.push({ min: m, sai: tit.nome, entra: res.nome, pos: tit.pos, numSai: tit.num, numEntra: res.num, ehUsuario: false, tipoUsuario: null });
  }
  return subs.sort((a, b) => a.min - b.min);
}

// ---------- API GLOBAL ----------
function prepararEscalacaoProx(ag, prox) {
  if (!ag || !prox) return null;
  const ehSelecao = prox.k === 'sel', c = meuClube();
  const base = ehSelecao ? obterElencoSelecao(ag, prox) : obterElencoClube(ag, c);
  const nomeTime = ehSelecao ? (prox.time?.nome || selecaoJogador().nome) : c.nome;
  const timeId = ehSelecao ? (prox.time?.id || selecaoJogador().id) : c.id;

  let statusUsuario = 'titular', dadosAusente = null;
  if (ag.fora > 0) {
    const motivo = ag.foraMotivo || 'lesao';
    statusUsuario = motivo;
    dadosAusente = { motivo, detalhe: motivo === 'lesao' ? (ag.lesaoAtual?.texto || ag.lesao || null) : null, restante: ag.fora, jogosTotal: motivo === 'lesao' ? (ag.lesaoAtual?.jogos || null) : null };
  } else {
    const bonus = typeof BONUS_ESCALACAO !== 'undefined' ? (BONUS_ESCALACAO[prox.k] || 0) : 0;
    const pBase = ehSelecao ? (prox.prob ?? ag.sel?.prob ?? 0.6) : (typeof chanceDeJogar === 'function' ? chanceDeJogar(c) : 0.7);
    statusUsuario = ((typeof ehSuper99 === 'function' && ehSuper99(E.j)) || limitar(pBase + bonus, 0, 1) >= 0.55) ? 'titular' : 'banco';
  }

  const montado = montarTimeComUsuario(base, statusUsuario, dadosAusente, { clubeId: timeId, clubeNome: nomeTime, ehSelecao });
  const adv = prox.escalacao?.adversario?.timeId === prox.adv?.id ? prox.escalacao.adversario : montarElencoAdversario(prox);
  if (adv) aplicarRivalNaEscalacaoClube(adv.titulares, adv.banco, { clubeId: adv.timeId, clubeNome: adv.nomeTime, ehSelecao: !!adv.ehSelecao });
  prox.escalacao = {
    formacao: ESC_FORMACAO_NOME, timeId, nomeTime, ehSelecao, prevista: true, statusUsuario,
    titulares: montado.titulares, banco: montado.banco, ausentes: montado.ausentes, subs: [], adversario: adv
  };
  return prox.escalacao;
}

function anexarEscalacaoPartida(ag, prox, r) {
  if (!ag || !prox || !r) return null;
  const ehSelecao = prox.k === 'sel', c = meuClube();
  const base = ehSelecao ? obterElencoSelecao(ag, prox) : obterElencoClube(ag, c);
  const nomeTime = ehSelecao ? (prox.time?.nome || r.time?.nome || selecaoJogador().nome) : c.nome;
  const timeId = ehSelecao ? (prox.time?.id || r.time?.id || selecaoJogador().id) : c.id;

  let statusUsuario, dadosAusente = null;
  if (r.ausente) {
    statusUsuario = r.ausente;
    dadosAusente = {
      motivo: r.ausente,
      detalhe: r.ausente === 'lesao' ? (r.lesaoTxt || ag.lesaoAtual?.texto || ag.lesao || null) : null,
      restante: r.ausente === 'lesao' ? (r.foraRestante ?? Math.max(0, (ag.fora || 1) - 1)) : Math.max(0, (ag.fora || 1) - 1),
      jogosTotal: r.ausente === 'lesao' ? (r.lesaoJogosTotal ?? ag.lesaoAtual?.jogos ?? null) : null
    };
  } else statusUsuario = (!r.jogou || r.entrou > 0) ? 'banco' : 'titular';

  const montado = montarTimeComUsuario(base, statusUsuario, dadosAusente, { clubeId: timeId, clubeNome: nomeTime, ehSelecao });
  const subs = sortearSubstituicoes(montado.titulares, montado.banco, {
    r, podeSubUsuario: statusUsuario === 'titular', usuarioEntrouMin: r.jogou && r.entrou > 0 ? r.entrou : 0
  });

  const advBase = prox.escalacao?.adversario?.timeId === prox.adv?.id ? prox.escalacao.adversario : montarElencoAdversario(prox);
  let adversario = null;
  if (advBase) {
    const titAdv = advBase.titulares.map(p => ({ ...p })), banAdv = advBase.banco.map(p => ({ ...p }));
    aplicarRivalNaEscalacaoClube(titAdv, banAdv, { clubeId: advBase.timeId, clubeNome: advBase.nomeTime, ehSelecao: !!advBase.ehSelecao });
    adversario = { formacao: advBase.formacao || ESC_FORMACAO_NOME, timeId: advBase.timeId, nomeTime: advBase.nomeTime, ehSelecao: !!advBase.ehSelecao, titulares: titAdv, banco: banAdv, ausentes: [], subs: sortearSubstituicoes(titAdv, banAdv) };
  }

  r.escalacao = {
    formacao: ESC_FORMACAO_NOME, timeId, nomeTime, ehSelecao, prevista: false, statusUsuario,
    titulares: montado.titulares, banco: montado.banco, ausentes: montado.ausentes, subs, adversario
  };
  return r.escalacao;
}
