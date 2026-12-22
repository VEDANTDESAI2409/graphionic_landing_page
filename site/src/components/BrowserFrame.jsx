import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import BrowserToolbar from './BrowserToolbar';
import LiveWebsitePreview from './LiveWebsitePreview';
import ScreenshotPreview from './ScreenshotPreview';
import ProjectNavigation from './ProjectNavigation';

export default function BrowserFrame({
  project,
  total,
  activeIndex,
  direction,
  shouldLoad,
  isExpanded = false,
  onToggleExpand,
  onPrev,
  onNext,
  onSelect,
}) {
  const reduce = useReducedMotion();

  return (
    <div className={`brw-frame${isExpanded ? ' is-expanded' : ''}`}>
      <BrowserToolbar
        domain={project.domain}
        websiteUrl={project.websiteUrl}
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
      />

      <div className="brw-viewport">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={project.id}
            className="brw-stage"
            custom={direction}
            initial={reduce ? false : { opacity: 0, x: direction > 0 ? 14 : -14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: direction > 0 ? -14 : 14 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            {project.previewMode === 'live' ? (
              <LiveWebsitePreview
                project={project}
                shouldLoad={shouldLoad}
                defaultInteractive={isExpanded}
              />
            ) : (
              <ScreenshotPreview project={project} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <ProjectNavigation
        total={total}
        activeIndex={activeIndex}
        onPrev={onPrev}
        onNext={onNext}
        onSelect={onSelect}
      />
    </div>
  );
}
