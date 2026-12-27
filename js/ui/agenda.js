// ===== TELAS: SEMESTRE EM ANDAMENTO (mês a mês e jogo a jogo) =====
function nomeMes(m) {
  const txt = new Date(2027, m, 1).toLocaleDateString(obterInfoIdioma().locale, { month: 'long' });
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}
// seleção vira bandeira e nome traduzido; clube continua com o distintivo
function nomeTime(x) {
  if (SELECOES[x.id]) return _resPais(x.id) || x.nome;
  if (!/^z-/.test(x.id)) return x.nome;
  try { return new Intl.DisplayNames([obterInfoIdioma().locale], { type: 'region' }).of(x.id.slice(2)); } catch { return x.nome; }
}
const meuTimeEm = x => x.time || { id: meuClube().id, nome: meuClube().nome };
function escudoTime(time, classe = 'mini') {
  if (SELECOES[time.id]) return `<span class="escudo-selecao ${classe}">${bandeira(time.id)}</span>`;
  const c = E.clubes[time.id] || clubeExtraEstadual(time.id) || clubeExtraEstadual(time.nome);
  if (c) return distintivo(c, classe);
  if (IMAGENS.clubes[time.nome]) return distintivo({ nome: time.nome, c1: '#252d37', c2: '#e5be54' }, classe);
  return `<span class="escudo-letra" aria-hidden="true">${esc(time.nome.charAt(0))}</span>`;
}
function rotuloRodada(rot) {
  if (rot.rodada) return _vel('rodada', { n: rot.rodada });
  if (rot.dataFifa) return _vel('dataFifa');
  const fase = _tempFase(rot.fase);
  if (rot.jogo) return `${fase} · ${_vel('jogoN', { n: rot.jogo })}`;
  return rot.perna ? `${fase} · ${_vel(rot.perna === 1 ? 'ida' : 'volta')}` : fase;
}
const placarTxt = r => `${r.gp}–${r.gc}${r.pen ? ` (${r.pen[0]}–${r.pen[1]} ${_vel('pen')})` : ''}`;
const resultadoClasse = r => (r.gp > r.gc ? 'v' : r.gp < r.gc ? 'd' : 'e');
function participacao(r) {
  if (r.ausente) return _vel('ausente.' + r.ausente);
  if (!r.jogou) return _vel('banco');
  const partes = [];
  if (r.gols) partes.push(`${r.gols} ${_tempTr(r.gols === 1 ? 'comum.gol' : 'comum.gols', r.gols === 1 ? 'gol' : 'gols')}`);
  if (r.ass) partes.push(`${r.ass} ${_tempTr(r.ass === 1 ? 'comum.assistencia' : 'comum.assistencias', r.ass === 1 ? 'assistência' : 'assistências')}`);
  if (ehGoleiro() && r.sg) partes.push(_tempTr('comum.semSofrerGol', 'sem sofrer gol'));
  if (r.entrou) partes.push(_vel('entrou', { min: r.entrou }));
  return partes.join(' · ') || _vel('jogou');
}

