import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useMemo,
  ReactNode,
} from 'react';
import {
  DonationCampaign,
  DonationTransaction,
  INITIAL_TRANSACTIONS,
  InstitutionComment,
  InstitutionProfile,
  formatCurrency,
} from '../data/campaigns';
import {
  fetchCampaignCatalog,
  fetchCampaignPage,
  fetchInstitutionFeed,
} from '../services/publicApi';
import { mapCampaignPage, mapCatalogItem } from '../services/publicMappers';

export const MIN_DONATION_AMOUNT = 5;
export const MIN_DEPOSIT_AMOUNT = 10;
export const MAX_DEPOSIT_AMOUNT = 5000;

export type TransactionResultCode =
  | 'SUCCESS'
  | 'INVALID_AMOUNT'
  | 'MIN_AMOUNT'
  | 'MAX_AMOUNT'
  | 'INSUFFICIENT_BALANCE'
  | 'CAMPAIGN_NOT_FOUND'
  | 'CAMPAIGN_EXPIRED'
  | 'GOAL_ALREADY_REACHED';

export interface TransactionValidationResult {
  success: boolean;
  code: TransactionResultCode;
  message: string;
}

export interface CampaignContextData {
  campaigns: DonationCampaign[];
  institutions: Record<string, InstitutionProfile>;
  transactions: DonationTransaction[];
  walletBalance: number;
  totalDonated: number;
  totalDeposited: number;
  savedIds: string[];
  toggleSaveCampaign: (id: string) => void;
  validateDonation: (
    campaignId: string,
    amount: number
  ) => TransactionValidationResult;
  donateToCampaign: (
    id: string,
    amount: number,
    paymentMethod?: DonationTransaction['paymentMethod']
  ) => TransactionValidationResult;
  validateDeposit: (amount: number) => TransactionValidationResult;
  depositToWallet: (
    amount: number,
    paymentMethod?: 'PIX' | 'Cartão de Crédito' | 'Boleto'
  ) => TransactionValidationResult;
  getCampaignById: (id: string) => DonationCampaign | undefined;
  getInstitutionBySlug: (slug: string) => InstitutionProfile | undefined;
  getCampaignsByInstitution: (institutionSlug: string) => DonationCampaign[];
  addInstitutionComment: (
    institutionSlug: string,
    authorName: string,
    authorHandle: string,
    content: string,
    rating: number
  ) => void;
  toggleLikeInstitutionComment: (
    institutionSlug: string,
    commentId: string
  ) => void;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  loadCampaignDetails: (institutionSlug: string, campaignId: string) => Promise<void>;
}

const CampaignContext = createContext<CampaignContextData>({} as CampaignContextData);

