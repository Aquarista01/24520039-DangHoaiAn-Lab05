import { createContext, useEffect, useReducer } from 'react';
import { AppStateContext } from './AppStateContext.js';
import { AppDispatchContext } from './AppDispatchContext.js';
import { initialState } from './initialState.js';
import { appReducer } from './appReducer.js';

export const ThemeContext = createContext(initialState.theme);
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  useEffect(() => { document.documentElement.dataset.theme = state.theme; }, [state.theme]);
  return <AppDispatchContext.Provider value={dispatch}>
    <ThemeContext.Provider value={state.theme}>
      <AppStateContext.Provider value={state}>{children}</AppStateContext.Provider>
    </ThemeContext.Provider>
  </AppDispatchContext.Provider>;
}
