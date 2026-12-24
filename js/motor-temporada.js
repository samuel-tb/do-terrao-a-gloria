// ===== MOTOR: TEMPORADA, COMPETIÇÕES, PRÊMIOS, SELEÇÃO & EVOLUÇÃO =====
// ---------- competições ----------
function simularLiga(times, jogos) {
  const media = soma(times, t => t.fs) / times.length;
  const tab = times.map(t => ({ id: t.id, ppg: limitar(1.37 + (t.fs - media) * 0.085 + normal(0, 0.19), 0.35, 2.6) }));
  tab.sort((a, b) => b.ppg - a.ppg);
  return tab.map(l => ({ id: l.id, pts: Math.round(l.ppg * jogos) }));
}

const RIVAIS_ESTADUAL_EXTRA = {
  MT: ['Mixto', 'Luverdense', 'Operário-VG'],
  PB: ['Treze', 'Campinense', 'Sousa'],
  SE: ['Sergipe', 'Itabaiana', 'Lagarto']
};

function mataMata(times, desvio = 5.5) {
  let n = 1; while (n * 2 <= times.length) n *= 2;
  let vivos = [...times].sort((a, b) => b.fs - a.fs).slice(0, n).sort(() => rnd() - 0.5);
  const participantes = vivos.map(t => t.id);
  const parou = {}; let rodadas = 0;
  while (vivos.length > 1) {
    const prox = [];
    for (let i = 0; i < vivos.length; i += 2) {
      const [a, b] = [vivos[i], vivos[i + 1]];
      const venceA = rnd() < logistica((a.fs - b.fs) / desvio);
      const vencedor = venceA ? a : b, perdedor = venceA ? b : a;
      prox.push(vencedor);
      parou[perdedor.id] = { restavam: vivos.length, rodadas: rodadas + 1, para: vencedor.id, paraNome: vencedor.nome || null };
    }
    rodadas++; vivos = prox;
  }
  parou[vivos[0].id] = { restavam: 1, rodadas };
  return { campeao: vivos[0].id, parou, participantes };
}
function adversarioMataMata(res, meuId, pool, fallbackNomes = null) {
  const x = res.parou[meuId];
  if (x?.restavam === 1) return null;
  if (x?.para && x.para !== meuId) {
    const v = pool.find(t => t.id === x.para && t.nome);
    if (v) return { id: v.id, nome: v.nome };
  }
  const validos = pool.filter(t => t.id !== meuId && t.nome);
  const daChave = validos.filter(t => res.participantes.includes(t.id));
  const lista = daChave.length ? daChave : validos;
  if (lista.length) {
    const esc = sorteia(lista);
    return { id: esc.id, nome: esc.nome };
  }
  if (fallbackNomes?.length) return { id: null, nome: sorteia(fallbackNomes) };
  return null;
}
const nomeFase = r => ({ 1: 'Campeão', 2: 'Vice', 4: 'Semifinal', 8: 'Quartas', 16: 'Oitavas', 32: '1ª fase' }[r] || '1ª fase');

// guarda quem joga cada torneio continental no ano seguinte
function definirVagasContinentais(tabelas) {
  E.conti = {};
  for (const pais in PAISES) {
    const [a, b, c] = PAISES[pais].vagas;
    const ordem = tabelas ? tabelas[pais + 0].map(l => l.id)
      : Object.values(E.clubes).filter(x => x.pais === pais && x.div === 0).sort((x, y) => y.f - x.f).map(x => x.id);
    ordem.forEach((id, i) => { if (i < a) E.conti[id] = 'A'; else if (i < a + b) E.conti[id] = 'B'; else if (i < a + b + c) E.conti[id] = 'C'; });
  }
}

// ---------- catálogos de imprevistos médicos e criminais ----------
const CATALOGO_DOENCAS_RARAS = [
  {
    nomeReal: 'Síndrome de Guillain-Barré',
    motivo: 'Resposta autoimune pós-infecciosa que atacou a bainha de mielina dos nervos periféricos após uma virose aparentemente comum.',
    manifestacao: 'Você começou a sentir formigamento nos pés e perda súbita de força muscular nos treinos. Exames de eletroneuromiografia e líquor confirmaram Síndrome de Guillain-Barré, exigindo internação com imunoglobulina intravenosa e reabilitação neurológica intensa.',
    desfechoRecupera: 'Após meses de fisioterapia intensiva, recuperou a força muscular e recebeu alta gradual, mas voltou com queda de ritmo e condicionamento.',
    desfechoEncerra: 'Sequelas motoras residuais e fadiga neuromuscular persistente levaram a junta médica a vetar definitivamente seu retorno ao alto rendimento.',
    afastamentoRecupera: '4 a 6 meses fora'
  },
  {
    nomeReal: 'Miocardite Viral Aguda',
    motivo: 'Inflamação do músculo cardíaco desencadeada por infecção viral silenciosa agravada pela sequência intensa de jogos e viagens.',
    manifestacao: 'Fadiga fora do comum, palpitações e dor torácica leve acenderam o alerta no departamento médico. A ressonância cardíaca confirmou Miocardite Viral Aguda, impondo repouso esportivo absoluto e monitoramento cardiológico contínuo.',
    desfechoRecupera: 'A inflamação regrediu nos exames de controle e permitiu retorno supervisionado aos treinos, mas com perda sensível de forma física.',
    desfechoEncerra: 'A fibrose miocárdica residual detectada na ressonância representou risco elevado de arritmia em esforço máximo, encerrando a carreira por determinação médica.',
    afastamentoRecupera: '3 a 5 meses fora'
  },
  {
    nomeReal: 'Trombose Venosa Profunda com Embolia Pulmonar',
    motivo: 'Formação de coágulo em veia profunda da perna após longos voos de deslocamento somados a microtraumas musculares repetidos.',
    manifestacao: 'Um inchaço persistente na panturrilha evoluiu para falta de ar súbita no aquecimento. A angiotomografia diagnosticou Trombose Venosa Profunda com Embolia Pulmonar, exigindo anticoagulação imediata e afastamento total de esportes de contato.',
    desfechoRecupera: 'O tratamento anticoagulante dissolveu os trombos sem danos permanentes, mas o longo período sem contato físico derrubou seu ritmo de jogo.',
    desfechoEncerra: 'A necessidade de anticoagulação prolongada por risco de recorrência inviabilizou a prática profissional de futebol de contato.',
    afastamentoRecupera: '4 a 6 meses fora'
  },
  {
    nomeReal: 'Rabdomiólise Exertional Severa',
    motivo: 'Ruptura acelerada de fibras musculares provocada por sobrecarga física extrema sob calor intenso e desidratação acumulada.',
    manifestacao: 'Após um treino extenuante, dores musculares incapacitantes e alteração renal levaram à internação de emergência. Os níveis altíssimos de creatina quinase (CK) confirmaram Rabdomiólise Exertional Severa, exigindo hidratação venosa e controle renal em UTI.',
    desfechoRecupera: 'A função renal normalizou totalmente, mas a reconstrução muscular foi lenta e comprometeu boa parte do semestre.',
    desfechoEncerra: 'Episódios recorrentes de lesão muscular severa e sensibilidade metabólica extrema levaram os especialistas a proibir a carga de atleta profissional.',
    afastamentoRecupera: '3 a 4 meses fora'
  },
  {
    nomeReal: 'Pericardite Constritiva',
    motivo: 'Espessamento e cicatrização do pericárdio após processo inflamatório cardíaco resistente ao tratamento convencional.',
    manifestacao: 'Você passou a perder fôlego logo nos primeiros minutos das partidas e sofreu queda abrupta de rendimento aeróbico. O ecocardiograma e a tomografia revelaram Pericardite Constritiva, restringindo o enchimento cardíaco e exigindo tratamento especializado.',
    desfechoRecupera: 'Com terapia anti-inflamatória prolongada e reabilitação cardiopulmonar, você voltou a atuar, mas com queda de explosão e vigor.',
    desfechoEncerra: 'Mesmo após intervenção cirúrgica, a restrição hemodinâmica sob esforço intenso impediu a liberação clínica para o futebol profissional.',
    afastamentoRecupera: '4 a 6 meses fora'
  },
  {
    nomeReal: 'Neuropatia Periférica Autoimune',
    motivo: 'Alteração imunológica rara que comprometeu a condução nervosa nos membros inferiores após estresse físico e quadro inflamatório.',
    manifestacao: 'Perda de equilíbrio, câimbras noturnas severas e dormência nos pés levaram a uma bateria de exames neurológicos. O diagnóstico de Neuropatia Periférica Autoimune exigiu imunoterapia e meses de reprogramação motora.',
    desfechoRecupera: 'A terapia estabilizou os nervos periféricos e você retomou os treinos com bola, porém ainda buscando recuperar a agilidade anterior.',
    desfechoEncerra: 'A redução permanente da propriocepção e da velocidade de condução nervosa tornou inviável competir em alto nível.',
    afastamentoRecupera: '4 a 5 meses fora'
  },
  {
    nomeReal: 'Síndrome Compartimental Crônica',
    motivo: 'Aumento anormal da pressão interna nos compartimentos musculares da perna durante o esforço repetitivo, comprimindo vasos e nervos.',
    manifestacao: 'Dores lancinantes e dormência na panturrilha surgiam sempre após poucos minutos de jogo. A medição de pressão intracompartimental confirmou Síndrome Compartimental Crônica bilateral, exigindo cirurgia de fasciotomia e longa recuperação.',
    desfechoRecupera: 'A fasciotomia aliviou a compressão e permitiu o retorno aos gramados no fim do semestre, mas com perda de ritmo competitivo.',
    desfechoEncerra: 'Complicações cicatriciais e comprometimento neurovascular persistente impediram o retorno seguro aos treinos de alta intensidade.',
    afastamentoRecupera: '3 a 5 meses fora'
  },
  {
    nomeReal: 'Vasculite Sistêmica',
    motivo: 'Inflamação autoimune rara das paredes dos vasos sanguíneos, prejudicando a irrigação muscular e provocando fadiga sistêmica.',
    manifestacao: 'Febre baixa persistente, dores articulares e manchas cutâneas levaram a biópsia e exames reumatológicos. Confirmada a Vasculite Sistêmica, você precisou de corticoterapia e imunossupressores sob acompanhamento hospitalar.',
    desfechoRecupera: 'A doença entrou em remissão clínica e você foi liberado para voltar gradualmente, ainda abaixo do seu nível físico habitual.',
    desfechoEncerra: 'A necessidade de imunossupressão contínua e o risco de novas crises inflamatórias encerraram definitivamente sua trajetória como atleta.',
    afastamentoRecupera: '4 a 6 meses fora'
  }
];

