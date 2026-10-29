import {
  CampaignUpdate,
  DonationCampaign,
  InstitutionProfile,
} from '../data/campaigns';
import {
  ApiAccountabilityReport,
  ApiCampaign,
  ApiCampaignCatalogItem,
  ApiCampaignPage,
  ApiFinancialSummary,
  ApiInstitution,
  ApiPost,
} from './publicApi';

const CAMPAIGN_IMAGE =
  'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80';
const INSTITUTION_IMAGE =
  'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=400&q=80';

const MONTHS = [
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

function toNumber(value: string | null | undefined): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDate(value: string | null): string {
  if (!value) {
    return '';
  }

  const [year, month, day] = value.slice(0, 10).split('-');
  const monthLabel = MONTHS[Number(month) - 1];

  if (!year || !monthLabel || !day) {
    return value;
  }

  return `${day} ${monthLabel} ${year}`;
}

function daysUntil(value: string | null): number {
  if (!value) {
    return 0;
  }

  const end = new Date(`${value.slice(0, 10)}T23:59:59`);
  const diff = end.getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}

function institutionName(institution: ApiInstitution): string {
  return institution.trade_name || institution.legal_name;
}

function institutionLocation(institution: ApiInstitution): string {
  return institution.address?.city || 'Não informado';
}

function campaignLocation(institution: ApiInstitution): string {
  const city = institution.address?.city;
  return city ? `${city}` : 'Brasil';
}

function mapInstitution(institution: ApiInstitution): InstitutionProfile {
  return {
    name: institutionName(institution),
    slug: institution.slug,
    cnpj: institution.cnpj || 'Não informado',
    foundedYear: 0,
    location: institutionLocation(institution),
    verified: institution.verified,
    avatarUri: INSTITUTION_IMAGE,
    mission:
      institution.description ||
      'Esta instituição ainda não cadastrou uma descrição pública.',
    website: '',
    phone: institution.mobile_phone || institution.contact_email || 'Não informado',
    credibilityScore: 0,
    transparencyRate: 0,
    beneficiariesCount: 'Não informado',
    auditsCompleted: 0,
    comments: [],
  };
}

function mapCampaign(
  campaign: ApiCampaign,
  institution: ApiInstitution,
  summary: ApiFinancialSummary
): DonationCampaign {
  return {
    id: String(campaign.id),
    institutionSlug: institution.slug,
    title: campaign.title,
    description: campaign.description,
    organizer: institutionName(institution),
    verified: institution.verified,
    location: campaignLocation(institution),
    category: 'Outros',
    isUrgent: false,
    raisedAmount: toNumber(summary.donation_income_brl),
    goalAmount: toNumber(campaign.goal_brl),
    donorsCount: 0,
    daysLeft: daysUntil(campaign.ends_on),
    imageUri: CAMPAIGN_IMAGE,
    updates: [],
  };
}

function mapPostUpdate(post: ApiPost): CampaignUpdate {
  return {
    id: `post-${post.id}`,
    date: formatDate(post.published_at),
    title: post.title,
    description: post.content,
    type: post.post_type === 'report' ? 'Prestação de Contas' : 'Atualização',
  };
}

function mapReportUpdate(report: ApiAccountabilityReport): CampaignUpdate {
  const publishedAt =
    report.published_at || report.approved_at || report.submitted_at;

  return {
    id: `report-${report.id}`,
    date: formatDate(publishedAt),
    title: report.title,
    description:
      report.summary ||
      report.review_opinion ||
      'Prestação de contas publicada pela instituição.',
    type: 'Prestação de Contas',
    amountSpent: toNumber(report.total_expense_brl),
    receiptCode: `PC-${String(report.id).padStart(4, '0')}`,
  };
}

function timestamp(value: string | null): number {
  return value ? new Date(value).getTime() : 0;
}

export function mapCatalogItem(
  item: ApiCampaignCatalogItem
): {
  campaign: DonationCampaign;
  institution: InstitutionProfile;
} {
  return {
    campaign: mapCampaign(item.campaign, item.institution, item.summary),
    institution: mapInstitution(item.institution),
  };
}

export function mapCampaignPage(
  page: ApiCampaignPage,
  posts: ApiPost[] = []
): {
  campaign: DonationCampaign;
  institution: InstitutionProfile;
  updates: CampaignUpdate[];
} {
  const reports = page.accountability_reports || [];

  const updates = [
    ...posts.map((post) => ({
      timestamp: timestamp(post.published_at),
      update: mapPostUpdate(post),
    })),
    ...reports.map((report) => ({
      timestamp: timestamp(
        report.published_at || report.approved_at || report.submitted_at
      ),
      update: mapReportUpdate(report),
    })),
  ]
    .sort((left, right) => right.timestamp - left.timestamp)
    .map((entry) => entry.update);

  return {
    campaign: {
      ...mapCampaign(page.campaign, page.institution, page.summary),
      updates,
    },
    institution: mapInstitution(page.institution),
    updates,
  };
}

export function mapFeedUpdates(
  posts: ApiPost[],
  reports: ApiAccountabilityReport[] = []
): CampaignUpdate[] {
  return [
    ...posts.map((post) => ({
      timestamp: timestamp(post.published_at),
      update: mapPostUpdate(post),
    })),
    ...reports.map((report) => ({
      timestamp: timestamp(
        report.published_at || report.approved_at || report.submitted_at
      ),
      update: mapReportUpdate(report),
    })),
  ]
    .sort((left, right) => right.timestamp - left.timestamp)
    .map((entry) => entry.update);
}
