// ===== MOTOR: RIVALIDADE, IDOLATRIA, LEI DO EX, FEED SOCIAL, DESAFIOS E SAVE PORTÁTIL =====
const _tmExt = (k, fb, v) => { const r = typeof t === 'function' ? t(k, v) : k; return r !== k ? r : (v ? String(fb).replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : `{${x}}`)) : fb); };

function garantirExtras(e = E) {
  if (!e) return;
  if (!e.rivais || typeof e.rivais !== 'object') e.rivais = {};
  if (!e.idolatria || typeof e.idolatria !== 'object') e.idolatria = {};
  if (!Array.isArray(e.exClubes)) e.exClubes = [];
  if (!e.relacaoExClubes || typeof e.relacaoExClubes !== 'object' || Array.isArray(e.relacaoExClubes)) e.relacaoExClubes = {};
  if (typeof normalizarRelacaoEx === 'function') {
    for (const [nome, rel] of Object.entries(e.relacaoExClubes)) e.relacaoExClubes[nome] = normalizarRelacaoEx(rel, true);
  }
  if (!Array.isArray(e.desafiosGanhos)) e.desafiosGanhos = [];
  if (typeof e.esquemasAceitos !== 'number') e.esquemasAceitos = 0;
  if (!('leiDoExPendente' in e)) e.leiDoExPendente = null;
  if (!('ultimoResultadoLeiDoEx' in e)) e.ultimoResultadoLeiDoEx = null;
  if (!('desafio' in e)) e.desafio = null;
  if (!('atrasoSalario' in e)) e.atrasoSalario = null;
  if (!Array.isArray(e.escandalosClube)) e.escandalosClube = [];
  if (e.j && !ESTILOS_JOGO[e.j.estilo]) e.j.estilo = 'equilibrado';
}

// ---------- 1. RIVALIDADE PESSOAL & FREGUESIA ----------
function registrarConfrontoRival(nomeAdv, gp, gc, gols = 0, ass = 0) {
  if (!E || !nomeAdv || SELECOES[nomeAdv]) return;
  garantirExtras();
  const r = E.rivais[nomeAdv] || { j: 0, v: 0, e: 0, d: 0, gols: 0, ass: 0 };
  r.j++;
  if (gp > gc) r.v++;
  else if (gp < gc) r.d++;
  else r.e++;
  r.gols += gols || 0;
  r.ass += ass || 0;
  E.rivais[nomeAdv] = r;
}

function statusRivalidade(nomeAdv) {
  const r = E?.rivais?.[nomeAdv];
  if (!r || r.j < 3) return null;
  if ((r.gols >= 4 && r.v >= r.d) || (r.v >= 4 && r.v >= r.d * 2)) {
    return { tipo: 'carrasco', rotulo: `Carrasco de ${nomeAdv}`, stats: r };
  }
  if (r.d >= 4 && r.d >= r.v * 2) {
    return { tipo: 'fregues', rotulo: `Freguês de ${nomeAdv}`, stats: r };
  }
  return null;
}

function resumoRivalidades() {
  if (!E?.rivais) return { carrascos: [], fregueses: [] };
  const carrascos = [], fregueses = [];
  for (const [nome, r] of Object.entries(E.rivais)) {
    const st = statusRivalidade(nome);
    if (!st) continue;
    if (st.tipo === 'carrasco') carrascos.push({ nome, ...r });
    else fregueses.push({ nome, ...r });
  }
  carrascos.sort((a, b) => (b.gols * 2 + b.v) - (a.gols * 2 + a.v));
  fregueses.sort((a, b) => (b.d - b.v) - (a.d - a.v));
  return { carrascos: carrascos.slice(0, 4), fregueses: fregueses.slice(0, 4) };
}

// ---------- 2. IDOLATRIA & CAMISA APOSENTADA ----------
function registrarIdolatriaTemporada(reg, c) {
  if (!E || !c || E.dono) return null;
  garantirExtras();
  const id = E.idolatria[c.nome] || { pts: 0, anos: 0, gols: 0, titulos: 0, capitao: false, estatua: false, camisaAposentada: false };
  const tits = (reg.titulos || []).filter(t => !t.ind).length;
  const ehLider = E.j.estilo === 'lider';
  let ganho = 7 + (reg.t?.jogos >= 20 ? 4 : 1) + Math.min(10, (reg.t?.gols || 0) * 0.25 + (reg.t?.ass || 0) * 0.2);
  if (reg.nota >= 7.1) ganho += 5;
  if (tits > 0) ganho += tits * 12;
  if (reg.mov === 'Promovido') ganho += 10;
  if (ehLider) ganho *= 1.25;
  id.pts = Math.round(id.pts + ganho);
  id.anos++;
  id.gols += reg.t?.gols || 0;
  id.titulos += tits;
  if (id.pts >= 75) id.capitao = true;
  if (id.pts >= 120) id.estatua = true;
  E.idolatria[c.nome] = id;
  return id;
}

