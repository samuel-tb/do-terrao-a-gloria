// ===== UI: MÍDIA VISUAL FOTOGRÁFICA & PLAYERS INTERATIVOS DA REDE SOCIAL =====
// Fotos realistas 16:9 por cena + escudos/bandeiras/troféus reais + player interativo
// para flagras em vídeo vazado e áudios de bastidores.

const RSM_FOTOS = {
  paparazzi_noite: [
    'imagens/rede-social/flagra-balada.jpg',
    'imagens/rede-social/flagra-balada-2.jpg',
    'imagens/rede-social/flagra-balada-3.jpg'
  ],
  paparazzi_festa: [
    'imagens/rede-social/festa-secreta.jpg',
    'imagens/rede-social/festa-secreta-2.jpg',
    'imagens/rede-social/festa-secreta-3.jpg'
  ],
  paparazzi_heli: [
    'imagens/rede-social/helicoptero-ct.jpg',
    'imagens/rede-social/helicoptero-ct-2.jpg'
  ],
  vestiario_audio: [
    'imagens/rede-social/bastidores-audio.jpg',
    'imagens/rede-social/bastidores-audio-2.jpg'
  ],
  vestiario_clima: [
    'imagens/rede-social/treino-briga.jpg',
    'imagens/rede-social/treino-briga-2.jpg',
    'imagens/rede-social/treino-briga-3.jpg'
  ],
  vestiario_lesao: [
    'imagens/rede-social/lesao-campo.jpg',
    'imagens/rede-social/lesao-campo-2.jpg'
  ],
  aeroporto: [
    'imagens/rede-social/aeroporto-rumor.jpg',
    'imagens/rede-social/aeroporto-rumor-2.jpg',
    'imagens/rede-social/aeroporto-rumor-3.jpg'
  ],
  contrato: [
    'imagens/rede-social/contrato-mercado.jpg',
    'imagens/rede-social/contrato-mercado-2.jpg'
  ],
  contrato_arabia: [
    'imagens/rede-social/arabia-jatinho.jpg',
    'imagens/rede-social/arabia-jatinho-2.jpg'
  ],
  gramado: [
    'imagens/rede-social/estadio-gol.jpg',
    'imagens/rede-social/estadio-gol-2.jpg',
    'imagens/rede-social/estadio-gol-3.jpg'
  ],
  goleiro: [
    'imagens/rede-social/goleiro-defesa.jpg',
    'imagens/rede-social/goleiro-defesa-2.jpg'
  ],
  titulo: [
    'imagens/rede-social/titulo-festa.jpg',
    'imagens/rede-social/titulo-festa-2.jpg'
  ],
  torcida: [
    'imagens/rede-social/titulo-festa.jpg',
    'imagens/rede-social/estadio-gol-2.jpg',
    'imagens/rede-social/titulo-festa-2.jpg'
  ],
  torcida_protesto: [
    'imagens/rede-social/torcida-protesto.jpg',
    'imagens/rede-social/treino-briga-3.jpg'
  ],
  torcida_desembarque: [
    'imagens/rede-social/aeroporto-rumor.jpg',
    'imagens/rede-social/aeroporto-rumor-2.jpg',
    'imagens/rede-social/aeroporto-rumor-3.jpg'
  ],
  lei_ex: [
    'imagens/rede-social/estadio-gol.jpg',
    'imagens/rede-social/estadio-gol-3.jpg',
    'imagens/rede-social/estadio-gol-2.jpg'
  ],
  manchete: [
    'imagens/rede-social/coletiva-imprensa.jpg',
    'imagens/rede-social/coletiva-imprensa-2.jpg'
  ],
  manchete_escandalo: [
    'imagens/rede-social/escandalo-luxo.jpg',
    'imagens/rede-social/escandalo-luxo-2.jpg'
  ]
};

