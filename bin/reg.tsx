// import React, { useState } from 'react';
// import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { Check } from 'lucide-react-native'; // We need a check icon
// import AuthInput from '../../components/AuthInput';


// export default function RegisterScreen({ navigation }: any) {
//   const [isLoading, setIsLoading] = useState(false);
//   // State for all fields
//   const [form, setForm] = useState({
//     firstname: '',
//     lastname: '',
//     username: '',
//     email: '',
//     contact: '+2348078987786',
//     password: '',
//     referredBy:''
//   });
//   const [agreedToTerms, setAgreedToTerms] = useState(false);

//   const handleChange = (key: string, value: string) => {
//     setForm({ ...form, [key]: value });
//   };

//  const handleRegister = async () => {
//   // Basic Validation
//   if (!agreedToTerms) {
//     Alert.alert("Action Required", "Please agree to the terms and conditions.");
//     return;
//   }
//   if (!form.email || !form.password || !form.username) {
//     Alert.alert("Missing Fields", "Please fill in all required fields.");
//     return;
//   }

//   setIsLoading(true);

//   try {
//     // 2. The API Call
//     const response = await fetch('https://identity-service-x2kv.onrender.com/api/v1/auth/register', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({
//         email: form.email,
//         username: form.username,
//         password: form.password,
//         firstName:form.firstname,
//         lastName: form.lastname, 
//         phone: form.contact,
//         referredBy: form.referredBy
//       }),
//     });

//     const data = await response.json();

//     if (response.ok) {
//       // 3. Success! Move to OTP
//       // Assuming the API sends an OTP to their email automatically
//       navigation.navigate('OTP', { 
//         mode: 'signup', 
//         email: form.email 
//       });
//     } else {
//       // 4. Handle Server Errors (e.g., "Email already exists")
//       Alert.alert("Registration Failed", data.message || "Something went wrong.");
//     }
//   } catch (error) {
//     Alert.alert("Network Error", "Could not connect to the server.");
//     console.error(error);
//   } finally {
//     setIsLoading(false);
//   }
// };

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
//         {/* Header */}
//         <View style={styles.header}>
//           <Text style={styles.title}>Create Account</Text>
//           <Text style={styles.subtitle}>Create your account to get started</Text>
//         </View>

//         {/* Form Fields */}
//         <View style={styles.form}>
//           <AuthInput 
//             label="First Name" 
//             placeholder="John" 
//             value={form.firstname}
//             onChangeText={(t) => handleChange('firstname', t)}
//           />
//             <AuthInput 
//             label="Last Name" 
//             placeholder="Doe" 
//             value={form.lastname}
//             onChangeText={(t) => handleChange('lastname', t)}
//           />

//           <AuthInput 
//             label="Username" 
//             placeholder="Mike094" 
//             value={form.username}
//             onChangeText={(t) => handleChange('username', t)}
//           />

//           <AuthInput 
//             label="Email" 
//             placeholder="email@domain.com" 
//             keyboardType="email-address"
//             value={form.email}
//             onChangeText={(t) => handleChange('email', t)}
//           />

//           <AuthInput 
//             label="Contact" 
//             placeholder="08012345678" 
//             keyboardType="phone-pad" // Numeric keyboard
//             value={form.contact}
//             onChangeText={(t) => handleChange('contact', t)}
//           />
          
//           <AuthInput 
//             label="Strong Password" 
//             placeholder="••••••••" 
//             isPassword 
//             showStrength={true}
//             value={form.password}
//             onChangeText={(t) => handleChange('password', t)}
//           />

//           {/* Terms Checkbox */}
//           <TouchableOpacity 
//             style={styles.termsRow} 
//             activeOpacity={0.8}
//             onPress={() => setAgreedToTerms(!agreedToTerms)}
//           >
//             <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
//               {agreedToTerms && <Check size={14} color="#FFF" />}
//             </View>
//             <Text style={styles.termsText}>
//               By clicking on the box you agree to <Text style={styles.linkText}>terms and condition</Text>
//             </Text>
//           </TouchableOpacity>
//         </View>

//         {/* Footer Actions */}
//         <View style={styles.footer}>


//         <TouchableOpacity 
//           style={[
//             styles.button, 
//             (!agreedToTerms || isLoading) && styles.buttonDisabled
//           ]}
//           onPress={handleRegister}
//           disabled={!agreedToTerms || isLoading}
//         >
//           <Text style={styles.buttonText}>
//             {isLoading ? "Creating Account..." : "Next"}
//           </Text>
//         </TouchableOpacity>


