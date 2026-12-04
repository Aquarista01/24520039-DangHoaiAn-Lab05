import { useId } from 'react';
import { deriveArchive } from '../archive.js';
import { EvidenceCard } from './EvidenceCard.jsx';
import { Pagination } from './Pagination.jsx';
import '../styles/archive.css';

export function EvidenceGrid({ state, dispatch }) {
  const id = useId();
  const view = deriveArchive(state);
  const set = (type, payload) => dispatch({type, payload});
  return <section className="archive" aria-label="Evidence archive">
    <div className="tools filters">{[['Player','player','playerFilter','SET_PLAYER_FILTER'],['Tag','tag','filterTag','SET_FILTER_TAG']].map(([label, field, selection, type]) =>
      <div className="field" key={field}><label htmlFor={id+field}>{label}</label><select id={id+field} value={state[selection]} onChange={e => set(type,e.target.value)}>
        <option value="">All {label.toLowerCase()}s</option>
        {Array.from(new Set(state.evidenceList.map(item => item[field]))).map(value => <option key={value}>{value}</option>)}
      </select></div>)}
    <div className="field"><label htmlFor={id+'size'}>Page size</label><select id={id+'size'} value={state.pageSize} onChange={e => set('SET_PAGE_SIZE',Number(e.target.value))}>
    {[3,6,12].map(size => <option key={size}>{size}</option>)}</select></div></div>
    <h2>Archive <small> / {view.filteredItems.length} records</small></h2>
    {view.visibleItems.length ? <div className="records">{view.visibleItems.map(item => <EvidenceCard key={item._id} item={item} />)}</div> :
       <p role="status" className="panel">No records match these filters.</p>}
    <Pagination page={view.currentPage} totalPages={view.totalPages} onPage={p => set('SET_PAGE',p)} />
  </section>;
}
