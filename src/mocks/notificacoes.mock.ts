import type { Notificacao } from '../types/models';

/**
 * Notificações de demonstração (adaptado da v1, autoria: GabrielHR0).
 * TODO(backend): substituir por push/endpoint de notificações.
 */
export const NOTIFICACOES_MOCK: Notificacao[] = [
  {
    id: 'notif-1',
    titulo: 'Doação confirmada',
    descricao:
      'Sua doação de R$ 150,00 para Biblioteca Comunitária Monteiro Lobato foi confirmada.',
    tempo: 'Há 2 horas',
    icone: 'doacao',
    lida: false,
  },
  {
    id: 'notif-2',
    titulo: 'Marco atingido',
    descricao: 'Cestas básicas para famílias atingidas alcançou 60% da meta. Obrigado por apoiar!',
    tempo: 'Há 1 dia',
    icone: 'marco',
    lida: false,
  },
  {
    id: 'notif-3',
    titulo: 'Nova prestação de contas',
    descricao: 'Instituto Ler publicou o relatório inicial do projeto que você apoia.',
    tempo: 'Há 3 dias',
    icone: 'transparencia',
    lida: true,
  },
  {
    id: 'notif-4',
    titulo: 'Sua vaquinha recebeu um apoio',
    descricao: 'Tratamento da minha cachorra Luna recebeu uma nova doação de R$ 30,00.',
    tempo: 'Há 5 dias',
    icone: 'apoio',
    lida: true,
  },
];
