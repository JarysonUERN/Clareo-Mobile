import React from 'react';
import {
  NavigationContainer,
  DefaultTheme,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { TabNavigator } from './TabNavigator';
import { MainTabParamList } from '../types/navigation';
import { colors } from '../theme';

export const navigationRef = createNavigationContainerRef<MainTabParamList>();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme}>
      <TabNavigator />
    </NavigationContainer>
  );
}
