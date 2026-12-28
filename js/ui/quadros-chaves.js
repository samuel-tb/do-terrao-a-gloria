// ===== UI: RENDERIZAÇÃO DE CHAVEAMENTOS, INTERCONTINENTAL E MUNDIAL DE CLUBES =====
const _quadrosSubAba = Object.create(null);

function _qNomeFase(fase, ehDuelo) {
  const j0 = Array.isArray(fase?.jogos) ? fase.jogos[0] : null;
  const ehIdaVolta = j0 && (j0.unico === false || (Array.isArray(j0.pernas) && j0.pernas.length >= 2));
  if (ehDuelo) {
    if (ehIdaVolta) return _qTr('quadros.fase.final', 'Final');
    return _qTr('quadros.fase.duelo', 'Duelo único');
  }
  const raw = String(fase?.nome || fase?.fase || '').trim();
  const norm = raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (/africa.*asia.*pacifico/.test(norm)) return _qComp('Copa África-Ásia-Pacífico') || _qTr('quadros.fase.aap', 'Copa África-Ásia-Pacífico');
  if (/derbi.*americas/.test(norm)) return _qComp('Dérbi das Américas') || _qTr('quadros.fase.derbi', 'Dérbi das Américas');
  if (/challenger/.test(norm)) return _qComp('Copa Challenger') || _qTr('quadros.fase.challenger', 'Copa Challenger');
  if (!raw || norm === 'duelo' || norm === 'duelo unico' || norm === 'jogo unico') {
    if (fase?.tam === 2) return _qTr('quadros.fase.final', 'Final');
    if (fase?.tam === 4) return _qTr('quadros.fase.semifinal', 'Semifinal');
    if (fase?.tam === 8) return _qTr('quadros.fase.quartas', 'Quartas de final');
    if (fase?.tam === 16) return _qTr('quadros.fase.oitavas', 'Oitavas de final');
    if (fase?.tam === 32) return _qTr('quadros.fase.16avos', '16 avos de final');
    if (fase?.tam === 64) return _qTr('quadros.fase.32avos', '32 avos de final');
    return _qTr('quadros.fase.duelo', 'Duelo único');
  }
  if (/^final$|^decisao$/.test(norm)) return _qTr('quadros.fase.final', 'Final');
  if (/semi/.test(norm)) return _qTr('quadros.fase.semifinal', 'Semifinal');
  if (/quarta/.test(norm)) return _qTr('quadros.fase.quartas', 'Quartas de final');
  if (/oitava/.test(norm)) return _qTr('quadros.fase.oitavas', 'Oitavas de final');
  if (/16\s*avos|dezesseis|32\s*times/.test(norm)) return _qTr('quadros.fase.16avos', '16 avos de final');
  if (/32\s*avos|64\s*times/.test(norm)) return _qTr('quadros.fase.32avos', '32 avos de final');
  if (/preliminar|pre/.test(norm)) return _qTr('quadros.fase.preliminar', 'Fase preliminar');
  return typeof tFase === 'function' ? tFase(raw) : raw;
}

function _qVencedorLado(jogo) {
  if (!jogo) return null;
  const v = jogo.v;
  if (v === 'a' || v === 0) return 'a';
  if (v === 'b' || v === 1) return 'b';
  if (v != null && typeof v === 'object') {
    if (v.id && jogo.a?.id && v.id === jogo.a.id) return 'a';
    if (v.id && jogo.b?.id && v.id === jogo.b.id) return 'b';
  }
  if (v != null) {
    if (jogo.a?.id != null && v === jogo.a.id) return 'a';
    if (jogo.b?.id != null && v === jogo.b.id) return 'b';
    if (jogo.a?.nome && v === jogo.a.nome) return 'a';
    if (jogo.b?.nome && v === jogo.b.nome) return 'b';
  }
  if (jogo.ga != null && jogo.gb != null && jogo.ga !== jogo.gb) return jogo.ga > jogo.gb ? 'a' : 'b';
  return null;
}

