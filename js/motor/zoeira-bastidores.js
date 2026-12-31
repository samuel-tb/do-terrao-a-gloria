// ===== MOTOR: ZOEIRA & BASTIDORES (PAGODE, VESTIÁRIO, EMPRESÁRIO 171 & CPI) =====

const _zbRnd = () => (typeof rnd === 'function' ? rnd() : Math.random());
const _zbPick = arr => arr[Math.floor(_zbRnd() * arr.length)];
const _zbInt = (a, b) => a + Math.floor(_zbRnd() * (b - a + 1));
const _zbLim = (v, a, b) => Math.max(a, Math.min(b, v));
const _zbEstado = e => (e && typeof e === 'object' && e.j ? e : (typeof E !== 'undefined' ? E : null));
const _zbClube = e => e?.clubes?.[e.clube] || null;
const _zbSalarioBase = e => Math.max(8000, Math.round(e?.contrato?.sal || 18000));
const _zbFmtTexto = (tpl, vars = {}) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : ''));

function _zbTr(chave, vars = {}, fallback) {
  if (typeof t === 'function' && typeof chave === 'string') {
    const res = t(chave, vars);
    if (res && res !== chave) return res;
  }
  return _zbFmtTexto(fallback != null ? fallback : chave, vars);
}

function _zbFmtMoeda(v, e) {
  const n = Math.round(Number(v) || 0);
  if (typeof formatarMoeda === 'function') return formatarMoeda(n, e);
  if (typeof reais === 'function') return reais(n);
  return 'R$ ' + n.toLocaleString('pt-BR');
}

function _zbGarantirEstado(e = E) {
  const st = _zbEstado(e);
  if (!st) return null;
  if (typeof garantirNovidades === 'function') garantirNovidades(st);
  if (!st.novidades || typeof st.novidades !== 'object') st.novidades = {};
  const n = st.novidades;
  if (typeof n.ressaca !== 'boolean') n.ressaca = false;
  if (typeof n.esquemaAmarelo !== 'boolean') n.esquemaAmarelo = false;
  if (typeof n.esquemaAmareloValor !== 'number') n.esquemaAmareloValor = 0;
  if (typeof n.suspensoCPI !== 'number') n.suspensoCPI = 0;
  if (typeof n.bastidoresCooldown !== 'number') n.bastidoresCooldown = 0;
  if (!Array.isArray(n.ultimosResultados)) n.ultimosResultados = [];
  if (typeof n.conquistaLendaPagode !== 'boolean') n.conquistaLendaPagode = false;
  if (typeof n.cpiProcessos !== 'number') n.cpiProcessos = 0;
  return n;
}

function _zbEhCapitao(e) {
  if (typeof ehCapitaoClube === 'function') return ehCapitaoClube(e);
  const cl = _zbClube(e);
  const obj = (cl && e?.idolatria?.[cl.nome]) || e?.idolatria?.[e?.clube];
  return !!(obj && obj.capitao);
}

function _zbSomarIdolatria(e, delta) {
  if (!e || !delta) return;
  if (!e.idolatria || typeof e.idolatria !== 'object') e.idolatria = {};
  const cl = _zbClube(e), chave = cl?.nome || e.clube;
  if (!chave) return;
  if (!e.idolatria[chave] || typeof e.idolatria[chave] !== 'object') e.idolatria[chave] = { pts: 0, capitao: false };
  e.idolatria[chave].pts = Math.max(0, Math.round((e.idolatria[chave].pts || 0) + delta));
}

function _zbAplicarEfeitos(e, ef = {}) {
  const deltas = [];
  const repMapa = [
    ['vest', 'novc.ef.vest', 'Vestiário', 50],
    ['tec', 'novc.ef.tec', 'Técnico', 50],
    ['mid', 'novc.ef.mid', 'Mídia', 30]
  ];
  for (const [k, chave, defLabel, def] of repMapa) {
    if (ef[k] && e.rep) {
      e.rep[k] = _zbLim(Math.round((e.rep[k] ?? def) + ef[k]), 0, 100);
      deltas.push({ chave: k, label: _zbTr(chave, {}, defLabel), valor: ef[k] });
    }
  }
  if (ef.forma && e.j) {
    e.j.forma = _zbLim(Number(((e.j.forma || 0) + ef.forma).toFixed(2)), -0.8, 0.8);
    deltas.push({ chave: 'forma', label: _zbTr('novc.ef.forma', {}, 'Forma'), valor: ef.forma });
  }
  if (ef.sujeira && e.j) {
    e.j.sujeira = _zbLim(Number(((e.j.sujeira || 0) + ef.sujeira).toFixed(2)), 0, 10);
    deltas.push({ chave: 'sujeira', label: _zbTr('novc.ef.sujeira', {}, 'Sujeira'), valor: ef.sujeira, inverso: true });
  }
  if (ef.idolatria) {
    _zbSomarIdolatria(e, ef.idolatria);
    deltas.push({ chave: 'idolatria', label: _zbTr('novc.ef.idolatria', {}, 'Idolatria'), valor: ef.idolatria });
  }
  return deltas;
}

