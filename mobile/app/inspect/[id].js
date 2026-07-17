import { useLocalSearchParams, useRouter } from 'expo-router';
import InspectionScreen from '../../src/screens/InspectionScreen';

export default function InspectRoute() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const route = { params: { inspectionId: id } };
  const navigation = {
    goBack: () => router.back(),
    replace: (screen, params) => {
      if (screen === 'Result') router.replace(`/result/${params.inspectionId}`);
    },
    navigate: (screen, params) => {
      if (screen === 'Result') router.push(`/result/${params.inspectionId}`);
    },
  };
  return <InspectionScreen navigation={navigation} route={route} />;
}
