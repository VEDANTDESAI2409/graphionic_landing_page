import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Menu, X, ChevronRight } from 'lucide-react';
import { useInquiry, scrollToId } from '../context/Inquiry';
import Magnet from './react-bits/Magnet';

const LINKS = [
  { label: 'Services', id: 'services', fallbackType: 'Web Development', fallbackIntent: 'Website Services Inquiry' },
  { label: 'Our Work', id: 'projects' },
  { label: 'Why Us', id: 'why' },
  { label: 'Reviews', id: 'reviews' },
  { label: 'Pricing', id: 'pricing', fallbackType: 'Web Development', fallbackIntent: 'Website Pricing Inquiry' },
  { label: 'FAQs', id: 'faq' },
];

const SCROLL_SECTIONS = ['top', 'services', 'projects', 'why', 'reviews', 'faq'];
const EASE = [0.22, 1, 0.36, 1];

function Logo() {
  return (
    <span className="brand-mark">
      <svg viewBox="0 0 96 108" fill="none" aria-hidden="true">
        {/* outer hexagon ring */}
        <path
          d="M48 3 L91 27.5 V80.5 L48 105 L5 80.5 V27.5 Z"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinejoin="round"
          fill="none"
        />
        {/* inner hexagonal G */}
        <path
          d="M70 40.5 A26 26 0 1 0 74 55.5 H48"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </span>
  );
}

