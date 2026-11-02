import React, { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Briefcase,
  Building2,
  CreditCard,
  FileText,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react-native';
import AuthHeader from '../../components/auth/AuthHeader';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import TermsCheckbox from '../../components/auth/TermsCheckbox';
import TermosModal from '../../components/auth/TermosModal';
import { authColors, authTypography } from '../../theme';
import {
  registerDoador,
  registerInstituicao,
} from '../../services/auth';
import { isValidCNPJ, isValidCPF, isValidEmail } from '../../services/validators';
import { maskCNPJ, maskCPF, maskPhone } from '../../services/formatters';
import { useSession } from '../../services/session';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Cadastro'>;

type FieldKey =
  | 'nome'
  | 'email'
  | 'telefone'
  | 'documento'
  | 'areaAtuacao'
  | 'senha'
  | 'confirmarSenha'
  | 'geral';

type FormErrors = Partial<Record<FieldKey, string>>;

export default function CadastroScreen({ route, navigation }: Props) {
  const { tipo } = route.params;
  const isDoador = tipo === 'doador';
  const { signIn } = useSession();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [documento, setDocumento] = useState('');
  const [areaAtuacao, setAreaAtuacao] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [termosVisiveis, setTermosVisiveis] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const validate = useCallback((): FormErrors => {
    const e: FormErrors = {};
    if (!nome.trim()) e.nome = isDoador ? 'Informe seu nome completo.' : 'Informe o nome da instituição.';
    if (!email.trim()) e.email = 'Informe o e-mail.';
    else if (!isValidEmail(email)) e.email = 'E-mail inválido.';
    if (!telefone.trim()) e.telefone = 'Informe o telefone.';
    if (!documento.trim()) {
      e.documento = isDoador ? 'Informe o CPF.' : 'Informe o CNPJ.';
    } else if (isDoador && !isValidCPF(documento)) {
      e.documento = 'CPF inválido.';
    } else if (!isDoador && !isValidCNPJ(documento)) {
      e.documento = 'CNPJ inválido.';
    }
    if (!isDoador && !areaAtuacao.trim()) e.areaAtuacao = 'Informe a área de atuação.';
    if (senha.length < 6) e.senha = 'A senha deve ter ao menos 6 caracteres.';
    if (confirmarSenha !== senha) e.confirmarSenha = 'As senhas não coincidem.';
    return e;
  }, [nome, email, telefone, documento, areaAtuacao, senha, confirmarSenha, isDoador]);

  const handleCadastro = useCallback(async () => {
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      const result = isDoador
        ? await registerDoador({
            nomeCompleto: nome,
            email,
            telefone,
            cpf: documento,
            senha,
          })
        : await registerInstituicao({
            nome,
            emailContato: email,
            telefone,
            cnpj: documento,
            areaAtuacao,
            senha,
          });

      if (result.ok) {
        await signIn(result.sessao);
      } else {
        setErrors({ geral: result.error });
      }
    } finally {
      setLoading(false);
    }
  }, [validate, isDoador, nome, email, telefone, documento, areaAtuacao, senha, signIn]);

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

        <Text style={[styles.title, styles.titleSpacing]}>CRIAR CONTA</Text>

        <View style={styles.form}>
          <AuthInput
            icon={isDoador ? User : Building2}
            placeholder={isDoador ? 'Nome completo' : 'Nome da instituição'}
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
            error={errors.nome}
          />
          <AuthInput
            icon={Mail}
            placeholder="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            error={errors.email}
          />
          <AuthInput
            icon={Phone}
            placeholder="Telefone"
            value={telefone}
            onChangeText={(t) => setTelefone(maskPhone(t))}
            keyboardType="phone-pad"
            error={errors.telefone}
          />
          <AuthInput
            icon={isDoador ? CreditCard : FileText}
            placeholder={isDoador ? 'CPF' : 'CNPJ'}
            value={documento}
            onChangeText={(t) => setDocumento(isDoador ? maskCPF(t) : maskCNPJ(t))}
            keyboardType="number-pad"
            error={errors.documento}
          />
          {!isDoador ? (
            <AuthInput
              icon={Briefcase}
              placeholder="Área de atuação (ex.: Saúde, Educação)"
              value={areaAtuacao}
              onChangeText={setAreaAtuacao}
              autoCapitalize="words"
              error={errors.areaAtuacao}
            />
          ) : null}
          <AuthInput
            icon={Lock}
            placeholder="Senha"
            value={senha}
            onChangeText={setSenha}
            isPassword
            error={errors.senha}
          />
          <AuthInput
            icon={Lock}
            placeholder="Confirmar senha"
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
            isPassword
            error={errors.confirmarSenha}
          />
        </View>

        {errors.geral ? <Text style={styles.generalError}>{errors.geral}</Text> : null}

        <View style={styles.spacer} />

        <TermsCheckbox
          checked={aceitouTermos}
          onToggle={() => setAceitouTermos((v) => !v)}
          onOpenTerms={() => setTermosVisiveis(true)}
        />

        <View style={styles.submitButton}>
          <AuthButton
            title={loading ? 'Cadastrando…' : 'Realizar cadastro'}
            onPress={handleCadastro}
            disabled={!aceitouTermos || loading}
          />
        </View>
        <View style={styles.backButton}>
          <AuthButton title="Voltar" variant="secondary" onPress={() => navigation.goBack()} />
        </View>
      </ScrollView>

      <TermosModal
        visible={termosVisiveis}
        onAgree={() => {
          setAceitouTermos(true);
          setTermosVisiveis(false);
        }}
        onClose={() => setTermosVisiveis(false)}
      />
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
  },
  generalError: {
    fontSize: 11,
    color: authColors.error,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 24,
  },
  spacer: {
    flex: 1,
    minHeight: 32,
  },
  submitButton: {
    marginTop: 20,
  },
  backButton: {
    marginTop: 12,
  },
});
