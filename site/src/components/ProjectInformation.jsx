import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export default function ProjectInformation({ project, direction = 1 }) {
  const reduce = useReducedMotion();
  const isLive = project.previewMode === 'live';

  return (
    <div className="prj-info-wrap">
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={project.id}
          className="prj-info"
          custom={direction}
          initial={reduce ? false : { opacity: 0, x: direction > 0 ? 18 : -18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? undefined : { opacity: 0, x: direction > 0 ? -18 : 18 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="prj-status">
            <span
              className={`prj-status-dot${isLive ? ' is-live' : ' is-preview'}`}
              aria-hidden="true"
            />
            <span className={`prj-status-text${isLive ? ' is-live' : ''}`}>
              {isLive ? 'Live Website' : 'Website Preview'}
            </span>
          </div>

          <h3 className="prj-name">{project.displayName || project.name}</h3>

          <p className="prj-meta">
            <span>{project.industry}</span>
            {project.location && (
              <>
                <span className="prj-meta-sep" aria-hidden="true">/</span>
                <span>{project.location}</span>
              </>
            )}
          </p>

          <p className="prj-desc">{project.description}</p>

          <a
            href={project.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="prj-visit-btn"
            aria-label={`Visit ${project.name} website in a new tab`}
          >
            <span>Visit Website</span>
            <ArrowUpRight size={17} strokeWidth={2.4} aria-hidden="true" />
          </a>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
