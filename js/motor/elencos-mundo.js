// ===== MOTOR: ELENCOS PERSISTENTES DO MUNDO =====
// E.elencosMundo = { [chaveTime]: { ano, jogadores: [{ nome, nasc, pos, setor, real, regen }] } }
// 18 jogadores por time (índice = slot: 0-10 titulares em 4-3-3, 11-17 reservas).
// Criados sob demanda (só times que aparecem). Começam com jogadores reais e,
// a cada virada de ano, os aposentados são trocados por regens jovens na mesma posição.

const EM_TOTAL = 18;
const EM_SLOTS_GOL = [0, 11];
// Goleiros conhecidos dos dados reais (para não escalar um goleiro na linha)
const EM_GOLEIROS = new Set([
  'thibaut courtois', 'alisson', 'alisson becker', 'ederson', 'rossi', 'agustín rossi', 'marc-andré ter stegen',
  'jan oblak', 'gianluigi donnarumma', 'mike maignan', 'manuel neuer', 'emiliano martínez', 'andré onana',
  'david raya', 'yassine bounou', 'diogo costa', 'unai simón', 'gregor kobel', 'bento', 'weverton', 'hugo souza',
  'cássio', 'everson', 'éverson', 'walter benítez', 'jordan pickford', 'aaron ramsdale'
]);

const emNorm = nome => (typeof escNormNome === 'function' ? escNormNome(nome) : String(nome || '').trim().toLowerCase().replace(/\s+/g, ' '));
const emAnoAtual = () => (typeof E !== 'undefined' && E?.ano) || (typeof ANO_INICIAL !== 'undefined' ? ANO_INICIAL : 2025);
const emRnd = () => (typeof rnd === 'function' ? rnd() : Math.random());
const emInt = (min, max) => min + Math.floor(emRnd() * (max - min + 1));

// Mesma curva de atualizarAposentadoriasEstrelas (js/motor/premios.js)
function emChanceAposentar(idade) {
  if (idade >= 38) return 1;
  if (idade === 37) return 0.72;
  if (idade === 36) return 0.48;
  if (idade === 35) return 0.30;
  if (idade === 34) return 0.18;
  if (idade === 33) return 0.08;
  return 0;
}

function emSlotsDef() {
  const tit = typeof ESC_SLOTS !== 'undefined' ? ESC_SLOTS : [];
  const banco = typeof ESC_BANCO_SLOTS !== 'undefined' ? ESC_BANCO_SLOTS : [];
  return [...tit.map(s => ({ pos: s.pos, setor: s.setor })), ...banco.map(b => ({ pos: b.pos, setor: b.setor }))];
}

function emChaveTime(timeId, ehSelecao, pais) {
  const id = timeId != null && timeId !== '' ? timeId : pais;
  return ehSelecao ? `sel-${id}` : String(id);
}

function emNomeUsuarioNorm() {
  return typeof E !== 'undefined' && E?.j?.nome ? emNorm(E.j.nome) : '';
}

function emPosValida(pos) {
  return pos && typeof ESC_SETOR_POS !== 'undefined' && ESC_SETOR_POS[pos] ? pos : null;
}

// Lista de reais ativos no ano: [{ nome, nasc, pos }] sem duplicatas e sem o nome do usuário
function emReaisDisponiveis({ clubeNome, pais, ehSelecao, ano }) {
  const temAtivo = typeof jogadorRealAtivoNoAno === 'function';
  const vistos = new Set(), saida = [];
  const eu = emNomeUsuarioNorm();
  if (eu) vistos.add(eu);
  const estrelas = typeof ESTRELAS_MUNDIAIS !== 'undefined' && Array.isArray(ESTRELAS_MUNDIAIS) ? ESTRELAS_MUNDIAIS : [];
  const estNomes = new Set(estrelas.map(s => emNorm(s.nome)));
  const anoIni = typeof ANO_INICIAL !== 'undefined' ? ANO_INICIAL : 2027;
  const sobreviveuAte = (n, nasc, k) => {
    if (ano <= anoIni || estNomes.has(k)) return true;
    const idd = ano - nasc;
    if (idd < 33) return true;
    if (idd >= 38) return false;
    let p = 1;
    for (let a = Math.max(33, anoIni - nasc + 1); a <= idd; a++) p *= (1 - emChanceAposentar(a));
    return emRnd() < p;
  };
  const add = (nome, nasc, pos) => {
    const n = String(nome || '').trim(), k = emNorm(n);
    nasc = parseInt(nasc, 10);
    if (!n || isNaN(nasc) || vistos.has(k)) return;
    if (temAtivo && !jogadorRealAtivoNoAno(n, nasc, ano)) return;
    if (!sobreviveuAte(n, nasc, k)) return;
    vistos.add(k);
    saida.push({ nome: n, nasc, pos: emPosValida(pos) || (EM_GOLEIROS.has(k) ? 'GOL' : null) });
  };
  const addLista = lista => {
    if (!Array.isArray(lista)) return;
    for (const item of lista) {
      const [nome, nasc, pos] = String(item).split('|');
      add(nome, nasc, pos);
    }
  };
  if (ehSelecao) {
    // Seleção: estrelas do país primeiro (mais fortes), depois a lista do país
    const doPais = estrelas.filter(s => s.pais === pais).sort((a, b) => (b.forca || 0) - (a.forca || 0));
    for (const s of doPais) add(s.nome, s.nasc, s.pos);
    if (typeof JOGADORES_REAIS_PAIS !== 'undefined') addLista(JOGADORES_REAIS_PAIS[pais]);
  } else if (clubeNome) {
    if (typeof JOGADORES_REAIS_CLUBE !== 'undefined') addLista(JOGADORES_REAIS_CLUBE[clubeNome]);
    for (const s of estrelas) if (s.clube === clubeNome) add(s.nome, s.nasc, s.pos);
  }
  return saida.slice(0, EM_TOTAL);
}

