import { useState } from 'react';
import { EvidenceGrid } from './components/EvidenceGrid.jsx';
import { evidence } from './data/evidence.js';

const fields = {SET_PAGE:'currentPage', SET_PAGE_SIZE:'pageSize', SET_PLAYER_FILTER:'playerFilter', SET_FILTER_TAG:'filterTag'};
export default function App() {
  const [state, setState] = useState({ evidenceList:evidence, filterTag:'', playerFilter:'', currentPage:1, pageSize:6 });
  function dispatch({type,payload}) {
    setState(previous => ({ ...previous, ...(type !== 'SET_PAGE' && {currentPage:1}), [fields[type]]:payload }));
  }
  return <main className="shell"><header><p className="eyebrow">#JusticeForHimassTanVuu</p>
    <h1>Evidence archive</h1><p className="muted">Demonstration data · Synthetic practice sessions</p></header>
    <EvidenceGrid state={state} dispatch={dispatch} /></main>;
}
