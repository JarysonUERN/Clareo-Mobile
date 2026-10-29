export type CampaignCategory =
  | 'Todas'
  | 'Urgentes'
  | 'Alimentação'
  | 'Saúde'
  | 'Educação'
  | 'Moradia'
  | 'Animais'
  | 'Outros';

export interface CampaignUpdate {
  id: string;
  date: string;
  title: string;
  description: string;
  type:
    | 'Compra de Insumos'
    | 'Entrega Realizada'
    | 'Prestação de Contas'
    | 'Marco Atingido'
    | 'Atualização';
  amountSpent?: number;
  receiptCode?: string;
  imageUri?: string;
}

export interface InstitutionComment {
  id: string;
  authorName: string;
  authorHandle: string;
  rating: number;
  date: string;
  content: string;
  isVerifiedDonor?: boolean;
  likes: number;
  liked?: boolean;
}

export interface InstitutionProfile {
  name: string;
  slug?: string;
  cnpj: string;
  foundedYear: number;
  location: string;
  verified: boolean;
  avatarUri: string;
  mission: string;
  website: string;
  phone: string;
  credibilityScore: number; // e.g., 4.9
  transparencyRate: number; // e.g., 100%
  beneficiariesCount: string;
  auditsCompleted: number;
  comments: InstitutionComment[];
}

export interface DonationCampaign {
  id: string;
  institutionSlug?: string;
  title: string;
  description: string;
  organizer: string;
  verified: boolean;
  location: string;
  category: Exclude<CampaignCategory, 'Todas' | 'Urgentes'>;
  isUrgent?: boolean;
  raisedAmount: number;
  goalAmount: number;
  donorsCount: number;
  daysLeft: number;
  imageUri: string;
  updates: CampaignUpdate[];
}

export interface DonationTransaction {
  id: string;
  type: 'donation' | 'deposit';
  campaignId?: string;
  campaignTitle: string;
  institutionName: string;
  institutionSlug?: string;
  amount: number;
  date: string;
  time: string;
  paymentMethod: 'PIX' | 'Cartão de Crédito' | 'Boleto' | 'Saldo da Carteira';
  status: 'Confirmada' | 'Processando';
  receiptCode: string;
}

export const INITIAL_TRANSACTIONS: DonationTransaction[] = [
  {
    id: 'tx-105',
    type: 'deposit',
    campaignTitle: 'Recarga de Saldo na Carteira',
    institutionName: 'Carteira Clareo',
    amount: 300,
    date: '22/10/2026',
    time: '08:20',
    paymentMethod: 'PIX',
    status: 'Confirmada',
    receiptCode: 'DEP-902314',
  },
  {
    id: 'tx-104',
    type: 'donation',
    campaignId: '1',
    campaignTitle: 'Cestas Básicas para 200 Famílias no Vale do Jequitinhonha',
    institutionName: 'Instituto Mãos que Ajudam',
    amount: 100,
    date: '21/10/2026',
    time: '19:34',
    paymentMethod: 'Saldo da Carteira',
    status: 'Confirmada',
    receiptCode: 'CLR-889412',
  },
  {
    id: 'tx-103',
    type: 'donation',
    campaignId: '2',
    campaignTitle: 'Cirurgia e Tratamento Pediátrico do Pequeno Theo',
    institutionName: 'Família Silva & Rede Solidária',
    amount: 150,
    date: '18/10/2026',
    time: '14:15',
    paymentMethod: 'Saldo da Carteira',
    status: 'Confirmada',
    receiptCode: 'CLR-875209',
  },
  {
    id: 'tx-102-dep',
    type: 'deposit',
    campaignTitle: 'Recarga de Saldo na Carteira',
    institutionName: 'Carteira Clareo',
    amount: 300,
    date: '15/10/2026',
    time: '11:40',
    paymentMethod: 'Cartão de Crédito',
    status: 'Confirmada',
    receiptCode: 'DEP-854110',
  },
  {
    id: 'tx-102',
    type: 'donation',
    campaignId: '4',
    campaignTitle: 'Reconstrução de Telhados após Chuvas Intensas',
    institutionName: 'Ação Comunitária Sul',
    amount: 50,
    date: '12/10/2026',
    time: '10:08',
    paymentMethod: 'PIX',
    status: 'Confirmada',
    receiptCode: 'CLR-840193',
  },
  {
    id: 'tx-101',
    type: 'donation',
    campaignId: '3',
    campaignTitle: 'Laboratório de Informática para Jovens da Periferia',
    institutionName: 'Projeto Futuro Digital',
    amount: 75,
    date: '05/10/2026',
    time: '21:50',
    paymentMethod: 'PIX',
    status: 'Confirmada',
    receiptCode: 'CLR-812044',
  },
];

