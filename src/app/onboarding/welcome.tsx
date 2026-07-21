import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Heading, PillButton } from '../../components/ui';
import { colors, fonts, spacing } from '../../theme/tokens';

export default function Welcome() {
  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.photoHint}>
          <Text style={styles.photoHintText}>[ full bleed happy freshly groomed dog photo ]</Text>
        </View>
        <View style={{ flex: 1 }} />
        <View style={styles.content}>
          <Text style={styles.wordmark}>Dogify</Text>
          <Heading size={40} color={colors.cream} style={{ marginTop: 10 }}>
            Groom the way their coat wants.
          </Heading>
          <Body color={colors.creamSoft} size={15} style={{ marginTop: 14 }}>
            Tools and kits made for your dog's coat, from the folks behind Dog Love, a cage free
            grooming salon in Adelaide. Kind to dogs, easy on you.
          </Body>
        </View>
        <View style={styles.actions}>
          <PillButton
            label="Meet your dog's coat"
            variant="cream"
            onPress={() => router.push('/onboarding/name')}
          />
          <PillButton
            label="I already have an account"
            variant="outlineLight"
            onPress={() => router.push('/onboarding/signup')}
          />
          <View style={styles.skipRow}>
            <Body color={'rgba(247,244,242,0.6)'} size={12}>
              Browsing first?{' '}
            </Body>
            <Pressable onPress={() => router.replace('/(tabs)/shop')}>
              <Text style={styles.skipLink}>Skip to the shop</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.teal },
  safe: { flex: 1 },
  photoHint: { marginTop: 80, alignItems: 'center' },
  photoHintText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.creamFaint,
  },
  content: { paddingHorizontal: 28 },
  wordmark: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.pinkTint,
  },
  actions: { padding: 28, paddingTop: 26, gap: 10, paddingBottom: spacing.screenX },
  skipRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 2 },
  skipLink: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.pinkTint,
  },
});