function bonusFidelidadeIdolatria(nomeClube) {
  if (!E || !nomeClube) return;
  garantirExtras();
  const id = E.idolatria[nomeClube] || { pts: 0, anos: 0, gols: 0, titulos: 0, capitao: false, estatua: false, camisaAposentada: false };
  id.pts += 12;
  if (id.pts >= 75) id.capitao = true;
  if (id.pts >= 120) id.estatua = true;
  E.idolatria[nomeClube] = id;
}

function nivelIdolatria(pts = 0) {
  if (pts >= 120) return { nivel: 5, rotulo: 'Lenda Imortal', cor: 'ouro' };
  if (pts >= 75) return { nivel: 4, rotulo: 'Ídolo & Capitão', cor: 'ouro' };
  if (pts >= 45) return { nivel: 3, rotulo: 'Querido da Torcida', cor: 'sobe' };
  if (pts >= 20) return { nivel: 2, rotulo: 'Respeitado', cor: 'neutro' };
  return { nivel: 1, rotulo: 'Novato', cor: 'neutro' };
}

function finalizarIdolatriaCarreira() {
  if (!E?.idolatria) return [];
  const aposentadas = [];
  for (const [clubeNome, id] of Object.entries(E.idolatria)) {
    if (id.pts >= 120 && id.anos >= 4 && !E.banido) {
      id.camisaAposentada = true;
      aposentadas.push({ clube: clubeNome, numero: NUMERO[E.j.pos] || 10, anos: id.anos, titulos: id.titulos });
    }
  }
  return aposentadas;
}

function camisasAposentadas() {
  if (!E?.idolatria) return [];
  return Object.entries(E.idolatria)
    .filter(([, id]) => id.camisaAposentada)
    .map(([clubeNome, id]) => ({ clube: clubeNome, numero: NUMERO[E.j.pos] || 10, anos: id.anos, titulos: id.titulos }));
}

// ---------- 5. LEI DO EX & RECONQUISTA ----------
function ajustarIdolatriaClube(nomeClube, delta, e = E) {
  if (!e || !nomeClube || !delta) return 0;
  garantirExtras(e);
  const id = e.idolatria[nomeClube] || { pts: 0, anos: 0, gols: 0, titulos: 0, capitao: false, estatua: false, camisaAposentada: false };
  const antes = id.pts || 0;
  id.pts = Math.max(0, Math.round(antes + delta));
  if (id.pts >= 75) id.capitao = true;
  if (id.pts >= 120) id.estatua = true;
  e.idolatria[nomeClube] = id;
  return id.pts - antes;
}

function _mexerRepSeguro(k, delta) {
  if (!E?.rep || !delta) return;
  if (typeof mexer === 'function') mexer(k, delta);
  else E.rep[k] = limitar((E.rep[k] || 0) + delta, 0, 100);
}

function _notificarRedeSocialLeiDoEx(res) {
  if (typeof gerarPostsLeiDoEx !== 'function' || !res) return;
  gerarPostsLeiDoEx(E, {
    clubeEx: res.clubeEx, clubeAtual: res.clubeAtual, opcao: res.opcao,
    torcidaAtualReacao: res.torcidaAtualReacao, torcidaExReacao: res.torcidaExReacao,
    vetado: res.vetado, vetouAgora: res.vetouAgora, reconciliou: res.reconciliou, deltaIdolatriaAtual: res.deltaIdolatriaAtual
  });
}

function registrarExClube(nomeClube) {
  if (!E || !nomeClube) return;
  garantirExtras();
  if (!E.exClubes.includes(nomeClube)) E.exClubes.push(nomeClube);
  if (typeof obterRelacaoExClube === 'function') obterRelacaoExClube(nomeClube, true);
}

function ehExClube(nomeClube) {
  if (!E || !nomeClube) return false;
  const atual = meuClube()?.nome;
  if (nomeClube === atual) return false;
  if (Array.isArray(E.exClubes) && E.exClubes.includes(nomeClube)) return true;
  return Array.isArray(E.hist) && E.hist.some(h => h.clube === nomeClube || h.clubeMeio?.deNome === nomeClube);
}

function fecharResultadoLeiDoEx() { if (E) E.ultimoResultadoLeiDoEx = null; }

function custoReconquistaDoacao(e = E) {
  const sal = Number(e?.contrato?.sal) || 25000;
  return Math.max(40000, Math.round((sal * 2) / 1000) * 1000);
}

