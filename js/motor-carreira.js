// ===== MOTOR: MERCADO, REPUTAÇÃO, DECISÕES & LEGADO =====
function enriquecerOferta(o, isArabeMilionaria = false) {
  if (!o) return o;
  const cl = clube(o.clube);
  if (!cl) return o;
  return {
    ...o,
    clubeRep: cl.rep ?? repBaseClube(cl),
    titulos3Anos: titulosUltimos3Anos(cl, E.ano),
    grau: grauClube(cl),
    arabeMilionaria: !!isArabeMilionaria
  };
}

function clubeCompativelMercado(x, c, j, { emprestimo = false, forcarSaida = false, livre = false } = {}) {
  if (!x || x.id === c.id) return false;
  const repAtual = c.rep ?? repBaseClube(c);
  const repX = x.rep ?? repBaseClube(x);
  const grauAtual = grauClube(c).nivel;

  // Jogador em declínio no fim da carreira ou queda forte de OVR pode receber propostas de patamar inferior
  const emDeclinio = (j.idade >= 35 && j.ovr < c.f - 2) || j.ovr < c.f - 8;
  if (emDeclinio) return true;

  const altoNivel = repAtual >= 84 || (c.div === 0 && j.ovr >= 80 && repAtual >= 72);
  if (altoNivel && !emprestimo) {
    // Em clube de elite/alta reputação ou craque OVR 80+ na 1ª divisão: sem divisões inferiores
    if (x.div > 0) return false;
  }
  if (!emprestimo && j.ovr >= 78 && x.div > 0) return false;

  // Permite clubes de reputação semelhante, superior ou até um degrau abaixo
  const pisoPorGrau = grauAtual >= 5 ? 72 : grauAtual === 4 ? 58 : grauAtual === 3 ? 42 : 20;
  let minRep = Math.max(pisoPorGrau, repAtual - 18);
  if (j.ovr >= 80) minRep = Math.max(minRep, 66);
  if (j.ovr < c.f - 4) minRep -= Math.min(14, (c.f - j.ovr - 3) * 3);
  if (forcarSaida || livre) minRep -= 4;
  if (emprestimo) minRep -= 10;

  // Mesmo relaxando um pouco, nunca aceitar queda brusca de reputação para elite/OVR 80+
  if (altoNivel && !emprestimo) minRep = Math.max(minRep, repAtual >= 84 ? 72 : 64);

  return repX >= minRep;
}

const GRANDES_ARABES = ['Al-Hilal', 'Al-Nassr', 'Al-Ittihad', 'Al-Ahli'];

function criarOfertaArabeMilionaria(c, j, efFin, livre, propostasAtuais = []) {
  if (j.ovr < 80 || j.idade < 21 || j.idade > 32 || c.pais === 'ARA') return null;
  if (rnd() >= 0.22) return null;

  const jaNoMercado = new Set(propostasAtuais.map(o => o.clube));
  const arabes = Object.values(E.clubes).filter(x => x.pais === 'ARA' && x.id !== c.id);
  const gigantes = arabes.filter(x => GRANDES_ARABES.includes(x.nome) && !jaNoMercado.has(x.id));
  const pool = gigantes.length ? gigantes : arabes.filter(x => !jaNoMercado.has(x.id)).sort((a, b) => b.f - a.f).slice(0, 4);
  const escolhido = pool.length ? sorteia(pool) : (arabes.length ? sorteia(arabes.sort((a, b) => b.f - a.f).slice(0, 4)) : null);
  if (!escolhido) return null;

  // Salário 3.5x a 5.5x o salário europeu/base do jogador
  const salBaseEuropa = 2600 * Math.exp((j.ovr - 50) * 0.158) * 1.8;
  const salRef = Math.max(E.contrato.sal || 0, salBaseEuropa);
  const mult = 3.5 + rnd() * 2.0;
  const salArabe = Math.max(arredondar(salRef * mult * (1 + efFin.salOferta)), Math.round(salarioEm(escolhido) * 1.5));

  return enriquecerOferta({
    tipo: 'transferencia',
    clube: escolhido.id,
    anos: j.idade >= 31 ? 2 : 3 + Math.floor(rnd() * 2),
    sal: salArabe,
    taxa: livre ? 0 : arredondar(valorDeMercado() * (1.05 + rnd() * 0.55)),
    p: chanceDeJogar(escolhido)
  }, true);
}

