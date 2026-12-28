// ===== MOTOR: COPA DO MUNDO E SELEÇÕES =====
// ---------- Copa do Mundo: seleção campeã ----------
const TRADICAO_COPA = {
  BRA: 4.5, ALE: 4.0, ARG: 4.0, FRA: 3.8, ITA: 3.5,
  ESP: 3.0, ING: 2.5, URU: 2.5, HOL: 2.0, POR: 2.0,
  CRO: 1.2, BEL: 1.0
};

function montarObjCampeaoCopa(selObj, selecaoJogadorVenceu = false) {
  if (!selObj) return null;
  return {
    id: selObj.id,
    nome: selObj.nome,
    conf: selObj.conf,
    bandeira: selObj.bandeira || bandeiraDeSelecao(selObj.id),
    selecaoJogador: !!selecaoJogadorVenceu
  };
}

function sortearCampeaoCopaMundo(excluirId = null) {
  const todas = Object.keys(SELECOES).map(lerSelecao);
  const candidatas = todas.filter(s => s.id !== excluirId && s.f >= 70);
  const pool = candidatas.length ? candidatas : todas.filter(s => s.id !== excluirId);
  const peso = s => Math.exp(((s.f + (TRADICAO_COPA[s.id] || 0)) - 80) * 0.42);
  return sorteiaVarios(pool.length ? pool : todas, 1, peso)[0] || todas[0];
}

function registrarCampeaoCopaHistorico(ano, campeao) {
  if (!campeao) return;
  if (!Array.isArray(E.historicoCopaMundo)) E.historicoCopaMundo = [];
  if (!E.historicoCopaMundo.some(x => x && x.ano === ano)) {
    E.historicoCopaMundo.push({ ano, campeao: { ...campeao } });
  }
}

