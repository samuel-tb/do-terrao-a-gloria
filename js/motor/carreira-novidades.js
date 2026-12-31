// ===== MOTOR: NOVIDADES DE CARREIRA (ENTREVISTA, CARRASCO, CAMISA/CAPITÃO E BARBEARIA) =====

const CAMISAS_INICIAIS_ALTAS = [47, 55, 77, 88, 92, 99];
const CAMISAS_PRESTIGIO = [10, 9, 7];

const VISUAIS_CABELO = [
  { id: 'normal', nome: 'Clássico', icone: '', cor: '#64748b', custo: 0, tag: 'Discreto', efeito: 'Visual clássico e foco total em campo', bonus: {} },
  { id: 'moicano', nome: 'Moicano Raiz', icone: '', cor: '#ef4444', custo: 2000, tag: 'Provocação', efeito: 'Provocação nos rivais e destaque na mídia', bonus: { mid: 2 } },
  { id: 'nevou', nome: 'Descolorido "Nevou"', icone: '', cor: '#38bdf8', custo: 3000, tag: 'Hype', efeito: 'Hype nas redes e engajamento da torcida', bonus: { mid: 3 } },
  { id: 'cascao', nome: 'Cascão 2002', icone: '', cor: '#f59e0b', custo: 2000, tag: 'Faro de Gol', efeito: 'Faro de gol simbólico em jogos grandes', bonus: { forma: 0.35, mid: 2 } },
  { id: 'careca', nome: 'Careca Aerodinâmico', icone: '', cor: '#94a3b8', custo: 1000, tag: 'Gás', efeito: 'Leve gás extra e respeito de xerife', bonus: { forma: 0.45 } },
  { id: 'trancas', nome: 'Tranças Estilosas', icone: '', cor: '#a855f7', custo: 3000, tag: 'Moral', efeito: 'Moral no vestiário e estilo fora de campo', bonus: { vest: 2, mid: 1 } }
];

function _novRnd() { return typeof rnd === 'function' ? rnd() : Math.random(); }
function _novPick(arr) { return arr[Math.floor(_novRnd() * arr.length)]; }
function _novLim(v, a, b) { return Math.max(a, Math.min(b, v)); }
function _novEstado(e) { return e && typeof e === 'object' ? e : (typeof E !== 'undefined' ? E : null); }
function _novClube(e) { return e?.clubes?.[e.clube] || null; }

function _novIdolatriaObj(e) {
  if (!e?.idolatria) return null;
  const cl = _novClube(e);
  return (cl && e.idolatria[cl.nome]) || e.idolatria[e.clube] || null;
}

function _novPostar(e, dados) {
  if (typeof registrarPostSocial === 'function') return registrarPostSocial(e, dados);
  return null;
}

function _novAplicarRep(e, ef = {}) {
  if (!e?.rep) return;
  if (ef.vest) e.rep.vest = _novLim(Math.round((e.rep.vest ?? 50) + ef.vest), 0, 100);
  if (ef.tec) e.rep.tec = _novLim(Math.round((e.rep.tec ?? 50) + ef.tec), 0, 100);
  if (ef.mid) e.rep.mid = _novLim(Math.round((e.rep.mid ?? 30) + ef.mid), 0, 100);
  if (ef.forma && e.j) e.j.forma = _novLim(Number(((e.j.forma || 0) + ef.forma).toFixed(2)), -0.8, 0.8);
}

