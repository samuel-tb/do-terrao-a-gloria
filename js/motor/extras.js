// ===== MOTOR: RIVALIDADE, IDOLATRIA, LEI DO EX, FEED SOCIAL, DESAFIOS E SAVE PORTÁTIL =====

function garantirExtras(e = E) {
  if (!e) return;
  if (!e.rivais || typeof e.rivais !== 'object') e.rivais = {};
  if (!e.idolatria || typeof e.idolatria !== 'object') e.idolatria = {};
  if (!Array.isArray(e.exClubes)) e.exClubes = [];
  if (!Array.isArray(e.desafiosGanhos)) e.desafiosGanhos = [];
  if (typeof e.esquemasAceitos !== 'number') e.esquemasAceitos = 0;
  if (!('leiDoExPendente' in e)) e.leiDoExPendente = null;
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

// ---------- 5. LEI DO EX ----------
function registrarExClube(nomeClube) {
  if (!E || !nomeClube) return;
  garantirExtras();
  if (!E.exClubes.includes(nomeClube)) E.exClubes.push(nomeClube);
}

function ehExClube(nomeClube) {
  if (!E || !nomeClube) return false;
  const atual = meuClube()?.nome;
  if (nomeClube === atual) return false;
  if (Array.isArray(E.exClubes) && E.exClubes.includes(nomeClube)) return true;
  return Array.isArray(E.hist) && E.hist.some(h => h.clube === nomeClube || h.clubeMeio?.deNome === nomeClube);
}

function resolverLeiDoEx(acao) {
  const pend = E?.leiDoExPendente;
  if (!pend) return null;
  E.leiDoExPendente = null;
  if (acao === 'comemorar') {
    mexer('mid', 8); mexer('vest', 3);
    if (E.idolatria?.[pend.clube]) E.idolatria[pend.clube].pts = Math.max(0, E.idolatria[pend.clube].pts - 15);
    return `Você comemorou apontando pro escudo contra o ${pend.clube}! A ex-torcida ferveu e o vídeo viralizou.`;
  }
  mexer('mid', 4); mexer('tec', 3);
  return `Você levantou as mãos em respeito ao ${pend.clube}. A torcida adversária aplaudiu a postura.`;
}

// ---------- 4. FEED "FUTEBOL NO X" ----------
function gerarFeedReacoes(reg) {
  const posts = [];
  const j = E.j, nome = j.nome, cl = reg.clube;
  const tits = (reg.titulos || []).filter(t => !t.ind);
  const add = (user, handle, txt, likes) => posts.push({ user, handle, txt, likes });

  if (tits.length) {
    const t0 = tits[0].nome;
    add('Central da Bola', '@centraldabola', `CAMPEÃO! ${nome} levantou a taça de ${t0} com o ${cl} e colocou o nome na história do clube.`, 12400 + Math.floor(rnd() * 35000));
  }
  if (reg.mov === 'Promovido') {
    add('Arquibancada Raiz', '@arquibancada', `O ${cl} SUBIU DE DIVISÃO! E o ${nome} carregou esse time nas costas a temporada inteira.`, 4200 + Math.floor(rnd() * 14000));
  } else if (reg.mov === 'Rebaixado') {
    add('Corneta FC', '@cornetafc', `Que fase do ${cl}... caiu de divisão. Será que o ${nome} fica pra tentar subir ou pula fora na janela?`, 3100 + Math.floor(rnd() * 9000));
  }
  if (reg.evolucaoClube?.delta >= 2) {
    add('Olheiro Nacional', '@olheirobr', `Impressionante o salto do ${cl} com o ${nome} liderando o projeto. Já tá contratando em outro patamar.`, 2800 + Math.floor(rnd() * 8500));
  }
  if (reg.escandalo) {
    add('Plantão Esportivo', '@plantaoesp', `URGENTE: ${nome} citado em investigação! Bastidores em polvorosa e patrocinadores já repensando contrato.`, 28000 + Math.floor(rnd() * 60000));
  }
  const escClube = (E.escandalosClube || []).find(x => x.ano === reg.ano);
  if (escClube) {
    add('Tribunal da Bola', '@tribunaldabola', escClube.comprouJuiz
      ? `INACREDITÁVEL! Processo contra o ${escClube.clube} foi arquivado de forma suspeita. Torcedores rivais falam em "juiz comprado" no tapetão!`
      : `BOMBA! ${escClube.clube} condenado por corrupção: ${escClube.cassados.length ? `perdeu ${escClube.cassados.join(', ')}!` : 'sofreu punição pesada e perdeu pontos/prestígio!'}`, 35000 + Math.floor(rnd() * 75000));
  }
  if (E.atrasoSalario && E.atrasoSalario.clube === cl && E.atrasoSalario.mesesRestantes > 0) {
    add('Bastidores FC', '@bastidoresfc', `Crise no ${cl}: salários atrasados há meses e o elenco dividido entre jogar no amor ou fazer greve.`, 2900 + Math.floor(rnd() * 8000));
  }
  if (!ehGoleiro() && reg.t?.gols >= 25) {
    add('Estatística Pura', '@futdados', `${reg.t.gols} gols de ${nome} na temporada pelo ${cl}. Números de videogame.`, 9500 + Math.floor(rnd() * 25000));
  } else if (reg.nota >= 7.5) {
    add('Mesa Redonda', '@mesaredonda', `Nota ${reg.nota.toFixed(1).replace('.', ',')} de média pro ${nome}. Difícil deixar um cara desses fora da seleção.`, 5100 + Math.floor(rnd() * 15000));
  } else if (reg.nota > 0 && reg.nota < 6.2) {
    add('Torcedor Pistola', '@torcedorpistola', `Temporada abaixo do esperado do ${nome} no ${cl}. Precisa acordar no próximo ano.`, 1200 + Math.floor(rnd() * 4500));
  }
  if (reg.clubeMeio) {
    add('Mercado da Bola', '@mercadobola', `Mudança no meio do ano: ${nome} trocou o ${reg.clubeMeio.deNome} pelo ${reg.clubeMeio.paraNome}. Aposta ousada!`, 6300 + Math.floor(rnd() * 18000));
  }
  if (posts.length < 3) {
    add('Resenha do Terrão', '@resenhaterrao', `Mais um ano de ${nome} no ${cl} (${reg.pos}º na liga). Vamos ver o que vem na próxima janela.`, 800 + Math.floor(rnd() * 3500));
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
  const textoPrazo = meses >= 12
    ? (meses === 12 ? '1 ano inteiro' : meses === 24 ? '2 anos inteiros' : `${meses} meses`)
    : `${meses} meses`;
  E.atrasoEvento = { clube: c.nome, meses, valorTotal, textoPrazo };
}

function aplicarAtrasoSalario(acao) {
  garantirExtras();
  const ev = E.atrasoEvento;
  const c = meuClube();
  if (!ev || !c) return '';
  if (acao === 'jogar') {
    E.atrasoSalario = { clube: c.nome, mesesRestantes: ev.meses, mesesOriginais: ev.meses, jogando: true };
    bonusFidelidadeIdolatria(c.nome);
    return `Você topou entrar em campo mesmo sem receber pelos próximos ${ev.textoPrazo}. A torcida e o vestiário te abraçaram como líder.`;
  }
  if (acao === 'greve') {
    const fracaoFora = limitar(ev.meses / 10, 0.25, 0.85);
    E.mod.fora = Math.max(E.mod.fora || 0, fracaoFora);
    const cedeu = rnd() < 0.35;
    if (cedeu) {
      E.atrasoSalario = null;
      return `Você se recusou a jogar sem salário. Pressionada pela greve, a diretoria arrumou um empréstimo de emergência e quitou tudo, mas o técnico ficou pistola com você.`;
    }
    E.atrasoSalario = { clube: c.nome, mesesRestantes: Math.max(2, Math.round(ev.meses * 0.7)), mesesOriginais: ev.meses, jogando: false };
    return `Você cruzou os braços e ficou fora de campo durante o calote (${ev.textoPrazo}). O clima no CT azedou de vez.`;
  }
  // justiça
  const acordo = Math.round(ev.valorTotal * (0.55 + rnd() * 0.35));
  E.j.fortuna += acordo;
  E.atrasoSalario = null;
  return `Você acionou a Justiça do Trabalho, recebeu parte dos atrasados em acordo e forçou a saída na próxima janela.`;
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
    return `Nos bastidores, a diretoria do ${c.nome} gastou pesado com advogados e "amigos" no tribunal. O juiz arquivou o processo e nenhum título foi perdido.`;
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
    ? `Condenação confirmada! O tribunal cassou ${nomesCassados.join(', ')} do ${c.nome} e aplicou punição pesada ao clube.`
    : `Condenação confirmada! O ${c.nome} foi multado, perdeu prestígio e sofreu queda forte de força no elenco.`;
}

// ---------- 8. EXPORTAR / IMPORTAR SAVE ----------
function exportarSaveJson() {
  if (!E) return '';
  return JSON.stringify({ formato: 'dtg-save-v1', salvoEm: new Date().toISOString(), estado: E });
}

function exportarSaveCodigo() {
  const json = exportarSaveJson();
  if (!json) return '';
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return 'DTG1:' + btoa(bin);
}

function importarSaveTexto(texto) {
  const limpo = String(texto || '').trim();
  if (!limpo) return { ok: false, erro: 'Cole um código de save ou selecione um arquivo JSON.' };
  try {
    let jsonStr = limpo;
    if (limpo.startsWith('DTG1:')) {
      const bin = atob(limpo.slice(5).trim());
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      jsonStr = new TextDecoder().decode(bytes);
    }
    const obj = JSON.parse(jsonStr);
    const est = obj?.estado && obj.estado.j ? obj.estado : (obj?.j && obj?.clubes ? obj : null);
    if (!est || !est.j || !est.clubes) return { ok: false, erro: 'Save inválido ou corrompido.' };
    E = garantirEstado(est);
    garantirExtras(E);
    salvar();
    return { ok: true, nome: E.j.nome, ano: E.ano };
  } catch {
    return { ok: false, erro: 'Não foi possível ler esse save. Verifique se o código está completo.' };
  }
}