const CATALOGO_ATAQUES_CARDIACOS = [
  {
    nomeReal: 'Cardiomiopatia Hipertrófica Obstrutiva',
    perfil: 'qualquer',
    motivo: 'Espessamento anormal do septo ventricular que obstruiu a saída de sangue do coração e disparou arritmia maligna no pico do esforço.',
    ocorrido: 'Você desabou sozinho no meio-campo durante uma partida oficial após um pique em alta intensidade. O médico de campo e a UTI móvel iniciaram compressões torácicas e acionaram o desfibrilador ainda no gramado.',
    desfechoFatal: 'Apesar das tentativas contínuas de reanimação no gramado e no transporte hospitalar, a parada cardíaca por Cardiomiopatia Hipertrófica Obstrutiva foi irreversível (óbito em campo).',
    desfechoEncerra: 'Reanimado a tempo, você passou pelo implante de cardiodesfibrilador interno (CDI) e recebeu veto médico definitivo para o futebol profissional.',
    desfechoSobrevive: 'Após estabilização em UTI e intervenção cardiológica especializada, voltou meses depois com forte queda física e de teto técnico.'
  },
  {
    nomeReal: 'Síndrome de Brugada',
    perfil: 'jovem',
    motivo: 'Alteração genética nos canais elétricos de sódio do coração que desencadeou taquicardia ventricular polimórfica súbita em jogo.',
    ocorrido: 'Sem choque com adversários, você perdeu a consciência na entrada da área. Companheiros chamaram socorro imediatamente e a equipe médica aplicou desfibrilação no gramado em menos de dois minutos.',
    desfechoFatal: 'O coração não respondeu às manobras avançadas de reanimação após a tempestade elétrica causada pela Síndrome de Brugada, resultando em óbito em campo.',
    desfechoEncerra: 'Reanimado no gramado, você implantou um CDI subcutâneo preventivo e foi impedido pelos protocolos esportivos de seguir atuando profissionalmente.',
    desfechoSobrevive: 'Sobreviveu graças à desfibrilação rápida e passou por ablação cardíaca bem-sucedida, perdendo o resto do semestre e retornando com severa queda física.'
  },
  {
    nomeReal: 'Dissecção Espontânea da Artéria Coronária',
    perfil: 'qualquer',
    motivo: 'Ruptura súbita na camada interna da artéria coronária sob pico de pressão arterial, formando hematoma que interrompeu o fluxo sanguíneo ao miocárdio.',
    ocorrido: 'Sentindo uma dor aguda no peito durante uma jogada de ataque, você levou a mão ao tórax e caiu no gramado. A ambulância entrou em campo imediatamente e realizou remoção urgente para hemodinâmica.',
    desfechoFatal: 'A extensão da Dissecção Espontânea da Artéria Coronária provocou choque cardiogênico fulminante antes da revascularização (óbito).',
    desfechoEncerra: 'A intervenção de emergência salvou sua vida, mas a cicatriz isquêmica e o risco de nova dissecção sob esforço máximo encerraram sua carreira profissional.',
    desfechoSobrevive: 'O atendimento ágil evitou danos fatais, mas a cirurgia e a longa reabilitação cardíaca custaram o semestre e derrubaram sua condição física.'
  },
  {
    nomeReal: 'Fibrilação Ventricular por Displasia Arritmogênica',
    perfil: 'jovem',
    motivo: 'Substituição progressiva de tecido muscular do ventrículo direito por tecido fibroadiposo, gerando curto-circuito elétrico durante esforço intenso.',
    ocorrido: 'No segundo tempo de um jogo decisivo, você caiu desacordado próximo à linha lateral. A equipe de emergência realizou RCP imediata e duas descargas com desfibrilador externo automático diante do estádio em silêncio.',
    desfechoFatal: 'A Fibrilação Ventricular refratária desencadeada pela Displasia Arritmogênica não pôde ser revertida pela equipe médica, levando ao óbito em campo.',
    desfechoEncerra: 'Você foi reanimado com sucesso e recebeu um CDI preventivo. Pela natureza progressiva da displasia sob exercício intenso, os médicos vetaram definitivamente seu retorno.',
    desfechoSobrevive: 'Salvo pela desfibrilação imediata e submetido a tratamento antiarrítmico rigoroso, voltou no semestre seguinte com queda acentuada de ritmo e potencial.'
  },
  {
    nomeReal: 'Infarto Agudo do Miocárdio com Supra de ST',
    perfil: 'veterano',
    motivo: 'Oclusão completa de uma artéria coronária principal por rompimento de placa aterosclerótica durante esforço físico máximo.',
    ocorrido: 'Durante o segundo tempo, você sentiu aperto intenso no peito, tontura e desabou próximo ao círculo central. O protocolo de emergência foi acionado de imediato com oxigênio, monitorização cardíaca e transferência urgente para cateterismo.',
    desfechoFatal: 'O Infarto Agudo do Miocárdio com Supra de ST evoluiu para parada cardiorrespiratória fulminante em campo, sem resposta às manobras de reanimação (óbito).',
    desfechoEncerra: 'A angioplastia de emergência desobstruiu a artéria e salvou sua vida, mas o comprometimento da função ventricular determinou o encerramento imediato da carreira.',
    desfechoSobrevive: 'A angioplastia com stent realizada em tempo recorde preservou o músculo cardíaco, mas você perdeu o resto do semestre e voltou com grande queda física.'
  },
  {
    nomeReal: 'Anomalia Congênita de Artéria Coronária',
    perfil: 'qualquer',
    motivo: 'Trajeto anômalo congênito da artéria coronária esquerda, comprimida entre a aorta e a artéria pulmonar durante taquicardia de esforço.',
    ocorrido: 'Após uma arrancada em velocidade, você perdeu as forças e caiu desacordado na intermediária. Médicos dos dois clubes correram ao gramado, iniciaram massagem cardíaca e estabilizaram seus sinais vitais até a chegada ao hospital.',
    desfechoFatal: 'A isquemia súbita causada pela Anomalia Congênita de Artéria Coronária desencadeou parada cardíaca fatal apesar do socorro imediato em campo.',
    desfechoEncerra: 'Você sobreviveu após reanimação e cirurgia corretiva, mas a junta médica optou por implantar CDI e vetar definitivamente o retorno ao esporte competitivo.',
    desfechoSobrevive: 'Após cirurgia de reimplante coronariano e meses de reabilitação controlada, conseguiu voltar a jogar, porém com forte queda de rendimento e potencial.'
  }
];

const CATALOGO_ASSALTOS = [
  {
    nomeReal: 'Assalto à mão armada com extorsão bancária na saída do CT',
    tituloCurto: 'Emboscada na saída do CT',
    motivo: 'Exposição frequente de carros esportivos, relógios de luxo e horários de rotina nas redes sociais permitiu que uma quadrilha monitorasse seus trajetos diários.',
    ocorrido: 'Ao deixar o centro de treinamento sem blindagem, seu veículo foi cercado por dois carros em um semáforo. Sob ameaça, os criminosos levaram seus pertences, acessaram seus aplicativos bancários e esvaziaram suas contas e aplicações.'
  },
  {
    nomeReal: 'Invasão residencial com roubo qualificado após vazamento interno',
    tituloCurto: 'Invasão residencial planejada',
    motivo: 'Um ex-funcionário dispensado meses antes vazou o endereço da residência, detalhes do sistema de câmeras e a agenda de viagens do clube para uma quadrilha especializada.',
    ocorrido: 'Os assaltantes renderam a vigilância e invadiram sua casa durante a madrugada, levando cofres, documentos, joias e forçando transferências que liquidaram todo o seu patrimônio.'
  },
  {
    nomeReal: 'Emboscada armada após divulgação de bônus milionário',
    tituloCurto: 'Emboscada após premiação na imprensa',
    motivo: 'A ampla divulgação na imprensa dos valores de luvas e bônus recém-recebidos atraiu criminosos que passaram a rastrear seus deslocamentos em dias de folga.',
    ocorrido: 'Você foi interceptado ao estacionar após um jantar em família. A quadrilha utilizou coação e acessos remotos para limpar contas, carteiras de investimento e bens de alto valor.'
  },
  {
    nomeReal: 'Invasão domiciliar durante pré-temporada com fraude digital (SIM swap)',
    tituloCurto: 'Invasão na viagem e fraude digital',
    motivo: 'Postagens em tempo real confirmando a viagem da delegação foram combinadas com clonagem do chip telefônico para burlar a autenticação de dois fatores dos bancos.',
    ocorrido: 'Enquanto você concentrava com o elenco fora da cidade, criminosos invadiram o imóvel e, simultaneamente, tomaram controle dos seus bancos digitais e corretoras, zerando toda a sua reserva.'
  },
  {
    nomeReal: 'Sequestro-relâmpago com esvaziamento patrimonial',
    tituloCurto: 'Sequestro-relâmpago e perda total',
    motivo: 'A rotina previsível em horários noturnos sem equipe de segurança particular facilitou a abordagem coordenada por criminosos que acompanhavam sua movimentação financeira.',
    ocorrido: 'Abordado ao sair de uma clínica particular, você foi mantido sob mira por horas enquanto comparsas realizavam transferências em cascata e tomavam posse dos seus bens.'
  }
];

const CATALOGO_SEQUESTROS = [
  {
    nomeReal: 'Extorsão mediante sequestro após repercussão de contrato',
    tituloCurto: 'Repercussão de contrato milionário',
    motivo: 'A forte repercussão midiática dos valores do seu contrato e premiações colocou você e sua família no radar de uma quadrilha especializada em sequestros.',
    ocorrido: 'Você foi rendido ao sair de um compromisso particular e levado para um cativeiro fora da cidade. Após dias de negociação tensa com família e representantes, foi libertado mediante pagamento de um resgate pesado.'
  },
  {
    nomeReal: 'Sequestro em abordagem sem escolta na cidade natal',
    tituloCurto: 'Abordagem sem escolta na cidade natal',
    motivo: 'Durante uma visita de folga à cidade natal sem escolta nem deslocamento discreto, informações sobre seu paradeiro circularam rapidamente até chegar a criminosos locais.',
    ocorrido: 'Cercado em uma via pouco movimentada, você ficou em poder dos sequestradores por quase uma semana até que sua família liquidasse recursos e bens para quitar o resgate exigido.'
  },
  {
    nomeReal: 'Sequestro por emboscada de falso patrocinador',
    tituloCurto: 'Golpe de falso patrocinador e cativeiro',
    motivo: 'Criminosos se passaram por executivos de uma marca internacional e falsos empresários para atrair você a uma reunião privada fora das dependências do clube.',
    ocorrido: 'O encontro comercial era uma armadilha armada. Mantido em cativeiro sob ameaça constante, você só foi solto depois que seus representantes transferiram a maior parte do seu patrimônio como resgate.'
  },
  {
    nomeReal: 'Sequestro direcionado após vazamento de liquidez financeira',
    tituloCurto: 'Vazamento de liquidez financeira',
    motivo: 'Um intermediário com acesso a planilhas financeiras vazou informações detalhadas sobre sua liquidez imediata e bens fáceis de converter em dinheiro.',
    ocorrido: 'Sabendo exatamente quanto exigir, os sequestradores interceptaram seu carro no retorno de um evento e impuseram prazo curto para o pagamento do resgate antes de liberar você.'
  },
  {
    nomeReal: 'Extorsão mediante sequestro com monitoramento de rotina familiar',
    tituloCurto: 'Monitoramento da rotina familiar',
    motivo: 'A ausência de protocolos de segurança privada e o compartilhamento aberto de localizações por pessoas próximas permitiram que a quadrilha mapeasse seus horários e locais habituais.',
    ocorrido: 'Capturado ao chegar a um condomínio aberto, você viveu dias de pânico no cativeiro até a conclusão das negociações e a liberação mediante pagamento pesado de resgate.'
  }
];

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

// ---------- ajudantes de simulação ----------
const criarTotais = () => ({ jogos: 0, gols: 0, ass: 0, des: 0, def: 0, sg: 0, sofridos: 0, total: 0 });
function somarComps(lista) {
  const t = criarTotais();
  lista.forEach(l => { for (const k in t) t[k] += l[k] || 0; });
  return t;
}
function calcularNota(t, nivelLiga, efFin) {
  if (!t.jogos) return 0;
  const j = E.j, pp = POSICOES[j.pos], super99 = ehSuper99(j);
  const esperado = Math.max(2, t.jogos * (pp.g + pp.a));
  const bonus = ehGoleiro()
    ? limitar((t.sg / t.jogos - 0.32) * 1.1, -0.35, super99 ? 0.85 : 0.4)
    : limitar(((t.gols + t.ass) / esperado - 1) * 0.3, -0.35, super99 ? 1.0 : 0.55);
  const extra99 = super99 ? 1.15 : 0;
  return limitar(6.55 + (j.ovr - nivelLiga) * 0.035 + bonus + extra99 + j.forma * 0.25 + ((E.mod.rende || 0) + efFin.rende) * 0.7 + normal(0, 0.12), super99 ? 8.3 : 5.2, super99 ? 9.9 : 9.4);
}
function jogarCompeticao(ctx, nome, jogos, nivel, fase, extra = 0, perdeuPara = null) {
  const { j, c, p, disponivel, efFin } = ctx;
  const super99 = ehSuper99(j);
  const pc = limitar(p + extra, 0, super99 ? 0.99 : 0.98) * disponivel;
  const n = jogos > 0 ? binomial(jogos, pc) : 0;
  const min = super99 ? Math.max(0.96, 0.42 + 0.58 * p) : (0.42 + 0.58 * p);
  const calibreBase = Math.exp(limitar(j.ovr - nivel, -20, super99 ? 26 : 16) / 24) * Math.exp(limitar(c.f - nivel, -14, 14) / 40) * Math.exp(j.forma * 0.22 + normal(0, 0.13) + (E.mod.rende || 0) + efFin.rende + (E.rep.vest - 50) * 0.0015);
  const calibre = super99 ? Math.min(3.65, Math.max(2.35, calibreBase * 1.55)) : Math.min(2.05, calibreBase);
  const foco = j.foco === 'decisao' ? 1.14 : 1;
  const pp = POSICOES[j.pos];
  const l = { nome, fase, total: jogos, jogos: n, gols: poisson(n * pp.g * min * calibre * foco), ass: poisson(n * pp.a * min * calibre * foco), des: 0, def: 0, sg: 0, sofridos: 0 };
  if (perdeuPara) l.perdeuPara = perdeuPara;
  if (ehGoleiro()) {
    for (let i = 0; i < n; i++) {
      const taxaGol = 1.2 * Math.exp((nivel - c.f) / 16) * Math.exp((nivel - j.ovr) / 26) / foco / (super99 ? 2.35 : 1);
      const s = poisson(taxaGol);
      l.sofridos += s; if (!s) l.sg++;
      l.def += poisson(2.9 * Math.exp((nivel - c.f) / 26) * Math.exp((j.ovr - nivel) / 60) * foco * (super99 ? 1.55 : 1));
    }
  } else {
    l.des = poisson(n * pp.d * min * Math.exp((j.ovr - nivel) / 45) * (super99 ? 1.35 : 1));
    if (['ZAG', 'LD', 'LE', 'VOL'].includes(j.pos)) l.sg = binomial(n, limitar(0.32 * Math.exp((c.f - nivel) / 22) * (super99 ? 1.55 : 1), 0.05, super99 ? 0.82 : 0.62));
  }
  return l;
}
function mesclarComp(c1, c2, total, fase, perdeuPara = null) {
  const m = {
    nome: c2.nome,
    fase,
    total,
    jogos: (c1?.jogos || 0) + (c2?.jogos || 0),
    gols: (c1?.gols || 0) + (c2?.gols || 0),
    ass: (c1?.ass || 0) + (c2?.ass || 0),
    des: (c1?.des || 0) + (c2?.des || 0),
    def: (c1?.def || 0) + (c2?.def || 0),
    sg: (c1?.sg || 0) + (c2?.sg || 0),
    sofridos: (c1?.sofridos || 0) + (c2?.sofridos || 0)
  };
  if (perdeuPara) m.perdeuPara = perdeuPara;
  return m;
}
function rolarLesaoSemestre(j, efFin) {
  const riscoLesao = limitar((0.2 + j.lesao + efFin.lesao + (j.idade > 31 ? 0.1 : 0) + (j.foco === 'fisico' ? -0.1 : j.foco === 'tecnica' ? 0.02 : 0)) * 0.55, 0.02, 0.4);
  if (rnd() >= riscoLesao) return { lesao: null, disponivel: 1 };
  const meses = rnd() < 0.72 ? 1 : rnd() < 0.75 ? 2 + Math.floor(rnd() * 2) : 4 + Math.floor(rnd() * 2);
  const disponivel = Math.max(0.05, 1 - meses / 5);
  const lesao = `${meses >= 4 ? 'Ruptura de ligamento' : meses >= 2 ? 'Lesão no joelho' : sorteia(['Lesão muscular', 'Entorse no tornozelo', 'Lesão na coxa'])}: ${meses} ${meses === 1 ? 'mês' : 'meses'} fora`;
  return { lesao, disponivel };
}
const limparComp = l => { const { _tipo, ...resto } = l; return resto; };