function gerarMercado() {
  garantirEstado();
  const j = E.j, c = meuClube(), reg = E.hist[E.hist.length - 1], livre = E.contrato.anos <= 0;
  const nota = reg.nota || 5.8, p = chanceDeJogar(), efFin = efeitosFinanceiros();
  const forcada = saidaForcadaAtiva();
  const m = { livre, forcada, renovacao: null, propostas: [], emprestimos: [], p };

  if (!forcada && E.contrato.anos <= 1 && (p > 0.3 || (j.idade <= 21 && j.ovr > c.f - 7)) && j.idade < 40)
    m.renovacao = enriquecerOferta({ tipo: 'renovacao', clube: c.id, anos: j.idade >= 33 ? 1 : 2 + Math.floor(rnd() * 3), sal: Math.round(Math.max(salarioEm(c), Math.round(E.contrato.sal * (livre || nota >= 7 ? 1.05 : 0.85))) * (1 + efFin.salOferta * 0.5)) });

  const ambicao = limitar((nota - 6.6) * 2.6, -2, 4);
  let qtd = 2 + Math.floor(rnd() * 2) + (nota >= 7 ? 1 : 0) + (E.rep.mid >= 65 ? 1 : 0) + (E.mod.querSair ? 2 : 0) + (forcada ? 2 : 0) + efFin.propostas; // sempre tem mais de um clube na mesa
  const compativeis = Object.values(E.clubes).filter(x => clubeCompativelMercado(x, c, j, { livre }));
  let alvo = compativeis.filter(x => x.f >= j.ovr - 7 && x.f <= j.ovr + 1.5 + Math.max(0, ambicao));
  if (alvo.length < 5) alvo = [...compativeis].sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 12);
  if (alvo.length < 3) alvo = Object.values(E.clubes).filter(x => x.id !== c.id).sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 12);
  const nacJog = nacionalidadeJogador();
  const peso = x => Math.exp((x.f - j.ovr) * (0.16 + ambicao * 0.05)) * (x.pais === c.pais ? 3.5 : 1) * (x.pais === nacJog ? 1.6 : 1)
    * (j.idade >= 31 && ['ARA', 'EUA'].includes(x.pais) ? 4 : 1) * (x.id === E.ultimoClube && nota >= 6.8 ? 12 : 1);
  m.propostas = sorteiaVarios(alvo, qtd, peso).map(x => enriquecerOferta({
    tipo: 'transferencia', clube: x.id, anos: j.idade >= 34 ? 1 : j.idade >= 31 ? 2 : 3 + Math.floor(rnd() * 3), sal: Math.round(Math.max(salarioEm(x), x.f >= c.f ? Math.round(E.contrato.sal * 1.1) : 0) * (1 + efFin.salOferta)),
    taxa: livre ? 0 : arredondar(valorDeMercado() * (0.8 + rnd() * 0.5)), p: chanceDeJogar(x)
  }));

  // Proposta milionária surpresa da Arábia Saudita no auge
  const ofertaArabe = criarOfertaArabeMilionaria(c, j, efFin, livre, m.propostas);
  if (ofertaArabe) {
    m.propostas = m.propostas.filter(o => o.clube !== ofertaArabe.clube);
    m.propostas.unshift(ofertaArabe);
  }

  // pouco espaço? dá pra sair emprestado
  if (!livre && p < 0.45) {
    const compEmp = Object.values(E.clubes).filter(x => clubeCompativelMercado(x, c, j, { emprestimo: true }));
    const cabe = compEmp.filter(x => x.f >= j.ovr - 4 && x.f <= j.ovr + 1);
    const lista = cabe.length ? cabe : (compEmp.length ? compEmp : Object.values(E.clubes).filter(x => x.id !== c.id)).sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 10);
    m.emprestimos = sorteiaVarios(lista, 3, x => x.pais === c.pais ? 6 : 1).map(x => enriquecerOferta({ tipo: 'emprestimo', clube: x.id, anos: 1, sal: E.contrato.sal, p: chanceDeJogar(x) }));
  }
  E.ofertas = m; E.fase = 'mercado';
  return m;
}

