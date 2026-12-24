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
  const cab = ehFalecido
    ? `${E.j.nome} (${nacNome} · ${E.j.pos}) eternizado em campo aos ${E.j.idade} anos: ${l.nome}`
    : `${E.j.nome} (${nacNome} · ${E.j.pos}) parou aos ${E.j.idade}: ${E.banido ? 'banido do futebol' : l.nome}`;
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

// ---------- helpers de carregamento de imagem e SVG standalone ----------
function prepararSvgStandalone(svgMarkup) {
  let s = String(svgMarkup || '').trim();
  if (!s) return '';
  if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  // Resolve qualquer CSS custom property com fallback (ex.: var(--regra, #14171a), var(--borda-forte, #5c3b27))
  s = s
    .replace(/var\(--[^,)]+,\s*([^)]+)\)/g, '$1')
    .replace(/stroke="currentColor"/g, 'stroke="#ffffff"');
  // Injeta width/height explícitos a partir do viewBox para evitar naturalWidth=0 no Firefox/canvas e manter nitidez
  const openTagMatch = s.match(/<svg\b[^>]*>/i);
  if (openTagMatch) {
    const openTag = openTagMatch[0];
    const temW = /\bwidth\s*=/i.test(openTag);
    const temH = /\bheight\s*=/i.test(openTag);
    if (!temW || !temH) {
      const vbMatch = openTag.match(/\bviewBox\s*=\s*["']\s*([-\d.]+)\s+([-\d.]+)\s+([\d.]+)\s+([\d.]+)\s*["']/i);
      if (vbMatch) {
        const vw = parseFloat(vbMatch[3]) || 100;
        const vh = parseFloat(vbMatch[4]) || 100;
        const escala = Math.max(1, 256 / Math.max(vw, vh));
        const w = Math.round(vw * escala);
        const h = Math.round(vh * escala);
        const attrs = `${temW ? '' : ` width="${w}"`}${temH ? '' : ` height="${h}"`}`;
        s = s.replace(openTag, openTag.replace('<svg', `<svg${attrs}`));
      }
    }
  }
  // Garante fonte condensada para textos dentro de SVGs (camisa / escudo / medalha)
  s = s.replace(/<text\b(?![^>]*font-family)/g, '<text font-family="Barlow Condensed, Arial Narrow, Impact, sans-serif" font-weight="800"');
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
}

function carregarElementoImg(src, { crossOrigin = null, timeoutMs = 4500 } = {}) {
  return new Promise(resolve => {
    if (!src) return resolve(null);
    const img = new Image();
    let feito = false;
    const fim = res => { if (!feito) { feito = true; clearTimeout(timer); resolve(res); } };
    const timer = setTimeout(() => fim(null), timeoutMs);
    if (crossOrigin) img.crossOrigin = crossOrigin;
    img.decoding = 'async';
    img.onload = () => fim(img.naturalWidth > 0 ? img : null);
    img.onerror = () => fim(null);
    img.src = src;
  });
}

async function carregarImgUrl(src, { timeoutMs = 4500 } = {}) {
  if (!src) return null;
  if (/^data:/i.test(src)) return carregarElementoImg(src, { timeoutMs });

  const ehFile = typeof location !== 'undefined' && location.protocol === 'file:';
  const ehHttp = typeof location !== 'undefined' && /^https?:$/i.test(location.protocol);

  // Em HTTP/HTTPS, carrega via fetch -> Blob/dataURL para garantir canvas origin-clean (sem taint)
  if (!ehFile && typeof fetch === 'function') {
    try {
      const resp = await fetch(src, { cache: 'force-cache' });
      if (resp.ok) {
        const ct = resp.headers.get('content-type') || '';
        if (/image\/svg/i.test(ct) || /\.svg(\?|$)/i.test(src)) {
          const svgTxt = await resp.text();
          const imgSvg = await carregarElementoImg(prepararSvgStandalone(svgTxt), { timeoutMs });
          if (imgSvg) return imgSvg;
        } else {
          const blob = await resp.blob();
          const objUrl = URL.createObjectURL(blob);
          try {
            const imgBlob = await carregarElementoImg(objUrl, { timeoutMs });
            if (imgBlob) return imgBlob;
          } finally {
            URL.revokeObjectURL(objUrl);
          }
        }
      }
    } catch { /* tenta carregamento direto abaixo */ }
  }

  // Fallback direto: em HTTP/HTTPS tenta crossOrigin='anonymous' antes do modo padrão;
  // em file:// nunca define crossOrigin='anonymous' (Chromium bloqueia imagens locais com crossOrigin).
  if (ehHttp) {
    const imgCors = await carregarElementoImg(src, { crossOrigin: 'anonymous', timeoutMs });
    if (imgCors) return imgCors;
  }
  return carregarElementoImg(src, { timeoutMs });
}

function resolverSrcClubeResumo(cl) {
  if (!cl || typeof IMAGENS === 'undefined' || !IMAGENS?.clubes) return '';
  return IMAGENS.clubes[cl.nome] || (cl.obj ? IMAGENS.clubes[cl.obj.nome] : '') || '';
}

async function carregarAssetsResumo(dados, somenteSvg = false) {
  const promessas = {};
  const add = (chave, src, fallbackSvg) => {
    promessas[chave] = (async () => {
      if (!somenteSvg && src) {
        const img = await carregarImgUrl(src);
        if (img) return img;
      }
      if (fallbackSvg) return carregarImgUrl(prepararSvgStandalone(fallbackSvg));
      return null;
    })();
  };

  // Camisa do jogador (sempre SVG standalone de alta qualidade)
  if (dados.c) {
    add('camisa', null, camisa(dados.c, dados.j.nome, NUMERO[dados.j.pos]));
  }

  // Bandeira da seleção real do jogador (selecaoJogador)
  const nacId = dados.nac?.id || (typeof nacionalidadeJogador === 'function' ? nacionalidadeJogador(E) : dados.j.nac);
  add('bandeira', IMAGENS?.bandeiras?.[nacId], bandeiraSvg(nacId));

  // Escudo do clube principal (marca d'água do hero)
  if (dados.c) {
    add('clubeHero', IMAGENS?.clubes?.[dados.c.nome], distintivoSvg(dados.c));
  }

  // Escudos dos clubes defendidos (exatamente os mesmos exibidos no pôster)
  const clubesVisiveis = dados.clubes.slice(0, RESUMO_MAX_CLUBES);
  for (const cl of clubesVisiveis) {
    const fb = distintivoSvg(cl.obj || { nome: cl.nome, c1: '#252d37', c2: '#e5be54' });
    add(chaveClubeResumo(cl), resolverSrcClubeResumo(cl), fb);
  }

  // Taças dos troféus exibidos (exatamente os mesmos exibidos na vitrine, com chave sem colisão)
  const trofeusVisiveis = dados.todosTrofeus.slice(0, RESUMO_MAX_TROFEUS);
  for (const tr of trofeusVisiveis) {
    const src = imagemTrofeu(tr.nome, tr.forma);
    const anoLbl = tr.anos.length > 1 ? tr.anos.length + 'x' : String(tr.anos[0] || '').slice(0, 4);
    add(chaveTrofeuResumo(tr), src, trofeuSvg(tr.nome, tr.forma, anoLbl));
  }

  const entradas = await Promise.all(Object.entries(promessas).map(async ([k, p]) => [k, await p]));
  return Object.fromEntries(entradas);
}

// ---------- helpers de desenho 2D ----------
const FONTE_TIT = '"Barlow Condensed", Titulo, "Arial Narrow", Impact, sans-serif';
const FONTE_TXT = '"IBM Plex Sans", Texto, system-ui, -apple-system, sans-serif';
const FONTE_MONO = '"IBM Plex Mono", ui-monospace, Consolas, monospace';

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function fillRoundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 1) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function desenharContain(ctx, img, x, y, w, h) {
  if (!img) return;
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const escImg = Math.min(w / iw, h / ih);
  const dw = iw * escImg;
  const dh = ih * escImg;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function ajustarTamanhoFonte(ctx, texto, maxW, peso, familia, inicio, minimo) {
  let tam = inicio;
  while (tam > minimo) {
    ctx.font = `${peso} ${tam}px ${familia}`;
    if (ctx.measureText(texto).width <= maxW) break;
    tam -= 2;
  }
  return tam;
}

function quebrarLinhas(ctx, texto, maxW, maxLinhas = 2) {
  const palavras = String(texto || '').trim().split(/\s+/).filter(Boolean);
  if (!palavras.length) return [];
  const linhas = [];
  let atual = palavras[0];
  for (let i = 1; i < palavras.length; i++) {
    const teste = atual + ' ' + palavras[i];
    if (ctx.measureText(teste).width <= maxW) {
      atual = teste;
    } else {
      linhas.push(atual);
      atual = palavras[i];
      if (linhas.length === maxLinhas - 1) {
        const resto = [atual, ...palavras.slice(i + 1)].join(' ');
        linhas.push(truncarTexto(ctx, resto, maxW));
        return linhas;
      }
    }
  }
  linhas.push(truncarTexto(ctx, atual, maxW));
  return linhas.slice(0, maxLinhas);
}

function truncarTexto(ctx, texto, maxW) {
  let s = String(texto || '');
  if (ctx.measureText(s).width <= maxW) return s;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxW) {
    s = s.slice(0, -1).trimEnd();
  }
  return s + '…';
}

