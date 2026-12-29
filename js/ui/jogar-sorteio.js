// ===== MODO JOGAR: CARA OU COROA (SORTEIO DE BOLA E CAMPO) =====
(function () {
  'use strict';

  let seqInstancia = 0;

  // Especificação visual de cada moeda suportada pelo jogo
  // estilo: 'bimet-ouro-prata' (anel dourado, miolo prateado),
  //         'bimet-prata-ouro' (anel prateado, miolo dourado),
  //         'ouro' (dourada), 'prata' (prateada)
  const SPECS_MOEDA = {
    BRL: {
      codigo: 'BRL', simbolo: 'R$', valor: '1', unidade: 'REAL',
      topo: 'BRASIL', estilo: 'bimet-ouro-prata', emblema: 'efigie',
      ornamento: 'estrelas', rotuloValor: 'R$ 1', nomePadrao: 'Real brasileiro'
    },
    EUR: {
      codigo: 'EUR', simbolo: '€', valor: '1', unidade: 'EURO',
      topo: 'EUROPA', estilo: 'bimet-ouro-prata', emblema: 'globo',
      ornamento: 'doze-estrelas', rotuloValor: '€ 1', nomePadrao: 'Euro'
    },
    USD: {
      codigo: 'USD', simbolo: 'US$', valor: '1', unidade: 'DOLLAR',
      topo: 'LIBERTY', estilo: 'ouro', emblema: 'liberdade',
      ornamento: 'estrelas', rotuloValor: 'US$ 1', nomePadrao: 'Dólar americano'
    },
    GBP: {
      codigo: 'GBP', simbolo: '£', valor: '1', unidade: 'POUND',
      topo: 'UNITED KINGDOM', estilo: 'bimet-ouro-prata', emblema: 'coroa',
      ornamento: 'dodecagono', rotuloValor: '£ 1', nomePadrao: 'Libra esterlina'
    },
    JPY: {
      codigo: 'JPY', simbolo: '¥', valor: '100', unidade: 'YEN',
      topo: 'NIPPON', estilo: 'prata', emblema: 'sakura',
      ornamento: 'pontos', rotuloValor: '¥ 100', nomePadrao: 'Iene japonês'
    },
    ARS: {
      codigo: 'ARS', simbolo: 'AR$', valor: '1', unidade: 'PESO',
      topo: 'ARGENTINA', estilo: 'bimet-prata-ouro', emblema: 'sol',
      ornamento: 'pontos', rotuloValor: 'AR$ 1', nomePadrao: 'Peso argentino'
    },
    MXN: {
      codigo: 'MXN', simbolo: 'MX$', valor: '1', unidade: 'PESO',
      topo: 'MÉXICO', estilo: 'bimet-prata-ouro', emblema: 'aguia',
      ornamento: 'asteca', rotuloValor: 'MX$ 1', nomePadrao: 'Peso mexicano'
    },
    TRY: {
      codigo: 'TRY', simbolo: '₺', valor: '1', unidade: 'LİRA',
      topo: 'TÜRKİYE', estilo: 'bimet-prata-ouro', emblema: 'crescente',
      ornamento: 'pontos', rotuloValor: '₺ 1', nomePadrao: 'Lira turca'
    },
    SAR: {
      codigo: 'SAR', simbolo: 'SAR', valor: '1', unidade: 'RIYAL',
      topo: 'SAUDI ARABIA', estilo: 'bimet-ouro-prata', emblema: 'palmeira',
      ornamento: 'estrelas', rotuloValor: '1 SAR', nomePadrao: 'Riyal saudita'
    },
    UYU: {
      codigo: 'UYU', simbolo: '$U', valor: '10', unidade: 'PESOS',
      topo: 'URUGUAY', estilo: 'bimet-prata-ouro', emblema: 'sol',
      ornamento: 'estrelas', rotuloValor: '$U 10', nomePadrao: 'Peso uruguaio'
    },
    COP: {
      codigo: 'COP', simbolo: 'COP$', valor: '1000', unidade: 'PESOS',
      topo: 'COLOMBIA', estilo: 'bimet-ouro-prata', emblema: 'estrela',
      ornamento: 'pontos', rotuloValor: 'COP$ 1000', nomePadrao: 'Peso colombiano'
    }
  };

  const PALETAS_METAL = {
    ouro: {
      claro: '#fff6c4', meio: '#e8b93c', escuro: '#a66d08',
      borda: '#7c4d03', texto: '#523100', brilhoTexto: '#fff5bf'
    },
    prata: {
      claro: '#f8fafc', meio: '#cbd5e1', escuro: '#7c8ba1',
      borda: '#475569', texto: '#273449', brilhoTexto: '#ffffff'
    }
  };

  function tr(chave, fallback) {
    const fn = (typeof window !== 'undefined' && typeof window.t === 'function')
      ? window.t : (typeof t === 'function' ? t : null);
    const v = fn ? fn(chave) : '';
    return (v && v !== chave) ? v : fallback;
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function obterNomeLocalizadoMoeda(codigo, fallback) {
    try {
      if (typeof window !== 'undefined' && typeof window.listarMoedasSuportadas === 'function') {
        const lista = window.listarMoedasSuportadas();
        const item = Array.isArray(lista) ? lista.find(m => m && m.codigo === codigo) : null;
        if (item && item.nome) return item.nome;
      }
    } catch (_) {}
    return fallback || codigo;
  }

  function obterCodigoMoedaTopo() {
    try {
      if (typeof window !== 'undefined' && typeof window.obterMoedaEstimativa === 'function') {
        const cod = window.obterMoedaEstimativa();
        if (cod) return String(cod).trim().toUpperCase();
      }
    } catch (_) {}
    try {
      if (typeof document !== 'undefined') {
        const sel = document.getElementById('select-moeda');
        if (sel && sel.value) return String(sel.value).trim().toUpperCase();
      }
    } catch (_) {}
    try {
      if (typeof localStorage !== 'undefined') {
        const salvo = localStorage.getItem('dtg_moeda_estimativa');
        if (salvo) return String(salvo).trim().toUpperCase();
      }
    } catch (_) {}
    return '';
  }

  function obterCodigoMoedaPartida() {
    const st = (typeof window !== 'undefined' && window.E)
      ? window.E : (typeof E !== 'undefined' ? E : null);

    // Tenta identificar o país do estádio/mandante da partida atual
    try {
      const r = st && st.agenda && st.agenda.aoVivo && st.agenda.aoVivo.r;
      if (r && st && st.clubes) {
        const idMandante = r.casa === false ? (r.adv && r.adv.id) : st.clube;
        const paisMandante = idMandante && st.clubes[idMandante] && st.clubes[idMandante].pais;
        if (paisMandante && typeof window !== 'undefined' && typeof window.obterTabelaMoedaPais === 'function') {
          const info = window.obterTabelaMoedaPais(paisMandante);
          if (info && info.codigo) return String(info.codigo).toUpperCase();
        }
      }
    } catch (_) {}

    // Fallback para a moeda da liga atual
    try {
      if (typeof window !== 'undefined' && typeof window.obterMoedaDaLiga === 'function') {
        const info = window.obterMoedaDaLiga(st);
        if (info && info.codigo) return String(info.codigo).toUpperCase();
      }
    } catch (_) {}

    return 'BRL';
  }

  function detectarMoeda(opts) {
    const forcar = opts && opts.moeda ? String(opts.moeda).trim().toUpperCase() : '';
    const codTopo = forcar || obterCodigoMoedaTopo();
    const origem = codTopo ? 'topo' : 'partida';
    const codigo = codTopo || obterCodigoMoedaPartida() || 'BRL';
    const specBase = SPECS_MOEDA[codigo];
    if (specBase) {
      return {
        ...specBase,
        origem,
        nome: obterNomeLocalizadoMoeda(specBase.codigo, specBase.nomePadrao)
      };
    }
    const nomeFallback = obterNomeLocalizadoMoeda(codigo, codigo);
    return {
      codigo,
      simbolo: codigo,
      valor: '1',
      unidade: codigo,
      topo: codigo,
      estilo: 'ouro',
      emblema: 'estrela',
      ornamento: 'estrelas',
      rotuloValor: `${codigo} 1`,
      nomePadrao: nomeFallback,
      nome: nomeFallback,
      origem
    };
  }

  function gerarPontosCirculo(qtd, raio, cx, cy, angInicial) {
    const pts = [];
    for (let i = 0; i < qtd; i++) {
      const a = (angInicial || 0) + (i * Math.PI * 2) / qtd;
      pts.push({ x: +(cx + Math.cos(a) * raio).toFixed(2), y: +(cy + Math.sin(a) * raio).toFixed(2) });
    }
    return pts;
  }

  function svgOrnamentoAnel(tipo, corEscura, corClara) {
    if (tipo === 'doze-estrelas') {
      return gerarPontosCirculo(12, 47.5, 60, 60, -Math.PI / 2).map(p =>
        `<circle cx="${p.x}" cy="${p.y}" r="1.75" fill="${corEscura}" opacity="0.82"/>` +
        `<circle cx="${(p.x - 0.35).toFixed(2)}" cy="${(p.y - 0.35).toFixed(2)}" r="0.9" fill="${corClara}" opacity="0.7"/>`
      ).join('');
    }
    if (tipo === 'dodecagono') {
      const pts = gerarPontosCirculo(12, 53.5, 60, 60, -Math.PI / 2)
        .map(p => `${p.x},${p.y}`).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="${corEscura}" stroke-width="1.35" opacity="0.65"/>`;
    }
    if (tipo === 'asteca') {
      return gerarPontosCirculo(20, 48.5, 60, 60, 0).map((p, i) =>
        `<rect x="${(p.x - 1.4).toFixed(2)}" y="${(p.y - 1.4).toFixed(2)}" width="2.8" height="2.8" ` +
        `transform="rotate(${(i * 18).toFixed(1)} ${p.x} ${p.y})" fill="none" stroke="${corEscura}" stroke-width="0.9" opacity="0.58"/>`
      ).join('');
    }
    if (tipo === 'estrelas') {
      const angs = [-2.55, -2.25, -0.89, -0.59, 0.59, 0.89, 2.25, 2.55];
      return angs.map(a => {
        const x = +(60 + Math.cos(a) * 47.5).toFixed(2);
        const y = +(60 + Math.sin(a) * 47.5).toFixed(2);
        return `<circle cx="${x}" cy="${y}" r="1.5" fill="${corEscura}" opacity="0.72"/>`;
      }).join('');
    }
    return gerarPontosCirculo(24, 49, 60, 60, 0).map(p =>
      `<circle cx="${p.x}" cy="${p.y}" r="1.05" fill="${corEscura}" opacity="0.55"/>`
    ).join('');
  }

  function svgEmblemaCara(emblema, corPrincipal, corLuz) {
    switch (emblema) {
      case 'efigie':
        return (
          `<g transform="translate(60 58)">` +
            `<path d="M-13 18 C-12 9,-7 6,-4 5 C-8 1,-10 -6,-8 -13 C-6 -19,1 -22,7 -19 C12 -16,13 -9,11 -3 C10 1,7 3,5 5 C9 7,13 11,14 18 Z" fill="${corPrincipal}" opacity="0.9"/>` +
            `<path d="M-9 -12 C-5 -18,3 -19,8 -15 C4 -14,-1 -12,-5 -8 Z" fill="${corLuz}" opacity="0.55"/>` +
            `<path d="M-15 18 Q0 22 15 18" fill="none" stroke="${corPrincipal}" stroke-width="2" stroke-linecap="round" opacity="0.78"/>` +
            `<path d="M-11 -13 L-16 -17 M-8 -16 L-11 -22 M-3 -19 L-4 -24 M3 -19 L5 -24" stroke="${corPrincipal}" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>` +
          `</g>`
        );
      case 'globo':
        return (
          `<g transform="translate(60 58)" fill="none" stroke="${corPrincipal}" stroke-width="1.7">` +
            `<circle r="17.5" fill="${corLuz}" fill-opacity="0.22"/>` +
            `<ellipse rx="8.5" ry="17.5" opacity="0.85"/>` +
            `<line x1="-17.5" y1="0" x2="17.5" y2="0" opacity="0.82"/>` +
            `<path d="M-14.5 -8.5 Q0 -5 14.5 -8.5 M-14.5 8.5 Q0 5 14.5 8.5" opacity="0.78"/>` +
            `<path d="M-7 -10 C-2 -11,4 -9,7 -4 C9 0,6 7,2 9 C-2 10,-6 6,-8 1 C-9 -4,-9 -8,-7 -10 Z" fill="${corPrincipal}" fill-opacity="0.32" stroke="none"/>` +
          `</g>`
        );
      case 'liberdade':
        return (
          `<g transform="translate(60 59)">` +
            `<path d="M-14 16 C-12 7,-6 4,-3 3 C-7 -1,-8 -7,-6 -13 C-4 -18,3 -19,8 -15 C11 -12,11 -5,8 0 C6 2,5 3,4 4 C8 6,12 10,14 16 Z" fill="${corPrincipal}" opacity="0.9"/>` +
            `<path d="M-11 -10 L-19 -14 M-9 -14 L-15 -21 M-4 -17 L-7 -25 M1 -18 L2 -26 M6 -16 L11 -23 M10 -12 L17 -17" stroke="${corPrincipal}" stroke-width="1.6" stroke-linecap="round"/>` +
            `<path d="M-8 -11 Q0 -15 8 -11" fill="none" stroke="${corLuz}" stroke-width="1.6" opacity="0.7"/>` +
          `</g>`
        );
      case 'coroa':
        return (
          `<g transform="translate(60 60)">` +
            `<path d="M-18 11 L-21 -7 L-9 2 L0 -15 L9 2 L21 -7 L18 11 Z" fill="${corPrincipal}" opacity="0.9"/>` +
            `<rect x="-18" y="11" width="36" height="5" rx="2" fill="${corPrincipal}" opacity="0.92"/>` +
            `<circle cx="-21" cy="-9" r="2.3" fill="${corPrincipal}"/>` +
            `<circle cx="0" cy="-17" r="2.8" fill="${corPrincipal}"/>` +
            `<circle cx="21" cy="-9" r="2.3" fill="${corPrincipal}"/>` +
            `<circle cx="-9" cy="13.5" r="1.2" fill="${corLuz}"/><circle cx="0" cy="13.5" r="1.4" fill="${corLuz}"/><circle cx="9" cy="13.5" r="1.2" fill="${corLuz}"/>` +
          `</g>`
        );
      case 'sakura':
        return (
          `<g transform="translate(60 58)">` +
            [0, 72, 144, 216, 288].map(deg =>
              `<path d="M0 -3 C-6 -9,-8 -18,0 -21 C8 -18,6 -9,0 -3 Z" transform="rotate(${deg})" fill="${corPrincipal}" opacity="0.82"/>`
            ).join('') +
            `<circle r="4.2" fill="${corLuz}" stroke="${corPrincipal}" stroke-width="1.4"/>` +
          `</g>`
        );
      case 'sol':
        return (
          `<g transform="translate(60 58)">` +
            Array.from({ length: 12 }, (_, i) =>
              `<path d="M-2 -11 L0 -21 L2 -11 Z" transform="rotate(${i * 30})" fill="${corPrincipal}" opacity="0.88"/>`
            ).join('') +
            `<circle r="10.5" fill="${corPrincipal}" opacity="0.92"/>` +
            `<circle r="7.2" fill="${corLuz}" opacity="0.35"/>` +
          `</g>`
        );
      case 'aguia':
        return (
          `<g transform="translate(60 58)">` +
            `<path d="M0 -16 C4 -16,6 -12,4 -8 L18 -13 C17 -4,12 3,5 5 L8 15 L0 11 L-8 15 L-5 5 C-12 3,-17 -4,-18 -13 L-4 -8 C-6 -12,-4 -16,0 -16 Z" fill="${corPrincipal}" opacity="0.9"/>` +
            `<circle cx="0" cy="-11" r="1.6" fill="${corLuz}"/>` +
          `</g>`
        );
      case 'crescente':
        return (
          `<g transform="translate(60 58)">` +
            `<path d="M4 -15 A15 15 0 1 0 4 15 A11.5 11.5 0 1 1 4 -15 Z" fill="${corPrincipal}" opacity="0.92"/>` +
            `<polygon points="11,-6 12.8,-1.5 17.5,-1.5 13.7,1.4 15.1,6 11,3.2 6.9,6 8.3,1.4 4.5,-1.5 9.2,-1.5" fill="${corPrincipal}" opacity="0.92"/>` +
          `</g>`
        );
      case 'palmeira':
        return (
          `<g transform="translate(60 58)" fill="none" stroke="${corPrincipal}" stroke-linecap="round">` +
            `<line x1="0" y1="-10" x2="0" y2="10" stroke-width="2.6"/>` +
            `<path d="M0 -10 Q-12 -18 -17 -9 M0 -10 Q-10 -12 -15 -3 M0 -10 Q12 -18 17 -9 M0 -10 Q10 -12 15 -3 M0 -10 Q0 -20 0 -19" stroke-width="2"/>` +
            `<path d="M-14 14 L14 4 M14 14 L-14 4" stroke-width="2.2" opacity="0.88"/>` +
          `</g>`
        );
      default:
        return (
          `<g transform="translate(60 58)">` +
            `<polygon points="0,-20 5.5,-6.5 20,-6.5 8.5,2.5 12.5,16.5 0,8.2 -12.5,16.5 -8.5,2.5 -20,-6.5 -5.5,-6.5" fill="${corPrincipal}" opacity="0.9"/>` +
            `<circle r="4.5" fill="${corLuz}" opacity="0.45"/>` +
          `</g>`
        );
    }
  }

  function svgRamosLouro(cor) {
    return (
      `<g fill="none" stroke="${cor}" stroke-width="1.35" stroke-linecap="round" opacity="0.62">` +
        `<path d="M27 77 C21 63,22 45,32 34"/>` +
        `<path d="M93 77 C99 63,98 45,88 34"/>` +
        `<path d="M24 67 L19 64 M23 58 L18 55 M24 49 L20 45 M28 41 L25 36"/>` +
        `<path d="M96 67 L101 64 M97 58 L102 55 M96 49 L100 45 M92 41 L95 36"/>` +
      `</g>`
    );
  }

  function desenharFaceMoedaSvg(spec, face, uid) {
    const bimet = spec.estilo === 'bimet-ouro-prata' || spec.estilo === 'bimet-prata-ouro';
    const palExt = spec.estilo === 'bimet-prata-ouro' || spec.estilo === 'prata'
      ? PALETAS_METAL.prata : PALETAS_METAL.ouro;
    const palInt = spec.estilo === 'bimet-ouro-prata'
      ? PALETAS_METAL.prata
      : (spec.estilo === 'bimet-prata-ouro' ? PALETAS_METAL.ouro : palExt);

    const gidExt = `${uid}-${face}-ext`;
    const gidInt = `${uid}-${face}-int`;
    const gidSheen = `${uid}-${face}-sh`;
    const pidTopo = `${uid}-${face}-top`;
    const pidBase = `${uid}-${face}-bot`;

    const lblCara = escHtml(tr('jogar.cara', 'Cara').toUpperCase());
    const lblCoroa = escHtml(tr('jogar.coroa', 'Coroa').toUpperCase());
    const textoTopo = escHtml(spec.topo || spec.codigo);
    const textoBase = face === 'cara' ? lblCara : lblCoroa;

    let centroSvg = '';
    if (face === 'cara') {
      centroSvg = svgEmblemaCara(spec.emblema, palInt.texto, palInt.brilhoTexto);
    } else {
      const tamValor = spec.valor.length >= 4 ? 21 : (spec.valor.length >= 3 ? 25 : 32);
      const simbCurto = escHtml(spec.simbolo);
      const valTxt = escHtml(spec.valor);
      const unTxt = escHtml(spec.unidade);
      centroSvg =
        svgRamosLouro(palInt.texto) +
        `<g text-anchor="middle" font-family="var(--topo), 'Barlow Condensed', sans-serif">` +
          `<text x="60" y="45" font-size="11.5" font-weight="800" letter-spacing="1.2" fill="${palInt.texto}" opacity="0.82">${simbCurto}</text>` +
          `<text x="60.8" y="69.8" font-size="${tamValor}" font-weight="800" fill="${palInt.brilhoTexto}" opacity="0.55">${valTxt}</text>` +
          `<text x="60" y="69" font-size="${tamValor}" font-weight="800" fill="${palInt.texto}">${valTxt}</text>` +
          `<text x="60" y="81.5" font-size="9.5" font-weight="800" letter-spacing="1.5" fill="${palInt.texto}" opacity="0.84">${unTxt}</text>` +
        `</g>`;
    }

    return (
      `<svg class="jg-moeda-svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">` +
        `<defs>` +
          `<linearGradient id="${gidExt}" x1="15%" y1="10%" x2="85%" y2="90%">` +
            `<stop offset="0%" stop-color="${palExt.claro}"/>` +
            `<stop offset="48%" stop-color="${palExt.meio}"/>` +
            `<stop offset="100%" stop-color="${palExt.escuro}"/>` +
          `</linearGradient>` +
          `<radialGradient id="${gidInt}" cx="36%" cy="30%" r="72%">` +
            `<stop offset="0%" stop-color="${palInt.claro}"/>` +
            `<stop offset="56%" stop-color="${palInt.meio}"/>` +
            `<stop offset="100%" stop-color="${palInt.escuro}"/>` +
          `</radialGradient>` +
          `<linearGradient id="${gidSheen}" x1="0%" y1="0%" x2="100%" y2="100%">` +
            `<stop offset="0%" stop-color="#ffffff" stop-opacity="0.46"/>` +
            `<stop offset="36%" stop-color="#ffffff" stop-opacity="0.06"/>` +
            `<stop offset="68%" stop-color="#000000" stop-opacity="0"/>` +
            `<stop offset="100%" stop-color="#000000" stop-opacity="0.18"/>` +
          `</linearGradient>` +
          `<path id="${pidTopo}" d="M 18,60 A 42,42 0 0,1 102,60"/>` +
          `<path id="${pidBase}" d="M 14,62 A 46,46 0 0,0 106,62"/>` +
        `</defs>` +
        // Disco externo
        `<circle cx="60" cy="60" r="58" fill="url(#${gidExt})" stroke="${palExt.borda}" stroke-width="2.4"/>` +
        // Serrilhado fino da borda
        `<circle cx="60" cy="60" r="55.2" fill="none" stroke="${palExt.claro}" stroke-width="1.2" stroke-dasharray="2.1 2.1" opacity="0.65"/>` +
        `<circle cx="60" cy="60" r="52.6" fill="none" stroke="${palExt.borda}" stroke-width="0.9" opacity="0.48"/>` +
        // Ornamento no anel
        svgOrnamentoAnel(spec.ornamento, palExt.texto, palExt.claro) +
        // Miolo central (bimetálico com chanfro ou friso interno)
        (bimet
          ? `<circle cx="60" cy="60" r="37.5" fill="url(#${gidInt})" stroke="${palExt.borda}" stroke-width="1.6"/>` +
            `<circle cx="60" cy="60" r="35.8" fill="none" stroke="${palInt.claro}" stroke-width="0.9" opacity="0.65"/>`
          : `<circle cx="60" cy="60" r="41" fill="url(#${gidInt})" stroke="${palExt.borda}" stroke-width="1.1" opacity="0.92"/>` +
            `<circle cx="60" cy="60" r="39.2" fill="none" stroke="${palInt.claro}" stroke-width="0.85" opacity="0.55"/>`
        ) +
        // Texto curvo superior (país/moeda) e inferior (CARA / COROA)
        `<text font-family="var(--topo), 'Barlow Condensed', sans-serif" font-size="8.4" font-weight="800" letter-spacing="1.6" fill="${palExt.texto}" opacity="0.86">` +
          `<textPath href="#${pidTopo}" startOffset="50%" text-anchor="middle">${textoTopo}</textPath>` +
        `</text>` +
        `<text font-family="var(--topo), 'Barlow Condensed', sans-serif" font-size="8.8" font-weight="800" letter-spacing="1.8" fill="${palExt.texto}" opacity="0.92">` +
          `<textPath href="#${pidBase}" startOffset="50%" text-anchor="middle">${textoBase}</textPath>` +
        `</text>` +
        // Conteúdo central da face
        centroSvg +
        // Camada de brilho metálico especular
        `<circle cx="60" cy="60" r="57.2" fill="url(#${gidSheen})" pointer-events="none"/>` +
      `</svg>`
    );
  }

  // Lógica pura do sorteio (útil também para testes automatizados)
  function resolverSorteio(escolha, moeda, opcaoEu, ladoEu, escolhaAdv, ladoAdv) {
    const face = moeda === 'coroa' ? 'coroa' : 'cara';
    const ganhou = escolha === face;
    if (ganhou) {
      if (opcaoEu === 'bola') {
        return { ganhou: true, face, escolhaAdv: 'campo', ladoMeu: ladoAdv === -1 ? -1 : 1, saidaInicial: 0 };
      }
      return { ganhou: true, face, escolhaAdv: 'bola', ladoMeu: ladoEu === -1 ? -1 : 1, saidaInicial: 1 };
    }
    const advOpt = escolhaAdv === 'campo' ? 'campo' : 'bola';
    return {
      ganhou: false,
      face,
      escolhaAdv: advOpt,
      ladoMeu: ladoAdv === -1 ? -1 : 1,
      saidaInicial: advOpt === 'bola' ? 1 : 0
    };
  }

  function montar(container, cfg) {
    if (!container) return null;
    const opts = cfg || {};
    const onConcluir = typeof opts.onConcluir === 'function' ? opts.onConcluir : () => {};
    const rand = typeof opts.random === 'function' ? opts.random : Math.random;
    const timers = new Set();
    const uid = `jg-m-${++seqInstancia}`;
    let encerrado = false;
    let etapa = 'moeda'; // 'moeda' | 'girando' | 'opcao' | 'lado' | 'resumo'
    let resultadoPendente = null;
    let specMoeda = detectarMoeda(opts);

    const agendar = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); if (!encerrado) fn(); }, ms);
      timers.add(id);
      return id;
    };

    const el = document.createElement('div');
    el.className = 'jg-sorteio-overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML =
      `<div class="jg-sorteio-card">` +
        `<div class="jg-sorteio-topo">` +
          `<h3 class="jg-sorteio-tit">${escHtml(tr('jogar.sorteioTitulo', 'Cara ou Coroa'))}</h3>` +
          `<p class="jg-sorteio-sub" data-el="sub">${escHtml(tr('jogar.sorteioSub', 'Escolha um lado da moeda antes do pontapé inicial'))}</p>` +
        `</div>` +
        `<div class="jg-moeda-palco" data-el="palco">` +
          `<div class="jg-moeda-sombra" data-el="sombra" aria-hidden="true"></div>` +
          `<div class="jg-moeda-arremesso" data-el="arremesso">` +
            `<div class="jg-moeda" data-el="moeda">` +
              `<div class="jg-moeda-borda jg-moeda-borda-1" aria-hidden="true"></div>` +
              `<div class="jg-moeda-borda jg-moeda-borda-2" aria-hidden="true"></div>` +
              `<div class="jg-moeda-borda jg-moeda-borda-3" aria-hidden="true"></div>` +
              `<div class="jg-moeda-face jg-moeda-cara" data-el="face-cara"></div>` +
              `<div class="jg-moeda-face jg-moeda-coroa" data-el="face-coroa"></div>` +
            `</div>` +
          `</div>` +
          `<div class="jg-moeda-badge" data-el="moeda-badge"></div>` +
        `</div>` +
        `<div class="jg-sorteio-status" data-el="status" aria-live="polite"></div>` +
        `<div class="jg-sorteio-acoes" data-el="acoes"></div>` +
      `</div>`;

    container.appendChild(el);
    const elSub = el.querySelector('[data-el="sub"]');
    const elPalco = el.querySelector('[data-el="palco"]');
    const elArremesso = el.querySelector('[data-el="arremesso"]');
    const elMoeda = el.querySelector('[data-el="moeda"]');
    const elFaceCara = el.querySelector('[data-el="face-cara"]');
    const elFaceCoroa = el.querySelector('[data-el="face-coroa"]');
    const elMoedaBadge = el.querySelector('[data-el="moeda-badge"]');
    const elStatus = el.querySelector('[data-el="status"]');
    const elAcoes = el.querySelector('[data-el="acoes"]');

    function aplicarVisualMoeda(spec) {
      specMoeda = spec;
      const bordaPrata = spec.estilo === 'prata' || spec.estilo === 'bimet-prata-ouro';
      elMoeda.dataset.metal = bordaPrata ? 'prata' : 'ouro';
      elMoeda.dataset.moeda = spec.codigo;
      elFaceCara.innerHTML = desenharFaceMoedaSvg(spec, 'cara', uid);
      elFaceCoroa.innerHTML = desenharFaceMoedaSvg(spec, 'coroa', uid);
      elMoedaBadge.innerHTML =
        `<span class="jg-moeda-badge-val">${escHtml(spec.rotuloValor)}</span>` +
        `<span class="jg-moeda-badge-sep" aria-hidden="true">·</span>` +
        `<span class="jg-moeda-badge-nome">${escHtml(spec.nome)}</span>`;
    }

    aplicarVisualMoeda(specMoeda);

    const onMudarMoeda = () => {
      if (encerrado || etapa !== 'moeda') return;
      aplicarVisualMoeda(detectarMoeda(opts));
    };

    function concluir(res) {
      if (encerrado) return;
      destruir();
      onConcluir(res);
    }

    function mostrarBotoes(lista) {
      elAcoes.innerHTML = lista.map((b, i) =>
        `<button type="button" class="jg-sorteio-btn ${b.cls || ''}" data-opt="${escHtml(b.id)}">` +
          `<span class="jg-sorteio-btn-topo"><kbd>${i + 1}</kbd><b>${escHtml(b.titulo)}</b></span>` +
          (b.desc ? `<small>${escHtml(b.desc)}</small>` : '') +
        `</button>`
      ).join('');
    }

    function irParaEscolhaMoeda() {
      etapa = 'moeda';
      elSub.textContent = tr('jogar.sorteioSub', 'Escolha um lado da moeda antes do pontapé inicial');
      elStatus.textContent = '';
      elStatus.className = 'jg-sorteio-status';
      elPalco.classList.remove('girando', 'pousou');
      elPalco.classList.add('repouso');
      mostrarBotoes([
        { id: 'cara', titulo: tr('jogar.cara', 'Cara'), cls: 'prim' },
        { id: 'coroa', titulo: tr('jogar.coroa', 'Coroa'), cls: 'sec' }
      ]);
    }

    function irParaEscolhaOpcao() {
      etapa = 'opcao';
      elSub.textContent = tr('jogar.escolherOpcao', 'Escolha bola ou campo');
      elStatus.textContent = tr('jogar.sorteioGanhou', 'Você venceu o sorteio!');
      elStatus.className = 'jg-sorteio-status ganhou';
      mostrarBotoes([
        { id: 'bola', titulo: tr('jogar.escolherBola', 'Bola'), desc: tr('jogar.escolherBolaDesc', 'Você dá a saída no 1º tempo'), cls: 'prim' },
        { id: 'campo', titulo: tr('jogar.escolherCampo', 'Campo'), desc: tr('jogar.escolherCampoDesc', 'Escolha o lado do campo'), cls: 'sec' }
      ]);
    }

    function irParaEscolhaLado() {
      etapa = 'lado';
      elSub.textContent = tr('jogar.escolherLado', 'Escolha o seu lado do campo');
      elStatus.textContent = tr('jogar.escolherCampo', 'Campo');
      elStatus.className = 'jg-sorteio-status ganhou';
      mostrarBotoes([
        { id: 'esq', titulo: tr('jogar.ladoEsquerdo', 'Esquerda (ataca p/ direita)'), cls: 'prim' },
        { id: 'dir', titulo: tr('jogar.ladoDireito', 'Direita (ataca p/ esquerda)'), cls: 'sec' }
      ]);
    }

    function mostrarResumoEIniciar(msgStatus, msgSub, clsStatus, res, esperaMs) {
      etapa = 'resumo';
      resultadoPendente = res;
      elStatus.textContent = msgStatus;
      elStatus.className = `jg-sorteio-status ${clsStatus || ''}`;
      elSub.textContent = msgSub;
      elAcoes.innerHTML = '';
      agendar(() => concluir(res), esperaMs);
    }

    function jogarMoeda(escolha) {
      if (etapa !== 'moeda') return;
      etapa = 'girando';
      const face = rand() < 0.5 ? 'cara' : 'coroa';
      elStatus.textContent = tr('jogar.sorteioGirando', 'Jogando a moeda...');
      elStatus.className = 'jg-sorteio-status girando';
      elAcoes.innerHTML = '';

      elPalco.classList.remove('repouso', 'girando', 'pousou');
      elMoeda.classList.remove('girando-cara', 'girando-coroa', 'parou-cara', 'parou-coroa');
      void elArremesso.offsetWidth;
      elPalco.classList.add('girando');
      elMoeda.classList.add(face === 'cara' ? 'girando-cara' : 'girando-coroa');

      agendar(() => {
        elPalco.classList.remove('girando');
        elPalco.classList.add('pousou');
        elMoeda.classList.remove('girando-cara', 'girando-coroa');
        elMoeda.classList.add(face === 'cara' ? 'parou-cara' : 'parou-coroa');
        if (escolha === face) {
          irParaEscolhaOpcao();
        } else {
          const advOpt = rand() < 0.5 ? 'bola' : 'campo';
          const ladoAdv = rand() < 0.5 ? 1 : -1;
          const res = resolverSorteio(escolha, face, null, null, advOpt, ladoAdv);
          const msgAdv = advOpt === 'bola'
            ? tr('jogar.advEscolheuBola', 'O adversário escolheu a bola — ele dá a saída')
            : tr('jogar.advEscolheuCampo', 'O adversário escolheu o campo — você dá a saída');
          mostrarResumoEIniciar(
            tr('jogar.sorteioPerdeu', 'O adversário venceu o sorteio'),
            msgAdv,
            'perdeu',
            res,
            1550
          );
        }
      }, 1220);
    }

    function escolherOpcao(opt) {
      if (etapa === 'moeda') { jogarMoeda(opt === 'coroa' ? 'coroa' : 'cara'); return; }
      if (etapa === 'opcao') {
        if (opt === 'bola') {
          const ladoAdv = rand() < 0.5 ? 1 : -1;
          const res = resolverSorteio('cara', 'cara', 'bola', null, 'campo', ladoAdv);
          const ladoTxt = res.ladoMeu === 1
            ? tr('jogar.ladoEsquerdo', 'Esquerda (ataca p/ direita)')
            : tr('jogar.ladoDireito', 'Direita (ataca p/ esquerda)');
          mostrarResumoEIniciar(
            tr('jogar.escolherBola', 'Bola'),
            `${tr('jogar.escolherBolaDesc', 'Você dá a saída no 1º tempo')} · ${ladoTxt}`,
            'ganhou',
            res,
            950
          );
        } else {
          irParaEscolhaLado();
        }
        return;
      }
      if (etapa === 'lado') {
        const ladoMeu = opt === 'dir' ? -1 : 1;
        const res = resolverSorteio('cara', 'cara', 'campo', ladoMeu, 'bola', ladoMeu);
        const ladoTxt = ladoMeu === 1
          ? tr('jogar.ladoEsquerdo', 'Esquerda (ataca p/ direita)')
          : tr('jogar.ladoDireito', 'Direita (ataca p/ esquerda)');
        mostrarResumoEIniciar(
          ladoTxt,
          tr('jogar.advEscolheuBola', 'O adversário dá a saída no 1º tempo'),
          'ganhou',
          res,
          750
        );
      }
    }

    const onClick = e => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-opt]') : null;
      if (btn) {
        e.preventDefault();
        escolherOpcao(btn.dataset.opt);
      } else if (etapa === 'resumo' && resultadoPendente) {
        concluir(resultadoPendente);
      }
    };

    const onKeyDown = e => {
      if (encerrado) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Digit1' || e.code === 'Numpad1') {
        const b = elAcoes.querySelectorAll('[data-opt]')[0];
        if (b) { e.preventDefault(); escolherOpcao(b.dataset.opt); }
      } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
        const b = elAcoes.querySelectorAll('[data-opt]')[1];
        if (b) { e.preventDefault(); escolherOpcao(b.dataset.opt); }
      } else if ((e.code === 'Space' || e.code === 'Enter') && etapa === 'resumo' && resultadoPendente) {
        e.preventDefault();
        concluir(resultadoPendente);
      }
    };

    el.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('dtg:moeda-estimativa', onMudarMoeda);
    irParaEscolhaMoeda();

    function destruir() {
      if (encerrado) return;
      encerrado = true;
      for (const id of timers) clearTimeout(id);
      timers.clear();
      el.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('dtg:moeda-estimativa', onMudarMoeda);
      if (el.parentNode) el.parentNode.removeChild(el);
    }

    return { destruir, el };
  }

  window.JogarSorteio = { montar, resolverSorteio, detectarMoeda };
})();
