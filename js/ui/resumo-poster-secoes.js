// ===== RESUMO EM IMAGEM: SEÇÕES DO PÔSTER =====
// === 3. PAINEL DE ESTATÍSTICAS PRINCIPAIS (6 KPIs) ===
function desenharPosterKpis(P, y) {
  const { ctx, PAD, IW, pal, dados, altKpis } = P;
  const kpis = dados.gol
    ? [
        { val: num(dados.t.jogos), lbl: trTxt('resumo.kpiJogosClubes', 'JOGOS EM CLUBES').toUpperCase(), sub: dados.j.jogosSel ? trTxt('resumo.subPelaSelecao', '+{n} pela seleção', { n: num(dados.j.jogosSel) }) : trTxt('resumo.subPartidasOficiais', 'partidas oficiais'), dest: false },
        { val: num(dados.t.def), lbl: trTxt('resumo.kpiDefesas', 'DEFESAS').toUpperCase(), sub: dados.t.jogos ? trTxt('resumo.subPorJogo', '{n} por jogo', { n: (dados.t.def / dados.t.jogos).toFixed(1).replace('.', ',') }) : trTxt('resumo.subNaCarreira', 'na carreira'), dest: 'clube' },
        { val: num(dados.t.sg), lbl: trTxt('resumo.kpiSemSofrerGol', 'SEM SOFRER GOL').toUpperCase(), sub: dados.t.jogos ? trTxt('resumo.subPctJogos', '{pct}% dos jogos', { pct: Math.round((dados.t.sg / dados.t.jogos) * 100) }) : trTxt('resumo.subCleanSheets', 'clean sheets'), dest: false },
        { val: String(E.titulos.length), lbl: trTxt('resumo.kpiConquistas', 'CONQUISTAS').toUpperCase(), sub: trTxt('resumo.subColInd', '{col} colet. · {ind} indiv.', { col: dados.totCol, ind: dados.totInd }), dest: 'ouro' },
        { val: num(dados.j.jogosSel), lbl: trTxt('resumo.kpiSelecao', 'SELEÇÃO').toUpperCase(), sub: dados.nacNome || dados.nac.nome, dest: false },
        { val: nota1(dados.notaMedia), lbl: trTxt('resumo.kpiNotaMedia', 'NOTA MÉDIA').toUpperCase(), sub: trTxt('resumo.subAugeOvr', 'Auge OVR {ovr}', { ovr: dados.l.pico }), dest: dados.notaMedia >= 7.5 ? 'sobe' : false }
      ]
    : [
        { val: num(dados.t.jogos), lbl: trTxt('resumo.kpiJogosClubes', 'JOGOS EM CLUBES').toUpperCase(), sub: dados.j.jogosSel ? trTxt('resumo.subPelaSelecao', '+{n} pela seleção', { n: num(dados.j.jogosSel) }) : trTxt('resumo.subPartidasOficiais', 'partidas oficiais'), dest: false },
        { val: num(dados.t.gols), lbl: trTxt('resumo.kpiGols', 'GOLS').toUpperCase(), sub: dados.j.golsSel ? trTxt('resumo.subPelaSelecao', '+{n} pela seleção', { n: num(dados.j.golsSel) }) : (dados.t.jogos ? trTxt('resumo.subPorJogo', '{n} por jogo', { n: (dados.t.gols / dados.t.jogos).toFixed(2).replace('.', ',') }) : trTxt('resumo.subEmClubes', 'em clubes')), dest: 'clube' },
        { val: num(dados.t.ass), lbl: trTxt('resumo.kpiAssistencias', 'ASSISTÊNCIAS').toUpperCase(), sub: dados.j.assSel ? trTxt('resumo.subPelaSelecao', '+{n} pela seleção', { n: num(dados.j.assSel) }) : trTxt('resumo.subPartGol', '{n} part. em gol', { n: num(dados.t.gols + dados.t.ass) }), dest: false },
        { val: String(E.titulos.length), lbl: trTxt('resumo.kpiConquistas', 'CONQUISTAS').toUpperCase(), sub: trTxt('resumo.subColInd', '{col} colet. · {ind} indiv.', { col: dados.totCol, ind: dados.totInd }), dest: 'ouro' },
        { val: num(dados.j.jogosSel), lbl: trTxt('resumo.kpiSelecao', 'SELEÇÃO').toUpperCase(), sub: dados.j.jogosSel ? `${num(dados.j.golsSel)} G · ${num(dados.j.assSel)} A` : trTxt('resumo.subSemConvocacoes', 'Sem convocações'), dest: false },
        { val: nota1(dados.notaMedia), lbl: trTxt('resumo.kpiNotaMedia', 'NOTA MÉDIA').toUpperCase(), sub: trTxt('resumo.subAugeOvr', 'Auge OVR {ovr}', { ovr: dados.l.pico }), dest: dados.notaMedia >= 7.5 ? 'sobe' : false }
      ];

  const kpiGap = 12;
  const kpiW = (IW - kpiGap * (kpis.length - 1)) / kpis.length;
  kpis.forEach((k, idx) => {
    const kx = PAD + idx * (kpiW + kpiGap);
    let bg = '#191f27', borda = '#2a333f', corVal = '#f5f2eb';
    if (k.dest === 'ouro') { bg = '#241f13'; borda = '#7c6125'; corVal = '#ecc65c'; }
    else if (k.dest === 'clube') { bg = '#1a222b'; borda = pal.borda; corVal = '#ffffff'; }
    else if (k.dest === 'sobe') { bg = '#15251e'; borda = '#2f6549'; corVal = '#63cc94'; }

    fillRoundRect(ctx, kx, y, kpiW, altKpis, 6, bg, borda, k.dest === 'clube' ? 1.5 : 1);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#9aa6b3';
    ctx.font = `600 11px ${FONTE_MONO}`;
    ctx.fillText(k.lbl, kx + kpiW / 2, y + 14);

    const tamVal = ajustarTamanhoFonte(ctx, k.val, kpiW - 18, '800', FONTE_TIT, 46, 30);
    ctx.fillStyle = corVal;
    ctx.font = `800 ${tamVal}px ${FONTE_TIT}`;
    ctx.fillText(k.val, kx + kpiW / 2, y + 32);

    ctx.fillStyle = '#8b96a3';
    ctx.font = `500 12px ${FONTE_TXT}`;
    ctx.fillText(truncarTexto(ctx, k.sub, kpiW - 16), kx + kpiW / 2, y + 84);
  });

  y += altKpis + 14;
  return y;
}

