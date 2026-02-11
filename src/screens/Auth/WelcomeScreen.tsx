import React, { useEffect, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions,Animated,   Easing  } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient'; 

const { width } = Dimensions.get('window');

const HeroImage = require('../../assets/images/splash_her.png');
const taskImage = require('../../assets/images/taskrill.png');


export default function WelcomeScreen({navigation}:any) {

   
    const heroScale = useRef(new Animated.Value(0)).current; 
  const heroOpacity = useRef(new Animated.Value(0)).current;

    const textAnim = useRef(new Animated.Value(100)).current;
 

    const buttonAnim = useRef(new Animated.Value(-width)).current;



    
  useEffect(() => {
   
    Animated.sequence([
      
      
      Animated.parallel([
        // Image drops in with a "Spring" (Bounce)
        Animated.spring(heroScale, {
          toValue: 1,
          
          friction: 12, // Controls "bounciness" (lower = more bounce)
          tension: 40, // Controls speed
          useNativeDriver: true,
        }),
         Animated.timing(heroOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
     
        
        // Text slides up smoothly
        Animated.timing(textAnim, {
          toValue: 0,
          duration: 800,
         //easing: Easing.out(Easing.exp),
          useNativeDriver: true,
        }),
      ]),

      // Step B: Wait a tiny bit (optional, creates separation)
      Animated.delay(10),

      // Step C: Button slides in from LEFT
      Animated.spring(buttonAnim, {
        toValue: 0, // Slides to center
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      })

    ]).start();
  }, []);




    

  

  return (
        <LinearGradient
      colors={['#00A7FF', '#FFFFFF']} 
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 0.6 }} 
      style={styles.gradientContainer}
    >
   <SafeAreaView  style={styles.container}>


       <Animated.View style={[
        styles.imageContainer,
                  { 
            opacity: heroOpacity,
        transform: [{ scale: heroScale }] 
          }
       ]}>
              <Animated.Image 
                source={HeroImage} 
                          style={[
                  styles.image,
                ]} 
                resizeMode="contain" 
              />

       </Animated.View>

          <Animated.View style={[
          styles.contentContainer,
          {
            transform: [{ translateY: textAnim }] // Moves Y-axis
          }
        ]}>

          <Image  
              source={taskImage} 
              resizeMode="contain" 
            />

        <Text style={styles.subtitle}>
          Join the thrill — complete tasks, collect rewards, and climb the ranks!
        </Text>
                </Animated.View>

          <Animated.View style={[
          styles.footer,
          {
            transform: [{ translateX: buttonAnim }] // Moves X-axis
          }
        ]}>

        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('Register')} 
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
            </Animated.View>

   </SafeAreaView>

   </LinearGradient>
  )
}

const styles = StyleSheet.create({
    gradientContainer: {
    flex: 1,
  },
   container: {
    flex: 1,
    //backgroundColor: '#00A7FF', // Or use a LinearGradient if you installed it FFFFFF
    alignItems:'center',
    justifyContent:'center'
  },
   image: {
    //width: width * 0.9, // 90% of screen width
   //height: '100%',
   margin:10
  

  },
    imageContainer: {
    //flex: 0.5, // Takes up top 60% of screen
    //justifyContent: 'center',
    //alignItems: 'center',
   
  },

  contentContainer: { alignItems: 'center', paddingHorizontal: 20 , },


  subtitle: {
    fontSize: 18,
   
   color: '#003265',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight:'medium',
    marginTop:10
  },

   footer: {
    position:'absolute',
    bottom:30,
    padding: 24,
    width: '100%',
     //justifyContent: 'flex-end',
      //flex: 1,
  },
  
  button: {
    backgroundColor: '#007BFF', // Primary Blue
    height: 56,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007BFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },


})