// ---------- temporada (meia em meia temporada) ----------
function simularTemporada() {
  garantirFinancas();
  garantirEstado();
  if ((E.metade || 1) === 1) return simularPrimeiraMetade();
  return simularSegundaMetade();
}

function simularPrimeiraMetade() {
  const j = E.j, c = meuClube(), pais = PAISES[c.pais], liga = ligaDe(c), conf = CONTINENTAIS[pais.conf];
  const efFin = efeitosFinanceiros();
  const ovrAntes = ovr(), titulosAntes = E.titulos.length;
  const p = chanceDeJogar();

  let { lesao, disponivel } = rolarLesaoSemestre(j, efFin);
  if (E.mod.fora) disponivel *= 1 - Math.min(0.95, E.mod.fora);

  const imprevistos = [];
  let encerradoPor = E.fimMotivo || null;
  if (encerradoPor) {
    disponivel = Math.min(disponivel, 0.25);
  } else {
    const imp = sortearImprevisto(1);
    if (imp.imprevisto) {
      imprevistos.push(imp.imprevisto);
      disponivel *= imp.multDisp;
    }
    encerradoPor = imp.encerradoPor;
  }

  for (const x of Object.values(E.clubes)) x.fs = x.f + normal(0, 1.5);
  const peso = ehSuper99(j)
    ? limitar(6.8 + Math.max(0, (99 - c.f) * 0.38), 6.8, 13.5) * p * disponivel
    : limitar((j.ovr - c.f) * 0.28, -1.2, 4) * p * disponivel;
  c.fs += peso + (E.mod.clube || 0) + (E.rep.vest - 50) * 0.014;

  const ctx = { j, c, p, disponivel, efFin };
  const timesLiga = Object.values(E.clubes).filter(x => x.pais === c.pais && x.div === c.div);
  const nivelLiga = soma(timesLiga, x => x.f) / liga.clubes.length;
  const compsSem1 = [];
  const ganhou = (nome, forma, l) => { if (l.jogos > 0) titulo(nome, forma, false); else l.fase = 'Campeão (sem jogar)'; };

  // Estadual (resolvido na 1ª metade no Brasil)
  let estadual = null;
  if (c.pais === 'BRA' && ESTADUAIS[c.uf]) {
    const rivaisReais = Object.values(E.clubes).filter(x => x.pais === 'BRA' && x.uf === c.uf);
    const rivais = [...rivaisReais];
    while (rivais.length < 4) rivais.push({ id: 'x' + rivais.length, fs: 57 + normal(0, 2) });
    const mmEst = mataMata(rivais, 4), r = mmEst.parou[c.id];
    const fase = r ? nomeFase(r.restavam) : '1ª fase';
    const advEst = adversarioMataMata(mmEst, c.id, rivaisReais, RIVAIS_ESTADUAL_EXTRA[c.uf]);
    const lEst = jogarCompeticao(ctx, ESTADUAIS[c.uf], 8 + (r ? r.rodadas * 2 : 0), nivelLiga - 4, fase, 0.12, advEst?.nome);
    if (r?.restavam === 1) ganhou(ESTADUAIS[c.uf], 'copa', lEst);
    lEst._tipo = 'estadual';
    compsSem1.push(lEst);
    estadual = {
      nome: ESTADUAIS[c.uf],
      ganho: r?.restavam === 1,
      pos: r ? r.restavam : null,
      fase: lEst.fase,
      elimPor: r?.restavam === 1 ? null : (advEst?.nome || null)
    };
  }

  // Parcial da liga (1º turno / ~50% dos jogos)
  const jogosLiga1 = Math.floor(liga.jogos / 2);
  const tab1 = simularLiga(timesLiga, jogosLiga1);
  const pos1 = tab1.findIndex(l => l.id === c.id) + 1;
  const estadoLiga = {
    pos: pos1,
    total: tab1.length,
    pts: tab1[pos1 - 1]?.pts || 0,
    lider: clube(tab1[0].id).nome,
    liga: liga.nome
  };
  const lLiga1 = jogarCompeticao(ctx, liga.nome, jogosLiga1, nivelLiga, `${pos1}º lugar (1º turno)`);
  lLiga1._tipo = 'liga';
  compsSem1.push(lLiga1);

  // Copa nacional (fase inicial no 1º semestre)
  const jogosCopa1 = 1;
  const lCopa1 = jogarCompeticao(ctx, pais.copa, jogosCopa1, nivelLiga, 'Em andamento', 0.1);
  lCopa1._tipo = 'copa';
  compsSem1.push(lCopa1);

  // Continental (primeira metade da fase de grupos, se o clube disputar)
  let jogosConti1 = 0;
  const contiNivel1 = E.conti[c.id] || null;
  if (contiNivel1 && conf[contiNivel1]) {
    jogosConti1 = 3;
    const lConti1 = jogarCompeticao(ctx, conf[contiNivel1], jogosConti1, nivelLiga + 2, 'Fase de grupos');
    lConti1._tipo = 'conti';
    compsSem1.push(lConti1);
  }

  const t1 = somarComps(compsSem1);
  const nota1 = +calcularNota(t1, nivelLiga, efFin).toFixed(2);

  // Encerramento imediato de carreira ainda no 1º semestre
  if (encerradoPor) {
    if (encerradoPor.tipo === 'banido') E.banido = true;
    const balanco = processarFinancasAnuais(titulosAntes, efFin, E.contrato.sal, 6);
    const selInfo = selecaoJogador();
    const ehAnoCopa1 = E.ano % 4 === 2;
    const copaCampeao1 = ehAnoCopa1 ? montarObjCampeaoCopa(sortearCampeaoCopaMundo(selInfo.id), false) : null;
    if (ehAnoCopa1 && copaCampeao1) registrarCampeaoCopaHistorico(E.ano, copaCampeao1);
    const selVazia = {
      selecaoId: selInfo.id, selecaoNome: selInfo.nome, selecaoConf: selInfo.conf, bandeira: selInfo.bandeira,
      torneios: [], jogos: 0, gols: 0, ass: 0, convocado: false, base: false,
      bolaDeOuro: null, bolaDeOuroPosicao: null, bolaDeOuroVencedor: null, bolaDeOuroTop3: [],
      copaMundoAno: ehAnoCopa1, copaCampeao: copaCampeao1
    };
    const impFatal = imprevistos.find(im => im.fatal) || ((encerradoPor.falecido || encerradoPor.fatal) ? encerradoPor : null);
    const reg = {
      ano: E.ano, idade: j.idade, clube: c.nome, c1: c.c1, c2: c.c2, pais: c.pais, nacionalidade: selInfo.id, liga: liga.nome, emprestimo: !!E.dono,
      pos: pos1, status: situacaoNoElenco(t1.total ? t1.jogos / t1.total / Math.max(0.05, disponivel) : 0, j.ovr - c.f),
      comps: compsSem1.map(limparComp), t: t1, nota: nota1, lesao, sel: selVazia, sal: E.contrato.sal,
      bolaDeOuroPosicao: null, copaMundoAno: ehAnoCopa1, copaCampeao: copaCampeao1,
      ovrAntes, ovr: ovr(), titulos: E.titulos.slice(titulosAntes), mov: null, financas: balanco,
      tabela: tab1.map(l => ({ n: clube(l.id).nome, p: l.pts, eu: l.id === c.id })),
      jogosTabela: jogosLiga1,
      parcialSem1: { jogos: t1.jogos, gols: t1.gols, ass: t1.ass, nota: nota1, clube: c.id, clubeNome: c.nome },
      clubeMeio: null,
      imprevistos,
      encerradoPor,
      motivoFim: encerradoPor,
      imprevistoFatal: impFatal
    };
    E.fimMotivo = encerradoPor;
    E.motivoFim = encerradoPor;
    E.encerradoPor = encerradoPor;
    if (impFatal) E.imprevistoFatal = impFatal;
    E.parcial = null;
    E.metade = 1;
    E.hist.push(reg);
    E.fase = 'resultado';
    salvarEstado();
    return reg;
  }

  E.parcial = {
    clube: c.id,
    clubeNome: c.nome,
    dono: E.dono || null,
    salSem1: E.contrato.sal,
    jogos: t1.jogos,
    gols: t1.gols,
    ass: t1.ass,
    nota: nota1,
    disp: +disponivel.toFixed(2),
    estadoLiga,
    estadual,
    comps: compsSem1,
    imprevistos,
    pediuSaida: false,
    saidaMsg: null,
    transferido: false,
    clubeNovo: null,
    clubeNovoNome: null,
    salSem2: null,
    encerradoPor: null,
    ovrAntes,
    titulosAntes,
    lesao,
    statsSem1: t1,
    jogouSem1: p * disponivel,
    paisSem1: c.pais,
    divSem1: c.div,
    ligaSem1: liga.nome,
    ligaJogos1: jogosLiga1,
    copaJogos1: jogosCopa1,
    contiJogos1: jogosConti1,
    contiNivel1
  };

  gerarMercadoMeio(false);
  E.fase = 'meio';
  salvarEstado();
  return E.parcial;
}

