// ===== MOTOR: SORTEIO DE IMPREVISTOS =====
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
    const caso = sorteia([
      {
        nomeReal: 'Alteração Crítica no Passaporte Biológico (Composto Metabólico Sintético)',
        motivo: 'A reanálise longitudinal da WADA/FIFA cruzou variações anômalas de hemoglobina e marcadores metabólicos incompatíveis com a fisiologia humana, rastreando vestígios do protocolo experimental.',
        ocorrido: 'Uma auditoria antidoping surpresa comparou amostras arquivadas dos últimos semestres e identificou assinatura bioquímica de um modulador metabólico proibido não declarado.',
        desfecho: 'O tribunal antidoping determinou suspensão definitiva e banimento permanente do futebol profissional.'
      },
      {
        nomeReal: 'Exame Antidoping Positivo por Espectrometria de Alta Resolução',
        motivo: 'Um novo método laboratorial homologado pela agência antidoping passou a detectar metabólitos residuais do composto experimental utilizado anteriormente.',
        ocorrido: 'Após uma partida decisiva, a contraprova confirmou a presença de metabólitos sintéticos proibidos ligados ao protocolo experimental em seu organismo.',
        desfecho: 'Diante da gravidade da substância não homologada, a entidade máxima aplicou banimento definitivo do esporte.'
      }
    ]);
    const texto = `${caso.ocorrido} ${caso.desfecho}`;
    E.banido = true;
    const imprevisto = {
      tipo: 'banido',
      titulo: 'Banimento definitivo: Passaporte Biológico / Antidoping',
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
      afastamento: 'Banimento definitivo do futebol',
      origemProtocolo99: true
    };
    const encerradoPor = {
      tipo: 'banido',
      causa: 'doping_protocolo99',
      titulo: 'Banido do futebol por doping',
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
  const casoFatal = sorteia([
    {
      nomeReal: 'Parada Cardíaca Tardia por Sobrecarga Metabólica Crônica',
      motivo: 'A hiperestimulação contínua das fibras miocárdicas induzida pelo composto experimental provocou remodelamento elétrico silencioso e arritmia maligna tardia.',
      ocorrido: 'Mesmo em aparente plenitude física, você sofreu um colapso súbito durante a rotina do clube. A equipe médica iniciou reanimação avançada e desfibrilação imediata no local.',
      desfecho: 'A sobrecarga cardíaca acumulada pelo protocolo experimental tornou a parada cardiorrespiratória irreversível (óbito).'
    },
    {
      nomeReal: 'Falência Orgânica Fulminante Associada a Composto Experimental',
      motivo: 'Toxicidade cumulativa hepática, renal e cardiovascular decorrente do protocolo metabólico experimental fora das diretrizes clínicas homologadas.',
      ocorrido: 'Um mal-estar súbito após uma sequência intensa de partidas evoluiu em poucas horas para quadro crítico na UTI, revelando comprometimento sistêmico severo.',
      desfecho: 'Apesar de todo o suporte intensivo hospitalar, o quadro evoluiu para falência múltipla de órgãos irreversível (óbito).'
    }
  ]);
  const textoFatal = `${casoFatal.ocorrido} ${casoFatal.desfecho}`;
  const imprevisto = {
    tipo: 'infarto',
    titulo: `Complicação fatal tardia: ${casoFatal.nomeReal}`,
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
    afastamento: 'Óbito',
    origemProtocolo99: true
  };
  const encerradoPor = {
    tipo: 'infarto',
    causa: 'protocolo99_fatal',
    titulo: `Óbito por complicação tardia: ${casoFatal.nomeReal}`,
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

// ---------- imprevistos aleatórios (máx. 1 por metade) ----------
function sortearImprevisto(semestre) {
  const j = E.j;
  const cons99 = verificarConsequenciaProtocolo99(semestre);
  if (cons99) return cons99;

  const elegiveis = [];

  // Doença rara (~1.6% por metade)
  elegiveis.push({ tipo: 'doenca', p: 0.016 });

  // Infarto em campo: auge (OVR >= 78 e 23-32 anos) ou idade avançada (34+)
  if (j.idade >= 34) {
    elegiveis.push({ tipo: 'infarto', p: j.idade >= 37 ? 0.045 : 0.02 });
  } else if (j.ovr >= 78 && j.idade >= 23 && j.idade <= 32) {
    elegiveis.push({ tipo: 'infarto', p: j.foco === 'fisico' ? 0.016 : 0.013 });
  }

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
        titulo: `${caso.nomeReal} encerra a carreira`,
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
        afastamento: 'Afastamento definitivo'
      };
      const encerradoPor = {
        tipo: 'doenca',
        titulo: `Aposentadoria médica: ${caso.nomeReal}`,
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
        titulo: `Diagnóstico: ${caso.nomeReal}`,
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
    const poolCardio = j.idade >= 34
      ? CATALOGO_ATAQUES_CARDIACOS.filter(x => x.perfil !== 'jovem')
      : CATALOGO_ATAQUES_CARDIACOS.filter(x => x.perfil !== 'veterano');
    const caso = sorteia(poolCardio.length ? poolCardio : CATALOGO_ATAQUES_CARDIACOS);
    const x = rnd();
    if (x < 0.35) {
      const texto = `${caso.ocorrido} ${caso.desfechoFatal}`;
      const imprevisto = {
        tipo: 'infarto',
        titulo: `Óbito em campo: ${caso.nomeReal}`,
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
        afastamento: 'Óbito em campo'
      };
      const encerradoPor = {
        tipo: 'infarto',
        titulo: `Morte súbita em campo: ${caso.nomeReal}`,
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
        titulo: `Parada cardíaca em campo: ${caso.nomeReal}`,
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
        afastamento: 'Impedimento médico definitivo (CDI)'
      };
      const encerradoPor = {
        tipo: 'infarto',
        titulo: `Carreira interrompida: ${caso.nomeReal}`,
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
        titulo: `Emergência cardíaca: ${caso.nomeReal}`,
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
        afastamento: 'Resto do semestre fora'
      },
      encerradoPor: null,
      multDisp: 0.1 + rnd() * 0.15
    };
  }

  if (escolhido === 'assalto') {
    const caso = sorteia(CATALOGO_ASSALTOS);
    const perda = aplicarPerdaTotal(caso.tituloCurto, { nomeReal: caso.nomeReal, motivoDetalhado: caso.motivo });
    const valorFmt = fmtReaisMotor(perda.totalPerdido);
    const desfecho = `Perda total de caixa e patrimônio (${valorFmt}), obrigando você a recomeçar financeiramente do zero.`;
    const texto = `${caso.ocorrido} Motivo apurado: ${caso.motivo} ${desfecho}`;
    j.forma = limitar(j.forma - (0.12 + rnd() * 0.10), -0.8, 0.8);
    return {
      imprevisto: {
        tipo: 'assalto',
        titulo: `Assalto com perda total: ${caso.tituloCurto}`,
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
        afastamento: 'Abalo emocional (queda de rendimento)'
      },
      encerradoPor: null,
      multDisp: 0.85
    };
  }

  // Sequestro (resgate de 50% a 80% do patrimônio/fortuna)
  const caso = sorteia(CATALOGO_SEQUESTROS);
  const resg = aplicarResgateSequestro(0.5 + rnd() * 0.3, caso.tituloCurto, { nomeReal: caso.nomeReal, motivoDetalhado: caso.motivo });
  const valorFmt = fmtReaisMotor(resg.totalPago);
  const desfecho = `Libertado após pagamento de resgate de ${valorFmt}${resg.itensLiquidados?.length ? ` (${resg.itensLiquidados.length} ${resg.itensLiquidados.length === 1 ? 'bem liquidado' : 'bens liquidados'})` : ''}, com forte trauma emocional e afastamento de parte do semestre.`;
  const texto = `${caso.ocorrido} Motivo apurado: ${caso.motivo} ${desfecho}`;
  j.forma = limitar(j.forma - (0.20 + rnd() * 0.12), -0.8, 0.8);
  return {
    imprevisto: {
      tipo: 'sequestro',
      titulo: `Sequestro: ${caso.tituloCurto}`,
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
      afastamento: '2 a 4 meses fora por trauma'
    },
    encerradoPor: null,
    multDisp: 0.35 + rnd() * 0.3
  };
}
