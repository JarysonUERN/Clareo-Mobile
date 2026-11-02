/**
 * Design tokens globais do Clareo.
 * Referência: especificação de design (sistema de design global).
 */
import type { CategoriaCampanha } from '../types/models';

export const colors = {
  /** Azul marinho primário — títulos, ícones, botões primários, barra inferior */
  navy: '#1B3A5C',
  /** Fundo da tela */
  background: '#F5F7FC',
  /** Cards comuns */
  card: '#FFFFFF',
  cardAlt: '#FAFBFE',
  /** Cards de destaque / "sobre" / botões neutros */
  highlight: '#E6EAF3',
  /** Borda de campos (1 px) */
  border: '#D5DBE7',
  /** Texto secundário */
  textSecondary: '#5B6B85',
  /** Placeholder de inputs */
  placeholder: '#9AA7BD',
  white: '#FFFFFF',

  /** Badge "Doador" */
  badgeDoadorBg: '#D3E3FA',
  badgeDoadorText: '#1B3A5C',
  /** Badge "Instituição Parceira" */
  badgeInstituicaoBg: '#D8D8FA',
  badgeInstituicaoText: '#3730A3',
  /** Badge "Beneficiário" (doador CPF com vaquinha ativa) */
  badgeBeneficiarioBg: '#FDEBD3',
  badgeBeneficiarioText: '#C2611A',
  /** Badge de status / porcentagem */
  badgeStatusBg: '#CDEFD9',
  badgeStatusText: '#1F7A45',

  /** Botão "Sair da conta" */
  dangerBg: '#FDE8E6',
  danger: '#E5483A',

  /** Selo de verificado / links */
  link: '#2F80ED',

  /** Trilho da barra de progresso */
  track: '#E6EAF3',
} as const;

export const typography = {
  /** Título de tela (~24–28 px, bold) */
  screenTitle: { fontSize: 28, fontWeight: '700' as const, color: colors.navy },
  /** Título de seção (~20–22 px, bold, azul marinho) */
  sectionTitle: { fontSize: 20, fontWeight: '700' as const, color: colors.navy },
  /** Label de campo (~14 px, regular) */
  label: { fontSize: 14, fontWeight: '400' as const, color: colors.navy },
  /** Texto de input (~16 px) */
  input: { fontSize: 16, fontWeight: '400' as const, color: colors.navy },
  /** Texto secundário (~13–14 px) */
  secondary: { fontSize: 13, fontWeight: '400' as const, color: colors.textSecondary },
} as const;

export const radius = {
  card: 20,
  cardSmall: 14,
  input: 12,
  pill: 999,
} as const;

export const spacing = {
  /** Padding lateral padrão da tela */
  screenPadding: 16,
  /** Espaço entre cards */
  cardGap: 12,
} as const;

/** Sombra suave e difusa dos cards */
export const cardShadow = {
  shadowColor: colors.navy,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.06,
  shadowRadius: 12,
  elevation: 2,
} as const;

/* -------------------------------------------------------------------------- */
/* Fluxo de autenticação (login/cadastro) — paleta própria, sem header/nav     */
/* -------------------------------------------------------------------------- */

export const authColors = {
  /** Topo azul (com degradê para topBlueDark) */
  topBlue: '#233E5E',
  topBlueDark: '#1E3552',
  /** Botões primários e textos de destaque */
  buttonBlue: '#2B4A6F',
  /** Títulos das telas ("ENTRAR", "CRIAR CONTA") e links */
  titleBlue: '#1B3F7A',
  /** Fundo do corpo */
  bodyBg: '#FAFAFA',
  /** Inputs pill */
  inputBg: '#F0F2F7',
  /** Texto de placeholder e ícones dos inputs */
  inputText: '#3A4252',
  /** Círculo do logo */
  logoCircle: '#2F4D6E',
  /** Overlay do modal de termos */
  overlay: 'rgba(0, 0, 0, 0.4)',
  /** Alça (handle) do bottom sheet */
  handle: '#4A5568',
  /** Borda do seletor de perfil */
  selectorBorder: '#A8BCD4',
  /** Erros de validação */
  error: '#E5483A',
} as const;

export const authTypography = {
  /** Título de tela: caixa alta, bold, azul, centralizado */
  title: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: authColors.titleBlue,
    letterSpacing: 1,
    textAlign: 'center' as const,
  },
  input: { fontSize: 12, color: authColors.inputText },
  button: { fontSize: 14, fontWeight: '600' as const },
  /** Textos de apoio e links (~10 px) */
  small: { fontSize: 10, color: authColors.inputText },
} as const;

/* -------------------------------------------------------------------------- */
/* Home / Explorar — fundos, chips de filtro e cores por categoria             */
/* -------------------------------------------------------------------------- */

export const exploreColors = {
  homeBg: '#EEF0F3',
  exploreBg: '#F8F9FC',
  chipBg: '#E8EBF0',
  chipText: '#4A5568',
  track: '#E3E7EE',
} as const;

/** Cores de categoria: chip (fundo/texto) e barra de progresso do card */
export const categoryColors: Record<
  CategoriaCampanha,
  { chipBg: string; chipText: string; bar: string }
> = {
  VAQUINHA: { chipBg: '#D6EBFA', chipText: '#1B6FA8', bar: '#5BB8F0' },
  TIME: { chipBg: '#FDE7D3', chipText: '#C2611A', bar: '#F4B942' },
  URGENTE: { chipBg: '#D3F1E2', chipText: '#1F7A45', bar: '#2DBE8C' },
  COMUNIDADE: { chipBg: '#E4DCFA', chipText: '#5B3FC4', bar: '#8B5CF6' },
} as const;

/** Fallback quando a campanha não tem categoria */
export const categoryFallback = {
  chipBg: '#E8EBF0',
  chipText: '#4A5568',
  bar: colors.navy,
} as const;
