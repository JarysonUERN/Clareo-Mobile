import type { ComentarioInstituicao } from '../types/models';

/**
 * Métricas públicas e comentários de instituições, chaveados pelo nome
 * (mesma chave usada no criador denormalizado das campanhas).
 * Adaptado dos INITIAL_INSTITUTIONS da v1 (autoria: GabrielHR0).
 *
 * TODO(backend): a API pública ainda não expõe score de credibilidade, taxa
 * de transparência, impacto, auditorias nem comentários — remover quando
 * existirem endpoints.
 */

export interface MetricasPublicasInstituicao {
  credibilidade: number;
  taxaTransparencia: number;
  impacto: string;
  auditorias: number;
  anoFundacao?: number;
  missao?: string;
  site?: string;
  telefone?: string;
}

export interface PerfilPublicoMock {
  metricas: MetricasPublicasInstituicao;
  comentarios: ComentarioInstituicao[];
}

export const PERFIS_PUBLICOS_MOCK: Record<string, PerfilPublicoMock> = {
  'Instituto Ler': {
    metricas: {
      credibilidade: 4.9,
      taxaTransparencia: 100,
      impacto: '+2.300 crianças',
      auditorias: 14,
      anoFundacao: 2016,
      missao:
        'Promover acesso à leitura e à cultura para crianças em situação de vulnerabilidade, com transparência total e auditoria aberta.',
      site: 'www.institutoler.org.br',
      telefone: '(51) 3222-1100',
    },
    comentarios: [
      {
        id: 'c-iler-1',
        autorNome: 'Mariana Costa',
        autorHandle: '@marianacosta',
        nota: 5,
        data: 'Há 2 dias',
        conteudo:
          'Acompanho o trabalho do Instituto há mais de 2 anos. Eles sempre publicam todas as notas fiscais e fotos reais das entregas.',
        doadorVerificado: true,
        curtidas: 19,
      },
      {
        id: 'c-iler-2',
        autorNome: 'Roberto Almeida',
        autorHandle: '@robertoalmeida',
        nota: 5,
        data: 'Há 5 dias',
        conteudo:
          'Organização exemplar! Participei como voluntário e vi de perto a seriedade da equipe.',
        doadorVerificado: true,
        curtidas: 11,
      },
    ],
  },
  'Cozinha Solidária': {
    metricas: {
      credibilidade: 4.9,
      taxaTransparencia: 100,
      impacto: '+90.000 refeições/ano',
      auditorias: 25,
      anoFundacao: 2018,
      missao:
        'Cozinha solidária que prepara e distribui diariamente refeições nutritivas e apoio social a famílias em vulnerabilidade.',
      site: 'www.cozinhasolidaria.org.br',
      telefone: '(51) 3105-7700',
    },
    comentarios: [
      {
        id: 'c-cs-1',
        autorNome: 'Pedro Henrique',
        autorHandle: '@pedrohenrique',
        nota: 5,
        data: 'Há 2 dias',
        conteudo:
          'Iniciativa incrível! Transparência nota 10 nos relatórios quinzenais.',
        doadorVerificado: true,
        curtidas: 18,
      },
    ],
  },
  'Instituto Serra Viva': {
    metricas: {
      credibilidade: 4.8,
      taxaTransparencia: 98,
      impacto: '+120 mil mudas plantadas',
      auditorias: 9,
      anoFundacao: 2019,
      missao:
        'Reflorestamento de áreas degradadas e educação ambiental com mutirões comunitários na Serra Gaúcha.',
      site: 'www.serraviva.eco.br',
      telefone: '(54) 3222-8899',
    },
    comentarios: [],
  },
  'Instituto Mãos que Ajudam': {
    metricas: {
      credibilidade: 4.9,
      taxaTransparencia: 100,
      impacto: '+4.500 famílias',
      auditorias: 28,
      anoFundacao: 2015,
      missao:
        'Combater a insegurança alimentar e promover dignidade para famílias em situação de vulnerabilidade com total transparência e auditoria aberta.',
      site: 'https://maosqueajudam.org.br',
      telefone: '(51) 3333-4444',
    },
    comentarios: [
      {
        id: 'c-ma-1',
        autorNome: 'Juliana Martins',
        autorHandle: '@julianamartins',
        nota: 5,
        data: 'Há 4 dias',
        conteudo:
          'Trabalho rápido e transparente. As fotos das entregas mostram que cada real doado fez diferença.',
        doadorVerificado: true,
        curtidas: 22,
      },
    ],
  },
};
