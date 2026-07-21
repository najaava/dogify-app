import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import type { Product } from '../lib/shopify';
import { colors, fonts } from '../theme/tokens';
import { PlaceholderBox } from './ui';

/** Product rail card per designs 1c and 1e. */
export function ProductCard({ product, badge }: { product: Product; badge?: string }) {
  return (
    <View style={styles.card}>
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
      {product.imageUrl ? (
        <Image source={{ uri: product.imageUrl }} style={styles.image} contentFit="cover" />
      ) : (
        <PlaceholderBox height={110} label={product.title} style={styles.imageBox} />
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {product.title}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          ${product.price}
          {product.subtitle ? ` · ${product.subtitle}` : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 150,
    backgroundColor: colors.white,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    overflow: 'hidden',
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 1,
    backgroundColor: colors.pink,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 10, color: '#fff' },
  image: { height: 110, width: '100%' },
  imageBox: { height: 110, borderRadius: 0 },
  body: { padding: 10 },
  title: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.ink },
  sub: { fontFamily: fonts.body, fontSize: 12, color: colors.inkSoft, marginTop: 2 },
});
