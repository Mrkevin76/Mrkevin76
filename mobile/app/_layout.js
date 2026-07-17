import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { COLORS, FONTS } from '../src/theme';

export default function RootLayout() {
  const dark = useColorScheme() === 'dark';

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Tabs
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarStyle: {
              backgroundColor: dark ? '#1e293b' : '#ffffff',
              borderTopColor: dark ? '#334155' : '#e5e7eb',
              paddingBottom: 4,
              height: 60,
            },
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: dark ? COLORS.gray500 : COLORS.gray400,
            tabBarLabelStyle: { fontSize: 11, ...FONTS.semibold, marginTop: -2 },
          })}
        >
          <Tabs.Screen
            name="index"
            options={{
              tabBarLabel: 'Home',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="history"
            options={{
              tabBarLabel: 'History',
              tabBarIcon: ({ color, focused }) => (
                <Ionicons name={focused ? 'time' : 'time-outline'} size={22} color={color} />
              ),
            }}
          />
          {/* Hide modal screens from tab bar */}
          <Tabs.Screen name="inspect/[id]" options={{ href: null }} />
          <Tabs.Screen name="result/[id]" options={{ href: null }} />
        </Tabs>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
