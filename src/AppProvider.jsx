import { createContext, useReducer, useContext } from 'react';
import { initial, reduce } from './domain.js';
const AppStateContext = createContext(null);
const AppDispatchContext = createContext(null);
export const useApp = () => useContext(AppStateContext);
export const useDispatch = () => useContext(AppDispatchContext);
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reduce, initial);
  return (
    <AppDispatchContext value={dispatch}>
      <AppStateContext value={state}>{children}</AppStateContext>
    </AppDispatchContext>
  );
}
