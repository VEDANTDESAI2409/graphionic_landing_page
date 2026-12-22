import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function ProjectNavigation({
  total,
  activeIndex,
  onPrev,
  onNext,
  onSelect,
}) {
  const formattedCurrent = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  return (
    <div className="brw-footer" aria-label="Project navigation">
      <button
        type="button"
        className="brw-nav-btn brw-nav-prev"
        onClick={onPrev}
        aria-label="Previous project"
      >
        <span className="brw-nav-circle is-outline" aria-hidden="true">
          <ArrowLeft size={16} strokeWidth={2.2} />
        </span>
        <span className="brw-nav-label">Previous project</span>
      </button>

      <div className="brw-progress-wrap">
        <div className="brw-pills" role="tablist" aria-label="Select project">
          {Array.from({ length: total }).map((_, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Project ${idx + 1} of ${total}`}
                className={`brw-pill${isActive ? ' is-active' : ''}`}
                onClick={() => onSelect(idx)}
              />
            );
          })}
        </div>
        <span className="brw-counter" aria-live="polite">
          {formattedCurrent} / {formattedTotal}
        </span>
      </div>

      <button
        type="button"
        className="brw-nav-btn brw-nav-next"
        onClick={onNext}
        aria-label="Next project"
      >
        <span className="brw-nav-label">Next project</span>
        <span className="brw-nav-circle is-filled" aria-hidden="true">
          <ArrowRight size={16} strokeWidth={2.2} />
        </span>
      </button>
    </div>
  );
}
