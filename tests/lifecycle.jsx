import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/styles/base.css';
const evidence = [
  {
    _id: 'x',
    title: 'Sample',
    videoUrl: '/media/training.webm',
    fps: 60,
    zone: 'SEA',
  },
];
import { ReelsFeed } from '../src/components/ReelsFeed.jsx';

function Harness() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button onClick={() => setOpen(false)}>Close feed</button>
      {open && <ReelsFeed items={evidence.slice(0, 1)} />}
    </>
  );
}
createRoot(document.getElementById('test-root')).render(<Harness />);
