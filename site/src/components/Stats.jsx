import { useEffect, useRef, useState } from 'react';

const STATS = [
  { id: 'projects', target: 100, suffix: '+', label: 'Projects Delivered' },
  { id: 'clients', target: 100, suffix: '+', label: 'Clients Served' },
  { id: 'optimized', target: 100, suffix: '%', label: 'Websites Optimized' },
  { id: 'experience', target: 7, suffix: '+', label: 'Years of Experience' },
];

export default function Stats() {
  const sectionRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [counts, setCounts] = useState(() =>
    prefersReduced ? STATS.map((s) => s.target) : STATS.map(() => 0)
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReduced || hasAnimatedRef.current) return;

    const rafIds = [];
    const timeouts = [];

    const startCounters = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      const duration = 1800;
      const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

      STATS.forEach((item, idx) => {
        const timeoutId = setTimeout(() => {
          const startTime = performance.now();

          const tick = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / duration);
            const eased = easeOutCubic(progress);
            const nextVal = Math.round(eased * item.target);

            setCounts((prev) => {
              if (prev[idx] === nextVal) return prev;
              const copy = [...prev];
              copy[idx] = nextVal;
              return copy;
            });

            if (progress < 1) {
              rafIds[idx] = requestAnimationFrame(tick);
            }
          };

          rafIds[idx] = requestAnimationFrame(tick);
        }, idx * 90);

        timeouts.push(timeoutId);
      });
    };

    if (typeof IntersectionObserver === 'undefined') {
      startCounters();
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startCounters();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      timeouts.forEach(clearTimeout);
      rafIds.forEach((id) => id && cancelAnimationFrame(id));
    };
  }, [prefersReduced]);

  return (
    <section
      className="trust-strip"
      id="stats"
      ref={sectionRef}
      aria-label="Trust and credibility statistics"
    >
      <div className="trust-dots" aria-hidden="true" />
      <div className="trust-glow" aria-hidden="true" />

      <div className="trust-inner">
        <div className="trust-grid">
          {STATS.map((item, idx) => (
            <div className="trust-item" key={item.id}>
              <span className="sr-only">
                {item.target}{item.suffix} {item.label}
              </span>
              <div className="trust-value" aria-hidden="true">
                <span className="trust-num">{counts[idx]}</span>
                <span className="trust-suffix">{item.suffix}</span>
              </div>
              <p className="trust-label" aria-hidden="true">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
