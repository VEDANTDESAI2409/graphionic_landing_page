import { Lock, Maximize2, Minimize2, ArrowUpRight } from 'lucide-react';

export default function BrowserToolbar({
  domain,
  websiteUrl,
  isExpanded = false,
  onToggleExpand,
}) {
  return (
    <div className="brw-toolbar">
      <div className="brw-dots" aria-hidden="true">
        <span className="brw-dot brw-dot--red" />
        <span className="brw-dot brw-dot--yellow" />
        <span className="brw-dot brw-dot--green" />
      </div>

      <div className="brw-address" aria-label={`Website domain: ${domain}`}>
        <Lock size={12} strokeWidth={2.2} className="brw-lock" aria-hidden="true" />
        <span className="brw-domain">{domain}</span>
      </div>

      <div className="brw-actions">
        {isExpanded && websiteUrl && (
          <a
            href={websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="brw-visit-mini"
            aria-label={`Visit ${domain} in a new tab`}
          >
            <span>Visit Website</span>
            <ArrowUpRight size={14} strokeWidth={2.3} aria-hidden="true" />
          </a>
        )}
        <button
          type="button"
          className="brw-expand-btn"
          onClick={onToggleExpand}
          aria-label={isExpanded ? 'Close expanded preview' : 'Expand browser preview'}
          title={isExpanded ? 'Minimize preview' : 'Expand preview'}
        >
          {isExpanded ? (
            <Minimize2 size={16} strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <Maximize2 size={16} strokeWidth={2.2} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
