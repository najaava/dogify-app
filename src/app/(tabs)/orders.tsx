import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Heading } from '../../components/ui';
import { colors, spacing } from '../../theme/tokens';

export default function Orders() {
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.content}>
        <Heading size={30}>Orders</Heading>
        <Body style={{ marginTop: 10 }}>
          Your orders will live here once the checkout arrives in the next milestone. Nothing to
          chase in the meantime.
        </Body>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: spacing.screenX },
});