function resolverLeiDoEx(acao) {
  const pend = E?.leiDoExPendente;
  if (!pend) return null;
  garantirExtras();
  E.leiDoExPendente = null;
  const clubeEx = pend.clube, clubeAtual = meuClube()?.nome || _tmExt('mot.ext.seuClube', 'seu clube');
  const rel = obterRelacaoExClube(clubeEx, true);
  const opcao = ['comemorar', 'contido', 'respeito'].includes(acao) ? acao : 'respeito';
  const estavaVetado = !!rel.vetado, moralAntes = rel.moral;
  let deltaIdolAtual = 0, deltaMid = 0, deltaVest = 0, deltaTec = 0, deltaForma = 0;
  let reconciliou = false, vetouAgora = false, titulo = '', resumo = '', torcidaAtualReacao = '', torcidaExReacao = '';

  if (opcao === 'comemorar') {
    deltaIdolAtual = ajustarIdolatriaClube(clubeAtual, 10);
    ajustarIdolatriaClube(clubeEx, -25);
    deltaMid = 9; deltaVest = 4; deltaForma = 0.35;
    rel.moral = limitar(Math.min(rel.moral - 55, -55), -100, 100);
    rel.vetado = true; vetouAgora = !estavaVetado; rel.pontosReconquista = 0;
    rel.metaReconquista = estavaVetado ? Math.min(5, Math.max(rel.metaReconquista + 1, 4)) : 3;
    rel.motivo = _tmExt('mot.ext.lei.motivoProvocou', 'Provocou a torcida ao marcar pelo {clubeAtual}', { clubeAtual });
    rel.ultimoAto = 'comemorar';
    titulo = _tmExt('mot.ext.lei.titProvocou', 'Provocação contra o {clubeEx}!', { clubeEx });
    torcidaAtualReacao = _tmExt('mot.ext.lei.atualProvocou', 'A torcida do {clubeAtual} vibrou com sua entrega e abraçou você no estádio.', { clubeAtual });
    torcidaExReacao = _tmExt('mot.ext.lei.exProvocou', 'A torcida do {clubeEx} ficou furiosa e vetou seu retorno ao clube!', { clubeEx });
    resumo = _tmExt('mot.ext.lei.resProvocou', 'Você provocou o {clubeEx}! Torcida do {clubeAtual} vibrou (+{delta} idolatria), mas o {clubeEx} vetou seu retorno até você reconquistar a torcida.', { clubeEx, clubeAtual, delta: deltaIdolAtual });
  } else if (opcao === 'contido') {
    deltaIdolAtual = ajustarIdolatriaClube(clubeAtual, 4);
    deltaMid = 2; deltaVest = 2; deltaTec = 2; deltaForma = 0.1;
    rel.moral = limitar(rel.moral - 10, -100, 100);
    rel.ultimoAto = 'contido';
    titulo = _tmExt('mot.ext.lei.titContido', 'Comemoração profissional contra o {clubeEx}', { clubeEx });
    torcidaAtualReacao = _tmExt('mot.ext.lei.atualContido', 'A torcida do {clubeAtual} aprovou o equilíbrio sem exageros.', { clubeAtual });
    torcidaExReacao = rel.vetado ? _tmExt('mot.ext.lei.exContidoVetado', 'A torcida do {clubeEx} manteve a bronca e o veto continua ativo.', { clubeEx }) : _tmExt('mot.ext.lei.exContidoLivre', 'Leve desgaste no {clubeEx}, mas sem fechar portas para o futuro.', { clubeEx });
    resumo = _tmExt('mot.ext.lei.resContido', 'Você comemorou de forma contida contra o {clubeEx}: agrado moderado no {clubeAtual} sem abrir crise com o ex-clube.', { clubeEx, clubeAtual });
  } else {
    deltaIdolAtual = ajustarIdolatriaClube(clubeAtual, -8);
    deltaMid = 3; deltaVest = -4; deltaTec = 2; deltaForma = -0.15;
    rel.moral = limitar(rel.moral + 28, -100, 100);
    rel.ultimoAto = 'respeito';
    if (rel.vetado) {
      rel.pontosReconquista = Math.min(rel.metaReconquista, rel.pontosReconquista + 2);
      if (rel.pontosReconquista >= rel.metaReconquista) {
        rel.vetado = false; rel.motivo = ''; rel.moral = Math.max(rel.moral, 12); reconciliou = true;
      }
    }
    titulo = reconciliou ? _tmExt('mot.ext.lei.titReconciliou', 'Pazes feitas com o {clubeEx}!', { clubeEx }) : _tmExt('mot.ext.lei.titRespeito', 'Respeito ao {clubeEx} divide opiniões', { clubeEx });
    torcidaAtualReacao = _tmExt('mot.ext.lei.atualRespeito', 'Parte da torcida do {clubeAtual} ficou irritada e cobrou mais raça pelo manto atual.', { clubeAtual });
    torcidaExReacao = reconciliou
      ? _tmExt('mot.ext.lei.exReconciliou', 'A torcida do {clubeEx} aplaudiu de pé e derrubou o veto ao seu retorno!', { clubeEx })
      : rel.vetado
        ? _tmExt('mot.ext.lei.exRespeitoVetado', 'A torcida do {clubeEx} aplaudiu o gesto: reconquista avançou para {pts}/{meta}.', { clubeEx, pts: rel.pontosReconquista, meta: rel.metaReconquista })
        : _tmExt('mot.ext.lei.exRespeitoLivre', 'A torcida do {clubeEx} aplaudiu de pé e reforçou o respeito por você.', { clubeEx });
    resumo = reconciliou
      ? _tmExt('mot.ext.lei.resReconciliou', 'Você não comemorou contra o {clubeEx}: a ex-torcida perdoou e reabriu as portas, mas a torcida do {clubeAtual} cobrou raça.', { clubeEx, clubeAtual })
      : _tmExt('mot.ext.lei.resRespeito', 'Você levantou as mãos contra o {clubeEx}. A ex-torcida aplaudiu, mas a torcida do {clubeAtual} ficou irritada cobrando entrega.', { clubeEx, clubeAtual });
  }

  _mexerRepSeguro('mid', deltaMid); _mexerRepSeguro('vest', deltaVest); _mexerRepSeguro('tec', deltaTec);
  if (E.j) E.j.forma = limitar((E.j.forma || 0) + deltaForma, -0.8, 0.8);
  E.relacaoExClubes[clubeEx] = rel;
  const res = {
    tipo: 'lei_do_ex', ano: E.ano, clubeEx, clubeAtual, gols: pend.gols || 1, opcao, titulo, resumo,
    torcidaAtualReacao, torcidaExReacao, deltaIdolatriaAtual: deltaIdolAtual, deltaMoralEx: rel.moral - moralAntes,
    deltaMid, deltaVest, deltaTec, deltaForma, vetado: rel.vetado, vetouAgora, reconciliou,
    pontosReconquista: rel.pontosReconquista, metaReconquista: rel.metaReconquista, moralEx: rel.moral
  };
  E.ultimoResultadoLeiDoEx = res;
  _notificarRedeSocialLeiDoEx(res);
  return resumo;
}