export const INITIAL_INSTITUTIONS: Record<string, InstitutionProfile> = {
  'Instituto Mãos que Ajudam': {
    name: 'Instituto Mãos que Ajudam',
    cnpj: '14.892.301/0001-45',
    foundedYear: 2016,
    location: 'Araçuaí, MG',
    verified: true,
    avatarUri:
      'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=400&q=80',
    mission:
      'Combater a insegurança alimentar e promover dignidade para famílias rurais do Vale do Jequitinhonha com total transparência e auditoria aberta.',
    website: 'www.maosqueajudam.org.br',
    phone: '(33) 3731-4400',
    credibilityScore: 4.9,
    transparencyRate: 100,
    beneficiariesCount: '+4.500 famílias',
    auditsCompleted: 28,
    comments: [
      {
        id: 'c1',
        authorName: 'Mariana Costa',
        authorHandle: '@marianacosta',
        rating: 5,
        date: 'Há 2 dias',
        content:
          'Acompanho o trabalho do Instituto há mais de 2 anos. Eles sempre publicam todas as notas fiscais e fotos reais das entregas nas comunidades.',
        isVerifiedDonor: true,
        likes: 19,
      },
      {
        id: 'c2',
        authorName: 'Roberto Almeida',
        authorHandle: '@robertoalmeida',
        rating: 5,
        date: 'Há 5 dias',
        content:
          'Organização exemplar! Participei como voluntário na logística do mês passado e vi de perto a seriedade da equipe.',
        isVerifiedDonor: true,
        likes: 11,
      },
    ],
  },
  'Família Silva & Rede Solidária': {
    name: 'Família Silva & Rede Solidária',
    cnpj: '29.401.882/0001-12',
    foundedYear: 2021,
    location: 'Curitiba, PR',
    verified: true,
    avatarUri:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=400&q=80',
    mission:
      'Rede de apoio dedicada a viabilizar tratamentos pediátricos de alta complexidade, cirurgias e reabilitação infantil com prestação de contas hospitalar.',
    website: 'www.redesolidariapr.org.br',
    phone: '(41) 3288-9100',
    credibilityScore: 5.0,
    transparencyRate: 100,
    beneficiariesCount: '+320 crianças',
    auditsCompleted: 16,
    comments: [
      {
        id: 'c3',
        authorName: 'Fernanda Lima',
        authorHandle: '@fernandalima',
        rating: 5,
        date: 'Ontem',
        content:
          'Muito emocionante ver os recibos hospitalares anexados e o progresso do pequeno Theo. Que dê tudo certo na cirurgia!',
        isVerifiedDonor: true,
        likes: 34,
      },
    ],
  },
  'Projeto Futuro Digital': {
    name: 'Projeto Futuro Digital',
    cnpj: '33.120.774/0001-90',
    foundedYear: 2019,
    location: 'São Paulo, SP',
    verified: true,
    avatarUri:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=400&q=80',
    mission:
      'Inclusão tecnológica e formação em programação, robótica e design para jovens de escolas públicas nas periferias de São Paulo.',
    website: 'www.futurodigitalsp.org',
    phone: '(11) 4003-2190',
    credibilityScore: 4.8,
    transparencyRate: 98,
    beneficiariesCount: '+1.200 jovens',
    auditsCompleted: 21,
    comments: [
      {
        id: 'c4',
        authorName: 'Gabriel Santos',
        authorHandle: '@gabrielsantos',
        rating: 5,
        date: 'Há 3 dias',
        content:
          'Conheci o laboratório pessoalmente e fiquei impressionado com a qualidade das aulas gratuitas para os jovens.',
        isVerifiedDonor: true,
        likes: 15,
      },
    ],
  },
  'Ação Comunitária Sul': {
    name: 'Ação Comunitária Sul',
    cnpj: '19.554.109/0001-08',
    foundedYear: 2014,
    location: 'Pelotas, RS',
    verified: true,
    avatarUri:
      'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=400&q=80',
    mission:
      'Atuação emergencial na reconstrução de moradias e assistência direta a famílias atingidas por eventos climáticos na região Sul.',
    website: 'www.acaocomunitariasul.org.br',
    phone: '(53) 3225-8800',
    credibilityScore: 4.9,
    transparencyRate: 100,
    beneficiariesCount: '+2.800 famílias',
    auditsCompleted: 34,
    comments: [
      {
        id: 'c5',
        authorName: 'Juliana Martins',
        authorHandle: '@julianamartins',
        rating: 5,
        date: 'Há 4 dias',
        content:
          'Trabalho rápido e transparente. As fotos das casas reconstruídas mostram que cada real doado fez diferença.',
        isVerifiedDonor: true,
        likes: 22,
      },
    ],
  },
  'Abrigo Patas Amigas': {
    name: 'Abrigo Patas Amigas',
    cnpj: '41.209.665/0001-33',
    foundedYear: 2020,
    location: 'Belo Horizonte, MG',
    verified: false,
    avatarUri:
      'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=400&q=80',
    mission:
      'Resgate, reabilitação veterinária, castração e adoção responsável de cães e gatos em situação de abandono.',
    website: 'www.abrigopatasamigas.org',
    phone: '(31) 99210-3344',
    credibilityScore: 4.7,
    transparencyRate: 95,
    beneficiariesCount: '+650 animais salvos',
    auditsCompleted: 12,
    comments: [
      {
        id: 'c6',
        authorName: 'Carla Souza',
        authorHandle: '@carlasouza',
        rating: 5,
        date: 'Há 1 semana',
        content:
          'Adotei minha cachorrinha neste abrigo! Cuidam dos animais com muito amor e sempre mostram os pacotes de ração comprados.',
        isVerifiedDonor: true,
        likes: 14,
      },
    ],
  },
  'Coletivo Prato Cheio': {
    name: 'Coletivo Prato Cheio',
    cnpj: '22.887.410/0001-56',
    foundedYear: 2018,
    location: 'São Paulo, SP',
    verified: true,
    avatarUri:
      'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=400&q=80',
    mission:
      'Cozinha solidária que prepara e distribui diariamente refeições nutritivas e apoio social no centro de São Paulo.',
    website: 'www.coletivopratocheio.org.br',
    phone: '(11) 3105-7700',
    credibilityScore: 4.9,
    transparencyRate: 100,
    beneficiariesCount: '+90.000 refeições/ano',
    auditsCompleted: 25,
    comments: [
      {
        id: 'c7',
        authorName: 'Pedro Henrique',
        authorHandle: '@pedrohenrique',
        rating: 5,
        date: 'Há 2 dias',
        content:
          'Iniciativa incrível no centro de SP! Transparência nota 10 nos relatórios quinzenais.',
        isVerifiedDonor: true,
        likes: 18,
      },
    ],
  },
};

