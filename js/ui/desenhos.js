// ===== DESENHOS (SVG): bandeiras, distintivos, camisas e troféus =====
let _svgId = 0;
const _RE_HEX_COR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
function corHexSegura(cor, fb = '#252d37') {
  const s = typeof cor === 'string' ? cor.trim() : '';
  if (!_RE_HEX_COR.test(s)) return fb;
  return s.length === 4 ? '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3] : s;
}
const _escSvg = s => (typeof esc === 'function' ? esc(s) : String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));

function bandeiraSvg(id) {
  const sel = SELECOES[id] ? lerSelecao(id) : (typeof selecaoConvidada === 'function' && selecaoConvidada(id)) || lerSelecao(id);
  const [cores, det] = sel.flag.split('+');
  const [dir, lista] = cores.split(':'), cs = lista.split(','), n = cs.length;
  let s = cs.map((c, i) => { const cf = corHexSegura(c, '#14171a'); return dir === 'v' ? `<rect x="${i * 30 / n}" width="${30 / n + .2}" height="20" fill="${cf}"/>` : `<rect y="${i * 20 / n}" width="30" height="${20 / n + .2}" fill="${cf}"/>`; }).join('');
  const estrela = (x, y, r, c) => `<polygon fill="${c}" points="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; return `${x + q * Math.cos(a)},${y + q * Math.sin(a)}`; }).join(' ')}"/>`;
  s += {
    losango: '<path d="M15 2.5 27 10 15 17.500 3 10z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.200" fill="#002776"/>',
    sol: '<circle cx="15" cy="10" r="2.300" fill="#f6b40e"/>', cruz: '<path d="M13 0h4v20h-4zM0 8h30v4H0z" fill="#ce1124"/>',
    nordica: '<path d="M8 0h5v20H8zM0 7.500h30v5H0z" fill="#fff"/><path d="M9.300 0h2.400v20H9.300zM0 8.800h30v2.400H0z" fill="#00205b"/>',
    nordicaS: '<path d="M8.5 0h4v20h-4zM0 8h30v4H0z" fill="#fecc00"/>',
    mais: '<path d="M13 4h4v12h-4zM9 8h12v4H9z" fill="#fff"/>', lua: '<circle cx="12" cy="10" r="5" fill="#fff"/><circle cx="13.400" cy="10" r="4" fill="#e30a17"/>' + estrela(19, 10, 2.4, '#fff'),
    cantao: '<rect width="13" height="11.500" fill="#3c3b6e"/>' + estrela(4, 4, 1.7, '#fff') + estrela(9, 4, 1.7, '#fff') + estrela(6.5, 8, 1.7, '#fff'),
    disco: '<circle cx="15" cy="10" r="5.500" fill="#bc002d"/>', disco2: '<path d="M9.500 10a5.500 5.500 0 0 1 11 0z" fill="#cd2e3a"/><path d="M9.500 10a5.500 5.500 0 0 0 11 0z" fill="#0047a0"/>',
    faixa: '<path d="M7 7h16v2H7zM8 13h14v1.300H8z" fill="#fff"/>', estrela: estrela(15, 10.5, 5, '#006233'), estrela2: estrela(8, 13, 3, '#fff') + estrela(22, 6, 1.8, '#fff') + estrela(24, 13, 1.8, '#fff')
  }[det] || '';
  return `<svg class="bandeira" viewBox="0 0 30 20" aria-hidden="true">${s}</svg>`;
}
function bandeira(id) {
  if (IMAGENS.bandeiras?.[id]) return `<img class="bandeira" src="${esc(IMAGENS.bandeiras[id])}" alt="" decoding="async" data-fb="bandeira" data-id="${esc(id)}">`;
  return bandeiraSvg(id);
}