function paletaBannerClube(dados) {
  if (dados.ehFalecido) {
    return {
      topo: '#191b1f',
      base: '#0f1114',
      acento: '#d9b24c',
      faixa: 'rgba(217, 178, 76, 0.14)',
      borda: '#d9b24c'
    };
  }
  if (dados.ehBanido) {
    return {
      topo: '#3b1518',
      base: '#171215',
      acento: '#e05a5a',
      faixa: 'rgba(224, 90, 90, 0.14)',
      borda: '#c93b3b'
    };
  }
  const c = dados.c || { c1: '#14532d', c2: '#d6b24c' };
  const c1Ok = !ehNeutroEscuro(c.c1) && luz(c.c1) <= 0.78;
  const c2Ok = !ehNeutroEscuro(c.c2) && luz(c.c2) <= 0.78;
  const temCorViva = c1Ok || c2Ok;
  const principal = c1Ok ? c.c1 : (c2Ok ? c.c2 : '#252d37');
  const sec = (c1Ok && !ehNeutroEscuro(c.c2)) ? c.c2 : '#e5be54';
  const acento = temCorViva ? clarearParaLuz(luz(sec) > 0.85 ? principal : sec, 0.38) : '#e5be54';
  const topo = temCorViva ? misturarHex(principal, '#10151b', 0.42) : '#1f252e';
  const base = temCorViva ? misturarHex(principal, '#0d1117', 0.76) : '#11151b';
  const [r, g, b] = hexParaRgb(acento);
  return {
    topo,
    base,
    acento,
    faixa: `rgba(${r}, ${g}, ${b}, 0.14)`,
    borda: acento
  };
}

