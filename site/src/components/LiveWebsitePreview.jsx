import { useState, useEffect, useRef } from 'react';
import { MousePointerClick, X } from 'lucide-react';

const VIRTUAL_DESKTOP_WIDTH = 1440;

export default function LiveWebsitePreview({
  project,
  shouldLoad = true,
  defaultInteractive = false,
}) {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [loaded, setLoaded] = useState(false);
  const [interactive, setInteractive] = useState(defaultInteractive);
  const [prevProjectId, setPrevProjectId] = useState(project.id);

  if (project.id !== prevProjectId) {
    setPrevProjectId(project.id);
    setLoaded(false);
    setInteractive(defaultInteractive);
  }

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const useDesktopScale = size.width >= 640;
  const scale = useDesktopScale && size.width > 0 ? size.width / VIRTUAL_DESKTOP_WIDTH : 1;
  const iframeStyle = useDesktopScale && size.height > 0
    ? {
        width: `${VIRTUAL_DESKTOP_WIDTH}px`,
        height: `${Math.ceil(size.height / scale)}px`,
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
      }
    : {
        width: '100%',
        height: '100%',
      };

  return (
    <div className="brw-live-wrap" ref={containerRef}>
      {/* Authentic screenshot backdrop while live iframe initializes */}
      {!loaded && (
        <div className="brw-loading-backdrop" aria-hidden="true">
          <img
            src={project.desktopScreenshot}
            alt=""
            className="brw-loading-img"
          />
          <div className="brw-loading-badge">
            <span className="brw-loading-spinner" />
            <span>Loading live website...</span>
          </div>
        </div>
      )}

      {shouldLoad && (
        <iframe
          key={project.id}
          src={project.websiteEmbedUrl || project.websiteUrl}
          title={`${project.name} live website preview`}
          className={`brw-iframe${loaded ? ' is-loaded' : ''}${interactive ? ' is-interactive' : ''}`}
          style={iframeStyle}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setLoaded(true)}
        />
      )}

      {/* Scroll-trapping prevention overlay */}
      {!interactive ? (
        <button
          type="button"
          className="brw-explore-overlay"
          onClick={() => setInteractive(true)}
          aria-label={`Click to explore ${project.name} live website`}
        >
          <span className="brw-explore-pill">
            <MousePointerClick size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>Click to explore</span>
          </span>
        </button>
      ) : (
        !defaultInteractive && (
          <button
            type="button"
            className="brw-exit-explore"
            onClick={() => setInteractive(false)}
            aria-label="Exit live website interaction to resume page scrolling"
          >
            <X size={13} strokeWidth={2.4} aria-hidden="true" />
            <span>Exit preview</span>
          </button>
        )
      )}
    </div>
  );
}
