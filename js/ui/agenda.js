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
const COMP_AGENDA_META = {
  liga: { cls: 'comp-liga', nome: 'Liga' },
  estadual: { cls: 'comp-estadual', nome: 'Estadual' },
  copa: { cls: 'comp-copa', nome: 'Copa' },
  conti: { cls: 'comp-conti', nome: 'Continental' },
  supercopa: { cls: 'comp-supercopa', nome: 'Supercopa' },
  superConti: { cls: 'comp-superconti', nome: 'Supercopa Continental' },
  inter: { cls: 'comp-inter', nome: 'Copa Intercontinental' },
  mundial: { cls: 'comp-mundial', nome: 'Copa do Mundo de Clubes' },
  sel: { cls: 'comp-sel', nome: 'Seleção' }
};
const metaCompAgenda = comp => COMP_AGENDA_META[comp] || null;
const classeCompAgenda = comp => COMP_AGENDA_META[comp]?.cls || '';

function escudoTime(time, classe = 'mini') {
  if (SELECOES[time.id]) return `<span class="escudo-selecao ${classe}">${bandeira(time.id)}</span>`;
  const c = E.clubes[time.id]
    || (typeof clubeExtra === 'function' && (clubeExtra(time.id) || clubeExtra(time.nome)))
    || clubeExtraEstadual(time.id)
    || clubeExtraEstadual(time.nome);
  if (c) return distintivo(c, classe);
  if (IMAGENS.clubes[time.nome]) return distintivo({ nome: time.nome, c1: '#252d37', c2: '#e5be54' }, classe);
  return `<span class="escudo-letra" aria-hidden="true">${esc(time.nome.charAt(0))}</span>`;
}
function _traduzirFaseAgenda(fase) {
  if (!fase) return '';
  const raw = String(fase).trim();
  const mGrp = raw.match(/^Fase de grupos\s*\((?:Grupo\s*)?([A-H])\)$/i);
  if (mGrp) {
    return `${_tempFase('Fase de grupos')} · ${_tempTr('quadros.grupoLetra', 'Grupo {letra}', { letra: mGrp[1].toUpperCase() })}`;
  }
  if (/África-Ásia-Pacífico|Dérbi das Américas|Copa Challenger/i.test(raw)) return _tempComp(raw);
  return _tempFase(raw);
}
function rotuloRodada(rot) {
  if (!rot) return '';
  if (rot.rodada) return `${_vel('rodada', { n: rot.rodada })}${rot.totalRodadas ? ` · ${rot.rodada}/${rot.totalRodadas}` : ''}`;
  if (rot.dataFifa) return _vel('dataFifa');
  const fase = _traduzirFaseAgenda(rot.fase);
  if (rot.jogo) return `${fase} · ${_vel('jogoN', { n: rot.jogo })}${rot.total ? `/${rot.total}` : ''}`;
  if (rot.perna) return `${fase} · ${_vel(rot.perna === 1 ? 'ida' : 'volta')}`;
  if (rot.unico) return `${fase} · ${_tempTr('vel.jogoUnico', 'Jogo único')}`;
  return fase;
}
function tagsFormatoPartida(rot, opts = {}) {
  const neutro = !!(rot?.neutro || opts.neutro);
  const ida = rot?.ida || opts.ida || null;
  const taca = rot?.taca || opts.taca || null;
  const tags = [];
  if (rot?.perna === 1) {
    tags.push(`<span class="pm-tag pm-ida">${esc(_tempTr('vel.tagIda', 'Ida (1/2)'))}</span>`);
  } else if (rot?.perna === 2) {
    tags.push(`<span class="pm-tag pm-volta">${esc(_tempTr('vel.tagVolta', 'Volta (2/2)'))}</span>`);
    if (ida && ida.pro != null && ida.contra != null) {
      tags.push(`<span class="pm-tag pm-placar-ida" dir="ltr">${esc(_tempTr('vel.placarIda', 'Ida: {pro}×{contra}', { pro: ida.pro, contra: ida.contra }))}</span>`);
    }
  } else if (rot?.unico && !rot?.rodada && !rot?.jogo) {
    tags.push(`<span class="pm-tag pm-unico">${esc(_tempTr('vel.jogoUnico', 'Jogo único'))}</span>`);
  }
  if (neutro) {
    tags.push(`<span class="pm-tag pm-neutro">${esc(_tempTr('vel.campoNeutro', 'Campo neutro'))}</span>`);
  }
  const tacaHtml = taca
    ? `<div class="pm-taca-jogo">${trofeuInline(taca)}<span>${esc(_tempTr('vel.tacaEmJogo', 'Taça em jogo: {nome}', { nome: _tempComp(taca) }))}</span></div>`
    : '';
  return `${tags.length ? `<div class="partida-meta-tags">${tags.join('')}</div>` : ''}${tacaHtml}`;
}
function badgeFaseDecisiva(rot) {
  if (!rot) return '';
  if (rot.fase === 'Final') {
    const txt = rot.decisiva ? `${_tempTr('desf.final', 'Final')} · ${_tempTr('desf.valeTitulo', 'Vale o título')}` : _tempTr('desf.final', 'Final');
    return `<span class="badge-final">★ ${esc(txt)}</span>`;
  }
  if (rot.taca && rot.decisiva) {
    const txt = `${_traduzirFaseAgenda(rot.fase)} · ${_tempTr('desf.valeTitulo', 'Vale o título')}`;
    return `<span class="badge-final">★ ${esc(txt)}</span>`;
  }
  if (rot.valeTitulo) {
    const extra = rot.ultima ? _tempTr('desf.ultimaRodada', 'Última rodada') : _tempTr('desf.rodadaDecisiva', 'Rodada decisiva');
    return `<span class="badge-titulo">★ ${esc(_tempTr('desf.valeTitulo', 'Vale o título'))} · ${esc(extra)}</span>`;
  }
  if (rot.ultima) return `<span class="badge-decisivo">${esc(_tempTr('desf.ultimaRodada', 'Última rodada'))}</span>`;
  if (rot.decisiva) {
    const ch = rot.rodada ? 'desf.rodadaDecisiva' : 'desf.jogoDecisivo';
    return `<span class="badge-decisivo">${esc(_tempTr(ch, rot.rodada ? 'Rodada decisiva' : 'Jogo decisivo'))}</span>`;
  }
  return '';
}
function renderCardDesfecho(d) {
  if (!d) return '';
  const st = d.status || 'fim';
  const badge = _tempTr('desf.' + st, st);
  const det = [];
  if (st === 'cortado') det.push(_tempTr('desf.cortadoLesao', 'Cortado da convocação por lesão'));
  else {
    if (d.fase && st !== 'campeao' && !(st === 'vice' && (d.fase === 'Vice' || d.fase === '2º lugar'))) det.push(_tempFase(d.fase));
    if (d.para) {
      const pNome = d.k === 'sel' ? _tempPais(d.para, d.para) : d.para;
      det.push(st === 'fim' ? `${_tempTr('resultado.campeao', 'Campeão')}: ${pNome}` : _tempTr('desf.caiuPara', 'para {nome}', { nome: pNome }));
    }
  }
  return `<div class="desfecho-card desfecho-${esc(st)}"><div class="desfecho-info">${trofeuInline(d.nome)}<b>${esc(_tempComp(d.nome))}</b>${det.length ? `<small>${esc(det.join(' · '))}</small>` : ''}</div><span class="desfecho-badge">${esc(badge)}</span></div>`;
}
function blocoDesfechosAgenda(ag) {
  if (!ag?.desfechos?.length) return '';
  return `<div class="desfechos-lista">${ag.desfechos.map(renderCardDesfecho).join('')}</div>`;
}
function blocoAusenciaAgenda(ag) {
  const avisoLes = [...(ag.avisos || [])].reverse().find(a => a.tipo === 'lesao');
  const lesaoAtiva = !!(ag.lesaoAtual || (ag.fora > 0 && ag.foraMotivo === 'lesao'));
  const blocos = [];
  if (lesaoAtiva) {
    const rest = ag.lesaoAtual?.restante ?? ag.fora;
    const total = ag.lesaoAtual?.jogos ?? avisoLes?.jogos ?? null;
    const txt = ag.lesaoAtual?.texto || ag.lesao || avisoLes?.texto || '';
    const volta = rest > 0 ? _tempTr('esc.voltaJogos', 'volta em {n} jogo(s)', { n: rest }) : _tempTr('esc.ultimoJogoFora', 'retorna no próximo jogo');
    const prog = total && total > rest ? ` · ${total - rest}/${total}` : '';
    blocos.push(`<div class="lesao-alerta" role="status"><div class="lesao-alerta-topo"><b>${esc(_tempTr('meio.deptMedico', 'Departamento médico:'))}</b><span class="lesao-alerta-volta">${esc(volta + prog)}</span></div>${txt ? `<span>${esc(txt)}</span>` : ''}${rest > 0 ? `<small>${esc(_vel('voltaEm', { n: rest }))}</small>` : ''}</div>`);
  } else if (ag.fora > 0) {
    const mot = ag.foraMotivo || 'imprevisto';
    const titulo = _tempTr('esc.motivo.' + mot, _vel('ausente.' + mot));
    const volta = _tempTr('esc.voltaJogos', 'volta em {n} jogo(s)', { n: ag.fora });
    blocos.push(`<div class="lesao-alerta" role="status"><div class="lesao-alerta-topo"><b>${esc(titulo)}</b><span class="lesao-alerta-volta">${esc(volta)}</span></div><small>${esc(_vel('voltaEm', { n: ag.fora }))}</small></div>`);
  }
  const outros = (ag.avisos || []).filter(a => !(lesaoAtiva && a.tipo === 'lesao') && (a.em === ag.feitos || (a.ate != null && ag.feitos < a.ate)));
  for (const a of outros) blocos.push(`<div class="alerta-box"><b>${esc(_tempTr('meio.deptMedico', 'Departamento médico:'))}</b> ${esc(a.texto)}</div>`);
  return blocos.join('');
}
const placarTxt = r => `${r.gp}–${r.gc}${r.pen ? ` (${r.pen[0]}–${r.pen[1]} ${_vel('pen')})` : ''}`;
const resultadoClasse = r => (r.gp > r.gc ? 'v' : r.gp < r.gc ? 'd' : 'e');
function participacao(r) {
  if (r.ausente) {
    if (r.ausente === 'lesao' && r.foraRestante != null) {
      return r.foraRestante > 0
        ? _tempTr('desf.lesionadoVolta', 'Lesionado · volta em {n} jogo(s)', { n: r.foraRestante })
        : _tempTr('desf.lesionadoUltimo', 'Lesionado · retorna no próximo jogo');
    }
    return _vel('ausente.' + r.ausente);
  }
  if (!r.jogou) return _vel('banco');
  const partes = [];
  if (r.gols) partes.push(`${r.gols} ${_tempTr(r.gols === 1 ? 'comum.gol' : 'comum.gols', r.gols === 1 ? 'gol' : 'gols')}`);
  if (r.ass) partes.push(`${r.ass} ${_tempTr(r.ass === 1 ? 'comum.assistencia' : 'comum.assistencias', r.ass === 1 ? 'assistência' : 'assistências')}`);
  if (ehGoleiro() && r.sg) partes.push(_tempTr('comum.semSofrerGol', 'sem sofrer gol'));
  if (typeof r.entrou === 'number' && r.entrou > 0) partes.push(_vel('entrou', { min: r.entrou }));
  if (r.saiu) partes.push(_tempTr('esc.saiu', "Saiu {min}'", { min: r.saiu }));
  return partes.join(' · ') || _vel('jogou');
}

