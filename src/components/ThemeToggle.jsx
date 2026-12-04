import { useContext } from 'react';
import { ThemeContext } from '../context/AppProvider.jsx';
import { useAppDispatch } from '../context/AppDispatchContext.js';

export function ThemeToggle() {
  const theme = useContext(ThemeContext);
  const dispatch = useAppDispatch();
  return <button aria-pressed={theme === 'light'} onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>Light mode</button>;
}
