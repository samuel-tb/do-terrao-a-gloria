// ===== GERAÇÃO DE IMAGEM DO RESUMO DA CARREIRA (CANVAS PNG) =====

const RESUMO_IMG_LARGURA = 1200;
const RESUMO_MAX_CLUBES = 12;
const RESUMO_MAX_TROFEUS = 10;
let _resumoImgUrl = null;
let _resumoImgBlob = null;
let _resumoCanvasReal = null;
let _resumoBlobFallback = null;
let _resumoModoTainted = false;
let _resumoModalEsc = null;

function trTxt(chave, fallback, vars) {
  let texto = fallback;
  if (typeof window !== 'undefined' && typeof window.t === 'function') {
    const traduzido = window.t(chave, vars);
    if (traduzido && traduzido !== chave) texto = traduzido;
  }
  if (!vars) return texto;
  return String(texto).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

function fmtValorMercado(v, paisOuEstado = E, opcoes = {}) {
  if (typeof window !== 'undefined' && typeof window.formatarValorMercado === 'function') {
    return window.formatarValorMercado(v, paisOuEstado, opcoes);
  }
  if (typeof formatarValorMercado === 'function') {
    return formatarValorMercado(v, paisOuEstado, opcoes);
  }
  return euros(v);
}

function fmtDinheiro(v, paisOuEstado = E, opcoes = {}) {
  if (typeof window !== 'undefined' && typeof window.formatarValorComEstimativa === 'function') {
    return window.formatarValorComEstimativa(v, paisOuEstado, opcoes).texto;
  }
  if (typeof formatarValorComEstimativa === 'function') {
    return formatarValorComEstimativa(v, paisOuEstado, opcoes).texto;
  }
  if (typeof window !== 'undefined' && typeof window.formatarMoeda === 'function') {
    return window.formatarMoeda(v, paisOuEstado, opcoes);
  }
  return reais(v);
}

function obterSelecaoResumo() {
  if (typeof selecaoJogador === 'function') return selecaoJogador(E);
  const cod = typeof nacionalidadeJogador === 'function'
    ? nacionalidadeJogador(E)
    : (E?.nacionalidade || E?.j?.nac || E?.j?.nacionalidade || 'BRA');
  return typeof lerSelecao === 'function' ? lerSelecao(cod) : { id: cod, nome: cod, bandeira: '' };
}

function obterPaisNomeResumo(nac) {
  if (!nac) return '';
  if (typeof tPais === 'function') {
    const tr = tPais(nac.id);
    if (tr && tr !== nac.id) return tr;
  }
  return nac.nome || nac.id || '';
}

function obterPaisClubeResumo(nomeClube, fallback = E) {
  if (nomeClube && E?.clubes) {
    const obj = Object.values(E.clubes).find(x => x && x.nome === nomeClube);
    if (obj?.pais) return obj.pais;
  }
  return fallback;
}

function obterMotivoFimResumo() {
  const hist = E?.hist || [];
  const impFatal = E?.imprevistoFatal || [...hist].reverse().find(h => h?.imprevistoFatal)?.imprevistoFatal || null;
  const fmBase = E?.motivoFim || E?.fimMotivo || E?.encerradoPor || impFatal || null;
  const fm = (fmBase || impFatal) ? {
    ...(impFatal || {}),
    ...(fmBase || {}),
    nomeReal: fmBase?.nomeReal || impFatal?.nomeReal || '',
    motivo: fmBase?.motivo || impFatal?.motivo || '',
    desfecho: fmBase?.desfecho || impFatal?.desfecho || ''
  } : null;
  return { fm, impFatal };
}

const chaveClubeResumo = cl => `clube:${cl.obj?.id || cl.nome}`;
const chaveTrofeuResumo = tr => `trofeu:${tr.ind ? 'ind' : 'col'}:${tr.forma || ''}:${tr.nome}`;

function nomeArquivoCarreira() {
  const base = (E?.j?.nome || 'carreira')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'carreira';
  return `do-terrao-a-gloria-${base}.png`;
}

function gerarTextoResumoCarreira() {
  const l = legado(), t = totais();
  const nac = obterSelecaoResumo();
  const nacNome = obterPaisNomeResumo(nac);
  const { fm, impFatal } = obterMotivoFimResumo();
  const ehFalecido = !!(fm?.falecido || fm?.fatal || impFatal?.fatal || (fm?.tipo === 'infarto' && fm.falecido));
  const motivoNome = impFatal?.nomeReal || fm?.nomeReal || fm?.titulo || '';
  const posSigla = typeof tPos === 'function' ? tPos(E.j.pos) : E.j.pos;
  const cab = ehFalecido
    ? `${E.j.nome} (${nacNome} · ${posSigla}) eternizado em campo aos ${E.j.idade} anos: ${l.nome}`
    : `${E.j.nome} (${nacNome} · ${posSigla}) parou aos ${E.j.idade}: ${E.banido ? 'banido do futebol' : l.nome}`;
  const linhaMotivo = motivoNome
    ? `\nMotivo do encerramento: ${motivoNome}${fm?.desfecho ? ` — ${fm.desfecho}` : ''}`
    : '';
  const lista = agrupar(false).concat(agrupar(true)).slice(0, 6);
  return `${cab}${linhaMotivo}\nOverall no auge: ${l.pico}\n${t.jogos} jogos, ${ehGoleiro() ? t.def + ' defesas e ' + t.sg + ' jogos sem sofrer gol' : t.gols + ' gols e ' + t.ass + ' assistências'}${E.j.jogosSel ? `\nSeleção (${nacNome}): ${E.j.jogosSel} jogos${ehGoleiro() ? '' : `, ${E.j.golsSel} gols e ${E.j.assSel} assistências`}` : ''}\nPatrimônio total: ${fmtDinheiro(l.patrimonioTotal, E)}${l.ptsLegadoForaCampo ? ` · Legado fora de campo: +${l.ptsLegadoForaCampo} pts` : ''}\n${E.titulos.length} conquistas${lista.map(x => `\n- ${x.anos.length}x ${x.nome}`).join('')}\n${trTxt('jogo.titulo', 'Do Terrão à Glória')}`;
}

// ---------- coleta e consolidação de dados da carreira ----------
function coletarDadosResumoImagem() {
  garantirFinancas();
  const l = legado();
  const t = totais();
  const c = meuClube();
  const j = E.j;
  const gol = ehGoleiro();
  const nac = obterSelecaoResumo();
  const nacNome = obterPaisNomeResumo(nac);
  const hist = E.hist || [];
  const { fm, impFatal } = obterMotivoFimResumo();

  const ehFalecido = !!(fm?.falecido || fm?.fatal || impFatal?.fatal || (fm?.tipo === 'infarto' && fm.falecido));
  const ehInfarto = fm?.tipo === 'infarto' || impFatal?.tipo === 'infarto';
  const ehDoenca = fm?.tipo === 'doenca' || impFatal?.tipo === 'doenca';
  const ehBanido = !!E.banido || fm?.tipo === 'banido';
  const motivoEncerramentoNome = impFatal?.nomeReal || fm?.nomeReal || fm?.titulo || '';
  const motivoEncerramentoDetalhe = impFatal?.desfecho || fm?.desfecho || impFatal?.motivo || fm?.motivo || fm?.texto || '';

  // Nota média ponderada por jogos na carreira
  let somaNota = 0, pesoNota = 0;
  for (const h of hist) {
    if (h.nota > 0) {
      const w = Math.max(1, h.t?.jogos || 1);
      somaNota += h.nota * w;
      pesoNota += w;
    }
  }
  const notaMedia = pesoNota ? somaNota / pesoNota : 0;

  // Anos de início e fim
  const anoInicio = hist.length ? hist[0].ano : E.ano;
  const anoFim = hist.length ? hist[hist.length - 1].ano : E.ano;

  // Consolidação por clube (ordem cronológica de estreia)
  const mapaClubes = new Map();
  const addClube = (nome, ano, jogos, gols, ass, def, sg) => {
    if (!nome) return;
    let item = mapaClubes.get(nome);
    if (!item) {
      const obj = Object.values(E.clubes || {}).find(x => x.nome === nome) || null;
      item = { nome, obj, anoIni: ano, anoFim: ano, jogos: 0, gols: 0, ass: 0, def: 0, sg: 0, titulos: 0, passagens: new Set() };
      mapaClubes.set(nome, item);
    }
    item.anoIni = Math.min(item.anoIni, ano);
    item.anoFim = Math.max(item.anoFim, ano);
    item.passagens.add(ano);
    item.jogos += Math.max(0, jogos || 0);
    item.gols += Math.max(0, gols || 0);
    item.ass += Math.max(0, ass || 0);
    item.def += Math.max(0, def || 0);
    item.sg += Math.max(0, sg || 0);
  };

  for (const h of hist) {
    if (h.clubeMeio && h.clubeMeio.deNome && h.clubeMeio.deNome !== h.clube) {
      const p1 = h.parcialSem1 || {};
      const j1 = p1.jogos || 0;
      const g1 = p1.gols || 0;
      const a1 = p1.ass || 0;
      const prop1 = h.t.jogos > 0 ? Math.min(1, j1 / h.t.jogos) : 0.5;
      const d1 = Math.round((h.t.def || 0) * prop1);
      const sg1 = Math.round((h.t.sg || 0) * prop1);
      addClube(h.clubeMeio.deNome, h.ano, j1, g1, a1, d1, sg1);
      addClube(
        h.clube,
        h.ano,
        Math.max(0, (h.t.jogos || 0) - j1),
        Math.max(0, (h.t.gols || 0) - g1),
        Math.max(0, (h.t.ass || 0) - a1),
        Math.max(0, (h.t.def || 0) - d1),
        Math.max(0, (h.t.sg || 0) - sg1)
      );
    } else {
      addClube(h.clube, h.ano, h.t.jogos, h.t.gols, h.t.ass, h.t.def, h.t.sg);
    }
  }
  if (!mapaClubes.size && c) addClube(c.nome, E.ano, 0, 0, 0, 0, 0);

  for (const tit of (E.titulos || [])) {
    if (!tit.ind && tit.onde && mapaClubes.has(tit.onde)) {
      mapaClubes.get(tit.onde).titulos++;
    }
  }
  const clubes = [...mapaClubes.values()].map(item => {
    const anosOrd = [...item.passagens].sort((a, b) => a - b);
    const faixas = [];
    for (const a of anosOrd) {
      const ult = faixas[faixas.length - 1];
      if (ult && a === ult[1] + 1) ult[1] = a;
      else faixas.push([a, a]);
    }
    item.periodoTxt = faixas.map(([a, b]) => (a === b ? String(a) : `${a}–${b}`)).join(', ');
    return item;
  });

  // Melhor temporada e maior transferência
  let melhorTemp = null;
  let maiorTransf = null;
  for (const h of hist) {
    if (!melhorTemp || (gol ? (h.nota > melhorTemp.nota) : ((h.t.gols + h.t.ass * 0.5) > (melhorTemp.t.gols + melhorTemp.t.ass * 0.5)))) {
      melhorTemp = h;
    }
    if (h.saida?.taxa && (!maiorTransf || h.saida.taxa > maiorTransf.taxa)) {
      maiorTransf = { ano: h.ano, de: h.clube, para: h.saida.para, taxa: h.saida.taxa };
    }
  }

  // Troféus agrupados por prestígio (coletivos + individuais)
  const coletivos = agrupar(false);
  const individuais = agrupar(true);
  const pesoForma = {
    copadomundo: 100, ballon: 98, thebest: 92, continental: 86, mundial: 80,
    medalha: 74, liga: 70, bola: 66, chuteira: 62, luva: 60,
    copa: 54, estrela: 48, escudo: 42, placa: 36
  };
  const todosTrofeus = [
    ...coletivos.map(x => ({ ...x, ind: false })),
    ...individuais.map(x => ({ ...x, ind: true }))
  ].sort((a, b) =>
    (pesoForma[b.forma] || 10) - (pesoForma[a.forma] || 10)
    || b.anos.length - a.anos.length
    || a.nome.localeCompare(b.nome, 'pt-BR')
  );

  // Evolução de overall
  const serieOvr = hist.length
    ? [hist[0].ovrAntes, ...hist.map(h => h.ovr)]
    : [ovr()];

  // Reputação textual
  const repVest = NIVEIS.vest[Math.min(4, Math.floor((E.rep?.vest || 0) / 20))];
  const repMid = NIVEIS.mid[Math.min(4, Math.floor((E.rep?.mid || 0) / 20))];

  // Inclui camisas aposentadas nos marcos do pôster
  if (typeof camisasAposentadas === 'function') {
    const camisas = camisasAposentadas();
    if (camisas.length) {
      l.marcos = [
        ...camisas.map(x => ({ ano: anoFim, nome: `Camisa #${x.numero} aposentada (${x.clube})`, pts: 25 })),
        ...(l.marcos || [])
      ];
    }
  }

  return {
    l, t, c, j, fm, impFatal, gol, nac, nacNome, hist,
    ehFalecido, ehInfarto, ehDoenca, ehBanido,
    motivoEncerramentoNome, motivoEncerramentoDetalhe,
    veredito: ehBanido ? 'Banido do futebol' : l.nome,
    notaMedia, anoInicio, anoFim,
    clubes, coletivos, individuais, todosTrofeus,
    totCol: (E.titulos || []).filter(x => !x.ind).length,
    totInd: (E.titulos || []).filter(x => x.ind).length,
    melhorTemp, maiorTransf, serieOvr, repVest, repMid
  };
}
