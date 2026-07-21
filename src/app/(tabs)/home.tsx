import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Card, PillButton, PlaceholderBox, SectionHeader } from '../../components/ui';
import { ProductCard } from '../../components/product';
import { getBreed } from '../../data/breeds';
import { coatMeta } from '../../data/coatTypes';
import { productsByCoat, type Product } from '../../lib/shopify';
import { useDogs } from '../../store/dogs';
import { colors, fonts, spacing } from '../../theme/tokens';

/**
 * Dog profile home, design 1c: teal coat first hero, this week's care,
 * coat filtered product rail, subscribe and save banner.
 */
export default function Home() {
  const dogs = useDogs((s) => s.dogs);
  const activeDogId = useDogs((s) => s.activeDogId);
  const dog = dogs.find((d) => d.id === activeDogId) ?? dogs[0];
  const [products, setProducts] = useState<Product[]>([]);
  const [done, setDone] = useState<Record<string, boolean>>({});

  const meta = dog ? coatMeta(dog.coat) : undefined;
  const breed = dog ? getBreed(dog.breedId) : undefined;

  useEffect(() => {
    if (dog && meta?.productsAvailable) {
      productsByCoat(dog.coat).then(setProducts).catch(() => setProducts([]));
    } else {
      setProducts([]);
    }
  }, [dog?.coat, meta?.productsAvailable]);

  if (!dog || !meta) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.emptyWrap}>
          <Body style={{ textAlign: 'center' }}>
            No dogs here yet. Let's meet yours and sort their coat care.
          </Body>
          <PillButton
            label="Meet your dog's coat"
            onPress={() => router.push('/onboarding/name')}
            style={{ marginTop: 16 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.hero}>
        <SafeAreaView edges={['top']}>
          <View style={styles.heroTop}>
            <Text style={styles.wordmark}>Dogify</Text>
            <Pressable style={styles.bagButton} onPress={() => router.push('/(tabs)/shop')}>
              <Text style={{ fontSize: 15 }}>🛍</Text>
            </Pressable>
          </View>
          <View style={styles.heroRow}>
            <PlaceholderBox style={styles.avatar} label={`${dog.name} photo`} />
            <View style={{ flex: 1 }}>
              <Text style={styles.heroName}>{dog.name}</Text>
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>
                  {breed?.display ?? 'Mixed breed'} · {meta.shortLabel}
                  {dog.ageYears ? ` · ${dog.ageYears} yrs` : ''}
                </Text>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <SectionHeader title="This week's coat care" />
          {meta.productsAvailable ? (
            <View style={{ gap: 10 }}>
              {meta.weeklyPlan.map((task, i) => {
                const checked = done[task.title];
                const dueToday = !checked && i === firstOpenIndex(meta.weeklyPlan, done);
                return (
                  <Pressable
                    key={task.title}
                    style={styles.taskRow}
                    onPress={() => setDone((d) => ({ ...d, [task.title]: !d[task.title] }))}
                  >
                    <View style={[styles.taskCircle, checked && styles.taskCircleDone]}>
                      {checked ? <Text style={styles.taskCheck}>✓</Text> : null}
                    </View>
                    <Text style={[styles.taskText, checked && styles.taskTextDone]}>
                      {task.title}
                      {dueToday ? <Text style={styles.dueToday}> · due today</Text> : null}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : (
            <Body>
              {dog.name}'s {lower(meta.label)} coat routine is on its way. We are building care
              plans for {lower(meta.label)} coats right now and will let you know the moment
              they land.
            </Body>
          )}
        </Card>

        {meta.productsAvailable ? (
          <View style={{ marginTop: 16 }}>
            <SectionHeader
              title={`Made for ${lower(meta.label)} coats`}
              actionLabel="Shop all"
              onAction={() => router.push('/(tabs)/shop')}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              {products.slice(0, 6).map((p, i) => (
                <ProductCard key={p.id} product={p} badge={i === 0 ? `${dog.name}'s match` : undefined} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View style={styles.subscribeBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.subscribeTitle}>Never run out of conditioner</Text>
            <Text style={styles.subscribeSub}>Subscribe and save 15% on {dog.name}'s refills</Text>
          </View>
          <View style={styles.subscribeCta}>
            <Text style={styles.subscribeCtaText}>Set up</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function firstOpenIndex(plan: { title: string }[], done: Record<string, boolean>): number {
  return plan.findIndex((t) => !done[t.title]);
}

function lower(label: string): string {
  return label.charAt(0).toLowerCase() + label.slice(1);
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  emptyWrap: { flex: 1, justifyContent: 'center', paddingHorizontal: 40 },
  hero: {
    backgroundColor: colors.teal,
    paddingBottom: 22,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  heroTop: {
    paddingHorizontal: spacing.screenX,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmark: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.pinkTint,
  },
  bagButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: 'rgba(247,244,242,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroRow: {
    paddingHorizontal: spacing.screenX,
    marginTop: 14,
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: colors.cream,
  },
  heroName: { fontFamily: fonts.heading, fontSize: 28, color: colors.cream },
  heroPill: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: 'rgba(247,244,242,0.14)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  heroPillText: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.cream },
  scroll: { padding: spacing.screenX, paddingTop: 18, paddingBottom: 24 },
  taskRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  taskCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(19,19,24,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCircleDone: { backgroundColor: colors.teal, borderColor: colors.teal },
  taskCheck: { color: '#fff', fontFamily: fonts.bodyBold, fontSize: 11 },
  taskText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.ink },
  taskTextDone: { color: colors.inkFaint, textDecorationLine: 'line-through' },
  dueToday: { color: colors.pink, fontFamily: fonts.bodyBold },
  subscribeBanner: {
    marginTop: 16,
    backgroundColor: colors.pink,
    borderRadius: 4,
    padding: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  subscribeTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#fff' },
  subscribeSub: { fontFamily: fonts.body, fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  subscribeCta: {
    backgroundColor: '#fff',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  subscribeCtaText: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.pink },
});