function desenharEscudoOvr(ctx, cx, cy, valor, tier) {
  const cores = {
    'tier-lenda': { bg1: '#5a1015', bg2: '#260609', borda: '#ef4444', txt: '#ffd6d6', sub: '#f87171' },
    'tier-elite': { bg1: '#5c260a', bg2: '#291004', borda: '#f97316', txt: '#ffedd5', sub: '#fb923c' },
    'tier-ouro':  { bg1: '#4d3a08', bg2: '#231a04', borda: '#eab308', txt: '#fef08a', sub: '#facc15' },
    'tier-prata': { bg1: '#0f3d23', bg2: '#081f12', borda: '#22c55e', txt: '#dcfce7', sub: '#4ade80' },
    'tier-base':  { bg1: '#283038', bg2: '#171c22', borda: '#9aa6b2', txt: '#edf2f7', sub: '#a9b4bf' }
  }[tier] || { bg1: '#283038', bg2: '#171c22', borda: '#d9b24c', txt: '#ffffff', sub: '#d9b24c' };

  const w = 116, h = 132;
  const x = cx - w / 2, y = cy - h / 2;

  const pathEscudo = (inset = 0) => {
    const ix = x + inset, iy = y + inset, iw = w - inset * 2, ih = h - inset * 2;
    ctx.beginPath();
    ctx.moveTo(ix, iy + 8);
    ctx.lineTo(ix + iw / 2, iy);
    ctx.lineTo(ix + iw, iy + 8);
    ctx.lineTo(ix + iw, iy + ih * 0.66);
    ctx.quadraticCurveTo(ix + iw, iy + ih * 0.88, ix + iw / 2, iy + ih);
    ctx.quadraticCurveTo(ix, iy + ih * 0.88, ix, iy + ih * 0.66);
    ctx.closePath();
  };

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  pathEscudo(0);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, cores.bg1);
  grad.addColorStop(1, cores.bg2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  pathEscudo(0);
  ctx.strokeStyle = cores.borda;
  ctx.lineWidth = 3;
  ctx.stroke();

  pathEscudo(6);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = cores.txt;
  ctx.font = `800 58px ${FONTE_TIT}`;
  ctx.fillText(String(valor), cx, cy - 8);

  ctx.fillStyle = cores.sub;
  ctx.font = `600 13px ${FONTE_MONO}`;
  ctx.fillText(trTxt('resumo.augeOvr', 'AUGE OVR'), cx, cy + 32);
}

