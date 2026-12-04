import { AppProvider } from './context/AppProvider.jsx';
import { useAppState } from './context/AppStateContext.js';
import { useAppDispatch } from './context/AppDispatchContext.js';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { EvidenceGrid } from './components/EvidenceGrid.jsx';

function Archive() {
  return <EvidenceGrid state={useAppState()} dispatch={useAppDispatch()} />;
}

export default function App() {
  return <AppProvider><main className="shell">
    <header><h1>Evidence archive</h1><p>Demonstration records</p>
      <nav aria-label="Evidence navigation"><a href="#records">Archive</a></nav>
    </header>
    <ThemeToggle /><div id="records"><Archive /></div>
  </main></AppProvider>;
}
