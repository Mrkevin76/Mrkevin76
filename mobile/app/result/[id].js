import { useLocalSearchParams, useRouter } from 'expo-router';
import ResultScreen from '../../src/screens/ResultScreen';

export default function ResultRoute() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const route = { params: { inspectionId: id } };
  const navigation = {
    navigate: (screen, params) => {
      if (screen === 'Inspection') router.push(`/inspect/${params.inspectionId}`);
    },
    popToTop: () => router.dismissAll(),
  };
  return <ResultScreen navigation={navigation} route={route} />;
}
