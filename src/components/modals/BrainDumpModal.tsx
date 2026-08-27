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
import { GlassCard } from '../common/GlassCard';
import { GlassButton } from '../common/GlassButton';
import { useTheme } from '../../context/ThemeContext';
import { useLocalStorage } from '../../context/LocalStorageContext';
import { BrainDumpEntry, Habit } from '../../models/types';
import { habitColors } from '../../theme/colors';
import { spacing, fontSizes, radii } from '../../theme/styles';

interface BrainDumpModalProps {
  visible: boolean;
  onClose: () => void;
}

export const BrainDumpModal: React.FC<BrainDumpModalProps> = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { brainDump, setBrainDump, setHabits } = useLocalStorage();
  const [text, setText] = useState('');

  const openEntries = brainDump.filter((entry) => !entry.resolved);

  const addEntry = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const entry: BrainDumpEntry = {
      id: `${Date.now()}`,
      text: trimmed,
      createdAt: new Date().toISOString(),
      resolved: false,
    };
    setBrainDump((prev) => [entry, ...prev]);
    setText('');
  };

  const markResolved = (id: string) => {
    setBrainDump((prev) => prev.map((entry) => (entry.id === id ? { ...entry, resolved: true } : entry)));
  };

  const convertToHabit = (entry: BrainDumpEntry) => {
    const habit: Habit = {
      id: `${Date.now()}`,
      title: entry.text,
      emoji: '✅',
      frequency: 'daily',
      targetDaysPerWeek: 7,
      streak: 0,
      bestStreak: 0,
      completedDates: [],
      createdAt: new Date().toISOString(),
      color: habitColors[Math.floor(Math.random() * habitColors.length)],
      archived: false,
    };
    setHabits((prev) => [...prev, habit]);
    setBrainDump((prev) =>
      prev.map((item) => (item.id === entry.id ? { ...item, resolved: true, convertedToHabitId: habit.id } : item)),
    );
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background[0] }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t('brainDump.title')}</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={[styles.close, { color: colors.textPrimary }]}>✕</Text>
          </Pressable>
        </View>

        <FlatList
          data={openEntries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: colors.textSecondary }]}>{t('brainDump.empty')}</Text>
          }
          renderItem={({ item }) => (
            <GlassCard style={styles.entryCard}>
              <Text style={{ color: colors.textPrimary, marginBottom: spacing.sm }}>{item.text}</Text>
              <View style={styles.entryActions}>
                <GlassButton
                  label={t('brainDump.convertToHabit')}
                  variant="secondary"
                  onPress={() => convertToHabit(item)}
                  style={styles.entryButton}
                />
                <GlassButton
                  label={t('brainDump.markResolved')}
                  variant="ghost"
                  onPress={() => markResolved(item.id)}
                  style={styles.entryButton}
                />
              </View>
            </GlassCard>
          )}
        />

        <View style={[styles.inputRow, { paddingBottom: insets.bottom + spacing.sm }]}>
          <TextInput
            style={[styles.input, { color: colors.textPrimary, borderColor: colors.glassBorder }]}
            placeholder={t('brainDump.placeholder') ?? undefined}
            placeholderTextColor={colors.textSecondary}
            value={text}
            onChangeText={setText}
            onSubmitEditing={addEntry}
          />
          <GlassButton label={t('common.add')} onPress={addEntry} />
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
  },
  empty: {
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  entryCard: {
    marginBottom: spacing.md,
  },
  entryActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  entryButton: {
    flex: 1,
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