function desenharCabecalhoSecao(ctx, x, y, w, titulo, detalhe, corAcento) {
  ctx.fillStyle = corAcento;
  ctx.fillRect(x, y + 3, 5, 22);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#f2ede3';
  ctx.font = `800 24px ${FONTE_TIT}`;
  ctx.fillText(titulo.toUpperCase(), x + 15, y);

  if (detalhe) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9aa5b1';
    ctx.font = `600 13px ${FONTE_MONO}`;
    ctx.fillText(detalhe.toUpperCase(), x + w, y + 6);
  }

  ctx.strokeStyle = '#2a313b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 33);
  ctx.lineTo(x + w, y + 33);
  ctx.stroke();

  return y + 46;
}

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

  // === FUNDO PRINCIPAL EDITORIAL ===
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

  let y = PAD - 6;

  // === 1. MASTHEAD SUPERIOR ===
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

  const periodoTxt = dados.anoInicio === dados.anoFim
    ? `${dados.anoInicio} · ${plural(dados.hist.length, 'TEMPORADA', 'TEMPORADAS').toUpperCase()}`
    : `${dados.anoInicio} — ${dados.anoFim} · ${plural(dados.hist.length, 'TEMPORADA', 'TEMPORADAS').toUpperCase()}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#c9d1d9';
  ctx.font = `600 13px ${FONTE_MONO}`;
  ctx.fillText(periodoTxt, PAD + IW, y + 4);

  y += 38;

  // === 2. HERO BANNER ===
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

  const metaHero = `${(dados.nacNome || dados.nac.nome).toUpperCase()}  ·  ${POSICOES[dados.j.pos].nome.toUpperCase()} (${dados.j.pos})  ·  ${dados.j.idadeInicial}–${dados.j.idade} ANOS`;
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
    seloEsp = nomeMotivoUp ? `EM MEMÓRIA · ${nomeMotivoUp}` : 'EM MEMÓRIA · ETERNIZADO EM CAMPO';
  } else if (dados.ehBanido) {
    seloEsp = nomeMotivoUp ? `BANIDO · ${nomeMotivoUp}` : 'BANIDO DO FUTEBOL';
    corSeloBg = 'rgba(209, 60, 60, 0.22)'; corSeloTxt = '#ff9a9a'; corSeloBorda = 'rgba(209, 60, 60, 0.55)';
  } else if (dados.ehInfarto) {
    seloEsp = nomeMotivoUp ? `EMERGÊNCIA CARDÍACA · ${nomeMotivoUp}` : 'CARREIRA INTERROMPIDA · EMERGÊNCIA CARDÍACA';
    corSeloBg = 'rgba(209, 60, 60, 0.18)'; corSeloTxt = '#ffb0b0'; corSeloBorda = 'rgba(209, 60, 60, 0.45)';
  } else if (dados.ehDoenca) {
    seloEsp = nomeMotivoUp ? `APOSENTADORIA MÉDICA · ${nomeMotivoUp}` : 'APOSENTADORIA MÉDICA';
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
  const ultClubeTxt = dados.c ? `ÚLTIMO CLUBE: ${dados.c.nome.toUpperCase()}` : '';
  const ptsTxt = `LEGADO: ${num(dados.l.pts)} PTS`;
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

  // === 3. PAINEL DE ESTATÍSTICAS PRINCIPAIS (6 KPIs) ===
  const kpis = dados.gol
    ? [
        { val: num(dados.t.jogos), lbl: 'JOGOS EM CLUBES', sub: dados.j.jogosSel ? `+${num(dados.j.jogosSel)} pela seleção` : 'partidas oficiais', dest: false },
        { val: num(dados.t.def), lbl: 'DEFESAS', sub: dados.t.jogos ? `${(dados.t.def / dados.t.jogos).toFixed(1).replace('.', ',')} por jogo` : 'na carreira', dest: 'clube' },
        { val: num(dados.t.sg), lbl: 'SEM SOFRER GOL', sub: dados.t.jogos ? `${Math.round((dados.t.sg / dados.t.jogos) * 100)}% dos jogos` : 'clean sheets', dest: false },
        { val: String(E.titulos.length), lbl: 'CONQUISTAS', sub: `${dados.totCol} colet. · ${dados.totInd} indiv.`, dest: 'ouro' },
        { val: num(dados.j.jogosSel), lbl: `SELEÇÃO`, sub: dados.nacNome || dados.nac.nome, dest: false },
        { val: nota1(dados.notaMedia), lbl: 'NOTA MÉDIA', sub: `Auge OVR ${dados.l.pico}`, dest: dados.notaMedia >= 7.5 ? 'sobe' : false }
      ]
    : [
        { val: num(dados.t.jogos), lbl: 'JOGOS EM CLUBES', sub: dados.j.jogosSel ? `+${num(dados.j.jogosSel)} pela seleção` : 'partidas oficiais', dest: false },
        { val: num(dados.t.gols), lbl: 'GOLS', sub: dados.j.golsSel ? `+${num(dados.j.golsSel)} pela seleção` : (dados.t.jogos ? `${(dados.t.gols / dados.t.jogos).toFixed(2).replace('.', ',')} por jogo` : 'em clubes'), dest: 'clube' },
        { val: num(dados.t.ass), lbl: 'ASSISTÊNCIAS', sub: dados.j.assSel ? `+${num(dados.j.assSel)} pela seleção` : `${num(dados.t.gols + dados.t.ass)} part. em gol`, dest: false },
        { val: String(E.titulos.length), lbl: 'CONQUISTAS', sub: `${dados.totCol} colet. · ${dados.totInd} indiv.`, dest: 'ouro' },
        { val: num(dados.j.jogosSel), lbl: 'SELEÇÃO', sub: dados.j.jogosSel ? `${num(dados.j.golsSel)} G · ${num(dados.j.assSel)} A` : 'Sem convocações', dest: false },
        { val: nota1(dados.notaMedia), lbl: 'NOTA MÉDIA', sub: `Auge OVR ${dados.l.pico}`, dest: dados.notaMedia >= 7.5 ? 'sobe' : false }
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

  // === 3B. FAIXA DE DESTAQUES RÁPIDOS (3 COLUNAS) ===
  const melhorTempTxt = dados.melhorTemp
    ? (dados.gol
        ? `${temporada(dados.melhorTemp.ano, dados.melhorTemp.pais)} · ${dados.melhorTemp.clube} (nota ${nota1(dados.melhorTemp.nota)})`
        : `${temporada(dados.melhorTemp.ano, dados.melhorTemp.pais)} · ${dados.melhorTemp.t.gols}G ${dados.melhorTemp.t.ass}A (${dados.melhorTemp.clube})`)
    : 'Sem temporada registrada';

  const destaques = [
    {
      lbl: trTxt('resumo.patrimonioTotal', 'PATRIMÔNIO TOTAL').toUpperCase(),
      val: fmtDinheiro(dados.l.patrimonioTotal, E) + (dados.l.ptsLegadoForaCampo ? `  ·  +${num(dados.l.ptsLegadoForaCampo)} pts fora de campo` : ''),
      cor: '#ecc65c'
    },
    {
      lbl: trTxt('resumo.melhorTemporada', 'MELHOR TEMPORADA').toUpperCase(),
      val: melhorTempTxt,
      cor: '#eef2f6'
    },
    {
      lbl: trTxt('resumo.reputacaoFinal', 'REPUTAÇÃO FINAL').toUpperCase(),
      val: `${dados.repVest} no vestiário · ${dados.repMid}`,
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

  // === 4. CLUBES DEFENDIDOS ===
  y = desenharCabecalhoSecao(
    ctx, PAD, y, IW,
    trTxt('resumo.clubesDefendidos', 'Clubes Defendidos'),
    plural(dados.clubes.length, 'clube na trajetória', 'clubes na trajetória'),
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
      ? `${num(cl.jogos)} J · ${num(cl.def)} Def`
      : `${num(cl.jogos)} J · ${num(cl.gols)} G · ${num(cl.ass)} A`;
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
    ctx.fillText(truncarTexto(ctx, `+${clubesResto} ${clubesResto === 1 ? 'outro clube' : 'outros clubes'}: ${nomesResto}`, IW), PAD, y + 8);
    y += 28;
  }

  y += 28;

  // === 5. GALERIA DE TROFÉUS & PRÊMIOS ===
  const subTrofeus = E.titulos.length
    ? `${plural(dados.totCol, 'coletivo', 'coletivos')} · ${plural(dados.totInd, 'individual', 'individuais')}`
    : 'Nenhuma taça registrada';
  y = desenharCabecalhoSecao(ctx, PAD, y, IW, trTxt('resumo.galeriaTrofeus', 'Galeria de Troféus & Prêmios'), subTrofeus, '#e5be54');

  if (!temTrofeus) {
    fillRoundRect(ctx, PAD, y, IW, 68, 6, '#171c23', '#2a333f', 1);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8e9aa7';
    ctx.font = `500 15px ${FONTE_TXT}`;
    ctx.fillText('Carreira encerrada sem troféus levantados — mas com história dentro de campo.', PAD + IW / 2, y + 34);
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
      ctx.fillText(truncarTexto(ctx, `Outros títulos (${trofeusResto.reduce((s, x) => s + x.anos.length, 0)}): ${resumoResto}`, IW - 24), PAD + 12, y + 23);
      y += 36;
    }
  }

  y += 28;

  // === 6. SEÇÃO INFERIOR: EVOLUÇÃO DO OVERALL (ESQ) + MARCOS & DESTAQUES (DIR) ===
  const colGap = 18;
  const colEsqW = Math.round(IW * 0.56);
  const colDirW = IW - colEsqW - colGap;

  // --- Bloco Esquerdo: Curva de Evolução do Overall ---
  fillRoundRect(ctx, PAD, y, colEsqW, altInferior, 6, '#171c23', '#2a333f', 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#f2ede3';
  ctx.font = `800 18px ${FONTE_TIT}`;
  ctx.fillText(trTxt('resumo.evolucaoOvr', 'EVOLUÇÃO DO OVERALL').toUpperCase(), PAD + 18, y + 14);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#e5be54';
  ctx.font = `600 12px ${FONTE_MONO}`;
  ctx.fillText(`AUGE ${dados.l.pico}  ·  ${dados.j.idadeInicial} AOS ${dados.j.idade} ANOS`, PAD + colEsqW - 18, y + 17);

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
    ctx.textAlign = 'left';
    ctx.fillText(`${dados.j.idadeInicial} anos`, gx, gy + gh + 10);
    ctx.textAlign = 'right';
    ctx.fillText(`${dados.j.idade} anos`, gx + gw, gy + gh + 10);
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8b96a3';
    ctx.font = `500 14px ${FONTE_TXT}`;
    ctx.fillText(`Overall registrado: ${dados.l.pico} (${dados.j.idade} anos)`, PAD + colEsqW / 2, y + altInferior / 2 + 8);
  }

  // --- Bloco Direito: Marcos & Destaques da Carreira ---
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
      extra: `+${m.pts} pts`,
      cor: '#e5be54'
    });
  }
  // Completa com dados marcantes se sobrar espaço
  if (itensMarcos.length < 4 && dados.j.jogosSel > 0) {
    itensMarcos.push({
      tag: 'SEL',
      txt: `${dados.nacNome || dados.nac.nome}: ${plural(dados.j.jogosSel, 'jogo', 'jogos')}${dados.gol ? '' : `, ${dados.j.golsSel}G ${dados.j.assSel}A`}`,
      extra: dados.nac.id,
      cor: '#63cc94'
    });
  }
  if (itensMarcos.length < 4) {
    const imps = dados.hist.flatMap(h => (h.imprevistos || []).map(im => ({ ano: h.ano, im })));
    if (imps.length) {
      const ult = imps[imps.length - 1];
      const metaCurto = typeof IMPREVISTO_META !== 'undefined' ? IMPREVISTO_META[ult.im.tipo]?.curto : '';
      itensMarcos.push({
        tag: String(ult.ano),
        txt: ult.im.nomeReal || metaCurto || ult.im.titulo,
        extra: 'Imprevisto',
        cor: '#eb7474'
      });
    }
  }
  if (!itensMarcos.length) {
    itensMarcos.push({
      tag: String(dados.anoFim),
      txt: `${plural(dados.hist.length, 'temporada', 'temporadas')} · ${plural(dados.clubes.length, 'clube', 'clubes')}`,
      extra: `${dados.l.pts} pts`,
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

  // === 7. RODAPÉ EDITORIAL ===
  ctx.strokeStyle = '#2a313b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(PAD + IW, y);
  ctx.stroke();

  // Mini brasão do jogo desenhado vetorialmente no rodapé
  const bx = PAD, by = y + 15;
  fillRoundRect(ctx, bx, by, 32, 32, 4, '#14532d', '#e5be54', 1.5);
  ctx.fillStyle = '#8f4a21';
  ctx.fillRect(bx + 2, by + 21, 28, 9);
  ctx.fillStyle = '#e5be54';
  ctx.beginPath();
  ctx.moveTo(bx + 10, by + 7);
  ctx.lineTo(bx + 22, by + 7);
  ctx.lineTo(bx + 20, by + 16);
  ctx.lineTo(bx + 12, by + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(bx + 14.5, by + 16, 3, 5);
  ctx.fillRect(bx + 11, by + 21, 10, 2.5);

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
  ctx.fillText(`${dados.j.nome.toUpperCase()}  ·  OVR AUGE ${dados.l.pico}  ·  ${E.titulos.length} ${E.titulos.length === 1 ? 'TÍTULO' : 'TÍTULOS'}`, PAD + IW, by + 16);

  return canvas;
}

function canvasParaBlob(canvas) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error('Falha ao gerar PNG'));
      }, 'image/png');
    } catch (err) {
      reject(err);
    }
  });
}

async function gerarImagemResumoCarreira() {
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch { /* segue com fontes disponíveis */ }
  }
  _resumoCanvasReal = null;
  _resumoBlobFallback = null;
  _resumoModoTainted = false;

  const dados = coletarDadosResumoImagem();
  const assets = await carregarAssetsResumo(dados, false);
  const canvasReal = desenharPosterCarreira(dados, assets);
  try {
    const blob = await canvasParaBlob(canvasReal);
    return { blob, canvas: canvasReal, dados, fallbackSvg: false, tainted: false };
  } catch {
    // Em protocolo file://, o navegador bloqueia canvas.toBlob() após desenhar imagens locais (canvas tainted).
    // Mantemos o canvasReal com os escudos e taças reais para exibição fiel e cópia/salvamento pelo menu de contexto,
    // gerando a versão SVG apenas como fallback explícito de download.
    _resumoCanvasReal = canvasReal;
    _resumoModoTainted = true;
    const assetsSvg = await carregarAssetsResumo(dados, true);
    const canvasSvg = desenharPosterCarreira(dados, assetsSvg);
    const blobSvg = await canvasParaBlob(canvasSvg);
    _resumoBlobFallback = blobSvg;
    return { blob: blobSvg, canvas: canvasReal, dados, fallbackSvg: true, tainted: true };
  }
}

async function copiarBlobImagem(blob) {
  // Evita copiar silenciosamente a versão SVG simplificada quando o canvas real foi bloqueado em file://
  if (!blob || (_resumoModoTainted && blob === _resumoBlobFallback)) return false;
  if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') return false;
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}

function baixarBlobImagem(blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivoCarreira();
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}

const ICO_COMPARTILHAR_IMG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';

async function compartilharBlobImagem(blob, opcoes = {}) {
  if (!blob) return { ok: false, metodo: 'nenhum', cancelado: false, mensagem: '' };
  const ehFile = typeof location !== 'undefined' && location.protocol === 'file:';
  const bloqueadoPorTaint = _resumoModoTainted && blob === _resumoBlobFallback;
  const nomeArquivo = opcoes.nomeArquivo || nomeArquivoCarreira();
  const tituloJogo = trTxt('jogo.titulo', 'Do Terrão à Glória');
  const title = opcoes.title || (E?.j?.nome ? `${E.j.nome} · ${tituloJogo}` : tituloJogo);
  const text = opcoes.text || gerarTextoResumoCarreira();

  // 1) Web Share API com arquivo PNG
  if (!ehFile && !bloqueadoPorTaint
      && typeof File !== 'undefined'
      && typeof navigator !== 'undefined'
      && typeof navigator.share === 'function'
      && typeof navigator.canShare === 'function') {
    try {
      const file = new File([blob], nomeArquivo, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title, text });
        return {
          ok: true,
          metodo: 'share',
          cancelado: false,
          mensagem: trTxt('resumo.compartilhadoSucesso', 'Imagem compartilhada com sucesso!')
        };
      }
    } catch (err) {
      if (err && (err.name === 'AbortError' || err.code === 20)) {
        return { ok: false, metodo: 'share', cancelado: true, mensagem: '' };
      }
      // Outras falhas caem no fallback inteligente abaixo
    }
  }

  // 2) Fallback 1: copiar imagem PNG para a área de transferência
  if (!ehFile && !bloqueadoPorTaint
      && typeof navigator !== 'undefined'
      && navigator.clipboard?.write
      && typeof ClipboardItem !== 'undefined') {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return {
        ok: true,
        metodo: 'clipboard',
        cancelado: false,
        mensagem: trTxt(
          'resumo.compartilharFallbackClipboard',
          'Seu navegador não suporta compartilhamento direto de arquivos. A imagem PNG foi copiada para a área de transferência — cole (Ctrl+V) onde quiser compartilhar!'
        )
      };
    } catch {
      // Segue para fallback de download automático
    }
  }

  // 3) Fallback 2: download automático do PNG + mensagem amigável
  baixarBlobImagem(blob);
  return {
    ok: true,
    metodo: 'download',
    cancelado: false,
    mensagem: trTxt(
      'resumo.compartilharFallbackDownload',
      'Compartilhamento direto indisponível neste navegador. Baixamos a imagem ({arquivo}) automaticamente para você anexar e compartilhar!',
      { arquivo: nomeArquivo }
    )
  };
}

async function compartilharImagemResumoCarreira(opcoes = {}) {
  const blob = _resumoImgBlob || (await gerarImagemResumoCarreira()).blob;
  return compartilharBlobImagem(blob, opcoes);
}

// ---------- modal de visualização & exportação ----------
function fecharModalResumoImagem() {
  const modal = document.getElementById('resumo-img-modal');
  if (modal) modal.remove();
  if (_resumoModalEsc) {
    document.removeEventListener('keydown', _resumoModalEsc);
    _resumoModalEsc = null;
  }
  if (_resumoImgUrl) {
    URL.revokeObjectURL(_resumoImgUrl);
    _resumoImgUrl = null;
  }
  _resumoImgBlob = null;
  _resumoCanvasReal = null;
  _resumoBlobFallback = null;
  _resumoModoTainted = false;
}

function abrirModalResumoImagem(blob, statusMsg, copiou) {
  const canvasReal = _resumoCanvasReal;
  const blobFallback = _resumoBlobFallback;
  const modoTainted = _resumoModoTainted && !!canvasReal && blob === blobFallback;

  fecharModalResumoImagem();
  _resumoImgBlob = blob;
  _resumoCanvasReal = modoTainted ? canvasReal : null;
  _resumoBlobFallback = modoTainted ? blobFallback : null;
  _resumoModoTainted = modoTainted;
  if (!modoTainted && blob) _resumoImgUrl = URL.createObjectURL(blob);

  const modal = document.createElement('div');
  modal.id = 'resumo-img-modal';
  modal.className = 'resumo-modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', trTxt('resumo.modalAria', 'Imagem do resumo da carreira'));

  const podeCopiarImg = !modoTainted && !!(navigator.clipboard?.write && typeof ClipboardItem !== 'undefined');
  const msgFinal = modoTainted
    ? trTxt(
        'resumo.avisoFileProtocol',
        'Pôster gerado com escudos e taças reais! Por estar aberto via arquivo local (file://), o navegador bloqueia a exportação automática: clique com o botão direito na imagem e escolha "Copiar imagem" ou "Salvar imagem como..." (ou abra via servidor local, ex.: python -m http.server 8000).'
      )
    : statusMsg;
  const lblBaixar = modoTainted
    ? trTxt('resumo.baixarSimplificado', 'Baixar PNG (ícones simplificados)')
    : trTxt('resumo.baixarPng', 'Baixar PNG');
  const lblCompartilhar = trTxt('resumo.compartilharImagem', 'Compartilhar imagem');

  modal.innerHTML = `
    <div class="resumo-modal">
      <div class="resumo-modal-topo">
        <div>
          <span class="sub-etiqueta">${esc(trTxt('resumo.modalSubtitulo', 'Resumo da Carreira em Imagem'))}</span>
          <h2>${esc(E.j.nome)}</h2>
        </div>
        <button type="button" class="btn-sec btn-fechar-modal" data-m="fechar" aria-label="${esc(trTxt('comum.fechar', 'Fechar'))}">${esc(trTxt('comum.fechar', 'Fechar'))}</button>
      </div>
      <p class="resumo-modal-status ${copiou && !modoTainted ? 'ok' : ''}" id="resumo-modal-status">${esc(msgFinal)}</p>
      <div class="resumo-modal-palco">
        ${modoTainted ? '' : `<img src="${_resumoImgUrl}" alt="Pôster com o resumo da carreira de ${esc(E.j.nome)}">`}
      </div>
      <div class="resumo-modal-acoes">
        <button type="button" class="btn-compartilhar-img" data-m="compartilhar">${ICO_COMPARTILHAR_IMG}<span>${esc(lblCompartilhar)}</span></button>
        <button type="button" class="${modoTainted ? 'btn-sec' : 'btn-primario'}" data-m="baixar">${esc(lblBaixar)}</button>
        ${podeCopiarImg ? `<button type="button" class="btn-sec" data-m="copiar-img">${esc(trTxt('resumo.copiarImagem', 'Copiar imagem'))}</button>` : ''}
        <button type="button" class="btn-sec" data-m="copiar-txt">${esc(trTxt('resumo.copiarTexto', 'Copiar em texto'))}</button>
      </div>
    </div>`;

  if (modoTainted && canvasReal) {
    canvasReal.setAttribute('role', 'img');
    canvasReal.setAttribute('aria-label', `Pôster com o resumo da carreira de ${E.j.nome}`);
    canvasReal.style.cssText = 'display:block;max-width:100%;height:auto;border-radius:var(--r-sm);border:1px solid var(--borda-forte);';
    const palco = modal.querySelector('.resumo-modal-palco');
    if (palco) palco.appendChild(canvasReal);
  }

  modal.addEventListener('click', async ev => {
    if (ev.target === modal) { fecharModalResumoImagem(); return; }
    const b = ev.target.closest('[data-m]');
    if (!b || b.disabled) return;
    const acao = b.dataset.m;
    const st = modal.querySelector('#resumo-modal-status');
    if (acao === 'fechar') {
      fecharModalResumoImagem();
    } else if (acao === 'compartilhar' && _resumoImgBlob) {
      b.disabled = true;
      try {
        const res = await compartilharBlobImagem(_resumoImgBlob);
        if (!res.cancelado && res.mensagem && st) {
          st.textContent = res.mensagem;
          st.classList.toggle('ok', !!res.ok);
        }
      } finally {
        if (b.isConnected) b.disabled = false;
      }
    } else if (acao === 'baixar' && _resumoImgBlob) {
      baixarBlobImagem(_resumoImgBlob);
      if (st) { st.textContent = `Download iniciado: ${nomeArquivoCarreira()}`; st.classList.add('ok'); }
    } else if (acao === 'copiar-img' && _resumoImgBlob) {
      const ok = await copiarBlobImagem(_resumoImgBlob);
      if (st) {
        st.textContent = ok
          ? 'Imagem copiada para a área de transferência! Cole onde quiser (Ctrl+V).'
          : 'Seu navegador bloqueou a cópia direta de imagem. Use "Baixar PNG" ou clique com o botão direito na imagem.';
        st.classList.toggle('ok', ok);
      }
    } else if (acao === 'copiar-txt') {
      const txt = gerarTextoResumoCarreira();
      try {
        await navigator.clipboard.writeText(txt);
        if (st) { st.textContent = 'Resumo em texto copiado para a área de transferência!'; st.classList.add('ok'); }
      } catch {
        if (st) { st.textContent = 'Não foi possível copiar o texto automaticamente neste navegador.'; st.classList.remove('ok'); }
      }
    }
  });

  _resumoModalEsc = ev => { if (ev.key === 'Escape') fecharModalResumoImagem(); };
  document.addEventListener('keydown', _resumoModalEsc);
  document.body.appendChild(modal);
}