// ---------- seleção ----------
// feito: o que já foi disputado pela seleção nos modos detalhados (E.agenda.sel ou E.parcial.sel)
function simularSelecao(nota, t, titulosClubesAno = [], feito = null) {
  const j = E.j, nacId = nacionalidadeJogador(), nac = lerSelecao(nacId), ano = E.ano;
  const super99 = ehSuper99(j);
  const ehAnoCopa = ano % 4 === 2;
  const r = {
    selecaoId: nac.id, selecaoNome: nac.nome, selecaoConf: nac.conf, bandeira: nac.bandeira,
    torneios: [], quadros: [], jogos: 0, gols: 0, ass: 0, convocado: false,
    copaMundoAno: ehAnoCopa, copaCampeao: null
  };
  const forma = nota ? (nota - 6.8) * 1.6 : -5;
  const nivel = j.ovr + forma + (E.rep.mid - 50) * 0.02, pp = POSICOES[j.pos];
  const cal = (niv) => Math.exp((j.ovr - niv) / 18) * (super99 ? 1.45 : 0.85);
  let bonus = 0;

  const sorteiaTorneio = !feito?.torneiosFeitos;
  const jogado = nome => feito?.tors.find(T => T.nome === nome);
  const torneio = (nome, forma, rivais, grupos, nivelMed, prob, forca, usarTradicaoCopa = false) => {
    if (jogado(nome)) return somarTorneioJogado(r, jogado(nome), forma, nac.nome);
    const impSel = super99
      ? limitar(5.5 + Math.max(0, (99 - forca) * 0.25), 5.5, 10.5) * prob
      : limitar((j.ovr - forca) * 0.18, -1, 2) * prob;
    const tradEu = usarTradicaoCopa ? (TRADICAO_COPA[nac.id] || 0) * 0.35 : 0;
    const eu = { id: nac.id, nome: nac.nome, fs: forca + tradEu + normal(0, 1.4) + impSel };
    const lista = rivais.filter(x => x.id !== nac.id).map(x => ({
      id: x.id,
      nome: x.nome || null,
      fs: x.f + (usarTradicaoCopa ? (TRADICAO_COPA[x.id] || 0) * 0.35 : 0) + normal(0, 1.8)
    }));
    let n = 1; while (n * 2 <= lista.length + 1) n *= 2;
    const campo = [eu, ...lista.slice(0, n - 1)];
    const mm = mataMata(campo, 5), x = mm.parou[nac.id] || { restavam: 32, rodadas: 0 };
    if (typeof montarQuadroMata === 'function') {
      const qSel = montarQuadroMata({ id: 'sel_' + nome, nome, mm, times: campo, meuId: nac.id, bandeira: true });
      if (qSel) r.quadros.push(qSel);
    }
    const adv = adversarioMataMata(mm, nac.id, lista.filter(s => s.nome));
    const jogos = grupos + Math.max(0, x.rodadas - 1), n2 = Math.max(1, binomial(jogos, prob));
    const gols = poisson(n2 * pp.g * cal(nivelMed)), ass = poisson(n2 * pp.a * cal(nivelMed));
    const item = { nome, fase: nomeFase(x.restavam), jogos: n2, gols, ass };
    if (adv) { item.perdeuPara = adv.nome; if (SELECOES[adv.id] || (typeof selecaoConvidada === 'function' && selecaoConvidada(adv.id))) item.perdeuParaId = adv.id; }
    r.torneios.push(item);
    r.jogos += n2; r.gols += gols; r.ass += ass;
    if (x.restavam === 1) titulo(nome, forma, false, nac.nome);
    return { ...x, campeao: mm.campeao, gols, jogos: n2 };
  };
  const todas = Object.keys(SELECOES).map(lerSelecao).sort((a, b) => b.f - a.f);

  if (sorteiaTorneio ? j.idade <= 20 && ano % 2 === 1 && nivel >= nac.f - 17 : jogado('Copa do Mundo Sub-20')) { r.base = true; torneio('Copa do Mundo Sub-20', 'copa', todas.map(s => ({ ...s, f: s.f - 14 })).slice(0, 16), 3, nac.f - 14, 0.8, nac.f - 14); }
  if (sorteiaTorneio ? j.idade <= 23 && ano % 4 === 0 && nivel >= nac.f - 10 : jogado('Jogos Olímpicos')) { r.base = true; torneio('Jogos Olímpicos', 'medalha', todas.map(s => ({ ...s, f: s.f - 8 })).slice(0, 16), 3, nac.f - 8, 0.8, nac.f - 8); }

  let copaRes = null;
  const chamado = !feito?.completo && nota && (t.jogos >= 12 || (super99 && t.jogos >= 4)) && (super99 || nivel >= nac.f - 3 + normal(0, 1));
  if (feito) { r.jogos += feito.jogos; r.gols += feito.gols; r.ass += feito.ass; }
  if (chamado || feito?.convocado) {
    r.convocado = true;
    const prob = super99 ? 0.98 : limitar(logistica((j.ovr - nac.f + 1.5) / 2.2), 0.15, 0.95);
    const am = chamado ? binomial(8 - (feito?.am || 0), prob) : 0; r.jogos += am; r.gols += poisson(am * pp.g * cal(nac.f - 5)); r.ass += poisson(am * pp.a * cal(nac.f - 5));
    const vaiA = nome => (sorteiaTorneio ? chamado : jogado(nome));
    if (ehAnoCopa && vaiA('Copa do Mundo')) {
      if (jogado('Copa do Mundo') ? !jogado('Copa do Mundo').naoFoi : nac.f >= 76 || super99 || rnd() < 0.55) {
        const x = torneio('Copa do Mundo', 'copadomundo', todas.slice(0, 40).filter(s => s.f >= 70), 3, 80, prob, nac.f, true);
        copaRes = x;
        bonus += { 1: 9, 2: 5, 4: 3 }[x.restavam] || 0; bonus += x.gols * 0.4;
        if (x.gols >= Math.max(5, normal(7, 1))) titulo('Chuteira de Ouro da Copa do Mundo', 'chuteira', true);
        if (x.restavam <= 4 && (super99 || nivel > normal(92, 1.5))) titulo('Bola de Ouro da Copa do Mundo', 'bola', true);
      } else r.torneios.push({ nome: 'Copa do Mundo', fase: 'Não se classificou', jogos: 0, gols: 0, ass: 0 });
    }
    const cont = { CONMEBOL: ['Copa América', 0], UEFA: ['Eurocopa', 0], CAF: ['Copa Africana de Nações', 0], AFC: ['Copa da Ásia', 3], CONCACAF: ['Copa Ouro', 1] }[nac.conf];
    if (cont && vaiA(cont[0]) && ano % (nac.conf === 'CONCACAF' ? 2 : 4) === cont[1]) {
      const riv = todas.filter(s => s.conf === nac.conf);
      if (typeof montarSelecoesConvidadas === 'function') for (const x of montarSelecoesConvidadas(nac.conf)) if (riv.length < 8) riv.push(x);
      const x = torneio(cont[0], 'continental', riv, 3, 77, prob, nac.f);
      if (['UEFA', 'CONMEBOL'].includes(nac.conf)) bonus += { 1: 5, 2: 2 }[x.restavam] || 0;
    }
  }

  if (ehAnoCopa) {
    if (copaRes && copaRes.restavam === 1) {
      r.copaCampeao = montarObjCampeaoCopa(nac, true);
    } else if (copaRes && copaRes.campeao && SELECOES[copaRes.campeao] && copaRes.campeao !== nac.id) {
      r.copaCampeao = montarObjCampeaoCopa(lerSelecao(copaRes.campeao), false);
    } else {
      r.copaCampeao = montarObjCampeaoCopa(sortearCampeaoCopaMundo(nac.id), false);
    }
    registrarCampeaoCopaHistorico(ano, r.copaCampeao);
  }

  j.jogosSel += r.convocado ? r.jogos : 0; j.golsSel += r.convocado ? r.gols : 0; j.assSel += r.convocado ? r.ass : 0;
  const bdo = bolaDeOuro(bonus, titulosClubesAno, t.jogos, nota);
  r.bolaDeOuro = bdo.lugar;
  r.bolaDeOuroPosicao = bdo.bolaDeOuroPosicao;
  r.bolaDeOuroPosicaoSemVies = bdo.bolaDeOuroPosicaoSemVies;
  r.bolaDeOuroVencedor = bdo.vencedor;
  r.bolaDeOuroTop3 = bdo.top3;
  return r;
}
