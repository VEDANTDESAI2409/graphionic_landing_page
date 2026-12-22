import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import BrowserFrame from './BrowserFrame';

export default function ExpandedProjectPreview({
  open,
  project,
  total,
  activeIndex,
  direction,
  onClose,
  onPrev,
  onNext,
  onSelect,
}) {
  const reduce = useReducedMotion();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (typeof window !== 'undefined' && window.__lenis) {
      window.__lenis.stop();
    }

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onPrev();
      } else if (e.key === 'ArrowRight') {
        onNext();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      if (typeof window !== 'undefined' && window.__lenis) {
        window.__lenis.start();
      }
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, onPrev, onNext]);

  const content = (
    <AnimatePresence>
      {open && (
        <motion.div
          className="brw-expanded-backdrop"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            className="brw-expanded-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={`Expanded preview: ${project.name}`}
            initial={reduce ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <BrowserFrame
              project={project}
              total={total}
              activeIndex={activeIndex}
              direction={direction}
              shouldLoad
              isExpanded
              onToggleExpand={onClose}
              onPrev={onPrev}
              onNext={onNext}
              onSelect={onSelect}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(content, document.body);
}