// ---------- INICIALIZAÇÃO SEGURA ----------
function garantirNovidades(e = E) {
  const st = _novEstado(e);
  if (!st) return null;
  if (st.j && typeof st.j === 'object') {
    if (typeof st.j.camisa !== 'number' || !Number.isFinite(st.j.camisa) || st.j.camisa < 1 || st.j.camisa > 99) {
      st.j.camisa = _novPick(CAMISAS_INICIAIS_ALTAS);
    }
    if (!VISUAIS_CABELO.some(v => v.id === st.j.visual)) {
      st.j.visual = 'normal';
    }
  }
  if (!('carrasco' in st) || (st.carrasco && typeof st.carrasco !== 'object')) st.carrasco = null;
  if (!('entrevistaPendente' in st)) st.entrevistaPendente = null;
  if (!st.novidades || typeof st.novidades !== 'object') st.novidades = {};
  const n = st.novidades;
  if (typeof n.ressaca !== 'boolean') n.ressaca = false;
  if (typeof n.esquemaAmarelo !== 'boolean') n.esquemaAmarelo = false;
  if (typeof n.suspensoCPI !== 'number') n.suspensoCPI = 0;
  if (typeof n.visualPartidas !== 'number') n.visualPartidas = 0;
  if (typeof n.historicoEntrevistas !== 'number') n.historicoEntrevistas = 0;
  if (!('bastidoresPendente' in n)) n.bastidoresPendente = null;
  return st.novidades;
}

// ---------- FEATURE #1: ENTREVISTA COLETIVA PÓS-JOGO ----------
function _novTpl(txt, vars) {
  return String(txt || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : ''));
}

function _novTr(chave, fallback, vars) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  return _novTpl(fallback != null ? fallback : chave, vars || {});
}

function _novPickSemRepetir(arr, ultimo) {
  if (!Array.isArray(arr) || !arr.length) return '';
  if (arr.length === 1) return arr[0];
  const filtrados = arr.filter(x => x !== ultimo);
  return _novPick(filtrados.length ? filtrados : arr);
}

function verificarEntrevistaPosJogo(e = E, r = null) {
  const st = _novEstado(e);
  if (!st || !st.j || !r) return null;
  garantirNovidades(st);
  if (st.entrevistaPendente) return st.entrevistaPendente;

  const gp = Number(r.gp ?? r.golsPro ?? 0);
  const gc = Number(r.gc ?? r.golsContra ?? 0);
  const diff = gp - gc;
  const golsJ = Number(r.golsJ ?? r.gols ?? 0);
  const expulso = !!(r.expulso || r.vermelho || r.cartaoVermelho);
  const faseTxt = String(r.rot?.fase || r.fase || r.rotulo || r.comp || '').toLowerCase();
  const ehFinal = !!(r.ehFinal || r.final || r.rot?.taca || r.rot?.valeTitulo || /\bfinal\b/.test(faseTxt));
  const ehMata = !!(r.mataMata || r.eliminatorio || r.rot?.decisiva || r.decide || /semi|quartas|oitavas|mata/.test(faseTxt));
  const ehClassico = !!(r.classico || r.ehClassico);
  const ehEspecial = ehFinal || ehMata || ehClassico;
  const advNome = r.adv?.nome || r.advNome || (typeof r.adv === 'string' ? r.adv : _novTr('novc.adv', 'o adversário'));
  const clubeNome = _novClube(st)?.nome || _novTr('novc.clube', 'o clube');
  const placar = `${gp}x${gc}`;

  let contexto = 'empate', chance = 0.4;
  if (expulso) { contexto = 'expulsao'; chance = 0.9; }
  else if (diff <= -3) { contexto = 'goleada_sofrida'; chance = 0.85; }
  else if (diff < 0) { contexto = 'derrota'; chance = (diff <= -2 || ehEspecial) ? 0.8 : 0.45; }
  else if (diff === 0) { contexto = 'empate'; chance = (ehEspecial || golsJ >= 2) ? 0.8 : 0.4; }
  else if (diff >= 3 || golsJ >= 2) { contexto = 'goleada_show'; chance = 0.85; }
  else { contexto = 'vitoria'; chance = ehEspecial ? 0.8 : 0.45; }
  if (_novRnd() > chance) return null;

  const banco = typeof BANCO_ENTREVISTAS !== 'undefined' ? BANCO_ENTREVISTAS[contexto] : null;
  if (!banco) return null;

  const listaRep = (typeof ENTREVISTA_REPORTERES !== 'undefined' && ENTREVISTA_REPORTERES.length)
    ? ENTREVISTA_REPORTERES : [{ nome: 'Mauro Betingue', veiculo: 'Arena TV' }];
  const rep = _novPick(listaRep);
  const vars = { jogador: st.j.nome, adv: advNome, placar, golsJ, clube: clubeNome };
  const perguntaKey = _novPickSemRepetir(banco.perguntas, st.novidades._ultimaPergunta);
  st.novidades._ultimaPergunta = perguntaKey;

  const opcoes = banco.opcoes.map(op => {
    const fraseKey = _novPick(op.frases);
    const postKey = _novPick(op.posts);
    return {
      estilo: op.estilo,
      rotuloKey: op.rotulo, dicaKey: op.dica, fraseKey, postKey,
      rotulo: _novTr(op.rotulo, op.rotulo, vars),
      dica: _novTr(op.dica, op.dica, vars),
      frase: _novTr(fraseKey, fraseKey, vars),
      efeitos: { ...op.efeitos }, multaChance: op.multaChance || 0,
      postTxt: _novTr(postKey, postKey, vars)
    };
  });

  const tituloKey = ehFinal ? 'novc.ent.titDecisao'
    : ehClassico ? 'novc.ent.titClassico'
    : ehMata ? 'novc.ent.titMata' : 'novc.ent.titPadrao';
  const titulo = _novTr(tituloKey, 'Coletiva Pós-Jogo');

  st.entrevistaPendente = {
    id: Date.now(), contexto, tituloKey, titulo, reporter: rep.nome, veiculo: rep.veiculo,
    adv: advNome, placar, vars, perguntaKey,
    arbitroPol: contexto === 'expulsao' || contexto === 'derrota' || contexto === 'goleada_sofrida',
    pergunta: _novTr(perguntaKey, perguntaKey, vars), opcoes
  };
  return st.entrevistaPendente;
}

