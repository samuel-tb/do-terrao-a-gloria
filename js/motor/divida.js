// ===== MOTOR: DÍVIDAS E AGIOTA =====
// Caixa negativo (E.j.fortuna < 0) é dívida com o banco: juros uma vez por ano e bens penhorados.
// E.fin.agiota é o empréstimo por fora: { nome, papel, jeito, deve, fase, desde, sorteio }.
// fase 1 = cobrança, 2 = ameaça, 3 = ultimato. As histórias ficam em dados/eventos-agiota.js.

const JUROS_BANCO_ANO = 0.15;
const JUROS_AGIOTA_SEMESTRE = 0.3;
const semestreAtual = () => E.ano * 2 + (E.metade || 1) - 1;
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
  if (total) garantirFinancas().alertasPendentes.push(`Bens vendidos às pressas para cobrir o prejuízo: ${vendidos.join(', ')} (${fmtReaisMotor(total)}).`);
}

// fim de ano: juros sobre o que você deve e penhora do que ainda tiver
function fecharDividaAnual(alertas) {
  if (E.j.fortuna >= 0) return 0;
  const { total, vendidos } = venderBensAte(0);
  if (total) alertas.push(`O banco penhorou ${vendidos.join(', ')} para abater a sua dívida (${fmtReaisMotor(total)}).`);
  if (E.j.fortuna < 0) alertas.push(`Você fechou o ano devendo ${fmtReaisMotor(dividaBanco())} ao banco.`);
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
  const fin = garantirFinancas();
  if (fin.agiota || !(valor > 0)) return false;
  fin.agiota = { ...contatoAgiota(), valor, deve: valor, fase: 1, desde: semestreAtual(), sorteio: null };
  E.j.fortuna = Math.round(E.j.fortuna + valor);
  return true;
}
function encerrarAgiota() { const fin = garantirFinancas(); fin.agiota = null; fin.contatoAgiota = null; }
function pagarAgiota(valor) {
  const ag = agiotaAtivo();
  if (!ag) return 0;
  const v = Math.min(Math.round(valor), ag.deve, Math.max(0, Math.floor(E.j.fortuna)));
  E.j.fortuna -= v; ag.deve -= v;
  if (ag.deve <= 0) encerrarAgiota();
  return v;
}
function quitarAgiota() {
  const ag = agiotaAtivo();
  return !!ag && E.j.fortuna >= ag.deve && pagarAgiota(ag.deve) > 0;
}

// efeitos "agiota" das decisões
function aplicarAgiota(x) {
  const fin = garantirFinancas();
  if (x.pegar) pegarComAgiota(x.pegar);
  if (x.lucro) E.j.fortuna = Math.round(E.j.fortuna + x.lucro);
  if (x.perdoaBanco) E.j.fortuna = Math.round(E.j.fortuna * (1 - x.perdoaBanco));
  const ag = fin.agiota;
  if (!ag) return;
  if (x.luto) fin.luto = [...(fin.luto || []), { ano: E.ano, quem: ag.sorteio.parente.quem, nome: ag.sorteio.parente.nome, papel: ag.sorteio.parente.id }];
  if (x.fase) ag.fase = limitar(ag.fase + x.fase, 1, 3);
  if (x.abate) ag.deve = Math.round(ag.deve * (1 - x.abate));
  if (x.bens) { venderBensAte(ag.deve); pagarAgiota(ag.deve); }
  if (x.pagar) pagarAgiota(x.pagar);
  if (x.some) encerrarAgiota();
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
  if (semestreAtual() <= ag.desde) return null;
  ag.desde = semestreAtual();
  ag.juros = Math.round(ag.deve * JUROS_AGIOTA_SEMESTRE);
  ag.deve += ag.juros;
  sortearHistoriaAgiota(ag);
  return ['agiota-cobranca', 'agiota-ameaca', 'agiota-ultimato'][ag.fase - 1];
}