// === 3B. FAIXA DE DESTAQUES RÁPIDOS (3 COLUNAS) ===
function desenharPosterDestaques(P, y) {
  const { ctx, PAD, IW, dados, altDestaques } = P;
  const melhorTempTxt = dados.melhorTemp
    ? (dados.gol
        ? `${temporada(dados.melhorTemp.ano, dados.melhorTemp.pais)} · ${dados.melhorTemp.clube} (${trTxt('resumo.notaCurta', 'nota')} ${nota1(dados.melhorTemp.nota)})`
        : `${temporada(dados.melhorTemp.ano, dados.melhorTemp.pais)} · ${dados.melhorTemp.t.gols}G ${dados.melhorTemp.t.ass}A (${dados.melhorTemp.clube})`)
    : trTxt('resumo.semTemporada', 'Sem temporada registrada');

  const destaques = [
    {
      lbl: trTxt('resumo.patrimonioTotal', 'PATRIMÔNIO TOTAL').toUpperCase(),
      val: fmtDinheiro(dados.l.patrimonioTotal, E) + (dados.l.ptsLegadoForaCampo ? `  ·  ${trTxt('resumo.ptsForaCampo', '+{pts} pts fora de campo', { pts: num(dados.l.ptsLegadoForaCampo) })}` : ''),
      cor: '#ecc65c'
    },
    {
      lbl: trTxt('resumo.melhorTemporada', 'MELHOR TEMPORADA').toUpperCase(),
      val: melhorTempTxt,
      cor: '#eef2f6'
    },
    {
      lbl: trTxt('resumo.reputacaoFinal', 'REPUTAÇÃO FINAL').toUpperCase(),
      val: trTxt('resumo.repVestiarioMid', '{vest} no vestiário · {mid}', { vest: dados.repVest, mid: dados.repMid }),
      cor: '#c9d4df'
    }
  ];

  const dGap = 12;
  const dW = (IW - dGap * 2) / 3;
  destaques.forEach((d, idx) => {
    const dx = PAD + idx * (dW + dGap);
    fillRoundRect(ctx, dx, y, dW, altDestaques, 6, '#161b22', '#262e38', 1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#828e9b';
    ctx.font = `600 11px ${FONTE_MONO}`;
    ctx.fillText(d.lbl, dx + 16, y + 13);

    ctx.fillStyle = d.cor;
    ctx.font = `700 15px ${FONTE_TXT}`;
    ctx.fillText(truncarTexto(ctx, d.val, dW - 32), dx + 16, y + 34);
  });

  y += altDestaques + 28;
  return y;
}

// === 4. CLUBES DEFENDIDOS ===
function desenharPosterClubes(P, y) {
  const { ctx, PAD, IW, pal, dados, assets, clubesVis, clubesResto, colsClubes, linhasClubes, altCardClube, gapClube } = P;
  y = desenharCabecalhoSecao(
    ctx, PAD, y, IW,
    trTxt('resumo.clubesDefendidos', 'Clubes Defendidos'),
    trTxt(dados.clubes.length === 1 ? 'resumo.clubeTrajetoriaSing' : 'resumo.clubeTrajetoriaPlur', dados.clubes.length === 1 ? '{n} clube na trajetória' : '{n} clubes na trajetória', { n: dados.clubes.length }),
    pal.borda
  );

  const wCardClube = (IW - gapClube * (colsClubes - 1)) / colsClubes;
  clubesVis.forEach((cl, idx) => {
    const col = idx % colsClubes;
    const lin = Math.floor(idx / colsClubes);
    const cx = PAD + col * (wCardClube + gapClube);
    const cy = y + lin * (altCardClube + gapClube);

    fillRoundRect(ctx, cx, cy, wCardClube, altCardClube, 6, '#181e26', '#2a333f', 1);

    // Palco claro sutil para o escudo (garante contraste mesmo em escudos pretos/escuros)
    fillRoundRect(ctx, cx + 10, cy + 11, 52, 52, 6, '#ede9e0', 'rgba(255,255,255,0.12)', 1);
    const imgEsc = assets[chaveClubeResumo(cl)];
    if (imgEsc) {
      desenharContain(ctx, imgEsc, cx + 15, cy + 16, 42, 42);
    }

    const tx = cx + 74;
    const tw = wCardClube - 84;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // Nome do clube
    ctx.fillStyle = '#f3efe6';
    ctx.font = `700 15px ${FONTE_TXT}`;
    const nomeMax = cl.titulos > 0 ? tw - 44 : tw;
    ctx.fillText(truncarTexto(ctx, cl.nome, nomeMax), tx, cy + 12);

    // Estrela de títulos no clube
    if (cl.titulos > 0) {
      const bTxt = `★ ${cl.titulos}`;
      ctx.font = `700 11px ${FONTE_MONO}`;
      const bw = ctx.measureText(bTxt).width + 12;
      fillRoundRect(ctx, cx + wCardClube - bw - 10, cy + 11, bw, 20, 4, '#2a2313', '#7a5f23', 1);
      ctx.fillStyle = '#ecc65c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bTxt, cx + wCardClube - bw / 2 - 10, cy + 21);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
    }

    // Período (agrupando passagens separadas, ex: 2025–2026, 2035)
    const anosTxt = cl.periodoTxt || (cl.anoIni === cl.anoFim ? String(cl.anoIni) : `${cl.anoIni}–${cl.anoFim}`);
    const statTxt = dados.gol
      ? `${num(cl.jogos)} ${trTxt('comum.colJ', 'J')} · ${num(cl.def)} ${trTxt('comum.colDef', 'Def')}`
      : `${num(cl.jogos)} ${trTxt('comum.colJ', 'J')} · ${num(cl.gols)} ${trTxt('comum.colG', 'G')} · ${num(cl.ass)} ${trTxt('comum.colA', 'A')}`;
    ctx.fillStyle = '#9aa5b1';
    ctx.font = `600 12px ${FONTE_MONO}`;
    ctx.fillText(truncarTexto(ctx, anosTxt, tw), tx, cy + 34);

    ctx.fillStyle = '#c9d3dd';
    ctx.font = `500 12px ${FONTE_TXT}`;
    ctx.fillText(truncarTexto(ctx, statTxt, tw), tx, cy + 51);
  });

  y += linhasClubes * altCardClube + Math.max(0, linhasClubes - 1) * gapClube;
  if (clubesResto > 0) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#8b96a3';
    ctx.font = `500 13px ${FONTE_TXT}`;
    const nomesResto = dados.clubes.slice(RESUMO_MAX_CLUBES).map(x => x.nome).join(' · ');
    ctx.fillText(truncarTexto(ctx, trTxt(clubesResto === 1 ? 'resumo.outroClubeSing' : 'resumo.outroClubePlur', clubesResto === 1 ? '+{n} outro clube: {nomes}' : '+{n} outros clubes: {nomes}', { n: clubesResto, nomes: nomesResto }), IW), PAD, y + 8);
    y += 28;
  }

  y += 28;
  return y;
}

