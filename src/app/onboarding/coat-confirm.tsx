import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingHeader } from '../../components/onboarding';
import { Body, Card, Heading, PillButton, PlaceholderBox, ProgressBar } from '../../components/ui';
import { getBreed } from '../../data/breeds';
import { coatMeta } from '../../data/coatTypes';
import { coatStepForBreed } from '../../data/coatRouting';
import { useOnboarding } from '../../store/onboarding';
import { colors, fonts, spacing } from '../../theme/tokens';

/**
 * Confirmation step for breeds with a stable coat (coat_varies false).
 * No quiz needed, just a warm confirmation, with a quiet link into the
 * quiz as an owner override when the coat has a quiz card.
 */
export default function CoatConfirm() {
  // Snapshot at mount so a draft reset during exit cannot re render this
  // screen into its redirect guard.
  const [{ name, breedId }] = useState(() => useOnboarding.getState());
  const setCoat = useOnboarding((s) => s.setCoat);
  const breed = breedId ? getBreed(breedId) : undefined;

  useEffect(() => {
    if (!breed) router.replace('/onboarding/breed');
  }, [breed]);

  if (!breed) {
    return null;
  }

  const meta = coatMeta(breed.coat_type);
  const step = coatStepForBreed(breed);
  const canOverride = step.kind === 'confirm' && step.canOverride;

  const confirm = () => {
    setCoat(breed.coat_type, 'breed_default');
    router.push('/onboarding/results');
  };

  return (
    <SafeAreaView style={styles.screen}>
      <OnboardingHeader step={3} />
      <View style={styles.progress}>
        <ProgressBar step={3} total={4} />
      </View>
      <View style={styles.content}>
        <Heading size={30}>
          {name || 'Your dog'} has a {lower(meta.label)} coat
        </Heading>
        <Body style={{ marginTop: 10 }}>
          {breed.display}s wear a {lower(meta.label)} coat, so we already know just how to care
          for {name ? `${name}'s` : 'their'} floof.
        </Body>
        <Card style={{ marginTop: 24 }}>
          <PlaceholderBox height={120} label={`${lower(meta.label)} coat photo`} />
          <View style={{ marginTop: 12 }}>
            <Text style={styles.cardTitle}>{meta.label}</Text>
            <Text style={styles.cardSub}>{meta.exampleBreeds}</Text>
          </View>
        </Card>
      </View>
      <View style={{ flex: 1 }} />
      <View style={styles.footer}>
        <PillButton label="That sounds right" onPress={confirm} />
        {canOverride ? (
          <Pressable onPress={() => router.push('/onboarding/coat-quiz')} style={styles.override}>
            <Text style={styles.overrideText}>Actually, {name ? `${name}'s` : 'their'} coat looks different</Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

function lower(label: string): string {
  return label.charAt(0).toLowerCase() + label.slice(1);
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  progress: { marginTop: 12, marginHorizontal: spacing.screenX },
  content: { paddingHorizontal: spacing.screenX, paddingTop: 28 },
  cardTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  cardSub: { fontFamily: fonts.body, fontSize: 12.5, color: colors.inkSoft, marginTop: 2 },
  footer: { padding: spacing.screenX, paddingTop: 16 },
  override: { marginTop: 14, alignItems: 'center' },
  overrideText: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.inkSoft },
});