// saída obrigatória (ex.: esquema de pirâmide deu errado) vale só enquanto você estiver no clube onde aconteceu
function saidaForcadaAtiva() {
  if (E.saidaForcada && E.saidaForcada.clube !== E.clube) E.saidaForcada = null;
  return !!E.saidaForcada;
}

function gerarMercadoMeio(forcarSaida = false) {
  garantirEstado();
  if (saidaForcadaAtiva()) forcarSaida = true;
  const j = E.j, c = meuClube(), efFin = efeitosFinanceiros();
  const nota = E.parcial?.nota || 6.0, p = chanceDeJogar();
  const m = { livre: false, meio: true, forcada: !!E.saidaForcada, renovacao: null, propostas: [], emprestimos: [], p };

  const ambicao = limitar((nota - 6.6) * 2.4, -2, 3.5);
  let qtd;
  if (forcarSaida) {
    qtd = 3 + Math.floor(rnd() * 2) + (nota >= 7 ? 1 : 0) + efFin.propostas;
  } else {
    const base = (nota >= 7.2 ? 1 : 0) + (nota >= 6.7 && rnd() < 0.65 ? 1 : 0) + (E.rep.mid >= 60 && rnd() < 0.5 ? 1 : 0)
      + (E.mod.querSair ? 2 : 0) + (rnd() < 0.45 ? 1 : 0) + efFin.propostas;
    qtd = limitar(base, 0, 4);
  }

  if (qtd > 0) {
    const compativeis = Object.values(E.clubes).filter(x => clubeCompativelMercado(x, c, j, { forcarSaida }));
    let alvo = compativeis.filter(x => x.f >= j.ovr - (forcarSaida ? 8 : 6) && x.f <= j.ovr + (forcarSaida ? 2 : 1.5) + Math.max(0, ambicao));
    if (alvo.length < Math.max(5, qtd)) {
      alvo = [...compativeis].sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 14);
    }
    if (alvo.length < 3) {
      alvo = Object.values(E.clubes).filter(x => x.id !== c.id).sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 14);
    }
    const nacJog = nacionalidadeJogador();
    const peso = x => Math.exp((x.f - j.ovr) * (0.14 + ambicao * 0.04)) * (x.pais === c.pais ? 3.2 : 1) * (x.pais === nacJog ? 1.5 : 1)
      * (j.idade >= 31 && ['ARA', 'EUA'].includes(x.pais) ? 3.5 : 1);
    m.propostas = sorteiaVarios(alvo, qtd, peso).map(x => enriquecerOferta({
      tipo: 'transferencia', clube: x.id, anos: j.idade >= 34 ? 1 : j.idade >= 31 ? 2 : 3 + Math.floor(rnd() * 3),
      sal: Math.round(Math.max(salarioEm(x), x.f >= c.f ? Math.round(E.contrato.sal * 1.08) : 0) * (1 + efFin.salOferta)),
      taxa: arredondar(valorDeMercado() * (0.85 + rnd() * 0.5)), p: chanceDeJogar(x)
    }));
  }

  // Proposta milionária surpresa da Arábia Saudita no auge também pode chegar na janela do meio
  const ofertaArabe = criarOfertaArabeMilionaria(c, j, efFin, false, m.propostas);
  if (ofertaArabe) {
    m.propostas = m.propostas.filter(o => o.clube !== ofertaArabe.clube);
    m.propostas.unshift(ofertaArabe);
  }

  if (forcarSaida || p < 0.45) {
    const compEmp = Object.values(E.clubes).filter(x => clubeCompativelMercado(x, c, j, { emprestimo: true, forcarSaida }));
    const cabe = compEmp.filter(x => x.f >= j.ovr - 5 && x.f <= j.ovr + 1.5);
    const lista = cabe.length >= 3 ? cabe : (compEmp.length ? compEmp : Object.values(E.clubes).filter(x => x.id !== c.id)).sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 10);
    const qtdEmp = forcarSaida ? 3 : 2;
    m.emprestimos = sorteiaVarios(lista, qtdEmp, x => x.pais === c.pais ? 5 : 1).map(x => enriquecerOferta({
      tipo: 'emprestimo', clube: x.id, anos: 1, sal: E.contrato.sal, p: chanceDeJogar(x)
    }));
  }

  E.ofertas = m;
  return m;
}

