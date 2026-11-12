import type { AtualizacaoCampanha, Campanha, ComentarioInstituicao } from '../types/models';
import { PERFIS_PUBLICOS_MOCK, type MetricasPublicasInstituicao } from '../mocks/instituicoesPublicas.mock';
import { generateId, getCampanhas, getComentarios, saveComentarios } from './storage';
import { fetchInstitutionBySlug, fetchInstitutionFeed } from './publicApi';
import {
  mapAtualizacoesDePosts,
  mapCampanhaDaApi,
  nomeInstituicao,
} from './publicMappers';

/**
 * Perfil PÚBLICO de uma instituição (visão do doador) — distinto da conta
 * institucional logada. A identidade vem do criador denormalizado das
 * campanhas; métricas e comentários vêm de mocks/storage local.
 * Chave de junção: nome da instituição (mesmo critério da v1).
 *
 * TODO(backend): substituir por GET /public/institutions/:slug quando a API
 * expuser métricas e comentários.
 */

export interface PerfilPublicoInstituicao {
  nome: string;
  verificada: boolean;
  cnpj?: string;
  cidade?: string | null;
  uf?: string | null;
  logoUri?: string | null;
  slug?: string;
  metricas: MetricasPublicasInstituicao;
  comentarios: ComentarioInstituicao[];
  campanhas: Campanha[];
  atualizacoes?: AtualizacaoCampanha[];
}

const METRICAS_VAZIAS: MetricasPublicasInstituicao = {
  credibilidade: 0,
  taxaTransparencia: 0,
  impacto: 'Não informado',
  auditorias: 0,
};

export async function getPerfilPublicoInstituicao(
  nome: string,
  slug?: string,
): Promise<PerfilPublicoInstituicao | null> {
  if (slug) {
    try {
      const [profile, feed, campanhas, comentariosSalvos] = await Promise.all([
        fetchInstitutionBySlug(slug),
        fetchInstitutionFeed(slug),
        getCampanhas(),
        getComentarios(),
      ]);

      const institution = profile.institution;
      const nomeApi = nomeInstituicao(institution);
      const catalogoPorId = new Map(
        campanhas
          .filter((c) => c.criador?.slug === slug)
          .map((c) => [c.id, c] as const),
      );
      const campanhasMapeadas = profile.campaigns.map((campanha) => {
        const doCatalogo = catalogoPorId.get(`api-${campanha.id}`);
        return (
          doCatalogo ??
          mapCampanhaDaApi(campanha, institution, {
            donation_income_brl: '0.00',
            declared_income_brl: '0.00',
            expense_brl: '0.00',
            total_income_brl: '0.00',
            balance_brl: '0.00',
          })
        );
      });
      const campanhasAtivas = campanhasMapeadas.filter((c) => c.status !== 'encerrada');
      const atualizacoes = mapAtualizacoesDePosts(feed.posts);
      const mock =
        PERFIS_PUBLICOS_MOCK[nomeApi] ?? PERFIS_PUBLICOS_MOCK[nome];

      return {
        nome: nomeApi,
        verificada: institution.verified,
        cnpj: institution.cnpj ?? undefined,
        cidade: institution.address?.city ?? null,
        uf: null,
        logoUri: null,
        slug,
        metricas:
          mock?.metricas ?? {
            credibilidade: institution.verified ? 5 : 0,
            taxaTransparencia: atualizacoes.length > 0 ? 100 : 0,
            impacto: `${campanhasAtivas.length} campanhas ativas`,
            auditorias: 0,
            missao: institution.description ?? undefined,
            telefone: institution.mobile_phone ?? undefined,
          },
        comentarios:
          comentariosSalvos[nomeApi] ??
          comentariosSalvos[nome] ??
          mock?.comentarios ??
          [],
        campanhas: campanhasAtivas,
        atualizacoes,
      };
    } catch {
      // backend indisponível: cai para o perfil local por nome
    }
  }

  const [campanhas, comentariosSalvos] = await Promise.all([getCampanhas(), getComentarios()]);

  const campanhasDaInstituicao = campanhas.filter(
    (c) => c.criador?.tipo === 'instituicao' && c.criador.nome === nome,
  );
  const criador = campanhasDaInstituicao[0]?.criador;
  if (!criador) return null;

  const mock = PERFIS_PUBLICOS_MOCK[nome];
  const comentarios = comentariosSalvos[nome] ?? mock?.comentarios ?? [];

  return {
    nome: criador.nome,
    verificada: criador.verificada ?? false,
    cnpj: criador.cnpj,
    cidade: campanhasDaInstituicao[0]?.cidade,
    uf: campanhasDaInstituicao[0]?.uf,
    logoUri: criador.logoUri,
    slug: criador.slug,
    metricas: mock?.metricas ?? METRICAS_VAZIAS,
    comentarios,
    campanhas: campanhasDaInstituicao.filter((c) => c.status !== 'encerrada'),
  };
}

/** Persiste os comentários atuais da instituição (inclui seeds materializados). */
async function persistirComentarios(
  nome: string,
  comentarios: ComentarioInstituicao[],
): Promise<void> {
  const salvos = await getComentarios();
  salvos[nome] = comentarios;
  await saveComentarios(salvos);
}

export async function addComentarioInstituicao(
  nome: string,
  perfil: PerfilPublicoInstituicao,
  entrada: { autorNome: string; autorHandle: string; nota: number; conteudo: string },
): Promise<ComentarioInstituicao> {
  const comentario: ComentarioInstituicao = {
    id: generateId(),
    autorNome: entrada.autorNome,
    autorHandle: entrada.autorHandle,
    nota: entrada.nota,
    data: 'Agora mesmo',
    conteudo: entrada.conteudo,
    doadorVerificado: true,
    curtidas: 0,
  };
  await persistirComentarios(nome, [comentario, ...perfil.comentarios]);
  return comentario;
}

export async function toggleCurtidaComentario(
  nome: string,
  perfil: PerfilPublicoInstituicao,
  comentarioId: string,
): Promise<void> {
  const comentarios = perfil.comentarios.map((c) =>
    c.id === comentarioId
      ? { ...c, curtido: !c.curtido, curtidas: c.curtidas + (c.curtido ? -1 : 1) }
      : c,
  );
  await persistirComentarios(nome, comentarios);
}
