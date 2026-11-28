import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Bot,
  Braces,
  Cloud,
  Container,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  Layers,
  Network,
  Server,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { SKILLS_DATA, type SkillCategoryKey } from '../config/profile';

const CATEGORY_TABS: { key: SkillCategoryKey; label: string }[] = [
  { key: 'all', label: 'All Capabilities' },
  { key: 'data-ml', label: 'Data Science & ML' },
  { key: 'dl-nlp', label: 'Deep Learning & NLP' },
  { key: 'frameworks-mlops', label: 'Frameworks & MLOps' },
  { key: 'programming', label: 'Programming' },
];

const SKILL_ICON_MAP: Record<string, LucideIcon> = {
  Python: Terminal,
  SQL: Database,
  PHP: Server,
  JavaScript: Braces,
  'HTML5 & CSS3': Layers,
  'Pandas & NumPy': Workflow,
  'EDA & Feature Engineering': Sparkles,
  'Data Visualization': BarChart3,
  'Supervised & Unsupervised ML': Cpu,
  'Model Evaluation & Tuning': SlidersHorizontal,
  'PyTorch & Deep Learning': Network,
  'NLP & Text Classification': FileText,
  'Explainable AI (SHAP & LIME)': Activity,
  'Scikit-learn': Cpu,
  'Flask & FastAPI': FlaskConical,
  'Docker & Jenkins CI/CD': Container,
  'MLOps & Drift Detection': Activity,
  'TiDB & Render Deployment': Cloud,
  'OpenAI APIs & VS Code': Bot,
};

export default function SkillsSection() {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryKey>('all');

  const visibleSkills =
    selectedCategory === 'all'
      ? SKILLS_DATA
      : SKILLS_DATA.filter((item) => item.category === selectedCategory);

  return (
    <section id="skills" className="relative z-10 py-20 lg:py-24 border-t border-slate-800/70">
      <div className="mx-auto max-w-6xl px-6">
        {/* Section Header & Interactive Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium tracking-wider text-cyan-300 uppercase mb-3">
              02 · Technical Architecture
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Skills &amp; Technologies
            </h2>
            <p className="mt-3 text-base text-slate-400 max-w-2xl">
              Data science, machine learning, PyTorch deep learning, Explainable AI, backend APIs,
              and MLOps workflows applied across internships and live deployments.
            </p>
          </div>

          {/* Interactive Filter Segmented Bar (Buttons Allowed) */}
          <div
            role="tablist"
            aria-label="Filter technical skills by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#0A0F1E] border border-slate-800/80"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = selectedCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(tab.key)}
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

        {/* Skills Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleSkills.map((skill, idx) => {
            const Icon = SKILL_ICON_MAP[skill.name] || Cpu;
            return (
              <motion.div
                key={skill.name}
                layout
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.24) }}
                className="group rounded-2xl border border-slate-800/80 bg-[#0A0F1E]/85 hover:border-blue-500/50 hover:bg-[#0D1428] p-5 transition-colors duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 group-hover:border-cyan-400/40 flex items-center justify-center text-blue-400 group-hover:text-cyan-300 transition-colors shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs text-slate-400 font-medium">{skill.categoryLabel}</span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold text-white group-hover:text-cyan-200 transition-colors">
                    {skill.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{skill.context}</p>
                </div>

                {/* Segmented visual indicator without invented percentage metrics */}
                <div className="mt-5 pt-4 border-t border-slate-800/70 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-medium text-slate-500">Domain Focus</span>
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {[1, 2, 3, 4].map((segment) => (
                      <span
                        key={segment}
                        className={`h-1.5 w-6 rounded-full transition-colors duration-200 ${
                          segment <= skill.focusLevel
                            ? 'bg-gradient-to-r from-blue-500 to-cyan-400'
                            : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
