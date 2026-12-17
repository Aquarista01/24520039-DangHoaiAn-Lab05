export const rooms = [
  {
    id: 'community-appeal',
    name: 'Community Appeal Hub',
    topic: '#JusticeForHimassTanVuu · Evidence verification',
  },
  {
    id: 'hen-ho-khong-yeu',
    name: 'Hen Ho Nhung Khong Yeu',
    topic: 'Khiem & Huong Giang · Tactical discussion',
  },
];
export const channelName = (id) => 'private-room-' + id;
export const allowed = (id) => rooms.some((r) => r.id === id);
