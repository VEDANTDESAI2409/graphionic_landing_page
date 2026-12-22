import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  Check,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  Globe,
  Mail,
  User,
} from 'lucide-react';
import InternationalPhoneInput, { validateInternationalPhone } from './InternationalPhoneInput';
import { COMPANY } from '../data/site';

const WA_NUMBER = `91${COMPANY.phone.replace(/\D/g, '')}`;
const WA_FALLBACK_URL = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
  "Hi Graphionic Infotech! I'm interested in your website services and would like to discuss my requirements."
)}`;

function normalizeWebsiteUrl(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return { valid: true, normalized: '' };

  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return { valid: false, normalized: '' };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, normalized: '' };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, normalized: '' };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: '' };
  }
}

function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `enq_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function ServiceEnquiryModal({ service, onClose, returnFocusRef }) {
  const reduce = useReducedMotion();
  const modalRef = useRef(null);
  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const urlInputRef = useRef(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('IN');
  const [phone, setPhone] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [idempotencyKey, setIdempotencyKey] = useState(createId);
  const [prevServiceId, setPrevServiceId] = useState(service?.id || null);

  const open = Boolean(service);

  // Reset service-specific transient state whenever switching between service cards
  if ((service?.id || null) !== prevServiceId) {
    setPrevServiceId(service?.id || null);
    setWebsiteUrl('');
    setErrors({});
    setStatus('idle');
    setIdempotencyKey(createId());
  }

  // Lock background scroll, manage focus, Escape key, and focus trap
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (typeof window !== 'undefined' && window.__lenis) {
      window.__lenis.stop();
    }

    const focusTimer = setTimeout(() => {
      nameInputRef.current?.focus();
    }, 80);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    const returnTarget = returnFocusRef?.current;

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      if (typeof window !== 'undefined' && window.__lenis) {
        window.__lenis.start();
      }
      window.removeEventListener('keydown', onKeyDown);
      if (returnTarget && typeof returnTarget.focus === 'function') {
        returnTarget.focus();
      }
    };
  }, [open, onClose, returnFocusRef]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!service || status === 'submitting') return;

    const nextErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      nextErrors.fullName = 'Please enter your full name.';
    } else if (trimmedName.length > 120) {
      nextErrors.fullName = 'Name must be 120 characters or fewer.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const phoneCheck = validateInternationalPhone(phone, country);
    if (!phone.trim()) {
      nextErrors.phone = 'Please enter your phone number.';
    } else if (!phoneCheck.valid) {
      nextErrors.phone = 'Please enter a valid phone number for the selected country.';
    }

    let normalizedUrl = '';
    if (service.showWebsiteUrl && websiteUrl.trim()) {
      const urlCheck = normalizeWebsiteUrl(websiteUrl);
      if (!urlCheck.valid) {
        nextErrors.websiteUrl = 'Please enter a valid website URL (e.g. https://example.com).';
      } else {
        normalizedUrl = urlCheck.normalized;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.fullName) nameInputRef.current?.focus();
      else if (nextErrors.email) emailInputRef.current?.focus();
      else if (nextErrors.phone) phoneInputRef.current?.focus();
      else if (nextErrors.websiteUrl) urlInputRef.current?.focus();
      return;
    }

    setErrors({});
    setStatus('submitting');

    try {
      const response = await fetch('/api/service-enquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          enquiryId: idempotencyKey,
          serviceId: service.id,
          serviceTitle: service.title,
          fullName: trimmedName,
          email: trimmedEmail,
          countryCode: phoneCheck.country,
          phoneE164: phoneCheck.e164,
          websiteUrl: service.showWebsiteUrl ? normalizedUrl : '',
          source: 'Website Services Section',
          submittedAt: new Date().toISOString(),
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.ok) {
        setStatus('error');
        return;
      }

      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  const modalContent = (
    <AnimatePresence>
      {open && service && (
        <motion.div
          className="svc-modal-backdrop"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={modalRef}
            className="svc-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="svc-modal-title"
            initial={reduce ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              className="svc-modal-close"
              onClick={onClose}
              aria-label="Close service enquiry popup"
            >
              <X size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>

            <div className="svc-modal-grid">
              {/* LEFT COLUMN — 52%: Selected Service & Key Features */}
              <div className="svc-modal-left">
                <span className="svc-modal-num">SERVICE {service.number}</span>
                <h3 id="svc-modal-title" className="svc-modal-title">
                  {service.title}
                </h3>

                <p className="svc-modal-feat-heading">Key Features</p>
                <ul className="svc-modal-features">
                  {service.features.map((feat) => (
                    <li key={feat} className="svc-modal-feat-item">
                      <span className="svc-modal-check" aria-hidden="true">
                        <Check size={13} strokeWidth={2.8} />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {service.disclaimer && (
                  <p className="svc-modal-disclaimer">{service.disclaimer}</p>
                )}
              </div>

              {/* RIGHT COLUMN — 48%: Enquiry Form / Submission State */}
              <div className="svc-modal-right">
                {status === 'success' ? (
                  <div className="svc-modal-status" role="status" aria-live="polite">
                    <div className="svc-status-ico is-success" aria-hidden="true">
                      <Check size={28} strokeWidth={2.6} />
                    </div>
                    <h4 className="svc-status-title">Thank You for Your Interest!</h4>
                    <p className="svc-status-desc">
                      Our team will get in touch with you shortly to discuss your website requirements.
                    </p>
                    <button
                      type="button"
                      className="btn btn-dark svc-status-close-btn"
                      onClick={onClose}
                    >
                      Close
                    </button>
                  </div>
                ) : (
                  <form className="svc-form" onSubmit={handleSubmit} noValidate>
                    <div className="svc-form-field">
                      <label htmlFor="svc-full-name" className="svc-form-label">
                        Full Name <span className="svc-req" aria-hidden="true">*</span>
                      </label>
                      <div className={`svc-input-box${errors.fullName ? ' has-error' : ''}`}>
                        <User size={16} className="svc-input-ico" aria-hidden="true" />
                        <input
                          ref={nameInputRef}
                          id="svc-full-name"
                          type="text"
                          autoComplete="name"
                          placeholder="Enter your full name"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                          }}
                          disabled={status === 'submitting'}
                          aria-required="true"
                          aria-invalid={errors.fullName ? 'true' : 'false'}
                          aria-describedby={errors.fullName ? 'svc-name-err' : undefined}
                        />
                      </div>
                      {errors.fullName && (
                        <p id="svc-name-err" className="svc-field-err" role="alert">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="svc-form-field">
                      <label htmlFor="svc-email" className="svc-form-label">
                        Email Address <span className="svc-req" aria-hidden="true">*</span>
                      </label>
                      <div className={`svc-input-box${errors.email ? ' has-error' : ''}`}>
                        <Mail size={16} className="svc-input-ico" aria-hidden="true" />
                        <input
                          ref={emailInputRef}
                          id="svc-email"
                          type="email"
                          autoComplete="email"
                          placeholder="Enter your email address"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                          }}
                          disabled={status === 'submitting'}
                          aria-required="true"
                          aria-invalid={errors.email ? 'true' : 'false'}
                          aria-describedby={errors.email ? 'svc-email-err' : undefined}
                        />
                      </div>
                      {errors.email && (
                        <p id="svc-email-err" className="svc-field-err" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div className="svc-form-field">
                      <label htmlFor="svc-phone" className="svc-form-label">
                        Phone Number <span className="svc-req" aria-hidden="true">*</span>
                      </label>
                      <InternationalPhoneInput
                        id="svc-phone"
                        country={country}
                        onCountryChange={(c) => {
                          setCountry(c);
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        value={phone}
                        onChange={(val) => {
                          setPhone(val);
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        hasError={Boolean(errors.phone)}
                        errorId="svc-phone-err"
                        disabled={status === 'submitting'}
                        inputRef={phoneInputRef}
                      />
                      {errors.phone && (
                        <p id="svc-phone-err" className="svc-field-err" role="alert">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    {service.showWebsiteUrl && (
                      <div className="svc-form-field">
                        <label htmlFor="svc-website-url" className="svc-form-label">
                          Existing Website URL <span className="svc-opt">(Optional)</span>
                        </label>
                        <div className={`svc-input-box${errors.websiteUrl ? ' has-error' : ''}`}>
                          <Globe size={16} className="svc-input-ico" aria-hidden="true" />
                          <input
                            ref={urlInputRef}
                            id="svc-website-url"
                            type="url"
                            inputMode="url"
                            autoComplete="url"
                            placeholder="https://example.com"
                            value={websiteUrl}
                            onChange={(e) => {
                              setWebsiteUrl(e.target.value);
                              if (errors.websiteUrl) setErrors((prev) => ({ ...prev, websiteUrl: undefined }));
                            }}
                            disabled={status === 'submitting'}
                            aria-invalid={errors.websiteUrl ? 'true' : 'false'}
                            aria-describedby={errors.websiteUrl ? 'svc-url-err' : undefined}
                          />
                        </div>
                        {errors.websiteUrl && (
                          <p id="svc-url-err" className="svc-field-err" role="alert">
                            {errors.websiteUrl}
                          </p>
                        )}
                      </div>
                    )}

                    {status === 'error' && (
                      <div className="svc-error-banner" role="alert">
                        <AlertCircle size={18} className="svc-error-ico" aria-hidden="true" />
                        <div>
                          <p className="svc-error-title">Something Went Wrong</p>
                          <p className="svc-error-desc">
                            We couldn&apos;t submit your request. Please try again or contact us directly through{' '}
                            <a
                              href={WA_FALLBACK_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="svc-error-wa"
                            >
                              WhatsApp
                            </a>
                            .
                          </p>
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="btn btn-lime svc-submit-btn"
                      disabled={status === 'submitting'}
                    >
                      {status === 'submitting' ? (
                        <>
                          <Loader2 size={17} className="svc-spin" aria-hidden="true" />
                          <span>Submitting your request...</span>
                        </>
                      ) : (
                        <>
                          <span>Request a Callback</span>
                          <ArrowUpRight size={17} strokeWidth={2.5} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
}
