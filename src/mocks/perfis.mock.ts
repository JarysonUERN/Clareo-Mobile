import type { Campanha, Deposito, Doacao, Instituicao, Sessao, Usuario } from '../types/models';
import {
  getCampanhas,
  getDepositos,
  getDoacoes,
  saveCampanhas,
  saveDepositos,
  saveDoacoes,
  saveInstituicao,
  saveUsuario,
} from '../services/storage';


const img = (id: string) => `https://images.unsplash.com/${id}?w=800&q=80&auto=format&fit=crop`;

export const MOCK_USUARIO_CPF: Usuario = {
  id: 'mock-user-cpf',
  nomeCompleto: 'Ana Beatriz Souza',
  email: 'ana.souza@email.com',
  telefone: '(51) 99876-5432',
  cpf: '123.456.789-00',
  dataNascimento: '12/04/1994',
  cidade: 'Porto Alegre',
  uf: 'RS',
  cep: '90035-000',
  endereco: 'Rua dos Andradas, 1234',
  receberNovidades: true,
  criadoEm: '2023-06-15T10:00:00.000Z',
};

const MOCK_DOACAO_PREFIX = 'mock-doacao-cpf';
const MOCK_DEPOSITO_PREFIX = 'mock-deposito-cpf';
const MOCK_VAQUINHA_PREFIX = 'mock-vaq-cpf';

export const MOCK_DOACOES_CPF: Doacao[] = [
  {
    id: `${MOCK_DOACAO_PREFIX}-1`,
    campanhaId: 'mock-001',
    valor: 150,
    data: '2026-10-05T14:30:00.000Z',
    status: 'concluida',
    metodoPagamento: 'Saldo da Carteira',
    recibo: 'CLR-889412',
  },
  {
    id: `${MOCK_DOACAO_PREFIX}-2`,
    campanhaId: 'mock-004',
    valor: 80,
    data: '2026-10-18T09:15:00.000Z',
    status: 'concluida',
    metodoPagamento: 'PIX',
    recibo: 'CLR-875209',
  },
  {
    id: `${MOCK_DOACAO_PREFIX}-3`,
    campanhaId: 'mock-010',
    valor: 50,
    data: '2026-10-29T19:45:00.000Z',
    status: 'pendente',
    metodoPagamento: 'Saldo da Carteira',
    recibo: 'CLR-840193',
  },
];

/** Recargas de carteira do usuário CPF mock (alimentam o saldo do histórico) */
export const MOCK_DEPOSITOS_CPF: Deposito[] = [
  {
    id: `${MOCK_DEPOSITO_PREFIX}-1`,
    valor: 300,
    data: '2026-10-15T11:40:00.000Z',
    metodoPagamento: 'Cartão de Crédito',
    recibo: 'DEP-854110',
  },
  {
    id: `${MOCK_DEPOSITO_PREFIX}-2`,
    valor: 200,
    data: '2026-10-27T08:20:00.000Z',
    metodoPagamento: 'PIX',
    recibo: 'DEP-902314',
  },
];

export const MOCK_VAQUINHAS_CPF: Campanha[] = [
  {
    id: `${MOCK_VAQUINHA_PREFIX}-1`,
    usuarioId: MOCK_USUARIO_CPF.id,
    tipo: 'vaquinha',
    categoria: 'URGENTE',
    titulo: 'Tratamento da minha cachorra Luna',
    descricaoCurta: 'Cirurgia e medicamentos da Luna, resgatada da rua há 2 anos.',
    imagemUri: img('photo-1548767797-d8c844163c4c'),
    valorArrecadado: 1240,
    metaValor: 2800,
    dataFim: '2026-11-20T23:59:59.000Z',
    cidade: MOCK_USUARIO_CPF.cidade,
    uf: MOCK_USUARIO_CPF.uf,
    qtdApoiadores: 34,
    status: 'em_andamento',
    criador: {
      tipo: 'pessoa_fisica',
      nome: MOCK_USUARIO_CPF.nomeCompleto,
      sigla: 'AS',
      apoiadores: 34,
      logoUri: null,
    },
  },
  {
    id: `${MOCK_VAQUINHA_PREFIX}-2`,
    usuarioId: MOCK_USUARIO_CPF.id,
    tipo: 'vaquinha',
    categoria: 'COMUNIDADE',
    titulo: 'Cestas básicas para os vizinhos da Vila Farrapos',
    descricaoCurta: 'Arrecadação para montar 40 cestas básicas antes do fim do mês.',
    imagemUri: img('photo-1593113598332-cd288d649433'),
    valorArrecadado: 760,
    metaValor: 2000,
    dataFim: '2026-11-28T23:59:59.000Z',
    cidade: MOCK_USUARIO_CPF.cidade,
    uf: MOCK_USUARIO_CPF.uf,
    qtdApoiadores: 21,
    status: 'em_andamento',
    criador: {
      tipo: 'pessoa_fisica',
      nome: MOCK_USUARIO_CPF.nomeCompleto,
      sigla: 'AS',
      apoiadores: 21,
      logoUri: null,
    },
  },
];

