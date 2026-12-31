// ===== MOTOR: EVOLUÇÃO, DIVISÕES E FIM DO ANO =====
// ---------- evolução ----------
function evoluir(jogou, nota) {
  const j = E.j, i = j.idade, g = ehGoleiro(), efFin = efeitosFinanceiros();
  if (j.ovrTravado99) {
    j.ovr = 99;
    j.pot = Math.max(j.pot || 99, 99);
    j.forma = limitar(normal((nota ? (nota - 6.9) * 0.3 : 0.1) + efFin.forma * 0.6, 0.25), -0.4, 0.8);
    j.lesao = Math.max(0, j.lesao * 0.5);
    return;
  }
  // jogar bem empurra o teto pra cima, mas perto do topo cada ponto custa mais
  const empurrao = (nota ? limitar((nota - 6.85) * 0.8, -0.8, 0.8) : -0.6) + normal(0, 0.9);
  if (i <= 29) j.pot = limitar(j.pot + empurrao * (empurrao > 0 ? limitar((97 - j.pot) / 16, 0.05, 1) : 1), 55, 97);
  const taxa = i <= 18 ? 0.27 : i <= 21 ? 0.22 : i <= 24 ? 0.17 : i <= 27 ? 0.11 : i <= (g ? 33 : 29) ? 0.05 : 0;
  const multEst = j.estilo === 'vidro' ? 1.15 : 1;
  if (j.pot > j.ovr) j.ovr += (j.pot - j.ovr) * taxa * multEst * (0.3 + 0.9 * jogou) * limitar(normal(1, 0.35), 0.1, 2) * (j.foco === 'tecnica' ? 1.2 : 1) * (1 + efFin.evolucao);
  const queda = i - (g ? 34 : 30);
  if (queda > 0) j.ovr -= limitar((0.35 + queda * 0.33) * limitar(normal(1, 0.3), 0.3, 1.8) * (j.foco === 'fisico' ? 0.65 : 1) * Math.max(0.4, 1 + efFin.queda), 0, 5);
  j.ovr = limitar(j.ovr, 40, 98);
  j.forma = limitar(normal((nota ? (nota - 6.9) * 0.3 : -0.1) + efFin.forma * 0.6, 0.32), -0.8, 0.8);
  j.lesao = Math.max(0, j.lesao * 0.5);
}

function anosSeguidosNoClube(nomeClube) {
  let anos = 1;
  for (let i = E.hist.length - 1; i >= 0; i--) {
    if (E.hist[i]?.clube === nomeClube) anos++;
    else break;
  }
  return anos;
}

