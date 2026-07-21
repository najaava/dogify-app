import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingHeader } from '../../components/onboarding';
import { Body, Heading, PillButton, PlaceholderBox, ProgressBar } from '../../components/ui';
import { getBreed } from '../../data/breeds';
import { quizCoats, type CoatType } from '../../data/coatTypes';
import { useOnboarding } from '../../store/onboarding';
import { colors, fonts, spacing } from '../../theme/tokens';

/**
 * Visual coat quiz, design 1a. Five cards, no wire card. For coat_varies
 * breeds the breed default is pre selected as a suggestion only; the owner
 * confirms visually.
 */
export default function CoatQuiz() {
  const name = useOnboarding((s) => s.name);
  const breedId = useOnboarding((s) => s.breedId);
  const setCoat = useOnboarding((s) => s.setCoat);
  const breed = breedId ? getBreed(breedId) : undefined;
  const suggested = breed?.coat_varies ? breed.coat_type : undefined;
  const [selected, setSelected] = useState<CoatType | undefined>(suggested);

  const confirm = () => {
    if (!selected) return;
    // Stable breeds only land here via the override link on the confirm
    // screen: picking a different coat is an owner override, re picking the
    // breed default keeps it as the default. Varying breeds are a quiz result.
    const source = breed && !breed.coat_varies
      ? selected !== breed.coat_type ? 'owner_override' : 'breed_default'
      : 'quiz';
    setCoat(selected, source);
    router.push('/onboarding/results');
  };

  return (
    <SafeAreaView style={styles.screen}>
      <OnboardingHeader step={3} />
      <View style={styles.progress}>
        <ProgressBar step={3} total={4} />
      </View>
      <View style={styles.content}>
        <Heading size={30}>What kind of coat does {name || 'your dog'} have?</Heading>
        <Body style={{ marginTop: 10 }}>
          Not sure? Pick the closest. You can always change it later. No wrong answers here.
        </Body>
      </View>
      <ScrollView contentContainerStyle={styles.grid}>
        {quizCoats().map((meta) => {
          const isSelected = selected === meta.key;
          return (
            <Pressable
              key={meta.key}
              onPress={() => setSelected(meta.key)}
              style={[styles.cardBox, isSelected && styles.cardSelected]}
            >
              {isSelected ? (
                <View style={styles.check}>
                  <Text style={styles.checkMark}>✓</Text>
                </View>
              ) : null}
              <PlaceholderBox height={58} label={`${lower(meta.shortLabel)} photo`} />
              <View style={{ marginTop: 8 }}>
                <Text style={styles.cardTitle}>{meta.label}</Text>
                <Text style={styles.cardSub}>{meta.exampleBreeds}</Text>
                {suggested === meta.key ? (
                  <Text style={styles.suggested}>Most common for {breed?.display}s</Text>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={styles.footer}>
        <PillButton label="Continue" disabled={!selected} onPress={confirm} />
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
  content: { paddingHorizontal: spacing.screenX, paddingTop: 28, paddingBottom: 8 },
  grid: {
    paddingHorizontal: spacing.screenX,
    paddingTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  cardBox: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: 'rgba(19,19,24,0.1)',
    borderRadius: 4,
    padding: 10,
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: colors.teal,
  },
  check: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  checkMark: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 11 },
  cardTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.ink },
  cardSub: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 15.5, color: 'rgba(19,19,24,0.55)', marginTop: 2 },
  suggested: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.teal, marginTop: 4 },
  footer: { padding: spacing.screenX, paddingTop: 16 },
});
