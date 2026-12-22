import { useState, useRef, useEffect } from 'react';
import { Code2, PenTool, Settings, ShoppingCart, ArrowRight } from 'lucide-react';
import { WEBSITE_SERVICES } from '../data/services';
import ServiceEnquiryModal from './ServiceEnquiryModal';
import { gsap, isReducedMotion } from '../utils/gsapConfig';

const ICON_MAP = {
  'website-development': Code2,
  'website-redesign': PenTool,
  'website-maintenance': Settings,
  'ecommerce-development': ShoppingCart,
};

export default function ServicesSection() {
  const sectionRef = useRef(null);
  const cardRefs = useRef({});
  const activeCardRef = useRef(null);
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.svc-card',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.svc-grid',
            start: 'top 86%',
            once: true,
          },
          onComplete: () => {
            gsap.set('.svc-card', { clearProps: 'transform' });
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleOpenService = (service) => {
    activeCardRef.current = cardRefs.current[service.id] || null;
    setSelectedService(service);
  };

  return (
    <section className="services-sec" id="services" ref={sectionRef}>
      <div className="shell">
        <div className="sec-head">
          <span className="pill">OUR SERVICES</span>
          <h2>Everything Your Website Needs.</h2>
          <p>
            Choose individual services or combine them based on your business goals,
            existing website and budget.
          </p>
        </div>

        <div className="svc-grid">
          {WEBSITE_SERVICES.map((service) => {
            const Icon = ICON_MAP[service.id] || Code2;

            return (
              <button
                key={service.id}
                ref={(node) => {
                  cardRefs.current[service.id] = node;
                }}
                type="button"
                className="svc svc-card"
                onClick={() => handleOpenService(service)}
                aria-label={`${service.title} — ${service.subtitle}. Open enquiry popup`}
              >
                <span className="svc-float-icon" aria-hidden="true">
                  <Icon size={32} strokeWidth={1.65} />
                </span>

                <div className="svc-center-body">
                  <h3 className="svc-title">{service.title}</h3>
                  <span className="svc-sub">{service.subtitle}</span>
                </div>

                <span className="svc-bottom-arrow" aria-hidden="true">
                  <ArrowRight size={17} strokeWidth={2.1} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <ServiceEnquiryModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        returnFocusRef={activeCardRef}
      />
    </section>
  );
}
