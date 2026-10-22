import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './contexts/AuthContext';
import { LayoutProvider } from './contexts/LayoutContext';
import { CampaignProvider } from './contexts/CampaignContext';
import { RootNavigator } from './navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <LayoutProvider>
          <CampaignProvider>
            <RootNavigator />
          </CampaignProvider>
        </LayoutProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
