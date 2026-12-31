// ===== MOTOR: DÍVIDAS E AGIOTA =====
const _tmDiv = (k, fb, v) => { const r = typeof t === 'function' ? t(k, v) : k; return r !== k ? r : (v ? String(fb).replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : `{${x}}`)) : fb); };
// Caixa negativo (E.j.fortuna < 0) é dívida com o banco: juros uma vez por ano e bens penhorados.
// E.fin.agiota é o empréstimo por fora: { nome, papel, jeito, deve, fase, desde, sorteio }.
// fase 1 = cobrança, 2 = ameaça, 3 = ultimato. As histórias ficam em dados/eventos-agiota.js.

const JUROS_BANCO_ANO = 0.15;
const JUROS_AGIOTA_SEMESTRE = 0.3;
const semestreAtual = () => E.ano * 2 + (E.metade || 1) - 1;
const semestreReferenciaAgiota = () => semestreAtual() + (E?.fase === 'meio' ? 1 : 0);
const dividaBanco = () => Math.max(0, -Math.round(E?.j?.fortuna || 0));
const agiotaAtivo = () => E?.fin?.agiota || null;

// vende o que tiver, do mais valioso ao mais barato, até o caixa chegar ao alvo
function venderBensAte(alvo) {
  const fin = garantirFinancas(), vendidos = [];
  let total = 0;
  const lista = CATALOGO_FINANCAS.filter(it => it.vendavel && fin.itens[it.id] > 0).sort((a, b) => valorVendaItem(b) - valorVendaItem(a));
  for (const it of lista) {
    while (E.j.fortuna < alvo && fin.itens[it.id] > 0) {
      const v = valorVendaItem(it);
      if (v <= 0) break;
      if (--fin.itens[it.id] <= 0) delete fin.itens[it.id];
      E.j.fortuna = Math.round(E.j.fortuna + v);
      total += v; vendidos.push(it.nome);
    }
  }
  return { total, vendidos };
}
const valorDosBens = () => { const p = resumoPatrimonial(); return p.bens + p.investimentos; };

// prejuízo de esquema: leva o caixa, depois os bens, e o que faltar vira dívida
function cobrarPrejuizo(valor) {
  E.j.fortuna = Math.round(E.j.fortuna - valor);
  if (E.j.fortuna >= 0) return;
  const { total, vendidos } = venderBensAte(0);
  if (total) garantirFinancas().alertasPendentes.push(_tmDiv('mot.div.vendidosPressas', 'Bens vendidos às pressas para cobrir o prejuízo: {bens} ({valor}).', { bens: vendidos.join(', '), valor: fmtReaisMotor(total) }));
}

// fim de ano: juros sobre o que você deve e penhora do que ainda tiver
function fecharDividaAnual(alertas) {
  if (E.j.fortuna >= 0) return 0;
  const { total, vendidos } = venderBensAte(0);
  if (total) alertas.push(_tmDiv('mot.div.penhorou', 'O banco penhorou {bens} para abater a sua dívida ({valor}).', { bens: vendidos.join(', '), valor: fmtReaisMotor(total) }));
  if (E.j.fortuna < 0) alertas.push(_tmDiv('mot.div.devendoBanco', 'Você fechou o ano devendo {valor} ao banco.', { valor: fmtReaisMotor(dividaBanco()) }));
  return total;
}

// ---------- agiota ----------
function contatoAgiota() {
  const fin = garantirFinancas();
  if (!fin.contatoAgiota) fin.contatoAgiota = { nome: gerarNomeRegenParaPais(meuClube().pais, E.ano), ...sorteia(PERFIS_AGIOTA) };
  return fin.contatoAgiota;
}
const valorEmprestimo = () => arredondar(dividaBanco() * 1.1 + 1000);
function pegarComAgiota(valor) {
  const fin = garantirFinancas(), v = Math.round(Number(valor) || 0);
  if (fin.agiota || !(v > 0)) return false;
  fin.agiota = { ...contatoAgiota(), valor: v, deve: v, juros: 0, pago: 0, fase: 1, desde: semestreReferenciaAgiota(), sorteio: null };
  E.j.fortuna = Math.round((E.j.fortuna || 0) + v);
  if (typeof limparDecisoesInvalidas === 'function') limparDecisoesInvalidas();
  return true;
}
function encerrarAgiota() {
  const fin = garantirFinancas();
  fin.agiota = null; fin.contatoAgiota = null;
  if (typeof limparDecisoesInvalidas === 'function') limparDecisoesInvalidas();
}
function pagarAgiota(valor) {
  const ag = agiotaAtivo(), pedido = Math.round(Number(valor) || 0);
  if (!ag || !(pedido > 0)) return 0;
  ag.deve = Math.max(0, Math.round(ag.deve || 0));
  const v = Math.min(pedido, ag.deve, Math.max(0, Math.floor(E.j.fortuna || 0)));
  if (!(v > 0)) return 0;
  E.j.fortuna = Math.round(E.j.fortuna - v);
  ag.deve = Math.max(0, ag.deve - v);
  if (ag.juros > ag.deve) ag.juros = ag.deve;
  ag.pago = Math.round(ag.pago || 0) + v;
  if (ag.deve <= 0) encerrarAgiota();
  return v;
}
function quitarAgiota() {
  const ag = agiotaAtivo();
  if (!ag) return false;
  const deve = Math.max(0, Math.round(ag.deve || 0));
  if (!(deve > 0)) { encerrarAgiota(); return true; }
  if (Math.floor(E.j.fortuna || 0) < deve) return false;
  return pagarAgiota(deve) >= deve && !agiotaAtivo();
}

