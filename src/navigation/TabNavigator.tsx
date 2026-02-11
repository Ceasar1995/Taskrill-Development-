import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';
import { Home, Trophy, Wallet, User } from 'lucide-react-native';

// --- Placeholder Screens (We will build these out properly later) ---
const HomeScreen = () => <View style={{flex:1, justifyContent:'center', alignItems:'center'}}><Text>Home Feed</Text></View>;
const LeaderboardScreen = () => <View style={{flex:1, justifyContent:'center', alignItems:'center'}}><Text>Leaderboard</Text></View>;
const WalletScreen = () => <View style={{flex:1, justifyContent:'center', alignItems:'center'}}><Text>My Wallet</Text></View>;
const ProfileScreen = () => <View style={{flex:1, justifyContent:'center', alignItems:'center'}}><Text>Profile</Text></View>;


const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#007BFF', 
        tabBarInactiveTintColor: '#94A3B8', // Grey
        tabBarStyle: {
          height: 65,
          paddingBottom: 10,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: '#F1F5F9',
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        }
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
          tabBarLabel: "Tasks"
        }}
      />
      <Tab.Screen 
        name="Leaderboard" 
        component={LeaderboardScreen} 
        options={{
          tabBarIcon: ({ color, size }) => <Trophy color={color} size={size} />,
          tabBarLabel: "Rankings"
        }}
      />
      <Tab.Screen 
        name="Wallet" 
        component={WalletScreen} 
        options={{
          tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} />,
          tabBarLabel: "Rewards"
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
          tabBarLabel: "Me"
        }}
      />
    </Tab.Navigator>
  );
}