function _qPenTexto(jogo, lado, venceu) {
  const pen = jogo?.pen;
  if (!pen) return '';
  const abrev = _qTr('quadros.penAbrev', 'P');
  const tit = esc(_qTr('quadros.penaltis', 'Decidido nos pênaltis'));
  if (Array.isArray(pen) && pen.length >= 2) {
    const val = lado === 'a' ? pen[0] : pen[1];
    return `<span class="chave-pen" title="${tit}">(${esc(val)} ${esc(abrev)})</span>`;
  }
  if (typeof pen === 'object' && pen.a != null && pen.b != null) {
    const val = lado === 'a' ? pen.a : pen.b;
    return `<span class="chave-pen" title="${tit}">(${esc(val)} ${esc(abrev)})</span>`;
  }
  if (venceu) return `<span class="chave-pen" title="${tit}">(${esc(abrev)})</span>`;
  return '';
}

function _qRenderLado(time, gols, lado, venc, jogo, ehSel) {
  const indef = !time || (!time.id && !time.nome);
  const venceu = venc === lado;
  const perdeu = venc && venc !== lado;
  const cls = ['chave-lado'];
  if (indef) cls.push('indefinido');
  if (time?.eu) cls.push('eu');
  if (venceu) cls.push('vencedor');
  else if (perdeu) cls.push('eliminado');
  const placar = gols != null ? esc(gols) : '–';
  const penHtml = _qPenTexto(jogo, lado, venceu);
  const nome = indef ? _qTr('quadros.aDefinir', 'A definir') : _qNomeTime(time, ehSel);
  return `<div class="${cls.join(' ')}">
    <span class="chave-lado-nome">${indef ? '' : _qIcone(time, ehSel)}<span title="${esc(nome)}">${esc(nome)}</span>${time?.eu ? `<span class="eu-tag">${esc(_qTr('quadros.voce', 'Você'))}</span>` : ''}</span>
    <span class="chave-placar">${penHtml}<span>${placar}</span></span>
  </div>`;
}

function _qRenderMetaJogo(jogo) {
  if (!jogo) return '';
  const partes = [];
  const pernas = Array.isArray(jogo.pernas) ? jogo.pernas : null;
  if (pernas && pernas.length >= 2) {
    const p1 = pernas[0], p2 = pernas[1];
    const s1 = p1?.ga != null && p1?.gb != null ? `${p1.ga}–${p1.gb}` : '–';
    const s2 = p2?.ga != null && p2?.gb != null ? `${p2.ga}–${p2.gb}` : '–';
    partes.push(`<span class="chave-perna">${esc(_qTr('quadros.ida', 'Ida'))} <b dir="ltr">${esc(s1)}</b></span>`);
    partes.push(`<span class="chave-perna">${esc(_qTr('quadros.volta', 'Volta'))} <b dir="ltr">${esc(s2)}</b></span>`);
    partes.push(`<span class="chave-tag chave-tag-agr">${esc(_qTr('quadros.agregado', 'Agregado'))}</span>`);
  } else if (pernas && pernas.length === 1) {
    const p1 = pernas[0];
    const s1 = p1?.ga != null && p1?.gb != null ? `${p1.ga}–${p1.gb}` : '–';
    partes.push(`<span class="chave-perna">${esc(_qTr('quadros.ida', 'Ida'))} <b dir="ltr">${esc(s1)}</b></span>`);
    partes.push(`<span class="chave-tag">${esc(_qTr('quadros.voltaPendente', 'Volta pendente'))}</span>`);
  } else if (jogo.unico) {
    partes.push(`<span class="chave-tag">${esc(_qTr('quadros.jogoUnico', 'Jogo único'))}</span>`);
  }
  if (jogo.neutro) {
    partes.push(`<span class="chave-tag chave-tag-neutro">${esc(_qTr('quadros.campoNeutro', 'Campo neutro'))}</span>`);
  }
  return partes.length ? `<div class="chave-meta-bar">${partes.join('')}</div>` : '';
}

