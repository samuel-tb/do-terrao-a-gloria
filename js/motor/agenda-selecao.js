// ===== MOTOR: JOGOS DA SELEÇÃO NA AGENDA (modos mês a mês e jogo a jogo) =====
// E.agenda.sel guarda amistosos e torneios da temporada e passa de um semestre para o outro em E.parcial.sel.
// No fim, simularSelecao() lê o que aconteceu em campo em vez de sortear.

const NOME_AMISTOSO = 'Amistoso internacional';
const AMISTOSOS_SEMESTRE = 4;
// seleções que só completam torneios continentais pequenos (id = 'z-' + código ISO do país)
const SELECOES_CONVIDADAS = {
  CONCACAF: ['CR|Costa Rica', 'PA|Panamá', 'HN|Honduras', 'JM|Jamaica', 'HT|Haiti'],
  CAF: ['DZ|Argélia', 'ML|Mali', 'GH|Gana'],
  AFC: ['IR|Irã', 'QA|Catar', 'IQ|Iraque', 'UZ|Uzbequistão', 'JO|Jordânia']
};
const TORNEIO_CONTINENTAL = { CONMEBOL: ['Copa América', 0, 4], UEFA: ['Eurocopa', 0, 4], CAF: ['Copa Africana de Nações', 0, 4], AFC: ['Copa da Ásia', 3, 4], CONCACAF: ['Copa Ouro', 1, 2] };

// a forma recente decide a convocação: o 1º semestre ou, na falta dele, a última temporada
function formaRecente() {
  if (E.metade === 2 && E.parcial) return { nota: E.parcial.nota, jogos: E.parcial.jogos * 2 };
  const h = E.hist[E.hist.length - 1];
  return h ? { nota: h.nota, jogos: h.t.jogos } : { nota: 0, jogos: 0 };
}

function criarTorneioSelecao(nome, nac, rivais, forca, prob, nivel, tradicao = false) {
  const trad = s => (tradicao ? (TRADICAO_COPA[s.id] || 0) * 0.35 : 0);
  const outros = rivais.filter(x => x.id !== nac.id).map(x => ({ id: x.id, nome: x.nome, fs: x.f + trad(x) + normal(0, 1.8) }));
  let n = 1; while (n * 2 <= outros.length + 1) n *= 2;
  const times = [{ id: nac.id, nome: nac.nome, fs: forca + trad(nac) + normal(0, 1.4) }, ...outros.slice(0, n - 1)];
  const ids = [nac.id, ...sorteiaVarios(times.slice(1), 3).map(x => x.id)];
  return { nome, prob, nivel, forca, st: { jogos: 0, gols: 0, ass: 0 }, item: null, g: { times, ids, tab: Object.fromEntries(ids.map(id => [id, linhaTabela()])), dia: 0, chave: null } };
}

function torneiosDaTemporada(nac, nivel, chamado, prob) {
  const j = E.j, ano = E.ano, super99 = ehSuper99(j), lista = [];
  const todas = Object.keys(SELECOES).map(lerSelecao).sort((a, b) => b.f - a.f);
  const base = (nome, menos) => lista.push(criarTorneioSelecao(nome, nac, todas.map(s => ({ ...s, f: s.f - menos })).slice(0, 16), nac.f - menos, 0.8, nac.f - menos));
  if (j.idade <= 20 && ano % 2 === 1 && nivel >= nac.f - 17) base('Copa do Mundo Sub-20', 14);
  if (j.idade <= 23 && ano % 4 === 0 && nivel >= nac.f - 10) base('Jogos Olímpicos', 8);
  if (!chamado) return lista;
  if (ano % 4 === 2) {
    if (nac.f >= 76 || super99 || rnd() < 0.55) lista.push(criarTorneioSelecao('Copa do Mundo', nac, todas.filter(s => s.f >= 70), nac.f, prob, 80, true));
    else lista.push({ nome: 'Copa do Mundo', naoFoi: true, item: { nome: 'Copa do Mundo', fase: 'Não se classificou', jogos: 0, gols: 0, ass: 0 } });
  }
  const [nome, resto, cada] = TORNEIO_CONTINENTAL[nac.conf] || [];
  if (nome && ano % cada === resto) {
    const rivais = todas.filter(s => s.conf === nac.conf);
    for (const x of SELECOES_CONVIDADAS[nac.conf] || []) if (rivais.length < 8) { const [iso, n] = x.split('|'); rivais.push({ id: 'z-' + iso, nome: n, f: 66 }); }
    lista.push(criarTorneioSelecao(nome, nac, rivais, nac.f, prob, 77));
  }
  return lista;
}