//           <TouchableOpacity onPress={() => navigation.navigate('Login')}>
//             <Text style={styles.loginText}>
//               Already have an account? <Text style={styles.linkText}>Log In</Text>
//             </Text>
//           </TouchableOpacity>
//         </View>

//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#fff' },
//   scrollContent: { padding: 24, paddingBottom: 50 },
//   header: { alignItems: 'center', marginTop: 10, marginBottom: 30 },
//   title: { fontSize: 24, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
//   subtitle: { fontSize: 16, color: '#64748B' },
//   form: { marginBottom: 24 },
  
//   // Terms Checkbox Styles
//   termsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
//   checkbox: { 
//     width: 20, height: 20, borderWidth: 1, borderColor: '#CBD5E1', 
//     borderRadius: 6, marginRight: 10, justifyContent: 'center', alignItems: 'center' 
//   },
//   checkboxChecked: { backgroundColor: '#007BFF', borderColor: '#007BFF' },
//   termsText: { fontSize: 13, color: '#64748B', flex: 1 },

//   // Footer
//   footer: { marginTop: 10 },
//   button: { 
//     backgroundColor: '#007BFF', height: 56, borderRadius: 12, 
//     justifyContent: 'center', alignItems: 'center', marginBottom: 16 
//   },
//   buttonDisabled: { backgroundColor: '#94A3B8' }, // Grey out if terms not checked
//   buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
//   loginText: { textAlign: 'center', color: '#64748B' },
//   linkText: { color: '#007BFF', fontWeight: '700' },
// });



//  {/* Re-implementing Phone Input cleanly to match style */}
//            <View style={{ marginBottom: 16 }}>
//             {/* Country Picker Logic visually merged */}
//              <Text style={styles.label}>Phone Number</Text>
//              <View style={styles.mergedPhoneInput}>
//                 <TouchableOpacity 
//                   style={styles.countrySelector} 
//                   onPress={() => setShowCountryPicker(true)}
//                 >
//                   <Text style={{ fontSize: 20, marginRight: 5 }}>
//                     {/* Just a visual helper, real picker is hidden/modal */}
//                     {/* You might need a map of flags or just let the modal handle it */}
//                     Example: 🇳🇬
//                   </Text>
//                   <Text style={styles.callingCodeText}>+{callingCode}</Text>
//                   <ChevronDown size={14} color="#333" style={{ marginLeft: 4 }} />
//                 </TouchableOpacity>

//                 <View style={styles.verticalDivider} />

//                 <AuthInput
//                   label="" // Empty label to reuse component logic without title
//                   placeholder="8123456789"
//                   keyboardType="number-pad"
//                   value={form.phoneBody}
//                   onChangeText={(t) => handleChange('phoneBody', t)}
//                   containerStyle={{ marginBottom: 0, flex: 1 }} // Override default margin
//                   inputStyle={{ borderWidth: 0, backgroundColor: 'transparent' }} // Transparent to blend
//                 />
//              </View>
//           </View>
//           {/* Note: I realized AuthInput has its own border. 
//               To make it look perfect, I will supply the specific styles below. 
//               For now, revert to standard AuthInput for the body, but place Picker beside it?
//               Let's do separate inputs for clarity. */}


  {/* 2. Custom Phone Input with Country Picker */}
        //   <View style={styles.phoneContainer}>
        //     <Text style={styles.label}>Phone Number</Text>
        //     <View style={styles.phoneInputWrapper}>
              
        //       {/* Country Trigger */}
        //       <TouchableOpacity 
        //         style={styles.countryButton} 
        //         onPress={() => setShowCountryPicker(true)}
        //       >
        //         <CountryPicker
        //           countryCode={countryCode}
        //           withFilter
        //           withFlag
        //           withCallingCode
        //           withEmoji
        //           onSelect={onSelectCountry}
        //           visible={showCountryPicker}
        //           onClose={() => setShowCountryPicker(false)}
        //           containerButtonStyle={{ display: 'none' }} // Hide default button, we trigger manually
        //         />
        //         {/* We render our own custom view for the button */}
        //         <Text style={styles.flagEmoji}>{countryCode}</Text> 
        //         <Text style={styles.callingCode}>+{callingCode}</Text>
        //         <ChevronDown size={16} color="#64748B" />
        //       </TouchableOpacity>

        //       {/* Number Input */}
        //       <AuthInput 
        //         label="" // No label inside, we handled it above
        //         placeholder="8165131008" 
        //         keyboardType="phone-pad"
        //         value={form.phoneBody}
        //         onChangeText={(t) => handleChange('phoneBody', t)}
        //         style={{ borderWidth: 0, flex: 1 }} 
               
        //       />
        //     </View>
        //   </View>
          