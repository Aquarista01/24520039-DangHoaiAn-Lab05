import { createRoot } from 'react-dom/client';
import { AppProvider } from '../src/context/AppProvider.jsx';
import { useAppDispatch } from '../src/context/AppDispatchContext.js';
import { useAppState } from '../src/context/AppStateContext.js';
import { ThemeToggle } from '../src/components/ThemeToggle.jsx';

function Next() {
  window.commits.dispatch += 1;
  const dispatch = useAppDispatch();
  return <button onClick={() => dispatch({type:'SET_PAGE', payload:2})}>Next page</button>;
}
function Current() { return <output>{useAppState().currentPage}</output>; }
window.commits = { theme: 0, dispatch: 0 };
createRoot(document.getElementById('probe')).render(<AppProvider>
  <ThemeToggle />
  <Next /><Current />
</AppProvider>);
