import { Redirect } from 'expo-router';
import { useDogs } from '../store/dogs';

export default function Index() {
  const hasDogs = useDogs((s) => s.dogs.length > 0);
  return hasDogs ? <Redirect href="/(tabs)/home" /> : <Redirect href="/onboarding/welcome" />;
}
