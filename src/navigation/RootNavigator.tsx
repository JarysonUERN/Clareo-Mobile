import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import BottomNavBar, { type BottomNavTab } from '../components/BottomNavBar';
import HomeScreen from '../screens/HomeScreen';
import FeedScreen from '../screens/FeedScreen';
import ExplorarScreen from '../screens/ExplorarScreen';
import CampanhaDetalheScreen from '../screens/CampanhaDetalheScreen';
import CampanhaFormScreen from '../screens/CampanhaFormScreen';
import ListaCampanhasScreen from '../screens/ListaCampanhasScreen';
import HistoricoTransacoesScreen from '../screens/HistoricoTransacoesScreen';
import PerfilPublicoInstituicaoScreen from '../screens/PerfilPublicoInstituicaoScreen';
import NotificacoesScreen from '../screens/NotificacoesScreen';
import VisualizarPerfilUsuarioScreen from '../screens/VisualizarPerfilUsuarioScreen';
import VisualizarPerfilInstitucionalScreen from '../screens/VisualizarPerfilInstitucionalScreen';
import EditarPerfilUsuarioScreen from '../screens/EditarPerfilUsuarioScreen';
import EditarInstituicaoScreen from '../screens/EditarInstituicaoScreen';
import AuthNavigator from './AuthNavigator';
import { useSession } from '../services/session';
import { colors } from '../theme';
import type { MainTabParamList, RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const routeName = state.routes[state.index]?.name;
  const active: BottomNavTab =
    routeName === 'Perfil' ? 'perfil' : routeName === 'Feed' ? 'feed' : 'home';
  return (
    <BottomNavBar
      active={active}
      onNavigate={(tab) =>
        navigation.navigate(tab === 'home' ? 'Home' : tab === 'feed' ? 'Feed' : 'Perfil')
      }
    />
  );
}

function PerfilTabScreen() {
  const { session } = useSession();
  return session?.tipoUsuario === 'institucional' ? (
    <VisualizarPerfilInstitucionalScreen insideTab />
  ) : (
    <VisualizarPerfilUsuarioScreen />
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Feed" component={FeedScreen} />
      <Tab.Screen name="Perfil" component={PerfilTabScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { session, loading } = useSession();

  if (loading) {
    return <View style={styles.splash} />;
  }

  if (!session) {
    return <AuthNavigator />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="Explorar" component={ExplorarScreen} />
      <Stack.Screen name="CampanhaDetalhe" component={CampanhaDetalheScreen} />
      <Stack.Screen name="CampanhaForm" component={CampanhaFormScreen} />
      <Stack.Screen name="ListaCampanhas" component={ListaCampanhasScreen} />
      <Stack.Screen name="HistoricoTransacoes" component={HistoricoTransacoesScreen} />
      <Stack.Screen name="PerfilPublicoInstituicao" component={PerfilPublicoInstituicaoScreen} />
      <Stack.Screen name="Notificacoes" component={NotificacoesScreen} />
      <Stack.Screen name="EditarPerfilUsuario" component={EditarPerfilUsuarioScreen} />
      <Stack.Screen name="EditarInstituicao" component={EditarInstituicaoScreen} />
      <Stack.Screen name="PerfilInstitucional" component={VisualizarPerfilInstitucionalScreen} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
