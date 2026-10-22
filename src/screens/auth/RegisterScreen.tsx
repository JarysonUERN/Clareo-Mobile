import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenContainer, Input, Button, Card, Header } from '../../components';
import { colors, spacing, typography } from '../../theme';
import { AuthStackParamList } from '../../types/navigation';
import { useAuth } from '../../hooks/useAuth';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { signUp, isLoading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name.trim() || !email.trim()) {
      setError('Preencha seu nome e e-mail para criar a conta');
      return;
    }
    setError('');
    await signUp(name, email, password);
  };

  return (
    <ScreenContainer>
      <Header
        title="Criar conta"
        subtitle="Junte-se à comunidade Clareo em poucos passos"
        onBackPress={() => navigation.goBack()}
      />

      <Card variant="elevated" padding="lg" style={styles.card}>
        <Input
          label="Nome completo"
          placeholder="Como devemos chamar você?"
          leftIcon="person-outline"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (error) setError('');
          }}
        />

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
        />

        <Input
          label="Senha"
          placeholder="Mínimo de 6 caracteres"
          isPassword
          leftIcon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
          helperText="Use letras e números para maior segurança."
        />

        {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

        <Button
          title="Finalizar Cadastro"
          onPress={handleRegister}
          loading={isLoading}
          rightIcon="checkmark-circle-outline"
          style={styles.submitButton}
        />
      </Card>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Já possui uma conta? </Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.footerLink}>Fazer login</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  errorBanner: {
    ...typography.caption,
    color: colors.error,
    marginBottom: spacing.sm,
  },
  submitButton: {
    marginTop: spacing.xs,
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