function ficarMeio() {
  E.metade = 2;
  E.ofertas = null;
  E.fase = 'temporada';
  salvarEstado();
}

function pedirSaidaMeio() {
  if (!E.parcial || E.parcial.pediuSaida) return E.ofertas;
  mexer('tec', -6);
  mexer('vest', -4);
  E.parcial.pediuSaida = true;
  const m = gerarMercadoMeio(true);
  const np = m.propostas.length, ne = m.emprestimos.length;
  if (np && ne) {
    E.parcial.saidaMsg = `O pedido gerou atrito no CT, mas a diretoria liberou seu empresário: chegaram ${np} ${np === 1 ? 'proposta definitiva' : 'propostas definitivas'} e ${ne} ${ne === 1 ? 'opção de empréstimo' : 'opções de empréstimo'}.`;
  } else if (np) {
    E.parcial.saidaMsg = `A diretoria não gostou da pressão, mas aceitou negociar: ${np} ${np === 1 ? 'clube enviou proposta' : 'clubes enviaram propostas'}.`;
  } else if (ne) {
    E.parcial.saidaMsg = `O clube só aceitou liberar você por empréstimo nesta janela: ${ne} ${ne === 1 ? 'clube apareceu interessado' : 'clubes apareceram interessados'}.`;
  } else {
    E.parcial.saidaMsg = 'A diretoria liberou você para ouvir propostas, mas nenhum clube apresentou oferta neste meio de temporada.';
  }
  salvarEstado();
  return m;
}

function aceitar(o) {
  const emMeio = E.fase === 'meio';
  if (emMeio) {
    E.ultimoClube = E.clube;
    if (o.tipo === 'emprestimo') {
      E.dono = E.dono || E.clube;
      E.clube = o.clube;
    } else {
      if (o.tipo !== 'renovacao') delete E.mod.querSair;
      E.clube = o.clube; E.dono = null; E.contrato = { anos: o.anos, sal: o.sal };
    }
    if (o.tipo === 'transferencia' || o.tipo === 'emprestimo') {
      E.rep.vest = 48 + (E.rep.vest - 50) * 0.3; E.rep.tec = 52 + (E.rep.tec - 50) * 0.25;
    }
    if (E.parcial) {
      E.parcial.transferido = true;
      E.parcial.clubeNovo = E.clube;
      E.parcial.clubeNovoNome = clube(E.clube).nome;
      E.parcial.salSem2 = E.contrato.sal;
    }
    E.ofertas = null; E.metade = 2; E.fase = 'temporada';
    salvarEstado();
    return;
  }

  if (o.tipo === 'emprestimo') { E.dono = E.clube; E.clube = o.clube; }
  else { if (o.tipo !== 'renovacao') delete E.mod.querSair; E.clube = o.clube; E.dono = null; E.contrato = { anos: o.anos, sal: o.sal }; }
  if (o.tipo === 'transferencia' && E.hist.length) E.hist[E.hist.length - 1].saida = { para: clube(o.clube).nome, taxa: o.taxa };
  if (o.tipo === 'transferencia' || o.tipo === 'emprestimo') { // vestiário e técnico novos: quase recomeça do zero
    E.rep.vest = 48 + (E.rep.vest - 50) * 0.3; E.rep.tec = 52 + (E.rep.tec - 50) * 0.25;
  }
  E.ofertas = null; E.metade = 1; E.parcial = null; E.fase = 'temporada';
}
// pedir mais dinheiro: o clube melhora a proposta ou desiste
function negociar(i) {
  const lista = Array.isArray(E.ofertas) ? E.ofertas : E.ofertas?.propostas;
  if (!lista || !lista[i]) return null;
  const o = lista[i], efFin = efeitosFinanceiros(); o.negociou = true;
  if (rnd() < limitar(0.5 + (E.rep.mid - 40) * 0.006 + (E.j.ovr - clube(o.clube).f) * 0.03 + efFin.negociar, 0.15, 0.92)) { o.sal = Math.round(o.sal * (1.15 + rnd() * 0.25)); return o; }
  lista.splice(i, 1); return null;
}
function ficar() { E.ofertas = null; E.metade = 1; E.parcial = null; E.fase = 'temporada'; }

