import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './navigation/RootNavigator';
import AdminFloatingPanel from './components/AdminFloatingPanel';
import AppDrawer from './components/AppDrawer';
import { SessionProvider } from './services/session';
import { DrawerProvider } from './services/drawer';
import { seedCampanhasIfEmpty } from './mocks/campanhas.mock';
import { sincronizarCampanhasDaApi } from './services/campanhasApi';

export default function App() {
  useEffect(() => {
    void seedCampanhasIfEmpty();
    // best-effort: se a API estiver fora, o app segue com os mocks locais
    void sincronizarCampanhasDaApi();
  }, []);

  return (
    <SafeAreaProvider>
      <SessionProvider>
        <DrawerProvider>
          <NavigationContainer>
            <RootNavigator />
            <AdminFloatingPanel />
            <AppDrawer />
          </NavigationContainer>
        </DrawerProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
