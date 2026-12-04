export function deriveArchive({ evidenceList = [], filterTag = '', playerFilter = '', currentPage = 1, pageSize = 6 }) {
  const filteredItems = evidenceList.filter(item =>
    (!filterTag || item.tag === filterTag) && (!playerFilter || item.player === playerFilter));
  const size = Number.isSafeInteger(pageSize) && pageSize > 0 ? pageSize : 6;
  const totalPages = Math.ceil(filteredItems.length / size) || 1;
  const page = Number.isSafeInteger(currentPage) ? Math.min(totalPages, Math.max(1, currentPage)) : 1;
  const startIndex = (page - 1) * size;
  const endIndex = startIndex + size;
  return { filteredItems, totalPages, startIndex, endIndex, currentPage:page, pageSize:size,
    visibleItems: filteredItems.slice(startIndex, endIndex) };
}