function _blocoUltimosJogosAgenda(ag, btnEscUlt) {
  const ultimo = ag.hist[ag.hist.length - 1];
  if (!ultimo) return '';
  const st = somarComps([...Object.values(ag.st), ...ag.hist.filter(r => r.k === 'sel' && r.jogou).map(r => ({ ...r, jogos: 1 }))]);
  const notas = ag.hist.filter(r => r.jogou).map(r => r.nota), media = notas.length ? soma(notas, x => x) / notas.length : 0;
  const listaSem1 = Array.isArray(E?.parcial?.partidas) ? E.parcial.partidas : (Array.isArray(E?.parcial?.jogos) ? E.parcial.jogos : []);
  const totalRetro = ag.hist.length + (ag.metade === 2 ? listaSem1.length : 0);
  const btnRetro = typeof abrirModalRetrospectiva === 'function' && totalRetro > 0
    ? `<button type="button" class="btn-sec" data-a="retroModal" data-v="atual">${esc(_tempTr('retro.verTodos', 'Ver retrospectiva ({n})', { n: totalRetro }))}</button>`
    : '';
  return `<div class="bloco-sub"><div class="secao-topo"><h3>${esc(_vel('ultimos'))}</h3><div class="agenda-acoes-topo">${btnRetro}${btnEscUlt}</div></div>
    <div class="kpi-strip">
      <div class="kpi-box"><strong>${st.jogos}</strong><span>${esc(_tempTr('comum.jogos', 'jogos'))}</span></div>
      <div class="kpi-box"><strong>${ehGoleiro() ? st.def : st.gols}</strong><span>${esc(ehGoleiro() ? _tempTr('comum.defesas', 'defesas') : _tempTr('comum.gols', 'gols'))}</span></div>
      <div class="kpi-box"><strong>${ehGoleiro() ? st.sg : st.ass}</strong><span>${esc(ehGoleiro() ? _tempTr('comum.semSofrerGol', 'sem sofrer gol') : _tempTr('comum.assistencias', 'assistências'))}</span></div>
      <div class="kpi-box ${notaClasse(media)}"><strong>${_tempNota(media)}</strong><span>${esc(_tempTr('resultado.notaMedia', 'nota média'))}</span></div>
    </div>
    <ul class="ultimos-jogos">${ag.hist.slice(-6).reverse().map(linhaUltimoJogo).join('')}</ul></div>`;
}

