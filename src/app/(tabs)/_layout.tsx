import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors, fonts } from '../../theme/tokens';

function TabIcon({ glyph }: { glyph: string }) {
  return <Text style={{ fontSize: 18 }}>{glyph}</Text>;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.teal,
        tabBarInactiveTintColor: colors.inkFaint,
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.divider },
        tabBarLabelStyle: { fontFamily: fonts.bodyMedium, fontSize: 10 },
        sceneStyle: { backgroundColor: colors.cream },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{ title: 'My Dogs', tabBarIcon: () => <TabIcon glyph="🐶" /> }}
      />
      <Tabs.Screen
        name="shop"
        options={{ title: 'Shop', tabBarIcon: () => <TabIcon glyph="🧴" /> }}
      />
      <Tabs.Screen
        name="orders"
        options={{ title: 'Orders', tabBarIcon: () => <TabIcon glyph="📦" /> }}
      />
    </Tabs>
  );
}
