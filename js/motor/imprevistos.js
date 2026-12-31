// ===== MOTOR: SORTEIO DE IMPREVISTOS =====
const _tmImp = (k, fb, v) => { const r = typeof t === 'function' ? t(k, v) : k; return r !== k ? r : (v ? String(fb).replace(/\{(\w+)\}/g, (_, x) => (v[x] != null ? v[x] : `{${x}}`)) : fb); };

// ---------- risco oculto tardio do protocolo metabólico (OVR 99) ----------
function verificarConsequenciaProtocolo99(semestre) {
  const j = E.j;
  if (!j?.ovrTravado99) return null;
  const anoProt = j.protocolo99Ano;
  const metProt = j.protocolo99Metade || 1;
  const posterior = anoProt == null ? true : (E.ano > anoProt || (E.ano === anoProt && semestre > metProt));
  if (!posterior) return null;
  // Chance pequena (~2.8% por semestre posterior) de consequência tardia surpresa
  if (rnd() >= 0.028) return null;

  if (rnd() < 0.5) {
    // (a) Antidoping / passaporte biológico ligado ao composto experimental
    const cid = sorteia(['dop0', 'dop1']);
    const caso = {
      nomeReal: _tmImp(`imp.p99.${cid}.nomeReal`, ''),
      motivo: _tmImp(`imp.p99.${cid}.motivo`, ''),
      ocorrido: _tmImp(`imp.p99.${cid}.ocorrido`, ''),
      desfecho: _tmImp(`imp.p99.${cid}.desfecho`, '')
    };
    const texto = `${caso.ocorrido} ${caso.desfecho}`;
    E.banido = true;
    const imprevisto = {
      tipo: 'banido',
      titulo: _tmImp('imp.p99.dop.titulo', 'Banimento definitivo: Passaporte Biológico / Antidoping'),
      nomeReal: caso.nomeReal,
      motivo: caso.motivo,
      desfecho: caso.desfecho,
      texto,
      descricao: texto,
      gravidade: 'alta',
      fatal: false,
      falecido: false,
      encerraCarreira: true,
      semestre,
      impactoFinanceiro: null,
      afastamento: _tmImp('imp.p99.dop.afastamento', 'Banimento definitivo do futebol'),
      origemProtocolo99: true
    };
    const encerradoPor = {
      tipo: 'banido',
      causa: 'doping_protocolo99',
      titulo: _tmImp('imp.p99.dop.encTitulo', 'Banido do futebol por doping'),
      nomeReal: caso.nomeReal,
      motivo: caso.motivo,
      desfecho: caso.desfecho,
      texto,
      descricao: texto,
      falecido: false,
      fatal: false,
      encerraCarreira: true,
      semestre,
      origemProtocolo99: true
    };
    return { imprevisto, encerradoPor, multDisp: 0.2 + rnd() * 0.25 };
  }

  // (b) Complicação fatal tardia decorrente do protocolo experimental
  const fid = sorteia(['fat0', 'fat1']);
  const casoFatal = {
    nomeReal: _tmImp(`imp.p99.${fid}.nomeReal`, ''),
    motivo: _tmImp(`imp.p99.${fid}.motivo`, ''),
    ocorrido: _tmImp(`imp.p99.${fid}.ocorrido`, ''),
    desfecho: _tmImp(`imp.p99.${fid}.desfecho`, '')
  };
  const textoFatal = `${casoFatal.ocorrido} ${casoFatal.desfecho}`;
  const imprevisto = {
    tipo: 'infarto',
    titulo: _tmImp('imp.p99.fat.titulo', 'Complicação fatal tardia: {nome}', { nome: casoFatal.nomeReal }),
    nomeReal: casoFatal.nomeReal,
    motivo: casoFatal.motivo,
    desfecho: casoFatal.desfecho,
    texto: textoFatal,
    descricao: textoFatal,
    gravidade: 'fatal',
    fatal: true,
    falecido: true,
    encerraCarreira: true,
    semestre,
    impactoFinanceiro: null,
    afastamento: _tmImp('imp.p99.fat.afastamento', 'Óbito'),
    origemProtocolo99: true
  };
  const encerradoPor = {
    tipo: 'infarto',
    causa: 'protocolo99_fatal',
    titulo: _tmImp('imp.p99.fat.encTitulo', 'Óbito por complicação tardia: {nome}', { nome: casoFatal.nomeReal }),
    nomeReal: casoFatal.nomeReal,
    motivo: casoFatal.motivo,
    desfecho: casoFatal.desfecho,
    texto: textoFatal,
    descricao: textoFatal,
    falecido: true,
    fatal: true,
    encerraCarreira: true,
    semestre,
    origemProtocolo99: true
  };
  return { imprevisto, encerradoPor, multDisp: 0.15 + rnd() * 0.25 };
}

