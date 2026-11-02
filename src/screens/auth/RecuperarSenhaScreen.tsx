import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Mail } from 'lucide-react-native';
import AuthHeader from '../../components/auth/AuthHeader';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import { authColors, authTypography } from '../../theme';

export default function RecuperarSenhaScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');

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
        <AuthHeader />

        <Text style={[styles.title, styles.titleSpacing]}>RECUPERAR SENHA</Text>

        <Text style={styles.description}>
          Informe o E-mail cadastrado para enviarmos um link com as instruções para
          recuperar a sua senha
        </Text>

        <View style={styles.form}>
          <AuthInput
            icon={Mail}
            placeholder="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
        </View>

        {/* TODO(backend): navegar para a etapa de inserir o código */}
        <Text style={styles.link}>Já possuo o código</Text>

        {/* TODO(backend): enviar link/código de recuperação para o e-mail */}
        <View style={styles.sendButton}>
          <AuthButton title="Enviar" onPress={() => {}} />
        </View>

        <View style={styles.backButton}>
          <AuthButton title="Voltar" variant="secondary" onPress={() => navigation.goBack()} />
        </View>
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
    marginTop: 28,
    marginBottom: 16,
  },
  description: {
    ...authTypography.small,
    textAlign: 'center',
    alignSelf: 'center',
    width: '75%',
    lineHeight: 15,
  },
  form: {
    marginTop: 24,
  },
  link: {
    ...authTypography.small,
    color: authColors.titleBlue,
    textDecorationLine: 'underline',
    textAlign: 'center',
    marginTop: 14,
  },
  sendButton: {
    marginTop: 22,
  },
  backButton: {
    marginTop: 12,
  },
});
