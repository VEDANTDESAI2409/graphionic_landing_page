import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Sky from './Sky';
import { useInquiry, scrollToId } from '../context/Inquiry';
import Aurora from './react-bits/Aurora';
import Magnet from './react-bits/Magnet';
import { gsap, SplitText, isReducedMotion, isTouchDevice } from '../utils/gsapConfig';

export default function Hero() {
  const { openInquiry } = useInquiry();
  const heroRef = useRef(null);
  const headingRef = useRef(null);

  useEffect(() => {
    if (isReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (window.innerWidth <= 768) {
        gsap.set(['.hero-h1', '.hero-sub', '.hero-offer', '.hero-disclaimer', '.hero-ctas .btn'], {
          opacity: 1,
          y: 0,
        });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // 1. Main heading reveals line-by-line using SplitText
      if (headingRef.current) {
        const split = new SplitText(headingRef.current, {
          type: 'lines',
          linesClass: 'split-line',
        });

        tl.fromTo(
          split.lines,
          { opacity: 0, y: 48 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.14,
            ease: 'power3.out',
          },
          0.08
        );
      }

      // 2. Highlight second line subtle emphasis
      tl.fromTo(
        '.hero-h1 .lime',
        { opacity: 0.78, textShadow: '0 0 0px rgba(210, 255, 40, 0)' },
        {
          opacity: 1,
          textShadow: '0 6px 28px rgba(210, 255, 40, 0.38)',
          duration: 0.75,
          ease: 'power2.out',
        },
        '-=0.45'
      );

      // 3. Supporting description fades/slides upward
      tl.fromTo(
        '.hero-sub',
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.75 },
        '-=0.45'
      );

      // 4. Pricing and delivery highlights + disclaimer
      tl.fromTo(
        ['.hero-offer', '.hero-disclaimer'],
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.08 },
        '-=0.45'
      );

      // 5. CTA buttons reveal with a slight stagger
      tl.fromTo(
        '.hero-ctas .btn',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.1 },
        '-=0.4'
      );

      // 6. Decorative side elements
      tl.fromTo(
        '.hero-words',
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 0.8 },
        '-=0.5'
      );
      tl.fromTo(
        '.hero-scribble',
        { opacity: 0, x: 16 },
        { opacity: 1, x: 0, duration: 0.8 },
        '-=0.7'
      );

      // 7. Mouse parallax on desktop (subtle ±5-8px via gsap.quickTo)
      if (!isTouchDevice()) {
        const xToScribble = gsap.quickTo('.hero-scribble', 'x', { duration: 0.9, ease: 'power2.out' });
        const yToScribble = gsap.quickTo('.hero-scribble', 'y', { duration: 0.9, ease: 'power2.out' });
        const xToWords = gsap.quickTo('.hero-words', 'x', { duration: 0.9, ease: 'power2.out' });
        const yToWords = gsap.quickTo('.hero-words', 'y', { duration: 0.9, ease: 'power2.out' });

        const onMouseMove = (e) => {
          const { clientX, clientY } = e;
          const { innerWidth, innerHeight } = window;
          const nx = (clientX / innerWidth - 0.5) * 2;
          const ny = (clientY / innerHeight - 0.5) * 2;

          xToScribble(-nx * 8);
          yToScribble(-ny * 7);
          xToWords(nx * 6);
          yToWords(ny * 5);
        };

        window.addEventListener('mousemove', onMouseMove, { passive: true });
        return () => window.removeEventListener('mousemove', onMouseMove);
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="hero" id="top" ref={heroRef}>
      <Sky />
      <Aurora colorStops={['#007AFF', '#00A3FF', '#7CD400']} speed={0.65} />
      <div className="hero-glow" />
      <div className="hero-vignette" />

      {/* decorative left keywords */}
      <div className="hero-words" aria-hidden="true">
        <span>Build</span>
        <span>Redesign</span>
        <span>Maintain</span>
        <span>Optimize</span>
      </div>

      {/* decorative right scribble */}
      <div className="hero-scribble" aria-hidden="true">
        <svg viewBox="0 0 70 60" fill="none">
          <path
            d="M4 4c14 2 30 8 38 20 5 8 3 17-4 20-5 2-9-2-7-7 3-7 14-11 26-9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M57 26l-4 2.5 4.5 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <em>
          Ideas
          <br />
          Into Impact
        </em>
      </div>

      <div className="hero-content">
        <div className="shell">
          <div className="hero-copy">
            <h1 className="hero-h1" ref={headingRef}>
              <span className="hero-line1">Your Website.</span>
              <span className="line2 lime">Built. Redesigned. Maintained.</span>
            </h1>

            <p className="hero-sub">
              Starting from scratch, outgrowing your current website or simply keeping things running?
              There&apos;s a solution for every stage of your business.
            </p>

            <div className="hero-offer" aria-label="Pricing and delivery highlights">
              <span className="hero-offer-item">
                Starting from <strong className="hero-offer-hl">₹3,500</strong>
              </span>
              <span className="hero-offer-sep" aria-hidden="true">|</span>
              <span className="hero-offer-item">
                Delivery in <strong className="hero-offer-hl">2–5 Working Days</strong>
              </span>
            </div>

            <p className="hero-disclaimer">
              Applicable to basic business websites.
            </p>

            <div className="hero-ctas">
              <Magnet magnetStrength={0.25} padding={40}>
                <button type="button" className="btn btn-lime" onClick={() => openInquiry()}>
                  Discuss Your Project
                  <span className="ico">
                    <ArrowUpRight size={17} strokeWidth={2.5} aria-hidden="true" />
                  </span>
                </button>
              </Magnet>
              <Magnet magnetStrength={0.2} padding={30}>
                <button
                  type="button"
                  className="btn btn-glass btn-secondary-arrow"
                  onClick={() => scrollToId('projects')}
                >
                  View Our Work
                  <span className="ico">
                    <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
                  </span>
                </button>
              </Magnet>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