// Monta a seleção do semestre e devolve as datas. "mata: true" deixa a data fora da conta de jogos certos do clube.
function criarAgendaSelecao(ag, europeu) {
  const j = E.j, nac = selecaoJogador(), super99 = ehSuper99(j), anterior = ag.metade === 2 ? E.parcial?.sel : null;
  const sel = anterior ? JSON.parse(JSON.stringify(anterior))
    : { am: 0, jogos: 0, gols: 0, ass: 0, convocado: false, torneiosFeitos: false, completo: false, tors: [] };
  ag.sel = sel;
  const { nota, jogos } = formaRecente(), estreia = !E.hist.length && !E.parcial;
  const nivel = j.ovr + (nota ? (nota - 6.8) * 1.6 : estreia ? 0 : -5) + (E.rep.mid - 50) * 0.02;
  const chamado = !!nota && (jogos >= 12 || (super99 && jogos >= 4)) && (super99 || nivel >= nac.f - 3 + normal(0, 1));
  const prob = super99 ? 0.98 : limitar(logistica((j.ovr - nac.f + 1.5) / 2.2), 0.15, 0.95);
  const slots = [];
  sel.chamado = chamado; sel.prob = prob;

  const ate = ag.metade * AMISTOSOS_SEMESTRE;
  if (chamado) {
    sel.convocado = true;
    slots.push(...espalhar(ate - sel.am, 0.08, 1, { k: 'sel', am: true, mata: true }));
  }
  sel.am = ate;

  // Os torneios são no meio do ano: antes da temporada europeia ou na virada de semestre do calendário sul-americano.
  if (!sel.torneiosFeitos && (ag.metade === 2 || europeu)) {
    const noFim = ag.metade === 2 && europeu;
    sel.torneiosFeitos = true;
    sel.tors = torneiosDaTemporada(nac, nivel, chamado, prob);
    sel.tors.forEach((T, tor) => {
      if (T.naoFoi) return;
      const n = 3 + Math.max(0, rodadasMata(T.g.times.length) - 1);
      for (let i = 0; i < n; i++) slots.push({ t: noFim ? 2 : -1, k: 'sel', tor, mata: true, mes: noFim ? 5 : 6 });
    });
  }
  return slots;
}

// ---------- partidas ----------
function partidaSelecao(ag, s) {
  const sel = ag.sel, nac = selecaoJogador(), base = { k: 'sel', mes: s.mes, prob: sel.prob };
  const euCom = (f, fs) => ({ id: nac.id, nome: nac.nome, f, fs: +fs.toFixed(2) });
  if (s.am) {
    if (ag.fora > 0) return null; // machucado ou suspenso não é convocado
    const perto = Object.keys(SELECOES).map(lerSelecao).filter(x => x.id !== nac.id).sort((a, b) => Math.abs(a.f - nac.f) - Math.abs(b.f - nac.f));
    const adv = sorteia(perto.slice(0, 14));
    return { ...base, nome: NOME_AMISTOSO, nivel: nac.f - 5, time: euCom(nac.f, nac.f + normal(0, 1.4)), adv: { id: adv.id, nome: adv.nome, fs: adv.f + normal(0, 1.8) }, casa: rnd() < 0.5, rot: { dataFifa: true } };
  }
  const T = sel.tors[s.tor], g = T.g;
  if (T.item || T.cortado) return null;
  if (g.dia === 0 && ag.fora > 0) { T.cortado = true; return null; }
  const jogo = { ...base, nome: T.nome, tor: s.tor, prob: T.prob, nivel: T.nivel, neutro: true, casa: true, time: euCom(T.forca, forcaNoGrupo(g, nac.id)) };
  if (g.dia < 3) {
    const adv = g.times.find(x => x.id === g.ids[g.dia + 1]);
    return { ...jogo, adv: { ...adv }, rot: { fase: 'Fase de grupos', jogo: g.dia + 1 } };
  }
  const id = rivalNaChave(g.chave, nac.id), [nome, fs] = g.chave.t[id];
  return { ...jogo, adv: { id, nome, fs }, decide: true, saldo: 0, rot: { fase: nomeRodadaMata(g.chave.vivos.length), perna: null } };
}

