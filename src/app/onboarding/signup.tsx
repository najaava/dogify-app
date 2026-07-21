import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Heading, PillButton } from '../../components/ui';
import { supabase, supabaseConfigured } from '../../lib/supabase';
import { useDogs } from '../../store/dogs';
import { useOnboarding } from '../../store/onboarding';
import { colors, fonts, spacing } from '../../theme/tokens';

/**
 * Sign up, deliberately the last onboarding step: the user sees their
 * dog's plan before being asked for anything. Works in three modes:
 * sign up, sign in, and a guest path when Supabase is not configured or
 * the user would rather not.
 */
export default function SignUp() {
  const name = useOnboarding((s) => s.name);
  const resetOnboarding = useOnboarding((s) => s.reset);
  const syncToSupabase = useDogs((s) => s.syncToSupabase);
  const hasDogs = useDogs((s) => s.dogs.length > 0);
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finish = () => {
    // Navigate first, then clear the draft: resetting while onboarding
    // screens are still mounted would re render them mid exit.
    router.replace(hasDogs ? '/(tabs)/home' : '/(tabs)/shop');
    setTimeout(() => resetOnboarding(), 0);
  };

  const submit = async () => {
    if (!supabase) {
      finish();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const auth =
        mode === 'signup'
          ? await supabase.auth.signUp({ email: email.trim(), password })
          : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (auth.error) {
        setError(auth.error.message);
        return;
      }
      const userId = auth.data.user?.id;
      if (userId) await syncToSupabase(userId);
      finish();
    } catch {
      setError('Something went sideways on our end. Mind trying again?');
    } finally {
      setBusy(false);
    }
  };

  const heading = hasDogs
    ? `Keep ${name || 'your dog'}'s plan safe`
    : mode === 'signup'
      ? 'Create your account'
      : 'Welcome back';

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Heading size={30}>{heading}</Heading>
          <Body style={{ marginTop: 10 }}>
            {hasDogs
              ? 'An account keeps the coat plan and kit picks on every device, and remembers you at checkout.'
              : 'Sign in to pick up your dogs, plans and orders right where you left them.'}
          </Body>
          {!supabaseConfigured() ? (
            <Body style={{ marginTop: 16 }} color={colors.inkFaint} size={12.5}>
              Accounts are switched off in this build, so we will keep everything on this phone
              for now.
            </Body>
          ) : (
            <View style={{ marginTop: 20, gap: 10 }}>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                placeholderTextColor={colors.inkHint}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.input}
              />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                placeholderTextColor={colors.inkHint}
                secureTextEntry
                style={styles.input}
              />
              {error ? (
                <Text style={styles.error}>{error}</Text>
              ) : null}
            </View>
          )}
        </ScrollView>
        <View style={styles.footer}>
          <PillButton
            label={
              !supabaseConfigured()
                ? 'Sounds good'
                : mode === 'signup'
                  ? 'Create my account'
                  : 'Sign in'
            }
            loading={busy}
            disabled={supabaseConfigured() && (!email.trim() || password.length < 6)}
            onPress={submit}
          />
          {supabaseConfigured() ? (
            <Pressable onPress={() => setMode(mode === 'signup' ? 'signin' : 'signup')} style={styles.switchRow}>
              <Text style={styles.switchText}>
                {mode === 'signup' ? 'I already have an account' : 'I need a new account'}
              </Text>
            </Pressable>
          ) : null}
          <Pressable onPress={finish} style={styles.switchRow}>
            <Text style={styles.laterText}>Maybe later</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  scroll: { paddingHorizontal: spacing.screenX, paddingTop: 48 },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    color: colors.ink,
  },
  error: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.pink },
  footer: { padding: spacing.screenX, paddingTop: 12 },
  switchRow: { marginTop: 14, alignItems: 'center' },
  switchText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.teal },
  laterText: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.inkFaint },
});
