// ===== FINANÇAS, PATRIMÔNIO, STAFF, NEGÓCIOS & LEGADO =====
// Todos os valores monetários são em Reais (R$), na mesma escala de E.contrato.sal e E.j.fortuna.
const CATEGORIAS_FINANCAS = [
  { id: 'staff', nome: 'Staff & Performance', sub: 'Equipe particular que protege seu corpo, acelera sua evolução e abre portas', icone: 'staff' },
  { id: 'patrimonio', nome: 'Patrimônio & Estilo de Vida', sub: 'Da casa pra família aos luxos de estrela mundial', icone: 'patrimonio' },
  { id: 'negocios', nome: 'Negócios & Investimentos', sub: 'Renda passiva, investimentos de risco e gestão fora das quatro linhas', icone: 'negocios' },
  { id: 'legado', nome: 'Raízes & Legado', sub: 'Projetos que devolvem pro bairro e eternizam seu nome fora de campo', icone: 'legado' }
];

const CATALOGO_FINANCAS = [
  // ---------- 1. STAFF & PERFORMANCE ----------
  { id: 'fisio', cat: 'staff', nome: 'Fisioterapeuta Particular',
    desc: 'Sessões diárias de prevenção muscular e recuperação pós-jogo.',
    custo: 60000, anual: 48000, liquidez: 0, vendavel: false, dispensavel: true, maxQtd: 1,
    efeitoResumo: '-5,5% risco de lesão · -12% queda física',
    passivo: { lesao: -0.055, queda: -0.12 } },

  { id: 'nutri', cat: 'staff', nome: 'Nutricionista & Chef',
    desc: 'Cardápio sob medida para energia, peso ideal e recuperação rápida.',
    custo: 90000, anual: 72000, liquidez: 0, vendavel: false, dispensavel: true, maxQtd: 1,
    efeitoResumo: '+8% moral anual · -3% risco de lesão',
    passivo: { forma: 0.08, lesao: -0.03 } },

  { id: 'psico', cat: 'staff', nome: 'Psicólogo Esportivo',
    desc: 'Blindagem mental para pressão de clássico, críticas e oscilação.',
    custo: 110000, anual: 84000, liquidez: 0, vendavel: false, dispensavel: true, maxQtd: 1,
    efeitoResumo: '+12% moral · +2 Vestiário e +2 Treinador/ano',
    passivo: { forma: 0.12, vest: 2, tec: 2 } },

  { id: 'personal', cat: 'staff', nome: 'Personal & Analista Tático',
    desc: 'Treinos individuais e leitura de vídeo dos seus jogos e rivais.',
    custo: 220000, anual: 160000, liquidez: 0, vendavel: false, dispensavel: true, maxQtd: 1,
    efeitoResumo: '+16% evolução de OVR · +4% rendimento em campo',
    passivo: { evolucao: 0.16, rende: 0.04 } },

  { id: 'assessoria', cat: 'staff', nome: 'Assessoria de Imprensa',
    desc: 'Gestão de imagem, redes sociais e negociação de patrocínios.',
    custo: 300000, anual: 240000, liquidez: 0, vendavel: false, dispensavel: true, maxQtd: 1,
    efeitoResumo: '+4 Mídia/ano · +18% receita de publicidade',
    passivo: { mid: 4, pub: 0.18 } },

  { id: 'empresario', cat: 'staff', nome: 'Empresário de Elite',
    desc: 'Acesso direto aos grandes clubes e poder de barganha na janela.',
    custo: 900000, anual: 650000, liquidez: 0, vendavel: false, dispensavel: true, maxQtd: 1,
    efeitoResumo: '+1 proposta na janela · +15% negociação · +10% salário',
    passivo: { propostas: 1, negociar: 0.15, salOferta: 0.10 } },

  { id: 'hiperbarica', cat: 'staff', nome: 'Câmara Hiperbárica & Lab',
    desc: 'Estrutura particular de recuperação celular e fisiologia de ponta.',
    custo: 2400000, anual: 420000, liquidez: 0, vendavel: false, dispensavel: true, maxQtd: 1,
    efeitoResumo: '-7% risco de lesão · -22% queda física · +8% evolução',
    passivo: { lesao: -0.07, queda: -0.22, evolucao: 0.08 } },

  // ---------- 2. PATRIMÔNIO & ESTILO DE VIDA ----------
  { id: 'carro_pop', cat: 'patrimonio', nome: 'Carro Popular Seminovo',
    desc: 'Fim da dependência de ônibus para chegar cedo no CT.',
    custo: 45000, anual: 6000, liquidez: 0.75, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+Moral imediata · liquidez 75%',
    imediato: { forma: 0.05, vest: 1 }, passivo: {} },

  { id: 'casa_familia', cat: 'patrimonio', nome: 'Casa pra Família no Bairro',
    desc: 'O primeiro grande sonho de quem veio de baixo: tirar os pais do aluguel.',
    custo: 320000, anual: 12000, liquidez: 0.85, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+Moral · +4 Vestiário · +3 Mídia · +5 Legado',
    imediato: { forma: 0.18, mid: 3, vest: 4 }, passivo: { forma: 0.03 }, legadoPts: 5, marco: 'Comprou a casa da família' },

  { id: 'suv_luxo', cat: 'patrimonio', nome: 'SUV Importada',
    desc: 'Conforto, blindagem e presença marcante no estacionamento do clube.',
    custo: 580000, anual: 48000, liquidez: 0.70, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+4 Mídia · +1 Mídia/ano · liquidez 70%',
    imediato: { mid: 4, forma: 0.06 }, passivo: { mid: 1 } },

  { id: 'apto_alto', cat: 'patrimonio', nome: 'Apartamento de Alto Padrão',
    desc: 'Cobertura moderna com academia, vista panorâmica e privacidade.',
    custo: 2200000, anual: 110000, liquidez: 0.85, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+5 Mídia · +Moral contínua · liquidez 85%',
    imediato: { mid: 5, forma: 0.10 }, passivo: { forma: 0.03 } },

  { id: 'supercarro', cat: 'patrimonio', nome: 'Supercarro Italiano',
    desc: 'Motor V12 que vira notícia toda vez que cruza o portão do CT.',
    custo: 4500000, anual: 320000, liquidez: 0.72, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+9 Mídia · +2 Mídia/ano · liquidez 72%',
    imediato: { mid: 9, forma: 0.08 }, passivo: { mid: 2 } },

  { id: 'mansao', cat: 'patrimonio', nome: 'Mansão em Condomínio',
    desc: 'Campinho particular, piscina e o churrasco oficial do elenco na folga.',
    custo: 15000000, anual: 850000, liquidez: 0.85, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+10 Mídia · +5 Vestiário · +Moral e +2 Mídia/ano',
    imediato: { mid: 10, vest: 5, forma: 0.12 }, passivo: { forma: 0.04, mid: 2 } },

  { id: 'iate', cat: 'patrimonio', nome: 'Iate de Luxo',
    desc: 'Férias em alto-mar que rendem capa de revista todo fim de temporada.',
    custo: 38000000, anual: 2600000, liquidez: 0.65, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+12 Mídia · +6 Vestiário · +3 Mídia/ano',
    imediato: { mid: 12, vest: 6, forma: 0.08 }, passivo: { mid: 3, forma: 0.04 } },

  { id: 'jatinho', cat: 'patrimonio', nome: 'Jatinho Particular',
    desc: 'Menos desgaste em viagens de seleção e férias sob seu próprio relógio.',
    custo: 85000000, anual: 6500000, liquidez: 0.68, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+15 Mídia · -2% lesão · +3 Mídia e +Moral/ano',
    imediato: { mid: 15, forma: 0.10 }, passivo: { lesao: -0.02, mid: 3, forma: 0.05 } },

  { id: 'ilha', cat: 'patrimonio', nome: 'Ilha Particular',
    desc: 'Refúgio exclusivo digno de uma lenda do futebol mundial.',
    custo: 160000000, anual: 8000000, liquidez: 0.80, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+18 Mídia · +4 Mídia e +Moral/ano · +8 Legado',
    imediato: { mid: 18, forma: 0.15 }, passivo: { mid: 4, forma: 0.06 }, legadoPts: 8, marco: 'Comprou uma ilha particular' },

  // ---------- 3. NEGÓCIOS & INVESTIMENTOS ----------
  { id: 'renda_fixa', cat: 'negocios', nome: 'Carteira de Renda Fixa',
    desc: 'Títulos conservadores com rendimento previsível e resgate rápido.',
    custo: 100000, anual: 0, liquidez: 0.98, vendavel: true, dispensavel: false, maxQtd: 500,
    efeitoResumo: 'Seguro: +8,5% a +11% ao ano · liquidez 98%',
    retorno: { tipo: 'seguro', min: 0.085, max: 0.11, media: 0.0975, riscoTxt: 'Baixo risco' } },

  { id: 'imoveis_aluguel', cat: 'negocios', nome: 'Imóveis para Aluguel',
    desc: 'Salas comerciais e apartamentos gerando renda passiva todo mês.',
    custo: 600000, anual: 0, liquidez: 0.88, vendavel: true, dispensavel: false, maxQtd: 40,
    efeitoResumo: 'Estável: +9% a +13% a.a. (chance de reforma) · liquidez 88%',
    retorno: { tipo: 'aluguel', min: 0.09, max: 0.13, media: 0.103, riscoTxt: 'Risco baixo' } },

  { id: 'barbearia_acad', cat: 'negocios', nome: 'Rede de Barbearias & Academias',
    desc: 'Franquias com sua cara nos bairros onde a bola rola forte.',
    custo: 1500000, anual: 0, liquidez: 0.75, vendavel: true, dispensavel: false, maxQtd: 5,
    efeitoResumo: 'Moderado: +14% a +24% (risco de ano fraco) · +2 Mídia',
    imediato: { mid: 2 },
    retorno: { tipo: 'franquia', min: 0.14, max: 0.24, media: 0.154, riscoTxt: 'Risco moderado' } },

  { id: 'startup', cat: 'negocios', nome: 'Fundo de Startups',
    desc: 'Aposte em empresas de tecnologia e esportes: pode multiplicar ou quebrar.',
    custo: 2500000, anual: 0, liquidez: 0.60, vendavel: true, dispensavel: false, maxQtd: 20,
    efeitoResumo: 'Alto risco: até +85% ou prejuízo/quebra de cota',
    retorno: { tipo: 'startup', min: -0.12, max: 0.85, media: 0.22, riscoTxt: 'Alto risco' } },

  { id: 'marca_propria', cat: 'negocios', nome: 'Marca Própria Esportiva',
    desc: 'Linha de roupas e chuteiras cuja receita dispara com sua fama na mídia.',
    custo: 6000000, anual: 0, liquidez: 0.70, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+8% a +32% a.a. (escala com Mídia) · +2 Mídia/ano',
    imediato: { mid: 5 }, passivo: { mid: 2, pub: 0.08 },
    retorno: { tipo: 'marca', min: 0.08, max: 0.32, media: 0.18, riscoTxt: 'Depende da mídia' } },

  { id: 'clube_saf', cat: 'negocios', nome: 'Comprar Clube Pequeno (SAF)',
    desc: 'Vire dono de um clube formador: lucro vendendo joias ou déficit em ano ruim.',
    custo: 45000000, anual: 0, liquidez: 0.75, vendavel: true, dispensavel: false, maxQtd: 1,
    efeitoResumo: '-8% a +35% a.a. · +12 Mídia · +3 Mídia/ano · +18 Legado',
    imediato: { mid: 12 }, passivo: { mid: 3 }, legadoPts: 18, marco: 'Virou dono de clube (SAF)',
    retorno: { tipo: 'saf', min: -0.08, max: 0.35, media: 0.115, riscoTxt: 'Risco moderado-alto' } },

  // ---------- 4. RAÍZES & LEGADO ----------
  { id: 'patrocinar_varzea', cat: 'legado', nome: 'Patrocinar Time de Várzea',
    desc: 'Uniforme completo, chuteiras e inscrição pro time do bairro onde tudo começou.',
    custo: 60000, anual: 0, liquidez: 0, vendavel: false, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+5 Mídia · +4 Vestiário · +Moral · +6 Legado',
    imediato: { mid: 5, vest: 4, forma: 0.10 }, passivo: { mid: 1 }, legadoPts: 6, marco: 'Patrocinou o time de várzea do bairro' },

  { id: 'evento_beneficente', cat: 'legado', nome: 'Jogo Beneficente das Estrelas',
    desc: 'Partida festiva anual para arrecadar alimentos e juntar amigos e torcida.',
    custo: 250000, anual: 0, liquidez: 0, vendavel: false, dispensavel: false, maxQtd: 99, porTemporada: true,
    efeitoResumo: '+6 Mídia · +4 Vestiário · +3 Legado (1x por temporada)',
    imediato: { mid: 6, vest: 4, forma: 0.08 }, passivo: {}, legadoPts: 3, maxLegadoVezes: 5, marco: 'Organizou Jogo Beneficente' },

  { id: 'reformar_terrao', cat: 'legado', nome: 'Reformar o Campinho do Terrão',
    desc: 'Grama sintética, refletores e vestiário no terrão dos seus primeiros chutes.',
    custo: 900000, anual: 0, liquidez: 0, vendavel: false, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+10 Mídia · +6 Vestiário · +Moral · +14 Legado',
    imediato: { mid: 10, vest: 6, forma: 0.18 }, passivo: { mid: 1 }, legadoPts: 14, marco: 'Reformou o campinho do terrão' },

  { id: 'instituto_social', cat: 'legado', nome: 'Instituto Social no Bairro',
    desc: 'Fundo perpétuo garantindo escola, esporte e alimentação para centenas de crianças.',
    custo: 5000000, anual: 0, liquidez: 0, vendavel: false, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+14 Mídia · +8 Vestiário · +10% publicidade · +24 Legado',
    imediato: { mid: 14, vest: 8, tec: 4, forma: 0.15 }, passivo: { mid: 2, pub: 0.10 }, legadoPts: 24, marco: 'Fundou Instituto Social no bairro' },

  { id: 'ct_base', cat: 'legado', nome: 'Centro de Formação de Jovens',
    desc: 'Estrutura profissional para lapidar a próxima geração que vem do terrão.',
    custo: 22000000, anual: 0, liquidez: 0, vendavel: false, dispensavel: false, maxQtd: 1,
    efeitoResumo: '+16 Mídia · +8 Vestiário · +12% publicidade · +35 Legado',
    imediato: { mid: 16, vest: 8, tec: 6, forma: 0.18 }, passivo: { mid: 3, pub: 0.12 }, legadoPts: 35, marco: 'Inaugurou Centro de Formação de Jovens' }
];