function simularSegundaMetade() {
  const j = E.j, c = meuClube(), pais = PAISES[c.pais], liga = ligaDe(c), conf = CONTINENTAIS[pais.conf];
  const efFin = efeitosFinanceiros();
  const parcial = E.parcial;
  const ovrAntes = parcial ? parcial.ovrAntes : ovr();
  const titulosAntes = parcial ? parcial.titulosAntes : E.titulos.length;
  const transferido = !!(parcial && parcial.transferido && parcial.clube !== c.id);
  const p = chanceDeJogar();

  let { lesao: lesao2, disponivel } = rolarLesaoSemestre(j, efFin);
  if (E.mod.fora) disponivel *= 1 - Math.min(0.95, E.mod.fora);

  const imprevistosSem2 = [];
  let encerradoPor = E.fimMotivo || null;
  if (encerradoPor) {
    disponivel = Math.min(disponivel, 0.25);
  } else {
    const imp = sortearImprevisto(2);
    if (imp.imprevisto) {
      imprevistosSem2.push(imp.imprevisto);
      disponivel *= imp.multDisp;
    }
    encerradoPor = imp.encerradoPor;
  }

  for (const x of Object.values(E.clubes)) x.fs = x.f + normal(0, 1.5);
  const peso = ehSuper99(j)
    ? limitar(6.8 + Math.max(0, (99 - c.f) * 0.38), 6.8, 13.5) * p * disponivel
    : limitar((j.ovr - c.f) * 0.28, -1.2, 4) * p * disponivel;
  c.fs += peso + (E.mod.clube || 0) + (E.rep.vest - 50) * 0.014;

  const ctx = { j, c, p, disponivel, efFin };
  const nivelLiga = soma(Object.values(E.clubes).filter(x => x.pais === c.pais && x.div === c.div), x => x.f) / liga.clubes.length;
  const compsSem1 = parcial?.comps || [];
  const estComp1 = compsSem1.find(x => x._tipo === 'estadual') || null;
  const ligaComp1 = compsSem1.find(x => x._tipo === 'liga') || null;
  const copaComp1 = compsSem1.find(x => x._tipo === 'copa') || null;
  const contiComp1 = compsSem1.find(x => x._tipo === 'conti') || null;

  const compsSem2Raw = [];
  const compsFinal = [];
  if (estComp1) compsFinal.push(limparComp(estComp1));
  if (transferido) {
    if (ligaComp1) compsFinal.push({ ...limparComp(ligaComp1), nome: `${parcial.ligaSem1} (${parcial.clubeNome})`, fase: '1º semestre' });
    if (copaComp1 && copaComp1.jogos > 0) compsFinal.push({ ...limparComp(copaComp1), nome: `${copaComp1.nome} (${parcial.clubeNome})`, fase: '1º semestre' });
    if (contiComp1 && contiComp1.jogos > 0) compsFinal.push({ ...limparComp(contiComp1), nome: `${contiComp1.nome} (${parcial.clubeNome})`, fase: '1º semestre' });
  }

  const jogarSem2 = (nome, jogos, nivel, fase, extra = 0, perdeuPara = null) => {
    const l = jogarCompeticao(ctx, nome, jogos, nivel, fase, extra, perdeuPara);
    compsSem2Raw.push(l);
    return l;
  };
  const ganhou = (nome, forma, l) => { if (l.jogos > 0) titulo(nome, forma, false); else l.fase = 'Campeão (sem jogar)'; };

  // Registro de campeões do ano (ligas, copas, continentais, mundiais) para reputação e histórico 3 anos
  const titulosClubesAno = []; // { id, nome, tipo, pesoRep }
  const registrarCamp = (clubeId, nomeTorneio, tipo, pesoRep) => {
    if (clubeId && E.clubes[clubeId]) titulosClubesAno.push({ id: clubeId, nome: nomeTorneio, tipo, pesoRep });
  };

  // ligas do mundo todo (tabela completa da temporada)
  const tabelas = {};
  for (const pp in PAISES) PAISES[pp].ligas.forEach((lg, div) => {
    const tab = simularLiga(Object.values(E.clubes).filter(x => x.pais === pp && x.div === div), lg.jogos);
    tabelas[pp + div] = tab;
    if (tab[0]) registrarCamp(tab[0].id, lg.nome, 'liga', div === 0 ? 5 : 3);
  });
  const tabela = tabelas[c.pais + c.div], pos = tabela.findIndex(l => l.id === c.id) + 1;
  const faseLigaFinal = pos === 1 ? 'Campeão' : pos + 'º lugar';
  const jogosLiga2 = !transferido && parcial
    ? Math.max(1, liga.jogos - (parcial.ligaJogos1 || Math.floor(liga.jogos / 2)))
    : Math.ceil(liga.jogos / 2);
  const lLiga2 = jogarSem2(liga.nome, jogosLiga2, nivelLiga, faseLigaFinal);
  const lLigaFinal = (!transferido && ligaComp1)
    ? mesclarComp(ligaComp1, lLiga2, liga.jogos, faseLigaFinal)
    : lLiga2;
  compsFinal.push(lLigaFinal);
  if (pos === 1) ganhou(liga.nome, 'liga', lLigaFinal);

  // copas nacionais de todos os países (para reputação dinâmica global) + campanha do jogador
  let copa = null;
  for (const pp in PAISES) {
    const clubesPais = Object.values(E.clubes).filter(x => x.pais === pp);
    const resCopa = mataMata(clubesPais, 6);
    registrarCamp(resCopa.campeao, PAISES[pp].copa, 'copa', 3);
    if (pp === c.pais) copa = resCopa;
  }
  const doPais = Object.values(E.clubes).filter(x => x.pais === c.pais);
  const rc = copa.parou[c.id];
  const advCopa = adversarioMataMata(copa, c.id, doPais);
  const totalCopa = rc ? rc.rodadas + 1 : 1;
  const faseCopa = rc ? nomeFase(rc.restavam) : '1ª fase';
  const jogosCopa2 = !transferido && parcial
    ? Math.max(0, totalCopa - (parcial.copaJogos1 || 0))
    : Math.max(1, Math.ceil(totalCopa / 2));
  const lCopa2 = jogarSem2(pais.copa, jogosCopa2, nivelLiga, faseCopa, 0.1, advCopa?.nome);
  const lCopaFinal = (!transferido && copaComp1)
    ? mesclarComp(copaComp1, lCopa2, totalCopa, faseCopa, advCopa?.nome)
    : lCopa2;
  compsFinal.push(lCopaFinal);
  if (rc?.restavam === 1) ganhou(pais.copa, 'copa', lCopaFinal);

  // supercopa nacional: campeão da liga contra o da copa
  if (c.div === 0 && (pos === 1 || copa.campeao === c.id)) {
    const rival = pos === 1 && copa.campeao !== c.id ? clube(copa.campeao) : clube(tabelas[c.pais + 0][pos === 1 ? 1 : 0].id);
    const venceu = rnd() < logistica((c.fs - rival.fs) / 6);
    const l = jogarSem2(pais.supercopa, 1, nivelLiga, venceu ? 'Campeão' : 'Vice', 0, venceu ? null : rival.nome);
    compsFinal.push(l);
    if (venceu) ganhou(pais.supercopa, 'escudo', l);
  }

  // continentais
  const camp = {};
  let craqueConti = null;
  for (const cf in CONTINENTAIS) for (const nivel of ['A', 'B', 'C']) {
    const cc = CONTINENTAIS[cf]; if (!cc[nivel]) continue;
    const times = Object.keys(E.conti).filter(id => E.conti[id] === nivel && PAISES[clube(id).pais].conf === cf).map(clube);
    if (nivel === 'A') EXTRAS[cf].forEach((t, i) => times.push({ id: cf + i, nome: t.split('|')[0], fs: +t.split('|')[1] + normal(0, 1.5) }));
    const r = mataMata(times, 5.5);
    camp[cf + nivel] = times.find(t => t.id === r.campeao);
    registrarCamp(r.campeao, cc[nivel], 'continental', nivel === 'A' ? 7 : nivel === 'B' ? 5 : 4);
    if (E.conti[c.id] === nivel && cf === pais.conf) {
      const x = r.parou[c.id] || { restavam: 32, rodadas: 0 };
      const nv = soma(times, t => t.fs) / times.length;
      const advConti = adversarioMataMata(r, c.id, times);
      const totalConti = 6 + Math.max(0, x.rodadas - 1) * 2;
      const mesmoConti = !transferido && parcial && parcial.contiNivel1 === nivel && contiComp1;
      const jogosConti2 = mesmoConti
        ? Math.max(0, totalConti - (parcial.contiJogos1 || 0))
        : Math.max(1, Math.ceil(totalConti / 2));
      const lConti2 = jogarSem2(cc[nivel], jogosConti2, nv, nomeFase(x.restavam), 0, advConti?.nome);
      const lContiFinal = mesmoConti
        ? mesclarComp(contiComp1, lConti2, totalConti, nomeFase(x.restavam), advConti?.nome)
        : lConti2;
      compsFinal.push(lContiFinal);
      if (x.restavam === 1) { ganhou(cc[nivel], nivel === 'A' ? 'continental' : 'copa', lContiFinal); if (nivel === 'A') craqueConti = lContiFinal; }
      if (nivel === 'A' && !ehGoleiro() && lContiFinal.gols >= Math.max(6, normal(10.5, 1.8))) titulo(`Artilheiro da ${cc.A}`, 'chuteira', true);
    }
  }
  const venceuA = camp[pais.conf + 'A']?.id === c.id, venceuB = camp[pais.conf + 'B']?.id === c.id;
  if (conf.S && (venceuA || venceuB)) {
    const rival = camp[pais.conf + (venceuA ? 'B' : 'A')], v = rnd() < logistica((c.fs - rival.fs) / 6);
    const l = jogarSem2(conf.S, pais.conf === 'UEFA' ? 1 : 2, nivelLiga + 4, v ? 'Campeão' : 'Vice', 0, v ? null : rival?.nome);
    compsFinal.push(l);
    if (v) ganhou(conf.S, 'escudo', l);
  }
  // Copa Intercontinental (simulada todos os anos para registrar campeão mundial no histórico)
  const timesInter = ['UEFA', 'CONMEBOL', 'CONCACAF', 'AFC'].map(k => camp[k + 'A']).filter(Boolean);
  const mmInter = timesInter.length >= 2 ? mataMata(timesInter, 6) : null;
  if (mmInter) registrarCamp(mmInter.campeao, 'Copa Intercontinental', 'mundial', 6);
  if (venceuA && mmInter && mmInter.parou[c.id]) {
    const r = mmInter.parou[c.id];
    const advInter = adversarioMataMata(mmInter, c.id, timesInter);
    const l = jogarSem2('Copa Intercontinental', r.rodadas, 80, nomeFase(r.restavam), 0, advInter?.nome);
    compsFinal.push(l);
    if (r.restavam === 1) ganhou('Copa Intercontinental', 'mundial', l);
  }
  if (E.ano % 4 === 1) { // Copa do Mundo de Clubes: 2029, 2033...
    const cota = { UEFA: 14, CONMEBOL: 8, CONCACAF: 5, AFC: 5 };
    const times = Object.keys(cota).flatMap(k => Object.values(E.clubes).filter(x => PAISES[x.pais].conf === k && x.div === 0).sort((a, b) => b.f - a.f).slice(0, cota[k]));
    const mmMundial = mataMata(times, 5.5), r = mmMundial.parou[c.id];
    registrarCamp(mmMundial.campeao, 'Copa do Mundo de Clubes', 'mundial', 8);
    if (r) {
      const advMundial = adversarioMataMata(mmMundial, c.id, times);
      const l = jogarSem2('Copa do Mundo de Clubes', 3 + r.rodadas - 1, 80, nomeFase(r.restavam), 0, advMundial?.nome);
      compsFinal.push(l);
      if (r.restavam === 1) ganhou('Copa do Mundo de Clubes', 'mundial', l);
    }
  }

  // Consolidação da temporada inteira (sem1 + sem2)
  const t2 = somarComps(compsSem2Raw);
  const nota2 = calcularNota(t2, nivelLiga, efFin);
  const t = somarComps(compsFinal);
  const j1 = parcial?.jogos || 0, n1 = parcial?.nota || 0, j2 = t2.jogos;
  let nota = 0;
  if (j1 + j2 > 0) {
    if (j1 > 0 && j2 > 0) nota = (n1 * j1 + nota2 * j2) / (j1 + j2);
    else nota = j2 > 0 ? nota2 : n1;
  }

  const lLigaPremios = (transferido && parcial && parcial.paisSem1 === c.pais && parcial.divSem1 === c.div && ligaComp1)
    ? mesclarComp(ligaComp1, lLiga2, liga.jogos, faseLigaFinal)
    : lLigaFinal;

  premiosIndividuais({ c, liga, pais, conf, lLiga: lLigaPremios, t, nota, pos, craqueConti, venceuA, nivelLiga });
  const sel = simularSelecao(nota, t, titulosClubesAno);

  const salMensalEfetivo = (parcial && parcial.transferido && parcial.salSem1 != null)
    ? Math.round((parcial.salSem1 + E.contrato.sal) / 2)
    : E.contrato.sal;
  const balanco = processarFinancasAnuais(titulosAntes, efFin, salMensalEfetivo, 12);

  const lesaoTotal = [parcial?.lesao, lesao2].filter(Boolean).join(' · ') || null;
  const dispMedia = parcial ? Math.max(0.05, (parcial.disp + disponivel) / 2) : Math.max(0.05, disponivel);
  const imprevistosTodos = [...(parcial?.imprevistos || []), ...imprevistosSem2];

  const impFatal = imprevistosTodos.find(im => im.fatal) || ((encerradoPor?.falecido || encerradoPor?.fatal) ? encerradoPor : null);

  const reg = {
    ano: E.ano, idade: j.idade, clube: c.nome, c1: c.c1, c2: c.c2, pais: c.pais, nacionalidade: nacionalidadeJogador(), liga: liga.nome, emprestimo: !!E.dono,
    pos, status: situacaoNoElenco(t.total ? t.jogos / t.total / dispMedia : 0, j.ovr - c.f),
    comps: compsFinal, t, nota: +nota.toFixed(2), lesao: lesaoTotal, sel, sal: salMensalEfetivo,
    bolaDeOuroPosicao: sel.bolaDeOuroPosicao ?? null,
    bolaDeOuroPosicaoSemVies: sel.bolaDeOuroPosicaoSemVies ?? null,
    copaMundoAno: !!sel.copaMundoAno,
    copaCampeao: sel.copaCampeao || null,
    ovrAntes, titulos: E.titulos.slice(titulosAntes), mov: null, financas: balanco,
    tabela: tabela.map(l => ({ n: clube(l.id).nome, p: l.pts, eu: l.id === c.id })),
    parcialSem1: parcial ? { jogos: parcial.jogos, gols: parcial.gols, ass: parcial.ass, nota: parcial.nota, clube: parcial.clube, clubeNome: parcial.clubeNome } : null,
    clubeMeio: (parcial && parcial.transferido) ? { de: parcial.clube, deNome: parcial.clubeNome, para: c.id, paraNome: c.nome } : null,
    imprevistos: imprevistosTodos,
    encerradoPor: encerradoPor || null,
    motivoFim: encerradoPor || null,
    imprevistoFatal: impFatal
  };

  mudarReputacao(reg, nota);
  investigar(reg);
  if (E.banido || encerradoPor?.tipo === 'banido') {
    E.banido = true;
    const fimBan = encerradoPor || E.fimMotivo || {
      tipo: 'banido',
      titulo: 'Banido do futebol',
      nomeReal: 'Banimento definitivo por fraude esportiva',
      motivo: 'Envolvimento comprovado em esquemas irregulares investigados pela entidade esportiva.',
      desfecho: 'Banimento permanente do futebol profissional.',
      texto: 'A investigação comprovou seu envolvimento em esquemas fora das regras. Você foi banido definitivamente do futebol.',
      descricao: 'A investigação comprovou seu envolvimento em esquemas fora das regras. Você foi banido definitivamente do futebol.',
      falecido: false,
      fatal: false,
      encerraCarreira: true
    };
    E.fimMotivo = fimBan;
    E.motivoFim = fimBan;
    E.encerradoPor = fimBan;
    reg.encerradoPor = fimBan;
    reg.motivoFim = fimBan;
  } else if (encerradoPor) {
    E.fimMotivo = encerradoPor;
    E.motivoFim = encerradoPor;
    E.encerradoPor = encerradoPor;
    if (impFatal) E.imprevistoFatal = impFatal;
  }

  if (encerradoPor) {
    reg.ovr = ovr();
    reg.mov = moverDivisoes(tabelas, c.id, titulosClubesAno);
    E.parcial = null;
    E.metade = 1;
    E.hist.push(reg);
    E.mod = { ...E.proxMod };
    E.proxMod = {};
  } else {
    const jogouAno = parcial ? (parcial.jogouSem1 + p * disponivel) / 2 : p * disponivel;
    evoluir(jogouAno, nota);
    reg.ovr = ovr();
    reg.mov = moverDivisoes(tabelas, c.id, titulosClubesAno);
    definirVagasContinentais(tabelas);
    // campeões da copa e do continente garantem vaga no torneio principal
    if (copa.campeao === c.id || venceuA) E.conti[c.id] = 'A';
    else if (venceuB && E.conti[c.id] !== 'A') E.conti[c.id] = 'A';

    E.parcial = null;
    E.metade = 1;
    E.hist.push(reg);
    fecharAno(reg);
  }
  E.fase = 'resultado';
  salvarEstado();
  return reg;
}

