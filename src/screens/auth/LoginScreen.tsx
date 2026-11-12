import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Lock, Mail } from 'lucide-react-native';
import AuthHeader from '../../components/auth/AuthHeader';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import ProfileTypeSelector from '../../components/auth/ProfileTypeSelector';
import { authColors, authTypography } from '../../theme';
import type { TipoUsuario } from '../../types/models';
import { login, loginDemonstracao } from '../../services/auth';
import { isValidEmail } from '../../services/validators';
import { useSession } from '../../services/session';
import type { AuthStackParamList } from '../../navigation/types';

type Navigation = NativeStackNavigationProp<AuthStackParamList>;

type FormErrors = { email?: string; senha?: string; geral?: string };

export default function LoginScreen() {
  const navigation = useNavigation<Navigation>();
  const { signIn } = useSession();

  const [tipo, setTipo] = useState<TipoUsuario>('doador');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const handleLogin = useCallback(async () => {
    const newErrors: FormErrors = {};
    if (!email.trim()) newErrors.email = 'Informe o e-mail.';
    else if (!isValidEmail(email)) newErrors.email = 'E-mail inválido.';
    if (!senha) newErrors.senha = 'Informe a senha.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      const result = await login(tipo, email, senha);
      if (result.ok) {
        await signIn(result.sessao);
      } else {
        setErrors({ geral: result.error });
      }
    } finally {
      setLoading(false);
    }
  }, [tipo, email, senha, signIn]);

  const handleDemonstracao = useCallback(async () => {
    setLoading(true);
    try {
      const result = await loginDemonstracao();
      if (result.ok) await signIn(result.sessao);
    } finally {
      setLoading(false);
    }
  }, [signIn]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <AuthHeader short />

        <Text style={[styles.title, styles.titleSpacing]}>ENTRAR</Text>

        <ProfileTypeSelector value={tipo} onChange={setTipo} />

        <View style={styles.form}>
          <AuthInput
            icon={Mail}
            placeholder="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            error={errors.email}
          />
          <AuthInput
            icon={Lock}
            placeholder="Senha"
            value={senha}
            onChangeText={setSenha}
            isPassword
            error={errors.senha}
          />
        </View>

        {errors.geral ? <Text style={styles.generalError}>{errors.geral}</Text> : null}

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.navigate('RecuperarSenha')}
        >
          <Text style={styles.link}>Esqueceu sua senha?</Text>
        </TouchableOpacity>

        <View style={styles.loginButton}>
          <AuthButton
            title={loading ? 'Entrando…' : 'Fazer login'}
            onPress={handleLogin}
            disabled={loading}
          />
        </View>

        <TouchableOpacity
          style={styles.demoButton}
          activeOpacity={0.75}
          onPress={handleDemonstracao}
          disabled={loading}
        >
          <Text style={styles.demoButtonText}>Entrar em modo demonstração</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Novo usuário?{' '}
          <Text
            style={styles.footerLink}
            onPress={() => navigation.navigate('Cadastro', { tipo })}
          >
            Crie uma conta
          </Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: authColors.bodyBg,
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  title: {
    ...authTypography.title,
  },
  titleSpacing: {
    marginTop: 24,
    marginBottom: 20,
  },
  form: {
    gap: 16,
    marginTop: 24,
  },
  generalError: {
    fontSize: 11,
    color: authColors.error,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 24,
  },
  link: {
    ...authTypography.small,
    color: authColors.titleBlue,
    textDecorationLine: 'underline',
    textAlign: 'center',
    marginTop: 14,
  },
  loginButton: {
    marginTop: 22,
  },
  demoButton: {
    alignSelf: 'center',
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  demoButtonText: {
    ...authTypography.small,
    color: authColors.titleBlue,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  footer: {
    ...authTypography.small,
    textAlign: 'center',
    marginTop: 20,
  },
  footerLink: {
    color: authColors.titleBlue,
    textDecorationLine: 'underline',
  },
});
