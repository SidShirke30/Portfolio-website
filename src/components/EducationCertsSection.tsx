import { useState } from 'react';
import { motion } from 'motion/react';
import { Award, BookOpen, FileCheck2, GraduationCap } from 'lucide-react';
import {
  CERTIFICATIONS_DATA,
  type CertificationCategory,
  type CertificationItem,
} from '../config/profile';
import CertificateViewerModal, { type ActiveCertificateView } from './CertificateViewerModal';

const CERT_TABS: { key: CertificationCategory; label: string }[] = [
  { key: 'all', label: 'All Credentials' },
  { key: 'ai-python', label: 'AI & Python' },
  { key: 'internships', label: 'Internships' },
  { key: 'web', label: 'Web Foundations' },
];

export default function EducationCertsSection() {
  const [selectedCategory, setSelectedCategory] = useState<CertificationCategory>('all');
  const [activeCert, setActiveCert] = useState<ActiveCertificateView | null>(null);

  const visibleCerts =
    selectedCategory === 'all'
      ? CERTIFICATIONS_DATA
      : CERTIFICATIONS_DATA.filter((item) => item.category === selectedCategory);

  const handleOpenCertificate = (cert: CertificationItem) => {
    if (!cert.certificateAsset) return;
    setActiveCert({
      title: cert.title,
      issuer: cert.provider,
      date: cert.date,
      asset: cert.certificateAsset,
    });
  };

  return (
    <section id="education" className="relative z-10 py-20 lg:py-24 border-t border-slate-800/70">
      <div className="mx-auto max-w-6xl px-6">
        {/* Education Block */}
        <div className="mb-16">
          <p className="text-xs font-medium tracking-wider text-cyan-300 uppercase mb-3">
            05 · Academic Background
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-8"
            style={{ textWrap: 'balance' }}
          >
            Education &amp; Ongoing Learning
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Primary Degree Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7 rounded-2xl border border-slate-800/80 bg-[#0A0F1E]/90 p-6 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-400">
                    <GraduationCap className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono-code text-sm font-semibold text-cyan-300 tabular-nums">
                    2026
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold text-white">
                  Master of Computer Applications (MCA)
                </h3>
                <p className="mt-2 text-base text-slate-300">Sanjivani University, Kopargaon</p>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-800/70 text-xs text-slate-400">
                Postgraduate Computer Applications · AI, Machine Learning &amp; Software Engineering
              </div>
            </motion.div>

            {/* Professional Development Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="lg:col-span-5 rounded-2xl border border-blue-500/30 bg-[#0B1224]/90 p-6 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-300">
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono-code text-xs font-medium text-cyan-300">
                    Currently In Progress
                  </span>
                </div>

                <h3 className="mt-5 font-display text-xl font-bold text-white">
                  Data Science Course
                </h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Currently pursuing structured Data Science coursework to deepen statistical
                  modeling, data analysis, and applied machine learning capabilities.
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-800/70 text-xs text-slate-400">
                Professional Development Track
              </div>
            </motion.div>
          </div>
        </div>

        {/* Certifications & Professional Development Grid */}
        <div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Certifications &amp; Verified Credentials
              </h3>
              <p className="mt-2 text-sm text-slate-400 max-w-2xl">
                Verified certificates across Artificial Intelligence, Machine Learning, Python,
                and Infosys Springboard web engineering.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter certifications by category"
              className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#0A0F1E] border border-slate-800/80"
            >
              {CERT_TABS.map((tab) => {
                const active = selectedCategory === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleCerts.map((cert, idx) => (
              <motion.div
                key={cert.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
                className="rounded-2xl border border-slate-800/80 bg-[#0A0F1E]/90 hover:border-blue-500/45 transition-colors p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-violet-400 shrink-0">
                      <Award className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span className="font-mono-code text-xs text-slate-400 tabular-nums text-right">
                      {cert.date}
                    </span>
                  </div>

                  <h4 className="mt-4 font-display text-base font-semibold text-white leading-snug">
                    {cert.title}
                  </h4>
                  <p className="mt-1.5 text-sm text-slate-400">{cert.provider}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/70 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400 truncate">{cert.detail}</span>

                  {cert.certificateAsset && (
                    <button
                      type="button"
                      onClick={() => handleOpenCertificate(cert)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Verify Certificate</span>
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Inline Certificate Preview Modal */}
      <CertificateViewerModal
        certificate={activeCert}
        onClose={() => setActiveCert(null)}
      />
    </section>
  );
}
