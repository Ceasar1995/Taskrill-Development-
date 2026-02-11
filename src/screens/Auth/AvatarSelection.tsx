
import React, { useState, useRef } from 'react';
import { Audio } from 'expo-av';

import { 
  View, 
  Text, 
  FlatList, 
  Image, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  NativeSyntheticEvent,
  NativeScrollEvent,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Check } from 'lucide-react-native';
import { useUserStore } from '../../store/userStore';
import { PRESET_AVATARS, AVATAR_SOUNDS } from '../../constants/Avatars';
import { getAccessToken } from '../../utils/tokenStorage';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 3;
// Calculate item size to fit 3 in a row with padding
const ITEM_SIZE = (width - 48) / COLUMN_COUNT; 

export default function AvatarSelectionScreen({ navigation }: any) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  
  const setAvatarStore = useUserStore((state) => state.setAvatar);

  
  // Page 1: "Add Photo" + First 11 avatars
  const page1 = [{ id: 'add_photo' }, ...PRESET_AVATARS.slice(0, 11)];
  // Page 2: Next 12 avatars
  const page2 = PRESET_AVATARS.slice(11, 23);
  // Page 3: The rest (e.g., 2 avatars)
  const page3 = PRESET_AVATARS.slice(23);

  const pages = [page1, page2, page3];

    const playBlopSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(AVATAR_SOUNDS['blop']);
      await sound.playAsync();
      
      // Cleaning it up immediately after it finishes playing
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.log('Error playing blop sound', error);
    }
  };

    const handleSelect = (item: any) => {
    setSelectedId(item.id);
    
    // To Play blop sound for avatars (not the add photo button)
    if (item.id !== 'add_photo') {
      playBlopSound();
    }
  };



    const handleContinue = async () => {
    if (!selectedId) return;

    
    const token = await getAccessToken();

    if (!token) {
      Alert.alert("Error", "You are not logged in.");
      return;
    }

    try {
     
      const response = await fetch('https://identity-service-kfyp.onrender.com/api/v1/users/avatar/select', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`, 
        },
        body: JSON.stringify({
          avatarId: selectedId 
        }),
      });

      const result = await response.json();
       console.log("raw avarter response", JSON.stringify(result, null, 2))
      

      if (response.ok || result.success) {
        
        setAvatarStore(selectedId);
       navigation.navigate('AvatarWelcome');
      } else {
        Alert.alert("Failed", result.message || "Could not save avatar.");
      }

    } catch (error) {
      Alert.alert("Network Error", "Please check your connection.");
    }
  };


  const handleContinues = () => {
    if (selectedId) {
      setAvatarStore(selectedId);
      navigation.navigate('AvatarWelcome');
    }
  };

  // 2. Track which page we are on (for the dots)
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollX = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollX / width);
    setCurrentPage(index);
  };

  // 3. Render a Single Avatar Item (Reusable)
  const renderAvatarItem = (item: any) => {
    if (item.id === 'add_photo') {
      return (
        <TouchableOpacity key={item.id} style={styles.gridItem}>
          <View style={styles.addPhotoContainer}>
            <Plus size={32} color="#666" />
          </View>
          <Text style={styles.addPhotoText}>Add photo</Text>
        </TouchableOpacity>
      );
    }

    const isSelected = selectedId === item.id;

    return (
      <TouchableOpacity 
        key={item.id}
        onPress={() => handleSelect(item)}
       // onPress={() => setSelectedId(item.id)}
        activeOpacity={0.8}
        style={styles.gridItem}
      >
        <View style={[styles.imageWrapper,]}>
          <Image source={item.source} style={styles.avatarImage} resizeMode="contain" />
          {isSelected && (
            <View style={styles.checkBadge}>
              <Check size={12} color="#FFF" strokeWidth={4} />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // 4. Render a Full Page (The Grid of 12)
  const renderPage = ({ item }: { item: any[] }) => {
    return (
      <View style={styles.pageContainer}>
        <View style={styles.gridContainer}>
          {item.map((avatar) => renderAvatarItem(avatar))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
   
         <View style={styles.header}>
                        <TouchableOpacity  onPress={() => navigation.navigate('Login')}  style={styles.backButton}>
                          {/* Simple Back Arrow using text or icon */}
                          <Text style={styles.backArrow}>‹</Text>
                        </TouchableOpacity>
                        <Text style={styles.title}>Select Avatar</Text>
                        <View style={{width:'9%'}}></View>
                      </View>

      {/* 5. The Swipeable Area */}
      <View style={{ flex: 1 }}>
        <FlatList
          data={pages}
          renderItem={renderPage}
          keyExtractor={(_, index) => `page-${index}`}
          horizontal
          pagingEnabled // Snap to pages
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16} // Smooth updates
        />
      </View>

      {/* 6. Pagination Dots */}
      <View style={styles.dotsContainer}>
        {pages.map((_, index) => (
          <View 
            key={index} 
            style={[
              styles.dot, 
              currentPage === index && styles.activeDot
            ]} 
          />
        ))}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.button, !selectedId && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={!selectedId}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
 

     header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'center',
    flexDirection:'row',
    justifyContent:'space-between'
  },
  title: { fontSize: 20, fontWeight: '700', color: '#000' },

     backArrow: { fontSize: 36, color: '#0F172A', padding:10  },
    backButton: { marginBottom: 5 },
  
  // Page Layout
  pageContainer: {
    width: width, // Full Screen Width
    paddingHorizontal: 12,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap', // Allows items to flow to next line
    justifyContent: 'flex-start',
  },
  gridItem: {
    width: '33.33%', // 3 Columns
    alignItems: 'center',
    marginBottom: 24,
  },
  
  // Avatar Styling
  imageWrapper: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderRadius: ITEM_SIZE / 2,
    //backgroundColor: '#F5F5F5',
  },
  selectedWrapper: { borderWidth: 3,
    // borderColor: '#007BFF' 
    },
  avatarImage: { width: '100%', height: '100%' },
  checkBadge: {
    position: 'absolute', bottom: 20, right: 12,
    backgroundColor: '#22C55E', width: 24, height: 24,
    borderRadius: 12, borderWidth: 2, borderColor: '#FFF',
    alignItems: 'center', justifyContent: 'center'
  },

  // Add Photo Styling
  addPhotoContainer: {
    width: ITEM_SIZE -10, height: ITEM_SIZE-10, borderRadius: ITEM_SIZE / 2,
    borderWidth: 2, borderColor: '#CCC', borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF'
  },
  addPhotoText: { marginTop: 8, fontSize: 12, color: '#666', fontWeight: '500' },

  // Dots Styling
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20, // Space above button
  },
  dot: {
    width: '5%', height: 5, borderRadius: 4,
    backgroundColor: '#E2E8F0', marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#007BFF', width: '10%', 
  },

  // Footer
  footer: { padding: 20, paddingTop: 0 },
  button: {
    backgroundColor: '#007BFF', paddingVertical: 16, borderRadius: 12, alignItems: 'center',
  },
  buttonDisabled: { backgroundColor: '#A0CFFF' },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});