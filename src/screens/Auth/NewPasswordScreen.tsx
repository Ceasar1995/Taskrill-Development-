import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckSquare, Square } from 'lucide-react-native'; 
import AuthInput from '../../components/AuthInput';
import { Check, X } from 'lucide-react-native'; // Icons for the checkboxes

export default function NewPasswordScreen({ navigation, route }: any) {
    const { email, otp } = route.params || {}; 
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false); 

    // 1. Password Requirements State
  const [checks, setChecks] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false,
  });

  // 2. Real-time Validation Logic
  useEffect(() => {
    setChecks({
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    });
  }, [password]);

  const isFormValid = Object.values(checks).every(Boolean);












  // Simple validation logic
  const hasMinLength = password.length >= 6;
  const hasNumber = /\d/.test(password);

  const handleResets = () => {
          if (!isFormValid) return;

    if (hasMinLength && hasNumber) {
      // Navigate to Success Screen with specific text
       navigation.navigate('Success', {
        mode:'reset'
       })
    
    }
  };


    const handleReset = async () => {
          if (!isFormValid) return;

    if (!email || !otp) {
      Alert.alert("Error", "Missing email or otp. Please try the flow again.");
      return;
    }

    setIsLoading(true);

    try {
      // 2. Call the Reset Password Endpoint
      const response = await fetch('https://identity-service-kfyp.onrender.com/api/v1/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email:email,
          otp:otp,         
          newPassword: password // The new password
        }),
      });

      const result = await response.json();
        console.log("raw newpassword response", JSON.stringify(result, null, 2))

      if (result.success === true) {
       
           navigation.navigate('Success', {
                title: "Successful",
                subtitle: "Your new password has been set!",
                nextScreen: "Login"
              });
      } else {
        Alert.alert("Reset Failed", result.message || "Could not change password.");
      }
    } catch (error) {
      Alert.alert("Network Error", "Could not connect to server.");
    } finally {
      setIsLoading(false);
    }
  };

    const renderCheckItem = (label: string, isValid: boolean) => (
    <View style={styles.checkRow}>
      <View style={[styles.checkBox, isValid ? styles.checkedBox : styles.uncheckedBox]}>
        {isValid ? <Check size={12} color="#FFF" /> : null}
      </View>
      <Text style={[styles.checkLabel, isValid && styles.validLabel]}>{label}</Text>
    </View>
  );



  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
           <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <View style={{alignItems:'center'}}>
             <Text style={styles.title}>Reset password</Text>
        <Text style={styles.subtitle}>Please enter your new password</Text>

        </View>
     
      </View>

      <View style={styles.form}>
        <AuthInput 
          label="New Password" 
          placeholder="••••••••" 
          isPassword 
          value={password}
          onChangeText={setPassword}
        />

        {/* Password Requirements Checklist */}
        <Text style={styles.reqTitle}>Your password must contain:</Text>

                  <View style={styles.requirementsContainer}>
            {renderCheckItem("At least 8 characters", checks.length)}
            {renderCheckItem("Uppercase letter", checks.upper)}
            {renderCheckItem("Lowercase letter", checks.lower)}
            {renderCheckItem("Number", checks.number)}
            {renderCheckItem("Special character (!@#...)", checks.special)}
          </View>

        
     

      
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.button, (!hasMinLength || !hasNumber) && styles.buttonDisabled]}
          onPress={handleReset}
          disabled={!checks}
        >
           <Text style={styles.buttonText}>{isLoading ? "Resetting..." : "Done"}</Text>
         
        </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24 },
    content: { padding: 24 },
  header: { marginTop: 10, marginBottom: 30 },
  backArrow: { fontSize: 36, color: '#0F172A', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#64748B' },
  
  form: { flex: 1 },
  reqTitle: { marginTop: 16, marginBottom: 12, color: '#64748B', fontSize: 14 },
  reqItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  reqText: { marginLeft: 10, color: '#94A3B8', fontSize: 14 },
  reqTextActive: { color: '#0F172A' },

    requirementsContainer: { marginTop: 10 },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  checkBox: { 
    width: 18, height: 18, borderRadius: 5, 
    borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginRight: 10 
  },
  uncheckedBox: { borderColor: '#CBD5E1', backgroundColor: '#F8FAFC' },
  checkedBox: { borderColor: '#22C55E', backgroundColor: '#22C55E' },
  checkLabel: { fontSize: 14, color: '#64748B' },
  validLabel: { color: '#0F172A', fontWeight: '500' },


  footer: { marginBottom: 20 },
  button: { backgroundColor: '#007BFF', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  buttonDisabled: { backgroundColor: '#94A3B8' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});