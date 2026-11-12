import type { NavigatorScreenParams } from '@react-navigation/native';
import type { TipoCampanha, TipoUsuario } from '../types/models';

export type AuthStackParamList = {
  Landing: undefined;
  Login: undefined;
  RecuperarSenha: undefined;
  Cadastro: { tipo: TipoUsuario };
};

export type MainTabParamList = {
  Home: undefined;
  Feed: undefined;
  Perfil: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  Explorar: undefined;
  CampanhaDetalhe: { campanhaId: string };
  CampanhaForm: { campanhaId?: string };
  ListaCampanhas: {
    titulo: string;
    tipo?: TipoCampanha;
    instituicaoId?: string;
    usuarioId?: string;
  };
  HistoricoTransacoes: undefined;
  PerfilPublicoInstituicao: { nome: string; slug?: string };
  Notificacoes: undefined;
  EditarPerfilUsuario: undefined;
  EditarInstituicao: undefined;
  PerfilInstitucional: undefined;
};
