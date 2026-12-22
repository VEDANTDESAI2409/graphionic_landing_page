import { useState, useEffect, useRef, useCallback } from 'react';
import { PROJECTS } from '../data/projects';
import BrowserFrame from './BrowserFrame';
import ProjectInformation from './ProjectInformation';
import ExpandedProjectPreview from './ExpandedProjectPreview';

export default function Projects() {
  const sectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0); // Sunflower Inn first
  const [direction, setDirection] = useState(1);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const total = PROJECTS.length;
  const activeProject = PROJECTS[activeIndex] || PROJECTS[0];

  // Lazy-load live iframe only when #projects approaches the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handleSelect = useCallback(
    (idx) => {
      if (idx === activeIndex) return;
      setDirection(idx > activeIndex ? 1 : -1);
      setActiveIndex(idx);
    },
    [activeIndex]
  );

  return (
    <section className="prj-sec" id="projects" ref={sectionRef}>
      <div className="prj-container">
        <header className="prj-sec-head">
          <div className="prj-eyebrow-row">
            <span className="prj-eyebrow-line" aria-hidden="true" />
            <span className="prj-eyebrow">OUR WORK</span>
          </div>
          <h2 className="prj-sec-title">
            Explore our projects<span className="prj-title-dot">.</span>
          </h2>
        </header>

        <div className="prj-showcase-grid">
          <div className="prj-browser-col">
            <BrowserFrame
              project={activeProject}
              total={total}
              activeIndex={activeIndex}
              direction={direction}
              shouldLoad={shouldLoad && !expanded}
              onToggleExpand={() => setExpanded(true)}
              onPrev={handlePrev}
              onNext={handleNext}
              onSelect={handleSelect}
            />
          </div>

          <div className="prj-info-col">
            <ProjectInformation project={activeProject} direction={direction} />
          </div>
        </div>
      </div>

      <ExpandedProjectPreview
        open={expanded}
        project={activeProject}
        total={total}
        activeIndex={activeIndex}
        direction={direction}
        onClose={() => setExpanded(false)}
        onPrev={handlePrev}
        onNext={handleNext}
        onSelect={handleSelect}
      />
    </section>
  );
}
