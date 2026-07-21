import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Heading, PillButton, ProgressBar } from '../../components/ui';
import { useOnboarding } from '../../store/onboarding';
import { colors, fonts, spacing } from '../../theme/tokens';
import { OnboardingHeader } from '../../components/onboarding';

export default function DogName() {
  const setName = useOnboarding((s) => s.setName);
  const [value, setValue] = useState(useOnboarding.getState().name);
  const trimmed = value.trim();

  return (
    <SafeAreaView style={styles.screen}>
      <OnboardingHeader step={1} />
      <View style={styles.progress}>
        <ProgressBar step={1} total={4} />
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.content}>
          <Heading size={30}>Who are we grooming?</Heading>
          <Body style={{ marginTop: 10 }}>
            Tell us your dog's name. Nicknames are very welcome here.
          </Body>
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder="Their name"
            placeholderTextColor={colors.inkHint}
            autoFocus
            autoCapitalize="words"
            style={styles.input}
            onSubmitEditing={() => {
              if (trimmed) {
                setName(trimmed);
                router.push('/onboarding/breed');
              }
            }}
          />
        </View>
        <View style={styles.footer}>
          <PillButton
            label="Continue"
            disabled={!trimmed}
            onPress={() => {
              setName(trimmed);
              router.push('/onboarding/breed');
            }}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  progress: { marginTop: 12, marginHorizontal: spacing.screenX },
  content: { paddingHorizontal: spacing.screenX, paddingTop: 28 },
  input: {
    marginTop: 24,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: fonts.bodyMedium,
    fontSize: 18,
    color: colors.ink,
  },
  footer: { padding: spacing.screenX, paddingTop: 16 },
});