function moverDivisoes(tabelas, meuId, titulosClubesAno = [], ctxProjeto = null) {
  let mov = null;
  const promovidos = new Set();
  const rebaixados = new Set();
  for (const pais in PAISES) {
    const p = PAISES[pais];
    for (let d = 0; d + 1 < p.ligas.length; d++) {
      const n = Math.min(p.sobe, Math.floor(p.ligas[d + 1].clubes.length / 3));
      const caem = tabelas[pais + d].slice(-n).map(l => l.id), sobem = tabelas[pais + (d + 1)].slice(0, n).map(l => l.id);
      caem.forEach(id => { clube(id).div = d + 1; clube(id).f -= 1.2; clube(id).base = limitar(clube(id).base - 0.5, 48, 88); rebaixados.add(id); });
      sobem.forEach(id => { clube(id).div = d; clube(id).f += 1.6; clube(id).base = limitar(clube(id).base + 0.8, 48, 86); promovidos.add(id); });
      if (caem.includes(meuId)) mov = 'Rebaixado'; if (sobem.includes(meuId)) mov = 'Promovido';
    }
  }

  // Atualiza títulos recentes (últimos 3 anos) e reputação dinâmica de todos os clubes
  const ganhoRep = {};
  const titulosPorClube = {};
  for (const tc of titulosClubesAno) {
    const cl = E.clubes[tc.id];
    if (!cl) continue;
    registrarTituloClube(cl, E.ano, tc.nome, tc.tipo);
    ganhoRep[tc.id] = (ganhoRep[tc.id] || 0) + (tc.pesoRep || 3);
    titulosPorClube[tc.id] = (titulosPorClube[tc.id] || 0) + 1;
  }

  // Evolução do projeto do clube do jogador: quanto mais você fica, joga bem, sobe e conquista títulos,
  // mais o clube investe, contrata melhores jogadores e consolida um novo patamar histórico (base).
  let evolucaoClube = null;
  const meu = E.clubes[meuId];
  if (meu && ctxProjeto && !E.dono && !rebaixados.has(meuId)) {
    const antes = Math.round(meu.f);
    const anos = anosSeguidosNoClube(meu.nome);
    const tetoBase = PAISES[meu.pais]?.conf === 'UEFA' ? 87 : 83;
    const tetoF = PAISES[meu.pais]?.conf === 'UEFA' ? 89 : 84;
    const subiu = promovidos.has(meuId);
    const titulosColetivos = (ctxProjeto.titulosColetivos || 0) + (titulosPorClube[meuId] || 0);
    const difOvr = Math.max(0, E.j.ovr - meu.f);
    const atuou = (ctxProjeto.jogouAno || 0) >= 0.4;
    const nota = ctxProjeto.nota || 6.5;

    let ganhoBase = 0;
    let ganhoF = 0;
    if (atuou && nota >= 6.75 && difOvr > 0) {
      const fatorNota = limitar((nota - 6.4) / 0.95, 0.35, 1.35);
      const fatorFidelidade = 1 + Math.min(0.45, Math.max(0, anos - 1) * 0.1);
      const impulso = limitar(difOvr * 0.13, 0, 2.1) * fatorNota * fatorFidelidade;
      ganhoBase += impulso * 0.82;
      ganhoF += impulso;
    }
    if (subiu) { ganhoBase += 1.4; ganhoF += 1.2; }
    if (titulosColetivos > 0) {
      const bonusTit = Math.min(1.8, titulosColetivos * 0.75);
      ganhoBase += bonusTit * 0.85;
      ganhoF += bonusTit;
    }
    if (meu.div === 0 && ctxProjeto.vagaConti) { ganhoBase += 0.5; ganhoF += 0.5; }
    if (anos >= 2 && atuou && nota >= 6.9) { ganhoBase += Math.min(0.6, (anos - 1) * 0.15); }
    if (E.j.estilo === 'lider' && atuou) { ganhoBase += 0.3; ganhoF += 0.35; }

    const capBase = subiu || titulosColetivos > 0 ? 4.2 : 2.8;
    const capF = subiu || titulosColetivos > 0 ? 4.6 : 3.2;
    ganhoBase = Math.min(capBase, ganhoBase);
    ganhoF = Math.min(capF, ganhoF);

    if (ganhoBase > 0.15 || ganhoF > 0.15) {
      meu.base = limitar(meu.base + ganhoBase, 48, tetoBase);
      meu.f = limitar(meu.f + ganhoF, 48, tetoF);
      const depois = Math.round(meu.f);
      if (depois > antes || ganhoBase >= 0.8) {
        evolucaoClube = { antes, depois: Math.max(depois, antes), delta: depois - antes, anos, subiu, titulos: titulosColetivos };
      }
    }
  }

  const anoCorte = E.ano - 3;
  for (const c of Object.values(E.clubes)) {
    if (ganhoRep[c.id] && c.id !== meuId) {
      c.base = limitar(c.base + Math.min(1.0, ganhoRep[c.id] * 0.1), 48, 89);
    }
    // clubes oscilam com o tempo, mas tendem a voltar pro tamanho histórico (que agora pode evoluir)
    const puxao = c.id === meuId && evolucaoClube ? 0.08 : 0.18;
    c.f = limitar(c.f + (c.base - c.f) * puxao + normal(0, c.id === meuId && evolucaoClube ? 0.45 : 0.8), 48, 91);
    if (!Array.isArray(c.titulosRecentes)) c.titulosRecentes = [];
    c.titulosRecentes = c.titulosRecentes.filter(t => t && t.ano >= anoCorte);

    if (typeof c.rep !== 'number') c.rep = repBaseClube(c);
    const baseAlvo = repBaseClube(c);
    let delta = Math.min(12, ganhoRep[c.id] || 0);
    if (promovidos.has(c.id)) delta += 2;
    if (rebaixados.has(c.id)) delta -= 3;
    if (c.id === meuId && evolucaoClube) delta += Math.min(4, Math.max(1, evolucaoClube.delta));
    if (!ganhoRep[c.id]) {
      // leve regressão natural quando passa o ano sem títulos
      if (c.rep > baseAlvo) delta -= Math.max(1, Math.round((c.rep - baseAlvo) * 0.25));
      else if (c.rep < baseAlvo - 1) delta += Math.max(1, Math.round((baseAlvo - c.rep) * 0.2));
      else if (c.rep === baseAlvo && !promovidos.has(c.id) && rnd() < 0.25) delta -= 1;
    }
    const piso = Math.max(15, baseAlvo - 16);
    const teto = Math.min(99, baseAlvo + 16);
    c.rep = Math.round(limitar(c.rep + delta, piso, teto));
  }
  if (evolucaoClube && meu) {
    evolucaoClube.depois = Math.round(meu.f);
    evolucaoClube.delta = evolucaoClube.depois - evolucaoClube.antes;
  }
  return { mov, evolucaoClube };
}

// ---------- fim do ano: contrato, empréstimo, mercado ----------
function fecharAno(reg) {
  E.contrato.anos--;
  reg.voltou = null;
  E.ultimoClube = null;
  if (E.dono) {
    reg.voltou = clube(E.dono).nome; E.ultimoClube = E.clube; E.clube = E.dono; E.dono = null;
    if (typeof resetarCamisaNovoClube === 'function') resetarCamisaNovoClube(E);
  }
  E.j.idade++; E.ano++;
  if (typeof atualizarAposentadoriasEstrelas === 'function') atualizarAposentadoriasEstrelas(E.ano);
  if (typeof evoluirElencosMundo === 'function') evoluirElencosMundo(E.ano);
  E.pediuAumento = false;
  E.mod = E.proxMod || {}; E.proxMod = null;
  E.fase = 'resultado';
}
