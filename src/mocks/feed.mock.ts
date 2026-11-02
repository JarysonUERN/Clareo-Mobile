import type { PostFeed } from '../types/models';

/**
 * Posts de demonstração do feed social (adaptado dos INITIAL_POSTS da v1,
 * autoria: GabrielHR0, com conteúdo contextualizado para doações).
 * TODO(backend): substituir por endpoint de feed da comunidade.
 */
export const POSTS_FEED_MOCK: PostFeed[] = [
  {
    id: 'post-1',
    autorNome: 'Ana Beatriz Souza',
    autorHandle: '@anabeatriz',
    categoria: 'Vaquinha',
    tempo: 'há 45 min',
    conteudo:
      'A vaquinha do tratamento da Luna passou de 40% da meta! Muito obrigada a cada um que está ajudando. Em breve posto fotos da consulta dela.',
    curtidas: 31,
    comentarios: 8,
    curtido: true,
  },
  {
    id: 'post-2',
    autorNome: 'Instituto Ler',
    autorHandle: '@institutoler',
    categoria: 'Comunidade',
    tempo: 'há 1 h',
    conteudo:
      'As estantes da Biblioteca Comunitária Monteiro Lobato chegaram! Semana que vem começa a montagem das salas de leitura. Acompanhem a prestação de contas na campanha.',
    curtidas: 46,
    comentarios: 12,
  },
  {
    id: 'post-3',
    autorNome: 'Cozinha Solidária',
    autorHandle: '@cozinhasolidaria',
    categoria: 'Comunidade',
    tempo: 'há 2 h',
    conteudo:
      'Mais de 4.200 marmitas entregues neste mês! Preparamos e distribuímos refeições completas todos os dias ao meio-dia.',
    curtidas: 58,
    comentarios: 9,
  },
  {
    id: 'post-4',
    autorNome: 'Equipe Clareo',
    autorHandle: '@clareo',
    categoria: 'Novidade',
    tempo: 'há 3 h',
    conteudo:
      'Bem-vindos ao Clareo! Agora qualquer pessoa pode criar sua vaquinha e instituições publicam prestações de contas verificadas. Transparência em primeiro lugar.',
    curtidas: 52,
    comentarios: 14,
  },
  {
    id: 'post-5',
    autorNome: 'Camila Rocha',
    autorHandle: '@camilarocha',
    categoria: 'Comunidade',
    tempo: 'há 5 h',
    conteudo:
      'Dica rápida para quem está começando: personalize o perfil na aba inferior e explore as campanhas por cidade na aba Explorar.',
    curtidas: 18,
    comentarios: 3,
  },
];