export function CampaignProvider({ children }: { children: ReactNode }) {
  const [campaigns, setCampaigns] = useState<DonationCampaign[]>([]);
  const [institutions, setInstitutions] = useState<
    Record<string, InstitutionProfile>
  >({});
  const [transactions, setTransactions] =
    useState<DonationTransaction[]>(INITIAL_TRANSACTIONS);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const items = await fetchCampaignCatalog();
      const nextCampaigns: DonationCampaign[] = [];
      const nextInstitutions: Record<string, InstitutionProfile> = {};

      items.forEach((item) => {
        const mapped = mapCatalogItem(item);
        nextCampaigns.push(mapped.campaign);
        nextInstitutions[mapped.institution.slug || item.institution.slug] =
          mapped.institution;
      });

      setCampaigns(nextCampaigns);
      setInstitutions(nextInstitutions);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível carregar as campanhas públicas.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const loadCampaignDetails = useCallback(
    async (institutionSlug: string, campaignId: string) => {
      try {
        const [page, feed] = await Promise.all([
          fetchCampaignPage(institutionSlug, campaignId),
          fetchInstitutionFeed(institutionSlug, campaignId),
        ]);
        const mapped = mapCampaignPage(page, feed.posts);

        setInstitutions((prev) => ({
          ...prev,
          [institutionSlug]: mapped.institution,
        }));
        setCampaigns((prev) =>
          prev.map((item) =>
            item.id === campaignId
              ? {
                  ...mapped.campaign,
                  raisedAmount: Math.max(
                    item.raisedAmount,
                    mapped.campaign.raisedAmount
                  ),
                  donorsCount: Math.max(
                    item.donorsCount,
                    mapped.campaign.donorsCount
                  ),
                }
              : item
          )
        );
      } catch {
        return;
      }
    },
    []
  );

  const totalDonated = useMemo(
    () =>
      transactions
        .filter((tx) => tx.type === 'donation')
        .reduce((sum, tx) => sum + tx.amount, 0),
    [transactions]
  );

  const totalDeposited = useMemo(
    () =>
      transactions
        .filter((tx) => tx.type === 'deposit')
        .reduce((sum, tx) => sum + tx.amount, 0),
    [transactions]
  );

  const walletBalance = useMemo(
    () => Math.max(0, totalDeposited - totalDonated),
    [totalDeposited, totalDonated]
  );

  const toggleSaveCampaign = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getCurrentDateTime = () => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      date: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`,
      time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    };
  };

  const validateDonation = (
    campaignId: string,
    amount: number
  ): TransactionValidationResult => {
    const targetCampaign = campaigns.find((item) => item.id === campaignId);

    if (!targetCampaign) {
      return {
        success: false,
        code: 'CAMPAIGN_NOT_FOUND',
        message: 'A campanha selecionada não foi encontrada.',
      };
    }

    if (targetCampaign.daysLeft <= 0) {
      return {
        success: false,
        code: 'CAMPAIGN_EXPIRED',
        message: 'Esta campanha já encerrou o prazo de arrecadação.',
      };
    }

    if (targetCampaign.raisedAmount >= targetCampaign.goalAmount) {
      return {
        success: false,
        code: 'GOAL_ALREADY_REACHED',
        message: 'Esta campanha já atingiu 100% da meta estipulada!',
      };
    }

    if (!Number.isFinite(amount) || isNaN(amount) || amount <= 0) {
      return {
        success: false,
        code: 'INVALID_AMOUNT',
        message: 'Informe um valor numérico válido maior que zero.',
      };
    }

    if (amount < MIN_DONATION_AMOUNT) {
      return {
        success: false,
        code: 'MIN_AMOUNT',
        message: `O valor mínimo para doação é de ${formatCurrency(MIN_DONATION_AMOUNT)}.`,
      };
    }

    if (amount > walletBalance) {
      const missing = amount - walletBalance;
      return {
        success: false,
        code: 'INSUFFICIENT_BALANCE',
        message: `Saldo insuficiente na carteira. Seu saldo atual é de ${formatCurrency(
          walletBalance
        )} (faltam ${formatCurrency(missing)}).`,
      };
    }

    return {
      success: true,
      code: 'SUCCESS',
      message: 'Doação validada com sucesso.',
    };
  };

  const donateToCampaign = (
    id: string,
    amount: number,
    paymentMethod: DonationTransaction['paymentMethod'] = 'Saldo da Carteira'
  ): TransactionValidationResult => {
    const validation = validateDonation(id, amount);
    if (!validation.success) {
      return validation;
    }

    const targetCampaign = campaigns.find((item) => item.id === id)!;
    const normalizedAmount = Math.round(amount * 100) / 100;

    setCampaigns((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              raisedAmount: item.raisedAmount + normalizedAmount,
              donorsCount: item.donorsCount + 1,
            }
          : item
      )
    );

    const { date, time } = getCurrentDateTime();
    const randomReceipt = `CLR-${Math.floor(100000 + Math.random() * 900000)}`;

    const newTx: DonationTransaction = {
      id: `tx-${Date.now()}`,
      type: 'donation',
      campaignId: targetCampaign.id,
      campaignTitle: targetCampaign.title,
      institutionName: targetCampaign.organizer,
      institutionSlug: targetCampaign.institutionSlug,
      amount: normalizedAmount,
      date,
      time,
      paymentMethod,
      status: 'Confirmada',
      receiptCode: randomReceipt,
    };

    setTransactions((prev) => [newTx, ...prev]);

    return {
      success: true,
      code: 'SUCCESS',
      message: `Doação de ${formatCurrency(normalizedAmount)} realizada com sucesso!`,
    };
  };

  const validateDeposit = (amount: number): TransactionValidationResult => {
    if (!Number.isFinite(amount) || isNaN(amount) || amount <= 0) {
      return {
        success: false,
        code: 'INVALID_AMOUNT',
        message: 'Digite um valor numérico válido maior que zero.',
      };
    }

    if (amount < MIN_DEPOSIT_AMOUNT) {
      return {
        success: false,
        code: 'MIN_AMOUNT',
        message: `O valor mínimo para recarga é de ${formatCurrency(MIN_DEPOSIT_AMOUNT)}.`,
      };
    }

    if (amount > MAX_DEPOSIT_AMOUNT) {
      return {
        success: false,
        code: 'MAX_AMOUNT',
        message: `Por segurança, o limite máximo por recarga é de ${formatCurrency(
          MAX_DEPOSIT_AMOUNT
        )}.`,
      };
    }

    return {
      success: true,
      code: 'SUCCESS',
      message: 'Valor de recarga válido.',
    };
  };

  const depositToWallet = (
    amount: number,
    paymentMethod: 'PIX' | 'Cartão de Crédito' | 'Boleto' = 'PIX'
  ): TransactionValidationResult => {
    const validation = validateDeposit(amount);
    if (!validation.success) {
      return validation;
    }

    const normalizedAmount = Math.round(amount * 100) / 100;
    const { date, time } = getCurrentDateTime();
    const randomReceipt = `DEP-${Math.floor(100000 + Math.random() * 900000)}`;

    const newDepositTx: DonationTransaction = {
      id: `dep-${Date.now()}`,
      type: 'deposit',
      campaignTitle: 'Recarga de Saldo na Carteira',
      institutionName: 'Carteira Clareo',
      amount: normalizedAmount,
      date,
      time,
      paymentMethod,
      status: 'Confirmada',
      receiptCode: randomReceipt,
    };

    setTransactions((prev) => [newDepositTx, ...prev]);

    return {
      success: true,
      code: 'SUCCESS',
      message: `${formatCurrency(normalizedAmount)} adicionados à sua carteira via ${paymentMethod}.`,
    };
  };

  const getCampaignById = (id: string) =>
    campaigns.find((item) => item.id === id);

  const getInstitutionBySlug = (slug: string) => institutions[slug];

  const getCampaignsByInstitution = (institutionSlug: string) =>
    campaigns.filter(
      (item) =>
        item.institutionSlug === institutionSlug ||
        (!item.institutionSlug && item.organizer === institutionSlug)
    );

  const addInstitutionComment = (
    institutionSlug: string,
    authorName: string,
    authorHandle: string,
    content: string,
    rating: number
  ) => {
    const newComment: InstitutionComment = {
      id: String(Date.now()),
      authorName,
      authorHandle,
      rating,
      date: 'Agora mesmo',
      content,
      isVerifiedDonor: true,
      likes: 0,
      liked: false,
    };

    setInstitutions((prev) => {
      const target = prev[institutionSlug];
      if (!target) return prev;
      return {
        ...prev,
        [institutionSlug]: {
          ...target,
          comments: [newComment, ...target.comments],
        },
      };
    });
  };

  const toggleLikeInstitutionComment = (
    institutionSlug: string,
    commentId: string
  ) => {
    setInstitutions((prev) => {
      const target = prev[institutionSlug];
      if (!target) return prev;
      return {
        ...prev,
        [institutionSlug]: {
          ...target,
          comments: target.comments.map((comment) =>
            comment.id === commentId
              ? {
                  ...comment,
                  liked: !comment.liked,
                  likes: comment.liked ? comment.likes - 1 : comment.likes + 1,
                }
              : comment
          ),
        },
      };
    });
  };

  return (
    <CampaignContext.Provider
      value={{
        campaigns,
        institutions,
        transactions,
        walletBalance,
        totalDonated,
        totalDeposited,
        savedIds,
        toggleSaveCampaign,
        validateDonation,
        donateToCampaign,
        validateDeposit,
        depositToWallet,
        getCampaignById,
        getInstitutionBySlug,
        getCampaignsByInstitution,
        addInstitutionComment,
        toggleLikeInstitutionComment,
        isLoading,
        error,
        refresh: loadCatalog,
        loadCampaignDetails,
      }}
    >
      {children}
    </CampaignContext.Provider>
  );
}

export function useCampaigns(): CampaignContextData {
  const context = useContext(CampaignContext);
  if (!context) {
    throw new Error('useCampaigns deve ser utilizado dentro de um CampaignProvider');
  }
  return context;
}