function _zbPostar(e, spec, vars = {}) {
  if (!spec || typeof registrarPostSocial !== 'function') return null;
  const cl = _zbClube(e);
  const dados = {
    categoria: spec.categoria || 'jogador',
    subtipo: spec.subtipo || 'fofoca',
    grupoPerfil: spec.grupoPerfil || 'jornalista',
    texto: _zbTr(spec.texto, vars),
    destaque: !!spec.destaque,
    escala: spec.escala || 1.2
  };
  if (spec.midiaTipo) {
    dados.midia = {
      tipo: spec.midiaTipo, variante: spec.midiaVariante || undefined, modo: spec.midiaModo || undefined,
      clube: cl?.nome || '', jogador: e.j?.nome || '', seed: _zbInt(10, 999)
    };
  }
  return registrarPostSocial(e, dados);
}

function _zbJogoDecisivo(proxJogo) {
  if (!proxJogo || typeof proxJogo !== 'object') return false;
  if (proxJogo.rot?.decisiva || proxJogo.rot?.taca || proxJogo.rot?.valeTitulo || proxJogo.decide || proxJogo.classico || proxJogo.ehClassico || proxJogo.ehFinal || proxJogo.final || proxJogo.mataMata || proxJogo.eliminatorio) return true;
  const txt = `${proxJogo.rot?.fase || ''} ${proxJogo.fase || ''} ${proxJogo.rotulo || ''} ${proxJogo.comp || ''} ${proxJogo.tipo || ''}`.toLowerCase();
  return /final|semi|quartas|oitavas|mata|cl[áa]ssico|d[ée]rbi/.test(txt);
}

function _zbDerrotasRecentes(e) {
  const hist = Array.isArray(e?.novidades?.ultimosResultados) ? e.novidades.ultimosResultados : [];
  let seg = 0;
  for (let i = hist.length - 1; i >= 0 && hist[i] === 'D'; i--) seg++;
  return Math.max(seg, hist.slice(-4).filter(x => x === 'D').length);
}

function _zbMontarEvento(id, e, proxJogo) {
  const base = typeof ZOEIRA_EVENTOS !== 'undefined' ? ZOEIRA_EVENTOS[id] : null;
  if (!base) return null;
  const cl = _zbClube(e), sal = _zbSalarioBase(e), fortuna = Math.max(0, Math.round(e.j?.fortuna || 0));
  const advNome = proxJogo?.adv?.nome || proxJogo?.advNome || (typeof proxJogo?.adv === 'string' ? proxJogo.adv : _zbTr('zb.proxAdv', {}, 'o próximo adversário'));
  const capitao = _zbEhCapitao(e);

  let valor = 0, marca = '', multaBase = 0, custoAdv = 0;
  if (id === 'publi_bets') { valor = Math.round(sal * (3.5 + _zbRnd() * 2.5)); marca = _zbPick(ZOEIRA_CASAS_BETS); }
  else if (id === 'publi_energetico') { valor = Math.round(sal * (1.5 + _zbRnd() * 1.2)); marca = _zbPick(ZOEIRA_ENERGETICOS); }
  else if (id === 'esquema_amarelo') { valor = Math.round(sal * (2.8 + _zbRnd() * 2.0)); }
  else if (id === 'cpi_futebol') {
    multaBase = Math.max(Math.round(sal * 4), Math.round(fortuna * 0.22));
    custoAdv = Math.max(Math.round(sal * 2.2), Math.round(fortuna * 0.1));
  }

  const vars = {
    jogador: e.j?.nome || _zbTr('novc.voce', {}, 'Você'), clube: cl?.nome || _zbTr('novc.clube', {}, 'o clube'), adv: advNome, marca,
    valorFmt: _zbFmtMoeda(valor, e), advFmt: _zbFmtMoeda(custoAdv, e)
  };
  const catBase = (typeof ZOEIRA_CATEGORIAS !== 'undefined' && ZOEIRA_CATEGORIAS[base.categoria])
    || { id: base.categoria, nome: 'zb.cat.padrao', cracha: 'zb.cat.crachaPadrao', icone: '', cor: '#f59e0b' };
  const catInfo = {
    ...catBase,
    nome: _zbTr(catBase.nome, vars, catBase.id || 'Bastidores'),
    cracha: _zbTr(catBase.cracha, vars, 'BASTIDORES')
  };

  const opcoes = base.opcoes.map(op => {
    const dicaKey = op.capitaoEspecial ? (capitao ? 'zb.dicaCapAtivo' : 'zb.dicaCapOff') : op.dica;
    return {
      ...op,
      rotuloKey: op.rotulo,
      dicaKey,
      rotulo: _zbTr(op.rotulo, vars),
      dica: _zbTr(dicaKey, vars),
      capitaoAtivo: !!(op.capitaoEspecial && capitao)
    };
  });

  return {
    id: base.id, categoria: base.categoria, catInfo,
    tituloKey: base.titulo, quemKey: base.quem, textoKey: base.texto,
    titulo: _zbTr(base.titulo, vars), quem: _zbTr(base.quem, vars), texto: _zbTr(base.texto, vars),
    ehCapitao: capitao, vars, valor, marca, multaBase, custoAdv, advNome, opcoes
  };
}

