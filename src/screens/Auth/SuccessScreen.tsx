import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SuccessIcon = require('../../assets/images/success_checks1.png'); 

const { width } = Dimensions.get('window');

export default function SuccessScreen({ navigation, route }: any) {
  // Get custom text from navigation params, or use defaults
  const { 
    title = "Successful", 
    subtitle = "Your action was completed successfully!",
    nextScreen = "Login" // Where to go when clicking Continue
  } = route.params || {};

    const scaleAnim = useRef(new Animated.Value(0)).current;
    // Opacity starts at 0
    const opacityAnim = useRef(new Animated.Value(0)).current;
  
    useEffect(() => {
    
      Animated.sequence([
       
        Animated.delay(1500),
  
        // Step B: The "Pop Out" effect
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1,      
            friction: 10,     // Low friction = Lots of bounce
            tension: 40,     // Speed of the spring
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }, []);

  return(
     <SafeAreaView style={styles.container}>

        <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                 {/* Simple Back Arrow using text or icon */}
                 <Text style={styles.backArrow}>‹</Text>
              </TouchableOpacity>
              
              <View style={styles.titleContainer}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>{subtitle}</Text>
              </View>
                      </View>
          <View style={styles.content}>

            <Animated.View style={[styles.iconContainer,{
                opacity: opacityAnim,
                 transform: [{ scale: scaleAnim }] 

            }]}>
                    <Image 
                      source={SuccessIcon} 
                      style={styles.icon} 
                      resizeMode="contain" 
                    />
             </Animated.View>

          </View>

           <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.reset({
            index: 0,
            routes: [{ name: nextScreen }],
          })}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
                      

     </SafeAreaView>

  )
}

const styles = StyleSheet.create({

   header: { marginTop: 10, marginBottom: 40 },
  backButton: { marginBottom: 20 },
  backArrow: { fontSize: 36, color: '#0F172A', marginTop: -10 },
  titleContainer: { alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#64748B' },



  container: { flex: 1, backgroundColor: '#fff', padding: 24 },
  content: {  justifyContent: 'center', alignItems: 'center',},
  
  iconContainer: {
    width: width * 0.5,
    height: width * 0.5,
    marginBottom: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: { width: '100%', height: '100%' },

  footer: { marginBottom: 20 },
  button: { backgroundColor: '#007BFF', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },

})