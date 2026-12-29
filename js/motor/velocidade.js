// ===== MOTOR: VELOCIDADE DE JOGO (as "gerações") =====
// Da mais impaciente para a mais paciente. Dá para trocar no meio da carreira.
const VELOCIDADES = ['tiktok', 'z', 'y', 'x', 'boomer'];
const VELOCIDADE_PADRAO = 'y'; // meia temporada, o ritmo original do jogo
const CHAVE_VELOCIDADE = 'dtg_velocidade';
const CHAVE_TEMPO_JOGO = 'dtg_tempo_jogo';
const normalizarVelocidade = v => (VELOCIDADES.includes(v) ? v : VELOCIDADE_PADRAO);
const normalizarTempoJogo = v => (TEMPOS_JOGO[v] ? v : 'padrao');

function lerPreferencia(chave) { try { return localStorage.getItem(chave); } catch { return null; } }
function gravarPreferencia(chave, v) { try { localStorage.setItem(chave, v); } catch { /* sem armazenamento */ } }

const velocidadeAtual = () => normalizarVelocidade(E?.velocidade || lerPreferencia(CHAVE_VELOCIDADE));
const tempoJogoAtual = () => normalizarTempoJogo(E?.tempoJogo || lerPreferencia(CHAVE_TEMPO_JOGO));
function definirVelocidade(v) {
  const novo = normalizarVelocidade(v);
  if (E) E.velocidade = novo;
  gravarPreferencia(CHAVE_VELOCIDADE, novo);
}
function definirTempoJogo(v) {
  const novo = normalizarTempoJogo(v);
  if (E) E.tempoJogo = novo;
  gravarPreferencia(CHAVE_TEMPO_JOGO, novo);
}

// ---------- depois das decisões, cada geração anda no seu passo ----------
function avancarAposDecisoes() {
  const vel = velocidadeAtual();
  if (E.fimMotivo) { simularTemporada(); return; }
  if (vel === 'x' || vel === 'boomer') { criarAgenda(); fecharAgendaSePronta(); return; }
  simularTemporada();
  if (vel === 'z') emendarSemestres();
}
// geração Z: a temporada sai inteira. Só para no meio se o clube obrigar você a sair.
function emendarSemestres() {
  if (E.fase !== 'meio' || saidaForcadaAtiva()) return;
  ficarMeio();
  simularTemporada();
}
// semestre já começado partida a partida: termina o que falta no passo escolhido
function terminarAgenda() {
  const vel = velocidadeAtual();
  jogarRestoAgenda();
  if (vel === 'z') emendarSemestres();
  if (vel === 'tiktok') simularCarreiraInteira();
}

// ---------- geração Tik Tok: a carreira inteira de uma vez ----------
const EFEITOS_PERIGOSOS = ['sujo', 'pego', 'fimCarreira', 'falecido', 'perdeTudo', 'perdeFortunaPct', 'saidaForcada', 'ovrTravado99', 'remedioUsado', 'fora', 'agiotaRisco'];
function decisaoAutomatica() {
  const ops = decisaoAtual().op;
  // quase sempre foge de encrenca, mas quem não lê nada às vezes clica errado
  const peso = op => ([op.ef, ...(op.sorte || []).map(s => s.ef)].some(ef => ef && EFEITOS_PERIGOSOS.some(k => ef[k])) ? 0.04 : 1);
  return ops.indexOf(sorteiaVarios(ops, 1, peso)[0]);
}
const valorDaOferta = (cl, p, sal) => Math.min(p, 0.8) * 22 + cl.f * 0.8 + Math.log(Math.max(1, sal)) * 1.5;
function escolherClubeAutomatico() {
  const m = E.ofertas;
  const lista = [m.renovacao, ...m.propostas, ...m.emprestimos].filter(Boolean)
    .map(o => ({ o, v: valorDaOferta(clube(o.clube), o.p ?? m.p, o.sal) + (o.tipo === 'renovacao' ? 1.5 : 0) }))
    .sort((a, b) => b.v - a.v);
  const c = meuClube(), presoAoClube = m.livre || m.forcada;
  if (!lista.length) return presoAoClube && !m.meio ? false : 'ficar';
  return !presoAoClube && lista[0].v < valorDaOferta(c, m.p, E.contrato.sal) + 1.5 ? 'ficar' : lista[0].o;
}
function gastarAutomatico() {
  quitarAgiota();
  for (const it of CATALOGO_FINANCAS) {
    const tem = E.fin.itens[it.id] || 0;
    if (it.cat === 'staff' && !tem && E.j.fortuna > (it.custo + it.anual) * 3) comprarItem(it.id);
    if (it.cat === 'legado' && !tem && E.j.fortuna > it.custo * 5) comprarItem(it.id);
  }
}
function horaDeParar() {
  const i = E.j.idade;
  if (!E.hist.length || i < 33) return false;
  return i >= 41 || chanceDeJogar() < 0.2 || rnd() < (i - 32) * 0.07;
}
function simularCarreiraInteira() {
  let semClube = 0;
  salvamentoPausado = true;
  try {
    for (let guarda = 0; guarda < 3000 && E.fase !== 'fim'; guarda++) {
      if (E.fase === 'temporada') {
        if ((E.metade || 1) === 1) {
          if (horaDeParar()) { E.fase = 'fim'; break; }
          gastarAutomatico();
        }
        sortearDecisoes();
      } else if (E.fase === 'decisao') {
        if (typeof limparDecisoesInvalidas === 'function') limparDecisoesInvalidas();
        if (E.decisoes.length && !E.resposta) decidir(decisaoAutomatica());
        else { E.resposta = null; if (!E.decisoes.length) simularTemporada(); }
      } else if (E.fase === 'agenda') jogarRestoAgenda();
      else if (E.fase === 'meio') {
        const o = E.ofertas ? escolherClubeAutomatico() : 'ficar';
        if (o === 'ficar') ficarMeio(); else aceitar(o);
      } else if (E.fase === 'resultado') {
        if (E.banido || E.fimMotivo) E.fase = 'fim'; else gerarMercado();
      } else if (E.fase === 'mercado') {
        const o = escolherClubeAutomatico();
        if (o === 'ficar') { ficar(); semClube = 0; }
        else if (o) { aceitar(o); semClube = 0; }
        else if (++semClube > 5) E.fase = 'fim';
        else gerarMercado();
      } else break;
    }
  } finally { salvamentoPausado = false; }
  salvarEstado();
}
