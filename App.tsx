import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from './src/screens/Auth/WelcomeScreen';
import LoginScreen from './src/screens/Auth/LoginScreen';
import RegisterScreen from './src/screens/Auth/RegisterScreen';
import OTPScreen from './src/screens/Auth/OTPScreen';
import NewPasswordScreen from './src/screens/Auth/NewPasswordScreen';
import SuccessScreen from './src/screens/Auth/SuccessScreen';
import AvatarSelectionScreen from './src/screens/Auth/AvatarSelection';
import TabNavigator from './src/navigation/TabNavigator';
import AvatarWelcome from './src/screens/AvatarWelcome';
import ForgotPasswordScreen from './src/screens/Auth/ForgotPasswordScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="OTP" component={OTPScreen} />
        <Stack.Screen name="NewPassword" component={NewPasswordScreen} />
        <Stack.Screen name="Success" component={SuccessScreen} />
        <Stack.Screen name="AvatarSelection" component={AvatarSelectionScreen}/>
        <Stack.Screen name="MainTabs" component={TabNavigator} />
        <Stack.Screen name="AvatarWelcome" component={AvatarWelcome}/>
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}