function _rsmEsc(s) {
  return typeof esc === 'function'
    ? esc(s)
    : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function _rsmT(chave, vars, fallback) {
  if (typeof t === 'function') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  return fallback || chave;
}

function _rsmComp(nome) {
  if (!nome) return '';
  return typeof tCompeticao === 'function' ? tCompeticao(nome) : String(nome);
}

function _rsmHashStr(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function _rsmFotoChave(m) {
  const chaveVar = m.variante ? `${m.tipo}_${m.variante}` : '';
  if (chaveVar && RSM_FOTOS[chaveVar]) return chaveVar;
  if (m.tipo === 'paparazzi') return 'paparazzi_noite';
  if (m.tipo === 'vestiario') return 'vestiario_audio';
  return RSM_FOTOS[m.tipo] ? m.tipo : 'manchete';
}

function _rsmFotoSrc(m, postId = 0, usadas = null) {
  const chave = _rsmFotoChave(m);
  const lista = RSM_FOTOS[chave] || RSM_FOTOS.manchete;
  if (!Array.isArray(lista)) return lista;
  if (lista.length === 1) return lista[0];
  const baseStr = `${chave}|${postId || 0}|${m.seed || 0}|${m.jogador || ''}|${m.clube || ''}|${m.clube2 || ''}`;
  let idx = _rsmHashStr(baseStr) % lista.length;
  if (usadas && usadas[chave] === idx) {
    idx = (idx + 1) % lista.length;
  }
  if (usadas) usadas[chave] = idx;
  return lista[idx];
}

function _rsmClubeInfo(nome) {
  if (!nome) return null;
  if (typeof resolverClubeVisual === 'function') {
    const c = resolverClubeVisual(nome, false);
    if (c) return c;
  }
  if (typeof E !== 'undefined' && E?.clubes) {
    for (const c of Object.values(E.clubes)) {
      if (c?.nome === nome) return c;
    }
  }
  return null;
}

function _rsmCoresClube(nome, def1 = '#1656b8', def2 = '#0b1e3d') {
  const c = _rsmClubeInfo(nome);
  if (c) return [c.c1 || def1, c.c2 || def2];
  return [def1, def2];
}

function _rsmEscudo(nome, cls = 'rs-m-esc') {
  if (!nome) return '';
  const info = _rsmClubeInfo(nome);
  if (info?.convidadaSel && typeof bandeira === 'function') {
    return `<span class="${cls} rs-m-flag" aria-hidden="true">${bandeira(info.id)}</span>`;
  }
  if (typeof SELECOES !== 'undefined' && typeof bandeira === 'function') {
    for (const [id, sel] of Object.entries(SELECOES)) {
      if (sel?.nome === nome) return `<span class="${cls} rs-m-flag" aria-hidden="true">${bandeira(id)}</span>`;
    }
  }
  if (typeof IMAGENS !== 'undefined' && IMAGENS.clubes?.[nome]) {
    return `<img class="${cls}" src="${_rsmEsc(IMAGENS.clubes[nome])}" alt="" decoding="async" loading="lazy" data-fb="clube" data-nome="${_rsmEsc(nome)}" data-classe="${cls}">`;
  }
  if (typeof escudoInline === 'function') {
    const html = escudoInline(nome, cls);
    if (html) return html;
  }
  const sigla = String(nome).replace(/[^A-Za-zÀ-ÿ0-9 ]/g, '').trim().slice(0, 3).toUpperCase() || 'FC';
  return `<span class="${cls} rs-m-esc-fb" aria-hidden="true">${_rsmEsc(sigla)}</span>`;
}

function _rsmTrofeuImg(comp) {
  if (!comp || typeof imagemTrofeu !== 'function') return '';
  const src = imagemTrofeu(comp);
  if (!src) return '';
  return `<img class="rs-m-trofeu" src="${_rsmEsc(src)}" alt="" decoding="async" loading="lazy">`;
}

function _rsmHorarioCam(seed) {
  const s = Math.abs(Number(seed) || 42);
  const h = String((s % 4) + 1).padStart(2, '0');
  const m = String((s * 7) % 60).padStart(2, '0');
  return `${h}:${m}`;
}

function _rsmDuracaoSeg(seed, base = 8, faixa = 6) {
  const s = Math.abs(Number(seed) || 19);
  return base + (s % faixa);
}

function _rsmFmtTempo(seg) {
  const s = Math.max(0, Math.floor(Number(seg) || 0));
  return `0:${String(s).padStart(2, '0')}`;
}

function _rsmNotaCls(notaNum) {
  const n = Number(notaNum) || 0;
  if (!n) return '';
  if (n >= 7.8) return 'rs-m-nota-alta';
  if (n >= 6.8) return 'rs-m-nota-ok';
  return 'rs-m-nota-baixa';
}

function _rsmPlacarFmt(placar) {
  if (!placar) return '';
  return String(placar).replace(/\s*[xX×]\s*/, ' - ');
}

function _rsmPlacarBox(m, compTxt) {
  const placarFmt = _rsmPlacarFmt(m.placar);
  return `<div class="rs-m-placar-tv">
    <div class="rs-m-time rs-m-time-esq">
      ${_rsmEscudo(m.clube, 'rs-m-esc')}
      <span class="rs-m-time-nome">${_rsmEsc(m.clube || '')}</span>
    </div>
    <div class="rs-m-score-wrap" dir="ltr">
      <span class="rs-m-score">${_rsmEsc(placarFmt || 'VS')}</span>
      ${compTxt ? `<span class="rs-m-comp-mini">${_rsmEsc(compTxt)}</span>` : ''}
    </div>
    <div class="rs-m-time rs-m-time-dir">
      <span class="rs-m-time-nome">${_rsmEsc(m.clube2 || '')}</span>
      ${_rsmEscudo(m.clube2, 'rs-m-esc')}
    </div>
  </div>`;
}

function _rsmStatsPills(m, varsFmt) {
  const pills = [];
  if (m.gols > 0) pills.push(`<span class="rs-m-stat">${_rsmEsc(_rsmT('comum.colG', null, 'G'))} ${m.gols}</span>`);
  if (m.ass > 0) pills.push(`<span class="rs-m-stat">${_rsmEsc(_rsmT('comum.colA', null, 'A'))} ${m.ass}</span>`);
  if (m.def > 0) pills.push(`<span class="rs-m-stat">${_rsmEsc(_rsmT('comum.colDef', null, 'Def'))} ${m.def}</span>`);
  if (varsFmt.nota && varsFmt.nota !== '-') {
    pills.push(`<span class="rs-m-nota ${_rsmNotaCls(m.notaNum || varsFmt.notaNum)}">${_rsmEsc(varsFmt.nota)}</span>`);
  }
  return pills.join('');
}

function _rsmCorpoBroadcast(m, varsFmt, compTxt) {
  const jogador = m.jogador || varsFmt.jogador || '';
  const stats = _rsmStatsPills(m, varsFmt);
  return `${_rsmPlacarBox(m, compTxt)}
    ${(jogador || stats) ? `<div class="rs-m-rodape-tv">
      <span class="rs-m-jogador">${_rsmEsc(jogador)}</span>
      <div class="rs-m-stats">${stats}</div>
    </div>` : ''}`;
}

function _rsmCorpoMercado(m, varsFmt) {
  const jogador = m.jogador || varsFmt.outroJogador || varsFmt.jogador || '';
  const valor = varsFmt.valorMidia || (m.valorEurMi && varsFmt.valor) || '';
  const temDestino = !!m.clube2;
  return `<div class="rs-m-merc-head">
      <span class="rs-m-titulo-card">${_rsmEsc(jogador)}</span>
      ${valor ? `<span class="rs-m-pill">${_rsmEsc(valor)}</span>` : ''}
    </div>
    <div class="rs-m-rota${temDestino ? '' : ' rs-m-rota-solo'}">
      <div class="rs-m-clube-chip">${_rsmEscudo(m.clube, 'rs-m-esc rs-m-esc-p')}<span>${_rsmEsc(m.clube || '')}</span></div>
      ${temDestino ? `<span class="rs-m-seta" aria-hidden="true">→</span>
      <div class="rs-m-clube-chip">${_rsmEscudo(m.clube2, 'rs-m-esc rs-m-esc-p')}<span>${_rsmEsc(m.clube2)}</span></div>` : ''}
    </div>`;
}

function _rsmCorpoTitulo(m, compTxt) {
  const trofeuHtml = _rsmTrofeuImg(m.comp);
  return `<div class="rs-m-titulo-grid">
      ${_rsmEscudo(m.clube, 'rs-m-esc rs-m-esc-g')}
      <div class="rs-m-titulo-txt">
        <span class="rs-m-titulo-card">${_rsmEsc(m.clube || '')}</span>
        ${compTxt ? `<span class="rs-m-sub">${_rsmEsc(compTxt)}${m.ano ? ` · ${_rsmEsc(m.ano)}` : ''}</span>` : ''}
      </div>
      ${trofeuHtml}
    </div>`;
}

function _rsmCorpoLeiEx(m, varsFmt) {
  const jogador = m.jogador || varsFmt.jogador || '';
  return `<div class="rs-m-lei-duelo">
      <div class="rs-m-time rs-m-time-esq">
        ${_rsmEscudo(m.clube, 'rs-m-esc')}
        <span class="rs-m-time-nome">${_rsmEsc(m.clube || '')}</span>
      </div>
      <span class="rs-m-vs">VS</span>
      <div class="rs-m-time rs-m-time-dir">
        <span class="rs-m-time-nome">${_rsmEsc(m.clube2 || '')}</span>
        ${_rsmEscudo(m.clube2, 'rs-m-esc')}
      </div>
    </div>
    ${jogador ? `<div class="rs-m-rodape-tv"><span class="rs-m-jogador">${_rsmEsc(jogador)}</span></div>` : ''}`;
}

function _rsmCorpoEditorial(m, varsFmt, compTxt, contextoTxt) {
  const jogador = m.jogador || varsFmt.jogador || varsFmt.outroJogador || '';
  const stats = _rsmStatsPills(m, varsFmt);
  if (m.placar && m.clube2) {
    return _rsmCorpoBroadcast(m, varsFmt, compTxt);
  }
  const sub = m.clube2
    ? `${m.clube || ''} · ${m.clube2}`
    : (compTxt || m.clube || contextoTxt || '');
  return `<div class="rs-m-edit-row">
      <div class="rs-m-edit-escudos">
        ${_rsmEscudo(m.clube, 'rs-m-esc')}
        ${m.clube2 ? _rsmEscudo(m.clube2, 'rs-m-esc rs-m-esc-p') : ''}
      </div>
      <div class="rs-m-edit-info">
        <span class="rs-m-titulo-card">${_rsmEsc(jogador || m.clube || '')}</span>
        ${sub && sub !== (jogador || m.clube) ? `<span class="rs-m-sub">${_rsmEsc(sub)}</span>` : ''}
      </div>
      ${stats ? `<div class="rs-m-stats">${stats}</div>` : ''}
    </div>`;
}

function _rsmPlayerAudio(durSeg) {
  const alturas = [38, 72, 54, 92, 64, 42, 86, 98, 58, 76, 46, 84, 62, 40];
  const barras = alturas.map((h, i) => `<i style="--h:${h}%;--d:${(i % 5) * 0.12}s"></i>`).join('');
  return `<div class="rs-m-audio-bar">
    <button type="button" class="rs-m-audio-btn" data-a="rsTocarMidia" aria-label="${_rsmEsc(_rsmT('rs.midia.reproduzirAudio', null, 'Reproduzir áudio'))}">
      <span class="rs-m-ico-play" aria-hidden="true">▶</span>
      <span class="rs-m-ico-pause" aria-hidden="true">❚❚</span>
    </button>
    <div class="rs-m-wave" aria-hidden="true">${barras}</div>
    <span class="rs-m-tempo" data-dur="${durSeg}">0:00 / ${_rsmFmtTempo(durSeg)}</span>
  </div>`;
}

function renderMidiaPostSocial(m, varsFmt = {}, contextoTxt = '', postId = 0, usadas = null) {
  if (!m || !m.tipo) return '';
  const [c1, c2] = _rsmCoresClube(m.clube);
  const [d1] = _rsmCoresClube(m.clube2, '#991b1b', '#1e293b');
  const selo = _rsmT(`rs.midia.selo.${m.tipo}`, null, m.tipo.toUpperCase());
  const compTxt = _rsmComp(m.comp || varsFmt.comp || '');
  const legVars = {
    jogador: m.jogador || varsFmt.jogador || varsFmt.outroJogador || '',
    clube: m.clube || varsFmt.clube || '',
    clubeOrigem: m.clube || varsFmt.clubeOrigem || '',
    clubeDestino: m.clube2 || varsFmt.clubeDestino || '',
    clubeAtual: m.clube || varsFmt.clubeAtual || '',
    clubeEx: m.clube2 || varsFmt.clubeEx || '',
    adv: m.clube2 || varsFmt.adv || '',
    placar: m.placar || varsFmt.placar || '',
    nota: varsFmt.nota || '',
    comp: compTxt
  };
  const legenda = m.legendaKey ? _rsmT(m.legendaKey, legVars, '') : '';
  const ehVideo = m.modo === 'video' || m.tipo === 'paparazzi';
  const ehAudio = m.modo === 'audio' || (m.tipo === 'vestiario' && m.variante === 'audio');
  const durSeg = _rsmDuracaoSeg(m.seed, ehAudio ? 11 : 8, 6);
  const fotoSrc = _rsmFotoSrc(m, postId, usadas);

  let metaDir = '';
  if (ehVideo) {
    metaDir = `<span class="rs-m-rec"><i></i>REC · ${_rsmEsc(_rsmHorarioCam(m.seed))}</span>`;
  } else if (compTxt && !['gramado', 'goleiro', 'titulo'].includes(m.tipo)) {
    metaDir = `<span class="rs-m-meta">${_rsmEsc(compTxt)}</span>`;
  } else if (m.ano) {
    metaDir = `<span class="rs-m-meta">${_rsmEsc(m.ano)}</span>`;
  }

  let corpo = '';
  if (m.tipo === 'gramado' || m.tipo === 'goleiro') {
    corpo = _rsmCorpoBroadcast(m, varsFmt, compTxt);
  } else if (m.tipo === 'contrato' || m.tipo === 'aeroporto') {
    corpo = _rsmCorpoMercado(m, varsFmt);
  } else if (m.tipo === 'titulo') {
    corpo = _rsmCorpoTitulo(m, compTxt);
  } else if (m.tipo === 'lei_ex') {
    corpo = _rsmCorpoLeiEx(m, varsFmt);
  } else {
    corpo = _rsmCorpoEditorial(m, varsFmt, compTxt, contextoTxt);
  }

  const centroVideo = ehVideo
    ? `<button type="button" class="rs-m-play-btn" data-a="rsTocarMidia" aria-label="${_rsmEsc(_rsmT('rs.midia.reproduzirVideo', null, 'Reproduzir vídeo'))}">
        <span class="rs-m-ico-play" aria-hidden="true">▶</span>
        <span class="rs-m-ico-pause" aria-hidden="true">❚❚</span>
      </button>`
    : '';
  const barraVideo = ehVideo
    ? `<div class="rs-m-vbar">
        <div class="rs-m-vtrack"><div class="rs-m-vfill"></div></div>
        <span class="rs-m-tempo" data-dur="${durSeg}">0:00 / ${_rsmFmtTempo(durSeg)}</span>
      </div>`
    : '';
  const barraAudio = ehAudio ? _rsmPlayerAudio(durSeg) : '';

  const varCls = m.variante ? ` rs-mv-${_rsmEsc(m.variante)}` : '';
  const modoCls = ehVideo ? ' rs-m-video' : (ehAudio ? ' rs-m-audio' : '');
  const estilo = `--m-c1:${_rsmEsc(c1)};--m-c2:${_rsmEsc(c2)};--m-d1:${_rsmEsc(d1)}`;

  return `<figure class="rs-midia rs-m-${_rsmEsc(m.tipo)}${varCls}${modoCls}" style="${estilo}" data-dur="${durSeg}">
    <div class="rs-m-quadro">
      <img class="rs-m-foto" src="${_rsmEsc(fotoSrc)}" alt="" loading="lazy" decoding="async">
      <div class="rs-m-topo">
        <span class="rs-m-selo">${_rsmEsc(selo)}</span>
        ${metaDir}
      </div>
      ${centroVideo}
      <div class="rs-m-corpo">
        ${barraAudio}
        ${corpo}
        ${barraVideo}
      </div>
    </div>
    ${legenda ? `<figcaption class="rs-m-leg">${_rsmEsc(legenda)}</figcaption>` : ''}
  </figure>`;
}
