import React, { useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassButton } from '../common/GlassButton';
import { useTheme } from '../../context/ThemeContext';
import { useLocalStorage } from '../../context/LocalStorageContext';
import { usePet } from '../../context/PetContext';
import { getCoachReply } from '../../api/claude';
import { AICoachMessage } from '../../models/types';
import { spacing, fontSizes, radii } from '../../theme/styles';

interface AICoachModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AICoachModal: React.FC<AICoachModalProps> = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { pet, habits } = useLocalStorage();
  const { mood } = usePet();
  const [messages, setMessages] = useState<AICoachMessage[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || isThinking) return;

    const userMessage: AICoachMessage = {
      id: `${Date.now()}-user`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setIsThinking(true);

    try {
      const reply = await getCoachReply(nextMessages, {
        petName: pet.name,
        petMood: mood,
        activeHabits: habits.filter((h) => !h.archived).map((h) => h.title),
      });
      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-assistant`, role: 'assistant', content: reply, createdAt: new Date().toISOString() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-error`,
          role: 'assistant',
          content: t('aiCoach.errorMessage'),
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background[0] }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t('aiCoach.title')}</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={[styles.close, { color: colors.textPrimary }]}>✕</Text>
          </Pressable>
        </View>

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.role === 'user'
                  ? { alignSelf: 'flex-end', backgroundColor: colors.accent }
                  : { alignSelf: 'flex-start', backgroundColor: colors.glass },
              ]}
            >
              <Text style={{ color: item.role === 'user' ? colors.textInverse : colors.textPrimary }}>
                {item.content}
              </Text>
            </View>
          )}
        />

        {isThinking && (
          <Text style={[styles.thinking, { color: colors.textSecondary }]}>{t('aiCoach.thinking')}</Text>
        )}

        <View style={[styles.inputRow, { paddingBottom: insets.bottom + spacing.sm }]}>
          <TextInput
            style={[styles.input, { color: colors.textPrimary, borderColor: colors.glassBorder }]}
            placeholder={t('aiCoach.placeholder') ?? undefined}
            placeholderTextColor={colors.textSecondary}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={sendMessage}
          />
          <GlassButton label={t('common.confirm')} onPress={sendMessage} loading={isThinking} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
  },
  close: {
    fontSize: fontSizes.lg,
  },
  list: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  bubble: {
    maxWidth: '80%',
    padding: spacing.md,
    borderRadius: radii.md,
    marginBottom: spacing.sm,
  },
  thinking: {
    paddingHorizontal: spacing.md,
    fontSize: fontSizes.sm,
    fontStyle: 'italic',
  },
  inputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