function titulo(nome, forma, individual, onde) {
  E.titulos.push({ ano: E.ano, nome, forma, ind: individual, onde: onde || (individual ? '' : meuClube().nome) });
}

// ---------- prêmios individuais ----------
function premiosIndividuais({ c, liga, pais, conf, lLiga, t, nota, pos, craqueConti, venceuA, nivelLiga }) {
  const j = E.j, br = c.pais === 'BRA', elite = c.div === 0, g = ehGoleiro();
  const frequente = lLiga.jogos >= liga.jogos * 0.55;

  let artilheiro = false;
  if (!g && lLiga.gols >= Math.max(8, normal(liga.artilheiro, 2.8))) { artilheiro = true; titulo(`Artilheiro: ${liga.nome}`, 'chuteira', true); }
  if (!g && elite && lLiga.ass >= Math.max(8, normal(14, 1.8))) titulo(`Líder de assistências: ${liga.nome}`, 'placa', true);
  if (g && elite && frequente && lLiga.sg >= Math.max(10, normal(liga.jogos * 0.45, 1.6))) titulo(`Luva de Ouro: ${liga.nome}`, 'luva', true);
  if (elite && frequente) {
    const merito = nota + (pos <= 4 ? 0.12 : 0) + (pos === 1 ? 0.15 : 0) + (E.rep.mid - 50) * 0.002;
    if (merito > normal(7.55, 0.12)) titulo(pais.time, 'placa', true);
    if (merito + (artilheiro ? 0.2 : 0) > normal(8.05, 0.14)) titulo(pais.jogador, 'bola', true);
    if (j.idade <= 21 && nota > normal(7.2, 0.15)) titulo(`Revelação: ${liga.nome}`, 'estrela', true);
  }
  if (!g && pais.conf === 'UEFA' && elite && lLiga.gols >= Math.max(25, normal(34, 3))) titulo('Chuteira de Ouro Europeia', 'chuteira', true);
  if (craqueConti && craqueConti.jogos >= 6 && nota > normal(7.7, 0.2)) titulo(pais.conf === 'CONMEBOL' ? 'Craque da Libertadores' : conf.craque, 'bola', true);
  if (pais.conf === 'CONMEBOL' && elite && nota + (venceuA ? 0.35 : 0) > normal(8.15, 0.15)) titulo('Rei da América', 'bola', true);
  if (pais.conf === 'UEFA' && elite && j.idade <= 21 && j.ovr >= 79 && nota > normal(7.35, 0.15)) titulo('Golden Boy', 'estrela', true);
  if (!g && t.gols && elite && rnd() < t.gols * 0.0009 * (j.ovr / 75)) titulo('Prêmio Puskás (gol mais bonito do ano)', 'placa', true);

  // Corrida da Bola de Ouro: guarda a pontuação, que é decidida depois da seleção
  const nivelMundo = (nivelLiga - 77) * 0.5 + (pais.conf === 'UEFA' ? 0 : -4);
  const bonusSuper99 = ehSuper99(j) ? 4.5 : 0;
  E.corrida = (j.ovr - 84) * 1.15 + (nota - 7.2) * 5 + (g ? t.sg * 0.12 : (t.gols + t.ass * 0.6) * 0.13 * (['CA', 'PE', 'PD', 'MEI'].includes(j.pos) ? 1 : 1.9)) + nivelMundo + (venceuA && pais.conf === 'UEFA' ? 5 : 0) + (pos === 1 ? 2 : 0) - (t.jogos < 25 ? 12 : 0) + (E.rep.mid - 60) * 0.03 + bonusSuper99;
}

// ---------- vencedores nomeados, aposentadoria de estrelas reais e regens culturais ----------
const BRA_NOMES_ANIME = [
  'Goku', 'Naruto', 'Luffy', 'Vegeta', 'Gohan', 'Sasuke', 'Kakashi', 'Zoro', 'Sanji',
  'Ichigo', 'Tanjiro', 'Gojo', 'Levi', 'Killua', 'Seiya', 'Shiryu', 'Yusuke', 'Ash',
  'Finn', 'Gumball', 'Dexter', 'Ben', 'Benício', 'Trunks', 'Itachi', 'Saitama', 'Eren',
  'Gon', 'Kurama', 'Inuyasha', 'Deku', 'Piccolo'
];

const BRA_SOBRENOMES = [
  'da Silva', 'Santos', 'Oliveira', 'Ferreira', 'Costa', 'Pereira', 'Souza', 'Lima',
  'Almeida', 'Ribeiro', 'Nascimento', 'Carvalho', 'Rodrigues', 'Alves', 'Martins',
  'Araújo', 'Mendes', 'Teixeira', 'Santana', 'Barbosa', 'Nogueira', 'Moreira', 'Gomes', 'Rocha', 'Cardoso'
];