function pedirAumento() {
  const nota = E.hist[E.hist.length - 1].nota || 5.5, efFin = efeitosFinanceiros();
  E.pediuAumento = true;
  if (rnd() < limitar(0.35 + (nota - 6.9) * 0.55 + (E.j.ovr - meuClube().f) * 0.05 + efFin.negociar * 0.7, 0.05, 0.94)) {
    const novo = Math.max(Math.round(E.contrato.sal * (1.15 + rnd() * 0.3)), Math.round(salarioEm(meuClube()) * 0.95));
    E.contrato.sal = novo; return { ok: true, sal: novo };
  }
  mexer('tec', -8);
  return { ok: false };
}

// ---------- reputação ----------
const mexer = (k, v) => { E.rep[k] = limitar(E.rep[k] + v, 0, 100); };
function mudarReputacao(reg, nota) {
  const n = nota || 6, tit = reg.titulos.length, alvoMidia = 18 + (meuClube().f - 55) * 1.2, efFin = efeitosFinanceiros();
  mexer('tec', limitar((n - 6.75) * 14, -10, 12) + (50 - E.rep.tec) * 0.1 + efFin.tec);
  mexer('mid', limitar((n - 6.8) * 10, -8, 10) + Math.min(10, tit * 1.6) + (reg.sel.convocado ? 3 : 0) + (alvoMidia - E.rep.mid) * 0.15 + efFin.mid);
  mexer('vest', Math.min(8, tit * 1.5) + limitar((n - 6.8) * 4, -4, 4) + (50 - E.rep.vest) * 0.1 + efFin.vest);
}

// quem aceita dinheiro sujo pode ser descoberto, no mesmo ano ou depois
function investigar(reg) {
  const j = E.j; if (!j.sujeira) return;
  if (rnd() < Math.min(0.5, j.sujeira * 0.085)) {
    j.pego++;
    const multa = Math.round(Math.min(j.fortuna, E.contrato.sal * 10)); j.fortuna -= multa;
    let cassado = 0;
    if (E.mod.juiz) { const nomes = reg.titulos.filter(t => !t.ind); cassado = nomes.length; E.titulos = E.titulos.filter(t => !nomes.includes(t)); reg.titulos = reg.titulos.filter(t => t.ind); }
    if (j.pego >= 3 || j.sujeira >= 7) {
      E.banido = true;
      const textoBan = 'A investigação comprovou seu envolvimento em esquemas fora das regras. Você foi banido definitivamente do futebol.';
      const fimBan = {
        tipo: 'banido',
        titulo: 'Banido do futebol',
        nomeReal: 'Banimento definitivo por fraude esportiva',
        motivo: 'Envolvimento comprovado em esquemas irregulares investigados pela entidade esportiva.',
        desfecho: 'Banimento permanente do futebol profissional.',
        texto: textoBan,
        descricao: textoBan,
        falecido: false,
        fatal: false,
        encerraCarreira: true
      };
      E.fimMotivo = fimBan;
      E.motivoFim = fimBan;
      E.encerradoPor = fimBan;
    } else E.proxMod = { fora: 0.6 };
    mexer('mid', -40); mexer('tec', -25); mexer('vest', -20); j.sujeira = 0;
    reg.escandalo = { multa, cassado, banido: E.banido };
  } else j.sujeira *= 0.75;
}

