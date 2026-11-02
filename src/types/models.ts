/**
 * Modelos de dados persistidos no AsyncStorage (sem backend por enquanto).
 */

export type StatusDoacao = 'concluida' | 'pendente' | 'cancelada';

export type StatusCampanha = 'em_andamento' | 'encerrada';

export type TipoAtualizacao =
  | 'Compra de Insumos'
  | 'Entrega Realizada'
  | 'Prestação de Contas'
  | 'Marco Atingido'
  | 'Atualização';

/**
 * Registro público de transparência da campanha (posts e prestações de conta).
 * Contrato inspirado na API pública (posts + accountability_reports).
 */
export interface AtualizacaoCampanha {
  id: string;
  /** Data curta formatada (ex.: "20 Out 2026") */
  data: string;
  titulo: string;
  descricao: string;
  tipo: TipoAtualizacao;
  valorGasto?: number;
  recibo?: string;
  imagemUri?: string | null;
}

export type TipoCampanha = 'campanha' | 'vaquinha';

export type CategoriaCampanha = 'VAQUINHA' | 'TIME' | 'URGENTE' | 'COMUNIDADE';

export type TipoCriadorCampanha = 'pessoa_fisica' | 'instituicao';

/** Instituição denormalizada dentro da campanha (como um endpoint REST devolveria) */
export interface CampanhaInstituicao {
  nome: string;
  sigla: string;
  apoiadores: number;
  logoUri?: string | null;
}

/**
 * Criador da campanha denormalizado (como um endpoint REST devolveria).
 * Generaliza `CampanhaInstituicao` para suportar também vaquinhas de CPF.
 */
export interface CampanhaCriador {
  tipo: TipoCriadorCampanha;
  nome: string;
  sigla: string;
  apoiadores: number;
  logoUri?: string | null;
  /** Somente quando tipo = 'instituicao' */
  cnpj?: string;
  verificada?: boolean;
  /** Slug da instituição na API pública (endpoints são keyeados por slug) */
  slug?: string;
}

export type TipoUsuario = 'doador' | 'institucional';

/** Sessão local persistida (pula o login enquanto existir) */
export interface Sessao {
  tipoUsuario: TipoUsuario;
  email: string;
  /** ISO 8601 */
  criadoEm: string;
}

export interface Usuario {
  id: string;
  nomeCompleto: string;
  email: string;
  telefone?: string;
  /** 000.000.000-00 */
  cpf?: string;
  /** SHA-256 da senha (nunca em texto puro) */
  senhaHash?: string;
  /** dd/mm/aaaa */
  dataNascimento?: string;
  cidade?: string;
  uf?: string;
  cep?: string;
  endereco?: string;
  fotoUri?: string;
  receberNovidades?: boolean;
  /** ISO 8601 */
  criadoEm: string;
}

export interface Instituicao {
  id: string;
  nome: string;
  /** 00.000.000/0000-00 */
  cnpj?: string;
  /** SHA-256 da senha (nunca em texto puro) */
  senhaHash?: string;
  descricao?: string;
  emailContato?: string;
  telefone?: string;
  site?: string;
  cidade?: string;
  uf?: string;
  areaAtuacao?: string;
  logoUri?: string;
  bannerUri?: string;
  verificada?: boolean;
  /** ISO 8601 */
  criadoEm: string;
}

export type MetodoPagamento = 'PIX' | 'Cartão de Crédito' | 'Boleto' | 'Saldo da Carteira';

export interface Doacao {
  id: string;
  campanhaId: string;
  /** Valor em reais (ex.: 150.5 = R$ 150,50) */
  valor: number;
  /** ISO 8601 */
  data: string;
  status: StatusDoacao;
  metodoPagamento?: MetodoPagamento;
  /** Código do comprovante (ex.: CLR-889412) */
  recibo?: string;
}

/** Post da comunidade no feed social */
export interface PostFeed {
  id: string;
  autorNome: string;
  autorHandle: string;
  categoria: string;
  /** Texto curto (ex.: "há 15 min") */
  tempo: string;
  conteudo: string;
  curtidas: number;
  comentarios: number;
  curtido?: boolean;
}

export type IconeNotificacao = 'doacao' | 'marco' | 'transparencia' | 'apoio';

/** Notificação in-app do doador (mock local por enquanto) */
export interface Notificacao {
  id: string;
  titulo: string;
  descricao: string;
  /** Texto curto (ex.: "Há 2 horas") */
  tempo: string;
  icone: IconeNotificacao;
  lida?: boolean;
}

/** Comentário público no perfil de uma instituição */
export interface ComentarioInstituicao {
  id: string;
  autorNome: string;
  autorHandle: string;
  /** 1–5 */
  nota: number;
  /** Texto curto (ex.: "Há 2 dias") */
  data: string;
  conteudo: string;
  doadorVerificado?: boolean;
  curtidas: number;
  curtido?: boolean;
}

/** Recarga de saldo da carteira local (sem gateway de pagamento por enquanto) */
export interface Deposito {
  id: string;
  /** Valor em reais */
  valor: number;
  /** ISO 8601 */
  data: string;
  metodoPagamento: Exclude<MetodoPagamento, 'Saldo da Carteira'>;
  /** Código do comprovante (ex.: DEP-902314) */
  recibo: string;
}

export interface Campanha {
  id: string;
  /** Vínculo com a conta local da instituição (quando criada no app) */
  instituicaoId?: string;
  /** Vínculo com a conta local do usuário CPF (vaquinhas pessoais criadas no app) */
  usuarioId?: string;
  tipo?: TipoCampanha;
  categoria?: CategoriaCampanha;
  titulo: string;
  descricaoCurta?: string;
  /** Descrição completa (tela de detalhe da campanha) */
  descricao?: string;
  imagemUri?: string | null;
  valorArrecadado: number;
  metaValor: number;
  /** ISO 8601 — data de encerramento; os dias restantes são calculados a partir dela */
  dataFim?: string;
  /** Estático (mocks); campanhas criadas no app usam dataFim */
  diasRestantes?: number;
  cidade?: string | null;
  uf?: string | null;
  qtdApoiadores?: number;
  status?: StatusCampanha;
  destaque?: boolean;
  /** @deprecated Legado — usar `criador`. Mantido para campanhas já gravadas. */
  instituicao?: CampanhaInstituicao;
  /** Criador denormalizado; quando ausente, ler o campo legado `instituicao` */
  criador?: CampanhaCriador;
  /** ISO 8601 — aceite do termo de responsabilidade legal (campanhas institucionais) */
  termoAceitoEm?: string;
  /** Linha do tempo pública de transparência (posts + prestações de conta) */
  atualizacoes?: AtualizacaoCampanha[];
}