// ---------- API PÚBLICA #1: SORTEIO DE EVENTO PRÉ-JOGO ----------
function sortearEventoBastidores(e = E, proxJogo = null) {
  const st = _zbEstado(e);
  if (!st || !st.j || !st.clube || typeof ZOEIRA_EVENTOS === 'undefined') return null;
  const n = _zbGarantirEstado(st);
  if (n.bastidoresCooldown > 0) return null;

  const sujeira = Number(st.j.sujeira || 0), esquemas = Number(st.esquemasAceitos || 0);
  if (n.suspensoCPI <= 0 && (sujeira >= 3.5 || esquemas >= 2)) {
    const chanceCPI = sujeira >= 5.5 ? 0.65 : (sujeira >= 3.5 ? 0.42 : 0.25);
    if (_zbRnd() < chanceCPI) return _zbMontarEvento('cpi_futebol', st, proxJogo);
  }
  if (!n.ressaca && _zbJogoDecisivo(proxJogo) && _zbRnd() < 0.58) {
    return _zbMontarEvento('pagode_vespera', st, proxJogo);
  }
  const maFase = _zbDerrotasRecentes(st) >= 2 || (st.rep?.vest ?? 50) < 48 || (st.rep?.tec ?? 50) < 45;
  if (maFase && n.ultimoEventoBastidores !== 'derrubar_tecnico' && _zbRnd() < 0.46) {
    return _zbMontarEvento('derrubar_tecnico', st, proxJogo);
  }
  if (_zbRnd() < 0.30) {
    const pool = ['publi_bets', 'publi_energetico'];
    if (!n.esquemaAmarelo) pool.push('esquema_amarelo');
    const filtrados = pool.filter(id => id !== n.ultimoEventoBastidores);
    return _zbMontarEvento(_zbPick(filtrados.length ? filtrados : pool), st, proxJogo);
  }
  return null;
}

