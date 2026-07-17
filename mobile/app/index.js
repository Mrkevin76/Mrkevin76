import { useRouter } from 'expo-router';
import DashboardScreen from '../src/screens/DashboardScreen';

export default function IndexScreen() {
  const router = useRouter();
  const navigation = {
    navigate: (screen, params) => {
      if (screen === 'Inspection') router.push(`/inspect/${params.inspectionId}`);
      else if (screen === 'Result') router.push(`/result/${params.inspectionId}`);
      else if (screen === 'HistoryTab') router.push('/history');
    },
  };
  return <DashboardScreen navigation={navigation} />;
}
