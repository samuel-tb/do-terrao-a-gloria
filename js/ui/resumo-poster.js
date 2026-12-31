// ---------- cálculo de layout e renderização do pôster ----------
function desenharPosterCarreira(dados, assets) {
  const W = RESUMO_IMG_LARGURA;
  const PAD = 48;
  const IW = W - PAD * 2; // 1104px
  const pal = paletaBannerClube(dados);

  // Dimensionamento dinâmico das seções para nunca cortar nem sobrar espaço
  const clubesVis = dados.clubes.slice(0, RESUMO_MAX_CLUBES);
  const clubesResto = Math.max(0, dados.clubes.length - clubesVis.length);
  const colsClubes = clubesVis.length <= 2 ? Math.max(1, clubesVis.length) : (clubesVis.length <= 3 ? 3 : 4);
  const linhasClubes = Math.ceil(clubesVis.length / colsClubes);
  const altCardClube = 74;
  const gapClube = 12;
  const altSecaoClubes = 46 + linhasClubes * altCardClube + Math.max(0, linhasClubes - 1) * gapClube + (clubesResto ? 28 : 0);

  const trofeusVis = dados.todosTrofeus.slice(0, RESUMO_MAX_TROFEUS);
  const trofeusResto = dados.todosTrofeus.slice(RESUMO_MAX_TROFEUS);
  const temTrofeus = trofeusVis.length > 0;
  const colsTrofeu = trofeusVis.length <= 4 ? Math.max(1, trofeusVis.length) : 5;
  const linhasTrofeu = temTrofeus ? Math.ceil(trofeusVis.length / colsTrofeu) : 0;
  const altCardTrofeu = 178;
  const gapTrofeu = 12;
  const altSecaoTrofeus = temTrofeus
    ? 46 + linhasTrofeu * altCardTrofeu + Math.max(0, linhasTrofeu - 1) * gapTrofeu + (trofeusResto.length ? 36 : 0)
    : 46 + 68;

  const altMasthead = 56;
  const altHero = 296;
  const altKpis = 112;
  const altDestaques = 68;
  const altInferior = 228;
  const altFooter = 62;

  const H = PAD + altMasthead + altHero + 24 + altKpis + 14 + altDestaques + 28
    + altSecaoClubes + 28 + altSecaoTrofeus + 28 + altInferior + 24 + altFooter + 24;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const P = { ctx, W, H, PAD, IW, pal, dados, assets, clubesVis, clubesResto, colsClubes, linhasClubes, altCardClube, gapClube, trofeusVis, trofeusResto, temTrofeus, colsTrofeu, linhasTrofeu, altCardTrofeu, gapTrofeu, altHero, altKpis, altDestaques, altInferior };

  desenharPosterFundo(P);
  let y = PAD - 6;
  y = desenharPosterTopo(P, y);
  y = desenharPosterHero(P, y);
  y = desenharPosterKpis(P, y);
  y = desenharPosterDestaques(P, y);
  y = desenharPosterClubes(P, y);
  y = desenharPosterTrofeus(P, y);
  desenharPosterEvolucao(P, y);
  y = desenharPosterMarcos(P, y);
  desenharPosterRodape(P, y);
  return canvas;
}

