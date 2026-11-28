import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownRight, Download, Compass } from 'lucide-react';
import { PROFILE_CONFIG, ROTATING_DOMAINS } from '../config/profile';
import NeuralNetworkCanvas from './NeuralNetworkCanvas';

export default function HeroSection() {
  const [domainIndex, setDomainIndex] = useState(0);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;

    const timer = window.setInterval(() => {
      setDomainIndex((prev) => (prev + 1) % ROTATING_DOMAINS.length);
    }, 2800);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="hero" className="relative z-10 pt-28 pb-16 lg:pt-32 lg:pb-20">
      <div className="mx-auto max-w-6xl px-6">
        {/* Split-Screen Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Narrative & Primary CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            {/* Unboxed Availability Indicator (Zero-Pill & No Pulsing Dots) */}
            <div className="flex items-center gap-2 text-xs font-medium text-cyan-300 tracking-wide mb-5">
              <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Open to Data Science &amp; AI/ML Opportunities</span>
            </div>

            {/* Identity Intro */}
            <p className="text-base sm:text-lg font-medium text-slate-200 mb-2">
              Hi, I&apos;m <span className="text-white font-semibold">Siddhi Shirke</span>
            </p>
            <p className="text-sm text-slate-400 mb-6">
              Data Scientist <span aria-hidden="true" className="mx-1.5 text-slate-600">|</span> AI/ML Engineer{' '}
              <span aria-hidden="true" className="mx-1.5 text-slate-600">|</span> Python &amp; PyTorch Developer
            </p>

            {/* Main Headline */}
            <h1
              className="font-display font-bold tracking-tight text-white leading-[1.08] mb-5"
              style={{
                fontSize: 'clamp(2.2rem, 3.8vw, 3.45rem)',
                textWrap: 'balance',
              }}
            >
              Building Intelligent Solutions with{' '}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent">
                Data Science &amp; AI.
              </span>
            </h1>

            {/* Dynamic Animated Domain Line */}
            <div className="flex items-center gap-2.5 text-sm sm:text-base text-slate-300 mb-5 h-7 overflow-hidden">
              <span className="text-slate-400 shrink-0">Core Focus:</span>
              <div className="relative flex-1 h-7">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROTATING_DOMAINS[domainIndex]}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 flex items-center font-semibold text-cyan-300 truncate"
                  >
                    {ROTATING_DOMAINS[domainIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            {/* Supporting Copy */}
            <p className="text-base leading-relaxed text-slate-300 max-w-xl mb-8">
              Aspiring Data Scientist &amp; AI/ML Engineer skilled in Python, SQL, Scikit-learn,
              PyTorch, Pandas, NumPy, Flask, and FastAPI—building evaluated models and deploying
              live AI web applications on Render.
            </p>

            {/* Primary & Secondary Buttons */}
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 border border-blue-400/30 shadow-[0_0_28px_rgba(37,99,235,0.35)] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <span>Explore My Projects</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={PROFILE_CONFIG.resumePdfPath}
                download={PROFILE_CONFIG.resumeDownloadFilename}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-slate-100 bg-slate-900/70 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400/50 transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <Download className="w-4 h-4 text-cyan-300" aria-hidden="true" />
                <span>Download My Resume</span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive 3D Neural Network */}
          <div className="lg:col-span-6 flex items-stretch">
            <NeuralNetworkCanvas />
          </div>
        </div>

        {/* Full-Width Career Snapshot Strip Directly Below Hero Split */}
        <div className="mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div>
            <p className="font-mono-code text-2xl font-semibold text-white tabular-nums">2</p>
            <p className="mt-1 text-sm text-slate-400">AI &amp; ML Internships</p>
          </div>
          <div>
            <p className="font-mono-code text-2xl font-semibold text-white tabular-nums">3</p>
            <p className="mt-1 text-sm text-slate-400">AI, NLP &amp; Full-Stack Projects</p>
          </div>
          <div>
            <p className="font-mono-code text-2xl font-semibold text-white tabular-nums">2 Live</p>
            <p className="mt-1 text-sm text-slate-400">Render Deployments (MailGuard &amp; SmartPark)</p>
          </div>
          <div>
            <p className="font-mono-code text-2xl font-semibold text-white tabular-nums">MCA 2026</p>
            <p className="mt-1 text-sm text-slate-400">Sanjivani University, Kopargaon</p>
          </div>
        </div>
      </div>
    </section>
  );
}
