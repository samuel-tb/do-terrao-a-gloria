// ===== MOTOR: REDE SOCIAL (FEED PERSISTENTE, REAÇÕES PÓS-JOGO, MUNDO, MÍDIA & LEI DO EX) =====
const _tmRs = (k, fb, v) => { const r = typeof t === 'function' ? t(k, v) : k; return r !== k ? r : (v ? String(fb).replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : `{${x}}`)) : fb); };

const RS_MAX_POSTS = 80;
const RS_FILTROS_VALIDOS = ['todos', 'jogador', 'clube', 'mundo'];

function _rsRnd() { return typeof rnd === 'function' ? rnd() : Math.random(); }
function _rsPick(lista) { return lista[Math.floor(_rsRnd() * lista.length)]; }
function _rsPickIdx(lista) { return Math.floor(_rsRnd() * lista.length); }
function _rsInt(min, max) { return min + Math.floor(_rsRnd() * (max - min + 1)); }
function _rsEstado(e) { return e && typeof e === 'object' && e.j ? e : (typeof E !== 'undefined' ? E : null); }
function _rsClubeAtual(e) { return e?.clubes?.[e.clube] || null; }
function _rsFmt(tpl, vars) { return String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : '')); }
function _rsMidia(tipo, dados = {}) { return { tipo, seed: _rsInt(10, 999), ...dados }; }