// === FUNDO PRINCIPAL EDITORIAL ===
function desenharPosterFundo(P) {
  const { ctx, W, H, PAD } = P;
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#13171d');
  bgGrad.addColorStop(1, '#0e1116');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Linhas sutis de campo ao fundo (marca d'água geométrica minimalista)
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.028)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(W / 2, H * 0.56, 220, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(PAD, H * 0.56);
  ctx.lineTo(W - PAD, H * 0.56);
  ctx.stroke();
  ctx.restore();

  // Moldura dupla editorial
  ctx.strokeStyle = '#28303b';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.strokeStyle = 'rgba(226, 184, 75, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, W - 48, H - 48);
}

// === 1. MASTHEAD SUPERIOR ===
function desenharPosterTopo(P, y) {
  const { ctx, PAD, IW, pal, dados } = P;
  ctx.fillStyle = pal.borda;
  ctx.fillRect(PAD, y, IW, 4);
  y += 14;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#e5be54';
  ctx.font = `800 20px ${FONTE_TIT}`;
  ctx.fillText(trTxt('jogo.titulo', 'DO TERRÃO À GLÓRIA').toUpperCase(), PAD, y);

  ctx.fillStyle = '#8b96a3';
  ctx.font = `600 12px ${FONTE_MONO}`;
  ctx.fillText(trTxt('resumo.subtitulo', 'DOSSIÊ OFICIAL DE CARREIRA').toUpperCase(), PAD + 178, y + 5);

  const tempLbl = trTxt(dados.hist.length === 1 ? 'resumo.temporadaSing' : 'resumo.temporadaPlur', dados.hist.length === 1 ? 'temporada' : 'temporadas').toUpperCase();
  const periodoTxt = dados.anoInicio === dados.anoFim
    ? `${dados.anoInicio} · ${dados.hist.length} ${tempLbl}`
    : `${dados.anoInicio} — ${dados.anoFim} · ${dados.hist.length} ${tempLbl}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#c9d1d9';
  ctx.font = `600 13px ${FONTE_MONO}`;
  ctx.fillText(periodoTxt, PAD + IW, y + 4);

  y += 38;
  return y;
}

// === 2. HERO BANNER ===
function desenharPosterHero(P, y) {
  const { ctx, PAD, IW, pal, dados, assets, altHero } = P;
  ctx.save();
  roundRectPath(ctx, PAD, y, IW, altHero, 8);
  ctx.clip();

  const heroGrad = ctx.createLinearGradient(PAD, y, PAD + IW, y + altHero);
  heroGrad.addColorStop(0, pal.topo);
  heroGrad.addColorStop(0.6, pal.base);
  heroGrad.addColorStop(1, '#11161d');
  ctx.fillStyle = heroGrad;
  ctx.fillRect(PAD, y, IW, altHero);

  // Faixas diagonais sutis inspiradas em almanaque/camisa
  ctx.fillStyle = pal.faixa;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const sx = PAD + IW - 460 + i * 74;
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + 36, y);
    ctx.lineTo(sx - 84, y + altHero);
    ctx.lineTo(sx - 120, y + altHero);
    ctx.closePath();
    ctx.fill();
  }

  // Escudo do clube principal em marca d'água
  if (assets.clubeHero) {
    ctx.save();
    ctx.globalAlpha = 0.085;
    desenharContain(ctx, assets.clubeHero, PAD + IW - 420, y - 35, 360, 360);
    ctx.restore();
  }

  // Filete vertical esquerdo na cor de acento
  ctx.fillStyle = pal.borda;
  ctx.fillRect(PAD, y, 7, altHero);

  ctx.restore();

  // Borda do Hero
  roundRectPath(ctx, PAD, y, IW, altHero, 8);
  ctx.strokeStyle = '#323b47';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Conteúdo esquerdo do Hero
  const hx = PAD + 34;
  let hy = y + 28;

  // Bandeira + nacionalidade + posição + idade
  let tagX = hx;
  if (assets.bandeira) {
    ctx.save();
    roundRectPath(ctx, tagX, hy, 34, 24, 3);
    ctx.clip();
    ctx.drawImage(assets.bandeira, tagX, hy, 34, 24);
    ctx.restore();
    roundRectPath(ctx, tagX, hy, 34, 24, 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
    tagX += 46;
  }

  const posNomeHero = (typeof tPosicao === 'function' ? tPosicao(dados.j.pos) : POSICOES[dados.j.pos].nome).toUpperCase();
  const posSiglaHero = typeof tPos === 'function' ? tPos(dados.j.pos) : dados.j.pos;
  const metaHero = `${(dados.nacNome || dados.nac.nome).toUpperCase()}  ·  ${posNomeHero} (${posSiglaHero})  ·  ${dados.j.idadeInicial}–${dados.j.idade} ${trTxt('resumo.anos', 'anos').toUpperCase()}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#d3dbe3';
  ctx.font = `600 14px ${FONTE_MONO}`;
  ctx.fillText(truncarTexto(ctx, metaHero, 650), tagX, hy + 12);

  // Badge especial (Em Memória / Banido / Aposentadoria Médica / Imprevisto Fatal)
  let seloEsp = '';
  let corSeloBg = 'rgba(226, 184, 75, 0.16)', corSeloTxt = '#f0cc6c', corSeloBorda = 'rgba(226, 184, 75, 0.45)';
  const nomeMotivoUp = dados.motivoEncerramentoNome ? dados.motivoEncerramentoNome.toUpperCase() : '';
  if (dados.ehFalecido) {
    seloEsp = nomeMotivoUp
      ? `${trTxt('resumo.seloEmMemoria', 'EM MEMÓRIA').toUpperCase()} · ${nomeMotivoUp}`
      : trTxt('resumo.seloEmMemoriaCompleto', 'EM MEMÓRIA · ETERNIZADO EM CAMPO').toUpperCase();
  } else if (dados.ehBanido) {
    seloEsp = nomeMotivoUp
      ? `${trTxt('resumo.seloBanido', 'BANIDO').toUpperCase()} · ${nomeMotivoUp}`
      : trTxt('resumo.seloBanidoCompleto', 'BANIDO DO FUTEBOL').toUpperCase();
    corSeloBg = 'rgba(209, 60, 60, 0.22)'; corSeloTxt = '#ff9a9a'; corSeloBorda = 'rgba(209, 60, 60, 0.55)';
  } else if (dados.ehInfarto) {
    seloEsp = nomeMotivoUp
      ? `${trTxt('resumo.seloCardiaca', 'EMERGÊNCIA CARDÍACA').toUpperCase()} · ${nomeMotivoUp}`
      : trTxt('resumo.seloCardiacaCompleto', 'CARREIRA INTERROMPIDA · EMERGÊNCIA CARDÍACA').toUpperCase();
    corSeloBg = 'rgba(209, 60, 60, 0.18)'; corSeloTxt = '#ffb0b0'; corSeloBorda = 'rgba(209, 60, 60, 0.45)';
  } else if (dados.ehDoenca) {
    seloEsp = nomeMotivoUp
      ? `${trTxt('resumo.seloMedica', 'APOSENTADORIA MÉDICA').toUpperCase()} · ${nomeMotivoUp}`
      : trTxt('resumo.seloMedica', 'APOSENTADORIA MÉDICA').toUpperCase();
    corSeloBg = 'rgba(178, 146, 224, 0.18)'; corSeloTxt = '#d8c3f7'; corSeloBorda = 'rgba(178, 146, 224, 0.45)';
  } else if (nomeMotivoUp) {
    seloEsp = nomeMotivoUp;
  }

  // Nome do jogador (monumental)
  hy += 42;
  const maxNomeW = 685;
  const tamNome = ajustarTamanhoFonte(ctx, dados.j.nome.toUpperCase(), maxNomeW, '800', FONTE_TIT, 74, 42);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${tamNome}px ${FONTE_TIT}`;
  ctx.fillText(dados.j.nome.toUpperCase(), hx, hy);

  // Título de legado (veredito)
  hy += Math.round(tamNome * 1.04) + 6;
  const tamVer = ajustarTamanhoFonte(ctx, dados.veredito.toUpperCase(), maxNomeW, '800', FONTE_TIT, 30, 20);
  ctx.fillStyle = dados.ehBanido ? '#f27c7c' : '#e8c15a';
  ctx.font = `800 ${tamVer}px ${FONTE_TIT}`;
  ctx.fillText(dados.veredito.toUpperCase(), hx, hy);

  // Epílogo / selo especial
  hy += tamVer + 10;
  if (seloEsp) {
    ctx.font = `600 12px ${FONTE_MONO}`;
    const sw = Math.min(maxNomeW, ctx.measureText(seloEsp).width + 24);
    fillRoundRect(ctx, hx, hy, sw, 25, 4, corSeloBg, corSeloBorda, 1);
    ctx.fillStyle = corSeloTxt;
    ctx.textBaseline = 'middle';
    ctx.fillText(truncarTexto(ctx, seloEsp, sw - 20), hx + 12, hy + 12.5);
    hy += 31;
  }

  ctx.textBaseline = 'top';
  ctx.fillStyle = '#b9c3ce';
  ctx.font = `400 15px ${FONTE_TXT}`;
  const textoEpilogoHero = ((dados.impFatal || dados.ehFalecido || dados.ehInfarto || dados.ehDoenca || dados.ehBanido) && dados.motivoEncerramentoDetalhe)
    ? dados.motivoEncerramentoDetalhe
    : dados.l.epilogo;
  const linEp = quebrarLinhas(ctx, textoEpilogoHero, maxNomeW, seloEsp ? 1 : 2);
  linEp.forEach((ln, idx) => ctx.fillText(ln, hx, hy + idx * 20));

  // Pontos de legado + último clube no rodapé esquerdo do Hero
  const rodHeroY = y + altHero - 36;
  ctx.font = `600 13px ${FONTE_MONO}`;
  ctx.fillStyle = '#8f9ba8';
  const ultClubeTxt = dados.c ? `${trTxt('resumo.ultimoClube', 'ÚLTIMO CLUBE').toUpperCase()}: ${dados.c.nome.toUpperCase()}` : '';
  const ptsTxt = trTxt('resumo.legadoPts', 'LEGADO: {pts} PTS', { pts: num(dados.l.pts) }).toUpperCase();
  ctx.fillText(`${ptsTxt}${ultClubeTxt ? '   ·   ' + ultClubeTxt : ''}`, hx, rodHeroY);

  // Lado direito do Hero: Escudo OVR + Camisa
  desenharEscudoOvr(ctx, PAD + IW - 294, y + altHero / 2, dados.l.pico, ovrTier(dados.l.pico));

  if (assets.camisa) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    desenharContain(ctx, assets.camisa, PAD + IW - 216, y + 26, 194, 244);
    ctx.restore();
  }

  y += altHero + 24;
  return y;
}