function aplicarPartidaSelecao(ag, jogo, r) {
  const sel = ag.sel, T = jogo.tor === undefined ? null : sel.tors[jogo.tor], st = T ? T.st : sel;
  if (r.jogou) { st.jogos++; st.gols += r.gols; st.ass += r.ass; }
  if (!T) return;
  const g = T.g, id = jogo.time.id;
  if (g.dia < 3) {
    rodarGrupo(g, r);
    if (g.dia === 3) fecharGrupo(g, id);
  } else avancarChave(g.chave, id, r.passou);
  if (g.chave && !vivoNaChave(g.chave, id)) encerrarTorneioSelecao(T);
}

function encerrarTorneioSelecao(T) {
  const g = T.g, id = g.ids[0], res = resultadoChave(g.chave), x = res.parou[id];
  const adv = adversarioMataMata(res, id, g.times);
  T.item = { nome: T.nome, fase: g.passou ? nomeFase(x.restavam) : 'Fase de grupos', ...T.st };
  if (adv) { T.item.perdeuPara = adv.nome; if (SELECOES[adv.id]) T.item.perdeuParaId = adv.id; }
  T.fim = { restavam: x.restavam, rodadas: x.rodadas, campeao: res.campeao };
  delete T.g;
}

// fecha o semestre: torneio que nem começou some, torneio pela metade termina sem você
function concluirSelecao(ag) {
  for (const T of ag.sel.tors) {
    if (T.item || T.cortado || !T.g.dia) continue;
    while (T.g.dia < 3) rodarGrupo(T.g);
    if (!T.g.chave) fecharGrupo(T.g, T.g.ids[0]);
    encerrarTorneioSelecao(T);
  }
  ag.sel.tors = ag.sel.tors.filter(T => T.item);
  if (ag.metade === 2) ag.sel.completo = true;
}

// ---------- leitura no fim da temporada ----------
// soma ao resumo r um torneio já disputado e devolve o mesmo formato que torneio() de simularSelecao()
function somarTorneioJogado(r, T, forma, selNome) {
  r.torneios.push(T.item);
  for (const k of ['jogos', 'gols', 'ass']) r[k] += T.item[k];
  if (T.fim?.restavam === 1) titulo(T.nome, forma, false, selNome);
  return { ...T.fim, gols: T.item.gols, jogos: T.item.jogos };
}
const FORMA_TORNEIO = { 'Copa do Mundo Sub-20': 'copa', 'Jogos Olímpicos': 'medalha', 'Copa do Mundo': 'copadomundo' };
// a carreira acabou no 1º semestre: o que já foi jogado pela seleção continua valendo
function juntarSelecaoParcial(r, sel) {
  if (!sel) return;
  for (const k of ['jogos', 'gols', 'ass']) r[k] += sel[k];
  for (const T of sel.tors) {
    somarTorneioJogado(r, T, FORMA_TORNEIO[T.nome] || 'continental', r.selecaoNome);
    if (FORMA_TORNEIO[T.nome] === 'copa' || FORMA_TORNEIO[T.nome] === 'medalha') r.base = true;
    if (T.nome === 'Copa do Mundo' && SELECOES[T.fim?.campeao]) r.copaCampeao = montarObjCampeaoCopa(lerSelecao(T.fim.campeao), T.fim.restavam === 1);
  }
  r.convocado = sel.convocado;
  if (r.convocado) { E.j.jogosSel += r.jogos; E.j.golsSel += r.gols; E.j.assSel += r.ass; }
}
