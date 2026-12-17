import { useEffect, useRef, useState } from 'react';

export function useReelPlayback(activeVideo, onActive, id) {
  const card = useRef(null);
  const video = useRef(null);
  const toggle = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const media = video.current;
    const frame = card.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let manuallyPaused = false;
    let generation = 0;
    let disposed = false;
    function pause() {
      generation++;
      media.pause();
      if (activeVideo.current === media) activeVideo.current = null;
    }
    function play() {
      if (!visible || document.hidden || disposed) return;
      const attempt = ++generation;
      if (activeVideo.current !== media) activeVideo.current?.pause();
      activeVideo.current = media;
      setNotice('');
      media.play().catch(() => {
        if (
          !disposed &&
          generation === attempt &&
          activeVideo.current === media
        ) {
          activeVideo.current = null;
          setNotice('Playback paused. Use Play video to try again.');
        }
      });
    }
    function sync() {
      if (!visible || document.hidden || motion.matches || manuallyPaused)
        pause();
      else play();
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (disposed) return;
        const last = entries[entries.length - 1];
        visible = last.isIntersecting && last.intersectionRatio >= 0.75;
        if (visible) onActive?.(id);
        else manuallyPaused = false;
        sync();
      },
      { threshold: 0.75 },
    );
    observer.observe(frame);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    toggle.current = () => {
      manuallyPaused = !media.paused;
      if (manuallyPaused) pause();
      else play();
    };
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      toggle.current = null;
      pause();
    };
  }, [activeVideo, onActive, id]);

  return {
    card,
    video,
    playing,
    notice,
    togglePlayback: () => toggle.current?.(),
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
  };
}