// ---------- decisões durante a temporada ----------
function sortearDecisoes() {
  garantirEstado();
  const qtd = rnd() < 0.65 ? 2 : 1;
  const elegiveis = EVENTOS.filter(e => !e.raro && (!e.se || e.se()));
  const naoVistos = elegiveis.filter(e => !E.vistos.includes(e.id));
  const pool = naoVistos.length >= qtd ? naoVistos : elegiveis;
  const ids = sorteiaVarios(pool, Math.min(qtd, pool.length), e => e.peso || 1).map(e => e.id);

  // Evento raro do protocolo médico experimental (~3% por temporada elegível = ~1.55% por semestre)
  const evRaro = EVENTOS.find(e => e.id === 'protocolo-medico-experimental');
  if (evRaro && (!evRaro.se || evRaro.se()) && !E.vistos.includes(evRaro.id) && rnd() < 0.0155) {
    if (ids.length >= qtd) ids[ids.length - 1] = evRaro.id;
    else ids.push(evRaro.id);
  }

  if (ids.includes('piramide')) gerarColegaPiramide();

  E.decisoes = ids; E.totalDecisoes = ids.length; E.resposta = null;
  E.vistos = [...E.vistos, ...ids].slice(-60); E.fase = 'decisao';
}
// colega que oferece o esquema de pirâmide: quase sempre alguém respeitado no grupo
function gerarColegaPiramide() {
  const c = meuClube();
  const nome = typeof gerarNomeRegenParaPais === 'function' ? gerarNomeRegenParaPais(c.pais, E.ano) : 'Um companheiro';
  const confiavel = rnd() < 0.8;
  const papel = sorteia(confiavel
    ? ['Capitão', 'Veterano do elenco', 'Ídolo da torcida', 'Titular absoluto', 'Líder do vestiário']
    : ['Reserva', 'Contratação recente', 'Jogador emprestado', 'Titular contestado']);
  const confianca = confiavel ? 75 + Math.floor(rnd() * 22) : 25 + Math.floor(rnd() * 25);
  const status = confiavel
    ? sorteia(['Muito confiável', 'Referência do grupo', 'Querido por todos'])
    : sorteia(['Pouco confiável', 'Visto com desconfiança', 'Ainda sem a confiança do grupo']);
  E.piramide = { nome, papel, confiavel, confianca, status };
}
const preencherColega = txt => (typeof txt === 'string' ? txt.replace(/{colega}/g, E.piramide?.nome || 'seu companheiro') : txt);
const decisaoAtual = () => EVENTOS.find(e => e.id === E.decisoes[0]);

