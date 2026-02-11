export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: 'pedagio' | 'tecnologia' | 'manutencao' | 'mercado' | 'seguranca';
  date: string;
}

export interface Recipe {
  id: string;
  name: string;
  prepTime: string;
  ingredients: string[];
  steps: string[];
  difficulty: 'facil' | 'medio';
}

export interface LegislationSection {
  id: string;
  title: string;
  content: string;
}

export const newsItems: NewsItem[] = [
  {
    id: '1',
    title: 'Novas regras de pedágio na BR-101',
    summary: 'O Governo Federal anunciou mudanças nas tarifas de pedágio para veículos de carga na BR-101. Os caminhões com mais de 3 eixos terão desconto progressivo a partir de março. A medida visa reduzir o custo do frete e estimular o transporte rodoviário.',
    category: 'pedagio',
    date: '10 Fev 2026',
  },
  {
    id: '2',
    title: 'Lançamento de novo modelo de caminhão elétrico',
    summary: 'A fabricante nacional apresentou seu primeiro caminhão 100% elétrico com autonomia de 400 km. O modelo é voltado para entregas urbanas e promete reduzir custos operacionais em até 60%. Primeiras unidades chegam ao mercado no segundo semestre.',
    category: 'tecnologia',
    date: '08 Fev 2026',
  },
  {
    id: '3',
    title: 'Dicas de manutenção para o período de chuvas',
    summary: 'Com a temporada de chuvas, especialistas recomendam atenção redobrada com pneus, limpadores de para-brisa e sistema de freios. Verifique a calibragem dos pneus semanalmente e troque as palhetas a cada 6 meses para garantir visibilidade.',
    category: 'manutencao',
    date: '05 Fev 2026',
  },
  {
    id: '4',
    title: 'Recorde de safra de grãos impulsiona frete rodoviário',
    summary: 'A safra 2025/2026 bateu recorde com 320 milhões de toneladas de grãos. O aumento da demanda por transporte rodoviário elevou os valores de frete em até 15% nas principais rotas do Centro-Oeste para os portos.',
    category: 'mercado',
    date: '03 Fev 2026',
  },
  {
    id: '5',
    title: 'Segurança: Lugar de descanso é fora da pista',
    summary: 'O DNIT reforça a importância de utilizar áreas de descanso e postos de parada para dormir. Parar no acostamento é infração grave e coloca em risco a vida do motorista e de outros usuários da via. Planeje suas paradas com antecedência.',
    category: 'seguranca',
    date: '01 Fev 2026',
  },
];

export const recipes: Recipe[] = [
  {
    id: '1',
    name: 'Miojo Turbinado',
    prepTime: '10 min',
    ingredients: ['1 pacote de miojo', '1 ovo', '1 salsicha picada', 'Tempero a gosto'],
    steps: ['Ferva a água no fogareiro', 'Cozinhe o miojo por 3 min', 'Adicione o ovo e a salsicha', 'Tempere e sirva quente'],
    difficulty: 'facil',
  },
  {
    id: '2',
    name: 'Sanduíche de Atum',
    prepTime: '5 min',
    ingredients: ['Pão de forma', '1 lata de atum', 'Maionese', 'Tomate', 'Sal e orégano'],
    steps: ['Escorra o atum', 'Misture com maionese e temperos', 'Monte o sanduíche com fatias de tomate', 'Pronto para comer!'],
    difficulty: 'facil',
  },
  {
    id: '3',
    name: 'Café com Pão na Chapa',
    prepTime: '8 min',
    ingredients: ['Pão francês', 'Manteiga', 'Café solúvel', 'Açúcar', 'Água quente'],
    steps: ['Aqueça a chapa/frigideira', 'Corte o pão ao meio e passe manteiga', 'Doure na chapa dos dois lados', 'Prepare o café e aproveite'],
    difficulty: 'facil',
  },
  {
    id: '4',
    name: 'Farofa de Charque',
    prepTime: '15 min',
    ingredients: ['Farinha de mandioca', 'Charque desfiado (pronto)', 'Cebola picada', 'Manteiga', 'Ovo'],
    steps: ['Derreta a manteiga no fogareiro', 'Refogue a cebola até dourar', 'Adicione o charque e o ovo mexido', 'Acrescente a farinha e mexa bem'],
    difficulty: 'medio',
  },
  {
    id: '5',
    name: 'Vitamina de Banana',
    prepTime: '3 min',
    ingredients: ['2 bananas', 'Leite (caixinha)', 'Açúcar ou mel', 'Aveia (opcional)'],
    steps: ['Amasse as bananas com garfo em um copo', 'Adicione o leite e o açúcar', 'Misture bem (ou use mixer portátil)', 'Adicione aveia para mais energia'],
    difficulty: 'facil',
  },
];

