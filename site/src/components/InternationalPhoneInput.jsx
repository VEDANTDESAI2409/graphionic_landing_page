import { useState, useMemo, useRef, useEffect } from 'react';
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from 'libphonenumber-js';
import { ChevronDown, Search } from 'lucide-react';

const regionNames =
  typeof Intl !== 'undefined' && Intl.DisplayNames
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;

function getFlagEmoji(countryCode) {
  return countryCode
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
}

const ALL_COUNTRIES = getCountries()
  .map((code) => ({
    code,
    dial: `+${getCountryCallingCode(code)}`,
    name: regionNames ? regionNames.of(code) || code : code,
    flag: getFlagEmoji(code),
  }))
  .sort((a, b) => {
    if (a.code === 'IN') return -1;
    if (b.code === 'IN') return 1;
    return a.name.localeCompare(b.name);
  });

export function validateInternationalPhone(rawValue, countryCode) {
  const trimmed = (rawValue || '').trim();
  if (!trimmed) return { valid: false, e164: '', country: countryCode };
  const parsed = parsePhoneNumberFromString(trimmed, countryCode);
  if (parsed && parsed.isValid()) {
    return {
      valid: true,
      e164: parsed.number,
      country: parsed.country || countryCode,
    };
  }
  return { valid: false, e164: '', country: countryCode };
}

export default function InternationalPhoneInput({
  id = 'svc-phone',
  country,
  onCountryChange,
  value,
  onChange,
  hasError,
  errorId,
  disabled,
  inputRef,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef(null);
  const searchRef = useRef(null);

  const selected = useMemo(
    () => ALL_COUNTRIES.find((c) => c.code === country) || ALL_COUNTRIES[0],
    [country]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_COUNTRIES;
    return ALL_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dial.includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => searchRef.current?.focus(), 40);
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleNumberChange = (e) => {
    const next = e.target.value;
    if (next.trim().startsWith('+')) {
      const parsed = parsePhoneNumberFromString(next.trim());
      if (parsed?.country && parsed.country !== country) {
        onCountryChange(parsed.country);
      }
    }
    onChange(next);
  };

  return (
    <div className={`svc-phone-wrap${hasError ? ' has-error' : ''}`} ref={wrapRef}>
      <button
        type="button"
        className="svc-country-btn"
        onClick={() => !disabled && setOpen((v) => !v)}
        aria-label={`Selected country ${selected.name} (${selected.dial}). Change country code`}
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
      >
        <span className="svc-country-flag" aria-hidden="true">{selected.flag}</span>
        <span className="svc-country-dial">{selected.dial}</span>
        <ChevronDown size={14} strokeWidth={2.2} aria-hidden="true" />
      </button>

      <input
        ref={inputRef}
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        className="svc-phone-input"
        placeholder="Enter your phone number"
        value={value}
        onChange={handleNumberChange}
        disabled={disabled}
        aria-invalid={hasError ? 'true' : 'false'}
        aria-describedby={hasError ? errorId : undefined}
      />

      {open && (
        <div className="svc-country-dropdown" role="dialog" aria-label="Select country code">
          <div className="svc-country-search-wrap">
            <Search size={14} className="svc-country-search-ico" aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              className="svc-country-search"
              placeholder="Search country or code..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search country or dialing code"
            />
          </div>
          <ul className="svc-country-list" role="listbox" aria-label="Countries">
            {filtered.length === 0 ? (
              <li className="svc-country-empty">No matching country</li>
            ) : (
              filtered.map((c) => (
                <li key={c.code} role="option" aria-selected={c.code === selected.code}>
                  <button
                    type="button"
                    className={`svc-country-opt${c.code === selected.code ? ' is-selected' : ''}`}
                    onClick={() => {
                      onCountryChange(c.code);
                      setOpen(false);
                      setQuery('');
                      inputRef?.current?.focus();
                    }}
                  >
                    <span className="svc-country-flag" aria-hidden="true">{c.flag}</span>
                    <span className="svc-country-name">{c.name}</span>
                    <span className="svc-country-code">{c.dial}</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