function executarReconquistaEx(nomeClube, tipoAcao) {
  if (!E || !nomeClube) return { ok: false, msg: _tmExt('mot.ext.rec.clubeInvalido', 'Clube inválido.') };
  garantirExtras();
  const rel = obterRelacaoExClube(nomeClube, false);
  if (!rel || !rel.vetado) return { ok: false, msg: _tmExt('mot.ext.rec.naoVetado', 'O {clube} não está com retorno vetado.', { clube: nomeClube }) };
  if (rel.cooldownAno === E.ano) return { ok: false, msg: _tmExt('mot.ext.rec.cooldown', 'Você já agiu para reconquistar o {clube} nesta temporada. Tente novamente no próximo ano ou não comemore em gols contra eles.', { clube: nomeClube }) };
  const clubeAtual = meuClube()?.nome || _tmExt('mot.ext.seuClube', 'seu clube');
  const acao = ['desculpas', 'doacao', 'elogio'].includes(tipoAcao) ? tipoAcao : 'desculpas';
  let custo = 0, ganhoPts = 1, ganhoMoral = 16, deltaIdolAtual = 0, deltaMid = 0, deltaVest = 0, deltaTec = 0;
  let torcidaAtualReacao = '', torcidaExReacao = '';

  if (acao === 'doacao') {
    custo = custoReconquistaDoacao();
    if ((E.j?.fortuna || 0) < custo) return { ok: false, msg: _tmExt('mot.ext.rec.semCaixa', 'Caixa insuficiente para a ação social no {clube}.', { clube: nomeClube }) };
    E.j.fortuna = Math.round((E.j.fortuna || 0) - custo);
    ganhoPts = 2; ganhoMoral = 28; deltaMid = 3;
    torcidaAtualReacao = _tmExt('mot.ext.rec.atualDoacao', 'A torcida do {clubeAtual} viu a doação como ação social legítima, sem atrito.', { clubeAtual });
    torcidaExReacao = _tmExt('mot.ext.rec.exDoacao', 'A doação para a base do {clube} comoveu a arquibancada (+2 reconquista).', { clube: nomeClube });
  } else if (acao === 'desculpas') {
    deltaIdolAtual = ajustarIdolatriaClube(clubeAtual, -6); deltaVest = -4; deltaMid = -3; ganhoPts = 1; ganhoMoral = 18;
    torcidaAtualReacao = _tmExt('mot.ext.rec.atualDesculpas', 'A torcida do {clubeAtual} torceu o nariz para o pedido de desculpas público.', { clubeAtual });
    torcidaExReacao = _tmExt('mot.ext.rec.exDesculpas', 'Parte da torcida do {clube} aceitou as desculpas públicas (+1 reconquista).', { clube: nomeClube });
  } else {
    deltaIdolAtual = ajustarIdolatriaClube(clubeAtual, -4); deltaTec = -3; ganhoPts = 1; ganhoMoral = 15;
    torcidaAtualReacao = _tmExt('mot.ext.rec.atualElogio', 'O técnico e a torcida do {clubeAtual} estranharam o saudosismo na entrevista.', { clubeAtual });
    torcidaExReacao = _tmExt('mot.ext.rec.exElogio', 'Os elogios ao {clube} repercutiram bem entre os ex-torcedores (+1 reconquista).', { clube: nomeClube });
  }

  _mexerRepSeguro('mid', deltaMid); _mexerRepSeguro('vest', deltaVest); _mexerRepSeguro('tec', deltaTec);
  const moralAntes = rel.moral;
  rel.moral = limitar(rel.moral + ganhoMoral, -100, 100);
  rel.pontosReconquista = Math.min(rel.metaReconquista, rel.pontosReconquista + ganhoPts);
  rel.cooldownAno = E.ano; rel.ultimoAto = acao;

  let reconciliou = false;
  if (rel.pontosReconquista >= rel.metaReconquista) {
    rel.vetado = false; rel.motivo = ''; rel.moral = Math.max(rel.moral, 12); reconciliou = true;
    torcidaExReacao = _tmExt('mot.ext.rec.exConcluida', 'Reconciliação concluída! A torcida do {clube} retirou o veto e o clube voltou a aceitar seu retorno.', { clube: nomeClube });
  }
  E.relacaoExClubes[nomeClube] = rel;
  const msg = reconciliou
    ? _tmExt('mot.ext.rec.msgConcluida', 'Torcida do {clube} reconquistada! O veto caiu e o clube pode voltar a enviar propostas.', { clube: nomeClube })
    : _tmExt('mot.ext.rec.msgProg', 'Reaproximação com o {clube} registrada ({pts}/{meta}).', { clube: nomeClube, pts: rel.pontosReconquista, meta: rel.metaReconquista });
  const resultado = {
    tipo: 'reconquista', ano: E.ano, clubeEx: nomeClube, clubeAtual, opcao: reconciliou ? 'reconciliacao' : 'respeito',
    titulo: reconciliou ? _tmExt('mot.ext.rec.titConcluida', 'Portas reabertas no {clube}!', { clube: nomeClube }) : _tmExt('mot.ext.rec.titProg', 'Reaproximação com o {clube}', { clube: nomeClube }),
    resumo: msg, torcidaAtualReacao, torcidaExReacao, deltaIdolatriaAtual: deltaIdolAtual, deltaMoralEx: rel.moral - moralAntes,
    deltaMid, deltaVest, deltaTec, deltaForma: 0, custo, vetado: rel.vetado, vetouAgora: false, reconciliou,
    pontosReconquista: rel.pontosReconquista, metaReconquista: rel.metaReconquista, moralEx: rel.moral
  };
  E.ultimoResultadoLeiDoEx = resultado;
  _notificarRedeSocialLeiDoEx(resultado);
  return { ok: true, reconciliou, msg, rel, custo, resultado };
}

