import React from 'react';
import { useColorScheme } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import DashboardScreen from './src/screens/DashboardScreen';
import InspectionScreen from './src/screens/InspectionScreen';
import ResultScreen from './src/screens/ResultScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import { COLORS, FONTS } from './src/theme';

const Tab = createBottomTabNavigator();
const HomeStack = createStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Dashboard" component={DashboardScreen} />
      <HomeStack.Screen name="Inspection" component={InspectionScreen} />
      <HomeStack.Screen name="Result" component={ResultScreen} />
    </HomeStack.Navigator>
  );
}

export default function App() {
  const dark = useColorScheme() === 'dark';

  const MyDarkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: '#0f172a',
      card: '#1e293b',
      border: '#334155',
    },
  };
  const MyLightTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: '#f9fafb',
      card: '#ffffff',
      border: '#e5e7eb',
    },
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <NavigationContainer theme={dark ? MyDarkTheme : MyLightTheme}>
          <Tab.Navigator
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
              tabBarIcon: ({ color, focused }) => {
                const icons = {
                  HomeTab: focused ? 'home' : 'home-outline',
                  HistoryTab: focused ? 'time' : 'time-outline',
                };
                return <Ionicons name={icons[route.name]} size={22} color={color} />;
              },
            })}
          >
            <Tab.Screen
              name="HomeTab"
              component={HomeStackNavigator}
              options={{ tabBarLabel: 'Home' }}
            />
            <Tab.Screen
              name="HistoryTab"
              component={HistoryScreen}
              options={{ tabBarLabel: 'History' }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
