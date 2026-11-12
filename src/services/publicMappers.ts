import type { AtualizacaoCampanha, Campanha } from '../types/models';
import type {
  ApiAccountabilityReport,
  ApiCampaign,
  ApiCampaignCatalogItem,
  ApiCampaignPage,
  ApiFinancialSummary,
  ApiInstitution,
  ApiPost,
} from './publicApi';
import { siglaFromNome } from './campanhas';

/**
 * Adaptado de main:src/services/publicMappers.ts (autoria: GabrielHR0) para
 * os modelos locais (types/models.ts). O contrato original mapeava para o
 * modelo da v1 (DonationCampaign/InstitutionProfile); aqui mapeamos para
 * Campanha/CampanhaCriador.
 *
 * TODO(backend): a API não expõe categoria, UF, qtd. de apoiadores nem imagem
 * da campanha — alinhar quando os campos existirem do lado do backend.
 */

/** Placeholder enquanto a API não envia imagem da campanha */
const CAMPANHA_SEM_IMAGEM =
  'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&q=80&auto=format&fit=crop';

function toNumber(value: string | null | undefined): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function nomeInstituicao(institution: ApiInstitution): string {
  return institution.trade_name || institution.legal_name;
}

/** ends_on (date 'YYYY-MM-DD') → ISO de fim de dia local */
function endsOnToISO(endsOn: string | null): string | undefined {
  if (!endsOn) return undefined;
  const data = new Date(`${endsOn.slice(0, 10)}T23:59:59`);
  return Number.isNaN(data.getTime()) ? undefined : data.toISOString();
}

export function mapCampanhaDaApi(
  campaign: ApiCampaign,
  institution: ApiInstitution,
  summary: ApiFinancialSummary,
): Campanha {
  const nome = nomeInstituicao(institution);
  const dataFim = endsOnToISO(campaign.ends_on);
  // TODO(backend): alinhar com o enum de status da API quando documentado
  const encerrada = dataFim ? new Date(dataFim).getTime() < Date.now() : false;

  return {
    id: `api-${campaign.id}`,
    instituicaoId: `api-inst-${institution.id}`,
    tipo: 'campanha',
    titulo: campaign.title,
    descricao: campaign.description,
    descricaoCurta: campaign.description,
    imagemUri: CAMPANHA_SEM_IMAGEM,
    metaValor: toNumber(campaign.goal_brl),
    valorArrecadado: toNumber(summary.donation_income_brl),
    dataFim,
    cidade: institution.address?.city ?? null,
    uf: null,
    qtdApoiadores: 0,
    status: encerrada ? 'encerrada' : 'em_andamento',
    criador: {
      tipo: 'instituicao',
      nome,
      sigla: siglaFromNome(nome),
      apoiadores: 0,
      logoUri: null,
      cnpj: institution.cnpj ?? undefined,
      verificada: institution.verified,
      slug: institution.slug,
    },
  };
}

export function mapCatalogoDaApi(items: ApiCampaignCatalogItem[]): Campanha[] {
  return items.map((item) => mapCampanhaDaApi(item.campaign, item.institution, item.summary));
}

/* -------------------------------------------------------------------------- */
/* Transparência: posts + prestações de conta → linha do tempo da campanha     */
/* -------------------------------------------------------------------------- */

const MESES = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

function formatarDataCurta(value: string | null): string {
  if (!value) return '';
  const [year, month, day] = value.slice(0, 10).split('-');
  const monthLabel = MESES[Number(month) - 1];
  if (!year || !monthLabel || !day) return value;
  return `${day} ${monthLabel} ${year}`;
}

function timestampDe(value: string | null): number {
  return value ? new Date(value).getTime() : 0;
}

function mapPost(post: ApiPost): AtualizacaoCampanha {
  return {
    id: `post-${post.id}`,
    data: formatarDataCurta(post.published_at),
    titulo: post.title,
    descricao: post.content,
    tipo: post.post_type === 'report' ? 'Prestação de Contas' : 'Atualização',
  };
}

function mapRelatorio(report: ApiAccountabilityReport): AtualizacaoCampanha {
  const publicadoEm = report.published_at || report.approved_at || report.submitted_at;
  return {
    id: `report-${report.id}`,
    data: formatarDataCurta(publicadoEm),
    titulo: report.title,
    descricao:
      report.summary ||
      report.review_opinion ||
      'Prestação de contas publicada pela instituição.',
    tipo: 'Prestação de Contas',
    valorGasto: toNumber(report.total_expense_brl),
    recibo: `PC-${String(report.id).padStart(4, '0')}`,
  };
}

/** Atualizações públicas da instituição, mais recentes primeiro. */
export function mapAtualizacoesDePosts(posts: ApiPost[]): AtualizacaoCampanha[] {
  return posts
    .map((post) => ({ ts: timestampDe(post.published_at), item: mapPost(post) }))
    .sort((a, b) => b.ts - a.ts)
    .map((entry) => entry.item);
}

/** Une posts e prestações de conta da campanha, mais recentes primeiro. */
export function mapAtualizacoesDaApi(
  page: ApiCampaignPage,
  posts: ApiPost[] = [],
): AtualizacaoCampanha[] {
  const reports = page.accountability_reports || [];
  return [
    ...posts.map((post) => ({ ts: timestampDe(post.published_at), item: mapPost(post) })),
    ...reports.map((report) => ({
      ts: timestampDe(report.published_at || report.approved_at || report.submitted_at),
      item: mapRelatorio(report),
    })),
  ]
    .sort((a, b) => b.ts - a.ts)
    .map((entry) => entry.item);
}
