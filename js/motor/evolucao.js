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
  if (j.pot > j.ovr) j.ovr += (j.pot - j.ovr) * taxa * (0.3 + 0.9 * jogou) * limitar(normal(1, 0.35), 0.1, 2) * (j.foco === 'tecnica' ? 1.2 : 1) * (1 + efFin.evolucao);
  const queda = i - (g ? 34 : 30);
  if (queda > 0) j.ovr -= limitar((0.35 + queda * 0.33) * limitar(normal(1, 0.3), 0.3, 1.8) * (j.foco === 'fisico' ? 0.65 : 1) * Math.max(0.4, 1 + efFin.queda), 0, 5);
  j.ovr = limitar(j.ovr, 40, 98);
  j.forma = limitar(normal((nota ? (nota - 6.9) * 0.3 : -0.1) + efFin.forma * 0.6, 0.32), -0.8, 0.8);
  j.lesao = Math.max(0, j.lesao * 0.5);
}

function moverDivisoes(tabelas, meuId, titulosClubesAno = []) {
  let mov = null;
  const promovidos = new Set();
  const rebaixados = new Set();
  for (const pais in PAISES) {
    const p = PAISES[pais];
    for (let d = 0; d + 1 < p.ligas.length; d++) {
      const n = Math.min(p.sobe, Math.floor(p.ligas[d + 1].clubes.length / 3));
      const caem = tabelas[pais + d].slice(-n).map(l => l.id), sobem = tabelas[pais + (d + 1)].slice(0, n).map(l => l.id);
      caem.forEach(id => { clube(id).div = d + 1; clube(id).f -= 1.2; rebaixados.add(id); });
      sobem.forEach(id => { clube(id).div = d; clube(id).f += 1.6; promovidos.add(id); });
      if (caem.includes(meuId)) mov = 'Rebaixado'; if (sobem.includes(meuId)) mov = 'Promovido';
    }
  }

  // Atualiza títulos recentes (últimos 3 anos) e reputação dinâmica de todos os clubes
  const ganhoRep = {};
  for (const tc of titulosClubesAno) {
    const cl = E.clubes[tc.id];
    if (!cl) continue;
    registrarTituloClube(cl, E.ano, tc.nome, tc.tipo);
    ganhoRep[tc.id] = (ganhoRep[tc.id] || 0) + (tc.pesoRep || 3);
  }

  const anoCorte = E.ano - 3;
  for (const c of Object.values(E.clubes)) {
    // clubes oscilam com o tempo, mas tendem a voltar pro tamanho histórico
    c.f = limitar(c.f + (c.base - c.f) * 0.18 + normal(0, 0.8), 48, 91);
    if (!Array.isArray(c.titulosRecentes)) c.titulosRecentes = [];
    c.titulosRecentes = c.titulosRecentes.filter(t => t && t.ano >= anoCorte);

    if (typeof c.rep !== 'number') c.rep = repBaseClube(c);
    const baseAlvo = repBaseClube(c);
    let delta = Math.min(12, ganhoRep[c.id] || 0);
    if (promovidos.has(c.id)) delta += 2;
    if (rebaixados.has(c.id)) delta -= 3;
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
  return mov;
}

// ---------- fim do ano: contrato, empréstimo, mercado ----------
function fecharAno(reg) {
  E.contrato.anos--;
  reg.voltou = null;
  E.ultimoClube = null;
  if (E.dono) { reg.voltou = clube(E.dono).nome; E.ultimoClube = E.clube; E.clube = E.dono; E.dono = null; }
  E.j.idade++; E.ano++;
  E.pediuAumento = false;
  E.mod = E.proxMod || {}; E.proxMod = null;
  E.fase = 'resultado';
}
