import { createContext, useContext } from 'react';

export const AppDispatchContext = createContext(null);
export function useAppDispatch() {
  const dispatch = useContext(AppDispatchContext);
  if (!dispatch) throw new Error('useAppDispatch requires AppProvider');
  return dispatch;
}
