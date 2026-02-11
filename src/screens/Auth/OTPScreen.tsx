import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Keyboard, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OTPScreen({ navigation, route }: any) {
  //  an array of 5 inputs (as per design)
  const [code, setCode] = useState(['', '', '', '', '']);
  const inputs = useRef<Array<TextInput | null>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false); 


  const { 
   mode='', email=''
  } = route.params || {};
  
  //  (3 minutes = 180 seconds)
  const [timeLeft, setTimeLeft] = useState(180);

  // Timer Logic
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Format time as MM:SS (e.g., 03:12)
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Handle Input Text
  const handleInput = (text: string, index: number) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    // If user typed a number, move forward
    if (text && index < 4) {
      inputs.current[index + 1]?.focus();
    }
    
    // If all 5 are filled, I can auto-submit here
    if (newCode.every(digit => digit !== '')) {
      Keyboard.dismiss();
      console.log("Full Code:", newCode.join(''));
    }
  };

  // Handle Backspace (Move backwards)
  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };


    const handleResend = async () => {
    if (isResending) return;
    
    setIsResending(true);

    try {
      const response = await fetch('https://identity-service-kfyp.onrender.com/api/v1/auth/resend-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email, 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Sent!", "A new code has been sent to your email.");
        setTimeLeft(180); // Reset timer to 3 mins
      } else {
        Alert.alert("Failed", data.message || "Could not resend code.");
      }
    } catch (error) {
      Alert.alert("Network Error", "Please check your internet connection.");
    } finally {
      setIsResending(false);
    }
  };

   
    const handleVerifys = async () => {
    const otpValue = code.join('');

    if (otpValue.length < 5) {
      Alert.alert("Invalid Code", "Please enter the full 5-digit code.");
      return;
    }

    setIsLoading(true);

    try {
     
      // If it's a password reset flow, you might need a different endpoint here later.
      const url = mode === 'signup' 
        ? 'https://identity-service-kfyp.onrender.com/api/v1/auth/verify-email'
        : 'https://identity-service-kfyp.onrender.com/api/v1/auth/verify-otp';

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, code: otpValue || undefined }),
      });

      const result = await response.json();

         if (result.success === true) {
          console.log("raw otp response", JSON.stringify(result, null, 2))

                  if (mode === 'signup') {
                    navigation.navigate('Success', {
                      title: "Account Created",
                      subtitle:"Your account has been created successfully!",
                      nextScreen: "Login"
                    });
                  } else {

                    const resetToken = result.data?.token || result.token; 

                            if (resetToken) {
                    navigation.navigate('NewPassword', { 
                      token: resetToken 
                    });

                  
                  }
         else {
        
           Alert.alert("Error", "Server did not return a reset token.");
        }
      }

      } else {
              Alert.alert("Verification Failed", result.message || "Invalid code.");

      

      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    const otpValue = code.join('');

    // 1. Basic Validation
    if (otpValue.length < 5) {
      Alert.alert("Invalid Code", "Please enter the full 5-digit code.");
      return;
    }

    // 2. Handle Password Reset Mode (Direct Navigation, No API)
    if (mode !== 'signup') {
      navigation.navigate('NewPassword', { 
        email: email,
        otp: otpValue 
      });
      return; // Stop here, don't run the fetch below
    }

    // 3. Handle Signup Mode (Verify Email API)
    setIsLoading(true);

    try {
      const response = await fetch('https://identity-service-kfyp.onrender.com/api/v1/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: email, 
          code: otpValue 
        }),
      });

      const result = await response.json();
      console.log("raw otp response", JSON.stringify(result, null, 2));

      if (result.success === true) {
        // Success for Signup
        navigation.navigate('Success', {
          title: "Account Created",
          subtitle: "Your account has been created successfully!",
          nextScreen: "AvatarSelection"
        });
      } else {
        // API returned false/error
        Alert.alert("Verification Failed", result.message || "Invalid code.");
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };



 const gotosuccess=()=>{
  if(mode=== 'signup'){

     navigation.navigate('Success', {
    title: "Account Created",
    subtitle: "Your account has been created successfully!",
    nextScreen: "Login" 
  });

  }else{
    navigation.navigate('Success', {
        title: "Successful",
        subtitle: "Your new password has been set!",
        nextScreen: "Login"
      });
    }
 }



  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
           {/* Simple Back Arrow using text or icon */}
           <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Check your email</Text>
          <Text style={styles.subtitle}>We've sent a code to your email</Text>
        </View>
      </View>

      {/* 5-Digit Input Boxes */}
      <View style={styles.otpContainer}>
        {code.map((digit, index) => (
          <View key={index} style={[styles.inputBox, digit ? styles.activeBox : null]}>
            <TextInput
              ref={(ref) => { inputs.current[index] = ref; }}
              style={styles.input}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              onChangeText={(text) => handleInput(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              // Select text on focus so user can replace easily
              selectTextOnFocus
            />
          </View>
        ))}
      </View>

      {/* Timer & Resend */}
      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>Code expires in: <Text style={styles.boldTimer}>{formatTime(timeLeft)}</Text></Text>
      </View>

           <TouchableOpacity 
        style={styles.resendButton} 
        onPress={handleResend}
        disabled={isResending || timeLeft > 0} // Optional: Disable until timer hits 0? Or allow anytime?
      >


        <Text style={styles.resendText}>
          
           {isResending ? "Sending..." : "Resend"}
          
          </Text>
      </TouchableOpacity>

      {/* Done Button */}
      <View style={styles.footer}>
             <TouchableOpacity 
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={isLoading}
        >

           <Text style={styles.buttonText}>{isLoading ? "Verifying..." : "Done"}</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24 },
  header: { marginTop: 10, marginBottom: 40 },
  backButton: { marginBottom: 20 },
  backArrow: { fontSize: 36, color: '#0F172A', marginTop: -10 },
  titleContainer: { alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#64748B' },

  // OTP Styles
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between', 
    marginBottom: 32,
  },
  inputBox: {
    width: 56, 
    height: 56, 
    borderWidth: 1, 
    borderColor: '#E2E8F0', 
    borderRadius: 12, 
    backgroundColor: '#F8FAFC',
    justifyContent: 'center', 
    alignItems: 'center',
  },
  activeBox: {
    borderColor: '#007BFF', // Blue border when filled
    backgroundColor: '#FFF',
  },
  input: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    width: '100%',
    height: '100%',
  },

  // Timer & Resend
  timerContainer: {  marginBottom: 16 },
  timerText: { fontSize: 14, color: '#64748B' },
  boldTimer: { fontWeight: '700', color: '#0F172A' },
  resendButton: { alignItems: 'center', padding: 10, backgroundColor: '#bdc0c4',height:56, alignSelf: 'center', borderRadius: 8, width: '100%', marginBottom: 30 ,justifyContent:'center'},
  resendText: { color: '#64748B', fontWeight: '600',fontSize:20 },

  // Footer
  footer: { flex: 1, marginBottom: 20 },
  button: { backgroundColor: '#007BFF', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  buttonDisabled: { backgroundColor: '#94A3B8' },
});