function responderEntrevista(idx, e = E) {
  const st = _novEstado(e);
  if (!st?.entrevistaPendente) return null;
  garantirNovidades(st);
  const ent = st.entrevistaPendente;
  const op = ent.opcoes[Number(idx)];
  if (!op) return null;

  _novAplicarRep(st, op.efeitos);
  let multa = 0;
  if (op.multaChance > 0 && _novRnd() < op.multaChance) {
    multa = (st.j.fortuna || 0) > 100000 ? 20000 : 5000;
    st.j.fortuna = Math.round((st.j.fortuna || 0) - multa);
  }

  const vars = ent.vars || { jogador: st.j?.nome || '', adv: ent.adv || '', placar: ent.placar || '', clube: _novClube(st)?.nome || '' };
  const rotulo = op.rotuloKey ? _novTr(op.rotuloKey, op.rotulo, vars) : op.rotulo;
  const frase = op.fraseKey ? _novTr(op.fraseKey, op.frase, vars) : op.frase;
  const postBase = op.postKey ? _novTr(op.postKey, op.postTxt, vars) : op.postTxt;

  st.novidades.historicoEntrevistas++;
  const post = _novPostar(st, {
    categoria: 'jogador',
    subtipo: op.estilo === 'humilde' ? 'elogio' : 'fofoca',
    grupoPerfil: op.estilo === 'marrento' ? 'corneteiro' : 'jornalista',
    texto: multa > 0 ? _novTr('novc.ent.multaPost', '{post} Comissão disciplinar já abriu processo e aplicou multa!', { post: postBase }) : postBase,
    destaque: op.estilo !== 'humilde',
    escala: op.estilo === 'marrento' ? 1.5 : 1.15
  });

  st.entrevistaPendente = null;
  return { estilo: op.estilo, rotulo, frase, efeitos: op.efeitos, multa, post };
}