function telaAgenda() {
  const ag = E.agenda, jogo = proximaPartida(ag);
  if (ag.aoVivo) return telaAoVivo();
  if (!jogo) return `<section class="painel-jogo"><button class="btn-primario btn-xl" data-a="agenda" data-v="fechar">${esc(_vel('continuar'))}</button></section>`;
  const c = meuClube(), vel = velocidadeAtual(), eu = meuTimeEm(jogo);
  const [casa, fora] = jogo.casa ? [eu, jogo.adv] : [jogo.adv, eu];
  const pct = Math.round(ag.i / ag.slots.length * 100);
  const ultimo = ag.hist[ag.hist.length - 1], st = somarComps([...Object.values(ag.st), ...ag.hist.filter(r => r.k === 'sel' && r.jogou).map(r => ({ ...r, jogos: 1 }))]);
  const notas = ag.hist.filter(r => r.jogou).map(r => r.nota), media = notas.length ? soma(notas, x => x) / notas.length : 0;
  const lado = x => `<div class="confronto-time">${escudoTime(x, 'medio')}<b>${esc(nomeTime(x))}</b></div>`;
  const avisos = ag.avisos.filter(a => a.em === ag.feitos || ag.fora > 0);

  return `<section class="painel-jogo agenda">
    <div class="secao-topo">
      <div>
        <div class="sem-topo-linha"><span class="badge-semestre sem-${ag.metade}">${esc(_tempSem(ag.metade))}</span><span class="sub-etiqueta">${esc(_vel(vel + '.nome'))}</span></div>
        <h2>${esc(nomeMes(jogo.mes))} · ${temporada(E.ano, c.pais)}</h2>
      </div>
      <span class="agenda-conta">${esc(_vel('disputadas', { n: ag.hist.length }))}</span>
    </div>
    <div class="agenda-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
    ${_tempImprevistos(ag.imprevistos, E)}
    ${avisos.map(a => `<div class="alerta-box"><b>${esc(_tempTr('meio.deptMedico', 'Departamento médico:'))}</b> ${esc(a.texto)}</div>`).join('')}
    ${ag.fora ? `<p class="dica">${esc(_vel('voltaEm', { n: ag.fora }))}</p>` : ''}

    ${avisoSelecao(ag, jogo)}
    ${typeof bannerLeiDoEx === 'function' ? bannerLeiDoEx() : ''}
    <div class="confronto">
      <p>${trofeuInline(jogo.nome)} <b>${esc(_tempComp(jogo.nome))}</b> · ${esc(rotuloRodada(jogo.rot))}</p>
      ${typeof tagConfrontoExtra === 'function' ? tagConfrontoExtra(jogo) : ''}
      <div class="confronto-times">${lado(casa)}<span>×</span>${lado(fora)}</div>
    </div>
    ${controlesAgenda(vel, jogo)}

    ${ultimo ? `<div class="bloco-sub"><h3>${esc(_vel('ultimos'))}</h3>
      <div class="kpi-strip">
        <div class="kpi-box"><strong>${st.jogos}</strong><span>${esc(_tempTr('comum.jogos', 'jogos'))}</span></div>
        <div class="kpi-box"><strong>${ehGoleiro() ? st.def : st.gols}</strong><span>${esc(ehGoleiro() ? _tempTr('comum.defesas', 'defesas') : _tempTr('comum.gols', 'gols'))}</span></div>
        <div class="kpi-box"><strong>${ehGoleiro() ? st.sg : st.ass}</strong><span>${esc(ehGoleiro() ? _tempTr('comum.semSofrerGol', 'sem sofrer gol') : _tempTr('comum.assistencias', 'assistências'))}</span></div>
        <div class="kpi-box ${notaClasse(media)}"><strong>${_tempNota(media)}</strong><span>${esc(_tempTr('resultado.notaMedia', 'nota média'))}</span></div>
      </div>
      <ul class="ultimos-jogos">${ag.hist.slice(-6).reverse().map(linhaUltimoJogo).join('')}</ul></div>` : ''}
    ${tabelaAoVivo(ag)}
  </section>`;
}

// convocação e campanhas que já terminaram
function avisoSelecao(ag, jogo) {
  if (!ag.sel) return '';
  const nac = selecaoJogador(), feitos = ag.sel.tors.filter(T => T.item);
  const chips = feitos.map(T => `<span class="chip-selecao">${trofeuInline(T.nome)}${esc(_tempComp(T.nome))}: <b>${esc(_tempFase(T.item.fase))}</b></span>`).join('');
  const linha = jogo.k === 'sel' ? `<p class="convocado">${bandeira(nac.id)} <b>${esc(_vel('convocado', { pais: nomeTime(nac) }))}</b></p>` : '';
  return linha || chips ? `<div class="aviso-selecao">${linha}${chips}</div>` : '';
}