function _qRenderChave(q, ehDuelo = false) {
  const fases = Array.isArray(q.fases) ? q.fases.filter(f => f && Array.isArray(f.jogos)) : [];
  if (!fases.length) return `<p class="quadro-vazio">${esc(_qTr('quadros.semJogos', 'Nenhum jogo disputado até o momento.'))}</p>`;
  const ehSel = !!q.bandeira;
  const ehInter = q.formato === 'intercontinental' || q.id === 'intercontinental';
  const multi = fases.length > 1;

  const colunas = fases.map((f, idx) => {
    const ehFinal = ehDuelo || (ehInter
      ? idx === fases.length - 1
      : (f.tam === 2 || (idx === fases.length - 1 && /^final/i.test(String(f.nome || f.fase || '').trim()))));
    const tacaCab = (ehInter || ehDuelo) && f.taca ? trofeuInline(f.taca) : '';
    const diretoFinalHtml = ehInter && ehFinal
      ? `<div class="chave-direto-final">★ ${esc(_qTr('quadros.entraFinal', 'Campeão europeu entra direto na final'))}</div>`
      : '';
    const jogosHtml = f.jogos.map(j => {
      const venc = _qVencedorLado(j);
      const cls = `chave-jogo${(j?.a?.eu || j?.b?.eu) ? ' tem-eu' : ''}${ehFinal ? ' eh-final' : ''}`;
      return `<article class="${cls}">${_qRenderLado(j?.a, j?.ga, 'a', venc, j, ehSel)}${_qRenderLado(j?.b, j?.gb, 'b', venc, j, ehSel)}${_qRenderMetaJogo(j)}</article>`;
    }).join('');
    return `<div class="chave-fase${ehFinal ? ' eh-final' : ''}${ehInter ? ' eh-inter' : ''}">
      <div class="chave-fase-cab"><span class="chave-fase-tit">${tacaCab}<span>${esc(_qNomeFase(f, ehDuelo))}</span></span></div>
      ${diretoFinalHtml}
      <div class="chave-jogos">${jogosHtml || `<p class="quadro-vazio">${esc(_qTr('quadros.aDefinir', 'A definir'))}</p>`}</div>
    </div>`;
  }).join('');

  const campBox = q.campeao ? `<div class="chave-campeao-col"><div class="chave-campeao-card">
    ${trofeuInline(q.comp || q.nome)}
    <small>${esc(_qTr('quadros.campeao', 'Campeão'))}</small>
    <strong>${_qIcone(q.campeao, ehSel)}<span>${esc(_qNomeTime(q.campeao, ehSel))}</span></strong>
    ${q.campeao.eu ? `<span class="eu-tag">${esc(_qTr('quadros.voce', 'Você'))}</span>` : ''}
  </div></div>` : '';

  return `${multi ? `<p class="chave-dica">${esc(_qTr('quadros.scrollDica', 'Deslize para o lado para ver todas as fases'))}</p>` : ''}
    <div class="chave-scroll"><div class="chave-colunas${ehDuelo ? ' eh-duelo' : ''}">${colunas}${campBox}</div></div>`;
}