// ---------- FEATURE #2: RIVAL PESSOAL / "SEU CARRASCO" ----------
function _novRivaisAgenda(st, meuClube) {
  const ids = new Set();
  const addLista = lista => {
    if (!Array.isArray(lista)) return;
    for (const x of lista) {
      const id = typeof x === 'string' ? x : x?.id;
      if (id && id !== st.clube && st.clubes?.[id]) ids.add(id);
    }
  };
  addLista(st.agenda?.est?.times);
  addLista(st.agenda?.conti?.times);
  return [...ids].map(id => st.clubes[id]).filter(c => c && c.nome !== meuClube.nome);
}

function _novEscolherRivalDoElenco(st, alvo, posAlvo) {
  const args = { clubeId: alvo.id, clubeNome: alvo.nome, pais: alvo.pais, ehSelecao: false, chave: String(alvo.id) };
  const base = typeof elencoMundoParaBase === 'function' ? elencoMundoParaBase({ ...args, estado: st })
    : (typeof criarBaseElenco === 'function' ? criarBaseElenco({ ...args, div: alvo.div ?? 0 }) : null);
  if (!base) return null;
  const eu = String(st.j?.nome || '').trim().toLowerCase();
  const ok = p => p?.nome && String(p.nome).trim().toLowerCase() !== eu;
  const tits = (base.titulares || []).filter(ok), ban = (base.banco || []).filter(ok);
  const setor = typeof ESC_SETOR_POS !== 'undefined' ? ESC_SETOR_POS[posAlvo] : null;
  const cand = [
    tits.filter(p => p.pos === posAlvo && p.real), tits.filter(p => p.pos === posAlvo),
    tits.filter(p => setor && p.setor === setor && p.real), tits.filter(p => setor && p.setor === setor),
    tits.filter(p => p.pos !== 'GOL' && p.real), tits.filter(p => p.pos !== 'GOL'),
    ban.filter(p => p.pos !== 'GOL'), [...tits, ...ban]
  ].find(g => g.length);
  return cand ? _novPick(cand) : null;
}

function garantirCarrasco(e = E) {
  const st = _novEstado(e);
  if (!st || !st.j || !st.clube) return null;
  garantirNovidades(st);
  const meuClube = _novClube(st);
  if (!meuClube) return null;

  const todos = Object.values(st.clubes || {}).filter(c => c && c.id !== st.clube && c.nome !== meuClube.nome);
  const mesmaLiga = todos.filter(c => c.pais === meuClube.pais && c.div === meuClube.div);
  const rivaisComp = _novRivaisAgenda(st, meuClube);

  if (st.carrasco && st.carrasco.clubeId !== st.clube && st.carrasco.clubeNome !== meuClube.nome) {
    const clCar = st.clubes?.[st.carrasco.clubeId] || todos.find(c => c.nome === st.carrasco.clubeNome) || null;
    const naMesmaComp = !!(clCar && ((clCar.pais === meuClube.pais && clCar.div === meuClube.div) || rivaisComp.some(c => c.id === clCar.id)));
    const manterHist = st.carrasco.duelos > 0 && clCar && clCar.pais === meuClube.pais && Math.abs((clCar.div ?? 0) - (meuClube.div ?? 0)) <= 1;
    if (naMesmaComp || manterHist) {
      const baseOvr = clCar ? (st.j.ovr * 0.7 + (clCar.f || st.j.ovr) * 0.3) : st.j.ovr;
      st.carrasco.ovr = _novLim(Math.round((st.carrasco.ovr * 0.7) + (baseOvr * 0.3)), 54, 96);
      if (clCar) {
        Object.assign(st.carrasco, { clubeId: clCar.id, clubeNome: clCar.nome, div: clCar.div, ligaNome: (typeof ligaDe === 'function' && ligaDe(clCar)?.nome) || '' });
      }
      return st.carrasco;
    }
  }

  const mesmoPaisProx = todos.filter(c => c.pais === meuClube.pais).sort((a, b) => Math.abs((a.div ?? 0) - (meuClube.div ?? 0)) - Math.abs((b.div ?? 0) - (meuClube.div ?? 0)));
  const pool = mesmaLiga.length ? mesmaLiga : (rivaisComp.length ? rivaisComp : (mesmoPaisProx.length ? mesmoPaisProx : todos));
  if (!pool.length) return null;

  const ordenados = [...pool].sort((a, b) => Math.abs((a.f || 70) - (meuClube.f || 70)) - Math.abs((b.f || 70) - (meuClube.f || 70)));
  const alvo = _novPick(ordenados.slice(0, Math.min(6, ordenados.length)));
  const posMapa = { GOL: 'CA', ZAG: 'CA', LD: 'PE', LE: 'PD', VOL: 'MEI', MC: 'VOL', MEI: 'VOL', PD: 'LE', PE: 'LD', CA: 'ZAG' };
  const posAlvo = posMapa[st.j.pos] || 'MEI';
  const jogRival = _novEscolherRivalDoElenco(st, alvo, posAlvo);
  const nomeRival = jogRival?.nome || (typeof gerarNomeRegenParaPais === 'function' ? gerarNomeRegenParaPais(alvo.pais, st.ano) : 'Rival');
  const ovrBase = ((st.j.ovr || 65) * 0.65) + ((alvo.f || st.j.ovr || 65) * 0.35);
  st.carrasco = {
    nome: nomeRival, clubeId: alvo.id, clubeNome: alvo.nome, pais: alvo.pais, div: alvo.div,
    ligaNome: (typeof ligaDe === 'function' && ligaDe(alvo)?.nome) || '',
    pos: jogRival?.pos || posAlvo, camisa: jogRival?.num ?? null, ovr: _novLim(Math.round(ovrBase + (_novRnd() * 4 - 2)), 54, 95),
    duelos: 0, vitEu: 0, vitEle: 0, empates: 0, golsContra: 0, ultimaNotaEu: null, ultimaNotaEle: null
  };
  return st.carrasco;
}