export const MOCK_INSTITUICAO_CNPJ: Instituicao = {
  id: 'mock-inst-cnpj',
  nome: 'Instituto Mãos que Ajudam',
  cnpj: '12.345.678/0001-90',
  descricao:
    'Organização sem fins lucrativos que atua desde 2015 com projetos de assistência social, educação e alimentação para famílias em situação de vulnerabilidade na região metropolitana de Porto Alegre.',
  emailContato: 'contato@maosqueajudam.org.br',
  telefone: '(51) 3333-4444',
  site: 'https://maosqueajudam.org.br',
  cidade: 'Porto Alegre',
  uf: 'RS',
  areaAtuacao: 'Assistência social',
  logoUri: img('photo-1593113598332-cd288d649433'),
  bannerUri: img('photo-1469571486292-0ba58a3f068b'),
  verificada: true,
  criadoEm: '2022-03-01T10:00:00.000Z',
};

export const MOCK_CAMPANHAS_CNPJ: Campanha[] = [
  {
    id: 'mock-camp-inst-1',
    instituicaoId: MOCK_INSTITUICAO_CNPJ.id,
    tipo: 'campanha',
    categoria: 'COMUNIDADE',
    titulo: 'Refeições solidárias de domingo',
    descricaoCurta: 'Almoços completos para 200 pessoas em situação de rua todo domingo.',
    imagemUri: img('photo-1488521787991-ed7bbaae773c'),
    valorArrecadado: 4600,
    metaValor: 6000,
    dataFim: '2026-11-30T23:59:59.000Z',
    cidade: 'Porto Alegre',
    uf: 'RS',
    qtdApoiadores: 132,
    status: 'em_andamento',
    criador: {
      tipo: 'instituicao',
      nome: MOCK_INSTITUICAO_CNPJ.nome,
      sigla: 'MA',
      apoiadores: 132,
      logoUri: MOCK_INSTITUICAO_CNPJ.logoUri,
      cnpj: MOCK_INSTITUICAO_CNPJ.cnpj,
      verificada: true,
    },
    termoAceitoEm: '2026-10-02T11:00:00.000Z',
  },
  {
    id: 'mock-camp-inst-2',
    instituicaoId: MOCK_INSTITUICAO_CNPJ.id,
    tipo: 'campanha',
    categoria: 'URGENTE',
    titulo: 'Mutirão de inverno: cobertores',
    descricaoCurta: 'Compra de 500 cobertores antes da chegada do frio intenso.',
    imagemUri: img('photo-1521038199265-bc482db0f923'),
    valorArrecadado: 2100,
    metaValor: 7500,
    dataFim: '2026-11-15T23:59:59.000Z',
    cidade: 'Porto Alegre',
    uf: 'RS',
    qtdApoiadores: 58,
    status: 'em_andamento',
    criador: {
      tipo: 'instituicao',
      nome: MOCK_INSTITUICAO_CNPJ.nome,
      sigla: 'MA',
      apoiadores: 58,
      logoUri: MOCK_INSTITUICAO_CNPJ.logoUri,
      cnpj: MOCK_INSTITUICAO_CNPJ.cnpj,
      verificada: true,
    },
    termoAceitoEm: '2026-10-10T15:30:00.000Z',
  },
];

function buildSessao(tipoUsuario: Sessao['tipoUsuario'], email: string): Sessao {
  return { tipoUsuario, email, criadoEm: new Date().toISOString() };
}

/** Grava doações + depósitos mock, substituindo os anteriores (idempotente). */
async function seedMovimentacoesCpf(): Promise<void> {
  const doacoes = await getDoacoes();
  const semDoacoesAntigas = doacoes.filter((d) => !d.id.startsWith(MOCK_DOACAO_PREFIX));
  await saveDoacoes([...semDoacoesAntigas, ...MOCK_DOACOES_CPF]);

  const depositos = await getDepositos();
  const semDepositosAntigos = depositos.filter((d) => !d.id.startsWith(MOCK_DEPOSITO_PREFIX));
  await saveDepositos([...semDepositosAntigos, ...MOCK_DEPOSITOS_CPF]);
}

export async function aplicarMockPerfilCpf(): Promise<Sessao> {
  await saveUsuario(MOCK_USUARIO_CPF);
  await seedMovimentacoesCpf();

  const campanhas = await getCampanhas();
  await saveCampanhas(campanhas.filter((c) => !c.id.startsWith(MOCK_VAQUINHA_PREFIX)));

  return buildSessao('doador', MOCK_USUARIO_CPF.email);
}

export async function aplicarMockBeneficiarioCpf(): Promise<Sessao> {
  await saveUsuario(MOCK_USUARIO_CPF);
  await seedMovimentacoesCpf();

  const campanhas = await getCampanhas();
  const semVaquinhasAntigas = campanhas.filter((c) => !c.id.startsWith(MOCK_VAQUINHA_PREFIX));
  await saveCampanhas([...semVaquinhasAntigas, ...MOCK_VAQUINHAS_CPF]);

  return buildSessao('doador', MOCK_USUARIO_CPF.email);
}

export async function aplicarMockPerfilCnpj(): Promise<Sessao> {
  await saveInstituicao(MOCK_INSTITUICAO_CNPJ);

  const campanhas = await getCampanhas();
  const semMocksAntigos = campanhas.filter((c) => c.instituicaoId !== MOCK_INSTITUICAO_CNPJ.id);
  await saveCampanhas([...semMocksAntigos, ...MOCK_CAMPANHAS_CNPJ]);

  return buildSessao('institucional', MOCK_INSTITUICAO_CNPJ.emailContato ?? '');
}
