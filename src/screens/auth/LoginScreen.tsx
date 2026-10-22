import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, Input, Button, Card, BrandLogo } from '../../components';
import { colors, spacing, typography } from '../../theme';
import { AuthStackParamList } from '../../types/navigation';
import { useAuth } from '../../hooks/useAuth';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { signIn, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim()) {
      setError('Informe seu e-mail para continuar');
      return;
    }
    setError('');
    await signIn(email, password);
  };

  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      <View style={styles.brandHeader}>
        <BrandLogo size="lg" style={styles.logoBadge} />
        <Text style={styles.brandTitle}>Clareo</Text>
        <Text style={styles.brandSubtitle}>
          Conecte-se, compartilhe ideias e faça parte da nossa comunidade.
        </Text>
      </View>

      <Card variant="elevated" padding="lg" style={styles.formCard}>
        <Text style={styles.formTitle}>Entrar na sua conta</Text>

        <Input
          label="E-mail"
          placeholder="seu@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          leftIcon="mail-outline"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (error) setError('');
          }}
          error={error}
        />

        <Input
          label="Senha"
          placeholder="••••••••"
          isPassword
          leftIcon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.forgotPassword}>
          <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
        </TouchableOpacity>

        <Button
          title="Entrar"
          onPress={handleLogin}
          loading={isLoading}
          rightIcon="arrow-forward"
        />

        <View style={styles.dividerRow}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>ou acesse rápido</Text>
          <View style={styles.divider} />
        </View>

        <Button
          title="Entrar como Visitante (Demo)"
          variant="outline"
          onPress={() => signIn('demo@clareo.app')}
          leftIcon="rocket-outline"
        />
      </Card>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Ainda não tem uma conta? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.footerLink}>Criar conta</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoBadge: {
    marginBottom: spacing.md,
  },
  brandTitle: {
    ...typography.display,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  brandSubtitle: {
    ...typography.bodySmall,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  formCard: {
    marginBottom: spacing.lg,
  },
  formTitle: {
    ...typography.h2,
    marginBottom: spacing.md,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: spacing.md,
  },
  forgotPasswordText: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    ...typography.caption,
    marginHorizontal: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    ...typography.bodySmall,
  },
  footerLink: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '700',
  },
});