function _btnEscalacaoUltimo(ultimo) {
  if (!ultimo?.escalacao || typeof renderBotaoEscalacao !== 'function') return '';
  const euUlt = meuTimeEm(ultimo);
  const [uCasa, uFora] = ultimo.casa ? [euUlt, ultimo.adv] : [ultimo.adv, euUlt];
  const uPlacar = ultimo.casa ? placarTxt(ultimo) : placarTxt({ gp: ultimo.gc, gc: ultimo.gp, pen: ultimo.pen && [ultimo.pen[1], ultimo.pen[0]] });
  return renderBotaoEscalacao('btn-esc-ult', {
    valor: 'ultimo',
    contexto: 'ultimo',
    texto: _tempTr('esc.btn', 'Escalação'),
    subtexto: `${nomeTime(ultimo.adv)} · ${placarTxt(ultimo)}`,
    title: _tempTr('esc.ultimoResumo', 'Jogo anterior: {confronto}', { confronto: `${nomeTime(uCasa)} ${uPlacar} ${nomeTime(uFora)}` })
  });
}

function telaAgendaConcluida(ag) {
  const c = meuClube(), ultimo = ag.hist[ag.hist.length - 1];
  const btnEscUlt = _btnEscalacaoUltimo(ultimo);
  const ehSem1 = ag.metade === 1 && !ag.encerradoPor;
  const subFim = ehSem1
    ? _tempTr('retro.fimSem1Titulo', 'Fim do 1º Semestre')
    : _tempTr('retro.fimTempTitulo', 'Fim da Temporada');
  const btnAvancar = ehSem1
    ? _tempTr('retro.btnIrMeio', 'Fechar 1º semestre e ver resumo')
    : _tempTr('retro.btnIrResultado', 'Encerrar e ver resultado da temporada');
  const lado = x => `<div class="confronto-time">${escudoTime(x, 'medio')}<b>${esc(nomeTime(x))}</b></div>`;

  let cardUltimo = '';
  if (ultimo) {
    const eu = meuTimeEm(ultimo);
    const [casa, fora] = ultimo.casa ? [eu, ultimo.adv] : [ultimo.adv, eu];
    const plCentro = ultimo.casa ? `${ultimo.gp} – ${ultimo.gc}` : `${ultimo.gc} – ${ultimo.gp}`;
    const penTxt = ultimo.pen
      ? `${ultimo.casa ? `${ultimo.pen[0]}–${ultimo.pen[1]}` : `${ultimo.pen[1]}–${ultimo.pen[0]}`} ${_vel('pen')}`
      : '';
    const partTxt = typeof _retroParticipacaoDetalhe === 'function' ? _retroParticipacaoDetalhe(ultimo) : participacao(ultimo);
    const tags = [
      badgeFaseDecisiva(ultimo.rot),
      tagsFormatoPartida(ultimo.rot, { neutro: ultimo.neutro, taca: ultimo.taca || ultimo.rot?.taca, ida: ultimo.ida || ultimo.rot?.ida })
    ].filter(Boolean).join('');
    cardUltimo = `<div class="ultimo-jogo-card ${classeCompAgenda(ultimo.comp || ultimo.k)}">
      <span class="esc-ctx-badge esc-ctx-ultimo confronto-ctx">${esc(_tempTr('retro.ultimoTitulo', 'Última partida disputada'))}</span>
      <p class="confronto-comp">${trofeuInline(ultimo.taca || ultimo.nome)} <b>${esc(_tempComp(ultimo.nome || ''))}</b>${ultimo.rot ? ` · ${esc(rotuloRodada(ultimo.rot))}` : ''}</p>
      ${tags ? `<div class="confronto-faixa">${tags}</div>` : ''}
      <div class="ultimo-jogo-placar">
        ${lado(casa)}
        <div class="ultimo-jogo-num" dir="ltr"><strong>${esc(plCentro)}</strong>${penTxt ? `<small>${esc(penTxt)}</small>` : ''}</div>
        ${lado(fora)}
      </div>
      <div class="ultimo-jogo-eu">
        <span>${esc(partTxt)}</span>
        ${ultimo.jogou && ultimo.nota ? `<span class="nota-pill ${notaClasse(ultimo.nota)}">${esc(_vel('nota'))} ${_tempNota(ultimo.nota)}</span>` : ''}
      </div>
      ${ultimo.desfecho ? renderCardDesfecho(ultimo.desfecho) : ''}
    </div>`;
  }

  const avisosAgenda = [
    typeof bannerLeiDoEx === 'function' ? bannerLeiDoEx() : '',
    blocoBotoesNovidadesAgenda(),
    blocoDesfechosAgenda(ag),
    _tempImprevistos(ag.imprevistos, E)
  ].filter(Boolean).join('');
  agendarModaisNovidadesAgenda();

  return `<section class="painel-jogo agenda">
    <div class="secao-topo">
      <div>
        <div class="sem-topo-linha"><span class="badge-semestre sem-${ag.metade}">${esc(_tempSem(ag.metade))}</span><span class="sub-etiqueta">${esc(subFim)}</span></div>
        <h2>${esc(c.nome)} · ${temporada(E.ano, c.pais)}</h2>
      </div>
      <span class="agenda-conta">${esc(_vel('disputadas', { n: ag.hist.length }))}</span>
    </div>
    <div class="agenda-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><span style="width:100%"></span></div>
    ${cardUltimo}
    <div class="ultimo-jogo-acoes">
      <button class="btn-primario btn-xl" data-a="agenda" data-v="fechar">${esc(btnAvancar)}</button>
      ${btnEscUlt}
    </div>
    ${avisosAgenda ? `<div class="agenda-avisos">${avisosAgenda}</div>` : ''}
    ${_blocoUltimosJogosAgenda(ag, '')}
    ${blocoQuadrosAgenda(ag)}
  </section>`;
}