function processarDueloCarrasco(e = E, r = null) {
  const st = _novEstado(e);
  if (!st || !r) return null;
  const car = garantirCarrasco(st);
  if (!car) return null;

  const advId = r.advId || r.adv?.id || null;
  const advNome = r.adv?.nome || r.advNome || (typeof r.adv === 'string' ? r.adv : '');
  const bate = (advId && advId === car.clubeId) || (advNome && advNome.toLowerCase() === car.clubeNome.toLowerCase());
  if (!bate) return null;

  const notaEu = Number(r.nota ?? 6.5);
  const golsEu = Number(r.golsJ ?? r.gols ?? 0);
  const gc = Number(r.gc ?? r.golsContra ?? 0), norm = s => String(s || '').trim().toLowerCase();
  const nomeCar = norm(car.nome), numCar = Number(car.camisa) > 0 ? Number(car.camisa) : 0, evAdv = r.escalacao?.adversario?.golsEventos;
  const bateCar = g => g && !g.contra && ((nomeCar && norm(g.autor) === nomeCar) || (numCar > 0 && Number(g.autorNum || g.num || 0) === numCar));
  const golsEle = gc <= 0 ? 0 : Array.isArray(evAdv) ? evAdv.filter(bateCar).length
    : Array.isArray(r.lances) ? r.lances.filter(l => l?.t === 'gol' && l.lado === 1 && bateCar(l)).length : (_novRnd() < (['CA', 'PD', 'PE', 'ATA', 'PON'].includes(car.pos) ? 0.55 : 0.25) ? Math.min(gc, 1 + (_novRnd() < 0.25 ? 1 : 0)) : 0);
  const baseEle = 6.2 + ((car.ovr - (st.j.ovr || 70)) * 0.05) + golsEle * 0.65 + (_novRnd() * 1.4 - 0.6);
  const notaEle = Number(_novLim(baseEle, 4.5, 9.6).toFixed(1));

  car.duelos++;
  car.golsContra += golsEle;
  car.ultimaNotaEu = Number(notaEu.toFixed(1));
  car.ultimaNotaEle = notaEle;

  let vencedor = 'empate';
  let bonus = {};
  let frase = '';
  const cVars = { nome: car.nome, clube: car.clubeNome, eu: car.ultimaNotaEu, ele: notaEle, jogador: st.j.nome };
  if (notaEu >= notaEle + 0.2) {
    vencedor = 'eu';
    car.vitEu++;
    bonus = { forma: 0.45, mid: 4, vest: 2 };
    frase = _novTr('novc.car.fraseEu', 'Você colocou {nome} ({clube}) no bolso! Nota {eu} x {ele}.', cVars);
  } else if (notaEle >= notaEu + 0.2) {
    vencedor = 'ele';
    car.vitEle++;
    bonus = { forma: -0.25, mid: -2 };
    const golsTxt = golsEle ? _novTr('novc.car.fraseEleGols', ' e ainda cravou {n} gol(s)', { n: golsEle }) : '';
    frase = _novTr('novc.car.fraseEle', '{nome} ({clube}) levou a melhor no duelo individual ({ele} x {eu}){gols}.', { ...cVars, gols: golsTxt });
  } else {
    car.empates++;
    bonus = { mid: 1 };
    frase = _novTr('novc.car.fraseEmp', 'Duelo parelho com seu rival {nome} ({eu} x {ele}). A rivalidade continua quente!', cVars);
  }

  _novAplicarRep(st, bonus);
  _novPostar(st, {
    categoria: 'jogador',
    subtipo: vencedor === 'eu' ? 'elogio' : 'corneta',
    grupoPerfil: vencedor === 'eu' ? 'torcedor' : 'corneteiro',
    texto: vencedor === 'eu'
      ? _novTr('novc.car.postEu', 'ALUGOU UM TRIPLEX! {jogador} ({eu}) engoliu o rival {nome} ({ele}) contra o {clube}!', cVars)
      : vencedor === 'ele'
        ? _novTr('novc.car.postEle', '{nome} provocou nas redes após vencer o duelo contra {jogador} ({ele} x {eu}): "Segue o baile!"', cVars)
        : _novTr('novc.car.postEmp', '{jogador} e {nome} travaram um duelo pesado em campo ({eu} x {ele}). Próximo encontro promete!', cVars),
    destaque: vencedor !== 'empate'
  });

  return { carrasco: car, vencedor, notaEu: car.ultimaNotaEu, notaEle, golsEu, golsEle, frase, bonus };
}

