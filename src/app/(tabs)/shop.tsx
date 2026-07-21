import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Heading, PlaceholderBox, SectionHeader } from '../../components/ui';
import { ProductCard } from '../../components/product';
import { coatMeta, supportedCoats } from '../../data/coatTypes';
import { productsByCoat, type Product } from '../../lib/shopify';
import { useDogs } from '../../store/dogs';
import { colors, fonts, spacing } from '../../theme/tokens';

/**
 * Shop home, design 1e: every surface filters by the active dog's coat.
 * With no dog (guest browsing) the coat rail is replaced by an invitation
 * into onboarding. Wire coat dogs get a warm coming soon note and the
 * full catalogue of kits for other coats stays browsable.
 */
export default function Shop() {
  const dogs = useDogs((s) => s.dogs);
  const activeDogId = useDogs((s) => s.activeDogId);
  const setActiveDog = useDogs((s) => s.setActiveDog);
  const dog = dogs.find((d) => d.id === activeDogId) ?? dogs[0];
  const meta = dog ? coatMeta(dog.coat) : undefined;
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (dog && meta?.productsAvailable) {
      productsByCoat(dog.coat).then(setProducts).catch(() => setProducts([]));
    } else {
      setProducts([]);
    }
  }, [dog?.coat, meta?.productsAvailable]);

  const nextDog = () => {
    if (dogs.length < 2 || !dog) return;
    const idx = dogs.findIndex((d) => d.id === dog.id);
    setActiveDog(dogs[(idx + 1) % dogs.length].id);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Heading size={30}>Shop</Heading>
          <View style={styles.bagButton}>
            <Text style={{ fontSize: 15 }}>🛍</Text>
          </View>
        </View>

        {dog && meta ? (
          <View style={styles.contextBar}>
            <PlaceholderBox style={styles.contextAvatar} />
            <Text style={styles.contextText}>
              {meta.productsAvailable ? (
                <>
                  Showing picks for <Text style={{ fontFamily: fonts.bodyBold }}>{dog.name}</Text> · {meta.shortLabel}
                </>
              ) : (
                <>
                  Picks for <Text style={{ fontFamily: fonts.bodyBold }}>{dog.name}</Text>'s {lower(meta.label)} coat are coming soon
                </>
              )}
            </Text>
            {dogs.length > 1 ? (
              <Pressable onPress={nextDog}>
                <Text style={styles.contextAction}>Change</Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <Pressable style={styles.contextBar} onPress={() => router.push('/onboarding/name')}>
            <Text style={styles.contextText}>
              Tell us about your dog and we will match products to their coat
            </Text>
            <Text style={styles.contextAction}>Start</Text>
          </Pressable>
        )}

        {dog && meta?.productsAvailable && products.length ? (
          <View style={{ marginTop: 18 }}>
            <SectionHeader title={`Made for ${dog.name}'s coat`} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              {products.map((p, i) => (
                <ProductCard key={p.id} product={p} badge={i === 0 ? `${dog.name}'s match` : undefined} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View style={{ marginTop: 18 }}>
          <SectionHeader title="Kits for every coat" />
          <View style={styles.kitGrid}>
            {supportedCoats().map((c) => (
              <View key={c.key} style={styles.kitCard}>
                <PlaceholderBox height={64} label="kit shot" style={{ borderRadius: 0 }} />
                <Text style={styles.kitCardTitle}>{c.kitName}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.tileRow}>
          <View style={styles.tile}>
            <Text style={styles.tileTitle}>Individual tools</Text>
            <Body size={12} style={{ marginTop: 2 }}>Brushes, combs, shears</Body>
          </View>
          <View style={[styles.tile, { borderColor: colors.pink }]}>
            <Text style={[styles.tileTitle, { color: colors.pink }]}>Subscriptions</Text>
            <Body size={12} style={{ marginTop: 2 }}>Refills on your schedule, save 15%</Body>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function lower(label: string): string {
  return label.charAt(0).toLowerCase() + label.slice(1);
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  scroll: { padding: spacing.screenX, paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bagButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(19,19,24,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contextBar: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  contextAvatar: { width: 28, height: 28, borderRadius: 14 },
  contextText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.ink },
  contextAction: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: colors.teal },
  kitGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kitCard: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 4,
    overflow: 'hidden',
  },
  kitCardTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  tileRow: { flexDirection: 'row', gap: 12, marginTop: 18 },
  tile: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 4,
    padding: 12,
  },
  tileTitle: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.ink },
});