function telaAgenda() {
  const ag = E.agenda, jogo = proximaPartida(ag);
  if (ag.aoVivo) return telaAoVivo();
  if (!jogo) return telaAgendaConcluida(ag);
  const c = meuClube(), vel = velocidadeAtual(), eu = meuTimeEm(jogo);
  if (!jogo.escalacao && typeof prepararEscalacaoProx === 'function') prepararEscalacaoProx(ag, jogo);
  const [casa, fora] = jogo.casa ? [eu, jogo.adv] : [jogo.adv, eu];
  const pct = Math.round(ag.i / ag.slots.length * 100);
  const ultimo = ag.hist[ag.hist.length - 1];
  const lado = x => `<div class="confronto-time">${escudoTime(x, 'medio')}<b>${esc(nomeTime(x))}</b></div>`;
  const btnEscUlt = _btnEscalacaoUltimo(ultimo);

  const faixaTags = [
    badgeFaseDecisiva(jogo.rot),
    tagsFormatoPartida(jogo.rot, { neutro: jogo.neutro, taca: jogo.rot?.taca, ida: jogo.rot?.ida, nomeComp: jogo.nome }),
    typeof tagConfrontoExtra === 'function' ? tagConfrontoExtra(jogo) : ''
  ].filter(Boolean).join('');
  const suspCPI = E.novidades?.suspensoCPI || 0;
  const ehCarrascoHoje = !!(jogo.k !== 'sel' && E.carrasco && (
    (jogo.adv?.id && jogo.adv.id === E.carrasco.clubeId) ||
    (jogo.adv?.nome && E.carrasco.clubeNome && jogo.adv.nome.toLowerCase() === E.carrasco.clubeNome.toLowerCase())
  ));
  const avisoCPI = suspCPI > 0
    ? `<div class="alerta-box" role="status"><b>${esc(_tempTr('novc.agenda.cpiTitulo', 'Suspensão da CPI do Futebol:'))}</b> ${esc(_tempTr('novc.agenda.cpiTexto', 'restam {n} jogo(s) de gancho. Você não pode entrar em campo no Modo Jogar até cumprir a pena.', { n: suspCPI }))}</div>`
    : '';
  const cardCarrascoHoje = ehCarrascoHoje && typeof renderCardCarrasco === 'function' ? renderCardCarrasco(E, jogo.adv) : '';
  const avisosAgenda = [
    typeof bannerLeiDoEx === 'function' ? bannerLeiDoEx() : '',
    blocoBotoesNovidadesAgenda(),
    avisoCPI,
    cardCarrascoHoje,
    blocoAusenciaAgenda(ag),
    avisoSelecao(ag, jogo),
    blocoDesfechosAgenda(ag),
    _tempImprevistos(ag.imprevistos, E)
  ].filter(Boolean).join('');
  agendarModaisNovidadesAgenda();

  return `<section class="painel-jogo agenda">
    <div class="secao-topo">
      <div>
        <div class="sem-topo-linha"><span class="badge-semestre sem-${ag.metade}">${esc(_tempSem(ag.metade))}</span><span class="sub-etiqueta">${esc(_vel(vel + '.nome'))}</span></div>
        <h2>${esc(nomeMes(jogo.mes))} · ${temporada(E.ano, c.pais)}</h2>
      </div>
      <span class="agenda-conta">${esc(_vel('disputadas', { n: ag.hist.length }))}</span>
    </div>
    <div class="agenda-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
    <div class="confronto ${classeCompAgenda(jogo.comp || jogo.k)}">
      <span class="esc-ctx-badge esc-ctx-prox confronto-ctx">${esc(_tempTr('esc.ctx.prox', 'Próximo jogo'))}</span>
      <p class="confronto-comp">${trofeuInline(jogo.rot?.taca || jogo.nome)} <b>${esc(_tempComp(jogo.nome || metaCompAgenda(jogo.comp || jogo.k)?.nome || ''))}</b> · ${esc(rotuloRodada(jogo.rot))}</p>
      <div class="confronto-faixa${faixaTags ? '' : ' vazia'}"${faixaTags ? '' : ' aria-hidden="true"'}>${faixaTags}</div>
      <div class="confronto-times">${lado(casa)}<span>×</span>${lado(fora)}</div>
    </div>
    ${controlesAgenda(vel, jogo)}
    ${avisosAgenda ? `<div class="agenda-avisos">${avisosAgenda}</div>` : ''}

    ${_blocoUltimosJogosAgenda(ag, btnEscUlt)}
    ${blocoQuadrosAgenda(ag)}
  </section>`;
}

