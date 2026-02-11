import { create } from 'zustand';


interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarId?: string | null; // API might return null initially
  hasParentalConsent?: boolean;
  
}

interface UserState {
  user: User | null; // Holds the full object
  isAuthenticated: boolean;
  
  // Actions
  setUser: (user: User) => void;
  setAvatar: (avatarId: string) => void; // Helper to update just the avatar
  logout: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isAuthenticated: false,

  setUser: (userData) => set({ 
    user: userData, 
    isAuthenticated: true 
  }),

  setAvatar: (avatarId) => set((state) => ({
    user: state.user ? { ...state.user, avatarId } : null 
  })),

  logout: () => set({ user: null, isAuthenticated: false }),
}));