// ---------- risco cardíaco epidemiológico por faixa etária ----------
// Taxas anuais de parada cardíaca / morte súbita em campo (por jogador/ano),
// calibradas com dados epidemiológicos reais (Malhotra NEJM 2018, Corrado, Harmon, Marijon):
// - 15-35 anos: 1 a 3 / 100.000 (até 6,8 / 100.000 em alto rendimento; causas congênitas/genéticas)
// - 36-50 anos: 0,5 a 6,6 / 100.000 (média ~2-4 / 100.000, subindo perto dos 50; DAC/infarto)
// - 51-65 anos: 6 a 15 / 100.000 (infarto agudo e arritmias por envelhecimento vascular)
// - 66-80+ anos: 15 a 35 / 100.000 (aterosclerose avançada, desidratação e estresse térmico)
function obterFaixaEtariaCardiaca(idade) {
  const id = Math.max(15, Number(idade) || 18);
  if (id <= 35) return 'jovem';
  if (id <= 50) return 'adulto';
  if (id <= 65) return 'master';
  return 'senior';
}

function calcularProbabilidadeCardiacaAnual(j, estado = (typeof E !== 'undefined' ? E : null)) {
  const idade = Math.max(15, Number(j?.idade) || 18);
  const ovr = Number(j?.ovr) || 60;
  let basePor100k;

  if (idade <= 35) {
    basePor100k = 2.0;
    if (ovr >= 80) {
      const fatorElite = Math.min(1, (ovr - 78) / 18);
      const picoJovem = idade <= 23 ? 1.0 : 0.72;
      basePor100k = 2.5 + fatorElite * picoJovem * 3.8;
    } else if (ovr >= 72) {
      basePor100k = 2.4;
    }
  } else if (idade <= 50) {
    const t = (idade - 36) / (50 - 36);
    basePor100k = 2.0 + t * (6.6 - 2.0);
  } else if (idade <= 65) {
    const t = (idade - 51) / (65 - 51);
    basePor100k = 6.6 + t * (15.0 - 6.6);
  } else {
    const t = Math.min(1, (idade - 66) / (80 - 66));
    basePor100k = 15.0 + t * (35.0 - 15.0);
  }

  let mult = 1.0;
  if ((j?.lesao || 0) >= 0.35) mult *= 1.25; // sobrecarga/desgaste físico severo
  if ((j?.forma || 0) <= -0.35) mult *= 1.15; // estresse físico acentuado
  if (j?.foco === 'fisico' && (idade <= 25 || idade >= 66)) mult *= 1.12; // gatilho em esforço extremo
  if ((j?.sujeira || 0) >= 1) mult *= 1.35; // substância/ampola duvidosa
  if (estado?.remedioUsado && !j?.ovrTravado99) mult *= 1.20; // histórico de composto experimental

  mult = Math.min(2.0, mult);
  const taxaAnual = (basePor100k / 100000) * mult;
  return Math.max(0.000005, Math.min(0.0007, taxaAnual));
}

function calcularProbabilidadeCardiacaSemestre(j, estado = (typeof E !== 'undefined' ? E : null)) {
  const pAnual = calcularProbabilidadeCardiacaAnual(j, estado);
  return 1 - Math.sqrt(1 - pAnual);
}