// convocação e campanhas que já terminaram
function avisoSelecao(ag, jogo) {
  if (!ag.sel) return '';
  const nac = selecaoJogador(), feitos = ag.sel.tors.filter(T => T.item && !(ag.desfechos || []).some(d => d.k === 'sel' && d.nome === T.nome));
  const chips = feitos.map(T => `<span class="chip-selecao">${trofeuInline(T.nome)}${esc(_tempComp(T.nome))}: <b>${esc(_tempFase(T.item.fase))}</b></span>`).join('');
  const linha = jogo.k === 'sel' ? `<p class="convocado">${bandeira(nac.id)} <b>${esc(_vel('convocado', { pais: nomeTime(nac) }))}</b></p>` : '';
  return linha || chips ? `<div class="aviso-selecao">${linha}${chips}</div>` : '';
}

function linhaUltimoJogo(r) {
  const cls = resultadoClasse(r);
  const desf = r.desfecho ? ` · ${_tempTr('desf.' + r.desfecho.status, r.desfecho.status)}` : '';
  const tacaTxt = r.taca && r.taca !== r.nome ? ` · ${_tempComp(r.taca)}` : '';
  const pernaTxt = r.rot?.perna ? ` · ${_vel(r.rot.perna === 1 ? 'ida' : 'volta')}` : '';
  const mandoTxt = r.neutro
    ? ` · ${_tempTr('vel.campoNeutro', 'Campo neutro')}`
    : ` · ${_vel(r.casa ? 'casa' : 'fora')}`;
  return `<li><i class="res-${cls}">${esc(_vel('sigla.' + cls))}</i><strong>${esc(placarTxt(r))}</strong>
    <span class="uj-adv">${escudoTime(r.adv)}<span><b>${esc(nomeTime(r.adv))}</b><small>${esc(_tempComp(r.nome) + tacaTxt + pernaTxt + mandoTxt + desf)}</small></span></span>
    <span class="uj-eu">${esc(participacao(r))}</span>${r.jogou ? `<em class="${notaClasse(r.nota)}">${_tempNota(r.nota)}</em>` : ''}</li>`;
}