// ---------- API PÚBLICA #2: APLICAR ESCOLHA DO EVENTO ----------
function aplicarEscolhaBastidores(ev, idx, e = E) {
  const st = _zbEstado(e);
  if (!st || !ev || !Array.isArray(ev.opcoes)) return '';
  const op = ev.opcoes[Number(idx)];
  if (!op) return '';

  const n = _zbGarantirEstado(st), vars = { ...(ev.vars || {}) }, deltas = [];
  let texto = '', post = null;

  if (ev.id === 'pagode_vespera') {
    deltas.push(..._zbAplicarEfeitos(st, op.efeitos));
    if (op.ressaca) {
      n.ressaca = true;
      deltas.push({ chave: 'ressaca', label: _zbTr('zb.delta.ressaca', {}, 'Ressaca (50% Stamina)'), valor: null, neg: true });
    }
    texto = _zbTr(op.consequencia, vars);
    post = _zbPostar(st, op.post, vars);
  } else if (ev.id === 'derrubar_tecnico') {
    if (op.derrubarTecnico) {
      vars.novoTec = _zbPick(ZOEIRA_TECNICOS_NOVOS);
      deltas.push(..._zbAplicarEfeitos(st, op.efeitos));
      const tecAntes = st.rep?.tec ?? 50, tecNovo = _zbInt(53, 58);
      if (st.rep) st.rep.tec = tecNovo;
      deltas.push({ chave: 'tec', label: _zbTr('zb.delta.novoTec', { n: tecNovo }, 'Novo técnico ({n})'), valor: tecNovo - tecAntes });
      const vazou = _zbRnd() < (op.chanceVazar || 0.5);
      if (vazou) {
        deltas.push(..._zbAplicarEfeitos(st, { mid: -7 }));
        texto = _zbTr(op.consequencia, vars) + _zbTr(op.consequenciaVazou, vars);
        post = _zbPostar(st, op.postVazou, vars);
      } else {
        texto = _zbTr(op.consequencia, vars);
        post = _zbPostar(st, op.postLimpo, vars);
      }
    } else if (op.capitaoEspecial) {
      const ehCap = !!ev.ehCapitao;
      deltas.push(..._zbAplicarEfeitos(st, ehCap ? op.efeitosCapitao : op.efeitosComum));
      texto = _zbTr(ehCap ? op.consequenciaCapitao : op.consequenciaComum, vars);
      post = _zbPostar(st, ehCap ? op.postCapitao : op.postComum, vars);
    } else {
      deltas.push(..._zbAplicarEfeitos(st, op.efeitos));
      texto = _zbTr(op.consequencia, vars);
      post = _zbPostar(st, op.post, vars);
    }
  } else if (ev.id === 'publi_bets' || ev.id === 'publi_energetico' || ev.id === 'esquema_amarelo') {
    deltas.push(..._zbAplicarEfeitos(st, op.efeitos));
    if (op.pagaValor && ev.valor > 0) {
      st.j.fortuna = Math.round((st.j.fortuna || 0) + ev.valor);
      deltas.push({ chave: 'fortuna', label: `+${_zbFmtMoeda(ev.valor, st)}`, valor: ev.valor, textoDireto: true });
    }
    if (op.esquema) st.esquemasAceitos = (st.esquemasAceitos || 0) + 1;

    if (op.ativaEsquemaAmarelo) {
      n.esquemaAmarelo = true;
      n.esquemaAmareloValor = ev.valor;
      deltas.push({ chave: 'esquema', label: _zbTr('zb.delta.missaoAmarelo', {}, 'Missão: Amarelo'), valor: null, neg: true });
      texto = _zbTr(op.consequencia, vars);
    } else if (ev.id === 'publi_energetico' && op.chanceMeme) {
      const virouMeme = _zbRnd() < op.chanceMeme;
      deltas.push(..._zbAplicarEfeitos(st, virouMeme ? { mid: -3, sujeira: 1 } : { mid: 2 }));
      texto = _zbTr(virouMeme ? op.consequenciaMeme : op.consequenciaOk, vars);
      post = _zbPostar(st, virouMeme ? op.postMeme : op.postOk, vars);
    } else {
      texto = _zbTr(op.consequencia, vars);
      post = _zbPostar(st, op.post, vars);
    }
  } else if (ev.id === 'cpi_futebol') {
    const comAdv = op.cpiTipo === 'advogado';
    const multa = comAdv ? Math.round(ev.multaBase * 0.45) : Math.round(ev.multaBase);
    const total = comAdv ? multa + ev.custoAdv : multa;
    const jogos = comAdv ? 2 : _zbInt(3, 4);

    st.j.fortuna = Math.round((st.j.fortuna || 0) - total);
    n.suspensoCPI = jogos;
    n.cpiProcessos = (n.cpiProcessos || 0) + 1;
    st.j.pego = (st.j.pego || 0) + 1;
    st.j.sujeira = Math.max(0, Number(((st.j.sujeira || 0) - (comAdv ? 2.5 : 2)).toFixed(2)));

    deltas.push({ chave: 'fortuna', label: `-${_zbFmtMoeda(total, st)}`, valor: -total, textoDireto: true });
    deltas.push({ chave: 'suspensao', label: _zbTr('zb.delta.suspenso', { n: jogos }, 'Suspenso {n} jogos'), valor: null, neg: true });
    deltas.push(..._zbAplicarEfeitos(st, { mid: comAdv ? -9 : -18, tec: comAdv ? -3 : -6 }));

    vars.totalFmt = _zbFmtMoeda(total, st);
    vars.jogos = jogos;
    texto = _zbTr(op.consequencia, vars);
    post = _zbPostar(st, op.post, vars);
  }

  n.ultimoEventoBastidores = ev.id;
  n.bastidoresCooldown = ev.id === 'cpi_futebol' ? 4 : 3;
  const rotuloRes = op.rotuloKey ? _zbTr(op.rotuloKey, vars, op.rotulo) : op.rotulo;
  const seloRes = post ? _zbTr('novc.ent.seloPub', {}, 'PUBLICADO NAS REDES') : _zbTr('zb.cat.crachaPadrao', {}, 'BASTIDORES');
  ev._ultimoResultado = { texto, deltas, post, rotulo: rotuloRes, selo: seloRes };
  return texto;
}