// ---------- imprevistos aleatórios (máx. 1 por metade) ----------
function sortearImprevisto(semestre) {
  const j = E.j;
  const cons99 = verificarConsequenciaProtocolo99(semestre);
  if (cons99) return cons99;

  const elegiveis = [];

  // Doença rara (~1.6% por metade)
  elegiveis.push({ tipo: 'doenca', p: 0.016 });

  // Parada cardíaca / infarto em campo (taxa epidemiológica real por faixa etária)
  elegiveis.push({ tipo: 'infarto', p: calcularProbabilidadeCardiacaSemestre(j, E) });

  // Assalto com perda total (~1.8% por metade se tiver caixa ou itens)
  if (temPatrimonioOuCaixa()) elegiveis.push({ tipo: 'assalto', p: 0.018 });

  // Sequestro (~1.4% por metade)
  if (j.fortuna >= 50 || E.rep.mid >= 45 || j.ovr >= 72) elegiveis.push({ tipo: 'sequestro', p: 0.014 });

  const totalP = soma(elegiveis, x => x.p);
  if (!totalP || rnd() >= Math.min(0.25, totalP)) return { imprevisto: null, encerradoPor: null, multDisp: 1 };

  let r = rnd() * totalP, escolhido = elegiveis[0].tipo;
  for (const x of elegiveis) { if ((r -= x.p) <= 0) { escolhido = x.tipo; break; } }

  if (escolhido === 'doenca') {
    const caso = sorteia(CATALOGO_DOENCAS_RARAS);
    const quedaOvr = 2 + rnd() * 3;
    const quedaForma = 0.20 + rnd() * 0.15;
    aplicarOvr(j, j.ovr - quedaOvr);
    j.forma = limitar(j.forma - quedaForma, -0.8, 0.8);
    if (rnd() < 0.10) {
      const texto = `${caso.manifestacao} ${caso.desfechoEncerra}`;
      const imprevisto = {
        tipo: 'doenca',
        titulo: _tmImp('imp.doenca.titEncerra', '{nome} encerra a carreira', { nome: caso.nomeReal }),
        nomeReal: caso.nomeReal,
        motivo: caso.motivo,
        desfecho: caso.desfechoEncerra,
        texto,
        descricao: texto,
        gravidade: 'alta',
        fatal: false,
        encerraCarreira: true,
        semestre,
        impactoFinanceiro: null,
        afastamento: _tmImp('imp.doenca.afastEncerra', 'Afastamento definitivo')
      };
      const encerradoPor = {
        tipo: 'doenca',
        titulo: _tmImp('imp.doenca.encTitulo', 'Aposentadoria médica: {nome}', { nome: caso.nomeReal }),
        nomeReal: caso.nomeReal,
        motivo: caso.motivo,
        desfecho: caso.desfechoEncerra,
        texto,
        descricao: texto,
        falecido: false,
        fatal: false,
        encerraCarreira: true,
        semestre
      };
      return { imprevisto, encerradoPor, multDisp: 0.12 + rnd() * 0.15 };
    }
    const texto = `${caso.manifestacao} ${caso.desfechoRecupera}`;
    return {
      imprevisto: {
        tipo: 'doenca',
        titulo: _tmImp('imp.doenca.titDiag', 'Diagnóstico: {nome}', { nome: caso.nomeReal }),
        nomeReal: caso.nomeReal,
        motivo: caso.motivo,
        desfecho: caso.desfechoRecupera,
        texto,
        descricao: texto,
        gravidade: 'media',
        fatal: false,
        encerraCarreira: false,
        semestre,
        impactoFinanceiro: null,
        afastamento: caso.afastamentoRecupera
      },
      encerradoPor: null,
      multDisp: 0.15 + rnd() * 0.25
    };
  }

  if (escolhido === 'infarto') {
    const faixa = obterFaixaEtariaCardiaca(j.idade);
    const poolCardio = CATALOGO_ATAQUES_CARDIACOS.filter(c =>
      Array.isArray(c.faixas) ? c.faixas.includes(faixa) : c.perfil === faixa
    );
    const caso = sorteia(poolCardio.length ? poolCardio : CATALOGO_ATAQUES_CARDIACOS);
    const ehJovem = faixa === 'jovem';
    const x = rnd();
    if (x < 0.35) {
      const texto = `${caso.ocorrido} ${caso.desfechoFatal}`;
      const imprevisto = {
        tipo: 'infarto',
        titulo: _tmImp('imp.cardio.titObito', 'Óbito em campo: {nome}', { nome: caso.nomeReal }),
        nomeReal: caso.nomeReal,
        motivo: caso.motivo,
        desfecho: caso.desfechoFatal,
        texto,
        descricao: texto,
        gravidade: 'fatal',
        fatal: true,
        encerraCarreira: true,
        semestre,
        impactoFinanceiro: null,
        afastamento: _tmImp('imp.cardio.afastObito', 'Óbito em campo')
      };
      const encerradoPor = {
        tipo: 'infarto',
        titulo: _tmImp('imp.cardio.encObito', 'Morte súbita em campo: {nome}', { nome: caso.nomeReal }),
        nomeReal: caso.nomeReal,
        motivo: caso.motivo,
        desfecho: caso.desfechoFatal,
        texto,
        descricao: texto,
        falecido: true,
        fatal: true,
        encerraCarreira: true,
        semestre
      };
      return { imprevisto, encerradoPor, multDisp: 0.2 + rnd() * 0.3 };
    }
    if (x < 0.65) {
      const texto = `${caso.ocorrido} ${caso.desfechoEncerra}`;
      const imprevisto = {
        tipo: 'infarto',
        titulo: ehJovem
          ? _tmImp('imp.cardio.titMalSubito', 'Mal súbito em campo: {nome}', { nome: caso.nomeReal })
          : _tmImp('imp.cardio.titInfarto', 'Infarto em campo: {nome}', { nome: caso.nomeReal }),
        nomeReal: caso.nomeReal,
        motivo: caso.motivo,
        desfecho: caso.desfechoEncerra,
        texto,
        descricao: texto,
        gravidade: 'alta',
        fatal: false,
        encerraCarreira: true,
        semestre,
        impactoFinanceiro: null,
        afastamento: ehJovem
          ? _tmImp('imp.cardio.afastCdi', 'Impedimento médico definitivo (CDI)')
          : _tmImp('imp.cardio.afastDef', 'Afastamento médico definitivo')
      };
      const encerradoPor = {
        tipo: 'infarto',
        titulo: _tmImp('imp.cardio.encInterrompida', 'Carreira interrompida: {nome}', { nome: caso.nomeReal }),
        nomeReal: caso.nomeReal,
        motivo: caso.motivo,
        desfecho: caso.desfechoEncerra,
        texto,
        descricao: texto,
        falecido: false,
        fatal: false,
        encerraCarreira: true,
        semestre
      };
      return { imprevisto, encerradoPor, multDisp: 0.2 + rnd() * 0.3 };
    }
    aplicarOvr(j, j.ovr - (4 + rnd() * 3));
    if (!j.ovrTravado99) j.pot = limitar(j.pot - (4 + rnd() * 3), 55, 98);
    j.forma = limitar(j.forma - (0.30 + rnd() * 0.15), -0.8, 0.8);
    const texto = `${caso.ocorrido} ${caso.desfechoSobrevive}`;
    return {
      imprevisto: {
        tipo: 'infarto',
        titulo: ehJovem
          ? _tmImp('imp.cardio.titEmergCard', 'Emergência cardíaca em campo: {nome}', { nome: caso.nomeReal })
          : _tmImp('imp.cardio.titEmergCor', 'Emergência coronariana em campo: {nome}', { nome: caso.nomeReal }),
        nomeReal: caso.nomeReal,
        motivo: caso.motivo,
        desfecho: caso.desfechoSobrevive,
        texto,
        descricao: texto,
        gravidade: 'alta',
        fatal: false,
        encerraCarreira: false,
        semestre,
        impactoFinanceiro: null,
        afastamento: _tmImp('imp.cardio.afastSemestre', 'Resto do semestre fora')
      },
      encerradoPor: null,
      multDisp: 0.1 + rnd() * 0.15
    };
  }

  if (escolhido === 'assalto') {
    const caso = sorteia(CATALOGO_ASSALTOS);
    const perda = aplicarPerdaTotal(caso.tituloCurto, { nomeReal: caso.nomeReal, motivoDetalhado: caso.motivo });
    const valorFmt = fmtReaisMotor(perda.totalPerdido);
    const desfecho = _tmImp('imp.assalto.desfecho', 'Perda total de caixa e patrimônio ({valor}), obrigando você a recomeçar financeiramente do zero.', { valor: valorFmt });
    const texto = _tmImp('imp.crime.texto', '{ocorrido} Motivo apurado: {motivo} {desfecho}', { ocorrido: caso.ocorrido, motivo: caso.motivo, desfecho });
    j.forma = limitar(j.forma - (0.12 + rnd() * 0.10), -0.8, 0.8);
    return {
      imprevisto: {
        tipo: 'assalto',
        titulo: _tmImp('imp.assalto.titulo', 'Assalto com perda total: {titulo}', { titulo: caso.tituloCurto }),
        nomeReal: caso.nomeReal,
        motivo: caso.motivo,
        desfecho,
        texto,
        descricao: texto,
        gravidade: 'alta',
        fatal: false,
        encerraCarreira: false,
        semestre,
        impactoFinanceiro: perda.totalPerdido,
        afastamento: _tmImp('imp.assalto.afastamento', 'Abalo emocional (queda de rendimento)')
      },
      encerradoPor: null,
      multDisp: 0.85
    };
  }

  // Sequestro (resgate de 50% a 80% do patrimônio/fortuna)
  const caso = sorteia(CATALOGO_SEQUESTROS);
  const resg = aplicarResgateSequestro(0.5 + rnd() * 0.3, caso.tituloCurto, { nomeReal: caso.nomeReal, motivoDetalhado: caso.motivo });
  const valorFmt = fmtReaisMotor(resg.totalPago);
  const nBens = resg.itensLiquidados?.length || 0;
  const bensTxt = nBens ? _tmImp(nBens === 1 ? 'imp.sequestro.bens1' : 'imp.sequestro.bensN', nBens === 1 ? ' ({n} bem liquidado)' : ' ({n} bens liquidados)', { n: nBens }) : '';
  const desfecho = _tmImp('imp.sequestro.desfecho', 'Libertado após pagamento de resgate de {valor}{bens}, com forte trauma emocional e afastamento de parte do semestre.', { valor: valorFmt, bens: bensTxt });
  const texto = _tmImp('imp.crime.texto', '{ocorrido} Motivo apurado: {motivo} {desfecho}', { ocorrido: caso.ocorrido, motivo: caso.motivo, desfecho });
  j.forma = limitar(j.forma - (0.20 + rnd() * 0.12), -0.8, 0.8);
  return {
    imprevisto: {
      tipo: 'sequestro',
      titulo: _tmImp('imp.sequestro.titulo', 'Sequestro: {titulo}', { titulo: caso.tituloCurto }),
      nomeReal: caso.nomeReal,
      motivo: caso.motivo,
      desfecho,
      texto,
      descricao: texto,
      gravidade: 'alta',
      fatal: false,
      encerraCarreira: false,
      semestre,
      impactoFinanceiro: resg.totalPago,
      afastamento: _tmImp('imp.sequestro.afastamento', '2 a 4 meses fora por trauma')
    },
    encerradoPor: null,
    multDisp: 0.35 + rnd() * 0.3
  };
}