const BANCO_NOMES_REGENS = {
  BRA: {
    p: ['Gabriel', 'Lucas', 'Matheus', 'Cauã', 'João Pedro', 'Enzo', 'Rafael', 'Kauan', 'Vinícius', 'Pedro Henrique', 'Breno', 'Thiago', 'Gustavo', 'Murilo', 'Heitor', 'Davi', 'Bernardo', 'Luan', 'Yuri', 'Vitor', 'Guilherme', 'Arthur', 'Danilo', 'Igor', 'Caio', 'Ruan', 'Ryan', 'Samuel', 'Felipe', 'Nicolas'],
    s: BRA_SOBRENOMES
  },
  ARG: {
    p: ['Thiago', 'Mateo', 'Bautista', 'Valentín', 'Santiago', 'Benjamín', 'Julián', 'Lautaro', 'Joaquín', 'Tomás', 'Santino', 'Franco', 'Agustín', 'Facundo', 'Nicolás', 'Bruno', 'Ramiro', 'Ignacio', 'Lorenzo', 'Nahuel'],
    s: ['Fernández', 'Romero', 'Gómez', 'Álvarez', 'Paredes', 'Echeverri', 'Sosa', 'Domínguez', 'Acuña', 'Riquelme', 'Martínez', 'López', 'González', 'Rodríguez', 'Díaz', 'Sánchez', 'Pereyra', 'Molina', 'Castro', 'Medina']
  },
  URU: {
    p: ['Facundo', 'Agustín', 'Matías', 'Rodrigo', 'Sebastián', 'Emiliano', 'Nicolás', 'Bruno', 'Maximiliano', 'Santiago', 'Joaquín', 'Luciano', 'Ignacio', 'Federico', 'Guillermo', 'Diego'],
    s: ['Bentancur', 'Araújo', 'Olivera', 'Pereyra', 'Sánchez', 'Suárez', 'Núñez', 'Cabrera', 'Giménez', 'Valverde', 'De Arrascaeta', 'Silva', 'Rodríguez', 'Fernández', 'Martínez', 'Gómez']
  },
  COL: {
    p: ['Jhon', 'Luis', 'Camilo', 'Sebastián', 'Andrés', 'Mateo', 'Juan', 'Yaser', 'Kevin', 'Brayan', 'Santiago', 'Esteban', 'Daniel', 'Carlos', 'Miguel', 'Cristian'],
    s: ['Díaz', 'Córdoba', 'Ríos', 'Asprilla', 'Mosquera', 'Quintero', 'Arias', 'Valdez', 'Muñoz', 'Cuesta', 'Mina', 'Sánchez', 'Ramírez', 'Gómez', 'Vargas', 'Moreno']
  },
  EQU: {
    p: ['Moisés', 'Piero', 'Kendry', 'Gonzalo', 'Jeremy', 'Enner', 'Pervis', 'Ángel', 'Félix', 'Alan', 'Carlos', 'Jordy'],
    s: ['Caicedo', 'Hincapié', 'Páez', 'Plata', 'Sarmiento', 'Valencia', 'Estupiñán', 'Mena', 'Torres', 'Franco', 'Preciado', 'Méndez']
  },
  PAR: {
    p: ['Julio', 'Miguel', 'Gustavo', 'Diego', 'Ramón', 'Mathías', 'Omar', 'Fabián', 'Matías', 'Andrés', 'Derlis', 'Ángel'],
    s: ['Enciso', 'Almirón', 'Gómez', 'Sosa', 'Villasanti', 'Alderete', 'Balbuena', 'Bobadilla', 'Romero', 'Sanabria', 'Cáceres', 'Benítez']
  },
  CHI: {
    p: ['Darío', 'Lucas', 'Benjamín', 'Vicente', 'Marcelino', 'Felipe', 'Maximiliano', 'Rodrigo', 'Bastián', 'Ignacio', 'Matías', 'Gabriel'],
    s: ['Osorio', 'Assadi', 'Pizarro', 'Núñez', 'Loyola', 'Suazo', 'Maripán', 'Vargas', 'Rojas', 'Muñoz', 'Contreras', 'Silva']
  },
  PER: {
    p: ['Piero', 'Joao', 'Bryan', 'Marcos', 'Renato', 'Luis', 'Sergio', 'Gianluca', 'Jesús', 'Edison', 'André', 'César'],
    s: ['Quispe', 'Grimaldo', 'Reyna', 'López', 'Tapia', 'Advíncula', 'Peña', 'Flores', 'Carrillo', 'Castillo', 'Ramos', 'Vargas']
  },
  VEN: {
    p: ['Yeferson', 'Telasco', 'Jon', 'Jefferson', 'Salomón', 'Yangel', 'Cristian', 'Eduard', 'José', 'Nahuel', 'Matías', 'Kervin'],
    s: ['Soteldo', 'Segovia', 'Aramburu', 'Savarino', 'Rondón', 'Herrera', 'Cásseres', 'Bello', 'Martínez', 'Ferraresi', 'Andrade', 'Rojas']
  },
  BOL: {
    p: ['Miguel', 'Ramiro', 'Roberto', 'Gabriel', 'Carmelo', 'Boris', 'Diego', 'Moisés', 'Lucas', 'Héctor', 'Erwin', 'José'],
    s: ['Terceros', 'Vaca', 'Fernández', 'Villamíl', 'Algarañaz', 'Céspedes', 'Medina', 'Chávez', 'Justiniano', 'Cuéllar', 'Saavedra', 'Rojas']
  },
  MEX: {
    p: ['Santiago', 'Diego', 'Emilio', 'Mateo', 'César', 'Roberto', 'Jesús', 'Luis', 'Jorge', 'Alexis', 'Sebastián', 'Erick', 'Andrés', 'Rodrigo', 'Iker', 'Gilberto'],
    s: ['Giménez', 'Lainez', 'Huerta', 'Alvarado', 'Vega', 'Chávez', 'Montes', 'Vásquez', 'Sánchez', 'Hernández', 'Martínez', 'González', 'López', 'Ramírez', 'Reyes', 'Morales']
  },
  EUA: {
    p: ['Christian', 'Weston', 'Tyler', 'Giovanni', 'Ricardo', 'Yunus', 'Folarin', 'Brenden', 'Tanner', 'Caleb', 'Malik', 'Cavan', 'Owen', 'Mason', 'Cole', 'Ethan'],
    s: ['Pulisic', 'McKennie', 'Adams', 'Reyna', 'Pepi', 'Musah', 'Balogun', 'Aaronson', 'Tessmann', 'Wiley', 'Tillman', 'Sullivan', 'Robinson', 'Carter', 'Brooks', 'Turner']
  },
  CAN: {
    p: ['Alphonso', 'Jonathan', 'Stephen', 'Tajon', 'Ismaël', 'Alistair', 'Cyle', 'Liam', 'Jacob', 'Derek', 'Theo', 'Noah'],
    s: ['Davies', 'David', 'Eustáquio', 'Buchanan', 'Koné', 'Johnston', 'Larin', 'Millar', 'Shaffelburg', 'Cornelius', 'Bair', 'Ahmed']
  },
  ING: {
    p: ['Oliver', 'Harry', 'Jack', 'Charlie', 'Alfie', 'Jude', 'Ethan', 'Mason', 'Leo', 'Callum', 'George', 'Oscar', 'Noah', 'Theo', 'Harvey', 'Lewis', 'Reece', 'Marcus', 'Cole', 'Elliot'],
    s: ['Sterling', 'Bennett', 'Harrison', 'Cole', 'Walker', 'Palmer', 'Barker', 'Knight', 'Fletcher', 'Ward', 'Bell', 'Turner', 'Shaw', 'Brooks', 'Cooper', 'Edwards', 'Morgan', 'Taylor', 'Clarke', 'Mitchell']
  },
  ESP: {
    p: ['Hugo', 'Martín', 'Alejandro', 'Pablo', 'Adrián', 'Iker', 'Álvaro', 'Diego', 'Marc', 'Nicolás', 'Daniel', 'Mateo', 'Lucas', 'Sergio', 'Gavi', 'Pau', 'Fermín', 'Unai', 'Gonzalo', 'Javier'],
    s: ['Navarro', 'Serrano', 'Morales', 'Vázquez', 'Castillo', 'Ortega', 'Molina', 'Delgado', 'Domínguez', 'Ramos', 'García', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Ruiz', 'Jiménez', 'Torres', 'Blanco', 'Gutiérrez']
  },
  FRA: {
    p: ['Léo', 'Hugo', 'Théo', 'Mathis', 'Sacha', 'Enzo', 'Malo', 'Noah', 'Kylian', 'Ibrahim', 'Lucas', 'Raphaël', 'Louis', 'Jules', 'Arthur', 'Warren', 'Bradley', 'Rayan', 'Amine', 'Moussa'],
    s: ['Moreau', 'Laurent', 'Diallo', 'Camara', 'Mercier', 'Lefèvre', 'Konaté', 'Dupont', 'Chevalier', 'Bamba', 'Bernard', 'Thomas', 'Robert', 'Petit', 'Durand', 'Dubois', 'Traoré', 'Fofana', 'Kone', 'Gauthier']
  },
  ALE: {
    p: ['Lukas', 'Leon', 'Jonas', 'Felix', 'Maximilian', 'Noah', 'Elias', 'Florian', 'Tim', 'Julian', 'Paul', 'Ben', 'Luca', 'Finn', 'Niklas', 'Moritz', 'Jan', 'Lennart', 'Tom', 'Emil'],
    s: ['Weber', 'Wagner', 'Becker', 'Hoffmann', 'Schäfer', 'Koch', 'Bauer', 'Richter', 'Klein', 'Brandt', 'Müller', 'Schmidt', 'Schneider', 'Fischer', 'Meyer', 'Schulz', 'Keller', 'Wolf', 'Neumann', 'Zimmermann']
  },
  ITA: {
    p: ['Lorenzo', 'Matteo', 'Alessandro', 'Riccardo', 'Edoardo', 'Niccolò', 'Davide', 'Simone', 'Filippo', 'Tommaso', 'Leonardo', 'Francesco', 'Gabriele', 'Andrea', 'Federico', 'Giacomo', 'Marco', 'Pietro', 'Samuele', 'Luca'],
    s: ['Conti', 'Ricci', 'Esposito', 'Moretti', 'Bellini', 'Ferrara', 'Lombardi', 'Gallo', 'Greco', 'Marchetti', 'Rossi', 'Russo', 'Ferrari', 'Bianchi', 'Romano', 'Colombo', 'Bruno', 'De Luca', 'Mancini', 'Santoro']
  },
  POR: {
    p: ['Diogo', 'Gonçalo', 'Tiago', 'Afonso', 'Martim', 'Rodrigo', 'João', 'Rafael', 'Duarte', 'Tomás', 'Francisco', 'Miguel', 'Pedro', 'Bernardo', 'Vasco', 'Nuno', 'André', 'Rúben', 'Henrique', 'Lourenço'],
    s: ['Mendes', 'Ferreira', 'Pereira', 'Oliveira', 'Cardoso', 'Ribeiro', 'Teixeira', 'Sousa', 'Neves', 'Lopes', 'Silva', 'Santos', 'Costa', 'Martins', 'Rocha', 'Almeida', 'Pinto', 'Gomes', 'Marques', 'Correia']
  },
  HOL: {
    p: ['Daan', 'Sem', 'Lucas', 'Milan', 'Bram', 'Finn', 'Thijs', 'Jesse', 'Luuk', 'Tijjani', 'Noah', 'Levi', 'Stijn', 'Sven', 'Ruben', 'Mats', 'Jurre', 'Koen', 'Xavi', 'Jorrel'],
    s: ['de Jong', 'van Dijk', 'Bakker', 'Jansen', 'Visser', 'Smit', 'Meijer', 'Vermeer', 'Kramer', 'de Vries', 'van den Berg', 'van Leeuwen', 'Brouwer', 'de Wit', 'Hendriks', 'Bos', 'van der Meer', 'Kuiper', 'Hato', 'Timber']
  },
  BEL: {
    p: ['Arthur', 'Noah', 'Lucas', 'Liam', 'Jules', 'Mathéo', 'Stan', 'Yari', 'Victor', 'Louis', 'Kobe', 'Nathan', 'Wout', 'Arne', 'Johan', 'Zeno'],
    s: ['De Bruyne', 'Peeters', 'Mertens', 'Vermeulen', 'Claes', 'Maes', 'Jacobs', 'Willems', 'Janssens', 'De Smet', 'Goossens', 'Wouters', 'Bakayoko', 'Debast', 'Onana', 'Trossard']
  },
  CRO: {
    p: ['Luka', 'Ivan', 'Mateo', 'Josip', 'Marko', 'Ante', 'Lovro', 'Martin', 'Petar', 'Bruno', 'Filip', 'Borna', 'Dominik', 'Nikola'],
    s: ['Modrić', 'Kovačić', 'Gvardiol', 'Sučić', 'Baturina', 'Šutalo', 'Perišić', 'Brozović', 'Kramarić', 'Pašalić', 'Majer', 'Vlašić', 'Stanišić', 'Erlić']
  },
  NOR: {
    p: ['Sander', 'Magnus', 'Tobias', 'Kristian', 'Henrik', 'Oskar', 'Filip', 'Kasper', 'Jakob', 'Emil', 'Andreas', 'Antonio', 'Sverre', 'Marius'],
    s: ['Solberg', 'Ødegaard', 'Lindholm', 'Berge', 'Nilsen', 'Haugen', 'Bakke', 'Eriksen', 'Hansen', 'Johansen', 'Olsen', 'Larsen', 'Nusa', 'Bobb']
  },
  SUE: {
    p: ['Lucas', 'Hugo', 'William', 'Liam', 'Alexander', 'Viktor', 'Emil', 'Oscar', 'Isak', 'Filip', 'Elias', 'Oliver', 'Roony', 'Yasin'],
    s: ['Bergvall', 'Larsson', 'Lindström', 'Karlsson', 'Andersson', 'Johansson', 'Nilsson', 'Eriksson', 'Svensson', 'Gustafsson', 'Olsson', 'Holm', 'Ekdal', 'Ayari']
  },
  SUI: {
    p: ['Noah', 'Liam', 'Luca', 'Matteo', 'Leon', 'Nico', 'Fabian', 'Dan', 'Ardon', 'Ruben', 'Zeki', 'Denis', 'Manuel', 'Gregor'],
    s: ['Müller', 'Meier', 'Schmid', 'Keller', 'Weber', 'Huber', 'Schneider', 'Ndoye', 'Jashari', 'Rieder', 'Amdouni', 'Vargas', 'Akanji', 'Kobel']
  },
  TUR: {
    p: ['Arda', 'Kenan', 'Semih', 'Can', 'Kerem', 'Orkun', 'Ferdi', 'Barış', 'Yusuf', 'Emre', 'Mert', 'Kaan', 'Hakan', 'Yunus'],
    s: ['Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Yıldız', 'Aydın', 'Öztürk', 'Arslan', 'Kılıç', 'Kökçü', 'Aktürkoğlu', 'Uzun', 'Kadıoğlu']
  },
  POL: {
    p: ['Jakub', 'Kacper', 'Mikołaj', 'Szymon', 'Filip', 'Jan', 'Piotr', 'Michał', 'Krzysztof', 'Mateusz', 'Karol', 'Nicola', 'Sebastian', 'Bartosz'],
    s: ['Kowalski', 'Nowak', 'Wiśniewski', 'Wójcik', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Zalewski', 'Urbański', 'Kiwior', 'Moder', 'Frankowski', 'Buksa']
  },
  UCR: {
    p: ['Mykhailo', 'Heorhii', 'Illia', 'Artem', 'Viktor', 'Oleksandr', 'Volodymyr', 'Vladyslav', 'Anatolii', 'Nazar', 'Maksym', 'Taras'],
    s: ['Mudryk', 'Sudakov', 'Zabarnyi', 'Dovbyk', 'Tsygankov', 'Zinchenko', 'Brazhko', 'Vanat', 'Trubin', 'Mykolenko', 'Matviienko', 'Shaparenko']
  },
  JAP: {
    p: ['Haruto', 'Ren', 'Sora', 'Yuto', 'Kaito', 'Riku', 'Takumi', 'Daichi', 'Minato', 'Aoi', 'Yuma', 'Shota', 'Keita', 'Ayase', 'Ritsu', 'Takefusa'],
    s: ['Tanaka', 'Sato', 'Kubo', 'Mitoma', 'Endo', 'Nakamura', 'Kobayashi', 'Watanabe', 'Takahashi', 'Ito', 'Yamamoto', 'Suzuki', 'Yoshida', 'Kamada', 'Doan', 'Ueda']
  },
  COR: {
    p: ['Min-jae', 'Kang-in', 'Jae-sung', 'Hyun-woo', 'Ji-hoon', 'Do-hyun', 'Min-seo', 'Seung-ho', 'Jun-ho', 'Hyeok-kyu', 'Tae-seok', 'Young-woo', 'Hee-chan', 'In-beom'],
    s: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon', 'Jang', 'Lim', 'Han', 'Shin', 'Hwang', 'Son']
  },
  ARA: {
    p: ['Salem', 'Firas', 'Mohammed', 'Abdulrahman', 'Faisal', 'Khalid', 'Nasser', 'Tariq', 'Saud', 'Sultan', 'Abdullah', 'Musab', 'Marwan', 'Turki'],
    s: ['Al-Dawsari', 'Al-Buraikan', 'Al-Qahtani', 'Al-Harbi', 'Al-Ghamdi', 'Al-Zahrani', 'Al-Shehri', 'Al-Otaibi', 'Al-Shahrani', 'Al-Tambakti', 'Al-Juwayr', 'Al-Sahafi', 'Al-Malki', 'Al-Najei']
  },
  AUS: {
    p: ['Nestory', 'Garang', 'Harry', 'Riley', 'Connor', 'Jordan', 'Jackson', 'Aiden', 'Cameron', 'Lachlan', 'Mitchell', 'Alessandro'],
    s: ['Irankunda', 'Kuol', 'Souttar', 'McGree', 'Metcalfe', 'Bos', 'Irvine', 'O\'Neill', 'Burgess', 'Circati', 'Goodwin', 'Duke']
  },
  MAR: {
    p: ['Achraf', 'Youssef', 'Bilal', 'Ilias', 'Amine', 'Sofyan', 'Azzedine', 'Adam', 'Brahim', 'Eliesse', 'Ismael', 'Abde', 'Chadi', 'Oussama'],
    s: ['El Khannouss', 'Benali', 'Ziyech', 'Rahimi', 'Ounahi', 'Amrabat', 'Bounou', 'Tazi', 'Ben Seghir', 'Hakimi', 'En-Nesyri', 'Saibari', 'Ezzalzouli', 'Riad']
  },
  SEN: {
    p: ['Pape', 'Ismaïla', 'Iliman', 'Nicolas', 'Lamine', 'Habib', 'Boulaye', 'Moussa', 'Krépin', 'Abdou', 'Cheikh', 'Assane'],
    s: ['Sarr', 'Ndiaye', 'Jackson', 'Camara', 'Diarra', 'Dia', 'Niakhaté', 'Diatta', 'Diallo', 'Gueye', 'Mendy', 'Koulibaly']
  },
  NGA: {
    p: ['Victor', 'Ademola', 'Alex', 'Samuel', 'Raphael', 'Wilfred', 'Calvin', 'Frank', 'Taiwo', 'Tolu', 'Fisayo', 'Kelechi'],
    s: ['Osimhen', 'Lookman', 'Iwobi', 'Chukwueze', 'Onyedika', 'Ndidi', 'Bassey', 'Onyeka', 'Awoniyi', 'Arokodare', 'Boniface', 'Iheanacho']
  },
  CMR: {
    p: ['Bryan', 'Carlos', 'André', 'Vincent', 'Christian', 'Karl', 'Frank', 'Nouhou', 'Jean', 'Martin', 'Georges', 'Yvan'],
    s: ['Mbeumo', 'Baleba', 'Onana', 'Aboubakar', 'Bassogog', 'Toko Ekambi', 'Anguissa', 'Tolo', 'Castelletto', 'Hongla', 'Nkoudou', 'Neyou']
  },
  EGI: {
    p: ['Omar', 'Mostafa', 'Trezeguet', 'Emam', 'Ibrahim', 'Ahmed', 'Mohamed', 'Hamdi', 'Marwan', 'Karim', 'Zizo', 'Osama'],
    s: ['Marmoush', 'Mohamed', 'Hassan', 'Ashour', 'Adel', 'Sayed', 'Abdelmonem', 'Fathy', 'Attia', 'Hafez', 'El-Shenawy', 'Faisal']
  },
  CIV: {
    p: ['Simon', 'Amad', 'Oumar', 'Seko', 'Franck', 'Karim', 'Odilon', 'Evan', 'Ibrahim', 'Yahia', 'Jean', 'Wilfried'],
    s: ['Adingra', 'Diallo', 'Diakité', 'Fofana', 'Kessié', 'Konaté', 'Kossounou', 'Ndicka', 'Sangaré', 'Gradel', 'Seri', 'Singo']
  },
  ANG: {
    p: ['Gelson', 'Zito', 'Mabululu', 'Fredy', 'Show', 'Kialonda', 'Bastos', 'Manuel', 'Milson', 'Chico', 'Randy', 'Pedro'],
    s: ['Dala', 'Luvumbo', 'Gaspar', 'Quissanga', 'Banza', 'Nteka', 'Carneiro', 'Balbúrdia', 'Ribeiro', 'Fortuna', 'Estrela', 'Benson']
  }
};

const PESOS_PAIS_REGEN = {
  BRA: 12, FRA: 11, ESP: 11, ING: 10, ARG: 10, ALE: 9, ITA: 8, POR: 8, HOL: 7,
  URU: 4.5, COL: 4.5, BEL: 4, CRO: 3.5, NOR: 3.5, TUR: 3.5, MAR: 3.5, JAP: 3.5, COR: 3,
  MEX: 3, EUA: 3.5, SEN: 3, NGA: 3, SUE: 2.5, SUI: 2.5, POL: 2.5, UCR: 2.5,
  EGI: 2.5, CIV: 2.5, CMR: 2, EQU: 2.5, ARA: 2, CAN: 2, AUS: 1.8,
  PAR: 1.8, CHI: 1.8, PER: 1.4, VEN: 1.4, BOL: 1, ANG: 1.2
};

function normalizarNomeEstrela(nome) {
  return String(nome || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function atualizarAposentadoriasEstrelas(ano) {
  if (!E.estrelasAposentadas || typeof E.estrelasAposentadas !== 'object' || Array.isArray(E.estrelasAposentadas)) {
    E.estrelasAposentadas = {};
  }
  if (!Array.isArray(E.estrelasRegens)) E.estrelasRegens = [];

  const inicio = E.estrelasUltimoAnoCheck != null ? E.estrelasUltimoAnoCheck + 1 : ano;
  if (inicio > ano) return;

  const chancePorIdade = idd => {
    if (idd >= 38) return 1;
    if (idd === 37) return 0.72;
    if (idd === 36) return 0.48;
    if (idd === 35) return 0.30;
    if (idd === 34) return 0.18;
    if (idd === 33) return 0.08;
    return 0;
  };

  for (let a = inicio; a <= ano; a++) {
    for (const s of [...ESTRELAS_MUNDIAIS, ...E.estrelasRegens]) {
      if (E.estrelasAposentadas[s.nome] || s.aposentadoAno) continue;
      const idd = a - s.nasc;
      const pApos = chancePorIdade(idd);
      if (pApos > 0 && rnd() < pApos) {
        E.estrelasAposentadas[s.nome] = a;
        if (s.regen) s.aposentadoAno = a;
      }
    }
  }
  E.estrelasUltimoAnoCheck = ano;
}

function gerarNomeRegenParaPais(pais, ano) {
  const banco = BANCO_NOMES_REGENS[pais] || (typeof REGENS_NOMES !== 'undefined' && REGENS_NOMES[pais]) || BANCO_NOMES_REGENS.ESP;
  if (pais === 'BRA') {
    const anosFuturo = Math.max(0, ano - ANO_INICIAL);
    const chanceAnime = limitar(0.08 + anosFuturo * 0.022, 0.08, 0.45);
    if (rnd() < chanceAnime) {
      return `${sorteia(BRA_NOMES_ANIME)} ${sorteia(BRA_SOBRENOMES)}`;
    }
  }
  return `${sorteia(banco.p)} ${sorteia(banco.s)}`;
}

function gerarCraqueRegen(ano, nomesUsadosNorm) {
  const paisesDisp = Object.keys(BANCO_NOMES_REGENS).filter(p => SELECOES[p]);
  const escolherPais = () => sorteiaVarios(paisesDisp, 1, p => PESOS_PAIS_REGEN[p] || 1.5)[0] || 'BRA';

  let pais = escolherPais();
  let nome = gerarNomeRegenParaPais(pais, ano);
  for (let t = 0; t < 30 && nomesUsadosNorm.has(normalizarNomeEstrela(nome)); t++) {
    if (t === 15) pais = escolherPais();
    nome = gerarNomeRegenParaPais(pais, ano);
  }
  if (nomesUsadosNorm.has(normalizarNomeEstrela(nome))) {
    const banco = BANCO_NOMES_REGENS[pais] || BANCO_NOMES_REGENS.BRA;
    nome = `${nome} ${sorteia(banco.s)}`;
  }

  const elite = Object.values(E.clubes)
    .filter(x => x.div === 0 && (PAISES[x.pais].conf === 'UEFA' || x.rep >= 75))
    .sort((a, b) => b.rep - a.rep)
    .slice(0, 28);
  const cl = sorteiaVarios(elite.length ? elite : Object.values(E.clubes), 1, x => Math.exp((x.rep - 75) * 0.16))[0];
  return {
    nome,
    pais,
    nasc: ano - (18 + Math.floor(rnd() * 4)),
    clube: cl ? cl.nome : 'Real Madrid',
    forca: 86 + Math.floor(rnd() * 8),
    regen: true
  };
}

function resolverClubeEstrela(estrela) {
  const todos = Object.values(E.clubes);
  const exato = todos.find(x => x.nome === estrela.clube);
  if (exato) return exato;
  const top = todos.filter(x => x.div === 0).sort((a, b) => b.rep - a.rep).slice(0, 14);
  return sorteia(top.length ? top : todos);
}

// ---------- Bola de Ouro: viés dos votantes (crítica social) ----------
// Redutor nos votos para latino-americanos e negros; franceses ficam isentos.
const BDO_SELECOES_LATINAS = new Set(['BRA', 'ARG', 'URU', 'COL', 'EQU', 'PAR', 'CHI', 'PER', 'VEN', 'BOL', 'MEX']);
const BDO_VIES_LATINO = 0.12, BDO_VIES_NEGRO = 0.13, BDO_VIES_MAX = 0.25;
function fatorViesBolaDeOuro(pais, pele) {
  if (pais === 'FRA') return 0;
  let f = 0;
  if (BDO_SELECOES_LATINAS.has(pais)) f += BDO_VIES_LATINO;
  if (pele === 'negro') f += BDO_VIES_NEGRO;
  return Math.min(f, BDO_VIES_MAX);
}
const posicaoBolaDeOuro = (pts, rivais) => {
  const p = pts >= rivais ? 1 : Math.floor((rivais - pts) * 1.45) + 2;
  return (p >= 1 && p <= 30) ? p : null;
};

function montarPodioBolaDeOuro(lugarJogador, titulosClubesAno = [], lugarSemVies = null) {
  if (!Array.isArray(E.estrelasRegens)) E.estrelasRegens = [];
  if (!Array.isArray(E.historicoBolaDeOuro)) E.historicoBolaDeOuro = [];

  const ano = E.ano;
  atualizarAposentadoriasEstrelas(ano);

  const nomeJogadorNorm = normalizarNomeEstrela(E.j.nome);
  const nomesUsadosNorm = new Set([
    nomeJogadorNorm,
    ...ESTRELAS_MUNDIAIS.map(x => normalizarNomeEstrela(x.nome)),
    ...E.estrelasRegens.map(x => normalizarNomeEstrela(x.nome))
  ]);

  const ativos = () => {
    const vistos = new Set();
    return [...ESTRELAS_MUNDIAIS, ...E.estrelasRegens].filter(s => {
      if (E.estrelasAposentadas[s.nome] || s.aposentadoAno) return false;
      const idd = ano - s.nasc;
      if (idd < 18 || idd > 38) return false;
      const norm = normalizarNomeEstrela(s.nome);
      if (!norm || norm === nomeJogadorNorm || vistos.has(norm)) return false;
      vistos.add(norm);
      return true;
    });
  };

  let pool = ativos();
  let guarda = 0;
  while (
    (pool.filter(s => (ano - s.nasc) >= 19 && (ano - s.nasc) <= 32).length < 20 || pool.length < 30) &&
    guarda < 60
  ) {
    guarda++;
    const novo = gerarCraqueRegen(ano, nomesUsadosNorm);
    nomesUsadosNorm.add(normalizarNomeEstrela(novo.nome));
    E.estrelasRegens.push(novo);
    pool = ativos();
  }

  // Mapa de peso de conquistas por clube no ano para dar protagonismo aos campeões
  const bonusClube = {};
  for (const tc of titulosClubesAno) {
    bonusClube[tc.id] = (bonusClube[tc.id] || 0) + (tc.tipo === 'mundial' ? 3.5 : tc.tipo === 'continental' ? 4.2 : tc.tipo === 'liga' ? 2.2 : 0.8);
  }

  const avaliados = pool.map(s => {
    const idd = ano - s.nasc;
    const cl = resolverClubeEstrela(s);
    const curvaIdade = idd < 20 ? -2.4 : idd <= 30 ? 1.3 : idd <= 32 ? -0.3 : idd <= 34 ? -2.2 : -4.4;
    const bClube = cl ? (bonusClube[cl.id] || 0) + (cl.rep - 80) * 0.12 : 0;
    const bruto = s.forca + curvaIdade + bClube + normal(0, 3.0);
    const paisVies = SELECOES[s.pais] ? s.pais : 'ESP';
    const score = bruto - Math.max(0, bruto - 80) * fatorViesBolaDeOuro(paisVies, null);
    return {
      nome: s.nome,
      pais: SELECOES[s.pais] ? s.pais : 'ESP',
      clubeNome: cl ? cl.nome : s.clube,
      clubeId: cl ? cl.id : null,
      ehJogador: false,
      score
    };
  }).sort((a, b) => b.score - a.score);

  const npcs = [];
  const nomesPodio = new Set([nomeJogadorNorm]);
  for (const cand of avaliados) {
    const norm = normalizarNomeEstrela(cand.nome);
    if (!nomesPodio.has(norm)) {
      nomesPodio.add(norm);
      npcs.push(cand);
    }
    if (npcs.length >= 3) break;
  }

  const cAtual = meuClube();
  const eu = { nome: E.j.nome, pais: nacionalidadeJogador(), clubeNome: cAtual.nome, clubeId: cAtual.id, ehJogador: true };
  const posTop30 = (typeof lugarJogador === 'number' && lugarJogador >= 1 && lugarJogador <= 30) ? Math.round(lugarJogador) : null;
  const posSemVies = (typeof lugarSemVies === 'number' && lugarSemVies >= 1 && lugarSemVies <= 30) ? Math.round(lugarSemVies) : null;

  let lista;
  if (posTop30 === 1) lista = [eu, npcs[0], npcs[1]];
  else if (posTop30 === 2) lista = [npcs[0], eu, npcs[1]];
  else if (posTop30 === 3) lista = [npcs[0], npcs[1], eu];
  else lista = [npcs[0], npcs[1], npcs[2]];

  const top3 = lista.filter(Boolean).map((item, idx) => ({
    pos: idx + 1,
    nome: item.nome,
    pais: item.pais,
    clubeNome: item.clubeNome,
    ehJogador: !!item.ehJogador
  }));
  const p1 = lista[0] || eu;
  const vencedor = {
    nome: p1.nome,
    pais: p1.pais,
    clubeNome: p1.clubeNome,
    clubeId: p1.clubeId || null,
    ehJogador: !!p1.ehJogador
  };

  E.historicoBolaDeOuro.push({
    ano,
    vencedor: { ...vencedor },
    top3: top3.map(x => ({ ...x })),
    posicaoJogador: posTop30,
    bolaDeOuroPosicao: posTop30,
    bolaDeOuroPosicaoSemVies: posSemVies
  });

  return { vencedor, top3, posicaoJogador: posTop30, posicaoSemVies: posSemVies };
}

function bolaDeOuro(bonusSelecao, titulosClubesAno = [], jogosAno = 0, notaAno = 0) {
  const j = E.j;
  const elegivel = !!(notaAno && jogosAno >= 12);
  const pts = (Number.isFinite(E.corrida) ? E.corrida : -20) + (bonusSelecao || 0);
  const rivais = normal(22.8, 2.2);
  const vies = fatorViesBolaDeOuro(nacionalidadeJogador(), j.pele);
  const ptsVotos = pts > 0 ? pts * (1 - vies) : pts;
  let lugar = null, lugarSemVies = null;
  if (elegivel) {
    lugar = posicaoBolaDeOuro(ptsVotos, rivais);
    lugarSemVies = posicaoBolaDeOuro(pts, rivais);
    if (lugar === 1) titulo('Bola de Ouro (Ballon d\'Or)', 'ballon', true);
    if (pts > normal(22.8, 2.3)) titulo('The Best FIFA', 'thebest', true);
    if (ehGoleiro() && pts > normal(17, 1.8)) titulo('Troféu Yashin (melhor goleiro do mundo)', 'luva', true);
    if (j.idade <= 21 && pts > normal(11, 1.8)) titulo('Troféu Kopa (melhor jovem do mundo)', 'estrela', true);
    if (lugar != null && lugar <= 7) titulo('Seleção do Ano (FIFPRO World 11)', 'placa', true);
  }
  const podio = montarPodioBolaDeOuro(lugar, titulosClubesAno, lugarSemVies);
  return { lugar: podio.posicaoJogador, bolaDeOuroPosicao: podio.posicaoJogador, bolaDeOuroPosicaoSemVies: podio.posicaoSemVies, vencedor: podio.vencedor, top3: podio.top3 };
}

// ---------- Copa do Mundo: seleção campeã ----------
const TRADICAO_COPA = {
  BRA: 4.5, ALE: 4.0, ARG: 4.0, FRA: 3.8, ITA: 3.5,
  ESP: 3.0, ING: 2.5, URU: 2.5, HOL: 2.0, POR: 2.0,
  CRO: 1.2, BEL: 1.0
};

function montarObjCampeaoCopa(selObj, selecaoJogadorVenceu = false) {
  if (!selObj) return null;
  return {
    id: selObj.id,
    nome: selObj.nome,
    conf: selObj.conf,
    bandeira: selObj.bandeira || bandeiraDeSelecao(selObj.id),
    selecaoJogador: !!selecaoJogadorVenceu
  };
}

function sortearCampeaoCopaMundo(excluirId = null) {
  const todas = Object.keys(SELECOES).map(lerSelecao);
  const candidatas = todas.filter(s => s.id !== excluirId && s.f >= 70);
  const pool = candidatas.length ? candidatas : todas.filter(s => s.id !== excluirId);
  const peso = s => Math.exp(((s.f + (TRADICAO_COPA[s.id] || 0)) - 80) * 0.42);
  return sorteiaVarios(pool.length ? pool : todas, 1, peso)[0] || todas[0];
}

function registrarCampeaoCopaHistorico(ano, campeao) {
  if (!campeao) return;
  if (!Array.isArray(E.historicoCopaMundo)) E.historicoCopaMundo = [];
  if (!E.historicoCopaMundo.some(x => x && x.ano === ano)) {
    E.historicoCopaMundo.push({ ano, campeao: { ...campeao } });
  }
}

// ---------- seleção ----------
function simularSelecao(nota, t, titulosClubesAno = []) {
  const j = E.j, nacId = nacionalidadeJogador(), nac = lerSelecao(nacId), ano = E.ano;
  const super99 = ehSuper99(j);
  const ehAnoCopa = ano % 4 === 2;
  const r = {
    selecaoId: nac.id, selecaoNome: nac.nome, selecaoConf: nac.conf, bandeira: nac.bandeira,
    torneios: [], jogos: 0, gols: 0, ass: 0, convocado: false,
    copaMundoAno: ehAnoCopa, copaCampeao: null
  };
  const forma = nota ? (nota - 6.8) * 1.6 : -5;
  const nivel = j.ovr + forma + (E.rep.mid - 50) * 0.02, pp = POSICOES[j.pos];
  const cal = (niv) => Math.exp((j.ovr - niv) / 18) * (super99 ? 1.45 : 0.85);
  let bonus = 0;

  const torneio = (nome, forma, rivais, grupos, nivelMed, prob, forca, usarTradicaoCopa = false) => {
    const impSel = super99
      ? limitar(5.5 + Math.max(0, (99 - forca) * 0.25), 5.5, 10.5) * prob
      : limitar((j.ovr - forca) * 0.18, -1, 2) * prob;
    const tradEu = usarTradicaoCopa ? (TRADICAO_COPA[nac.id] || 0) * 0.35 : 0;
    const eu = { id: nac.id, nome: nac.nome, fs: forca + tradEu + normal(0, 1.4) + impSel };
    const lista = rivais.filter(x => x.id !== nac.id).map(x => ({
      id: x.id,
      nome: x.nome || null,
      fs: x.f + (usarTradicaoCopa ? (TRADICAO_COPA[x.id] || 0) * 0.35 : 0) + normal(0, 1.8)
    }));
    let n = 1; while (n * 2 <= lista.length + 1) n *= 2;
    const campo = [eu, ...lista.slice(0, n - 1)];
    const mm = mataMata(campo, 5), x = mm.parou[nac.id] || { restavam: 32, rodadas: 0 };
    const adv = adversarioMataMata(mm, nac.id, lista.filter(s => s.nome));
    const jogos = grupos + Math.max(0, x.rodadas - 1), n2 = Math.max(1, binomial(jogos, prob));
    const gols = poisson(n2 * pp.g * cal(nivelMed)), ass = poisson(n2 * pp.a * cal(nivelMed));
    const item = { nome, fase: nomeFase(x.restavam), jogos: n2, gols, ass };
    if (adv) { item.perdeuPara = adv.nome; if (SELECOES[adv.id]) item.perdeuParaId = adv.id; }
    r.torneios.push(item);
    r.jogos += n2; r.gols += gols; r.ass += ass;
    if (x.restavam === 1) titulo(nome, forma, false, nac.nome);
    return { ...x, campeao: mm.campeao, gols, jogos: n2 };
  };
  const todas = Object.keys(SELECOES).map(lerSelecao).sort((a, b) => b.f - a.f);

  if (j.idade <= 20 && ano % 2 === 1 && nivel >= nac.f - 17) { r.base = true; torneio('Copa do Mundo Sub-20', 'copa', todas.map(s => ({ ...s, f: s.f - 14 })).slice(0, 16), 3, nac.f - 14, 0.8, nac.f - 14); }
  if (j.idade <= 23 && ano % 4 === 0 && nivel >= nac.f - 10) { r.base = true; torneio('Jogos Olímpicos', 'medalha', todas.map(s => ({ ...s, f: s.f - 8 })).slice(0, 16), 3, nac.f - 8, 0.8, nac.f - 8); }

  let copaRes = null;
  if (nota && (t.jogos >= 12 || (super99 && t.jogos >= 4)) && (super99 || nivel >= nac.f - 3 + normal(0, 1))) {
    r.convocado = true;
    const prob = super99 ? 0.98 : limitar(logistica((j.ovr - nac.f + 1.5) / 2.2), 0.15, 0.95);
    const am = binomial(8, prob); r.jogos += am; r.gols += poisson(am * pp.g * cal(nac.f - 5)); r.ass += poisson(am * pp.a * cal(nac.f - 5));
    if (ehAnoCopa) {
      if (nac.f >= 76 || super99 || rnd() < 0.55) {
        const x = torneio('Copa do Mundo', 'copadomundo', todas.slice(0, 40).filter(s => s.f >= 70), 3, 80, prob, nac.f, true);
        copaRes = x;
        bonus += { 1: 9, 2: 5, 4: 3 }[x.restavam] || 0; bonus += x.gols * 0.4;
        if (x.gols >= Math.max(5, normal(7, 1))) titulo('Chuteira de Ouro da Copa do Mundo', 'chuteira', true);
        if (x.restavam <= 4 && (super99 || nivel > normal(92, 1.5))) titulo('Bola de Ouro da Copa do Mundo', 'bola', true);
      } else r.torneios.push({ nome: 'Copa do Mundo', fase: 'Não se classificou', jogos: 0, gols: 0, ass: 0 });
    }
    const cont = { CONMEBOL: ['Copa América', 0], UEFA: ['Eurocopa', 0], CAF: ['Copa Africana de Nações', 0], AFC: ['Copa da Ásia', 3], CONCACAF: ['Copa Ouro', 1] }[nac.conf];
    if (cont && ano % (nac.conf === 'CONCACAF' ? 2 : 4) === cont[1]) {
      const riv = todas.filter(s => s.conf === nac.conf); while (riv.length < 8) riv.push({ id: 'z' + riv.length, f: 66 });
      const x = torneio(cont[0], 'continental', riv, 3, 77, prob, nac.f);
      if (['UEFA', 'CONMEBOL'].includes(nac.conf)) bonus += { 1: 5, 2: 2 }[x.restavam] || 0;
    }
  }

  if (ehAnoCopa) {
    if (copaRes && copaRes.restavam === 1) {
      r.copaCampeao = montarObjCampeaoCopa(nac, true);
    } else if (copaRes && copaRes.campeao && SELECOES[copaRes.campeao] && copaRes.campeao !== nac.id) {
      r.copaCampeao = montarObjCampeaoCopa(lerSelecao(copaRes.campeao), false);
    } else {
      r.copaCampeao = montarObjCampeaoCopa(sortearCampeaoCopaMundo(nac.id), false);
    }
    registrarCampeaoCopaHistorico(ano, r.copaCampeao);
  }

  j.jogosSel += r.convocado ? r.jogos : 0; j.golsSel += r.convocado ? r.gols : 0; j.assSel += r.convocado ? r.ass : 0;
  const bdo = bolaDeOuro(bonus, titulosClubesAno, t.jogos, nota);
  r.bolaDeOuro = bdo.lugar;
  r.bolaDeOuroPosicao = bdo.bolaDeOuroPosicao;
  r.bolaDeOuroPosicaoSemVies = bdo.bolaDeOuroPosicaoSemVies;
  r.bolaDeOuroVencedor = bdo.vencedor;
  r.bolaDeOuroTop3 = bdo.top3;
  return r;
}

// ---------- evolução ----------
function evoluir(jogou, nota) {
  const j = E.j, i = j.idade, g = ehGoleiro(), efFin = efeitosFinanceiros();
  if (j.ovrTravado99) {
    j.ovr = 99;
    j.pot = Math.max(j.pot || 99, 99);
    j.forma = limitar(normal((nota ? (nota - 6.9) * 0.3 : 0.1) + efFin.forma * 0.6, 0.25), -0.4, 0.8);
    j.lesao = Math.max(0, j.lesao * 0.5);
    return;
  }
  // jogar bem empurra o teto pra cima, mas perto do topo cada ponto custa mais
  const empurrao = (nota ? limitar((nota - 6.85) * 0.8, -0.8, 0.8) : -0.6) + normal(0, 0.9);
  if (i <= 29) j.pot = limitar(j.pot + empurrao * (empurrao > 0 ? limitar((97 - j.pot) / 16, 0.05, 1) : 1), 55, 97);
  const taxa = i <= 18 ? 0.27 : i <= 21 ? 0.22 : i <= 24 ? 0.17 : i <= 27 ? 0.11 : i <= (g ? 33 : 29) ? 0.05 : 0;
  if (j.pot > j.ovr) j.ovr += (j.pot - j.ovr) * taxa * (0.3 + 0.9 * jogou) * limitar(normal(1, 0.35), 0.1, 2) * (j.foco === 'tecnica' ? 1.2 : 1) * (1 + efFin.evolucao);
  const queda = i - (g ? 34 : 30);
  if (queda > 0) j.ovr -= limitar((0.35 + queda * 0.33) * limitar(normal(1, 0.3), 0.3, 1.8) * (j.foco === 'fisico' ? 0.65 : 1) * Math.max(0.4, 1 + efFin.queda), 0, 5);
  j.ovr = limitar(j.ovr, 40, 98);
  j.forma = limitar(normal((nota ? (nota - 6.9) * 0.3 : -0.1) + efFin.forma * 0.6, 0.32), -0.8, 0.8);
  j.lesao = Math.max(0, j.lesao * 0.5);
}

function moverDivisoes(tabelas, meuId, titulosClubesAno = []) {
  let mov = null;
  const promovidos = new Set();
  const rebaixados = new Set();
  for (const pais in PAISES) {
    const p = PAISES[pais];
    for (let d = 0; d + 1 < p.ligas.length; d++) {
      const n = Math.min(p.sobe, Math.floor(p.ligas[d + 1].clubes.length / 3));
      const caem = tabelas[pais + d].slice(-n).map(l => l.id), sobem = tabelas[pais + (d + 1)].slice(0, n).map(l => l.id);
      caem.forEach(id => { clube(id).div = d + 1; clube(id).f -= 1.2; rebaixados.add(id); });
      sobem.forEach(id => { clube(id).div = d; clube(id).f += 1.6; promovidos.add(id); });
      if (caem.includes(meuId)) mov = 'Rebaixado'; if (sobem.includes(meuId)) mov = 'Promovido';
    }
  }

  // Atualiza títulos recentes (últimos 3 anos) e reputação dinâmica de todos os clubes
  const ganhoRep = {};
  for (const tc of titulosClubesAno) {
    const cl = E.clubes[tc.id];
    if (!cl) continue;
    registrarTituloClube(cl, E.ano, tc.nome, tc.tipo);
    ganhoRep[tc.id] = (ganhoRep[tc.id] || 0) + (tc.pesoRep || 3);
  }

  const anoCorte = E.ano - 3;
  for (const c of Object.values(E.clubes)) {
    // clubes oscilam com o tempo, mas tendem a voltar pro tamanho histórico
    c.f = limitar(c.f + (c.base - c.f) * 0.18 + normal(0, 0.8), 52, 91);
    if (!Array.isArray(c.titulosRecentes)) c.titulosRecentes = [];
    c.titulosRecentes = c.titulosRecentes.filter(t => t && t.ano >= anoCorte);

    if (typeof c.rep !== 'number') c.rep = repBaseClube(c);
    const baseAlvo = repBaseClube(c);
    let delta = Math.min(12, ganhoRep[c.id] || 0);
    if (promovidos.has(c.id)) delta += 2;
    if (rebaixados.has(c.id)) delta -= 3;
    if (!ganhoRep[c.id]) {
      // leve regressão natural quando passa o ano sem títulos
      if (c.rep > baseAlvo) delta -= Math.max(1, Math.round((c.rep - baseAlvo) * 0.25));
      else if (c.rep < baseAlvo - 1) delta += Math.max(1, Math.round((baseAlvo - c.rep) * 0.2));
      else if (c.rep === baseAlvo && !promovidos.has(c.id) && rnd() < 0.25) delta -= 1;
    }
    const piso = Math.max(15, baseAlvo - 16);
    const teto = Math.min(99, baseAlvo + 16);
    c.rep = Math.round(limitar(c.rep + delta, piso, teto));
  }
  return mov;
}

// ---------- fim do ano: contrato, empréstimo, mercado ----------
function fecharAno(reg) {
  E.contrato.anos--;
  reg.voltou = null;
  E.ultimoClube = null;
  if (E.dono) { reg.voltou = clube(E.dono).nome; E.ultimoClube = E.clube; E.clube = E.dono; E.dono = null; }
  E.j.idade++; E.ano++;
  E.pediuAumento = false;
  E.mod = E.proxMod || {}; E.proxMod = null;
  E.fase = 'resultado';
}
