import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PortfolioProvider } from './src/context/PortfolioContext';
import { RealtimeProvider } from './src/context/RealtimeContext';
import TabNavigator from './src/navigation/TabNavigator';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <RealtimeProvider>
          <PortfolioProvider>
            <NavigationContainer>
              <StatusBar style="light" />
              <TabNavigator />
            </NavigationContainer>
          </PortfolioProvider>
        </RealtimeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
