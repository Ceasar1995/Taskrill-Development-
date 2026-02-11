import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, ArrowLeft } from 'lucide-react-native'; // Ensure you have lucide-react-native installed
import AuthInput from '../../components/AuthInput';

export default function ForgotPasswordScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendCode = async () => {
    if (!email || !email.includes('@')) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    setIsLoading(true);

    try {
      // API Call: Request Password Reset
      const response = await fetch('https://identity-service-kfyp.onrender.com/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email }),
      });

      const result = await response.json();
        console.log("raw forgotpassword response", JSON.stringify(result, null, 2))

      if (result.success === true) {
        // Success! Go to OTP Screen
        // We pass 'mode: reset' so OTP knows where to go next
        navigation.navigate('OTP', { 
          mode: 'reset', 
          email: email 
        });
      } else {
        Alert.alert("Failed", result.message || "Could not find an account with that email.");
      }
    } catch (error) {
      Alert.alert("Network Error", "Could not connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          {/* Header with Back Button */}
          <View style={styles.header}>
            <TouchableOpacity 
              onPress={() => navigation.goBack()} 
              style={styles.backButton}
            >
              <ArrowLeft size={24} color="#0F172A" />
            </TouchableOpacity>
          </View>

          {/* Icon & Title */}
          <View style={styles.titleContainer}>
            <View style={styles.iconCircle}>
              <Mail size={32} color="#007BFF" />
            </View>
            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitle}>
              No worries! Enter your email address below and we will send you a code to reset it.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <AuthInput 
              label="Email Address" 
              placeholder="example@email.com" 
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          {/* Footer Button */}
          <View style={styles.footer}>
            <TouchableOpacity 
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleSendCode}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>
                {isLoading ? "Sending Code..." : "Send Code"}
              </Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { flexGrow: 1, padding: 24 },
  
  header: { alignItems: 'flex-start', marginBottom: 20 },
  backButton: { 
    padding: 8, 
    marginLeft: -8, // Align with edge
    borderRadius: 8,
  },

  titleContainer: { alignItems: 'center', marginBottom: 40 },
  iconCircle: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: '#E0F2FE', // Light Blue bg
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 24, fontWeight: '700', color: '#0F172A', marginBottom: 12 },
  subtitle: { 
    fontSize: 16, color: '#64748B', 
    textAlign: 'center', lineHeight: 24, paddingHorizontal: 20 
  },

  form: { flex: 1 }, // Pushes footer down if needed

  footer: { marginTop: 24, marginBottom: 20 },
  button: { 
    backgroundColor: '#007BFF', height: 56, 
    borderRadius: 12, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#007BFF', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 4,
  },
  buttonDisabled: { backgroundColor: '#94A3B8', shadowOpacity: 0, elevation: 0 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