// ---------- 4. FEED "FUTEBOL NO X" ----------
function gerarFeedReacoes(reg) {
  const posts = [];
  const j = E.j, nome = j.nome, cl = reg.clube;
  const tits = (reg.titulos || []).filter(t => !t.ind);
  const add = (user, handle, txt, likes) => posts.push({ user, handle, txt, likes });

  if (tits.length) {
    const t0 = typeof tCompeticao === 'function' ? tCompeticao(tits[0].nome) : tits[0].nome;
    add('Central da Bola', '@centraldabola', _tmExt('mot.ext.feed.campeao', 'CAMPEÃO! {nome} levantou a taça de {t0} com o {cl} e colocou o nome na história do clube.', { nome, t0, cl }), 12400 + Math.floor(rnd() * 35000));
  }
  if (reg.mov === 'Promovido') {
    add('Arquibancada Raiz', '@arquibancada', _tmExt('mot.ext.feed.promovido', 'O {cl} SUBIU DE DIVISÃO! E o {nome} carregou esse time nas costas a temporada inteira.', { cl, nome }), 4200 + Math.floor(rnd() * 14000));
  } else if (reg.mov === 'Rebaixado') {
    add('Corneta FC', '@cornetafc', _tmExt('mot.ext.feed.rebaixado', 'Que fase do {cl}... caiu de divisão. Será que o {nome} fica pra tentar subir ou pula fora na janela?', { cl, nome }), 3100 + Math.floor(rnd() * 9000));
  }
  if (reg.evolucaoClube?.delta >= 2) {
    add('Olheiro Nacional', '@olheirobr', _tmExt('mot.ext.feed.evolucao', 'Impressionante o salto do {cl} com o {nome} liderando o projeto. Já tá contratando em outro patamar.', { cl, nome }), 2800 + Math.floor(rnd() * 8500));
  }
  if (reg.escandalo) {
    add('Plantão Esportivo', '@plantaoesp', _tmExt('mot.ext.feed.escandalo', 'URGENTE: {nome} citado em investigação! Bastidores em polvorosa e patrocinadores já repensando contrato.', { nome }), 28000 + Math.floor(rnd() * 60000));
  }
  const escClube = (E.escandalosClube || []).find(x => x.ano === reg.ano);
  if (escClube) {
    add('Tribunal da Bola', '@tribunaldabola', escClube.comprouJuiz
      ? _tmExt('mot.ext.feed.escClubeJuiz', 'INACREDITÁVEL! Processo contra o {cl} foi arquivado de forma suspeita. Torcedores rivais falam em "juiz comprado" no tapetão!', { cl: escClube.clube })
      : (escClube.cassados.length
        ? _tmExt('mot.ext.feed.escClubeCassados', 'BOMBA! {cl} condenado por corrupção: perdeu {cassados}!', { cl: escClube.clube, cassados: escClube.cassados.join(', ') })
        : _tmExt('mot.ext.feed.escClubePunido', 'BOMBA! {cl} condenado por corrupção: sofreu punição pesada e perdeu pontos/prestígio!', { cl: escClube.clube })), 35000 + Math.floor(rnd() * 75000));
  }
  if (E.atrasoSalario && E.atrasoSalario.clube === cl && E.atrasoSalario.mesesRestantes > 0) {
    add('Bastidores FC', '@bastidoresfc', _tmExt('mot.ext.feed.atraso', 'Crise no {cl}: salários atrasados há meses e o elenco dividido entre jogar no amor ou fazer greve.', { cl }), 2900 + Math.floor(rnd() * 8000));
  }
  if (!ehGoleiro() && reg.t?.gols >= 25) {
    add('Estatística Pura', '@futdados', _tmExt('mot.ext.feed.gols', '{gols} gols de {nome} na temporada pelo {cl}. Números de videogame.', { gols: reg.t.gols, nome, cl }), 9500 + Math.floor(rnd() * 25000));
  } else if (reg.nota >= 7.5) {
    add('Mesa Redonda', '@mesaredonda', _tmExt('mot.ext.feed.notaAlta', 'Nota {nota} de média pro {nome}. Difícil deixar um cara desses fora da seleção.', { nota: reg.nota.toFixed(1).replace('.', ','), nome }), 5100 + Math.floor(rnd() * 15000));
  } else if (reg.nota > 0 && reg.nota < 6.2) {
    add('Torcedor Pistola', '@torcedorpistola', _tmExt('mot.ext.feed.notaBaixa', 'Temporada abaixo do esperado do {nome} no {cl}. Precisa acordar no próximo ano.', { nome, cl }), 1200 + Math.floor(rnd() * 4500));
  }
  if (reg.clubeMeio) {
    add('Mercado da Bola', '@mercadobola', _tmExt('mot.ext.feed.clubeMeio', 'Mudança no meio do ano: {nome} trocou o {de} pelo {para}. Aposta ousada!', { nome, de: reg.clubeMeio.deNome, para: reg.clubeMeio.paraNome }), 6300 + Math.floor(rnd() * 18000));
  }
  if (posts.length < 3) {
    add('Resenha do Terrão', '@resenhaterrao', _tmExt('mot.ext.feed.padrao', 'Mais um ano de {nome} no {cl} ({pos}º na liga). Vamos ver o que vem na próxima janela.', { nome, cl, pos: reg.pos }), 800 + Math.floor(rnd() * 3500));
  }
  return posts.slice(0, 3);
}

