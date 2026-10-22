import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Explore: undefined;
  Notifications: undefined;
  Profile: undefined;
  DonationHistory: undefined;
  CampaignDetails: { campaignId: string };
  InstitutionProfile: { institutionName: string; fromCampaignId?: string };
};

export type MainStackParamList = MainTabParamList;

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};
