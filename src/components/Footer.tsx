import { Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-slate-800/80 bg-[#04060C]">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p className="font-display text-lg font-bold text-white">Siddhi Shirke</p>
            <p className="mt-1 text-sm text-slate-400">Data Scientist | AI/ML Engineer</p>
            <p className="mt-2 text-xs font-medium text-cyan-300">
              &ldquo;Turning Data Into Intelligence.&rdquo;
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
            <a href="#about" className="hover:text-white transition-colors whitespace-nowrap">
              About
            </a>
            <a href="#skills" className="hover:text-white transition-colors whitespace-nowrap">
              Skills
            </a>
            <a href="#projects" className="hover:text-white transition-colors whitespace-nowrap">
              Projects
            </a>
            <a href="#experience" className="hover:text-white transition-colors whitespace-nowrap">
              Experience
            </a>
            <a href="#education" className="hover:text-white transition-colors whitespace-nowrap">
              Education
            </a>
            <a href="#contact" className="hover:text-white transition-colors whitespace-nowrap">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={`mailto:${PROFILE_CONFIG.email}`}
              aria-label="Email Siddhi Shirke"
              className="w-10 h-10 rounded-xl border border-slate-800 bg-slate-900/70 text-slate-300 hover:text-cyan-300 hover:border-slate-700 flex items-center justify-center transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
            <a
              href={PROFILE_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Siddhi Shirke on LinkedIn"
              className="w-10 h-10 rounded-xl border border-slate-800 bg-slate-900/70 text-slate-300 hover:text-cyan-300 hover:border-slate-700 flex items-center justify-center transition-colors"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={PROFILE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Siddhi Shirke on GitHub"
              className="w-10 h-10 rounded-xl border border-slate-800 bg-slate-900/70 text-slate-300 hover:text-cyan-300 hover:border-slate-700 flex items-center justify-center transition-colors"
            >
              <Github className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Siddhi Shirke. All rights reserved.</p>
          <p>Python · PyTorch · Scikit-learn · Flask &amp; FastAPI · NLP &amp; MLOps</p>
        </div>
      </div>
    </footer>
  );
}
