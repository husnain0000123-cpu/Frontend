import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../services/api';
import { cn } from '../utils/format';
import { Button, Picture } from './ui';

/**
 * The homepage banner. Every slide stays 3 seconds (see .hero-progress in index.css): the next picture sweeps in
 * and slowly settles while its text rises. The progress bar's animation is the clock, so pausing it pauses the show.
 */
export default function Hero({ banners }) {
  const count = banners.length;
  const [{ index, previous }, setSlide] = useState({ index: 0, previous: null });
  const [ready, setReady] = useState(() => new Set([0]));
  const [hold, setHold] = useState(false);
  const [stopped] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const touch = useRef(null);
  const show = (next) => setSlide((s) => (next(s.index) === s.index ? s : { index: next(s.index), previous: s.index }));
  const step = (by) => show((i) => (i + by + count) % count);

  // Fetch the other pictures after the first render, so a slide never appears half loaded.
  useEffect(() => {
    let active = true;
    banners.forEach((banner, i) => {
      if (i === 0) return;
      const image = new Image();
      image.onload = image.onerror = () => active && setReady((set) => new Set(set).add(i));
      image.src = assetUrl(banner.image);
    });
    return () => { active = false; };
  }, [banners]);

  const running = !stopped && !hold && ready.has((index + 1) % count);
  return (
    <section aria-label="Featured" aria-roledescription={count > 1 ? 'carousel' : undefined} className="on-dark relative isolate touch-pan-y overflow-hidden bg-navy text-white"
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const moved = e.changedTouches[0].clientX - (touch.current ?? 0); if (count > 1 && Math.abs(moved) > 50) step(moved < 0 ? 1 : -1); }}
      onFocus={(e) => setHold(e.target.matches(':focus-visible'))} onBlur={() => setHold(false)}>
      {banners.map((banner, i) => ready.has(i) && (
        <div key={banner._id} aria-hidden="true" className={cn('absolute inset-0 overflow-hidden', i === index ? '-z-20' : i === previous ? '-z-30' : 'invisible -z-40', i === index && previous !== null && 'hero-sweep')}>
          <Picture src={banner.image} eager fetchPriority={i === 0 ? 'high' : 'low'} className={cn('size-full object-cover object-[78%_60%] max-md:opacity-90 md:object-right', count > 1 && (i === index || i === previous) && 'hero-zoom')} />
        </div>
      ))}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-navy via-navy/75 to-navy/20 md:bg-linear-to-r md:from-navy md:via-navy/70 md:via-40% md:to-transparent md:to-75%" />
      <div className="container-page flex min-h-[35rem] flex-col justify-end pb-20 pt-12 md:min-h-[33rem] md:justify-center lg:min-h-[37rem]">
        {/* All texts share one grid cell, so the banner keeps the height of the longest one. */}
        <div className="grid max-w-xl items-end md:items-center" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
          {banners.map((banner, i) => {
            const Title = i === 0 ? 'h1' : 'h2';
            return (
              <div key={banner._id} inert={i !== index} className={cn('col-start-1 row-start-1', i === index ? 'hero-text' : 'invisible')}>
                {banner.subtitle && <p className="mb-5 inline-block rounded-md bg-gold px-3 py-1 text-sm font-semibold text-navy">{banner.subtitle}</p>}
                <Title className="text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-[3.4rem]">{banner.title}</Title>
                {banner.description && <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-200 sm:text-lg">{banner.description}</p>}
                <div className="mt-8 flex flex-wrap gap-3">
                  {banner.buttonText && <Button to={banner.buttonLink} variant="gold" size="lg">{banner.buttonText}</Button>}
                  {banner.secondaryButtonText && <Button to={banner.secondaryButtonLink} variant="outlineLight" size="lg">{banner.secondaryButtonText}</Button>}
                </div>
              </div>
            );
          })}
        </div>
        {count > 1 && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2 sm:bottom-6">
            {banners.map((banner, i) => (
              <button key={banner._id} type="button" aria-label={`Show banner ${i + 1} of ${count}`} aria-current={i === index || undefined} onClick={() => show(() => i)} className="group/bar grid h-9 w-10 items-center sm:w-14">
                <span className="block h-1 overflow-hidden rounded-full bg-white/30 transition-colors group-hover/bar:bg-white/50">
                  {i === index && <span onAnimationEnd={() => step(1)} className={cn('block h-full rounded-full bg-gold', !stopped && 'hero-progress')} style={{ animationPlayState: running ? 'running' : 'paused' }} />}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
