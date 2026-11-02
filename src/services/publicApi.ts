import { apiFetch } from './api';

export interface ApiAddress {
  street: string;
  number: string;
  neighborhood: string;
  postal_code: string;
  complement: string | null;
  city: string | null;
}

export interface ApiInstitution {
  id: number;
  legal_name: string;
  trade_name: string | null;
  slug: string;
  description: string | null;
  cnpj: string | null;
  address: ApiAddress | null;
  contact_email: string | null;
  mobile_phone: string | null;
  registration_status: string;
  verified: boolean;
  status: string;
  accepts_donations: boolean;
  withdraws_on_its_own: boolean;
}

export interface ApiCampaign {
  id: number;
  institution_id: number;
  title: string;
  description: string;
  goal_brl: string;
  starts_on: string | null;
  ends_on: string | null;
  status: string;
}

export interface ApiFinancialSummary {
  donation_income_brl: string;
  declared_income_brl: string;
  expense_brl: string;
  total_income_brl: string;
  balance_brl: string;
}

export interface ApiCampaignCatalogItem {
  institution: ApiInstitution;
  campaign: ApiCampaign;
  summary: ApiFinancialSummary;
}

export interface ApiPost {
  id: number;
  campaign_id: number | null;
  title: string;
  content: string;
  post_type: 'update' | 'report';
  status: string;
  published_at: string | null;
}

export interface ApiAccountabilityReport {
  id: number;
  institution_id: number;
  campaign_id: number | null;
  title: string;
  summary: string | null;
  period_start: string | null;
  period_end: string | null;
  status: string;
  submitted_at: string | null;
  review_started_at: string | null;
  approved_at: string | null;
  published_at: string | null;
  review_opinion: string | null;
  review_notes: string | null;
  total_income_brl: string;
  total_expense_brl: string;
  balance_brl: string;
}

export interface ApiCampaignPage {
  institution: ApiInstitution;
  campaign: ApiCampaign;
  summary: ApiFinancialSummary;
  accountability_reports: ApiAccountabilityReport[];
}

export interface ApiInstitutionProfile {
  institution: ApiInstitution;
  summary: ApiFinancialSummary;
  campaigns: ApiCampaign[];
}

export interface ApiInstitutionFeed {
  institution: ApiInstitution;
  posts: ApiPost[];
}

export async function fetchCampaignCatalog(): Promise<ApiCampaignCatalogItem[]> {
  const response = await apiFetch<{ campaigns: ApiCampaignCatalogItem[] }>(
    '/public/campaigns'
  );
  return response.campaigns;
}

export async function fetchInstitutionBySlug(
  slug: string
): Promise<ApiInstitutionProfile> {
  return apiFetch<ApiInstitutionProfile>(
    `/public/institutions/${encodeURIComponent(slug)}`
  );
}

export async function fetchCampaignPage(
  slug: string,
  campaignId: string
): Promise<ApiCampaignPage> {
  return apiFetch<ApiCampaignPage>(
    `/public/institutions/${encodeURIComponent(slug)}/campaigns/${encodeURIComponent(campaignId)}`
  );
}

export async function fetchInstitutionFeed(
  slug: string,
  campaignId?: string
): Promise<ApiInstitutionFeed> {
  const query = campaignId
    ? `?campaign_id=${encodeURIComponent(campaignId)}`
    : '';

  return apiFetch<ApiInstitutionFeed>(
    `/public/institutions/${encodeURIComponent(slug)}/feed${query}`
  );
}

export async function fetchPublishedReports(
  slug: string,
  campaignId?: string
): Promise<{
  institution: ApiInstitution;
  accountability_reports: ApiAccountabilityReport[];
}> {
  const query = campaignId
    ? `?campaign_id=${encodeURIComponent(campaignId)}`
    : '';

  return apiFetch(
    `/public/institutions/${encodeURIComponent(slug)}/accountability_reports${query}`
  );
}
