import { motion } from 'motion/react';
import { Brain, Code2, Cpu, Database, Layers, Terminal } from 'lucide-react';

interface JourneyStep {
  period: string;
  title: string;
  detail: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    period: 'Aug – Oct 2024',
    title: 'Artificial Intelligence Intern · Acmegrade',
    detail:
      'Built and evaluated a TF-IDF Spam/Ham message classifier comparing Multinomial Naive Bayes and Logistic Regression.',
  },
  {
    period: 'Jan 2025',
    title: 'Python Engineering Mastery',
    detail: 'Completed intensive 22-hour Python Bootcamp focused on production problem-solving.',
  },
  {
    period: 'May – Aug 2026',
    title: 'Artificial Intelligence Intern · CodeMore Technologies',
    detail:
      'Engineered ML/PyTorch models, hyperparameter optimization (Optuna), Flask/FastAPI APIs, and MLOps drift workflows.',
  },
];

const FOCUS_PILLARS = [
  {
    icon: Brain,
    title: 'Data Science & Deep Learning',
    summary:
      'Pandas, NumPy, EDA, feature engineering, Scikit-learn, and PyTorch (MLP, CNN, RNN, LSTM, GRU, GAN).',
  },
  {
    icon: Layers,
    title: 'NLP & Explainable AI',
    summary:
      'TF-IDF text pipelines, stratified classification benchmarks, and model transparency with SHAP & LIME.',
  },
  {
    icon: Terminal,
    title: 'APIs, Full-Stack & MLOps',
    summary:
      'Flask, FastAPI, PHP + TiDB, Docker, Jenkins CI/CD, drift detection, and live Render deployments.',
  },
  {
    icon: Database,
    title: 'Model Tuning & Evaluation',
    summary:
      'GridSearchCV, RandomizedSearchCV, Optuna optimization, learning curves, and confusion-matrix rigor.',
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="relative z-10 py-20 lg:py-24 border-t border-slate-800/70">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Narrative & Core Strengths */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="text-xs font-medium tracking-wider text-cyan-300 uppercase mb-3">
              01 · Profile Overview
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-6"
              style={{ textWrap: 'balance' }}
            >
              About Me
            </h2>

            <div className="space-y-4 text-base leading-relaxed text-slate-300">
              <p>
                I am an aspiring{' '}
                <span className="text-white font-medium">
                  Data Scientist and AI/ML Engineer
                </span>{' '}
                pursuing my Master of Computer Applications (MCA, 2026) at Sanjivani University,
                Kopargaon, with hands-on internship experience across machine learning, deep
                learning, natural language processing, and full-stack application delivery.
              </p>
              <p>
                My technical toolkit spans{' '}
                <span className="text-slate-100 font-medium">
                  Python, SQL, PHP, Scikit-learn, PyTorch, Pandas, NumPy, Flask, FastAPI, Docker,
                  and TiDB
                </span>
                . From deploying <span className="text-cyan-300 font-medium">MailGuard</span> and{' '}
                <span className="text-cyan-300 font-medium">SmartPark</span> on Render to building{' '}
                <span className="text-cyan-300 font-medium">CodeGuard</span> for project-wide AI
                code analysis, I focus on evaluated models, clean APIs, and dependable production
                systems.
              </p>
            </div>

            {/* Clean 2x2 Pillar Grid without card-inside-card nesting */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-slate-800/70">
              {FOCUS_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 text-blue-400">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{pillar.title}</h3>
                      <p className="mt-1 text-sm text-slate-400 leading-relaxed">{pillar.summary}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Technology-Inspired Visual & Compact Journey Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 rounded-2xl border border-slate-800/80 bg-[#0A0F1E]/90 p-6 sm:p-8"
          >
            {/* Subtle SVG Neural Matrix Header Visual */}
            <div className="mb-6 pb-6 border-b border-slate-800/80 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Engineering Journey
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  AI Foundations · Applied ML · Developer Tooling
                </p>
              </div>
              <div className="flex items-center gap-2 text-blue-400">
                <Code2 className="w-5 h-5" aria-hidden="true" />
                <Cpu className="w-5 h-5 text-cyan-300" aria-hidden="true" />
              </div>
            </div>

            {/* Vertical Milestone Progression */}
            <ol className="relative space-y-6">
              {JOURNEY_STEPS.map((step, idx) => (
                <li key={step.title} className="relative pl-7">
                  {/* Connector line */}
                  {idx < JOURNEY_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[7px] top-4 bottom-[-24px] w-px bg-gradient-to-b from-blue-500/60 to-slate-800"
                    />
                  )}
                  {/* Static geometric node */}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-cyan-400 bg-[#0A0F1E]"
                  />
                  <p className="font-mono-code text-xs text-cyan-300 tabular-nums">
                    {step.period}
                  </p>
                  <h4 className="mt-1 text-sm font-semibold text-white">{step.title}</h4>
                  <p className="mt-1 text-sm text-slate-400 leading-relaxed">{step.detail}</p>
                </li>
              ))}
            </ol>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
