import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, TextInputProps } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native'; // Standard icons

interface AuthInputProps extends TextInputProps {
  label: string;
  isPassword?: boolean;
  showStrength?: boolean; // New prop to enable strength feature
}

export default function AuthInput({ label, isPassword,showStrength, ...props }: AuthInputProps) {
  const [showPassword, setShowPassword] = useState(false);

    const getStrength = (text: string) => {
    if (!text) return { label: '', color: 'transparent' };
    
    if (text.length < 6) {
      return { label: 'Weak', color: '#EF4444' }; // Red
    }
    if (text.length < 10 || !/\d/.test(text)) {
      // Good: Longer than 6 but maybe no numbers or short
      return { label: 'Good', color: '#F59E0B' }; // Orange/Amber
    }
    // Strong: 10+ chars AND contains a number
    return { label: 'Strong', color: '#22C55E' }; // Green
  };

  const strength = showStrength && props.value ? getStrength(props.value) : null;


  return (
    <View style={styles.container}>
            <View style={styles.labelRow}>
      <Text style={styles.label}>{label}</Text>

              {strength && strength.label !== '' && (
          <Text style={[styles.strengthText, { color: strength.color }]}>
            {strength.label}
          </Text>
        )}
        </View>

      
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          secureTextEntry={isPassword && !showPassword}
          placeholderTextColor="#94A3B8"
          {...props} 
        />
        
        {/* Toggle Password Visibility Icon */}
        {isPassword && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? (
              <EyeOff size={20} color="#64748B" />
            ) : (
              <Eye size={20} color="#64748B" />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
    labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between', // Pushes label left, strength right
    alignItems: 'center',
    marginBottom: 8,
  },

  label: {
    fontSize: 14,
    fontWeight: '500',
    color:  'grey',
    marginBottom: 8,
  },
    strengthText: {
    fontSize: 12,
    fontWeight: '600',
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52, // Taller touch target
    //backgroundColor: '#F8FAFC',
  },
  input: {
    flex: 1,
    height: '100%',
    color: '#0F172A',
    fontSize: 16,
  },
});