function _rsIniciais(nome) {
  const p = String(nome || '?').replace(/[^A-Za-zÀ-ÿ0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (!p.length) return 'RS';
  return p.length === 1 ? p[0].slice(0, 2).toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

function _rsCtxObj(e, tipo, extra = {}) {
  const c = _rsClubeAtual(e);
  return { ano: e?.ano || 2027, pais: c?.pais || 'BRA', tipo, ...extra };
}

function _rsContextoAno(e, extra = '') {
  const c = _rsClubeAtual(e);
  const anoTxt = typeof temporada === 'function' && c?.pais && typeof PAISES !== 'undefined' && PAISES[c.pais]
    ? temporada(e.ano, c.pais) : String(e?.ano || '');
  return extra ? `${anoTxt} · ${extra}` : anoTxt;
}

function _rsEngajamento(e, verificado, destaque, escala = 1) {
  const mid = Number(e?.rep?.mid ?? 45);
  const fClube = Number(_rsClubeAtual(e)?.f ?? 65);
  const fator = (0.4 + mid / 75) * (0.65 + Math.max(0, fClube - 50) / 55) * escala;
  const base = verificado ? _rsInt(420, 4800) : _rsInt(14, 340);
  const curtidas = Math.max(3, Math.round(base * fator * (destaque ? _rsInt(2, 5) : 1)));
  return {
    curtidas,
    reposts: Math.max(0, Math.round(curtidas * (0.08 + _rsRnd() * 0.14))),
    respostas: Math.max(1, Math.round(curtidas * (0.04 + _rsRnd() * 0.1)))
  };
}

function _rsPerfil(grupo) {
  const g = RS_PERFIS[grupo] ? grupo : 'torcedor';
  const lista = RS_PERFIS[g], idx = _rsPickIdx(lista), p = lista[idx];
  return {
    perfilGrupo: g, perfilIdx: idx, autor: p.nome, handle: p.handle, verificado: !!p.verificado,
    corAvatar: p.cor || _rsPick(RS_CORES_AVATAR), iniciais: _rsIniciais(p.nome)
  };
}

function _rsInserirInterno(e, dados, silencioso = false) {
  const rs = e.redeSocial;
  const perfil = dados.autor
    ? { autor: dados.autor, handle: dados.handle || '@torcedor', verificado: !!dados.verificado, corAvatar: dados.corAvatar || _rsPick(RS_CORES_AVATAR), iniciais: dados.iniciais || _rsIniciais(dados.autor) }
    : _rsPerfil(dados.grupoPerfil || 'torcedor');
  const tplKey = dados.tplKey || null;
  let tplIdx = dados.tplIdx, texto = String(dados.texto || '').trim();
  if (tplKey && RS_TEMPLATES[tplKey]?.length) {
    const lista = RS_TEMPLATES[tplKey];
    if (typeof tplIdx !== 'number' || tplIdx < 0) tplIdx = _rsPickIdx(lista);
    if (!texto) texto = _rsFmt(lista[tplIdx % lista.length], dados.vars || {});
  }
  if (!texto) return null;

  const eng = _rsEngajamento(e, perfil.verificado, !!dados.destaque, dados.escala || 1);
  const post = {
    id: ++rs.ultimoId,
    categoria: ['jogador', 'clube', 'mundo'].includes(dados.categoria) ? dados.categoria : 'jogador',
    subtipo: dados.subtipo || 'clube', ...perfil, texto,
    tplKey, tplIdx: tplKey ? tplIdx : undefined,
    vars: dados.vars ? { ...dados.vars } : undefined,
    ctx: dados.ctx || undefined, contexto: dados.contexto || _rsContextoAno(e),
    midia: dados.midia || undefined,
    curtidas: dados.curtidas != null ? dados.curtidas : eng.curtidas,
    reposts: dados.reposts != null ? dados.reposts : eng.reposts,
    respostas: dados.respostas != null ? dados.respostas : eng.respostas,
    curtido: false, destaque: !!dados.destaque
  };
  rs.posts.unshift(post);
  if (rs.posts.length > RS_MAX_POSTS) rs.posts.length = RS_MAX_POSTS;
  if (!silencioso) rs.naoLidos = Math.min(99, (rs.naoLidos || 0) + 1);
  return post;
}

// ---------- sorteio de jogadores e clubes reais/regens para notícias do mundo ----------
function _rsClubesDisponiveis(e, excluirNome = '') {
  const lista = e?.clubes ? Object.values(e.clubes) : [];
  const filtrados = lista.filter(c => c && c.nome && c.nome !== excluirNome);
  if (filtrados.length >= 2) return filtrados;
  const fallback = [];
  if (typeof PAISES !== 'undefined') {
    for (const pais of Object.keys(PAISES)) {
      for (const lg of PAISES[pais].ligas || []) {
        for (const item of lg.clubes || []) {
          const [nome, f] = String(item).split('|');
          if (nome && nome !== excluirNome) fallback.push({ nome, pais, f: +f || 72 });
        }
      }
    }
  }
  return fallback.length ? fallback : [
    { nome: 'Flamengo', pais: 'BRA', f: 82 }, { nome: 'Real Madrid', pais: 'ESP', f: 88 },
    { nome: 'Manchester City', pais: 'ING', f: 87 }, { nome: 'Palmeiras', pais: 'BRA', f: 81 }
  ];
}

function _rsJogadorMundo(e) {
  const ano = e?.ano || 2027, meuNome = String(e?.j?.nome || '').trim().toLowerCase(), meuClubeNome = _rsClubeAtual(e)?.nome || '';
  const cand = [];
  if (e?.elencosMundo && typeof e.elencosMundo === 'object') {
    for (const [k, reg] of Object.entries(e.elencosMundo)) {
      if (k.startsWith('sel-') || !Array.isArray(reg?.jogadores)) continue;
      const cl = e.clubes?.[k];
      if (!cl || cl.nome === meuClubeNome) continue;
      for (const jog of reg.jogadores) {
        if (jog?.nome && jog.nome.toLowerCase() !== meuNome) cand.push({ nome: jog.nome, clube: cl.nome, pais: cl.pais, forca: cl.f || 75 });
      }
    }
  }
  const aposentadas = e?.estrelasAposentadas || {};
  const listasEst = [
    ...(typeof ESTRELAS_MUNDIAIS !== 'undefined' && Array.isArray(ESTRELAS_MUNDIAIS) ? ESTRELAS_MUNDIAIS : []),
    ...(Array.isArray(e?.estrelasRegens) ? e.estrelasRegens : [])
  ];
  for (const s of listasEst) {
    if (!s?.nome || !s.clube || s.clube === meuClubeNome || s.nome.toLowerCase() === meuNome || aposentadas[s.nome] || s.aposentadoAno) continue;
    const idd = s.nasc ? ano - s.nasc : 25;
    if (idd >= 17 && idd <= 38) cand.push({ nome: s.nome, clube: s.clube, pais: s.pais || 'BRA', forca: s.forca || 84 });
  }
  if (cand.length < 12 && typeof JOGADORES_REAIS_CLUBE !== 'undefined') {
    const chaves = Object.keys(JOGADORES_REAIS_CLUBE).filter(n => n !== meuClubeNome);
    for (let i = 0; i < Math.min(25, chaves.length); i++) {
      const clNome = _rsPick(chaves);
      for (const item of JOGADORES_REAIS_CLUBE[clNome] || []) {
        const [nome, nascStr] = String(item).split('|'), nasc = parseInt(nascStr, 10), idd = isNaN(nasc) ? 25 : ano - nasc;
        if (!nome || nome.toLowerCase() === meuNome || idd < 17 || idd > 37) continue;
        if (typeof jogadorRealAtivoNoAno === 'function' && !isNaN(nasc) && !jogadorRealAtivoNoAno(nome, nasc, ano)) continue;
        cand.push({ nome, clube: clNome, pais: 'BRA', forca: 78 });
      }
    }
  }
  const clubesDisp = _rsClubesDisponiveis(e, meuClubeNome);
  let escolhido;
  if (cand.length) escolhido = _rsPick(cand);
  else {
    const clOrig = _rsPick(clubesDisp);
    const nomeGen = typeof gerarNomeRegenParaPais === 'function'
      ? gerarNomeRegenParaPais(clOrig.pais || 'BRA', ano)
      : _rsPick(['Lucas Rocha', 'Mateus Silva', 'Enzo Ferreira', 'Diego Martins', 'Rafael Costa']);
    escolhido = { nome: nomeGen, clube: clOrig.nome, pais: clOrig.pais || 'BRA', forca: clOrig.f || 75 };
  }
  const destinos = clubesDisp.filter(x => x.nome !== escolhido.clube && (x.f || 70) >= 72);
  const clDest = _rsPick(destinos.length ? destinos : clubesDisp.filter(x => x.nome !== escolhido.clube));
  const valorEurMi = _rsInt(8, Math.max(15, Math.round((escolhido.forca - 55) * 2.8)));
  return {
    outroJogador: escolhido.nome, clubeOrigem: escolhido.clube,
    clubeDestino: clDest?.nome || 'Real Madrid', valorEurMi,
    valor: valorEurMi >= 45 ? `€ ${valorEurMi} milhões` : `R$ ${valorEurMi * 5} milhões`
  };
}

function _rsMidiaFofoca(idx, info) {
  const base = { clube: info.clubeOrigem, jogador: info.outroJogador };
  if (idx === 4) return _rsMidia('paparazzi', { ...base, variante: 'heli', modo: 'video', legendaKey: 'rs.midia.leg.heli' });
  if (idx === 5) return _rsMidia('paparazzi', { ...base, variante: 'festa', modo: 'video', legendaKey: 'rs.midia.leg.flagra' });
  if (idx === 3 || idx === 6) return _rsMidia('vestiario', { ...base, variante: idx === 3 ? 'audio' : 'clima', ...(idx === 3 ? { modo: 'audio' } : {}), legendaKey: 'rs.midia.leg.vestiario' });
  if (idx === 7 || idx === 8) return _rsMidia('manchete', { ...base, variante: idx === 7 ? 'escandalo' : 'redes', legendaKey: 'rs.midia.leg.manchete' });
  if (idx === 9) return _rsMidia('torcida', { ...base, variante: 'desembarque', legendaKey: 'rs.midia.leg.protesto' });
  if (idx === 10) return _rsMidia('contrato', { ...base, valorEurMi: info.valorEurMi * 2, variante: 'arabia', legendaKey: 'rs.midia.leg.arabia' });
  return _rsMidia('paparazzi', { ...base, variante: 'noite', modo: 'video', legendaKey: 'rs.midia.leg.flagra' });
}

function _rsMidiaMercado(idx, info) {
  const base = { clube: info.clubeOrigem, clube2: info.clubeDestino, jogador: info.outroJogador };
  if (idx === 6) return _rsMidia('aeroporto', { ...base, legendaKey: 'rs.midia.leg.aeroporto' });
  const comValor = idx === 0 || idx === 2;
  if (comValor || _rsRnd() < 0.75) {
    return _rsMidia('contrato', { ...base, ...(comValor ? { valorEurMi: info.valorEurMi } : {}), legendaKey: 'rs.midia.leg.contrato' });
  }
  return undefined;
}

function _rsGerarPostMundo(e, contexto, ctxObj, forcarTipo = null) {
  const info = _rsJogadorMundo(e);
  const tipo = forcarTipo || (_rsRnd() < 0.5 ? 'mercado' : 'fofoca');
  const ehMerc = tipo === 'mercado', tplKey = ehMerc ? 'mundo_mercado' : 'mundo_fofoca';
  const tplIdx = _rsPickIdx(RS_TEMPLATES[tplKey]);
  return _rsInserirInterno(e, {
    categoria: 'mundo', subtipo: tipo, grupoPerfil: ehMerc ? 'jornalista' : 'fofoca',
    tplKey, tplIdx, vars: info, ctx: ctxObj, contexto,
    midia: ehMerc ? _rsMidiaMercado(tplIdx, info) : _rsMidiaFofoca(tplIdx, info),
    destaque: _rsRnd() < (ehMerc ? 0.35 : 0.45), escala: ehMerc ? 1.5 : 1.8
  });
}

// ---------- API PÚBLICA DO MOTOR ----------
function garantirRedeSocial(e = E) {
  const st = _rsEstado(e);
  if (!st) return null;
  if (!st.redeSocial || typeof st.redeSocial !== 'object') {
    st.redeSocial = { posts: [], naoLidos: 0, ultimoId: 0, filtro: 'todos', contadorPartidas: 0 };
  }
  const rs = st.redeSocial;
  if (!Array.isArray(rs.posts)) rs.posts = [];
  if (typeof rs.naoLidos !== 'number' || Number.isNaN(rs.naoLidos)) rs.naoLidos = 0;
  if (typeof rs.ultimoId !== 'number' || Number.isNaN(rs.ultimoId)) rs.ultimoId = rs.posts.length;
  if (!RS_FILTROS_VALIDOS.includes(rs.filtro)) rs.filtro = 'todos';
  if (typeof rs.contadorPartidas !== 'number') rs.contadorPartidas = 0;

  if (rs.posts.length === 0 && st.clube && _rsClubeAtual(st)) {
    const c = _rsClubeAtual(st), ctxIni = _rsContextoAno(st, 'Pré-temporada'), ctxObj = _rsCtxObj(st, 'pre');
    _rsGerarPostMundo(st, ctxIni, ctxObj, 'fofoca');
    _rsGerarPostMundo(st, ctxIni, ctxObj, 'mercado');
    _rsInserirInterno(st, { categoria: 'clube', subtipo: 'clube', grupoPerfil: 'torcedor', tplKey: 'inicial_clube', tplIdx: 0, vars: { clube: c.nome }, ctx: ctxObj, contexto: ctxIni });
    _rsInserirInterno(st, {
      categoria: 'jogador', subtipo: 'elogio', grupoPerfil: 'jornalista', tplKey: 'inicial_jogador', tplIdx: 0,
      vars: { jogador: st.j.nome, clube: c.nome }, ctx: ctxObj, contexto: ctxIni,
      midia: _rsMidia('manchete', { clube: c.nome, jogador: st.j.nome, ano: st.ano, legendaKey: 'rs.midia.leg.manchete' })
    });
    rs.naoLidos = Math.min(rs.posts.length, 4);
  }
  return rs;
}

function registrarPostSocial(e, post) {
  let st = e, dados = post;
  if (!post && e && typeof e === 'object' && !e.j) { st = typeof E !== 'undefined' ? E : null; dados = e; }
  if (!st || !dados) return null;
  garantirRedeSocial(st);
  return _rsInserirInterno(st, dados, !!dados.silencioso);
}

function _rsGerarResumoTemporada(st, res) {
  const c = _rsClubeAtual(st);
  if (!c) return [];
  const criado = [], ehParcial = !res.t && !!(res.statsSem1 || res.estadoLiga);
  const gols = res.t?.gols ?? res.gols ?? 0, ass = res.t?.ass ?? res.ass ?? 0, nota = Number(res.nota || 0);
  const tits = Array.isArray(res.titulos) ? res.titulos.filter(x => !x.ind) : [];
  const ctx = _rsContextoAno(st, ehParcial ? 'Meio de temporada' : 'Fim de temporada');
  const ctxObj = _rsCtxObj(st, ehParcial ? 'meio' : 'fim');
  const clubeNome = res.clube || c.nome, compNome = tits[0]?.nome || res.liga || 'temporada';
  const vars = {
    jogador: st.j.nome, clube: clubeNome, ano: st.ano, gols, ass,
    nota: nota ? nota.toFixed(1).replace('.', ',') : '-', notaNum: nota || null, comp: compNome,
    adv: res.estadoLiga?.lider || _tmRs('mot.rs.rivais', 'os rivais'), placar: '', pos: res.pos || null,
    fasePos: res.pos ? `${res.pos}º lugar na liga` : 'temporada corrida'
  };

  if (nota >= 7.0 || tits.length > 0 || gols >= 10) {
    criado.push(_rsInserirInterno(st, {
      categoria: 'jogador', subtipo: 'elogio', grupoPerfil: _rsRnd() < 0.5 ? 'jornalista' : 'torcedor',
      tplKey: 'temporada_elogio', vars, ctx: ctxObj, contexto: ctx, destaque: tits.length > 0,
      midia: _rsMidia('manchete', { clube: clubeNome, jogador: st.j.nome, notaNum: nota || null, gols, ass, ano: st.ano, legendaKey: 'rs.midia.leg.manchete' })
    }));
  } else if (nota > 0 && (nota < 6.5 || res.mov === 'Rebaixado')) {
    criado.push(_rsInserirInterno(st, { categoria: 'jogador', subtipo: 'corneta', grupoPerfil: 'corneteiro', tplKey: 'temporada_corneta', vars, ctx: ctxObj, contexto: ctx }));
  }

  if (tits.length > 0) {
    criado.push(_rsInserirInterno(st, {
      categoria: 'clube', subtipo: 'clube', grupoPerfil: 'torcedor', tplKey: 'clube_titulo', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.6,
      midia: _rsMidia('titulo', { clube: clubeNome, comp: compNome, ano: st.ano, legendaKey: 'rs.midia.leg.titulo' })
    }));
  } else if (res.mov === 'Rebaixado' || (res.pos && res.tabela?.length && res.pos >= res.tabela.length - 3)) {
    criado.push(_rsInserirInterno(st, {
      categoria: 'clube', subtipo: 'clube', grupoPerfil: 'corneteiro', tplKey: 'clube_crise_ano', vars, ctx: ctxObj, contexto: ctx, destaque: true,
      midia: _rsMidia('torcida', { clube: clubeNome, variante: 'protesto', ano: st.ano, legendaKey: 'rs.midia.leg.protesto' })
    }));
  } else {
    criado.push(_rsInserirInterno(st, { categoria: 'clube', subtipo: 'clube', grupoPerfil: 'torcedor', tplKey: 'resumo_clube_neutro', tplIdx: 0, vars, ctx: ctxObj, contexto: ctx }));
  }

  criado.push(_rsGerarPostMundo(st, ctx, ctxObj, 'mercado'));
  criado.push(_rsGerarPostMundo(st, ctx, ctxObj, 'fofoca'));
  return criado.filter(Boolean);
}

function gerarPostsPosPartida(e, res) {
  let st = e, r = res;
  if (!res && e && typeof e === 'object' && !e.j) { st = typeof E !== 'undefined' ? E : null; r = e; }
  if (!st || !r) return [];
  garantirRedeSocial(st);
  if (typeof r.gp !== 'number' || typeof r.gc !== 'number') return _rsGerarResumoTemporada(st, r);

  const c = _rsClubeAtual(st);
  if (!c) return [];
  const rs = st.redeSocial;
  rs.contadorPartidas = (rs.contadorPartidas || 0) + 1;

  const ehGol = st.j.pos === 'GOL', vit = r.gp > r.gc, der = r.gp < r.gc;
  const placar = `${r.gp}x${r.gc}`, advNome = r.adv?.nome || _tmRs('mot.rs.adversario', 'o adversário'), compNome = r.nome || 'campeonato';
  const clubeNome = r.time?.nome || c.nome, nota = Number(r.nota || 0);
  const etapa = r.rot?.rodada ? `Rodada ${r.rot.rodada}` : (r.rot?.fase || compNome);
  const ctx = _rsContextoAno(st, `${etapa} · ${compNome}`);
  const ctxObj = _rsCtxObj(st, r.rot?.rodada ? 'rodada' : 'fase', { rodada: r.rot?.rodada || null, fase: r.rot?.fase || '', comp: compNome });
  const vars = {
    jogador: st.j.nome, clube: clubeNome, adv: advNome, placar, comp: compNome,
    gols: r.gols || 0, ass: r.ass || 0, nota: nota ? nota.toFixed(1).replace('.', ',') : '-',
    notaNum: nota || null, def: r.def || 0, ano: st.ano
  };
  const criados = [];

  if (!r.jogou) {
    const ehLesao = r.ausente === 'lesao';
    criados.push(_rsInserirInterno(st, {
      categoria: 'jogador', subtipo: ehLesao ? 'clube' : 'corneta', grupoPerfil: ehLesao ? 'torcedor' : 'corneteiro',
      tplKey: ehLesao ? 'ausente_lesao' : 'ausente_banco', vars, ctx: ctxObj, contexto: ctx,
      midia: ehLesao && _rsRnd() < 0.65 ? _rsMidia('vestiario', { clube: clubeNome, jogador: st.j.nome, comp: compNome, variante: 'lesao', legendaKey: 'rs.midia.leg.lesao' }) : undefined
    }));
  } else {
    const show = ehGol ? (nota >= 7.6 || (r.sg && (r.def || 0) >= 4)) : ((r.gols || 0) >= 2 || nota >= 7.9 || ((r.gols || 0) >= 1 && (r.ass || 0) >= 1));
    const bom = ehGol ? nota >= 6.8 : (nota >= 7.0 || (r.gols || 0) >= 1 || (r.ass || 0) >= 1);
    const mal = ehGol ? (nota < 6.0 || ((r.sofridos || r.gc) >= 3 && nota < 6.5)) : (nota < 6.0 || (der && nota < 6.5));
    if (show) {
      const usarGol = ehGol && _rsRnd() < 0.7;
      criados.push(_rsInserirInterno(st, {
        categoria: 'jogador', subtipo: 'elogio', grupoPerfil: _rsRnd() < 0.45 ? 'jornalista' : 'torcedor',
        tplKey: usarGol ? 'elogio_show_gol' : 'elogio_show', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.4,
        midia: _rsRnd() < 0.85 ? _rsMidia(usarGol ? 'goleiro' : 'gramado', { clube: clubeNome, clube2: advNome, jogador: st.j.nome, placar, comp: compNome, notaNum: nota || null, gols: r.gols || 0, ass: r.ass || 0, def: r.def || 0, legendaKey: usarGol ? 'rs.midia.leg.goleiroShow' : 'rs.midia.leg.show' }) : undefined
      }));
    } else if (bom) {
      criados.push(_rsInserirInterno(st, { categoria: 'jogador', subtipo: 'elogio', grupoPerfil: 'torcedor', tplKey: 'elogio_bom', vars, ctx: ctxObj, contexto: ctx }));
    } else if (mal) {
      const usarGol = ehGol && _rsRnd() < 0.65;
      criados.push(_rsInserirInterno(st, {
        categoria: 'jogador', subtipo: 'corneta', grupoPerfil: 'corneteiro',
        tplKey: usarGol ? 'corneta_pesada_gol' : 'corneta_pesada', vars, ctx: ctxObj, contexto: ctx, escala: 1.2,
        midia: _rsRnd() < 0.45 ? _rsMidia(usarGol ? 'goleiro' : 'manchete', { clube: clubeNome, clube2: advNome, jogador: st.j.nome, placar, comp: compNome, notaNum: nota || null, variante: 'mal', legendaKey: usarGol ? 'rs.midia.leg.goleiroMal' : 'rs.midia.leg.manchete' }) : undefined
      }));
    } else {
      criados.push(_rsInserirInterno(st, { categoria: 'jogador', subtipo: 'corneta', grupoPerfil: 'corneteiro', tplKey: 'corneta_leve', vars, ctx: ctxObj, contexto: ctx }));
    }
  }

  if (r.desfecho?.status === 'campeao') {
    criados.push(_rsInserirInterno(st, { categoria: 'clube', subtipo: 'clube', grupoPerfil: 'torcedor', tplKey: 'clube_titulo', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.8, midia: _rsMidia('titulo', { clube: clubeNome, comp: compNome, ano: st.ano, legendaKey: 'rs.midia.leg.titulo' }) }));
  } else if (r.desfecho?.status === 'eliminado') {
    criados.push(_rsInserirInterno(st, { categoria: 'clube', subtipo: 'clube', grupoPerfil: 'corneteiro', tplKey: 'clube_eliminacao', vars, ctx: ctxObj, contexto: ctx, destaque: true, midia: _rsMidia('torcida', { clube: clubeNome, clube2: advNome, placar, comp: compNome, variante: 'protesto', legendaKey: 'rs.midia.leg.protesto' }) }));
  } else if (vit) {
    criados.push(_rsInserirInterno(st, { categoria: 'clube', subtipo: 'clube', grupoPerfil: 'torcedor', tplKey: 'clube_vitoria', vars, ctx: ctxObj, contexto: ctx, midia: _rsRnd() < 0.35 ? _rsMidia('torcida', { clube: clubeNome, clube2: advNome, placar, comp: compNome, legendaKey: 'rs.midia.leg.torcidaOk' }) : undefined }));
  } else if (der) {
    const secador = _rsRnd() < 0.45;
    criados.push(_rsInserirInterno(st, { categoria: 'clube', subtipo: secador ? 'corneta' : 'clube', grupoPerfil: secador ? 'rival' : 'corneteiro', tplKey: secador ? 'rival_secando' : 'clube_derrota', vars, ctx: ctxObj, contexto: ctx, midia: !secador && _rsRnd() < 0.3 ? _rsMidia('torcida', { clube: clubeNome, clube2: advNome, placar, comp: compNome, variante: 'protesto', legendaKey: 'rs.midia.leg.protesto' }) : undefined }));
  } else {
    criados.push(_rsInserirInterno(st, { categoria: 'clube', subtipo: 'clube', grupoPerfil: 'torcedor', tplKey: 'clube_empate', vars, ctx: ctxObj, contexto: ctx }));
  }

  if (rs.contadorPartidas % 2 === 1 || _rsRnd() < 0.4) criados.push(_rsGerarPostMundo(st, ctx, ctxObj));
  return criados.filter(Boolean);
}

function gerarPostsLeiDoEx(e, info) {
  let st = e, dados = info;
  if (!info && e && typeof e === 'object' && !e.j) { st = typeof E !== 'undefined' ? E : null; dados = e; }
  if (!st || !dados) return [];
  garantirRedeSocial(st);

  const c = _rsClubeAtual(st);
  const vars = { jogador: st.j.nome, clubeEx: dados.clubeEx || _tmRs('mot.rs.exClube', 'o ex-clube'), clubeAtual: dados.clubeAtual || c?.nome || _tmRs('mot.rs.clubeAtual', 'o clube atual') };
  const ctx = _rsContextoAno(st, 'Lei do Ex'), ctxObj = _rsCtxObj(st, 'lei_ex');
  const midiaSplit = _rsMidia('lei_ex', {
    clube: vars.clubeAtual, clube2: vars.clubeEx, jogador: vars.jogador,
    variante: dados.reconciliou ? 'paz' : (dados.opcao === 'respeito' || dados.opcao === 'nao_comemorar' ? 'respeito' : 'provoca'),
    legendaKey: 'rs.midia.leg.leiEx'
  });
  const criados = [];

  if (dados.reconciliou) {
    criados.push(_rsInserirInterno(st, { categoria: 'jogador', subtipo: 'lei_do_ex', grupoPerfil: 'jornalista', tplKey: 'lei_ex_reconciliou', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.5, midia: midiaSplit }));
  } else if (dados.opcao === 'comemorar' || dados.opcao === 'provocar') {
    criados.push(_rsInserirInterno(st, { categoria: 'jogador', subtipo: 'lei_do_ex', grupoPerfil: 'corneteiro', tplKey: 'lei_ex_comemorar_ex', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.4 }));
    criados.push(_rsInserirInterno(st, { categoria: 'clube', subtipo: 'lei_do_ex', grupoPerfil: 'torcedor', tplKey: 'lei_ex_comemorar_atual', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.4, midia: midiaSplit }));
    if (dados.vetouAgora) criados.push(_rsInserirInterno(st, { categoria: 'jogador', subtipo: 'lei_do_ex', grupoPerfil: 'corneteiro', tplKey: 'lei_ex_vetado', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.5 }));
  } else if (dados.opcao === 'respeito' || dados.opcao === 'nao_comemorar') {
    const irritouAtual = (dados.deltaIdolatriaAtual || 0) < 0 || /irrit|crit|cobr|vaia|raiva/i.test(String(dados.torcidaAtualReacao || ''));
    criados.push(_rsInserirInterno(st, { categoria: 'jogador', subtipo: 'lei_do_ex', grupoPerfil: 'torcedor', tplKey: 'lei_ex_respeito_ex', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.3, midia: midiaSplit }));
    criados.push(_rsInserirInterno(st, { categoria: 'clube', subtipo: 'lei_do_ex', grupoPerfil: irritouAtual ? 'corneteiro' : 'torcedor', tplKey: irritouAtual ? 'lei_ex_respeito_atual_critica' : 'lei_ex_respeito_atual_ok', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.3 }));
  } else if (dados.vetado) {
    criados.push(_rsInserirInterno(st, { categoria: 'jogador', subtipo: 'lei_do_ex', grupoPerfil: 'corneteiro', tplKey: 'lei_ex_vetado', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.5 }));
  }

  criados.push(_rsInserirInterno(st, {
    categoria: 'mundo', subtipo: 'lei_do_ex', grupoPerfil: 'jornalista', tplKey: 'lei_ex_imprensa', vars, ctx: ctxObj, contexto: ctx, destaque: true, escala: 1.6,
    midia: _rsMidia('manchete', { clube: vars.clubeAtual, clube2: vars.clubeEx, jogador: vars.jogador, legendaKey: 'rs.midia.leg.leiEx' })
  }));
  return criados.filter(Boolean);
}

function marcarRedeSocialLida(e = E) { const rs = garantirRedeSocial(e); if (!rs) return 0; rs.naoLidos = 0; return 0; }

function curtirPostSocial(e, postId) {
  let st = e, id = postId;
  if (postId === undefined && typeof e === 'number') { st = typeof E !== 'undefined' ? E : null; id = e; }
  const rs = garantirRedeSocial(st);
  const p = rs?.posts.find(x => x.id === Number(id));
  if (!p) return null;
  p.curtido = !p.curtido;
  p.curtidas = Math.max(0, (p.curtidas || 0) + (p.curtido ? 1 : -1));
  return p;
}

function filtrarRedeSocial(e, filtro) {
  let st = e, f = filtro;
  if (filtro === undefined && typeof e === 'string') { st = typeof E !== 'undefined' ? E : null; f = e; }
  const rs = garantirRedeSocial(st);
  if (!rs) return 'todos';
  rs.filtro = RS_FILTROS_VALIDOS.includes(f) ? f : 'todos';
  return rs.filtro;
}