function decidir(i) {
  garantirEstado();
  const evAtual = decisaoAtual(), op = evAtual.op[i], j = E.j, antes = { ...E.rep }, dinheiro = j.fortuna, forca = j.ovr;
  let res = op;
  if (op.sorte) { let x = rnd(); res = op.sorte.find(s => (x -= s.p) <= 0) || op.sorte[op.sorte.length - 1]; }
  const ef = res.ef || {};
  ['vest', 'tec', 'mid'].forEach(k => mexer(k, ef[k] || 0));
  if (ef.ovrTravado99) {
    j.ovrTravado99 = true;
    j.protocolo99Ano = E.ano;
    j.protocolo99Metade = E.metade || 1;
    j.ovr = 99;
    j.pot = Math.max(j.pot || 99, 99);
  }
  if (ef.ovrPara != null) {
    const teto = (j.ovrTravado99 || ef.ovrPara >= 99) ? 99 : 98;
    j.ovr = limitar(Math.max(j.ovr, ef.ovrPara), 40, teto);
    if (j.pot < j.ovr) j.pot = limitar(j.ovr, 55, teto);
  }
  if (j.ovrTravado99) {
    j.ovr = 99;
    j.pot = Math.max(j.pot || 99, 99);
  } else {
    j.ovr = limitar(j.ovr + (ef.ovr || 0), 40, 98);
    j.pot = limitar(j.pot + (ef.pot || 0), 55, 98);
  }
  j.forma = limitar(j.forma + (ef.forma || 0), -0.8, 0.8); j.lesao += ef.lesao || 0; j.sujeira += ef.sujo || 0;
  // flagrado na hora (eventos de corrupção): conta para o banimento em investigar()
  if (ef.pego) j.pego = (j.pego || 0) + ef.pego;
  j.fortuna = Math.max(0, j.fortuna + (ef.sal || 0) * E.contrato.sal);
  if (ef.remedioUsado) E.remedioUsado = true;

  let perdaInfo = null;
  if (ef.perdeTudo) {
    perdaInfo = aplicarPerdaTotal(evAtual.t);
  } else if (ef.perdeFortunaPct) {
    perdaInfo = aplicarResgateSequestro(ef.perdeFortunaPct, evAtual.t);
  }

  let fimCarreira = null;
  if (ef.fimCarreira || ef.falecido) {
    const fc = ef.fimCarreira;
    const ehFatal = !!(ef.falecido || (typeof fc === 'object' && (fc?.falecido || fc?.fatal)) || fc === 'remedio_fatal');
    const causa = typeof fc === 'string' ? fc : (typeof fc === 'object' && fc ? (fc.causa || fc.tipo || 'doenca') : 'doenca');
    const ehRemedioFatal = fc === 'remedio_fatal';
    const textoFim = (typeof fc === 'object' && fc?.texto) ? fc.texto : res.r;
    const nomeRealFim = (typeof fc === 'object' && fc?.nomeReal)
      ? fc.nomeReal
      : (ehRemedioFatal ? 'Arritmia Ventricular Fulminante por Sobrecarga Metabólica' : evAtual.t);
    const motivoFimTxt = (typeof fc === 'object' && fc?.motivo)
      ? fc.motivo
      : (ehRemedioFatal
        ? 'Reação adversa grave ao composto metabólico experimental administrado fora dos protocolos clínicos homologados.'
        : evAtual.d || evAtual.t);
    const desfechoFim = (typeof fc === 'object' && fc?.desfecho)
      ? fc.desfecho
      : (ehFatal ? 'Parada cardiorrespiratória irreversível durante o treinamento (óbito).' : 'Encerramento definitivo da carreira profissional.');
    fimCarreira = {
      tipo: ehFatal ? 'infarto' : (typeof fc === 'object' && fc?.tipo ? fc.tipo : (typeof fc === 'string' ? fc : 'doenca')),
      causa,
      titulo: (typeof fc === 'object' && fc?.titulo) ? fc.titulo : (ehRemedioFatal ? 'Morte súbita por complicação cardíaca' : evAtual.t),
      nomeReal: nomeRealFim,
      motivo: motivoFimTxt,
      desfecho: desfechoFim,
      texto: textoFim,
      descricao: textoFim,
      falecido: ehFatal,
      fatal: ehFatal,
      encerraCarreira: true
    };
    E.fimMotivo = fimCarreira;
    E.motivoFim = fimCarreira;
    E.encerradoPor = fimCarreira;
    if (ehFatal) E.imprevistoFatal = fimCarreira;
  }

  ['jogar', 'clube', 'rende', 'fora'].forEach(k => { if (ef[k]) E.mod[k] = (E.mod[k] || 0) + ef[k]; });
  ['juiz', 'querSair'].forEach(k => { if (ef[k]) E.mod[k] = true; });
  if (ef.saidaForcada) {
    const motivo = typeof ef.saidaForcada === 'string' ? ef.saidaForcada : 'piramide';
    E.saidaForcada = { motivo, colega: motivo === 'piramide' ? (E.piramide?.nome || null) : null, clube: E.clube, ano: E.ano };
  }
  const deltaDinheiro = perdaInfo
    ? -Math.round(perdaInfo.totalPerdido != null ? perdaInfo.totalPerdido : perdaInfo.totalPago)
    : Math.round(j.fortuna - dinheiro);
  E.resposta = { t: evAtual.t, escolha: op.t, txt: preencherColega(res.r), saidaForcada: !!ef.saidaForcada, dinheiro: deltaDinheiro, ovr: +(j.ovr - forca).toFixed(1), fora: ef.fora || 0,
    perdeTudo: !!ef.perdeTudo, fimCarreira,
    rep: Object.fromEntries(['vest', 'tec', 'mid'].map(k => [k, Math.round(E.rep[k] - antes[k])])) };
  if (fimCarreira) E.decisoes = [];
  else E.decisoes.shift();
}