// ---------- 7. AVALIAÇÃO DE DESAFIOS ----------
function avaliarDesafiosCarreira(fimDeCarreira = false) {
  if (!E) return [];
  garantirExtras();
  const novos = [];
  const clubesUsados = [...new Set(E.hist.flatMap(h => h.clubeMeio ? [h.clubeMeio.deNome, h.clube] : [h.clube]))];
  const confsTitulos = new Set();
  for (const h of E.hist) {
    if (h.titulos?.some(t => !t.ind) && PAISES[h.pais]?.conf) confsTitulos.add(PAISES[h.pais].conf);
  }
  const ganhouLiberta = E.titulos.some(t => t.nome === 'Copa Libertadores');
  const ganhouBolaOuro = E.titulos.some(t => /Bola de Ouro \(Ballon/.test(t.nome));
  const ganhouCopaMundo = E.titulos.some(t => t.nome === 'Copa do Mundo');
  const pat = typeof resumoPatrimonial === 'function' ? resumoPatrimonial().patrimonioTotal : 0;

  const primeiroClube = clubesUsados[0] ? Object.values(E.clubes).find(x => x.nome === clubesUsados[0]) : null;
  const checks = {
    capixabao_liberta: !!(primeiroClube?.uf === 'ES' && clubesUsados.length === 1 && ganhouLiberta),
    fiel_manto: !!(fimDeCarreira && !E.banido && E.hist.length >= 10 && clubesUsados.length === 1),
    dinheiro_sujo: !!(fimDeCarreira && !E.banido && E.esquemasAceitos >= 3 && pat >= 50000000),
    andarilho: confsTitulos.size >= 3,
    lenda_absoluta: !!(ganhouBolaOuro && ganhouCopaMundo)
  };
  for (const [id, ok] of Object.entries(checks)) {
    if (!ok) continue;
    if (!E.desafiosGanhos.includes(id)) E.desafiosGanhos.push(id);
    if (salvarDesafioConcluido(id, { jogador: E.j.nome, ano: E.ano })) novos.push(id);
  }
  return novos;
}

// ---------- 9. ATRASO DE SALÁRIO & INVESTIGAÇÃO DO CLUBE ----------
function prepararAtrasoSalario() {
  garantirExtras();
  const c = meuClube();
  const pequeno = c.f < 62 || c.div >= 2;
  const medio = c.f <= 73 || c.div === 1;
  // Times menores podem atrasar de 3 meses até 2 anos (24 meses); maiores geralmente 2 a 5 meses
  const meses = pequeno
    ? sorteia([3, 4, 6, 8, 12, 18, 24])
    : medio ? sorteia([2, 3, 4, 6, 12]) : sorteia([2, 3, 4]);
  const valorTotal = Math.round(E.contrato.sal * meses);
  const textoPrazo = meses === 12 ? _tmExt('mot.ext.atr.umAno', '1 ano inteiro') : meses === 24 ? _tmExt('mot.ext.atr.doisAnos', '2 anos inteiros') : _tmExt('mot.ext.atr.meses', '{n} meses', { n: meses });
  E.atrasoEvento = { clube: c.nome, meses, valorTotal, textoPrazo };
}

function aplicarAtrasoSalario(acao) {
  garantirExtras();
  const ev = E.atrasoEvento, c = meuClube();
  if (!ev || !c) return '';
  if (acao === 'jogar') {
    E.atrasoSalario = { clube: c.nome, mesesRestantes: ev.meses, mesesOriginais: ev.meses, jogando: true };
    bonusFidelidadeIdolatria(c.nome);
    return _tmExt('mot.ext.atr.jogar', 'Você topou entrar em campo mesmo sem receber pelos próximos {prazo}. A torcida e o vestiário te abraçaram como líder.', { prazo: ev.textoPrazo });
  }
  if (acao === 'greve') {
    const fracaoFora = limitar(ev.meses / 10, 0.25, 0.85);
    E.mod.fora = Math.max(E.mod.fora || 0, fracaoFora);
    if (rnd() < 0.35) {
      E.atrasoSalario = null;
      return _tmExt('mot.ext.atr.greveCedeu', 'Você se recusou a jogar sem salário. Pressionada pela greve, a diretoria arrumou um empréstimo de emergência e quitou tudo, mas o técnico ficou pistola com você.');
    }
    E.atrasoSalario = { clube: c.nome, mesesRestantes: Math.max(2, Math.round(ev.meses * 0.7)), mesesOriginais: ev.meses, jogando: false };
    return _tmExt('mot.ext.atr.greveFora', 'Você cruzou os braços e ficou fora de campo durante o calote ({prazo}). O clima no CT azedou de vez.', { prazo: ev.textoPrazo });
  }
  const acordo = Math.round(ev.valorTotal * (0.55 + rnd() * 0.35));
  E.j.fortuna += acordo;
  E.atrasoSalario = null;
  return _tmExt('mot.ext.atr.justica', 'Você acionou a Justiça do Trabalho, recebeu parte dos atrasados em acordo e forçou a saída na próxima janela.');
}

function descontarAtrasoNoSalario(salBase, meses) {
  const atr = E?.atrasoSalario;
  const c = meuClube();
  if (!atr || !c || atr.clube !== c.nome || atr.mesesRestantes <= 0) return { desconto: 0, mesesSemPagar: 0 };
  const mesesSemPagar = Math.min(meses, atr.mesesRestantes);
  atr.mesesRestantes = Math.max(0, atr.mesesRestantes - mesesSemPagar);
  if (atr.mesesRestantes === 0) E.atrasoSalario = null;
  return { desconto: Math.round(salBase * mesesSemPagar), mesesSemPagar };
}

function aplicarCondenacaoClube(comprouJuiz = false) {
  garantirExtras();
  const c = meuClube();
  if (!c) return '';
  if (comprouJuiz) {
    E.escandalosClube.push({ ano: E.ano, clube: c.nome, comprouJuiz: true, cassados: [] });
    return _tmExt('mot.ext.cor.juiz', 'Nos bastidores, a diretoria do {clube} gastou pesado com advogados e "amigos" no tribunal. O juiz arquivou o processo e nenhum título foi perdido.', { clube: c.nome });
  }
  // Condenação real: cassa de 1 a 3 títulos anteriores do clube (incluindo os seus!)
  const qtd = 1 + Math.floor(rnd() * 3);
  const doClube = E.titulos.filter(t => !t.ind && t.onde === c.nome);
  const removidos = doClube.slice(-qtd);
  const nomesCassados = removidos.map(t => `${t.nome} (${t.ano})`);
  if (removidos.length) {
    const setRem = new Set(removidos);
    E.titulos = E.titulos.filter(t => !setRem.has(t));
  }
  if (Array.isArray(c.titulosRecentes) && c.titulosRecentes.length) {
    const extra = c.titulosRecentes.splice(0, Math.min(qtd, c.titulosRecentes.length));
    if (!nomesCassados.length) extra.forEach(t => nomesCassados.push(`${t.nome} (${t.ano})`));
  }
  c.f = limitar(c.f - 4.2, 48, 91);
  c.base = limitar(c.base - 2.5, 48, 88);
  c.rep = Math.round(limitar((c.rep ?? 60) - 16, 15, 99));
  E.escandalosClube.push({ ano: E.ano, clube: c.nome, comprouJuiz: false, cassados: nomesCassados });
  return nomesCassados.length
    ? _tmExt('mot.ext.cor.cassados', 'Condenação confirmada! O tribunal cassou {cassados} do {clube} e aplicou punição pesada ao clube.', { cassados: nomesCassados.join(', '), clube: c.nome })
    : _tmExt('mot.ext.cor.punido', 'Condenação confirmada! O {clube} foi multado, perdeu prestígio e sofreu queda forte de força no elenco.', { clube: c.nome });
}

// ---------- 8. EXPORTAR / IMPORTAR SAVE ----------
function exportarSaveJson() { return E ? JSON.stringify({ formato: 'dtg-save-v1', salvoEm: new Date().toISOString(), estado: E }) : ''; }
function exportarSaveCodigo() {
  const json = exportarSaveJson(); if (!json) return '';
  const bytes = new TextEncoder().encode(json); let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return 'DTG1:' + btoa(bin);
}
const _sanitizarCorHex = (cor, fb) => (typeof cor === 'string' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(cor.trim()) ? cor.trim() : fb);
function importarSaveTexto(texto) {
  const limpo = String(texto || '').trim();
  if (!limpo) return { ok: false, erro: _tmExt('mot.ext.save.vazio', 'Cole um código de save ou selecione um arquivo JSON.') };
  try {
    let jsonStr = limpo;
    if (limpo.startsWith('DTG1:')) {
      const bin = atob(limpo.slice(5).trim()), bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      jsonStr = new TextDecoder().decode(bytes);
    }
    const obj = JSON.parse(jsonStr);
    const est = obj?.estado && obj.estado.j ? obj.estado : (obj?.j && obj?.clubes ? obj : null);
    const ehObj = v => v && typeof v === 'object' && !Array.isArray(v);
    if (!ehObj(est) || !ehObj(est.j) || !ehObj(est.clubes) || !Object.keys(est.clubes).length || typeof est.clube !== 'string' || !Object.prototype.hasOwnProperty.call(est.clubes, est.clube)) {
      return { ok: false, erro: _tmExt('mot.ext.save.invalido', 'Save inválido ou corrompido.') };
    }
    for (const c of Object.values(est.clubes)) {
      if (!ehObj(c)) continue;
      c.c1 = _sanitizarCorHex(c.c1, '#252d37'); c.c2 = _sanitizarCorHex(c.c2, '#e5be54');
      for (const k of Object.keys(c)) if (/^c\d+$/.test(k) && k !== 'c1' && k !== 'c2') c[k] = _sanitizarCorHex(c[k], '#14171a');
    }
    E = garantirEstado(est); garantirExtras(E); salvar();
    return { ok: true, nome: E.j.nome, ano: E.ano };
  } catch { return { ok: false, erro: _tmExt('mot.ext.save.erro', 'Não foi possível ler esse save. Verifique se o código está completo.') }; }
}