function controlesAgenda(vel, jogo) {
  const bt = (v, txt, cls = 'btn-sec') => `<button class="${cls}" data-a="agenda" data-v="${v}">${esc(txt)}</button>`;
  const eu = meuTimeEm(jogo), [pCasa, pFora] = jogo.casa ? [eu, jogo.adv] : [jogo.adv, eu];
  const btnEsc = typeof renderBotaoEscalacao === 'function'
    ? renderBotaoEscalacao('btn-esc-prox', {
        valor: 'prox',
        contexto: 'prox',
        texto: _tempTr('esc.btn', 'Escalação'),
        title: _tempTr('esc.proxResumo', 'Próximo confronto: {confronto}', { confronto: `${nomeTime(pCasa)} × ${nomeTime(pFora)}` })
      })
    : '';
  const camNum = typeof obterCamisaJogador === 'function' ? obterCamisaJogador(E) : (E.j.camisa || NUMERO[E.j.pos]);
  const btnVest = typeof abrirModalVestiarioVisual === 'function'
    ? `<button type="button" class="btn-sec" data-a="vestiarioVisual">${esc(_tempTr('novc.agenda.btnVest', 'Vestiário & Visual · #{n}', { n: camNum }))}</button>`
    : '';
  const mes = _vel('btnMes', { mes: nomeMes(jogo.mes) }), P = 'btn-primario btn-xl';
  const trocar = `<details class="trocar-vel"><summary>${esc(_vel('trocar'))}</summary>${seletorVelocidade()}</details>`;
  if (vel === 'boomer') {
    const tempo = tempoJogoAtual();
    const rotTempo = k => _tempTr('vel.tempo.' + k, k === 'jogar' ? 'Jogar' : k);
    const descTempo = k => _tempTr('vel.tempo.' + k + 'Desc', k === 'jogar' ? '4 min · 2 min/tempo' : '');
    const suspCPI = E.novidades?.suspensoCPI || 0;
    const btnJogoTxt = tempo === 'jogar'
      ? (suspCPI > 0 ? `${_vel('btnSimularJogo')} (${_tempTr('novc.agenda.suspCpiTag', 'Suspenso CPI')})` : _tempTr('vel.btnJogarPartida', 'Jogar partida'))
      : _vel(tempo === 'instante' ? 'btnSimularJogo' : 'btnAssistir');
    return `<div class="tempos" role="group" aria-label="${esc(_vel('tempo'))}">${Object.keys(TEMPOS_JOGO).map(k => {
      const desc = descTempo(k);
      return `<button type="button" class="${k === tempo ? 'on' : ''}" data-a="tempoJogo" data-v="${k}" aria-pressed="${k === tempo}"><b>${esc(rotTempo(k))}</b>${desc ? `<small>${esc(desc)}</small>` : ''}</button>`;
    }).join('')}</div>
      <div class="acoes">${bt('jogo', btnJogoTxt, P)}${btnEsc}${btnVest}${bt('mes', mes)}${bt('resto', _vel('btnSemestre'))}</div>${trocar}`;
  }
  const texto = { x: mes, y: _vel('btnSemestre'), z: _vel('btnRestoTemporada'), tiktok: _vel('btnCarreira') }[vel];
  return `<div class="acoes">${bt(vel === 'x' ? 'mes' : 'resto', texto, P)}${btnEsc}${btnVest}${vel === 'x' ? bt('resto', _vel('btnSemestre')) : ''}</div>${trocar}`;
}

