import { useState } from 'react';
import { motion } from 'motion/react';
import { Briefcase, Calendar, FileCheck2 } from 'lucide-react';
import { EXPERIENCE_DATA, type ExperienceItem } from '../config/profile';
import CertificateViewerModal, { type ActiveCertificateView } from './CertificateViewerModal';

export default function ExperienceSection() {
  const [activeCert, setActiveCert] = useState<ActiveCertificateView | null>(null);

  const handleOpenCert = (exp: ExperienceItem) => {
    if (!exp.certificateAsset) return;
    setActiveCert({
      title: exp.certificateTitle || `${exp.role} – ${exp.company}`,
      issuer: exp.company,
      date: exp.exactDates,
      asset: exp.certificateAsset,
    });
  };

  return (
    <section id="experience" className="relative z-10 py-20 lg:py-24 border-t border-slate-800/70">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium tracking-wider text-cyan-300 uppercase mb-3">
            04 · Industry &amp; Training
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Professional Experience
          </h2>
          <p className="mt-3 text-base text-slate-400">
            Hands-on internship experience across Artificial Intelligence, Machine Learning, Deep
            Learning, and MLOps workflows.
          </p>
        </div>

        {/* Vertical Animated Timeline */}
        <div className="relative max-w-4xl">
          <div
            aria-hidden="true"
            className="absolute left-4 sm:left-6 top-2 bottom-2 w-px bg-gradient-to-b from-blue-500 via-cyan-400/50 to-slate-800"
          />

          <div className="space-y-8">
            {EXPERIENCE_DATA.map((exp, idx) => (
              <motion.article
                key={exp.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="relative pl-12 sm:pl-16"
              >
                <div
                  aria-hidden="true"
                  className="absolute left-0 sm:left-2 top-6 w-8 h-8 rounded-xl bg-[#0A1020] border border-blue-500/60 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                >
                  <Briefcase className="w-4 h-4" />
                </div>

                <div className="rounded-2xl border border-slate-800/80 bg-[#0A0F1E]/90 hover:border-slate-700 transition-colors p-6 sm:p-7">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-4 border-b border-slate-800/70">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-white">{exp.role}</h3>
                      <p className="mt-0.5 text-sm font-medium text-blue-400">
                        {exp.company}{' '}
                        <span aria-hidden="true" className="text-slate-600 mx-1.5">
                          ·
                        </span>{' '}
                        <span className="text-slate-400 font-normal">{exp.domain}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-mono-code text-cyan-300 shrink-0 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{exp.period}</span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-mono-code text-slate-400 tabular-nums">
                      Duration: {exp.exactDates}
                    </p>

                    {exp.certificateAsset && (
                      <button
                        type="button"
                        onClick={() => handleOpenCert(exp)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Verify Certificate</span>
                      </button>
                    )}
                  </div>

                  <ul className="mt-4 space-y-2.5">
                    {exp.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 w-1.5 h-1.5 rounded-full bg-cyan-400/80 shrink-0"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>

      <CertificateViewerModal
        certificate={activeCert}
        onClose={() => setActiveCert(null)}
      />
    </section>
  );
}
