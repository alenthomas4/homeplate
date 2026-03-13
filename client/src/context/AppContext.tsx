import React, { createContext, useContext, useState, ReactNode } from 'react';
import { FilterState, CuisineType, DietaryTag, AllergenType } from '@/types';
import { useAuth } from '@/context/AuthContext';

interface AppContextType {
  // Filters
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
  resetFilters: () => void;

  // Legacy compat - proxy to AuthContext
  user: { name: string; email: string; avatar?: string; dietaryPreferences: string[]; allergies: string[]; favoriteHubs: string[] } | null;
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
}

const defaultFilters: FilterState = {
  cuisines: [],
  dietary: [],
  allergens: [],
  hub: null,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, profile, signOut } = useAuth();
  const [filters, setFilters] = useState<FilterState>(defaultFilters);

  const resetFilters = () => setFilters(defaultFilters);

  // Built a legacy-compatible user object from the auth profile
  const legacyUser = isAuthenticated && profile
    ? {
        name: profile.full_name || 'User',
        email: profile.email,
        avatar: profile.avatar_url || undefined,
        dietaryPreferences: [] as string[],
        allergies: [] as string[],
        favoriteHubs: [] as string[],
      }
    : null;

  const setIsAuthenticated = async (value: boolean) => {
    if (!value) {
      await signOut();
    }
  };

  return (
    <AppContext.Provider
      value={{
        user: legacyUser,
        isAuthenticated,
        setIsAuthenticated,
        filters,
        setFilters,
        resetFilters,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}