// ---------- FEATURE #4: CAMISA & BRAÇADEIRA DE CAPITÃO ----------
function obterCamisaJogador(e = E) {
  const st = _novEstado(e);
  if (!st?.j) return 99;
  garantirNovidades(st);
  return st.j.camisa || 99;
}

function ehCapitaoClube(e = E) {
  const st = _novEstado(e);
  if (!st) return false;
  const idObj = _novIdolatriaObj(st);
  return !!(idObj && idObj.capitao);
}

function pedirCamisa(num, e = E) {
  const st = _novEstado(e);
  const numero = Number(num);
  if (!st?.j || !CAMISAS_PRESTIGIO.includes(numero)) {
    return { ok: false, motivo: _novTr('novc.cam.errInvalida', 'Escolha uma camisa de prestígio (10, 9 ou 7).') };
  }
  garantirNovidades(st);
  if (st.j.camisa === numero) {
    return { ok: false, motivo: _novTr('novc.cam.errJaUsa', 'Você já veste a camisa {n}.', { n: numero }) };
  }

  const cl = _novClube(st);
  const clNome = cl?.nome || _novTr('novc.clube', 'o clube');
  const idObj = _novIdolatriaObj(st);
  const ptsIdol = idObj?.pts || 0;
  const capitao = !!idObj?.capitao;
  const ovr = st.j.ovr || 60;

  if (ovr < 76 && ptsIdol < 40 && !capitao) {
    return {
      ok: false,
      motivo: _novTr('novc.cam.errReq', 'A diretoria recusou: você precisa de OVR 76+ (atual {ovr}) ou 40+ pts de idolatria (atual {idol}) para pedir a camisa {n}.', { ovr: Math.round(ovr), idol: ptsIdol, n: numero })
    };
  }

  const forcaClube = cl?.f || 70;
  const temMedalho = !capitao && _novRnd() < (forcaClube >= 78 ? 0.65 : 0.4);
  const prestigio = (st.rep?.vest || 50) * 0.45 + (st.rep?.mid || 30) * 0.3 + ptsIdol * 0.6 + (capitao ? 25 : 0);

  const pVars = { n: numero, clube: clNome, jogador: st.j.nome };
  let conquistou = true;
  let climao = false;
  let efeitos = { mid: 4, vest: 2 };
  let mensagem = _novTr('novc.cam.msgOk', 'A diretoria oficializou! Você é o novo dono da camisa {n} do {clube}!', pVars);

  if (temMedalho) {
    if (prestigio >= 68) {
      efeitos = { mid: 5, vest: 3, tec: 1 };
      mensagem = _novTr('novc.cam.msgRespeito', 'Um medalhão usava a {n}, mas reconheceu seu peso no elenco e passou a camisa com respeito!', pVars);
    } else if (prestigio >= 48) {
      climao = true;
      efeitos = { vest: -5, mid: 6 };
      mensagem = _novTr('novc.cam.msgClimao', 'Você conseguiu a camisa {n}, mas o antigo dono não gostou nada. Clima pesado no vestiário!', pVars);
    } else {
      conquistou = false;
      climao = true;
      efeitos = { vest: -4, tec: -2, mid: 2 };
      mensagem = _novTr('novc.cam.msgBarrado', 'O medalhão bateu o pé e a comissão manteve a {n} com ele. Seu pedido gerou ruído no vestiário.', pVars);
    }
  }

  _novAplicarRep(st, efeitos);
  if (conquistou) {
    st.j.camisa = numero;
    if (typeof garantirCamisasUnicasEscalacao === 'function') {
      [st.agenda?.prox?.escalacao, st.agenda?.aoVivo?.r?.escalacao].forEach(es => es && garantirCamisasUnicasEscalacao(es, { numUsuario: numero }));
    }
  }

  _novPostar(st, {
    categoria: 'clube',
    subtipo: climao ? 'fofoca' : 'elogio',
    grupoPerfil: climao ? 'jornalista' : 'torcedor',
    texto: conquistou
      ? (climao
          ? _novTr('novc.cam.postClimao', 'BASTIDORES: {jogador} assumiu a camisa {n} do {clube} e gerou ciúme nos veteranos!', pVars)
          : _novTr('novc.cam.postOk', 'OFICIAL! {jogador} é o novo camisa {n} do {clube}! Loja já está com fila pra estampar!', pVars))
      : _novTr('novc.cam.postBarrado', 'CLIMÃO NO CT: {jogador} pediu a camisa {n} do {clube}, mas o pedido foi barrado pelo vestiário.', pVars),
    destaque: conquistou
  });

  return { ok: true, conquistou, climao, camisa: st.j.camisa, mensagem, efeitos };
}

