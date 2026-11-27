'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

export interface RecipeHistoryItem {
  id: string;
  ingredients: string[];
  markdown: string;
  timestamp: number;
}

export interface ActiveRecipe {
  markdown: string;
  ingredients: string[];
  fallback: boolean;
}

interface HistoryContextType {
  history: RecipeHistoryItem[];
  activeRecipe: ActiveRecipe | null;
  setActiveRecipe: (recipe: ActiveRecipe | null) => void;
  addRecipe: (recipe: Omit<RecipeHistoryItem, 'id' | 'timestamp'>) => void;
  deleteRecipe: (id: string) => void;
  clearHistory: () => void;
}

const HistoryContext = createContext<HistoryContextType | undefined>(undefined);

function loadInitialHistory(): RecipeHistoryItem[] {
  if (typeof window === 'undefined') return [];
  const saved = localStorage.getItem('recipeHistory');
  if (!saved) return [];
  try {
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecipeHistoryItem =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        Array.isArray(item.ingredients) &&
        item.ingredients.every((ing: unknown) => typeof ing === 'string') &&
        typeof item.markdown === 'string' &&
        typeof item.timestamp === 'number'
    );
  } catch (error) {
    console.error('Failed to parse recipe history:', error);
    return [];
  }
}

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<RecipeHistoryItem[]>(loadInitialHistory);
  const [activeRecipe, setActiveRecipe] = useState<ActiveRecipe | null>(null);

  const addRecipe = (recipe: Omit<RecipeHistoryItem, 'id' | 'timestamp'>) => {
    const newRecipe: RecipeHistoryItem = {
      ...recipe,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      const updated = [newRecipe, ...prev];
      if (typeof window !== 'undefined') {
        localStorage.setItem('recipeHistory', JSON.stringify(updated));
      }
      return updated;
    });
  };

  const deleteRecipe = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem('recipeHistory', JSON.stringify(updated));
      }
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('recipeHistory');
    }
  };

  return (
    <HistoryContext.Provider
      value={{
        history,
        activeRecipe,
        setActiveRecipe,
        addRecipe,
        deleteRecipe,
        clearHistory,
      }}
    >
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory() {
  const context = useContext(HistoryContext);
  if (!context) {
    throw new Error('useHistory must be used within HistoryProvider');
  }
  return context;
}
