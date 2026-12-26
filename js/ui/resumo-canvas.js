// ===== RESUMO EM IMAGEM: CARREGAMENTO DE IMAGENS E DESENHO 2D =====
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

  // Logo oficial do jogo (rodapé do pôster)
  add('logoJogo', 'img/favicon-pes2012.svg', null);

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
