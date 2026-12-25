import { useLayoutEffect, useRef } from 'react';

/**
 * Lets content below the screen glide in the first time it is scrolled to. Content already on screen, and
 * visitors who ask their device for less motion, see it at once. `delay` (ms) staggers neighbours.
 */
export default function Reveal({ as: Tag = 'div', delay = 0, style, ...props }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < window.innerHeight) return undefined;
    el.dataset.reveal = 'wait';
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
      el.dataset.reveal = 'in';
      observer.disconnect();
    }, { rootMargin: '0px 0px -6% 0px' });
    observer.observe(el);
    return () => { observer.disconnect(); delete el.dataset.reveal; };
  }, []);
  return <Tag ref={ref} style={delay ? { ...style, '--reveal-delay': `${delay}ms` } : style} {...props} />;
}