// ---------- FEATURE #9: BARBEARIA / CORTE DE CABELO "AMULETO" ----------
function trocarVisualJogador(id, e = E) {
  const st = _novEstado(e);
  if (!st?.j) return { ok: false, motivo: _novTr('novc.vis.errSemCarreira', 'Carreira não iniciada.') };
  garantirNovidades(st);
  const vis = VISUAIS_CABELO.find(v => v.id === id);
  if (!vis) return { ok: false, motivo: _novTr('novc.vis.errInvalido', 'Visual inválido.') };
  const visNome = _novTr('nov.visual.' + vis.id, vis.nome);
  const visEf = _novTr('novc.vis.' + vis.id + '.ef', vis.efeito);
  if (st.j.visual === vis.id) return { ok: false, motivo: _novTr('novc.vis.errJaUsa', 'Você já está com o visual "{nome}".', { nome: visNome }) };

  let custoCobrado = 0;
  if (vis.custo > 0 && (st.j.fortuna || 0) >= vis.custo) {
    custoCobrado = vis.custo;
    st.j.fortuna = Math.round((st.j.fortuna || 0) - custoCobrado);
  }

  st.j.visual = vis.id;
  st.novidades.visualPartidas = 0;

  // Aplica bônus simbólico uma vez por ano/troca para evitar farm infinito
  const chaveBonus = `${st.ano}_${st.metade}_${vis.id}`;
  const deuBonus = st.novidades._ultimoBonusVisual !== chaveBonus;
  if (deuBonus && vis.bonus) {
    _novAplicarRep(st, vis.bonus);
    st.novidades._ultimoBonusVisual = chaveBonus;
  }

  const prox = st.agenda?.prox || null;
  const faseProx = String(prox?.rot?.fase || prox?.fase || prox?.rotulo || '').toLowerCase();
  const ehDecisao = !!(prox && (prox.rot?.decisiva || prox.rot?.taca || prox.rot?.valeTitulo || prox.decide || prox.ehFinal || prox.final || prox.mataMata || /final|semi|quartas|oitavas/.test(faseProx)));
  const extraDecisao = ehDecisao ? _novTr('novc.vis.extraDecisao', ' Visual novo justamente às vésperas de decisão — é promessa de gol!') : '';

  _novPostar(st, {
    categoria: 'jogador',
    subtipo: 'elogio',
    grupoPerfil: 'torcedor',
    texto: _novTr('novc.vis.post', 'NOVO VISUAL! {jogador} passou na barbearia e lançou o "{nome}"!{extra}', { jogador: st.j.nome, nome: visNome, extra: extraDecisao }),
    destaque: ehDecisao || vis.id === 'nevou' || vis.id === 'cascao'
  });

  return {
    ok: true,
    visual: vis,
    custo: custoCobrado,
    ehDecisao,
    deuBonus,
    mensagem: _novTr('novc.vis.msgOk', 'Visual alterado para "{nome}"! {efeito}.{extra}', {
      nome: visNome, efeito: visEf,
      extra: ehDecisao ? _novTr('novc.vis.msgDecisao', ' A torcida entrou no hype para a decisão!') : ''
    })
  };
}

