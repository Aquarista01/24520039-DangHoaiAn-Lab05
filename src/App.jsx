import { AppProvider } from './context/AppProvider.jsx';
import { useAppDispatch } from './context/AppDispatchContext.js';
import { useAppState } from './context/AppStateContext.js';
import { ThemeToggle } from './components/ThemeToggle.jsx';

function StatePanel() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  return <section className="panel"><h2>Session state</h2>
    <p role="status">Page {state.currentPage} · {state.activeTab} · {state.theme} theme</p>
    <div className="tools"><label>Active tab<select value={state.activeTab} onChange={e => dispatch({type:'SET_ACTIVE_TAB',payload:e.target.value})}><option>reels</option><option>archive</option></select></label>
    <button disabled={state.currentPage === 1} onClick={() => dispatch({type:'SET_PAGE',payload:state.currentPage - 1})}>Previous page</button>
    <button onClick={() => dispatch({type:'SET_PAGE',payload:state.currentPage + 1})}>Next page</button></div></section>;
}

export default function App() {
  return <AppProvider><main className="shell"><header><p className="eyebrow">#JusticeForHimassTanVuu</p>
    <h1>Session desk</h1><p className="muted">Demonstration data · Reducer controls</p></header>
    <ThemeToggle /><StatePanel /></main></AppProvider>;
}
