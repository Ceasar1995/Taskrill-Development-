import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, ChevronDown } from 'lucide-react-native';
import CountryPicker, { Country, CountryCode } from 'react-native-country-picker-modal';
import AuthInput from '../../components/AuthInput';
import { useUserStore } from '../../store/userStore';
import { saveTokens } from '../../utils/tokenStorage';

export default function RegisterScreen({ navigation }: any) {
  //const setUser = useUserStore((state) => state.setUser); 
  // Form State
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phoneBody: '', // The part user types (e.g. 8165...)
    password: '',
    referredBy: '',
  });
  
  // Country Picker State (Default to Nigeria NG / +234)
  const [countryCode, setCountryCode] = useState<CountryCode>('NG');
  const [callingCode, setCallingCode] = useState('234');
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]); 
   const setUser = useUserStore((state) => state.setUser); 


    // 1. Password Validation Helper
  const validatePassword = (pass: string) => {
    const errors = [];
    if (pass.length < 8) errors.push("Min 8 chars");
    if (!/[A-Z]/.test(pass)) errors.push("Uppercase letter");
    if (!/[a-z]/.test(pass)) errors.push("Lowercase letter");
    if (!/\d/.test(pass)) errors.push("Number");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(pass)) errors.push("Special character");
    return errors;
  };

  // 2. Handle Change for Password (to update errors in real-time)
  const handlePasswordChange = (text: string) => {
    handleChange('password', text);
    // Only show errors if user has typed something
    if (text.length > 0) {
      setPasswordErrors(validatePassword(text));
    } else {
      setPasswordErrors([]);
    }
  };


  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const onSelectCountry = (country: Country) => {
    setCountryCode(country.cca2);
    setCallingCode(country.callingCode[0]);
    setShowCountryPicker(false);
  };

  const handleRegister = async () => {

    if (!agreedToTerms) {
      Alert.alert("Action Required", "Please agree to the terms and conditions.");
      return;
    }
    // Basic validation
    if (!form.email || !form.password || !form.username || !form.firstName || !form.lastName || !form.phoneBody) {
      Alert.alert("Missing Fields", "Please fill in all required fields.");
      return;
    }
    const currentErrors = validatePassword(form.password);

      if (currentErrors.length > 0) {
      Alert.alert("Weak Password", "Please fix the password errors displayed in red.");
      setPasswordErrors(currentErrors); // Force display errors
      return;
    }


    setIsLoading(true);

    // Combining Country Code + Phone Body (e.g., "+234" + "8165131008" = "+2348165131008")
    const fullPhoneNumber = `+${callingCode}${form.phoneBody}`;

    try {
      console.log('starting reg')
      const response = await fetch('https://identity-service-kfyp.onrender.com/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          username: form.username,
          email: form.email,
          password: form.password,
          phone: fullPhoneNumber,
          referredBy: form.referredBy || undefined, // Send only if filled
          
      
        }),
      });

      const text = await response.text();
      console.log("SERVER RESPONSE:", text)

      let result;

      //const result = await response.json();
      try{
        result=JSON.parse(text)
      }catch(jsonError){
        console.error('failed to parse JSON:', jsonError)
        Alert.alert("Server Error",' the server returned an invalid response')
        return;
      }

      if (result.success === true) {
        const { tokens, user } = result.data;

                if (tokens?.accessToken && tokens?.refreshToken) {
          await saveTokens(tokens.accessToken, tokens.refreshToken);
        }

        if(user){
          setUser(user)
        }

         Alert.alert("Account created successfully", " Please verify your email and phone to unlock all features.");
        // Navigate to OTP
        navigation.navigate('OTP', { 
          mode: 'signup', 
          email: form.email 
        });
      } else {
        const errorMessage = result.message || result.error || "Registration failed";
        Alert.alert("Registration Failed", errorMessage);
      }

    } catch (error) {
      Alert.alert("Network Error", "Could not connect to the server.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Create your account to get started</Text>
        </View>

        <View style={styles.form}>
          
          {/* 1. First Name & Last Name Row */}
          <View style={styles.rowContainer}>
            <View style={styles.halfInput}>
              <AuthInput 
                label="First Name" 
                placeholder="John" 
                value={form.firstName}
                onChangeText={(t) => handleChange('firstName', t)}
              />
            </View>
            <View style={styles.halfInput}>
              <AuthInput 
                label="Last Name" 
                placeholder="Doe" 
                value={form.lastName}
                onChangeText={(t) => handleChange('lastName', t)}
              />
            </View>
          </View>

          <AuthInput 
            label="Username" 
            placeholder="Mike094" 
            value={form.username}
            onChangeText={(t) => handleChange('username', t)}
          />

          <AuthInput 
            label="Email" 
            placeholder="email@domain.com" 
            keyboardType="email-address"
            value={form.email}
            onChangeText={(t) => handleChange('email', t)}
          />

                    {/* Phone Input Label */}
            <Text style={styles.label}>Phone Number</Text>

            {/* The Merged Container */}
            <View style={styles.mergedPhoneContainer}>
              
              {/* Left Side: Country Trigger */}
              <TouchableOpacity 
                style={styles.countryButton} 
                onPress={() => setShowCountryPicker(true)}
              >
                <CountryPicker
                  countryCode={countryCode}
                  withFilter
                  withFlag
                  withCallingCode
                  withEmoji
                  onSelect={onSelectCountry}
                  visible={showCountryPicker}
                  onClose={() => setShowCountryPicker(false)}
                  containerButtonStyle={{ display: 'none' }} // Hides the default button
                />
                
                {/* Custom visual for the trigger */}
                <Text style={styles.callingCode}>+{callingCode}</Text>
                <ChevronDown size={16} color="#64748B" />
              </TouchableOpacity>

              {/* Vertical Divider Line */}
              <View style={styles.verticalDivider} />

              {/* Right Side: The Input Field */}
              <TextInput
                style={styles.phoneInput}
                placeholder="8165131008"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                value={form.phoneBody}
                onChangeText={(t) => handleChange('phoneBody', t)}
              />
            </View>


         
                  <View style={{ marginBottom: 16 }}>
            <AuthInput 
              label="Password" 
              placeholder="••••••••" 
              isPassword 
              value={form.password}
              onChangeText={handlePasswordChange} // Use new handler
            />

                 {passwordErrors.length > 0 && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorTitle}>Missing requirements:</Text>
                <View style={styles.errorTags}>
                  {passwordErrors.map((err, index) => (
                    <Text key={index} style={styles.errorText}>• {err}</Text>
                  ))}
                </View>
              </View>
            )}
         </View>



          <AuthInput 
            label="Referral Code (Optional)" 
            placeholder="RAVY2024XYZ" 
            value={form.referredBy}
            onChangeText={(t) => handleChange('referredBy', t)}
          />

          {/* Terms Checkbox */}
          <TouchableOpacity 
            style={styles.termsRow} 
            activeOpacity={0.8}
            onPress={() => setAgreedToTerms(!agreedToTerms)}
          >
            <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
              {agreedToTerms && <Check size={14} color="#FFF" />}
            </View>
            <Text style={styles.termsText}>
              I agree to the <Text style={styles.linkText}>Terms & Conditions</Text>
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.button, (!agreedToTerms || isLoading) && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={!agreedToTerms || isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? "Creating..." : "Next"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginText}>
              Already have an account? <Text style={styles.linkText}>Log In</Text>
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { padding: 24, paddingBottom: 50 },
  header: { alignItems: 'center', marginTop: 10, marginBottom: 30 },
  title: { fontSize: 24, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#64748B' },
  form: { marginBottom: 24 },
  
  // Row Styles
  rowContainer: { flexDirection: 'row', gap: 12 },
  halfInput: { flex: 1 },

  // Phone Input Custom Styles
  phoneContainer: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', color: 'grey', marginBottom: 8 },
  phoneInputWrapper: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    height: 52,
   // backgroundColor: '#F8FAFC',
    alignItems: 'center',
    overflow: 'hidden',
  },
  countryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: '100%',
    //backgroundColor: '#F1F5F9', // Slightly darker to differentiate
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  flagEmoji: { fontSize: 16, marginRight: 4 }, // Fallback if picker flag hidden
  callingCode: { fontSize: 14, color: '#0F172A', fontWeight: '600', marginRight: 4 },

  // Footer & Checkbox (Same as before)
  termsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  checkbox: { width: 20, height: 20, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 6, marginRight: 10, justifyContent: 'center', alignItems: 'center' },
  checkboxChecked: { backgroundColor: '#007BFF', borderColor: '#007BFF' },
  termsText: { fontSize: 13, color: '#64748B', flex: 1 },
  linkText: { color: '#007BFF', fontWeight: '700' },
  footer: { marginTop: 10 },
  button: { backgroundColor: '#007BFF', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  buttonDisabled: { backgroundColor: '#94A3B8' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  loginText: { textAlign: 'center', color: '#64748B' },

    mergedPhoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    height: 52,
    backgroundColor: '#F8FAFC',
    marginBottom: 16, // Space before next input
    paddingHorizontal: 12, // Inner padding
  },

  // The Left Trigger (+234 v)


  // The Thin Grey Line
  verticalDivider: {
    width: 1,
    height: 24, // Not full height, just 24px tall
    backgroundColor: '#CBD5E1',
    marginHorizontal: 12, // Space between code and number
  },

  // The Actual Text Input (Transparent background)
  phoneInput: {
    flex: 1, // Takes remaining space
    height: '100%',
    color: '#0F172A',
    fontSize: 16,
    // No border here because the container has it
  },

    errorContainer: { marginTop: -8, marginBottom: 8 },
  errorTitle: { fontSize: 12, color: '#EF4444', fontWeight: '600', marginBottom: 2 },
  errorTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  errorText: { fontSize: 12, color: '#EF4444' },




});