export default function Navbar() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const { openInquiry } = useInquiry();
  const [stuck, setStuck] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [active, setActive] = useState('top');
  const [badgeTipOpen, setBadgeTipOpen] = useState(false);

  const navRef = useRef(null);
  const progressRef = useRef(null);

  // Close mobile menu on resize > 980, Escape, or outside click, and lock body scroll
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (typeof window !== 'undefined' && window.__lenis) {
      window.__lenis.stop();
    }

    const onResize = () => {
      if (window.innerWidth > 980) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside, { passive: true });

    return () => {
      document.body.style.overflow = prevOverflow;
      if (typeof window !== 'undefined' && window.__lenis) {
        window.__lenis.start();
      }
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
    };
  }, [open]);

  // Observe Hero Section boundary via IntersectionObserver (no arbitrary fixed thresholds)
  useEffect(() => {
    const heroEl = document.getElementById('top');
    if (!heroEl || typeof IntersectionObserver === 'undefined') return;

    const syncFromRect = () => {
      const rect = heroEl.getBoundingClientRect();
      setPastHero(rect.bottom <= 80);
    };

    syncFromRect();

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const nextPast = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        setPastHero(nextPast);
      },
      {
        root: null,
        rootMargin: '-80px 0px 0px 0px',
        threshold: 0,
      }
    );

    observer.observe(heroEl);
    window.addEventListener('resize', syncFromRect, { passive: true });
    window.addEventListener('orientationchange', syncFromRect, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncFromRect);
      window.removeEventListener('orientationchange', syncFromRect);
    };
  }, []);

  // Sync announcement bar visibility class when scrolled past hero
  useEffect(() => {
    document.body.classList.toggle('is-past-hero', pastHero);
    return () => document.body.classList.remove('is-past-hero');
  }, [pastHero]);

  // Scroll tracking for sticky state, active section, and 3px GPU scaleX progress bar
  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      setStuck(window.scrollY > 30);

      const line = window.scrollY + 140;
      let current = 'top';
      for (const id of SCROLL_SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= line) current = id;
      }
      setActive(current);

      if (progressRef.current) {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleNavClick = (item) => {
    if (document.getElementById(item.id)) {
      scrollToId(item.id);
    } else if (item.fallbackType) {
      openInquiry({ type: item.fallbackType, intent: item.fallbackIntent });
    }
  };

  const handlePricingClick = (intent) => {
    if (document.getElementById('pricing')) {
      scrollToId('pricing');
    } else {
      openInquiry({ type: 'Web Development', intent });
    }
  };

  return (
    <motion.header
      ref={navRef}
      className={`nav${stuck ? ' is-stuck' : ''}${pastHero ? ' is-promo' : ''}`}
      initial={reduce ? false : { opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <div className="nav-shell">
        <AnimatePresence mode="wait" initial={false}>
          {!pastHero ? (
            /* STATE 01: HERO NAVIGATION */
            <motion.div
              key="hero-nav"
              className="nav-inner"
              initial={reduce ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: EASE }}
            >
              <button
                type="button"
                className="brand"
                onClick={() => scrollToId('top')}
                aria-label="Graphionic Infotech home"
              >
                <Logo />
                <span className="brand-text">
                  <span className="brand-top">GRAPHIONIC</span>
                  <br />
                  <span className="brand-bottom">INFOTECH</span>
                </span>
              </button>

              <nav className="nav-links" aria-label="Primary">
                {LINKS.map((l) => (
                  <button
                    type="button"
                    key={l.id}
                    className={`nav-link${active === l.id ? ' active' : ''}`}
                    onClick={() => handleNavClick(l)}
                  >
                    {l.label}
                  </button>
                ))}
              </nav>

              <div className="nav-cta-wrap">
                <Magnet magnetStrength={0.2} padding={20}>
                  <button type="button" className="nav-cta" onClick={() => openInquiry()}>
                    Get a Free Quote
                    <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden="true" />
                  </button>
                </Magnet>
              </div>

              <div className="nav-mobile-actions">
                <button
                  type="button"
                  className="nav-cta-compact"
                  onClick={() => openInquiry()}
                >
                  Free Quote
                  <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="nav-burger"
                  onClick={() => setOpen((v) => !v)}
                  aria-label={open ? 'Close menu' : 'Open menu'}
                  aria-expanded={open}
                >
                  {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
                </button>
              </div>
            </motion.div>
          ) : (
            /* STATE 02: PROMOTIONAL STICKY NAVIGATION */
            <motion.div
              key="promo-nav"
              className="nav-promo-row"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <button
                type="button"
                className="brand"
                onClick={() => scrollToId('top')}
                aria-label="Graphionic Infotech home"
              >
                <Logo />
                <span className="brand-text">
                  <span className="brand-top">GRAPHIONIC</span>
                  <br />
                  <span className="brand-bottom">INFOTECH</span>
                </span>
              </button>

              {/* Desktop promotional headline + badge */}
              <div className="nav-promo-offer">
                <button
                  type="button"
                  className="nav-promo-headline"
                  onClick={() => handlePricingClick('Website Pricing Inquiry (Starting at ₹3,500)')}
                >
                  <span className="nav-promo-lead">Business Websites Starting at </span>
                  <strong className="nav-promo-price">₹3,500</strong>
                </button>

                <div
                  className="nav-promo-badge-wrap"
                  onMouseEnter={() => setBadgeTipOpen(true)}
                  onMouseLeave={() => setBadgeTipOpen(false)}
                >
                  <button
                    type="button"
                    className="nav-promo-badge"
                    onClick={() => handlePricingClick('Free Domain & Hosting Package Inquiry')}
                    onFocus={() => setBadgeTipOpen(true)}
                    onBlur={() => setBadgeTipOpen(false)}
                    aria-describedby="promo-badge-tooltip"
                  >
                    Free Domain &amp; Hosting*
                  </button>
                  <div
                    id="promo-badge-tooltip"
                    role="tooltip"
                    className={`nav-promo-tooltip${badgeTipOpen ? ' is-visible' : ''}`}
                  >
                    Free for the first year with eligible business website packages.
                  </div>
                </div>
              </div>

              {/* Mobile compact promotional price */}
              <button
                type="button"
                className="nav-promo-mobile-price"
                onClick={() => handlePricingClick('Website Pricing Inquiry (Starting at ₹3,500)')}
              >
                <span className="nav-promo-m-lead">Websites from</span>
                <strong className="nav-promo-m-val">₹3,500</strong>
              </button>

              {/* Desktop right-side link + primary blue CTA */}
              <div className="nav-promo-right">
                <button
                  type="button"
                  className="nav-promo-link"
                  onClick={() => scrollToId('projects')}
                >
                  Our Work
                </button>
                <button
                  type="button"
                  className="nav-promo-cta"
                  onClick={() => openInquiry()}
                >
                  <span>Get a Free Quote</span>
                  <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden="true" />
                </button>
              </div>

              {/* Mobile promotional right actions */}
              <div className="nav-mobile-actions">
                <button
                  type="button"
                  className="nav-promo-cta-compact"
                  onClick={() => openInquiry()}
                >
                  <span>Get a Quote</span>
                  <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="nav-burger"
                  onClick={() => setOpen((v) => !v)}
                  aria-label={open ? 'Close menu' : 'Open menu'}
                  aria-expanded={open}
                >
                  {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3px GPU-accelerated scroll progress indicator */}
      <div
        ref={progressRef}
        className={`nav-progress${pastHero ? ' is-visible' : ''}`}
        aria-hidden="true"
      />

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: EASE }}
          >
            <div className="mobile-menu-inner">
              <span className="mm-label">Navigate</span>

              <nav className="mm-links" aria-label="Mobile sections">
                {LINKS.map((l, i) => (
                  <button
                    type="button"
                    key={l.id}
                    className={`mm-link${active === l.id ? ' is-active' : ''}`}
                    onClick={() => {
                      setOpen(false);
                      setTimeout(() => handleNavClick(l), 360);
                    }}
                  >
                    <span className="mm-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="mm-t">{l.label}</span>
                    <ChevronRight className="mm-c" size={17} strokeWidth={2.3} aria-hidden="true" />
                  </button>
                ))}
              </nav>

              <div className="mm-offer-note">
                <span className="mm-offer-pill">Free Domain &amp; Hosting*</span>
                <p>Free for the first year with eligible business website packages.</p>
              </div>

              <button
                type="button"
                className="nav-cta mm-cta"
                onClick={() => {
                  setOpen(false);
                  openInquiry();
                }}
              >
                Get a Free Quote
                <ArrowUpRight size={16} strokeWidth={2.5} aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