function emGerarNomeUnico(pais, ano, usados) {
  const gerar = () => (typeof gerarNomeRegenParaPais === 'function' ? gerarNomeRegenParaPais(pais, ano) : `Jogador ${emInt(1, 999)}`);
  for (let i = 0; i < 40; i++) {
    const n = gerar(), k = emNorm(n);
    if (n && !usados.has(k)) { usados.add(k); return n; }
  }
  for (let i = 0; i < 200; i++) {
    const n = `${gerar()} ${emInt(10, 99)}`, k = emNorm(n);
    if (!usados.has(k)) { usados.add(k); return n; }
  }
  const n = `Jogador ${Date.now() % 100000}${emInt(0, 999)}`;
  usados.add(emNorm(n));
  return n;
}

function emUsadosDoElenco(jogadores) {
  const usados = new Set(jogadores.filter(Boolean).map(j => emNorm(j.nome)));
  const eu = emNomeUsuarioNorm();
  if (eu) usados.add(eu);
  return usados;
}

// Distribui reais e gerados pelos 18 slots
function emCriarRegistro({ clubeNome, pais, ehSelecao, ano }) {
  const slots = emSlotsDef();
  const total = slots.length || EM_TOTAL;
  const jogadores = new Array(total).fill(null);
  const reais = emReaisDisponiveis({ clubeNome, pais, ehSelecao, ano });
  const colocar = (slot, r) => {
    const def = slots[slot] || { pos: 'MC', setor: 'MEI' };
    jogadores[slot] = { nome: r.nome, nasc: r.nasc, pos: def.pos, setor: def.setor, real: true, regen: false };
  };
  const semPos = [];
  // 1) Reais com posição conhecida: mesma posição, senão mesmo setor
  for (const r of reais) {
    if (!r.pos) { semPos.push(r); continue; }
    const setor = typeof ESC_SETOR_POS !== 'undefined' ? ESC_SETOR_POS[r.pos] : null;
    let slot = slots.findIndex((s, i) => !jogadores[i] && s.pos === r.pos);
    if (slot < 0 && setor) slot = slots.findIndex((s, i) => !jogadores[i] && s.setor === setor);
    if (slot < 0) semPos.push(r); else colocar(slot, r);
  }
  // 2) Reais sem posição: slots livres (de linha primeiro; vagas de goleiro só em último caso)
  for (const r of semPos) {
    let slot = jogadores.findIndex((j, i) => !j && !EM_SLOTS_GOL.includes(i) && i < total);
    if (slot < 0) slot = jogadores.findIndex(j => !j);
    if (slot < 0) break;
    colocar(slot, r);
  }
  // 3) Completa com gerados (18 a 33 anos)
  const usados = emUsadosDoElenco(jogadores);
  const anoIni = typeof ANO_INICIAL !== 'undefined' ? ANO_INICIAL : 2027;
  for (let i = 0; i < total; i++) {
    if (jogadores[i]) continue;
    const def = slots[i] || { pos: 'MC', setor: 'MEI' };
    jogadores[i] = { nome: emGerarNomeUnico(pais, ano, usados), nasc: ano - emInt(18, 33), pos: def.pos, setor: def.setor, real: false, regen: ano > anoIni };
  }
  return { ano, pais: pais || 'BRA', jogadores };
}

