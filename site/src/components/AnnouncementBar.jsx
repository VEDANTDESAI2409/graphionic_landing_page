import { ArrowUpRight } from 'lucide-react';
import { useInquiry, scrollToId } from '../context/Inquiry';
import { CONSULTATION_BOOKING_URL } from '../data/site';

function AnnouncementItems({ duplicate = false, onPricingClick, onConsultationClick }) {
  const tabIndex = duplicate ? -1 : 0;

  return (
    <div className="ann-cycle" aria-hidden={duplicate || undefined}>
      <button
        type="button"
        className="ann-item"
        tabIndex={tabIndex}
        onClick={() => onPricingClick('Website Pricing Inquiry (Starting at ₹3,500)')}
      >
        <span className="ann-dot" aria-hidden="true" />
        <span>
          Business Websites Starting at <strong className="ann-hl">₹3,500</strong>
        </span>
      </button>

      <button
        type="button"
        className="ann-item"
        tabIndex={tabIndex}
        onClick={() => onPricingClick('Free Domain & Hosting Package Inquiry')}
      >
        <span className="ann-dot" aria-hidden="true" />
        <span>
          <strong className="ann-hl">Free Domain &amp; Hosting</strong> for the First Year
        </span>
      </button>

      {CONSULTATION_BOOKING_URL ? (
        <a
          className="ann-item"
          href={CONSULTATION_BOOKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={tabIndex}
        >
          <span className="ann-dot" aria-hidden="true" />
          <span>
            Book a <strong className="ann-hl">Free 15-Minute Consultation</strong>
          </span>
          <ArrowUpRight className="ann-arrow" size={13} strokeWidth={2.4} aria-hidden="true" />
        </a>
      ) : (
        <button
          type="button"
          className="ann-item"
          tabIndex={tabIndex}
          onClick={onConsultationClick}
        >
          <span className="ann-dot" aria-hidden="true" />
          <span>
            Book a <strong className="ann-hl">Free 15-Minute Consultation</strong>
          </span>
          <ArrowUpRight className="ann-arrow" size={13} strokeWidth={2.4} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default function AnnouncementBar() {
  const { openInquiry } = useInquiry();

  const handlePricingClick = (intent) => {
    if (document.getElementById('pricing')) {
      scrollToId('pricing');
    } else {
      openInquiry({ type: 'Web Development', intent });
    }
  };

  const handleConsultationClick = () => {
    openInquiry({
      type: 'Web Development',
      intent: 'Free 15-Minute Consultation',
    });
  };

  return (
    <div className="ann-bar" role="region" aria-label="Latest offers and announcements">
      <div className="ann-track">
        <div className="ann-group">
          <AnnouncementItems
            duplicate={false}
            onPricingClick={handlePricingClick}
            onConsultationClick={handleConsultationClick}
          />
          <AnnouncementItems
            duplicate
            onPricingClick={handlePricingClick}
            onConsultationClick={handleConsultationClick}
          />
        </div>
        <div className="ann-group" aria-hidden="true">
          <AnnouncementItems
            duplicate
            onPricingClick={handlePricingClick}
            onConsultationClick={handleConsultationClick}
          />
          <AnnouncementItems
            duplicate
            onPricingClick={handlePricingClick}
            onConsultationClick={handleConsultationClick}
          />
        </div>
      </div>
    </div>
  );
}
