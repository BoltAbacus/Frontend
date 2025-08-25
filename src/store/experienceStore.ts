import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import customAxios from '@helpers/axios';
import { GET_USER_EXPERIENCE_ENDPOINT } from '@constants/routes';
import { useAuthStore } from './authStore';

interface ExperienceState {
  experiencePoints: number;
  level: number;
  isLoading: boolean;
  error: string | null;
  lastVisitDate: string | null;
  
  // Actions
  fetchUserExperience: () => Promise<void>;
  updateExperience: (points: number) => void;
  checkDailyVisit: () => void;
  resetExperience: () => void;
  syncWithBackend: () => Promise<void>;
}

export const useExperienceStore = create<ExperienceState>()(
  persist(
    (set, get) => ({
      experiencePoints: 0,
      level: 1,
      isLoading: false,
      error: null,
      lastVisitDate: null,

      fetchUserExperience: async () => {
        try {
          set({ isLoading: true, error: null });
          
          // Get token from auth store instead of localStorage
          const authToken = useAuthStore.getState().authToken;
          
          if (!authToken) {
            set({ 
              error: 'No authentication token available',
              isLoading: false 
            });
            return;
          }
          
          const response = await customAxios.post(GET_USER_EXPERIENCE_ENDPOINT, {}, {
            headers: {
              'AUTH-TOKEN': authToken
            }
          });

          if (response.data.success) {
            const { experience_points, level } = response.data.data;
            set({
              experiencePoints: experience_points || 0,
              level: level || 1,
              isLoading: false
            });
          } else {
            set({ 
              error: response.data.message || 'Failed to fetch experience',
              isLoading: false 
            });
          }
        } catch (error: any) {
          set({ 
            error: error.response?.data?.message || 'Failed to fetch experience',
            isLoading: false 
          });
        }
      },

      updateExperience: (points: number) => {
        const currentExp = get().experiencePoints;
        const newExp = currentExp + points;
        const newLevel = Math.floor(newExp / 100) + 1;
        
        set({
          experiencePoints: newExp,
          level: newLevel
        });
      },

      checkDailyVisit: () => {
        const today = new Date().toDateString();
        const lastVisit = get().lastVisitDate;
        
        if (lastVisit !== today) {
          // New day visit - update last visit date
          set({ lastVisitDate: today });
          
          // If streak was broken (missed a day), reset to 1
          // This will be handled by the streak store
          return true; // Indicates it's a new day visit
        }
        
        return false; // Same day visit
      },

      resetExperience: () => {
        set({
          experiencePoints: 0,
          level: 1,
          lastVisitDate: null
        });
      },

      syncWithBackend: async () => {
        try {
          set({ isLoading: true, error: null });
          
          // Get token from auth store instead of localStorage
          const authToken = useAuthStore.getState().authToken;
          
          if (!authToken) {
            set({ 
              error: 'No authentication token available',
              isLoading: false 
            });
            return;
          }
          
          const response = await customAxios.post(GET_USER_EXPERIENCE_ENDPOINT, {}, {
            headers: {
              'AUTH-TOKEN': authToken
            }
          });

          if (response.data.success) {
            const { experience_points, level } = response.data.data;
            set({
              experiencePoints: experience_points || 0,
              level: level || 1,
              isLoading: false
            });
          } else {
            set({ 
              error: response.data.message || 'Failed to sync experience',
              isLoading: false 
            });
          }
        } catch (error: any) {
          set({ 
            error: error.response?.data?.message || 'Failed to sync experience',
            isLoading: false 
          });
        }
      }
    }),
    {
      name: 'experience-storage',
      partialize: (state) => ({
        experiencePoints: state.experiencePoints,
        level: state.level,
        lastVisitDate: state.lastVisitDate
      })
    }
  )
);