// ---------- cores ----------
function hexParaRgb(hex) {
  const h = corHexSegura(hex, '#252d37');
  return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
}
function misturarHex(hex1, hex2, t) {
  const a = hexParaRgb(hex1), b = hexParaRgb(hex2);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
function luz(hex) {
  const [r, g, b] = hexParaRgb(hex).map(n => { const v = n / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * g + .0722 * b;
}
function ehNeutroEscuro(hex) {
  const [r, g, b] = hexParaRgb(hex);
  return Math.max(r, g, b) < 42 && Math.max(r, g, b) - Math.min(r, g, b) < 12;
}
function clarearParaLuz(hex, minLuz) {
  if (luz(hex) >= minLuz) return hex;
  let lo = 0, hi = 1;
  for (let i = 0; i < 12; i++) {
    const m = (lo + hi) / 2;
    if (luz(misturarHex(hex, '#ffffff', m)) < minLuz) lo = m;
    else hi = m;
  }
  return misturarHex(hex, '#ffffff', hi);
}
const contraste = hex => luz(hex) > .26 ? '#14171a' : '#ffffff';

// Paleta editorial do clube adaptada ao tema atual (claro ou escuro)
function corDoClube(c) {
  const escuro = typeof document !== 'undefined' && document.documentElement.dataset.tema === 'escuro';
  const c1 = corHexSegura(c?.c1, '#252d37'), c2 = corHexSegura(c?.c2, '#e5be54');
  const l1 = luz(c1), l2 = luz(c2);

  if (!escuro) {
    // Cor principal para tarjas/botões sólidos (evita branco puro desaparecer no papel)
    let a = l1 > .78 ? c2 : c1;
    let b = a === c1 ? c2 : c1;
    if (luz(a) > .78) a = '#1c242b';
    // Tinta legível sobre papel claro (#ffffff / #f2eee6) para bordas, gráficos e links
    const tinta = luz(a) <= .22 ? a : (luz(b) <= .22 ? b : '#1c242b');
    // Filete de destaque na base da tarja do clube
    const borda = Math.abs(luz(a) - luz(b)) > .18 ? b : (luz(a) > .35 ? '#14171a' : '#d6b24c');
    return [
      `--time:${a}`,
      `--time-txt:${contraste(a)}`,
      `--time2:${b}`,
      `--time2-txt:${contraste(b)}`,
      `--time-tinta:${tinta}`,
      `--time-borda:${borda}`,
      `--time-destaque:${borda}`
    ].join(';');
  }

  // Modo escuro: mantém identidade do clube com legibilidade sobre #1c2024 / #23282e
  let a = l1 > .88 ? c2 : c1;
  let b = a === c1 ? c2 : c1;
  if (ehNeutroEscuro(a) && !ehNeutroEscuro(b) && luz(b) <= .88) [a, b] = [b, a];
  if (luz(a) > .88 || ehNeutroEscuro(a)) a = '#4a5562';
  else if (luz(a) < .085) a = clarearParaLuz(a, .09);

  // Tinta de alto contraste sobre superfícies escuras (#1c2024 / #23282e)
  const corViva = h => !ehNeutroEscuro(h) && luz(h) <= .88;
  const baseTinta = corViva(c1) ? c1 : (corViva(c2) ? c2 : '#dce2e8');
  const tinta = clarearParaLuz(baseTinta, .32);

  // Filete de destaque visível tanto sobre a tarja (--time) quanto sobre a barra escura
  let borda = luz(b) >= .26 ? b : (!ehNeutroEscuro(b) ? clarearParaLuz(b, .34) : '');
  if (!borda || Math.abs(luz(a) - luz(borda)) < .14) {
    borda = luz(a) > .42 ? '#8f9aa6' : '#e0bc56';
  }

  return [
    `--time:${a}`,
    `--time-txt:${contraste(a)}`,
    `--time2:${b}`,
    `--time2-txt:${contraste(b)}`,
    `--time-tinta:${tinta}`,
    `--time-borda:${borda}`,
    `--time-destaque:${borda}`
  ].join(';');
}

const camisaDe = nome => Object.keys(CAMISAS).find(k => CAMISAS[k].includes(nome)) || 'lisa';
function estampa(c, w, h) {
  const c1 = corHexSegura(c?.c1, '#252d37'), c2 = corHexSegura(c?.c2, '#e5be54');
  const f = `<path fill="${c1}" d="M0 0h${w}v${h}H0z"/>`, n = 7, p = d => `<path fill="${c2}" d="${d}"/>`;
  return f + {
    v: p([1, 3, 5].map(i => `M${i * w / n} 0h${w / n}v${h}h-${w / n}z`).join('')),
    h: p([1, 3, 5].map(i => `M0 ${i * h / n}h${w}v${h / n}H0z`).join('')),
    d: p(`M0 0h${w * .28}L${w} ${h * .72}V${h}h-${w * .02}L0 ${h * .25}z`),
    m: p(`M${w / 2} 0h${w / 2}v${h}h-${w / 2}z`), x: p(`M0 ${h * .33}h${w}v${h * .17}H0z`), lisa: ''
  }[camisaDe(c?.nome)];
}

// camisa do jogador, vista de costas
function camisa(c, nome, numero) {
  const c1 = corHexSegura(c?.c1, '#252d37'), c2 = corHexSegura(c?.c2, '#e5be54');
  const id = 'c' + (++_svgId), tom = contraste(c1), lisa = ['lisa', 'x'].includes(camisaDe(c?.nome));
  const nomeStr = String(nome ?? ''), numStr = String(numero ?? '');
  const n = nomeStr.toUpperCase().split(' ').pop().slice(0, 12), corpo = 'M92 14 34 40 4 118l46 22 18-36c4 60 2 120-2 184 56 14 112 14 168 0-4-64-6-124-2-184l18 36 46-22-30-78-58-26c-16 22-100 22-116 0z';
  const txt = lisa ? `fill="${luz(c2) > .78 === luz(c1) > .78 ? tom : c2}"` : `fill="#fff" stroke="#14171a" stroke-width="9" paint-order="stroke" stroke-linejoin="round"`;
  const ariaCamisa = typeof t === 'function' && t('desenhos.camisaAria') !== 'desenhos.camisaAria'
    ? t('desenhos.camisaAria', { numero: numStr, nome: nomeStr })
    : `Camisa ${numStr} de ${nomeStr}`;
  return `<svg class="camisa" viewBox="0 0 300 306" role="img" aria-label="${_escSvg(ariaCamisa)}"><defs><clipPath id="${id}"><path d="${corpo}"/></clipPath><linearGradient id="${id}s"><stop stop-opacity=".22"/><stop offset=".3" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-opacity=".24"/></linearGradient></defs>
    <g clip-path="url(#${id})">${estampa(c, 300, 306)}<path d="M0 104l40 14 14 26-54-20zM300 104l-40 14-14 26 54-20z" fill="${c2}"/><path fill="url(#${id}s)" d="M0 0h300v306H0z"/><path d="M68 104c12 30 12 60 8 96M232 104c-12 30-12 60-8 96M120 250c20 14 50 10 70-6" stroke="#000" stroke-opacity=".14" stroke-width="5" fill="none"/></g>
    <path d="M92 14c16 22 100 22 116 0-14 36-102 36-116 0z" fill="${c2}"/><path d="${corpo}" fill="none" stroke="currentColor" stroke-opacity=".42" stroke-width="2.5"/>
    <text x="150" y="88" text-anchor="middle" font-size="${n.length > 8 ? 25 : 31}" ${n.length > 9 ? 'textLength="150" lengthAdjust="spacingAndGlyphs"' : ''} ${txt}>${_escSvg(n)}</text><text x="150" y="222" text-anchor="middle" font-size="158" ${txt}>${_escSvg(numStr)}</text></svg>`;
}

// distintivo do jogo: usa escudo real quando disponível, com fallback para SVG
const FORMAS = ['M4 5h40v24c0 11-9 17-20 22C13 46 4 40 4 29z', 'M24 3a23 23 0 1 0 .1 0z', 'M4 9c8 1 14-1 20-6 6 5 12 7 20 6 3 22-4 35-20 42C8 44 1 31 4 9z', 'M8 4h32l5 8v22L24 51 3 34V12z'];
function distintivoSvg(c, classe = '') {
  const nome = String(c?.nome ?? 'CLB');
  const id = 'e' + (++_svgId), forma = FORMAS[[...nome].reduce((t, x) => t + x.charCodeAt(0), 0) % FORMAS.length];
  const ps = nome.replace(/['’.]/g, '').split(/[\s-]+/).filter(p => !/^(de|da|do|la|e|FC|CF)$/i.test(p));
  const sigla = (ps.length === 2 && /^(Real|São|Santa|Atlético|Manchester|Deportivo|Racing|New|Vila|Boca|Los)$/.test(ps[0]) ? ps[0][0] + ps[1].slice(0, 2) : ps.length >= 3 ? ps.slice(0, 3).map(p => p[0]).join('') : ps.length === 2 && ps[1].length === 2 ? ps[0].slice(0, 2) + ps[1][0] : (ps[0] || 'CLB').slice(0, 3)).toUpperCase();
  return `<svg class="escudo ${_escSvg(classe)}" viewBox="0 0 48 54" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><clipPath id="${id}"><path d="${forma}"/></clipPath><g clip-path="url(#${id})">${estampa(c, 48, 54)}<path fill="#14171a" d="M0 18h48v17H0z"/></g><path d="${forma}" fill="none" stroke="var(--regra, #14171a)" stroke-width="2.500"/><text x="24" y="32" text-anchor="middle" font-size="17" fill="#fff">${_escSvg(sigla)}</text></svg>`;
}
function resolverClubeVisual(idOuNome, comFallback = false) {
  if (!idOuNome) return null;
  const clubes = typeof E !== 'undefined' && E?.clubes;
  if (clubes) {
    if (clubes[idOuNome]) return clubes[idOuNome];
    const porNome = Object.values(clubes).find(x => x.nome === idOuNome);
    if (porNome) return porNome;
  }
  const ex = (typeof clubeExtra === 'function' && clubeExtra(idOuNome))
    || (typeof clubeExtraEstadual === 'function' && clubeExtraEstadual(idOuNome));
  if (ex) return ex;
  return comFallback ? { nome: String(idOuNome), c1: '#252d37', c2: '#e5be54' } : null;
}
function distintivo(c, classe = '') {
  if (!c) return '';
  if (c.convidadaSel) return `<span class="escudo-selecao ${_escSvg(classe)}">${bandeira(c.id)}</span>`;
  if (IMAGENS.clubes[c.nome]) return `<img class="escudo ${_escSvg(classe)}" src="${_escSvg(IMAGENS.clubes[c.nome])}" alt="" decoding="async" data-fb="clube" data-nome="${_escSvg(c.nome)}" data-classe="${_escSvg(classe)}">`;
  return distintivoSvg(c.c1 && c.c2 ? c : { ...c, c1: c.c1 || '#252d37', c2: c.c2 || '#e5be54' }, classe);
}
function escudoInline(nome, classe = '') {
  if (!nome) return '';
  if (IMAGENS.clubes[nome]) return `<img class="escudo-inline ${classe}" src="${esc(IMAGENS.clubes[nome])}" alt="" decoding="async" loading="lazy" data-fb="clube" data-nome="${esc(nome)}" data-classe="escudo-inline ${esc(classe)}">`;
  const c = resolverClubeVisual(nome, true);
  if (c?.convidadaSel) return bandeira(c.id);
  return c ? distintivoSvg(c, `escudo-inline ${classe}`) : '';
}
function imagemTrofeu(nome, forma = '') {
  if (IMAGENS.tacas[nome]) return IMAGENS.tacas[nome];
  if (/^Artilheiro/.test(nome)) return IMAGENS.tacas['Chuteira de Ouro Europeia'] || '';
  if (/^Luva de Ouro/.test(nome)) return IMAGENS.tacas['Troféu Yashin (melhor goleiro do mundo)'] || '';
  if (/^Revelação:/.test(nome)) return IMAGENS.tacas['Golden Boy'] || '';
  if (forma === 'bola' || /^(MVP|Craque|Jogador d|Balón de Oro|Olimpia de Prata)/.test(nome)) return IMAGENS.tacas['Bola de Ouro do Brasileirão'] || '';
  if (forma === 'placa' || /Time do Ano|Seleção d|Best XI|Onze do Ano|Líder de assistências/.test(nome)) return IMAGENS.tacas['Bola de Prata'] || '';
  return '';
}
function trofeuInline(nome, forma = '') {
  const src = imagemTrofeu(nome, forma);
  if (src) return `<img class="trofeu-inline" src="${esc(src)}" alt="" decoding="async" loading="lazy">`;
  return '';
}

// ---------- troféus ----------
function torno(pts) {
  const lado = s => pts.map(([y, r]) => [50 + s * r, y]), d = lado(1), e = lado(-1).reverse();
  const curva = l => l.slice(1).map(([x, y], i) => { const [px, py] = l[i], m = (py + y) / 2; return `C${px} ${m} ${x} ${m} ${x} ${y}`; }).join('');
  return `M${d[0]}${curva(d)}L${e[0]}${curva(e)}z`;
}
const METAIS = { ouro: ['#8a5a0c', '#e9b430', '#fff3b8', '#d99a16', '#7a4a06'], prata: ['#5d6872', '#c4cdd4', '#ffffff', '#a3aeb7', '#4e5861'], bronze: ['#5e3218', '#c07a45', '#f3c9a0', '#a4602f', '#4c2610'] };
function trofeuSvg(nome, forma, ano = '') {
  const anoSeguro = _escSvg(ano ?? '');
  const metal = { continental: 'prata', escudo: 'prata', placa: 'bronze', medalha: 'ouro' }[forma] || 'ouro', m = METAIS[metal], id = 't' + (++_svgId), f = `fill="url(#${id})"`, e = m[4];
  const T = pts => `<path d="${torno(pts)}" ${f}/>`, anel = (y, r, h = 3) => `<rect x="${50 - r}" y="${y}" width="${2 * r}" height="${h}" rx="${h / 2}" ${f} stroke="${e}" stroke-width=".700"/>`;
  const alca = d => `<path d="${d}" fill="none" stroke="${m[4]}" stroke-width="6.500" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${m[1]}" stroke-width="4.200" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${m[2]}" stroke-width="1.200" stroke-linecap="round"/>`;
  const boca = (y, r) => `<ellipse cx="50" cy="${y}" rx="${r}" ry="${r * .17}" fill="${m[4]}"/><ellipse cx="50" cy="${y}" rx="${r}" ry="${r * .17}" fill="none" stroke="${m[2]}" stroke-width="1.500"/>`;
  const base = (w = 21) => `<path d="M${50 - w} 106h${2 * w}l3 19H${47 - w}z" fill="#23282c" stroke="var(--borda-forte, #4b545b)" stroke-width=".8"/><path d="M${50 - w} 106h${2 * w}l.500 3h-${2 * w + 1}z" fill="#4b545b"/><rect x="37" y="112" width="26" height="9" ${f}/><text x="50" y="119.300" text-anchor="middle" font-size="8.500" fill="#2b1a02">${anoSeguro}</text>`;
  const bola = (y, r) => `<circle cx="50" cy="${y}" r="${r}" fill="url(#${id}b)" stroke="${e}" stroke-width=".800"/><g transform="translate(50 ${y}) scale(${r / 20})" fill="none" stroke="${m[3]}" stroke-width="1.500"><path d="M0-7 7-2 4 6h-8l-3-8z" fill="${m[3]}"/><path d="M0-7v-12M7-2l11-5M4 6l8 10M-4 6l-8 10M-7-2l-11-5"/></g>`;
  const d = {
    copadomundo: alca('M42 88C20 76 12 50 22 24') + alca('M58 88c22-12 30-38 20-64') + bola(32, 21) + T([[52, 9], [57, 17], [63, 15], [74, 6], [86, 7], [96, 10], [106, 18]]) + anel(58, 17) + anel(86, 9) + base(23),
    ballon: bola(42, 24) + T([[63, 9], [68, 15], [73, 6], [92, 5], [100, 12], [106, 16]]) + anel(65, 13) + anel(94, 9) + base(19),
    thebest: T([[14, 2], [22, 9], [34, 15], [52, 11], [74, 4], [94, 7], [106, 16]]) + anel(72, 7) + `<path d="M50 24l3 7 7 .6-5.400 4.800 1.700 7L50 39.500 43.700 43.400l1.700-7L40 31.600l7-.6z" fill="${e}" opacity=".55"/>` + base(18),
    bola: bola(40, 17) + T([[56, 12], [60, 14], [66, 6], [88, 4], [100, 10], [106, 15]]) + anel(57, 14) + base(18),
    continental: alca('M31 30C10 26 14 58 38 62') + alca('M69 30c21-4 17 28-7 32') + T([[20, 24], [30, 21], [48, 22], [64, 12], [72, 5], [78, 8], [84, 5], [98, 8], [106, 17]]) + boca(20, 24) + anel(42, 22.500, 4) + anel(74, 8) + base(21),
    mundial: `<ellipse cx="50" cy="42" rx="34" ry="10" fill="none" stroke="${m[4]}" stroke-width="6" transform="rotate(-18 50 42)"/>` + `<circle cx="50" cy="42" r="20" fill="url(#${id}b)" stroke="${e}" stroke-width=".800"/><path d="M50 22c-12 12-12 28 0 40M50 22c12 12 12 28 0 40M31 36h38M31 48h38" fill="none" stroke="${m[3]}" stroke-width="1.500"/><path d="M17.500 52.500c4 10 60-8 65-21" fill="none" stroke="${m[1]}" stroke-width="5" stroke-linecap="round"/>` + T([[61, 6], [66, 11], [72, 5], [94, 5], [106, 16]]) + base(20),
    liga: alca('M27 27C8 24 10 48 33 52') + alca('M73 27c19-3 17 21-6 25') + T([[18, 28], [26, 26], [42, 26], [56, 17], [64, 5], [70, 5], [73, 10], [78, 10], [81, 5], [96, 8], [106, 18]]) + boca(18, 28) + anel(34, 26.500, 5) + anel(70, 11) + base(22),
    copa: alca('M31 34c-15 0-13 20 3 23') + alca('M69 34c15 0 13 20-3 23') + T([[10, 1.5], [14, 4], [18, 2], [22, 12], [28, 20]]) + anel(27, 21, 4) + T([[31, 20], [46, 20], [62, 12], [70, 4], [88, 4], [98, 9], [106, 16]]) + anel(68, 7) + base(20),
    escudo: `<circle cx="50" cy="54" r="42" ${f} stroke="${e}"/><circle cx="50" cy="54" r="34" fill="url(#${id}b)" stroke="${m[3]}" stroke-width="1.500"/><circle cx="50" cy="54" r="25" fill="none" stroke="${m[3]}"/>` + Array.from({ length: 20 }, (_, i) => `<circle cx="${50 + 38 * Math.cos(i * Math.PI / 10)}" cy="${54 + 38 * Math.sin(i * Math.PI / 10)}" r="1.500" fill="${e}"/>`).join('') + `<path d="M50 38l4.700 10.400L66 49.700l-8.400 7.700 2.300 11.100L50 63l-9.900 5.500 2.300-11.100-8.400-7.700 11.300-1.300z" ${f} stroke="${e}" stroke-width=".800"/><path d="M34 94h32l4 14H30z" fill="#4b545b"/>` + base(20),
    chuteira: `<g transform="rotate(-9 50 60)"><path d="M17 36c7 5 17 5 25-1 5 13 15 21 32 24 9 2 13 8 12 17-22 5-46 4-68 1-5-13-5-28-1-41z" ${f} stroke="${e}"/><path d="M18 72c22 4 46 4 68-1v6c-22 5-46 4-67 1z" fill="${m[4]}"/><path d="M44 45l9-6M50 52l9-6M57 57l8-6" stroke="${m[4]}" stroke-width="2.800" stroke-linecap="round"/><path d="M24 80h6l-1 7h-4zM40 82h6l-1 7h-4zM66 81h6l-1 7h-4z" fill="${m[4]}"/><path d="M22 58c14 6 30 9 50 8" fill="none" stroke="${m[2]}" stroke-width="3"/></g><path d="M46 88h8v18h-8z" ${f}/>` + base(24),
    luva: `<path d="M33 92V62L21 45c-4-7 5-12 10-6l6 8V22c0-7 10-7 10 0v18-26c0-7 10-7 10 0v26-21c0-7 10-7 10 0v25-14c0-6 9-6 9 0v32c0 12-5 16-8 20v10z" ${f} stroke="${e}"/><path d="M37 52h33M42 60h24" stroke="${m[4]}" stroke-width="1.500"/><path d="M32 82h37v10H32z" fill="${m[4]}"/><path d="M42 92h16v14H42z" ${f}/>` + base(20),
    estrela: `<path d="M50 8l12.500 27 29.500 3.500-22 20 6 29.500L50 73.500 24 88l6-29.500-22-20L37.500 35z" ${f} stroke="${e}"/><path d="M50 8v65.500L24 88l26-39zM50 49L8 38.500 37.500 35zM50 49l12.500-14L92 38.500zM50 49l26 39-6-29.500z" fill="${m[4]}" opacity=".22"/><path d="M46 76h8v30h-8z" ${f}/>` + base(18),
    placa: `<path d="M18 18h64v78H18z" fill="#3a2417" stroke="var(--borda-forte, #5c3b27)" stroke-width="1"/><path d="M18 18h64v4H18z" fill="#5c3b27"/><path d="M26 28h48v44H26z" ${f}/><path d="M50 33l4.700 10.400L66 44.700l-8.400 7.700 2.300 11.100L50 58l-9.900 5.500 2.300-11.100-8.400-7.700 11.300-1.300z" fill="${m[4]}"/><path d="M32 78h36v10H32z" ${f}/><text x="50" y="86" text-anchor="middle" font-size="9" fill="#2b1a02">${anoSeguro}</text>`,
    medalha: `<path d="M26 6h18l14 46H44z" fill="#0a7a44"/><path d="M74 6H56L42 52h14z" fill="#e7b92c"/><circle cx="50" cy="82" r="31" ${f} stroke="${e}"/><circle cx="50" cy="82" r="24" fill="url(#${id}b)" stroke="${m[3]}" stroke-width="1.500"/><text x="50" y="91" text-anchor="middle" font-size="27" fill="${m[4]}">1º</text>`
  }[forma] || '';
  return `<svg class="trofeu" width="100" height="126" viewBox="0 0 100 126" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="${id}">${m.map((c, i) => `<stop offset="${[0, .22, .4, .68, 1][i]}" stop-color="${c}"/>`).join('')}</linearGradient><radialGradient id="${id}b" cx=".36" cy=".3" r=".8"><stop stop-color="${m[2]}"/><stop offset=".45" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[0]}"/></radialGradient></defs>${d}</svg>`;
}
function trofeu(nome, forma, ano = '') {
  const src = imagemTrofeu(nome, forma);
  if (src) return `<img class="trofeu" src="${esc(src)}" alt="${esc(nome)}" decoding="async" data-fb="trofeu" data-nome="${esc(nome)}" data-forma="${esc(forma)}" data-ano="${esc(ano)}">`;
  return trofeuSvg(nome, forma, ano);
}
