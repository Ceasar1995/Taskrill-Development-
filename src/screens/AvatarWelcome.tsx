import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  Image, 
  StyleSheet, 
  TouchableOpacity, 
  Dimensions, 
  Animated // 1. Import Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ALLPRESET_AVATARS } from '../constants/Avatars';
import { useUserStore } from '../store/userStore';

const { width } = Dimensions.get('window');

export default function AvatarConfirmationScreen({ navigation }: any) {
  //const { avatarId, username } = useUserStore();
  const user = useUserStore((state) => state.user);
  
  const selectedAvatar = ALLPRESET_AVATARS.find((a) => a.id === user?.avatarId);


  // Scale starts at 0 (invisible/tiny)
  const scaleAnim = useRef(new Animated.Value(0)).current;
  // Opacity starts at 0
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 3. The Animation Sequence
    Animated.sequence([
      // Step A: The "Delay" (Suspense) - ms wait
      Animated.delay(1500),

      // Step B: The "Pop Out" effect
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,      // Grow to full size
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

  return (
    <SafeAreaView style={styles.container}>
           <View style={styles.header}>
                  <TouchableOpacity  onPress={() => navigation.navigate('AvatarSelection')}  style={styles.backButton}>
                    {/* Simple Back Arrow using text or icon */}
                    <Text style={styles.backArrow}>‹</Text>
                  </TouchableOpacity>
                  <Text style={styles.title}>Select Avatar</Text>
                  <View style={{width:'9%'}}></View>
                </View>

            <View style={styles.content}>
            {/* Glow Effect / Background Circle     <View style={styles.glowContainer}>  </View>       */}
       
                <View style={styles.circle}>
                    
                        {/* 4. Animated Avatar Wrapper */}
                        {selectedAvatar && (
                        <Animated.View style={{
                            width: '100%',
                            height: '100%',
                            alignItems: 'center', // Centers the image
                            opacity: opacityAnim,
                            transform: [{ scale: scaleAnim }] // Applies the Pop
                        }}>
                            <Image 
                            source={selectedAvatar.source} 
                            style={styles.avatar} 
                            resizeMode="contain" 
                            />
                        </Animated.View>
                        )}
                </View>

                    <Animated.View style={{
                  
                        alignItems: 'center',
                        opacity: opacityAnim,
                        transform: [{ scale: scaleAnim }] // Applies the Pop
                    }}>
                            
                        <Text style={styles.title}>Welcome {user?.username}</Text>
                        <Text style={styles.subtitle}>
                        Challenge accepted? Start now and prove you're the Ravyverse legend!
                        </Text>

                    </Animated.View>
            </View>

                <View style={styles.footer}>
                    <TouchableOpacity 
                    style={styles.button}
                    onPress={() => {navigation.reset({index: 0,routes: [{ name: 'MainTabs' }], });}}
                    >
                    <Text style={styles.buttonText}>Start tasks</Text>
                    </TouchableOpacity>
                </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center',
    // paddingHorizontal: 30
     },
    header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'center',
    flexDirection:'row',
    justifyContent:'space-between'
  },

   backArrow: { fontSize: 36, color: '#0F172A', padding:10  },
   
    backButton: { marginBottom: 5 },

  circle: {
    width: width * 0.7,
    height: width * 0.7,

    justifyContent: 'center',
    alignItems: 'center',

    overflow: 'visible', 
  },
  avatar: {
    width: '100%', // Adjusted to fit inside the Animated.View wrapper
    height: '100%',
   
  },
  
  title: { fontSize: 24, fontWeight: '700', color: '#0F172A',  },
  
  subtitle: { fontSize: 18, color: '#64748B', textAlign: 'center',
    // lineHeight: 24 
    },
  
  footer: { padding: 24, marginBottom: 10 },
  button: { backgroundColor: '#007BFF', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});