function blocoQuadrosAgenda(ag) {
  if (typeof renderPainelQuadros === 'function' && typeof montarQuadrosAgenda === 'function') {
    const quadros = montarQuadrosAgenda(ag);
    if (Array.isArray(quadros) && quadros.length) {
      return renderPainelQuadros(quadros, { escopo: 'agenda', aberto: true, estilo: 'bloco' });
    }
  }
  return tabelaAoVivo(ag);
}

function tabelaAoVivo(ag) {
  const linhas = ordenarTabela(ag.lg.tab);
  if (!linhas.some(l => l.j)) return '';
  return `<details class="bloco-sub tabela-viva" open><summary><h3>${esc(_tempComp(ligaDe(meuClube()).nome))}</h3></summary>
    <div class="tabela-wrap"><table><thead><tr><th>#</th><th>${esc(_vel('tab.clube'))}</th><th>${esc(_vel('tab.pts'))}</th><th>${esc(_vel('tab.j'))}</th><th>${esc(_vel('tab.saldo'))}</th></tr></thead>
    <tbody>${linhas.map((l, i) => { const s = l.gp - l.gc; return `<tr class="${l.id === ag.clube ? 'minha' : ''}"><td>${i + 1}</td><td>${esc(clube(l.id).nome)}</td><td><b>${l.pts}</b></td><td>${l.j}</td><td dir="ltr">${s > 0 ? '+' : ''}${s}</td></tr>`; }).join('')}</tbody></table></div></details>`;
}

