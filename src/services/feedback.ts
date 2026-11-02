import { Alert } from 'react-native';

export function showComingSoon(feature?: string): void {
  Alert.alert(
    'Em breve',
    feature
      ? `“${feature}” ainda não foi implementado.`
      : 'Esta funcionalidade ainda não foi implementada.',
  );
}