function _qRenderGruposMundial(q) {
  const grupos = Array.isArray(q.grupos) ? q.grupos : [];
  if (!grupos.length) return `<p class="quadro-vazio">${esc(_qTr('quadros.semJogos', 'Nenhum jogo disputado até o momento.'))}</p>`;
  const voce = esc(_qTr('quadros.voce', 'Você'));
  const cards = grupos.map((g, idx) => {
    const letra = g.letra || String(g.nome || '').replace(/^Grupo\s+/i, '').trim() || String.fromCharCode(65 + idx);
    const tit = _qTr('quadros.grupoLetra', 'Grupo {letra}', { letra });
    const linhas = Array.isArray(g.tabela) ? g.tabela : [];
    const temEu = linhas.some(l => l.eu);
    const corpo = linhas.map((l, pos) => {
      const z = pos < 2 || l.zona === 'classif' ? 'z-classif' : '';
      const sgVal = l.sg != null ? Number(l.sg) : ((l.gp ?? 0) - (l.gc ?? 0));
      const sgCls = sgVal > 0 ? ' sg-pos' : sgVal < 0 ? ' sg-neg' : '';
      const sgTxt = `${sgVal > 0 ? '+' : ''}${sgVal}`;
      const cls = `${z}${l.eu ? ' eu' : ''}`.trim();
      return `<tr${cls ? ` class="${cls}"` : ''}>
        <td class="col-pos">${pos + 1}</td>
        <td class="col-clube"><span class="clube-linha">${_qIcone(l, false)}<span>${esc(_qNomeTime(l, false))}</span>${l.eu ? `<span class="eu-tag">${voce}</span>` : ''}</span></td>
        <td class="col-num col-pts">${l.pts ?? 0}</td>
        <td class="col-num">${l.j ?? 0}</td>
        <td class="col-num">${l.v ?? 0}</td>
        <td class="col-num">${l.e ?? 0}</td>
        <td class="col-num">${l.d ?? 0}</td>
        <td class="col-num${sgCls}" dir="ltr">${sgTxt}</td>
      </tr>`;
    }).join('');
    return `<section class="mundial-grupo-card${temEu ? ' tem-eu' : ''}">
      <div class="mundial-grupo-cab"><h5>${esc(tit)}</h5>${temEu ? `<span class="eu-tag">${voce}</span>` : ''}</div>
      <div class="tabela-wrap">
        <table class="tabela-quadro tabela-grupo-mini">
          <thead><tr>
            <th class="col-pos">${esc(_qTr('quadros.col.pos', '#'))}</th>
            <th class="col-clube">${esc(_qTr('quadros.col.clube', 'Clube'))}</th>
            <th class="col-num"><abbr title="${esc(_qTr('quadros.col.ptsTit', 'Pontos'))}">${esc(_qTr('quadros.col.pts', 'PTS'))}</abbr></th>
            <th class="col-num"><abbr title="${esc(_qTr('quadros.col.jTit', 'Jogos'))}">${esc(_qTr('quadros.col.j', 'J'))}</abbr></th>
            <th class="col-num"><abbr title="${esc(_qTr('quadros.col.vTit', 'Vitórias'))}">${esc(_qTr('quadros.col.v', 'V'))}</abbr></th>
            <th class="col-num"><abbr title="${esc(_qTr('quadros.col.eTit', 'Empates'))}">${esc(_qTr('quadros.col.e', 'E'))}</abbr></th>
            <th class="col-num"><abbr title="${esc(_qTr('quadros.col.dTit', 'Derrotas'))}">${esc(_qTr('quadros.col.d', 'D'))}</abbr></th>
            <th class="col-num"><abbr title="${esc(_qTr('quadros.col.sgTit', 'Saldo de gols'))}">${esc(_qTr('quadros.col.sg', 'SG'))}</abbr></th>
          </tr></thead>
          <tbody>${corpo}</tbody>
        </table>
      </div>
    </section>`;
  }).join('');
  return `<div class="mundial-grupos-grid">${cards}</div>
    <div class="classif-legenda"><span><i class="lg-sobe"></i>${esc(_qTr('quadros.zona.classif', 'Avança ao mata-mata'))}</span></div>`;
}

function _qRenderMundial(q, escopo = 'padrao') {
  const temGrupos = Array.isArray(q.grupos) && q.grupos.length > 0;
  const temFases = Array.isArray(q.fases) && q.fases.length > 0;
  if (!temGrupos && !temFases) return `<p class="quadro-vazio">${esc(_qTr('quadros.semJogos', 'Nenhum jogo disputado até o momento.'))}</p>`;
  if (!temGrupos) return _qRenderChave(q, false);
  if (!temFases) return `<h5 class="quadro-subtitulo">${esc(_qTr('quadros.faseGrupos', 'Fase de grupos'))}</h5>${_qRenderGruposMundial(q)}`;

  const chaveSub = `${escopo}::mundial`;
  const euNoMata = q.fases.some(f => f.jogos?.some(j => j.a?.eu || j.b?.eu));
  const ativa = _quadrosSubAba[chaveSub] || (euNoMata ? 'mata' : 'grupos');
  _quadrosSubAba[chaveSub] = ativa;

  const subAbas = `<div class="mundial-subabas" role="tablist">
    <button type="button" role="tab" class="mundial-subaba${ativa === 'grupos' ? ' on' : ''}" data-a="quadroSubAba" data-v="${esc(escopo)}::grupos" aria-selected="${ativa === 'grupos'}">${esc(_qTr('quadros.gruposTab', 'Grupos (A–H)'))}</button>
    <button type="button" role="tab" class="mundial-subaba${ativa === 'mata' ? ' on' : ''}" data-a="quadroSubAba" data-v="${esc(escopo)}::mata" aria-selected="${ativa === 'mata'}">${esc(_qTr('quadros.mataMata', 'Mata-mata'))}</button>
  </div>`;
  return `${subAbas}${ativa === 'mata' ? _qRenderChave(q, false) : _qRenderGruposMundial(q)}`;
}
