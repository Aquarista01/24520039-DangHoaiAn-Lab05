export const initial = { id: 'h01', tool: 0, draft: '', enabled: true };
export function reduce(s, a) {
  switch (a.type) {
    case 'choose':
      return { ...s, id: a.id };
    case 'tool':
      return { ...s, tool: a.index };
    case 'toggle':
      return { ...s, enabled: !s.enabled };
    case 'stage':
      return { ...s, draft: a.text };
    default:
      return s;
  }
}
