import { motion, useReducedMotion } from 'framer-motion';
import { X, Check, ArrowUpRight } from 'lucide-react';
import { useInquiry } from '../context/Inquiry';

const EASE = [0.22, 1, 0.36, 1];

const COMPARISON_ROWS = [
  {
    id: 'domain-hosting',
    struggle: 'Additional domain and hosting expenses',
    benefit: <strong>1 Year Free Domain &amp; Hosting</strong>,
  },
  {
    id: 'support',
    struggle: 'Limited support after launch',
    benefit: <strong>3–6 Months of Free Technical Support</strong>,
  },
  {
    id: 'updates',
    struggle: 'Paying developers for minor updates',
    benefit: 'Easy-to-use admin dashboard with no coding required',
  },
  {
    id: 'seo',
    struggle: 'Extra charges for SEO and optimization',
    benefit: 'Basic SEO and speed optimization included',
  },
  {
    id: 'timelines',
    struggle: 'Long website development timelines',
    benefit: (
      <>
        Website delivery in <strong>2–5 working days</strong>
      </>
    ),
  },
  {
    id: 'analytics',
    struggle: 'Limited visibility into website performance',
    benefit: 'Integrated analytics and enquiry tracking',
  },
];

export default function WhyGraphionic() {
  const reduce = useReducedMotion();
  const { openInquiry } = useInquiry();

  return (
    <section className="why-sec" id="why">
      <div className="shell">
        <motion.div
          className="sec-head"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <span className="pill">WHY CHOOSE US</span>
          <h2>
            The Graphionic <span className="b">Advantage.</span>
          </h2>
          <p>
            Discover how the right website partner can make a difference to your business.
          </p>
        </motion.div>

        {/* Desktop & Tablet Two-Column Comparison Table */}
        <motion.div
          className="why-table-wrap"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45, ease: EASE, delay: 0.08 }}
        >
          <table className="why-table">
            <thead>
              <tr>
                <th scope="col" className="why-th why-th--left">
                  What Businesses Struggle With
                </th>
                <th scope="col" className="why-th why-th--right">
                  What You Get With Graphionic
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row, idx) => (
                <motion.tr
                  key={row.id}
                  className="why-tr"
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{
                    duration: 0.38,
                    ease: EASE,
                    delay: reduce ? 0 : Math.min(idx * 0.08, 0.45),
                  }}
                >
                  <td className="why-td why-td--left">
                    <div className="why-cell">
                      <span className="why-ico why-ico--red" aria-hidden="true">
                        <X size={14} strokeWidth={2.6} />
                      </span>
                      <span>{row.struggle}</span>
                    </div>
                  </td>
                  <td className="why-td why-td--right">
                    <div className="why-cell">
                      <span className="why-ico why-ico--blue" aria-hidden="true">
                        <Check size={14} strokeWidth={2.8} />
                      </span>
                      <span>{row.benefit}</span>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Mobile Challenge-Solution Paired Cards */}
        <div className="why-mobile-pairs">
          {COMPARISON_ROWS.map((row, idx) => (
            <motion.div
              key={row.id}
              className="why-pair-card"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{
                duration: 0.36,
                ease: EASE,
                delay: reduce ? 0 : Math.min(idx * 0.06, 0.3),
              }}
            >
              <div className="why-pair-row is-struggle">
                <span className="why-ico why-ico--red" aria-hidden="true">
                  <X size={14} strokeWidth={2.6} />
                </span>
                <div className="why-pair-text">
                  <span className="why-pair-label">Common Challenge</span>
                  <p>{row.struggle}</p>
                </div>
              </div>
              <div className="why-pair-row is-solution">
                <span className="why-ico why-ico--blue" aria-hidden="true">
                  <Check size={14} strokeWidth={2.8} />
                </span>
                <div className="why-pair-text">
                  <span className="why-pair-label is-blue">With Graphionic</span>
                  <p>{row.benefit}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <p className="why-disclaimer">
          Delivery timelines apply to basic business websites. Complimentary benefits vary by package.
        </p>

        <div className="why-cta-wrap">
          <button
            type="button"
            className="btn why-cta-btn"
            onClick={() => openInquiry()}
          >
            <span>Discuss Your Project</span>
            <span className="ico">
              <ArrowUpRight size={17} strokeWidth={2.5} aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
