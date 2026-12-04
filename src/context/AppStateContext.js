import { createContext, useContext } from 'react';

export const AppStateContext = createContext(null);
export function useAppState() {
  const state = useContext(AppStateContext);
  if (!state) throw new Error('useAppState requires AppProvider');
  return state;
}
