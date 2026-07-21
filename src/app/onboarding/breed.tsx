import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingHeader } from '../../components/onboarding';
import { Body, Heading, ProgressBar } from '../../components/ui';
import { searchBreeds, type Breed } from '../../data/breeds';
import { coatMeta } from '../../data/coatTypes';
import { coatStepForBreed } from '../../data/coatRouting';
import { useOnboarding } from '../../store/onboarding';
import { colors, fonts, spacing } from '../../theme/tokens';

export default function BreedPicker() {
  const name = useOnboarding((s) => s.name);
  const setBreed = useOnboarding((s) => s.setBreed);
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchBreeds(query), [query]);

  const pick = (breed: Breed) => {
    setBreed(breed.id);
    const step = coatStepForBreed(breed);
    if (step.kind === 'quiz') {
      router.push('/onboarding/coat-quiz');
    } else {
      router.push('/onboarding/coat-confirm');
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <OnboardingHeader step={2} />
      <View style={styles.progress}>
        <ProgressBar step={2} total={4} />
      </View>
      <View style={styles.content}>
        <Heading size={30}>What breed is {name || 'your dog'}?</Heading>
        <Body style={{ marginTop: 10 }}>
          Start typing and pick the closest match. Crosses and best guesses are perfectly fine.
        </Body>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search breeds, like Cavoodle or Staffy"
          placeholderTextColor={colors.inkHint}
          autoCorrect={false}
          style={styles.input}
        />
      </View>
      <FlatList
        data={results}
        keyExtractor={(b) => b.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const meta = coatMeta(item.coat_type);
          return (
            <Pressable style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]} onPress={() => pick(item)}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{item.display}</Text>
                <Text style={styles.rowSub}>
                  {item.coat_varies ? `Usually ${lower(meta.label)}, we will check together` : `${meta.label} coat`}
                </Text>
              </View>
              <Text style={styles.rowChevron}>›</Text>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Body>
              No matches yet. Try another spelling, or the closest breed you know of. You can
              always change it later.
            </Body>
          </View>
        }
      />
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
  input: {
    marginTop: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    color: colors.ink,
  },
  list: { paddingHorizontal: spacing.screenX, paddingTop: 12, paddingBottom: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
  },
  rowTitle: { fontFamily: fonts.bodyBold, fontSize: 14.5, color: colors.ink },
  rowSub: { fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft, marginTop: 2 },
  rowChevron: { fontFamily: fonts.body, fontSize: 18, color: colors.inkHint },
  empty: { paddingTop: 16 },
});