// ---------- API PÚBLICA #3: PROCESSAMENTO PÓS-JOGO ----------
function processarBastidoresPosJogo(e = E, r = null) {
  const st = _zbEstado(e);
  if (!st || !st.j) return { lendaPagode: null, esquemaAmarelo: null, suspensoCPI: 0, mensagens: [] };
  const n = _zbGarantirEstado(st), cl = _zbClube(st), mensagens = [];
  const clNome = cl?.nome || _zbTr('novc.clube', {}, 'o clube');
  let lendaPagode = null, esquemaAmarelo = null;

  if (r) {
    const gp = Number(r.gp ?? r.golsPro ?? 0), gc = Number(r.gc ?? r.golsContra ?? 0);
    n.ultimosResultados.push(gp > gc ? 'V' : (gp < gc ? 'D' : 'E'));
    if (n.ultimosResultados.length > 5) n.ultimosResultados.shift();
  }
  if (n.bastidoresCooldown > 0) n.bastidoresCooldown--;

  if (n.ressaca) {
    const golsJ = Number(r?.golsJ ?? r?.gols ?? 0);
    if (golsJ > 0) {
      _zbAplicarEfeitos(st, { mid: 9, idolatria: 6, vest: 3 });
      n.conquistaLendaPagode = true;
      const msg = _zbTr('zb.pos.lendaMsg', { gols: golsJ }, 'LENDA DO PAGODE! Mesmo virado da balada com metade do gás, você cravou {gols} gol(s) e virou mito absoluto da torcida! (+Mídia, +Idolatria)');
      mensagens.push(msg);
      const post = _zbPostar(st, {
        categoria: 'jogador', subtipo: 'elogio', grupoPerfil: 'torcedor', destaque: true, escala: 2.2,
        texto: 'zb.pos.lendaPost'
      }, { jogador: st.j.nome, clube: clNome });
      lendaPagode = { titulo: _zbTr('zb.pos.lendaTit', {}, 'Lenda do Pagode!'), gols: golsJ, mensagem: msg, post };
    }
    n.ressaca = false;
  }

  if (n.esquemaAmarelo) {
    const tomouAmarelo = !!(r?.amarelo || r?.cartaoAmarelo || (r?.amarelos || 0) > 0 || r?.expulso);
    const valor = n.esquemaAmareloValor || Math.round(_zbSalarioBase(st) * 3);
    if (tomouAmarelo) {
      st.j.fortuna = Math.round((st.j.fortuna || 0) + valor);
      st.esquemasAceitos = (st.esquemasAceitos || 0) + 1;
      _zbAplicarEfeitos(st, { sujeira: 2 });
      const msg = _zbTr('zb.pos.amareloOkMsg', { valor: _zbFmtMoeda(valor, st) }, 'Esquema cumprido! Você levou o amarelo combinado e embolsou {valor}, mas deixou um rastro pesado de sujeira.');
      mensagens.push(msg);
      _zbPostar(st, {
        categoria: 'jogador', subtipo: 'fofoca', grupoPerfil: 'jornalista', destaque: true, escala: 1.5,
        texto: 'zb.pos.amareloOkPost'
      }, { jogador: st.j.nome, clube: clNome });
      esquemaAmarelo = { cumprido: true, valor, mensagem: msg };
    } else {
      _zbAplicarEfeitos(st, { forma: -0.25, mid: -2 });
      const msg = _zbTr('zb.pos.amareloFailMsg', {}, 'O Empresário 171 ficou pistola porque você não tomou o cartão amarelo! Mandou áudios gritando no WhatsApp e cobrou o prejuízo dos apostadores.');
      mensagens.push(msg);
      esquemaAmarelo = { cumprido: false, valor: 0, mensagem: msg };
    }
    n.esquemaAmarelo = false;
    n.esquemaAmareloValor = 0;
  }

  if (n.suspensoCPI > 0) {
    n.suspensoCPI = Math.max(0, n.suspensoCPI - 1);
    mensagens.push(n.suspensoCPI > 0
      ? _zbTr('zb.pos.cpiRest', { n: n.suspensoCPI }, 'Suspensão da CPI: ainda restam {n} jogo(s) de gancho.')
      : _zbTr('zb.pos.cpiFim', {}, 'Você cumpriu a suspensão da CPI do Futebol e está liberado para voltar a campo.'));
  }

  return { lendaPagode, esquemaAmarelo, suspensoCPI: n.suspensoCPI, mensagens };
}