// ---------- resumo da carreira ----------
function totais() {
  const t = { jogos: 0, gols: 0, ass: 0, des: 0, def: 0, sg: 0 };
  E.hist.forEach(h => { for (const k in t) t[k] += h.t[k]; });
  return t;
}
function legado() {
  const peso = { copadomundo: 60, ballon: 55, thebest: 25, continental: 22, mundial: 14, liga: 11, bola: 9, chuteira: 8, copa: 5, luva: 7, estrela: 5, placa: 3, escudo: 2, medalha: 8 };
  const pico = Math.max(...E.hist.map(h => h.ovr), ovr()), t = totais();
  const resFin = resumoPatrimonial();
  const pts = soma(E.titulos, x => peso[x.forma] || 2) + Math.max(0, pico - 60) * 3 + (t.gols + t.ass) * 0.08 + E.j.jogosSel * 0.5 + resFin.pontosLegado;
  const nomes = [[620, 'Maior de todos os tempos'], [380, 'Lenda mundial'], [230, 'Craque de uma geração'], [130, 'Ídolo por onde passou'], [75, 'Jogador respeitado'], [40, 'Operário da bola'], [0, 'Sonho que ficou no terrão']];
  const baseNome = nomes.find(n => pts >= n[0])[1];
  const fm = E.fimMotivo || E.motivoFim || E.encerradoPor;
  const ehFatal = !!(fm?.falecido || fm?.fatal);
  let nome = baseNome, epilogo = 'Pendurou as chuteiras no próprio tempo.';
  if (E.banido || fm?.tipo === 'banido') {
    epilogo = fm?.texto || 'Carreira encerrada após banimento definitivo do futebol.';
  } else if (ehFatal) {
    nome = pts >= 230 ? 'Lenda eternizada em campo' : `${baseNome} · Eternizado em campo`;
    epilogo = fm.texto || 'Partiu fazendo o que mais amava dentro das quatro linhas.';
  } else if (fm?.tipo === 'infarto') {
    nome = `${baseNome} · Interrompido pelo coração`;
    epilogo = fm.texto || 'Um susto cardíaco em campo interrompeu a carreira antes da hora.';
  } else if (fm?.tipo === 'doenca') {
    nome = `${baseNome} · Aposentadoria médica`;
    epilogo = fm.texto || 'Uma doença rara encerrou a carreira precocemente.';
  }
  return {
    pts: Math.round(pts),
    nome,
    epilogo,
    motivo: fm || (E.banido ? { tipo: 'banido', titulo: 'Banido do futebol', texto: epilogo, descricao: epilogo, fatal: false, falecido: false, encerraCarreira: true } : { tipo: 'aposentou', titulo: 'Aposentadoria', texto: epilogo, descricao: epilogo, fatal: false, falecido: false, encerraCarreira: true }),
    imprevistoFatal: E.imprevistoFatal || (ehFatal ? fm : null),
    pico,
    ptsLegadoForaCampo: resFin.pontosLegado,
    marcos: resFin.marcos,
    patrimonioTotal: resFin.patrimonioTotal,
    caixa: resFin.caixa
  };
}
