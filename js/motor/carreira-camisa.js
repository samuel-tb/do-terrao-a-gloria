// ===== MOTOR: NOVA CAMISA AO TROCAR DE CLUBE (TRANSFERÊNCIA/EMPRÉSTIMO) =====
// Renovação não chama este helper: o número só muda quando o clube muda.

// números já ocupados pelo elenco do clube novo (titulares 1-11 e banco 12-18 vêm dos slots)
function _camisaOcupadasClube() {
  const ocup = new Set();
  const add = arr => { if (Array.isArray(arr)) for (const s of arr) if (Number(s?.num) > 0) ocup.add(Number(s.num)); };
  if (typeof ESC_SLOTS !== 'undefined') add(ESC_SLOTS);
  if (typeof ESC_BANCO_SLOTS !== 'undefined') add(ESC_BANCO_SLOTS);
  if (typeof NUM_CAMISA !== 'undefined' && Array.isArray(NUM_CAMISA)) for (const n of NUM_CAMISA) ocup.add(Number(n));
  return ocup;
}

// sorteia um número de CAMISAS_INICIAIS_ALTAS diferente do anterior e livre no elenco novo.
// Limpa a camisa conquistada no clube antigo (pedirCamisa só grava st.j.camisa; não há outra flag).
function resetarCamisaNovoClube(e) {
  const st = (e && typeof e === 'object') ? e : (typeof E !== 'undefined' ? E : null);
  if (!st?.j || typeof CAMISAS_INICIAIS_ALTAS === 'undefined') return null;
  const antes = st.j.camisa;
  const ocup = _camisaOcupadasClube();
  const livres = CAMISAS_INICIAIS_ALTAS.filter(n => !ocup.has(n));
  let cand = livres.filter(n => n !== antes);
  if (!cand.length) cand = livres.length ? livres : CAMISAS_INICIAIS_ALTAS.slice();
  const r = typeof rnd === 'function' ? rnd() : Math.random();
  const novo = cand[Math.min(cand.length - 1, Math.floor(r * cand.length))];
  st.j.camisa = novo;
  return { antes, novo };
}
