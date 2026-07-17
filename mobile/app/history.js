import { useRouter } from 'expo-router';
import HistoryScreen from '../src/screens/HistoryScreen';

export default function HistoryRoute() {
  const router = useRouter();
  const navigation = {
    navigate: (screen, params) => {
      if (screen === 'HomeTab') {
        // Navigate to result via the result route
        if (params?.screen === 'Result' && params?.params?.inspectionId) {
          router.push(`/result/${params.params.inspectionId}`);
        } else {
          router.push('/');
        }
      }
    },
  };
  return <HistoryScreen navigation={navigation} />;
}
