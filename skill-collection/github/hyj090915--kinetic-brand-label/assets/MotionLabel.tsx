'use client';
import { useEffect, useRef, useState } from 'react';
import './motion-label.css';

type MotionLabelProps = {
  src: string;
  poster: string;
  brand: string;
  description: string;
  aspectRatio?: string;
  scrollTarget?: string;
  scrollLabel?: string;
  pauseLabel?: string;
  playLabel?: string;
};

/** Mount outside the site's max-width content wrapper for a true edge-to-edge label. */
export default function MotionLabel({ src, poster, brand, description, aspectRatio = '8 / 3', scrollTarget,
  scrollLabel = 'Explore the next section', pauseLabel = 'Pause animation', playLabel = 'Play animation' }: MotionLabelProps) {
  const video = useRef<HTMLVideoElement>(null);
  const intent = useRef(true);
  const inView = useRef(true);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
    const element = video.current;
    if (!element) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (intent.current && inView.current && !document.hidden) element.play().catch(() => setPlaying(false));
      else element.pause();
    };
    const respectPreference = () => { intent.current = !preference.matches; sync(); };
    const observer = new IntersectionObserver(([entry]) => { inView.current = entry.isIntersecting; sync(); }, { threshold: .15 });
    observer.observe(element);
    preference.addEventListener('change', respectPreference);
    document.addEventListener('visibilitychange', sync);
    respectPreference();
    return () => {
      observer.disconnect(); preference.removeEventListener('change', respectPreference);
      document.removeEventListener('visibilitychange', sync); element.pause();
    };
  }, [src]);
  function toggle() {
    const el = video.current;
    if (!el) return;
    intent.current = el.paused;
    if (intent.current) el.play().catch(() => setPlaying(false)); else el.pause();
  }
  return <section className="kbl" aria-label={brand}>
    <div className="kbl-stage" style={{ aspectRatio }}>
      {failed && <img className="kbl-poster" src={poster} alt={brand}/>}
        <video key={src} ref={video} src={src} poster={poster} className="kbl-video" style={failed ? { display: 'none' } : undefined} muted loop playsInline preload="metadata"
          aria-label={description} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); }}/>
      {!failed && <button type="button" className="kbl-toggle" onClick={toggle} aria-label={playing ? pauseLabel : playLabel}>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d={playing ? 'M2 1h2v10H2zm6 0h2v10H8z' : 'm3 1 8 5-8 5z'}/></svg>
      </button>}
    </div>
    {scrollTarget && <div className="kbl-divider"><a className="kbl-scroll" href={scrollTarget} aria-label={scrollLabel}>
      <svg width="16" height="24" viewBox="0 0 16 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 4v15m-5-5 5 5 5-5"/></svg>
    </a></div>}
  </section>;
}