// === 5. GALERIA DE TROFÉUS & PRÊMIOS ===
function desenharPosterTrofeus(P, y) {
  const { ctx, PAD, IW, dados, assets, trofeusVis, trofeusResto, temTrofeus, colsTrofeu, linhasTrofeu, altCardTrofeu, gapTrofeu } = P;
  const subTrofeus = E.titulos.length
    ? `${dados.totCol} ${trTxt(dados.totCol === 1 ? 'resumo.coletivoSing' : 'resumo.coletivoPlur', dados.totCol === 1 ? 'coletivo' : 'coletivos')} · ${dados.totInd} ${trTxt(dados.totInd === 1 ? 'resumo.individualSing' : 'resumo.individualPlur', dados.totInd === 1 ? 'individual' : 'individuais')}`
    : trTxt('resumo.nenhumaTaca', 'Nenhuma taça registrada');
  y = desenharCabecalhoSecao(ctx, PAD, y, IW, trTxt('resumo.galeriaTrofeus', 'Galeria de Troféus & Prêmios'), subTrofeus, '#e5be54');

  if (!temTrofeus) {
    fillRoundRect(ctx, PAD, y, IW, 68, 6, '#171c23', '#2a333f', 1);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8e9aa7';
    ctx.font = `500 15px ${FONTE_TXT}`;
    ctx.fillText(trTxt('resumo.semTrofeusMsg', 'Carreira encerrada sem troféus levantados — mas com história dentro de campo.'), PAD + IW / 2, y + 34);
    y += 68;
  } else {
    const wCardTr = (IW - gapTrofeu * (colsTrofeu - 1)) / colsTrofeu;
    trofeusVis.forEach((tr, idx) => {
      const col = idx % colsTrofeu;
      const lin = Math.floor(idx / colsTrofeu);
      const tx = PAD + col * (wCardTr + gapTrofeu);
      const ty = y + lin * (altCardTrofeu + gapTrofeu);

      const bgCard = tr.ind ? '#191d26' : '#1b1d1c';
      const bdCard = tr.ind ? '#354154' : '#574a28';
      fillRoundRect(ctx, tx, ty, wCardTr, altCardTrofeu, 6, bgCard, bdCard, 1);

      // Palco da taça
      const palcoH = 104;
      fillRoundRect(ctx, tx + 8, ty + 8, wCardTr - 16, palcoH, 4, '#222730', 'rgba(255,255,255,0.06)', 1);

      // Brilho radial suave atrás da taça para destacar taças escuras ou prateadas
      const cxT = tx + wCardTr / 2;
      const cyT = ty + 8 + palcoH / 2;
      const rad = ctx.createRadialGradient(cxT, cyT, 6, cxT, cyT, 54);
      rad.addColorStop(0, tr.ind ? 'rgba(130, 175, 235, 0.24)' : 'rgba(235, 198, 96, 0.26)');
      rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(tx + 8, ty + 8, wCardTr - 16, palcoH);

      const imgTr = assets[chaveTrofeuResumo(tr)];
      if (imgTr) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 10;
        desenharContain(ctx, imgTr, tx + 18, ty + 14, wCardTr - 36, palcoH - 12);
        ctx.restore();
      }

      // Badge Nx (se conquistado mais de 1 vez)
      if (tr.anos.length > 1) {
        const qTxt = `${tr.anos.length}x`;
        ctx.font = `700 12px ${FONTE_MONO}`;
        const qw = Math.max(30, ctx.measureText(qTxt).width + 12);
        fillRoundRect(ctx, tx + wCardTr - qw - 12, ty + 12, qw, 22, 4, '#e5be54', '#14171a', 1);
        ctx.fillStyle = '#14171a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(qTxt, tx + wCardTr - qw / 2 - 12, ty + 23);
      }

      // Tag individual discreta no canto esquerdo se for prêmio individual
      if (tr.ind) {
        fillRoundRect(ctx, tx + 12, ty + 12, 34, 18, 3, 'rgba(111, 170, 227, 0.18)', 'rgba(111, 170, 227, 0.4)', 1);
        ctx.fillStyle = '#8dc2f2';
        ctx.font = `600 9px ${FONTE_MONO}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('IND', tx + 29, ty + 21);
      }

      // Nome do troféu (até 2 linhas, centralizado verticalmente quando for 1 linha)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#f2ede3';
      ctx.font = `700 12.5px ${FONTE_TXT}`;
      const lns = quebrarLinhas(ctx, tr.nome, wCardTr - 16, 2);
      const baseNomeY = lns.length === 1 ? ty + 126 : ty + 118;
      lns.forEach((ln, i) => ctx.fillText(ln, tx + wCardTr / 2, baseNomeY + i * 15));

      // Anos resumidos
      const anosLimpos = tr.anos.map(a => String(a).slice(0, 4));
      const anosRes = anosLimpos.length <= 3 ? anosLimpos.join(' · ') : `${anosLimpos[0]}–${anosLimpos[anosLimpos.length - 1]}`;
      ctx.fillStyle = '#8b96a3';
      ctx.font = `500 11px ${FONTE_MONO}`;
      ctx.fillText(truncarTexto(ctx, anosRes, wCardTr - 14), tx + wCardTr / 2, ty + 154);
    });

    y += linhasTrofeu * altCardTrofeu + Math.max(0, linhasTrofeu - 1) * gapTrofeu;

    if (trofeusResto.length > 0) {
      const resumoResto = trofeusResto.map(x => `${x.anos.length > 1 ? x.anos.length + 'x ' : ''}${x.nome}`).join(' · ');
      fillRoundRect(ctx, PAD, y + 10, IW, 26, 4, '#161b22', '#262e38', 1);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#9aa5b1';
      ctx.font = `500 12px ${FONTE_TXT}`;
      ctx.fillText(truncarTexto(ctx, trTxt('resumo.outrosTitulos', 'Outros títulos ({n}): {lista}', { n: trofeusResto.reduce((s, x) => s + x.anos.length, 0), lista: resumoResto }), IW - 24), PAD + 12, y + 23);
      y += 36;
    }
  }

  y += 28;
  return y;
}
