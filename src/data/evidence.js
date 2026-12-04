const sessions = ['Tracking pass', 'Burst recovery', 'Sight alignment', 'Strafe capture', 'Target switch'];
const players = ['Kite', 'Ember', 'Mica'];
const tags = ['Tracking', 'Recovery', 'Calibration'];

export const evidence = Array.from({ length: 15 }, (_, index) => ({
  _id: (index + 1).toString(16).padStart(24, '0'),
  title: sessions[index % sessions.length] + ' / ' + String(index + 1).padStart(2, '0'),
  player: players[index % players.length],
  tag: tags[Math.floor(index / 2) % tags.length],
  tournamentStage: index < 9 ? 'Practice' : 'Simulation final',
  description: 'Synthetic training capture for the demonstration archive.',
  videoUrl: '/media/training.webm',
  fps: 60,
  verticalRecoilDeg: (index % 7 + 1) / 2,
  endorsements: index
}));
