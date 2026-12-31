// ===== RESUMO EM IMAGEM: EVOLUÇÃO, MARCOS E RODAPÉ DO PÔSTER =====
// --- Bloco Esquerdo: Curva de Evolução do Overall ---
function desenharPosterEvolucao(P, y) {
  const { IW, ctx, PAD, pal, dados, altInferior } = P;
  const colEsqW = Math.round(IW * 0.56);
  fillRoundRect(ctx, PAD, y, colEsqW, altInferior, 6, '#171c23', '#2a333f', 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#f2ede3';
  ctx.font = `800 18px ${FONTE_TIT}`;
  ctx.fillText(trTxt('resumo.evolucaoOvr', 'EVOLUÇÃO DO OVERALL').toUpperCase(), PAD + 18, y + 14);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#e5be54';
  ctx.font = `600 12px ${FONTE_MONO}`;
  ctx.fillText(trTxt('resumo.augeIdade', 'AUGE {pico}  ·  {ini} AOS {fim} ANOS', { pico: dados.l.pico, ini: dados.j.idadeInicial, fim: dados.j.idade }).toUpperCase(), PAD + colEsqW - 18, y + 17);

  const v = dados.serieOvr;
  if (v.length >= 2) {
    const gx = PAD + 48, gy = y + 52, gw = colEsqW - 72, gh = altInferior - 88;
    const minV = Math.floor((Math.min(...v) - 3) / 5) * 5;
    const maxV = Math.ceil((Math.max(...v) + 3) / 5) * 5;
    const span = Math.max(5, maxV - minV);
    const X = i => gx + (i * gw) / (v.length - 1);
    const Y = o => gy + gh - ((o - minV) / span) * gh;

    // Linhas de grade horizontais
    const ticks = [minV, Math.round((minV + maxV) / 2), maxV];
    ctx.font = `500 11px ${FONTE_MONO}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const val of ticks) {
      const ly = Y(val);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(gx, ly);
      ctx.lineTo(gx + gw, ly);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#7e8a97';
      ctx.fillText(String(val), gx - 10, ly);
    }

    // Área sob a curva
    const areaGrad = ctx.createLinearGradient(0, gy, 0, gy + gh);
    const [ar, ag, ab] = hexParaRgb(pal.acento);
    areaGrad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.30)`);
    areaGrad.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0.02)`);
    ctx.beginPath();
    ctx.moveTo(X(0), gy + gh);
    v.forEach((o, i) => ctx.lineTo(X(i), Y(o)));
    ctx.lineTo(X(v.length - 1), gy + gh);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Linha principal
    ctx.beginPath();
    v.forEach((o, i) => (i === 0 ? ctx.moveTo(X(i), Y(o)) : ctx.lineTo(X(i), Y(o))));
    ctx.strokeStyle = pal.acento;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Pontos + destaque do pico
    const idxPico = v.indexOf(Math.max(...v));
    v.forEach((o, i) => {
      const px = X(i), py = Y(o);
      const ehPico = i === idxPico;
      ctx.beginPath();
      ctx.arc(px, py, ehPico ? 5.5 : 3, 0, Math.PI * 2);
      ctx.fillStyle = ehPico ? '#e8c15a' : '#171c23';
      ctx.fill();
      ctx.strokeStyle = ehPico ? '#ffffff' : pal.acento;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Rótulo do pico
    const picoX = limitar(X(idxPico), gx + 36, gx + gw - 36);
    const picoY = Math.max(gy + 4, Y(v[idxPico]) - 15);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#f6dc8b';
    ctx.font = `700 12px ${FONTE_MONO}`;
    ctx.fillText(`OVR ${v[idxPico]}`, picoX, picoY);

    // Rótulos do eixo X
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#7e8a97';
    ctx.font = `500 11px ${FONTE_MONO}`;
    const anosLbl = trTxt('resumo.anos', 'anos');
    ctx.textAlign = 'left';
    ctx.fillText(`${dados.j.idadeInicial} ${anosLbl}`, gx, gy + gh + 10);
    ctx.textAlign = 'right';
    ctx.fillText(`${dados.j.idade} ${anosLbl}`, gx + gw, gy + gh + 10);
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8b96a3';
    ctx.font = `500 14px ${FONTE_TXT}`;
    ctx.fillText(trTxt('resumo.overallRegistrado', 'Overall registrado: {ovr} ({idade} anos)', { ovr: dados.l.pico, idade: dados.j.idade }), PAD + colEsqW / 2, y + altInferior / 2 + 8);
  }
}

// --- Bloco Direito: Marcos & Destaques da Carreira ---
function desenharPosterMarcos(P, y) {
  const { IW, ctx, PAD, dados, altInferior } = P;
  const colGap = 18;
  const colEsqW = Math.round(IW * 0.56);
  const colDirW = IW - colEsqW - colGap;
  const dx = PAD + colEsqW + colGap;
  fillRoundRect(ctx, dx, y, colDirW, altInferior, 6, '#171c23', '#2a333f', 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#f2ede3';
  ctx.font = `800 18px ${FONTE_TIT}`;
  ctx.fillText(trTxt('resumo.marcosHistoria', 'MARCOS & HISTÓRIA').toUpperCase(), dx + 18, y + 14);

  const itensMarcos = [];
  if (dados.impFatal || (dados.motivoEncerramentoNome && (dados.ehFalecido || dados.ehInfarto || dados.ehDoenca))) {
    itensMarcos.push({
      tag: String(dados.anoFim),
      txt: dados.motivoEncerramentoNome,
      extra: dados.ehFalecido ? trTxt('imprevisto.gravFatal', 'Fatal') : trTxt('imprevisto.desfecho', 'Desfecho'),
      cor: '#eb7474'
    });
  }
  if (dados.maiorTransf) {
    itensMarcos.push({
      tag: String(dados.maiorTransf.ano),
      txt: `${trTxt('resumo.maiorVenda', 'Maior venda')}: ${dados.maiorTransf.de} → ${dados.maiorTransf.para}`,
      extra: fmtValorMercado(dados.maiorTransf.taxa, obterPaisClubeResumo(dados.maiorTransf.para, E)),
      cor: '#6faae3'
    });
  }
  for (const m of (dados.l.marcos || []).slice(0, 4)) {
    itensMarcos.push({
      tag: String(m.ano),
      txt: m.nome,
      extra: `+${m.pts} ${trTxt('comum.pts', 'pts')}`,
      cor: '#e5be54'
    });
  }
  // Completa com dados marcantes se sobrar espaço
  if (itensMarcos.length < 4 && dados.j.jogosSel > 0) {
    const jogosSelLbl = `${dados.j.jogosSel} ${trTxt(dados.j.jogosSel === 1 ? 'resumo.jogoSing' : 'resumo.jogoPlur', dados.j.jogosSel === 1 ? 'jogo' : 'jogos')}`;
    itensMarcos.push({
      tag: trTxt('resumo.tagSelecao', 'SEL'),
      txt: `${dados.nacNome || dados.nac.nome}: ${jogosSelLbl}${dados.gol ? '' : `, ${dados.j.golsSel}${trTxt('comum.colG', 'G')} ${dados.j.assSel}${trTxt('comum.colA', 'A')}`}`,
      extra: dados.nac.id,
      cor: '#63cc94'
    });
  }
  if (itensMarcos.length < 4) {
    const imps = dados.hist.flatMap(h => (h.imprevistos || []).map(im => ({ ano: h.ano, im })));
    if (imps.length) {
      const ult = imps[imps.length - 1];
      const metaCurto = typeof IMPREVISTO_META !== 'undefined' && IMPREVISTO_META[ult.im.tipo]
        ? trTxt('imprevisto.curto.' + ult.im.tipo, IMPREVISTO_META[ult.im.tipo].curto)
        : '';
      itensMarcos.push({
        tag: String(ult.ano),
        txt: ult.im.nomeReal || metaCurto || ult.im.titulo,
        extra: trTxt('resumo.imprevisto', 'Imprevisto'),
        cor: '#eb7474'
      });
    }
  }
  if (!itensMarcos.length) {
    const tempTxt = `${dados.hist.length} ${trTxt(dados.hist.length === 1 ? 'resumo.temporadaSing' : 'resumo.temporadaPlur', dados.hist.length === 1 ? 'temporada' : 'temporadas')}`;
    const clubeTxt = `${dados.clubes.length} ${trTxt(dados.clubes.length === 1 ? 'resumo.clubeSing' : 'resumo.clubePlur', dados.clubes.length === 1 ? 'clube' : 'clubes')}`;
    itensMarcos.push({
      tag: String(dados.anoFim),
      txt: `${tempTxt} · ${clubeTxt}`,
      extra: `${dados.l.pts} ${trTxt('comum.pts', 'pts')}`,
      cor: '#e5be54'
    });
  }

  let my = y + 48;
  itensMarcos.slice(0, 4).forEach(it => {
    fillRoundRect(ctx, dx + 16, my, colDirW - 32, 36, 4, '#1d242d', '#29323e', 1);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8b96a3';
    ctx.font = `600 11px ${FONTE_MONO}`;
    ctx.fillText(it.tag, dx + 26, my + 18);

    ctx.textAlign = 'right';
    ctx.fillStyle = it.cor;
    ctx.font = `600 11.5px ${FONTE_MONO}`;
    const extTxt = truncarTexto(ctx, it.extra, Math.round(colDirW * 0.46));
    const extW = ctx.measureText(extTxt).width;
    ctx.fillText(extTxt, dx + colDirW - 26, my + 18);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#e6ecf2';
    ctx.font = `500 13px ${FONTE_TXT}`;
    ctx.fillText(truncarTexto(ctx, it.txt, Math.max(60, colDirW - 102 - extW)), dx + 68, my + 18);
    my += 42;
  });

  y += altInferior + 24;
  return y;
}

// === 7. RODAPÉ EDITORIAL ===
function desenharPosterRodape(P, y) {
  const { ctx, PAD, IW, dados } = P;
  ctx.strokeStyle = '#2a313b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(PAD + IW, y);
  ctx.stroke();

  // Logo oficial do jogo no rodapé
  const bx = PAD, by = y + 15;
  if (P.assets?.logoJogo) {
    desenharContain(ctx, P.assets.logoJogo, bx, by, 34, 34);
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx + 4, by + 2);
    ctx.lineTo(bx + 28, by + 2);
    ctx.lineTo(bx + 31, by + 6);
    ctx.lineTo(bx + 29, by + 21);
    ctx.lineTo(bx + 16, by + 32);
    ctx.lineTo(bx + 3, by + 21);
    ctx.lineTo(bx + 1, by + 6);
    ctx.closePath();
    ctx.fillStyle = '#0a1f47';
    ctx.fill();
    ctx.strokeStyle = '#a8bdd6';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle = '#00c8ff';
    ctx.beginPath();
    ctx.moveTo(bx, by + 21); ctx.lineTo(bx + 32, by + 7); ctx.lineTo(bx + 32, by + 12); ctx.lineTo(bx, by + 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f5c93d';
    ctx.fillRect(bx + 6, by + 2, 20, 4);
    ctx.beginPath();
    ctx.moveTo(bx + 3, by + 26); ctx.lineTo(bx + 32, by + 13); ctx.lineTo(bx + 32, by + 16); ctx.lineTo(bx + 6, by + 29); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.arc(bx + 16, by + 17, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = '#eef4fb';
    ctx.fill();
    ctx.strokeStyle = '#0a1b3b';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx + 16, by + 17, 2.3, 0, Math.PI * 2);
    ctx.fillStyle = '#0b1f44';
    ctx.fill();
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#f2ede3';
  ctx.font = `800 17px ${FONTE_TIT}`;
  ctx.fillText(trTxt('jogo.titulo', 'DO TERRÃO À GLÓRIA').toUpperCase(), bx + 42, by + 1);
  ctx.fillStyle = '#8b96a3';
  ctx.font = `400 12px ${FONTE_TXT}`;
  ctx.fillText(trTxt('jogo.subtitulo', 'Simulador de carreira de futebol'), bx + 42, by + 19);

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#8b96a3';
  ctx.font = `600 12px ${FONTE_MONO}`;
  const titLbl = trTxt(E.titulos.length === 1 ? 'resumo.tituloSing' : 'resumo.tituloPlur', E.titulos.length === 1 ? 'TÍTULO' : 'TÍTULOS').toUpperCase();
  ctx.fillText(`${dados.j.nome.toUpperCase()}  ·  ${trTxt('resumo.rodapeOvrAuge', 'OVR AUGE {ovr}', { ovr: dados.l.pico }).toUpperCase()}  ·  ${E.titulos.length} ${titLbl}`, PAD + IW, by + 16);
}