// vende bens do mais valioso ao mais barato e entrega direto ao agiota (sem caixa negativo do banco engolir o valor)
function liquidarBensParaAgiota() {
  const ag = agiotaAtivo();
  if (!ag) return { pago: 0, pagoBens: 0, pagoCaixa: 0, vendidos: [] };
  const fin = garantirFinancas();
  ag.deve = Math.max(0, Math.round(ag.deve || 0));
  const caixaDisp = Math.max(0, Math.floor(E.j.fortuna || 0));
  const falta = Math.max(0, ag.deve - caixaDisp);
  const lista = CATALOGO_FINANCAS.filter(it => it.vendavel && fin.itens[it.id] > 0).sort((a, b) => valorVendaItem(b) - valorVendaItem(a));
  let arrecadado = 0;
  const vendidos = [];
  for (const it of lista) {
    while (arrecadado < falta && fin.itens[it.id] > 0) {
      const v = valorVendaItem(it);
      if (v <= 0) break;
      if (--fin.itens[it.id] <= 0) delete fin.itens[it.id];
      arrecadado += v; vendidos.push(it.nome);
    }
  }
  const pagoBens = Math.min(arrecadado, ag.deve);
  ag.deve = Math.max(0, ag.deve - pagoBens);
  if (ag.juros > ag.deve) ag.juros = ag.deve;
  ag.pago = Math.round(ag.pago || 0) + pagoBens;
  if (arrecadado > pagoBens) E.j.fortuna = Math.round((E.j.fortuna || 0) + (arrecadado - pagoBens));
  let pagoCaixa = 0;
  if (ag.deve > 0 && E.j.fortuna > 0) pagoCaixa = pagarAgiota(ag.deve);
  else if (ag.deve <= 0) encerrarAgiota();
  return { pago: pagoBens + pagoCaixa, pagoBens, pagoCaixa, vendidos };
}

// efeitos "agiota" das decisões
function aplicarAgiota(x) {
  const fin = garantirFinancas();
  if (x.pegar) pegarComAgiota(x.pegar);
  if (x.lucro) E.j.fortuna = Math.round((E.j.fortuna || 0) + x.lucro);
  if (x.perdoaBanco && E.j.fortuna < 0) E.j.fortuna = Math.round(E.j.fortuna * (1 - x.perdoaBanco));
  const ag = fin.agiota;
  if (!ag) return null;
  const res = { pago: 0, quitou: false, saldoRestante: ag.deve };
  if (x.luto) fin.luto = [...(fin.luto || []), { ano: E.ano, quem: ag.sorteio.parente.quem, nome: ag.sorteio.parente.nome, papel: ag.sorteio.parente.id }];
  if (x.fase) ag.fase = limitar(ag.fase + x.fase, 1, 3);
  if (x.abate) {
    const antes = Math.max(0, Math.round(ag.deve || 0));
    ag.deve = Math.max(0, Math.round(antes * (1 - x.abate)));
    if (ag.juros > ag.deve) ag.juros = ag.deve;
    res.pago += antes - ag.deve;
    if (ag.deve <= 0) encerrarAgiota();
  }
  if (x.bens && agiotaAtivo()) res.pago += liquidarBensParaAgiota().pago;
  if (x.pagar && agiotaAtivo()) res.pago += pagarAgiota(x.pagar);
  if (x.some && agiotaAtivo()) encerrarAgiota();
  res.quitou = !agiotaAtivo();
  res.saldoRestante = agiotaAtivo()?.deve || 0;
  return res;
}

// ---------- quando a história aparece ----------
function sortearHistoriaAgiota(ag) {
  const jaForam = (E.fin.luto || []).map(l => l.papel), vivos = PARENTES.filter(p => !jaForam.includes(p.id));
  const parente = sorteia(vivos.length ? vivos : PARENTES.slice(-1));
  ag.sorteio = {
    parente: { ...parente, nome: gerarNomeRegenParaPais(nacionalidadeJogador(), E.ano).split(' ')[0] },
    hp: Math.floor(rnd() * HISTORIAS_PARENTE.length), hm: Math.floor(rnd() * HISTORIAS_MORTE.length),
    hs: Math.floor(rnd() * HISTORIAS_SURRA.length), hl: Math.floor(rnd() * HISTORIAS_POLICIA.length)
  };
}
function podeOferecerAgiota() {
  return !agiotaAtivo() && dividaBanco() >= E.contrato.sal && E.fin.ofertaAgiota !== E.ano;
}
function prepararOfertaAgiota() {
  contatoAgiota();
  E.fin.ofertaAgiota = E.ano;
  return 'agiota-oferta';
}
// uma vez por semestre: juros e visita do cobrador, ou a oferta para quem está no vermelho
function eventoDeDivida() {
  garantirFinancas();
  const ag = agiotaAtivo();
  if (!ag) return podeOferecerAgiota() ? prepararOfertaAgiota() : null;
  ag.deve = Math.max(0, Math.round(ag.deve || 0));
  if (ag.deve <= 0) { encerrarAgiota(); return null; }
  if (semestreAtual() <= ag.desde) return null;
  ag.desde = semestreAtual();
  ag.juros = Math.round(ag.deve * JUROS_AGIOTA_SEMESTRE);
  ag.deve += ag.juros;
  sortearHistoriaAgiota(ag);
  return ['agiota-cobranca', 'agiota-ameaca', 'agiota-ultimato'][ag.fase - 1];
}
