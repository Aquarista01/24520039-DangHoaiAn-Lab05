const fields = { SET_THEME: 'theme', SET_ACTIVE_TAB: 'activeTab', SET_FILTER_TAG: 'filterTag',
  SET_PLAYER_FILTER: 'playerFilter', SET_PAGE: 'currentPage', SET_PAGE_SIZE: 'pageSize', SET_EVIDENCE_LIST: 'evidenceList' };

export function appReducer(state, { type, payload }) {
  if (type === 'TOGGLE_THEME') return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
  if (type === 'UPDATE_ENDORSEMENT') {
    if (!Number.isSafeInteger(payload?.endorsements) || payload.endorsements < 0) return state;
    const row = state.evidenceList.find(item => item._id === payload._id);
    if (!row || row.endorsements === payload.endorsements) return state;
    return { ...state, evidenceList: state.evidenceList.map(item => item === row ? { ...item, endorsements: payload.endorsements } : item) };
  }
  const field = Object.hasOwn(fields, type) && fields[type];
  if (!field || state[field] === payload) return state;
  if (type === 'SET_THEME' && !['dark','light'].includes(payload)) return state;
  if (['SET_PAGE','SET_PAGE_SIZE'].includes(type) && (!Number.isSafeInteger(payload) || payload < 1)) return state;
  if (type === 'SET_EVIDENCE_LIST' && !Array.isArray(payload)) return state;
  if (['SET_FILTER_TAG','SET_PLAYER_FILTER','SET_ACTIVE_TAB'].includes(type) && typeof payload !== 'string') return state;
  const resetPage = ['SET_FILTER_TAG','SET_PLAYER_FILTER','SET_PAGE_SIZE','SET_EVIDENCE_LIST'].includes(type);
  return { ...state, [field]: payload, ...(resetPage && { currentPage: 1 }) };
}
