import type { Campanha } from '../types/models';
import type {
  ApiCampaign,
  ApiCampaignCatalogItem,
  ApiFinancialSummary,
  ApiInstitution,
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

function nomeInstituicao(institution: ApiInstitution): string {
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