function linhaUltimoJogo(r) {
  const cls = resultadoClasse(r);
  return `<li><i class="res-${cls}">${esc(_vel('sigla.' + cls))}</i><strong>${esc(placarTxt(r))}</strong>
    <span class="uj-adv">${escudoTime(r.adv)}<span><b>${esc(nomeTime(r.adv))}</b><small>${esc(_tempComp(r.nome))}${r.neutro ? '' : ` · ${esc(_vel(r.casa ? 'casa' : 'fora'))}`}</small></span></span>
    <span class="uj-eu">${esc(participacao(r))}</span>${r.jogou ? `<em class="${notaClasse(r.nota)}">${_tempNota(r.nota)}</em>` : ''}</li>`;
}

function controlesAgenda(vel, jogo) {
  const bt = (v, txt, cls = 'btn-sec') => `<button class="${cls}" data-a="agenda" data-v="${v}">${esc(txt)}</button>`;
  const mes = _vel('btnMes', { mes: nomeMes(jogo.mes) }), P = 'btn-primario btn-xl';
  const trocar = `<details class="trocar-vel"><summary>${esc(_vel('trocar'))}</summary>${seletorVelocidade()}</details>`;
  if (vel === 'boomer') {
    const tempo = tempoJogoAtual();
    return `<div class="tempos" role="group" aria-label="${esc(_vel('tempo'))}">${Object.keys(TEMPOS_JOGO).map(k => `
      <button type="button" class="${k === tempo ? 'on' : ''}" data-a="tempoJogo" data-v="${k}" aria-pressed="${k === tempo}"><b>${esc(_vel('tempo.' + k))}</b><small>${esc(_vel('tempo.' + k + 'Desc'))}</small></button>`).join('')}</div>
      <div class="acoes">${bt('jogo', _vel(tempo === 'instante' ? 'btnSimularJogo' : 'btnAssistir'), P)}${bt('mes', mes)}${bt('resto', _vel('btnSemestre'))}</div>${trocar}`;
  }
  const texto = { x: mes, y: _vel('btnSemestre'), z: _vel('btnRestoTemporada'), tiktok: _vel('btnCarreira') }[vel];
  return `<div class="acoes">${bt(vel === 'x' ? 'mes' : 'resto', texto, P)}${vel === 'x' ? bt('resto', _vel('btnSemestre')) : ''}</div>${trocar}`;
}

function tabelaAoVivo(ag) {
  const linhas = ordenarTabela(ag.lg.tab);
  if (!linhas.some(l => l.j)) return '';
  return `<details class="bloco-sub tabela-viva" open><summary><h3>${esc(_tempComp(ligaDe(meuClube()).nome))}</h3></summary>
    <div class="tabela-wrap"><table><thead><tr><th>#</th><th>${esc(_vel('tab.clube'))}</th><th>${esc(_vel('tab.pts'))}</th><th>${esc(_vel('tab.j'))}</th><th>${esc(_vel('tab.saldo'))}</th></tr></thead>
    <tbody>${linhas.map((l, i) => { const s = l.gp - l.gc; return `<tr class="${l.id === ag.clube ? 'minha' : ''}"><td>${i + 1}</td><td>${esc(clube(l.id).nome)}</td><td><b>${l.pts}</b></td><td>${l.j}</td><td dir="ltr">${s > 0 ? '+' : ''}${s}</td></tr>`; }).join('')}</tbody></table></div></details>`;
}

ACOES.tempoJogo = v => { definirTempoJogo(v); salvar(); desenhar(false); };
ACOES.agenda = (v, b) => {
  const vel = velocidadeAtual();
  let topo = true;
  if (v === 'jogo') {
    if (tempoJogoAtual() === 'instante') { jogarProxima(); topo = E.fase !== 'agenda'; }
    else { comecarAoVivo(tempoJogoAtual()); aoVivoPausado = false; }
  } else if (v === 'mes') { jogarMes(); topo = E.fase !== 'agenda'; }
  else if (v === 'fechar') fecharAgendaSePronta();
  else {
    if (vel === 'tiktok' && !confirmarCarreiraInteira(b)) return;
    terminarAgenda();
  }
  salvar(); desenhar(topo);
};