// ---------- INTEGRAÇÃO PÓS-PARTIDA ----------
function processarNovidadesPosPartida(e = E, r = null, proxJogo = null) {
  const st = _novEstado(e);
  if (!st || !st.j || !r) return null;
  garantirNovidades(st);
  const daSelecao = r.k === 'sel';
  if (!daSelecao) {
    garantirCarrasco(st);
    processarDueloCarrasco(st, r);
  }
  if (typeof processarBastidoresPosJogo === 'function') processarBastidoresPosJogo(st, r);
  verificarEntrevistaPosJogo(st, r);
  const advNome = r.adv?.nome || r.advNome || _novTr('novc.adv', 'o adversário');
  if (Array.isArray(r.comemoracoesEu) && r.comemoracoesEu.includes('camisa')) {
    _novPostar(st, {
      categoria: 'jogador', subtipo: 'elogio', grupoPerfil: 'torcedor', destaque: true, escala: 1.4,
      texto: _novTr('novc.pos.tirouCamisa', 'TIROU A CAMISA! {jogador} levou a torcida à loucura na comemoração contra {adv} e aceitou o amarelo na pura emoção!', { jogador: st.j.nome, adv: advNome })
    });
  }
  if (r.teveInvasao) {
    _novPostar(st, {
      categoria: 'clube', subtipo: 'fofoca', grupoPerfil: 'jornalista', destaque: true, escala: 1.4,
      texto: _novTr('novc.pos.invasao', 'INVASÃO EM CAMPO! Torcedor invadiu o gramado na partida contra {adv} e paralisou o jogo — cena já viralizou nas redes!', { adv: advNome })
    });
  }
  if (proxJogo && !st.novidades.bastidoresPendente && typeof sortearEventoBastidores === 'function') {
    const ev = sortearEventoBastidores(st, proxJogo);
    if (ev) st.novidades.bastidoresPendente = ev;
  }
  return st.novidades;
}
