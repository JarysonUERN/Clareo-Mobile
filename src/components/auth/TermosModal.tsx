import React from 'react';
import {
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AuthButton from './AuthButton';
import { authColors } from '../../theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

type TermosModalProps = {
  visible: boolean;
  onAgree: () => void;
  onClose: () => void;
};

// TODO(jurídico): textos placeholder do design — substituir pelo texto legal
// real do app, mantendo a estrutura "rótulo em negrito + descrição".
const SECTIONS: { titulo: string; texto: string }[] = [
  {
    titulo: 'Coleta de Informações',
    texto:
      'Coletamos as informações fornecidas por você no cadastro (como nome, e-mail, telefone e documento), além de dados de uso do aplicativo, para operar a plataforma de doações.',
  },
  {
    titulo: 'Uso das Informações',
    texto:
      'Utilizamos suas informações pessoais para criar e gerenciar sua conta, processar doações, emitir comprovantes e enviar comunicações relevantes sobre campanhas.',
  },
  {
    titulo: 'Compartilhamento de Informações',
    texto:
      'Não vendemos seus dados. Compartilhamos apenas o necessário com as instituições beneficiadas e com operadores de pagamento, sempre sob obrigações de confidencialidade.',
  },
  {
    titulo: 'Segurança das Informações',
    texto:
      'Adotamos medidas técnicas e organizacionais para proteger suas informações contra acesso não autorizado, alteração, divulgação ou destruição.',
  },
  {
    titulo: 'Retenção de Dados',
    texto:
      'Mantemos seus dados apenas pelo tempo necessário para cumprir as finalidades descritas nesta política e em obrigações legais aplicáveis.',
  },
  {
    titulo: 'Seus Direitos',
    texto:
      'Você pode solicitar acesso, correção, portabilidade ou exclusão dos seus dados pessoais, bem como revogar consentimentos, pelos nossos canais de atendimento.',
  },
  {
    titulo: 'Alterações na Política de Privacidade',
    texto:
      'Podemos atualizar esta política periodicamente para refletir mudanças em nossas práticas de privacidade. Notificaremos você sobre alterações relevantes.',
  },
];

export default function TermosModal({ visible, onAgree, onClose }: TermosModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fechar" />
        <View style={[styles.sheet, { height: SCREEN_HEIGHT * 0.55, paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.handle} />
          <Text style={styles.title}>TERMOS E POLÍTICAS DE PRIVACIDADE</Text>
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {SECTIONS.map((section) => (
              <Text key={section.titulo} style={styles.paragraph}>
                <Text style={styles.paragraphTitle}>{section.titulo}: </Text>
                {section.texto}
              </Text>
            ))}
          </ScrollView>
          <AuthButton title="Concordo com os termos" onPress={onAgree} />
          <View style={styles.backButton}>
            <AuthButton title="Voltar" variant="secondary" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: authColors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: authColors.handle,
    alignSelf: 'center',
  },
  title: {
    fontSize: 11,
    fontWeight: '700',
    color: authColors.titleBlue,
    letterSpacing: 0.5,
    textAlign: 'center',
    marginVertical: 12,
  },
  content: {
    flex: 1,
    marginBottom: 12,
  },
  contentContainer: {
    gap: 10,
    paddingBottom: 4,
  },
  paragraph: {
    fontSize: 9,
    lineHeight: 13,
    color: authColors.inputText,
    textAlign: 'left',
  },
  paragraphTitle: {
    fontWeight: '700',
  },
  backButton: {
    marginTop: 10,
  },
});
