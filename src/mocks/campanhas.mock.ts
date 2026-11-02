import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Campanha } from '../types/models';
import { STORAGE_KEYS } from '../services/storage';

/**
 * Dados de demonstração para povoar a Home e o Explorar.
 * O contrato é o mesmo que o backend devolverá — ao ligar os endpoints,
 * basta remover este arquivo e a chamada do seed.
 */

const img = (id: string) => `https://images.unsplash.com/${id}?w=800&q=80&auto=format&fit=crop`;

export const MOCK_PLACEHOLDER_BUSCA = 'Ajudar o Rio Grande do Sul...';

export const MOCK_BUSCAS_RELACIONADAS = [
  'Enchentes no RS',
  'Apoio às famílias',
  'Reconstrução',
  'Ajuda humanitária',
];

export const CAMPANHAS_MOCK: Campanha[] = [
  {
    id: 'mock-001',
    tipo: 'campanha',
    categoria: 'COMUNIDADE',
    titulo: 'Biblioteca Comunitária Monteiro Lobato',
    descricaoCurta: 'Ajude a equipar salas de leitura e projetos culturais para 320 crianças.',
    imagemUri: img('photo-1503676260728-1c00da094a0b'),
    valorArrecadado: 16400,
    metaValor: 20000,
    diasRestantes: 12,
    cidade: 'Porto Alegre',
    uf: 'RS',
    qtdApoiadores: 214,
    destaque: true,
    status: 'em_andamento',
    instituicao: { nome: 'Instituto Ler', sigla: 'IL', apoiadores: 214, logoUri: null },
    atualizacoes: [
      {
        id: 'mock-att-001-1',
        data: '25 Out 2026',
        titulo: 'Compra das estantes e do primeiro lote de livros',
        descricao:
          'Adquirimos 6 estantes e 180 títulos infantis com 15% de desconto da livraria parceira.',
        tipo: 'Compra de Insumos',
        valorGasto: 6800,
        recibo: 'NF-e #004510',
      },
      {
        id: 'mock-att-001-2',
        data: '18 Out 2026',
        titulo: 'Relatório inicial do projeto',
        descricao:
          'Mapeamento das 320 crianças atendidas e cronograma das salas de leitura publicado.',
        tipo: 'Prestação de Contas',
      },
    ],
  },
  {
    id: 'mock-002',
    tipo: 'vaquinha',
    categoria: 'VAQUINHA',
    titulo: 'Aniversário solidário da Marina',
    descricaoCurta: 'Juntar surpresa e presentes para a família.',
    imagemUri: img('photo-1530103862676-de8c9debad1d'),
    valorArrecadado: 240,
    metaValor: 350,
    diasRestantes: 6,
    cidade: 'Canoas',
    uf: 'RS',
    qtdApoiadores: 18,
    status: 'em_andamento',
    instituicao: { nome: 'Família Marina', sigla: 'FM', apoiadores: 18, logoUri: null },
  },
  {
    id: 'mock-003',
    tipo: 'vaquinha',
    categoria: 'TIME',
    titulo: 'Viagem do time sub-15',
    descricaoCurta: 'Passagens e hospedagem para o torneio regional.',
    imagemUri: img('photo-1546519638-68e109498ffc'),
    valorArrecadado: 1300,
    metaValor: 2000,
    diasRestantes: 9,
    cidade: 'Caxias do Sul',
    uf: 'RS',
    qtdApoiadores: 32,
    status: 'em_andamento',
    instituicao: { nome: 'Atlético Bairro Alto', sigla: 'AB', apoiadores: 32, logoUri: null },
  },
  {
    id: 'mock-004',
    tipo: 'campanha',
    categoria: 'URGENTE',
    titulo: 'Cirurgia do Pedro',
    descricaoCurta: 'Custos de exames, cirurgia e recuperação.',
    imagemUri: img('photo-1576091160399-112ba8d25d1d'),
    valorArrecadado: 6900,
    metaValor: 12000,
    diasRestantes: 5,
    cidade: 'Porto Alegre',
    uf: 'RS',
    qtdApoiadores: 98,
    status: 'em_andamento',
    instituicao: { nome: 'Família do Pedro', sigla: 'FP', apoiadores: 98, logoUri: null },
  },
  {
    id: 'mock-005',
    tipo: 'campanha',
    categoria: 'COMUNIDADE',
    titulo: 'Horta do Bairro',
    descricaoCurta: 'Sementes, canteiros e materiais para o espaço coletivo.',
    imagemUri: img('photo-1416879595882-3373a0480b5b'),
    valorArrecadado: 1850,
    metaValor: 3000,
    diasRestantes: 9,
    cidade: 'Gramado',
    uf: 'RS',
    qtdApoiadores: 45,
    status: 'em_andamento',
    instituicao: { nome: 'Associação Vila Verde', sigla: 'VV', apoiadores: 45, logoUri: null },
  },
  {
    id: 'mock-006',
    tipo: 'campanha',
    categoria: 'COMUNIDADE',
    titulo: 'Educação para Todos',
    descricaoCurta: 'Material escolar e reforço para alunos da rede pública.',
    imagemUri: img('photo-1509062522246-3755977927d7'),
    valorArrecadado: 12500,
    metaValor: 25000,
    diasRestantes: 14,
    cidade: 'Porto Alegre',
    uf: 'RS',
    qtdApoiadores: 167,
    status: 'em_andamento',
    instituicao: { nome: 'Fundação Horizonte', sigla: 'FH', apoiadores: 167, logoUri: null },
  },
  {
    id: 'mock-007',
    tipo: 'campanha',
    categoria: 'URGENTE',
    titulo: 'Saúde para a Comunidade',
    descricaoCurta: 'Equipamentos para a nova sala de atendimento do bairro.',
    imagemUri: img('photo-1579684385127-1ef15d508118'),
    valorArrecadado: 8200,
    metaValor: 15000,
    diasRestantes: 21,
    cidade: 'Caxias do Sul',
    uf: 'RS',
    qtdApoiadores: 89,
    status: 'em_andamento',
    instituicao: { nome: 'ONG Viver Bem', sigla: 'VB', apoiadores: 89, logoUri: null },
  },
  {
    id: 'mock-008',
    tipo: 'campanha',
    categoria: 'COMUNIDADE',
    titulo: 'Reflorestamento da Serra',
    descricaoCurta: 'Mudas nativas e mutirões de plantio na encosta.',
    imagemUri: img('photo-1441974231531-c6227db76b6e'),
    valorArrecadado: 72000,
    metaValor: 100000,
    diasRestantes: 10,
    cidade: 'Gramado',
    uf: 'RS',
    qtdApoiadores: 412,
    status: 'em_andamento',
    instituicao: { nome: 'Instituto Serra Viva', sigla: 'SV', apoiadores: 412, logoUri: null },
  },
  {
    id: 'mock-009',
    tipo: 'vaquinha',
    categoria: 'URGENTE',
    titulo: 'Reforma do telhado da Dona Zilda',
    descricaoCurta: 'Telhas e mão de obra antes do período de chuvas.',
    imagemUri: img('photo-1488521787991-ed7bbaae773c'),
    valorArrecadado: 890,
    metaValor: 1500,
    diasRestantes: 4,
    cidade: 'Porto Alegre',
    uf: 'RS',
    qtdApoiadores: 27,
    status: 'em_andamento',
    instituicao: { nome: 'Vizinhos Unidos', sigla: 'VU', apoiadores: 27, logoUri: null },
  },
  {
    id: 'mock-010',
    tipo: 'campanha',
    categoria: 'URGENTE',
    titulo: 'Cestas básicas para famílias atingidas',
    descricaoCurta: 'Alimentos e itens de higiene para 120 famílias desabrigadas.',
    imagemUri: img('photo-1593113598332-cd288d649433'),
    valorArrecadado: 5300,
    metaValor: 8000,
    diasRestantes: 7,
    cidade: 'Porto Alegre',
    uf: 'RS',
    qtdApoiadores: 76,
    status: 'em_andamento',
    instituicao: { nome: 'Cozinha Solidária', sigla: 'CS', apoiadores: 76, logoUri: null },
    atualizacoes: [
      {
        id: 'mock-att-010-1',
        data: '27 Out 2026',
        titulo: 'Entrega do 1º lote: 45 cestas distribuídas',
        descricao:
          'Entrega direta para 45 famílias cadastradas, com assinaturas de recebimento auditadas.',
        tipo: 'Entrega Realizada',
        valorGasto: 3100,
        recibo: 'NF-e #008812',
      },
    ],
  },
  {
    id: 'mock-011',
    tipo: 'campanha',
    categoria: 'TIME',
    titulo: 'Uniformes para o projeto gol',
    descricaoCurta: 'Uniformes e materiais esportivos para 60 crianças.',
    imagemUri: img('photo-1574629810360-7efbbe195018'),
    valorArrecadado: 2400,
    metaValor: 4000,
    diasRestantes: 15,
    cidade: 'Canoas',
    uf: 'RS',
    qtdApoiadores: 54,
    status: 'em_andamento',
    instituicao: { nome: 'Projeto Gol', sigla: 'PG', apoiadores: 54, logoUri: null },
  },
  {
    id: 'mock-012',
    tipo: 'campanha',
    categoria: 'COMUNIDADE',
    titulo: 'Praça verde revitalizada',
    descricaoCurta: 'Bancos, playground e arborização da praça central.',
    imagemUri: img('photo-1466692476868-aef1dfb1e735'),
    valorArrecadado: 3100,
    metaValor: 5000,
    diasRestantes: 18,
    cidade: 'Novo Hamburgo',
    uf: 'RS',
    qtdApoiadores: 41,
    status: 'em_andamento',
    instituicao: { nome: 'Amigos da Praça', sigla: 'AP', apoiadores: 41, logoUri: null },
  },
];

/**
 * TODO(backend): remover o seed quando os endpoints de campanhas existirem.
 * Grava os mocks apenas se a chave nunca foi escrita (primeira abertura).
 */
export async function seedCampanhasIfEmpty(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.campanhas);
    if (raw !== null) return;
    await AsyncStorage.setItem(STORAGE_KEYS.campanhas, JSON.stringify(CAMPANHAS_MOCK));
  } catch {
    // seed é best-effort: falha silenciosa não deve impedir o app de abrir
  }
}
