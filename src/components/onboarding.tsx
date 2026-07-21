import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing } from '../theme/tokens';

/**
 * Step header per design 1a: "Step N of 4" on the left, Skip on the right.
 * Skip drops the user into the shop without a profile.
 */
export function OnboardingHeader({ step, showSkip = true }: { step: number; showSkip?: boolean }) {
  return (
    <View style={styles.header}>
      <Text style={styles.step}>Step {step} of 4</Text>
      {showSkip ? (
        <Pressable onPress={() => router.replace('/(tabs)/shop')}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      ) : (
        <View />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.screenX,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  step: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.teal },
  skip: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.inkFaint },
});