let _entrevistaAutoId = null, _bastidoresAutoRef = null;

function blocoBotoesNovidadesAgenda() {
  const btns = [];
  if (E?.entrevistaPendente && typeof abrirModalEntrevista === 'function') {
    btns.push(`<button type="button" class="btn-primario" data-a="abrirEntrevista">${esc(_tempTr('novc.agenda.btnEntrevista', 'Entrevista Coletiva'))}</button>`);
  }
  if (E?.novidades?.bastidoresPendente && typeof abrirModalBastidores === 'function') {
    const b = E.novidades.bastidoresPendente;
    const tit = b.tituloKey ? _tempTr(b.tituloKey, b.titulo || _tempTr('zb.cat.padrao', 'Bastidores'), b.vars) : (b.titulo || _tempTr('zb.cat.padrao', 'Bastidores'));
    btns.push(`<button type="button" class="btn-sec" data-a="abrirBastidores">${esc(tit)}</button>`);
  }
  return btns.length ? `<div class="acoes" style="margin:.4rem 0">${btns.join('')}</div>` : '';
}

function _abrirBastidoresPendente(ev) {
  if (!ev || typeof abrirModalBastidores !== 'function') return;
  abrirModalBastidores(ev, () => {
    if (E?.novidades) E.novidades.bastidoresPendente = null;
    if (typeof salvar === 'function') salvar();
    if (typeof render === 'function') render();
    else if (typeof desenhar === 'function') desenhar(false);
  });
}

function agendarModaisNovidadesAgenda() {
  if (typeof E === 'undefined' || !E || E.fase !== 'agenda' || E.agenda?.aoVivo) return;
  if (document.getElementById('modal-entrevista-nov') || document.getElementById('modal-bastidores-zoeira')) return;
  const ent = E.entrevistaPendente;
  if (ent && typeof abrirModalEntrevista === 'function') {
    if (_entrevistaAutoId !== ent.id) {
      _entrevistaAutoId = ent.id;
      setTimeout(() => {
        if (E?.entrevistaPendente?.id === ent.id && !document.getElementById('modal-entrevista-nov')) abrirModalEntrevista();
      }, 60);
    }
    return;
  }
  const bast = E.novidades?.bastidoresPendente;
  if (bast && typeof abrirModalBastidores === 'function' && _bastidoresAutoRef !== bast) {
    _bastidoresAutoRef = bast;
    setTimeout(() => {
      if (E?.novidades?.bastidoresPendente === bast && !document.getElementById('modal-entrevista-nov') && !document.getElementById('modal-bastidores-zoeira')) {
        _abrirBastidoresPendente(bast);
      }
    }, 60);
  }
}

ACOES.abrirEntrevista = () => { if (typeof abrirModalEntrevista === 'function') abrirModalEntrevista(); };
ACOES.abrirBastidores = () => { if (E?.novidades?.bastidoresPendente) _abrirBastidoresPendente(E.novidades.bastidoresPendente); };
ACOES.tempoJogo = v => { definirTempoJogo(v); salvar(); desenhar(false); };
ACOES.agenda = (v, b) => {
  if (typeof fecharModalEscalacao === 'function') fecharModalEscalacao();
  if (typeof fecharModalRetrospectiva === 'function') fecharModalRetrospectiva();
  document.getElementById('modal-vestiario-nov')?.remove();
  const vel = velocidadeAtual();
  let topo = true;
  if (v === 'jogo') {
    const bloqueadoCPI = (E.novidades?.suspensoCPI || 0) > 0 && tempoJogoAtual() === 'jogar';
    if (tempoJogoAtual() === 'instante' || bloqueadoCPI) { jogarProxima(false); topo = E.fase !== 'agenda' || !!E.agenda?.completa; }
    else {
      const av = comecarAoVivo(tempoJogoAtual());
      aoVivoPausado = false;
      if (av) window.OrientacaoPartida?.entrar(av.tempo === 'jogar' ? 'jogar' : 'assistido');
    }
  } else if (v === 'mes') { jogarMes(false); topo = E.fase !== 'agenda' || !!E.agenda?.completa; }
  else if (v === 'fechar') fecharAgendaSePronta();
  else {
    if (vel === 'tiktok' && !confirmarCarreiraInteira(b)) return;
    terminarAgenda();
  }
  salvar(); desenhar(topo);
};
