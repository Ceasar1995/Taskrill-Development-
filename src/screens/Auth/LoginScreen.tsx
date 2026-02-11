import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthInput from '../../components/AuthInput'; 
import { Check } from 'lucide-react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
//import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import * as Device from 'expo-device';
import * as Application from 'expo-application';
import { useUserStore } from '../../store/userStore';
import { saveTokens } from '../../utils/tokenStorage';




const GoogleIcon = require('../../assets/images/google.png'); 
 const AppleIcon = require('../../assets/images/apple.png');

//  GoogleSignin.configure({
//   webClientId: 'YOUR_WEB_CLIENT_ID_FROM_GOOGLE_CONSOLE', 
//   offlineAccess: true,
// });


export default function LoginScreen({ navigation }: any) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
    const [rememberme, setRememberme] = useState(false);
    
      const [isLoading, setIsLoading] = useState(false);
  
  // Zustand store to save user info
 // const setUser = useUserStore((state) => state.setUsername); 
   const setUser = useUserStore((state) => state.setUser); 
  const setAvatar = useUserStore((state) => state.setAvatar);


  

    const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Missing Fields", "Please enter your username/email and password.");
      return;
    }

    setIsLoading(true);
   // const deviceInfo = await getDeviceInfo();

    try {
      const response = await fetch('https://identity-service-kfyp.onrender.com/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrUsername: username, // Matches API param 
          password: password,
           deviceId: '',
           deviceType: '',
           deviceName: ''

         // deviceId: deviceInfo.deviceId,   // Matches API param 
          //deviceType: deviceInfo.deviceType,
          //deviceName: deviceInfo.deviceName
        }),
      });

      const result = await response.json();
       console.log("raw login response", JSON.stringify(result, null, 2))

      if (result.success === true) { 
        
         // setUser(result.data.user.username);
         const { tokens, user } = result.data;

         if (tokens?.accessToken && tokens?.refreshToken) {
           await saveTokens(tokens.accessToken, tokens.refreshToken);
         }

          if (user) {
           setUser(user); 
         }



         

          if (user.avatarId) {
            navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
         } else {
            // Optional: If no avatar is set,we force them to select one?
            navigation.reset({ index: 0, routes: [{ name: 'AvatarSelection' }] });
         }



      } else {
        Alert.alert("Login Failed", result.message || "Invalid credentials.");
      }
    } catch (error) {
      Alert.alert("Network Error", "Could not connect to server.");
    } finally {
      setIsLoading(false);
    }
  };


    const handleAppleLogin = async () => {
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

     // const deviceInfo = await getDeviceInfo();

      // Send to Backend
      const response = await fetch('https://identity-service-kfyp.onrender.com/api/v1/auth/apple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: credential.identityToken, // The JWT from Apple [cite: 585]
          // deviceId: deviceInfo.deviceId,
          // deviceType: deviceInfo.deviceType,
          // deviceName: deviceInfo.deviceName,
          fullName: credential.fullName?.givenName 
            ? `${credential.fullName.givenName} ${credential.fullName.familyName}` 
            : undefined
        }),
      });

      const result = await response.json();
      if (result.success === true) {
         navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
      } else {
         Alert.alert("Apple Sign-In Failed", result.message);
      }

    } catch (e: any) {
      if (e.code === 'ERR_CANCELED') {
        // User canceled, do nothing
      } else {
        Alert.alert("Error", "Apple Sign-In failed.");
      }
    }
  };

    // --- 3. Google Login ---
  // const handleGoogleLogin = async () => {
  //   try {
  //     // await GoogleSignin.hasPlayServices();
  //     // const userInfo = await GoogleSignin.signIn();
      
  //     //const deviceInfo = await getDeviceInfo();
    

  //     // Send to Backend
  //     const response = await fetch('https://identity-service-x2kv.onrender.com/api/v1/auth/google', {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({
  //         // token: userInfo.idToken, // The JWT from Google 
  //         // deviceId: deviceInfo.deviceId,
  //         // deviceType: deviceInfo.deviceType,
  //         // deviceName: deviceInfo.deviceName,
  //       }),
  //     });

  //     const result = await response.json();
  //     if (result.success === true) {
  //        navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  //     } else {
  //        Alert.alert("Google Sign-In Failed", result.message);
  //     }
  //   } catch (error: any) {
  //     if (error.code === statusCodes.SIGN_IN_CANCELLED) {
  //       // cancelled
  //     } else {
  //       Alert.alert("Error", "Google Sign-In failed.");
  //       console.error(error);
  //     }
  //   }
  // };




  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Sign In</Text>
          <Text style={styles.subtitle}>Sign in to access your account</Text>
        </View>

        {/* Inputs */}
        <View style={styles.form}>
          <AuthInput 
            label="Username" 
            placeholder="Mike094" 
            value={username}
            onChangeText={setUsername}
          />
          
          <AuthInput 
            label="Password" 
            placeholder="••••••••" 
            isPassword 
            value={password}
            onChangeText={setPassword}
          />

        

          {/* Remember Me & Forgot Password */}
          <View style={styles.row}>
            <TouchableOpacity style={styles.checkboxContainer}
             activeOpacity={0.8}
            onPress={() => setRememberme(!rememberme)}

            >

              <View style={[styles.checkbox,  rememberme && styles.checkboxChecked]} >
                {rememberme && <Check size={14} color="#FFF" />}

              </View> 
              <Text style={styles.checkboxText}>Remember me</Text>
            </TouchableOpacity>

           <TouchableOpacity
              onPress={() => navigation.navigate('ForgotPassword')} 
            >
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Social Login Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>Or sign in with</Text>
          <View style={styles.line} />
        </View>

        {/* Social Buttons (Placeholders) */}
        <View style={styles.socialRow}>
           <TouchableOpacity  style={styles.socialButton}>
             <Image source={AppleIcon} style={styles.socialIcon} /> 
             
           </TouchableOpacity>
           <TouchableOpacity style={styles.socialButton}>
             <Image source={GoogleIcon} style={[styles.socialIcon,{marginTop:10}]} /> 
             
           </TouchableOpacity>
        </View>

      </ScrollView>

      {/* Footer / Login Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
         style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleLogin} // Logic for next step
         // onPress={() => navigation.navigate('AvatarSelection')}
          disabled={isLoading}
        >
           <Text style={styles.buttonText}>
                        {isLoading ? "Logging in..." : "Next"}
                      </Text>
         
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.registerText}>
            New member? <Text style={styles.linkText}>Register Now</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { padding: 24 },
  header: { alignItems: 'center', marginVertical: 30 },
  title: { fontSize: 24, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#64748B' },
  form: { marginBottom: 24 },
  
  // Row for Remember Me
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  checkboxContainer: { flexDirection: 'row', alignItems: 'center' },
  checkbox: { width: 20, height: 20, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, marginRight: 8, justifyContent: 'center', alignItems: 'center'  },
  checkboxText: { color: '#64748B' },
  checkboxChecked: { backgroundColor: '#007BFF', borderColor: '#007BFF' },
  forgotText: { color: '#007BFF', fontWeight: '500' },

  // Social Login Styles
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 80},
  line: { flex: 1, height: 3, backgroundColor: '#E2E8F0' },
  dividerText: { marginHorizontal: 16, color: '#94A3B8' },
  socialRow: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
  socialButton: { 
    width: 56, height: 56, borderRadius: 28, borderWidth: 1, borderColor: '#E2E8F0', 
    justifyContent: 'center', alignItems: 'center' 
  },
  socialIcon:{},

  // Footer
  footer: { padding: 24, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  button: { backgroundColor: '#007BFF', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    buttonDisabled: { backgroundColor: '#94A3B8' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  registerText: { textAlign: 'center', color: '#64748B' },
  linkText: { color: '#007BFF', fontWeight: '700' },
});