export const INITIAL_CAMPAIGNS: DonationCampaign[] = [
  {
    id: '1',
    title: 'Cestas Básicas para 200 Famílias no Vale do Jequitinhonha',
    description:
      'Ajude a garantir alimentação digna durante o período de estiagem para famílias em situação de vulnerabilidade extrema com entregas semanais monitoradas.',
    organizer: 'Instituto Mãos que Ajudam',
    verified: true,
    location: 'Araçuaí, MG',
    category: 'Alimentação',
    isUrgent: true,
    raisedAmount: 18450,
    goalAmount: 24000,
    donorsCount: 214,
    daysLeft: 5,
    imageUri:
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80',
    updates: [
      {
        id: 'u1',
        date: '20 Out 2026',
        title: 'Entrega do 2º lote: 80 cestas distribuídas nas comunidades rurais',
        description:
          'Nossa equipe voluntária realizou a entrega direta para 80 famílias cadastradas nas comunidades de Santana e Barreiro. Todas as assinaturas de recebimento foram auditadas.',
        type: 'Entrega Realizada',
        amountSpent: 7200,
        receiptCode: 'NF-e #004892',
        imageUri:
          'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'u2',
        date: '14 Out 2026',
        title: 'Compra atacadista de alimentos não perecíveis e itens de higiene',
        description:
          'Adquirimos 1,8 tonelada de arroz, feijão, óleo, leite em pó e kits de limpeza diretamente do distribuidor regional com 18% de desconto para ONGs.',
        type: 'Compra de Insumos',
        amountSpent: 8400,
        receiptCode: 'NF-e #004510',
      },
      {
        id: 'u3',
        date: '08 Out 2026',
        title: 'Relatório inicial e mapeamento das 200 famílias',
        description:
          'Concluímos o cadastro socioeconômico junto às lideranças comunitárias locais para priorizar famílias com crianças pequenas e idosos.',
        type: 'Prestação de Contas',
      },
    ],
  },
  {
    id: '2',
    title: 'Cirurgia e Tratamento Pediátrico do Pequeno Theo',
    description:
      'Arrecadação para custear exames especializados, medicamentos pós-operatórios e sessões intensivas de fisioterapia motora.',
    organizer: 'Família Silva & Rede Solidária',
    verified: true,
    location: 'Curitiba, PR',
    category: 'Saúde',
    isUrgent: true,
    raisedAmount: 42800,
    goalAmount: 50000,
    donorsCount: 530,
    daysLeft: 3,
    imageUri:
      'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
    updates: [
      {
        id: 'u2-1',
        date: '21 Out 2026',
        title: 'Pagamento da equipe médica e reserva do centro cirúrgico',
        description:
          'Graças às doações, quitamos os custos hospitalares prévios e os exames pré-operatórios do Theo. A cirurgia está agendada para a próxima semana!',
        type: 'Prestação de Contas',
        amountSpent: 32000,
        receiptCode: 'Recibo Hospitalar #9921',
      },
      {
        id: 'u2-2',
        date: '12 Out 2026',
        title: 'Aquisição dos medicamentos de uso contínuo',
        description:
          'Compramos os medicamentos necessários para os primeiros 60 dias de recuperação pós-cirúrgica.',
        type: 'Compra de Insumos',
        amountSpent: 4650,
        receiptCode: 'NF-e #11820',
      },
    ],
  },
  {
    id: '3',
    title: 'Laboratório de Informática para Jovens da Periferia',
    description:
      'Montagem de uma sala com 15 computadores recondicionados e oficinas gratuitas de programação e design para adolescentes.',
    organizer: 'Projeto Futuro Digital',
    verified: true,
    location: 'São Paulo, SP',
    category: 'Educação',
    isUrgent: false,
    raisedAmount: 11200,
    goalAmount: 18000,
    donorsCount: 96,
    daysLeft: 18,
    imageUri:
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80',
    updates: [
      {
        id: 'u3-1',
        date: '19 Out 2026',
        title: 'Primeiras 8 máquinas instaladas e bancadas montadas',
        description:
          'Já compramos e instalamos os 8 primeiros computadores com monitores Full HD e cabeamento de rede estruturado na sede do projeto.',
        type: 'Compra de Insumos',
        amountSpent: 8900,
        receiptCode: 'NF-e #33019',
      },
      {
        id: 'u3-2',
        date: '10 Out 2026',
        title: 'Pintura da sala e adequação elétrica concluída',
        description:
          'Com o apoio de eletricistas voluntários e os primeiros recursos da campanha, renovamos toda a fiação e iluminação da sala de aula.',
        type: 'Entrega Realizada',
        amountSpent: 1950,
        receiptCode: 'NF-e #32804',
      },
    ],
  },
  {
    id: '4',
    title: 'Reconstrução de Telhados após Chuvas Intensas',
    description:
      'Compra de telhas, madeiramento e materiais básicos de construção para 12 famílias que tiveram suas casas danificadas pelo temporal.',
    organizer: 'Ação Comunitária Sul',
    verified: true,
    location: 'Pelotas, RS',
    category: 'Moradia',
    isUrgent: true,
    raisedAmount: 27900,
    goalAmount: 35000,
    donorsCount: 312,
    daysLeft: 7,
    imageUri:
      'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=800&q=80',
    updates: [
      {
        id: 'u4-1',
        date: '20 Out 2026',
        title: '8 residências já estão com telhados novos e impermeabilizados',
        description:
          'Finalizamos a cobertura de 8 das 12 casas previstas. Estamos arrecadando o valor final para concluir as últimas 4 moradias até sexta-feira.',
        type: 'Entrega Realizada',
        amountSpent: 21400,
        receiptCode: 'NF-e #77412',
      },
    ],
  },
  {
    id: '5',
    title: 'Ração e Castração para 80 Cães Resgatados',
    description:
      'Nosso abrigo precisa repor o estoque mensal de ração, vacinas e custear o mutirão de castração deste mês.',
    organizer: 'Abrigo Patas Amigas',
    verified: false,
    location: 'Belo Horizonte, MG',
    category: 'Animais',
    isUrgent: false,
    raisedAmount: 6400,
    goalAmount: 12000,
    donorsCount: 84,
    daysLeft: 14,
    imageUri:
      'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=80',
    updates: [
      {
        id: 'u5-1',
        date: '17 Out 2026',
        title: 'Compra de 450kg de ração adulta e filhote',
        description:
          'Garantimos a alimentação dos 80 cães pelas próximas 3 semanas. Veja o registro da entrega no abrigo!',
        type: 'Compra de Insumos',
        amountSpent: 3800,
        receiptCode: 'NF-e #55102',
      },
    ],
  },
  {
    id: '6',
    title: 'Cozinha Solidária no Centro de São Paulo',
    description:
      'Distribuição diária de 300 refeições quentes e kits de higiene para pessoas em situação de rua.',
    organizer: 'Coletivo Prato Cheio',
    verified: true,
    location: 'São Paulo, SP',
    category: 'Alimentação',
    isUrgent: false,
    raisedAmount: 15300,
    goalAmount: 20000,
    donorsCount: 189,
    daysLeft: 11,
    imageUri:
      'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80',
    updates: [
      {
        id: 'u6-1',
        date: '21 Out 2026',
        title: 'Mais de 4.200 marmitas entregues neste mês',
        description:
          'Preparamos e distribuímos refeições completas todos os dias às 12h. Confira o balanço de insumos utilizados na quinzena.',
        type: 'Prestação de Contas',
        amountSpent: 11200,
        receiptCode: 'Relatório Quinzenal #10',
      },
    ],
  },
  {
    id: '7',
    title: 'Cisternas Comunitárias e Filtros de Barro para o Semiárido',
    description:
      'Instalação de reservatórios de água potável e entrega de filtros de barro para 60 famílias rurais atendidas pelo instituto.',
    organizer: 'Instituto Mãos que Ajudam',
    verified: true,
    location: 'Araçuaí, MG',
    category: 'Moradia',
    isUrgent: false,
    raisedAmount: 14200,
    goalAmount: 16000,
    donorsCount: 148,
    daysLeft: 12,
    imageUri:
      'https://images.unsplash.com/photo-1541888946425-d09bb18086f6?auto=format&fit=crop&w=800&q=80',
    updates: [
      {
        id: 'u7-1',
        date: '18 Out 2026',
        title: 'Entrega de 60 filtros de barro e início das obras das cisternas',
        description:
          'Todos os filtros já foram entregues e 3 cisternas comunitárias estão em fase final de alvenaria.',
        type: 'Entrega Realizada',
        amountSpent: 11800,
        receiptCode: 'NF-e #004780',
      },
    ],
  },
];

export function formatCurrency(value: number): string {
  return `R$ ${value.toLocaleString('pt-BR')}`;
}
