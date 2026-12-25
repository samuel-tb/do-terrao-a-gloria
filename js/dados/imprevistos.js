// ===== DADOS: IMPREVISTOS MÉDICOS E CRIMINAIS =====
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
