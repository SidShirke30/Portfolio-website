import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, ExternalLink, FileCheck2, Github, X } from 'lucide-react';
import { PROJECTS_DATA, PROFILE_CONFIG, type ProjectCategory, type ProjectItem } from '../config/profile';
import ProjectVisuals from './ProjectVisuals';
import CertificateViewerModal, { type ActiveCertificateView } from './CertificateViewerModal';

const FILTER_TABS: { key: ProjectCategory; label: string }[] = [
  { key: 'all', label: 'All Projects' },
  { key: 'flagship', label: 'Flagship AI Tool' },
  { key: 'nlp-ml', label: 'NLP & ML' },
  { key: 'fullstack-ai', label: 'Full-Stack & AI' },
];

export default function ProjectsSection() {
  const [filter, setFilter] = useState<ProjectCategory>('all');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeCert, setActiveCert] = useState<ActiveCertificateView | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeCert) {
          setActiveCert(null);
        } else {
          setActiveProject(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCert]);

  const filteredProjects =
    filter === 'all' ? PROJECTS_DATA : PROJECTS_DATA.filter((p) => p.category === filter);

  const spotlightProjects = filteredProjects.filter((p) => p.isFlagship);
  const secondaryProjects = filteredProjects.filter((p) => !p.isFlagship);

  const openProjectCertificate = (project: ProjectItem) => {
    if (!project.certificateAsset) return;
    setActiveCert({
      title: `${project.title} – Project Experience Certificate`,
      issuer: project.certificateIssuer || 'Verified Issuer',
      date: project.certificateDate || '2026',
      asset: project.certificateAsset,
    });
  };

  return (
    <section id="projects" className="relative z-10 py-20 lg:py-24 border-t border-slate-800/70">
      <div className="mx-auto max-w-6xl px-6">
        {/* Header + Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium tracking-wider text-cyan-300 uppercase mb-3">
              03 · Selected Engineering Work
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Featured Projects
            </h2>
            <p className="mt-3 text-base text-slate-400 max-w-2xl">
              Practical applications spanning AI-assisted developer tooling, deployed NLP models,
              and full-stack TiDB &amp; AI systems.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by domain"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#0A0F1E] border border-slate-800/80"
          >
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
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

        {/* Full-Width Spotlight Cards (CodeGuard, MailGuard, SmartPark) */}
        {spotlightProjects.map((project, idx) => (
          <motion.article
            key={project.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.18), ease: [0.16, 1, 0.3, 1] }}
            className="mb-8 last:mb-0 rounded-2xl border border-blue-500/35 bg-gradient-to-br from-[#0B1224] via-[#090F1E] to-[#0D1326] p-6 sm:p-8 shadow-[0_0_50px_rgba(37,99,235,0.12)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-cyan-300 tracking-wide mb-2">
                    Featured Project · {project.categoryDisplay}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-base text-slate-300 leading-relaxed">
                    {project.description}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {project.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <CheckCircle2
                          className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono-code text-slate-400">
                    {project.tags.map((tag, i) => (
                      <span key={tag} className="inline-flex items-center gap-2">
                        <span className="text-slate-200">{tag}</span>
                        {i < project.tags.length - 1 && (
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {project.liveDemoUrl && (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Live Demo</span>
                      </a>
                    )}
                    <a
                      href={project.repoUrl || PROFILE_CONFIG.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                        project.liveDemoUrl
                          ? 'text-slate-100 bg-slate-900 hover:bg-slate-800 border border-slate-700'
                          : 'text-white bg-blue-600 hover:bg-blue-500'
                      }`}
                    >
                      <Github className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <span>Project Overview</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex items-stretch">
                <ProjectVisuals visualType={project.visualType} />
              </div>
            </div>
          </motion.article>
        ))}

        {/* Secondary Projects Grid */}
        {secondaryProjects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {secondaryProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.25) }}
                className="group rounded-2xl border border-slate-800/80 bg-[#0A0F1E]/90 hover:border-blue-500/45 transition-colors duration-200 p-5 flex flex-col justify-between"
              >
                <div>
                  <ProjectVisuals visualType={project.visualType} compact />

                  <p className="mt-5 text-xs font-medium text-cyan-300">{project.subtitle}</p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-white group-hover:text-cyan-200 transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/70">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono-code text-slate-400 mb-4">
                    {project.tags.map((tag, i) => (
                      <span key={tag} className="inline-flex items-center gap-2">
                        <span>{tag}</span>
                        {i < project.tags.length - 1 && (
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                    >
                      <span>View Details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>

                    <div className="flex items-center gap-3 shrink-0">
                      {project.liveDemoUrl && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Live Demo</span>
                        </a>
                      )}

                      {project.certificateAsset ? (
                        <button
                          type="button"
                          onClick={() => openProjectCertificate(project)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Verify Certificate</span>
                        </button>
                      ) : (
                        <a
                          href={project.repoUrl || PROFILE_CONFIG.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                        >
                          <Github className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{project.repoUrl ? 'Source' : 'GitHub'}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Accessible Project Detail Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-[#0A1020] p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-xs font-medium text-cyan-300">{activeProject.categoryDisplay}</p>
                <h3
                  id="project-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-white"
                >
                  {activeProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="w-10 h-10 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-700 flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ProjectVisuals visualType={activeProject.visualType} compact />

            <p className="mt-5 text-base text-slate-300 leading-relaxed">
              {activeProject.description}
            </p>

            <h4 className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Key Highlights
            </h4>
            <ul className="mt-3 space-y-2">
              {activeProject.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2
                    className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono-code text-slate-400">
                {activeProject.tags.map((tag, i) => (
                  <span key={tag} className="inline-flex items-center gap-2">
                    <span>{tag}</span>
                    {i < activeProject.tags.length - 1 && (
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {activeProject.liveDemoUrl && (
                  <a
                    href={activeProject.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                )}

                {activeProject.certificateAsset && (
                  <button
                    type="button"
                    onClick={() => openProjectCertificate(activeProject)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                    <span>Verify Certificate</span>
                  </button>
                )}

                <a
                  href={activeProject.repoUrl || PROFILE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-slate-100 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Github className="w-4 h-4" aria-hidden="true" />
                  <span>{activeProject.repoUrl ? 'View on GitHub' : 'Open GitHub Profile'}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inline Certificate Preview Modal */}
      <CertificateViewerModal
        certificate={activeCert}
        onClose={() => setActiveCert(null)}
      />
    </section>
  );
}