export const legislationSections: LegislationSection[] = [
  {
    id: '1',
    title: 'Art. 235-C - Jornada de Trabalho',
    content: 'A jornada diária de trabalho do motorista profissional será de 8 (oito) horas, admitindo-se a sua prorrogação por até 2 (duas) horas extraordinárias. O excesso de horas de trabalho realizado em um dia poderá ser compensado pela correspondente diminuição em outro dia.',
  },
  {
    id: '2',
    title: 'Art. 235-D - Tempo de Direção',
    content: 'O motorista profissional que trabalha em regime de direção por período que exceda 5 (cinco) horas e 30 (trinta) minutos será obrigado a fazer intervalo de, no mínimo, 30 (trinta) minutos para descanso a cada 5 (cinco) horas e 30 (trinta) minutos de direção, podendo ser fracionado o período de direção e o intervalo de descanso.',
  },
  {
    id: '3',
    title: 'Art. 235-E - Descanso Diário',
    content: 'Ao final de cada jornada diária, o motorista profissional terá direito a descanso de, no mínimo, 11 (onze) horas. As 11 (onze) horas de descanso podem ser fracionadas em períodos de, no mínimo, 8 (oito) horas no primeiro período e 3 (três) horas no segundo período, devendo ambos os períodos ser usufruídos nas 24 (vinte e quatro) horas seguintes ao fim da jornada anterior.',
  },
  {
    id: '4',
    title: 'Art. 235-E §4° - Descanso Semanal',
    content: 'O motorista profissional terá direito a descanso semanal remunerado de 35 (trinta e cinco) horas, que coincidirá, no todo ou em parte, com o domingo. Nas viagens de longa distância com duração superior a 7 (sete) dias, o descanso semanal será de 24 (vinte e quatro) horas por semana ou fração trabalhada, sem prejuízo do intervalo de repouso diário de 11 (onze) horas.',
  },
  {
    id: '5',
    title: 'Art. 235-F - Tempo de Espera',
    content: 'Ao tempo de espera aplicam-se as seguintes regras: I - em nenhuma hipótese será computado como jornada de trabalho nem ensejará o pagamento de qualquer remuneração; II - será indenizado na proporção de 30% (trinta por cento) do salário-hora normal; III - poderá ser cumprido com o veículo em movimento quando o motorista profissional estiver em dupla na cabine do veículo.',
  },
  {
    id: '6',
    title: 'Art. 235-G - Viagem de Longa Distância',
    content: 'É considerada viagem de longa distância aquela em que o motorista profissional permanece fora da base da empresa, matriz ou filial e de sua residência por mais de 24 (vinte e quatro) horas. Nas viagens de longa distância, o repouso diário pode ser feito no veículo ou em alojamento do empregador.',
  },
  {
    id: '7',
    title: 'Art. 235-H - Controle de Jornada',
    content: 'O controle da jornada de trabalho e do tempo de direção do motorista profissional será feito de maneira fidedigna pelo empregador, podendo ser utilizado diário de bordo, papeleta, ficha de trabalho externo, ou meios eletrônicos instalados nos veículos, conforme norma do Contran.',
  },
  {
    id: '8',
    title: 'Penalidades - Infrações de Trânsito',
    content: 'Dirigir por mais de 5h30 sem intervalo de descanso: infração média (4 pontos, multa R$ 130,16). Dirigir por mais de 10h por dia: infração grave (5 pontos, multa R$ 195,23). Não respeitar o descanso mínimo de 11h: infração grave (5 pontos, multa R$ 195,23). O veículo pode ser retido até regularização do tempo de descanso.',
  },
];