// Envelhece ano a ano até E.ano, trocando aposentados por regens (16 a 19 anos)
function emEvoluirRegistro(reg, pais, anoAlvo) {
  if (!reg || !Array.isArray(reg.jogadores)) return reg;
  const temE = typeof E !== 'undefined' && E;
  if (temE && (!E.estrelasAposentadas || typeof E.estrelasAposentadas !== 'object' || Array.isArray(E.estrelasAposentadas))) {
    E.estrelasAposentadas = {};
  }
  const apos = temE ? E.estrelasAposentadas : {};
  const estSet = new Set((typeof ESTRELAS_MUNDIAIS !== 'undefined' && Array.isArray(ESTRELAS_MUNDIAIS) ? ESTRELAS_MUNDIAIS : []).map(s => s.nome));
  const slots = emSlotsDef();
  let ano = parseInt(reg.ano, 10);
  if (isNaN(ano)) ano = anoAlvo;
  while (ano < anoAlvo) {
    ano++;
    const usados = emUsadosDoElenco(reg.jogadores);
    const estChecadas = temE && E.estrelasUltimoAnoCheck != null && E.estrelasUltimoAnoCheck >= ano;
    reg.jogadores = reg.jogadores.map((j, i) => {
      const def = slots[i] || { pos: j?.pos || 'MC', setor: j?.setor || 'MEI' };
      const nasc = parseInt(j?.nasc, 10);
      const idade = isNaN(nasc) ? 40 : ano - nasc;
      const anoApos = j?.real ? apos[j.nome] : null;
      let aposentou = !j || (anoApos != null && anoApos <= ano);
      if (!aposentou && !(j.real && estSet.has(j.nome) && estChecadas && idade < 38)) {
        aposentou = emRnd() < emChanceAposentar(idade);
      }
      if (!aposentou) return j;
      if (j?.real && temE && !apos[j.nome]) apos[j.nome] = ano;
      return { nome: emGerarNomeUnico(pais, ano, usados), nasc: ano - emInt(16, 19), pos: def.pos, setor: def.setor, real: false, regen: true };
    });
    reg.ano = ano;
  }
  if (!reg.pais && pais) reg.pais = pais;
  return reg;
}

// Evolui todos os elencos persistidos na virada de ano
function evoluirElencosMundo(anoAlvo = emAnoAtual()) {
  if (typeof E === 'undefined' || !E || !E.elencosMundo || typeof E.elencosMundo !== 'object' || Array.isArray(E.elencosMundo)) return;
  for (const [chave, reg] of Object.entries(E.elencosMundo)) {
    if (!reg || !Array.isArray(reg.jogadores) || reg.ano >= anoAlvo) continue;
    const ehSel = chave.startsWith('sel-');
    const id = ehSel ? chave.slice(4) : chave;
    const pais = reg.pais || (typeof escPaisDoTime === 'function' ? escPaisDoTime(id, ehSel) : (E.clubes?.[id]?.pais || (ehSel ? id : 'BRA')));
    emEvoluirRegistro(reg, pais, anoAlvo);
  }
}

// Obtém (criando ou evoluindo) o registro persistente do time
function obterRegistroElencoMundo({ timeId = null, clubeNome = '', pais = 'BRA', ehSelecao = false, estado = null }) {
  const st = estado && typeof estado === 'object' ? estado : (typeof E !== 'undefined' && E ? E : null);
  const ano = st?.ano || emAnoAtual();
  const chave = emChaveTime(timeId, ehSelecao, pais || clubeNome);
  if (!st) return emCriarRegistro({ clubeNome, pais, ehSelecao, ano });
  if (!st.elencosMundo || typeof st.elencosMundo !== 'object' || Array.isArray(st.elencosMundo)) st.elencosMundo = {};
  let reg = st.elencosMundo[chave];
  const valido = reg && Array.isArray(reg.jogadores) && reg.jogadores.length >= EM_TOTAL;
  if (!valido) {
    reg = emCriarRegistro({ clubeNome, pais, ehSelecao, ano });
    st.elencosMundo[chave] = reg;
  } else if (reg.ano < ano) {
    emEvoluirRegistro(reg, pais, ano);
  }
  return reg;
}

// Converte para o formato usado por js/motor/escalacao.js e js/ui/escalacao.js
function elencoMundoParaBase({ clubeId = null, clubeNome = '', pais = 'BRA', ehSelecao = false, chave = '', estado = null }) {
  const reg = obterRegistroElencoMundo({ timeId: clubeId, clubeNome, pais, ehSelecao, estado });
  const tit = typeof ESC_SLOTS !== 'undefined' ? ESC_SLOTS : [];
  const banco = typeof ESC_BANCO_SLOTS !== 'undefined' ? ESC_BANCO_SLOTS : [];
  const numTit = slot => (typeof escNumCamisa === 'function' ? escNumCamisa(slot) : slot + 1);
  const mapa = (j, slot, num, def) => ({ slot, num, pos: def.pos, setor: def.setor, nome: j.nome, real: !!j.real });
  return {
    clubeId, chave, pais, ehSelecao, ano: reg.ano, persist: true,
    titulares: tit.map(s => mapa(reg.jogadores[s.slot], s.slot, numTit(s.slot), s)),
    banco: banco.map((b, i) => mapa(reg.jogadores[tit.length + i], tit.length + i, b.num, b))
  };
}
