import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingHeader } from '../../components/onboarding';
import { Body, Card, Heading, PillButton, PlaceholderBox, ProgressBar } from '../../components/ui';
import { ProductCard } from '../../components/product';
import { getBreed } from '../../data/breeds';
import { coatMeta } from '../../data/coatTypes';
import { productsByCoat, type Product } from '../../lib/shopify';
import { useOnboarding } from '../../store/onboarding';
import { useDogs } from '../../store/dogs';
import { colors, fonts, spacing } from '../../theme/tokens';

/**
 * Results: the care plan and recommended kit for the confirmed coat, or a
 * warm coming soon state for coats without a product range yet (wire).
 */
export default function Results() {
  // Snapshot the draft at mount: the draft is reset when onboarding
  // finishes, and this screen must not re render (and redirect) mid exit.
  const [{ name, breedId, coat, coatSource }] = useState(() => useOnboarding.getState());
  const addDog = useDogs((s) => s.addDog);
  const [products, setProducts] = useState<Product[]>([]);
  const breed = breedId ? getBreed(breedId) : undefined;
  const meta = coat ? coatMeta(coat) : undefined;

  useEffect(() => {
    if (coat && meta?.productsAvailable) {
      productsByCoat(coat).then(setProducts).catch(() => setProducts([]));
    }
  }, [coat, meta?.productsAvailable]);

  useEffect(() => {
    if (!breed || !coat || !meta || !coatSource) {
      router.replace('/onboarding/welcome');
    }
  }, [breed, coat, meta, coatSource]);

  if (!breed || !coat || !meta || !coatSource) {
    return null;
  }

  const saveAndContinue = () => {
    addDog({ name, breedId: breed.id, coat, coatSource });
    router.push('/onboarding/signup');
  };

  const kit = products.find((p) => p.isKit);
  const rest = products.filter((p) => !p.isKit).slice(0, 4);

  return (
    <SafeAreaView style={styles.screen}>
      <OnboardingHeader step={4} showSkip={false} />
      <View style={styles.progress}>
        <ProgressBar step={4} total={4} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Heading size={30}>
          {meta.productsAvailable
            ? `${name}'s coat care plan`
            : `${name} has a special coat`}
        </Heading>
        <Body style={{ marginTop: 10 }}>{meta.blurb}</Body>

        {meta.productsAvailable ? (
          <>
            <Card style={{ marginTop: 20 }}>
              <Text style={styles.cardHeading}>Each week with {name}</Text>
              <View style={{ marginTop: 12, gap: 10 }}>
                {meta.weeklyPlan.map((task) => (
                  <View key={task.title} style={styles.taskRow}>
                    <View style={styles.taskDot} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.taskTitle}>{task.title}</Text>
                      <Text style={styles.taskCadence}>{task.cadence}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </Card>

            {kit ? (
              <Card style={{ marginTop: 16 }}>
                <Text style={styles.cardHeading}>{name}'s recommended kit</Text>
                <View style={styles.kitRow}>
                  <PlaceholderBox height={72} style={{ width: 72 }} label="kit" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.kitTitle}>{kit.title}</Text>
                    <Text style={styles.kitSub}>
                      ${kit.price}{kit.subtitle ? ` · ${kit.subtitle}` : ''}
                    </Text>
                  </View>
                </View>
              </Card>
            ) : null}

            {rest.length ? (
              <>
                <Text style={styles.railHeading}>Made for {lower(meta.label)} coats</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                  {rest.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </ScrollView>
              </>
            ) : null}
          </>
        ) : (
          <Card style={{ marginTop: 20 }}>
            <Text style={styles.cardHeading}>Coat support coming soon</Text>
            <Body style={{ marginTop: 8 }}>
              We are building care plans and products for {lower(meta.label)} coats right now.
              {name ? ` ${name}'s` : ` Your dog's`} profile is saved and ready, and we will let
              you know the moment their range arrives. The shop is still yours to browse.
            </Body>
          </Card>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <PillButton label="Save and keep going" onPress={saveAndContinue} />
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
  scroll: { paddingHorizontal: spacing.screenX, paddingTop: 28, paddingBottom: 24 },
  cardHeading: { fontFamily: fonts.heading, fontSize: 17, color: colors.ink },
  taskRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  taskDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(19,19,24,0.2)',
    marginTop: 1,
  },
  taskTitle: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.ink },
  taskCadence: { fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft, marginTop: 1 },
  kitRow: { flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 12 },
  kitTitle: { fontFamily: fonts.bodyBold, fontSize: 14.5, color: colors.ink },
  kitSub: { fontFamily: fonts.body, fontSize: 12.5, color: colors.inkSoft, marginTop: 2 },
  railHeading: { fontFamily: fonts.heading, fontSize: 17, color: colors.ink, marginTop: 20, marginBottom: 10 },
  footer: { padding: spacing.screenX, paddingTop: 12 },
});
