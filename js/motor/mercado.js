// ===== MOTOR: MERCADO E TRANSFERÊNCIAS =====
const _tmMer = (k, fb, v) => { const r = typeof t === 'function' ? t(k, v) : k; return r !== k ? r : (v ? String(fb).replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : `{${x}}`)) : fb); };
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

function _clubeVetadoMercado(x) {
  return !!(x && typeof clubeEstaVetado === 'function' && clubeEstaVetado(x.nome));
}

function clubeCompativelMercado(x, c, j, { emprestimo = false, forcarSaida = false, livre = false } = {}) {
  if (!x || x.id === c.id || _clubeVetadoMercado(x)) return false;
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
  const arabes = Object.values(E.clubes).filter(x => x.pais === 'ARA' && x.id !== c.id && !_clubeVetadoMercado(x));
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
  const m = { livre, forcada, renovacao: null, propostas: [], emprestimos: [], exVetados: typeof listarExClubesVetados === 'function' ? listarExClubesVetados() : [], p };

  if (!forcada && E.contrato.anos <= 1 && (p > 0.3 || (j.idade <= 21 && j.ovr > c.f - 7)) && j.idade < 40)
    m.renovacao = enriquecerOferta({ tipo: 'renovacao', clube: c.id, anos: j.idade >= 33 ? 1 : 2 + Math.floor(rnd() * 3), sal: Math.round(Math.max(salarioEm(c), Math.round(E.contrato.sal * (livre || nota >= 7 ? 1.05 : 0.85))) * (1 + efFin.salOferta * 0.5)) });

  const ambicao = limitar((nota - 6.6) * 2.6, -2, 4);
  let qtd = 2 + Math.floor(rnd() * 2) + (nota >= 7 ? 1 : 0) + (E.rep.mid >= 65 ? 1 : 0) + (E.mod.querSair ? 2 : 0) + (forcada ? 2 : 0) + efFin.propostas; // sempre tem mais de um clube na mesa
  const compativeis = Object.values(E.clubes).filter(x => clubeCompativelMercado(x, c, j, { livre }));
  let alvo = compativeis.filter(x => x.f >= j.ovr - 7 && x.f <= j.ovr + 1.5 + Math.max(0, ambicao));
  if (alvo.length < 5) alvo = [...compativeis].sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 12);
  if (alvo.length < 3) alvo = Object.values(E.clubes).filter(x => x.id !== c.id && !_clubeVetadoMercado(x)).sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 12);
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
    const lista = cabe.length ? cabe : (compEmp.length ? compEmp : Object.values(E.clubes).filter(x => x.id !== c.id && !_clubeVetadoMercado(x))).sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 10);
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
  const m = { livre: false, meio: true, forcada: !!E.saidaForcada, renovacao: null, propostas: [], emprestimos: [], exVetados: typeof listarExClubesVetados === 'function' ? listarExClubesVetados() : [], p };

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
      alvo = Object.values(E.clubes).filter(x => x.id !== c.id && !_clubeVetadoMercado(x)).sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 14);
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
    const lista = cabe.length >= 3 ? cabe : (compEmp.length ? compEmp : Object.values(E.clubes).filter(x => x.id !== c.id && !_clubeVetadoMercado(x))).sort((a, b) => Math.abs(a.f - j.ovr) - Math.abs(b.f - j.ovr)).slice(0, 10);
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
    const prop = np === 1 ? _tmMer('mot.mer.prop1', '1 proposta definitiva') : _tmMer('mot.mer.propN', '{n} propostas definitivas', { n: np });
    const emp = ne === 1 ? _tmMer('mot.mer.emp1', '1 opção de empréstimo') : _tmMer('mot.mer.empN', '{n} opções de empréstimo', { n: ne });
    E.parcial.saidaMsg = _tmMer('mot.mer.saidaAmbos', 'O pedido gerou atrito no CT, mas a diretoria liberou seu empresário: chegaram {prop} e {emp}.', { prop, emp });
  } else if (np) {
    E.parcial.saidaMsg = np === 1
      ? _tmMer('mot.mer.saidaProp1', 'A diretoria não gostou da pressão, mas aceitou negociar: 1 clube enviou proposta.')
      : _tmMer('mot.mer.saidaPropN', 'A diretoria não gostou da pressão, mas aceitou negociar: {n} clubes enviaram propostas.', { n: np });
  } else if (ne) {
    E.parcial.saidaMsg = ne === 1
      ? _tmMer('mot.mer.saidaEmp1', 'O clube só aceitou liberar você por empréstimo nesta janela: 1 clube apareceu interessado.')
      : _tmMer('mot.mer.saidaEmpN', 'O clube só aceitou liberar você por empréstimo nesta janela: {n} clubes apareceram interessados.', { n: ne });
  } else {
    E.parcial.saidaMsg = _tmMer('mot.mer.saidaNenhuma', 'A diretoria liberou você para ouvir propostas, mas nenhum clube apresentou oferta neste meio de temporada.');
  }
  salvarEstado();
  return m;
}

function aceitar(o) {
  if (o && o.tipo !== 'renovacao' && _clubeVetadoMercado(clube(o.clube))) return false;
  const emMeio = E.fase === 'meio';
  const clubeAntes = E.clube ? clube(E.clube)?.nome : null;
  const idAntes = E.clube;
  const trocarCamisa = () => { if ((o.tipo === 'transferencia' || o.tipo === 'emprestimo') && E.clube !== idAntes && typeof resetarCamisaNovoClube === 'function') resetarCamisaNovoClube(E); };
  if (o.tipo === 'renovacao' && clubeAntes && typeof bonusFidelidadeIdolatria === 'function') bonusFidelidadeIdolatria(clubeAntes);
  if ((o.tipo === 'transferencia' || o.tipo === 'emprestimo') && clubeAntes && o.clube !== E.clube && typeof registrarExClube === 'function') registrarExClube(clubeAntes);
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
    trocarCamisa();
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
  trocarCamisa();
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
