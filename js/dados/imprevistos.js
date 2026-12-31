// ===== DADOS: IMPREVISTOS MÉDICOS E CRIMINAIS =====
// ---------- catálogos de imprevistos médicos e criminais (textos via i18n: imp.*) ----------
function _impCatalogoItem(pref, campos, extra) {
  const obj = extra ? { ...extra } : {};
  for (const c of campos) {
    const chave = `${pref}.${c}`;
    Object.defineProperty(obj, c, {
      enumerable: true,
      get() { return typeof t === 'function' ? t(chave) : chave; }
    });
  }
  return obj;
}

const _CAMPOS_DOENCA = ['nomeReal', 'motivo', 'manifestacao', 'desfechoRecupera', 'desfechoEncerra', 'afastamentoRecupera'];
const _CAMPOS_CARDIO = ['nomeReal', 'motivo', 'ocorrido', 'desfechoFatal', 'desfechoEncerra', 'desfechoSobrevive'];
const _CAMPOS_CRIME = ['nomeReal', 'tituloCurto', 'motivo', 'ocorrido'];

const CATALOGO_DOENCAS_RARAS = [
  'guillain',
  'miocardite',
  'trombose',
  'rabdomiolise',
  'pericardite',
  'neuropatia',
  'compartimental',
  'vasculite'
].map(id => _impCatalogoItem(`imp.doe.${id}`, _CAMPOS_DOENCA));

const CATALOGO_ATAQUES_CARDIACOS = [
  { id: 'cmo', perfil: 'jovem', faixas: ['jovem'] },
  { id: 'brugada', perfil: 'jovem', faixas: ['jovem'] },
  { id: 'displasia', perfil: 'jovem', faixas: ['jovem'] },
  { id: 'coronaria', perfil: 'jovem', faixas: ['jovem'] },
  { id: 'disseccao', perfil: 'adulto', faixas: ['adulto'] },
  { id: 'iamst', perfil: 'veterano', faixas: ['adulto', 'master'] },
  { id: 'arritmia', perfil: 'master', faixas: ['master', 'senior'] },
  { id: 'aterosclerose', perfil: 'senior', faixas: ['senior'] }
].map(c => _impCatalogoItem(`imp.car.${c.id}`, _CAMPOS_CARDIO, { perfil: c.perfil, faixas: c.faixas }));

const CATALOGO_ASSALTOS = [
  'ct',
  'residencial',
  'bonus',
  'simswap',
  'relampago'
].map(id => _impCatalogoItem(`imp.ass.${id}`, _CAMPOS_CRIME));

const CATALOGO_SEQUESTROS = [
  'contrato',
  'natal',
  'patrocinador',
  'liquidez',
  'familiar'
].map(id => _impCatalogoItem(`imp.seq.${id}`, _CAMPOS_CRIME));
