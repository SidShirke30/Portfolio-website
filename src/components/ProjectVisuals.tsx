import { type ProjectItem } from '../config/profile';

interface ProjectVisualProps {
  visualType: ProjectItem['visualType'];
  compact?: boolean;
}

/**
 * Domain-authentic technical SVG & interface previews for each project.
 * Strictly grounded in resume facts without fabricated metrics or external broken URLs.
 */
export default function ProjectVisuals({ visualType, compact = false }: ProjectVisualProps) {
  if (visualType === 'codeguard') {
    return (
      <div
        className={`relative w-full ${
          compact ? 'h-48' : 'h-full min-h-[270px]'
        } rounded-xl border border-slate-800 bg-[#060A14] overflow-hidden flex flex-col`}
      >
        {/* Editor top bar */}
        <div className="px-4 py-2.5 border-b border-slate-800/80 bg-[#0A1020] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-300 font-mono-code">
            <span className="text-blue-400">CodeGuard</span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-400">scanner.py</span>
          </div>
          <span className="font-mono-code text-[11px] text-cyan-300">Shortcut: Ctrl + G</span>
        </div>

        {/* Simulated Code + AI Analysis Split */}
        <div className="flex-1 p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs font-mono-code">
          <div className="sm:col-span-7 space-y-1.5 text-slate-400 overflow-hidden">
            <div className="flex gap-3">
              <span className="text-slate-600 select-none">01</span>
              <span>
                <span className="text-violet-400">def</span>{' '}
                <span className="text-blue-300">scan_workspace</span>(files):
              </span>
            </div>
            <div className="flex gap-3">
              <span className="text-slate-600 select-none">02</span>
              <span className="pl-3 text-slate-300">
                <span className="text-slate-500"># 100+ files project scan</span>
              </span>
            </div>
            <div className="flex gap-3 bg-blue-500/10 border border-blue-500/20 rounded px-1.5 py-0.5 -mx-1.5">
              <span className="text-slate-500 select-none">03</span>
              <span className="pl-3 text-cyan-200">
                report = openai_client.analyze(files)
              </span>
            </div>
            <div className="flex gap-3">
              <span className="text-slate-600 select-none">04</span>
              <span className="pl-3">
                <span className="text-violet-400">return</span> report.diagnostics
              </span>
            </div>
          </div>

          {/* OpenAI Diagnostic Output Preview */}
          <div className="sm:col-span-5 rounded-lg border border-slate-800 bg-[#0B1224] p-3 flex flex-col justify-between">
            <div>
              <p className="text-[11px] font-semibold text-cyan-300">AI Diagnostic Assistant</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300 font-sans">
                Checks active selection &amp; multi-file workspace for bugs, security risks, and
                remediation explanations.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
              <span>Scope: 100+ files</span>
              <span className="text-blue-400">OpenAI APIs</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'spam-nlp') {
    return (
      <div
        className={`relative w-full ${
          compact ? 'h-48' : 'h-full min-h-[270px]'
        } rounded-xl border border-slate-800 bg-[#060A14] overflow-hidden flex flex-col`}
      >
        {/* Top bar matching CodeGuard */}
        <div className="px-4 py-2.5 border-b border-slate-800/80 bg-[#0A1020] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-300 font-mono-code">
            <span className="text-blue-400">MailGuard</span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-400">app.py</span>
          </div>
          <span className="font-mono-code text-[11px] text-cyan-300">Flask · Render Live</span>
        </div>

        <div className="flex-1 p-4 flex flex-col justify-between gap-3">
          <svg
            viewBox="0 0 360 90"
            className={`w-full ${compact ? 'h-24' : 'h-28'}`}
            role="img"
            aria-label="MailGuard TF-IDF unigram/bigram feature extraction and Multinomial Naive Bayes versus Logistic Regression classification flow"
          >
            <defs>
              <linearGradient id="nlpFlowGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="50%" stopColor="#22D3EE" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>
            <path
              d="M 45 45 L 145 45 L 245 45 L 315 26 M 245 45 L 315 64"
              stroke="url(#nlpFlowGrad)"
              strokeWidth="1.75"
              fill="none"
              strokeDasharray="4 3"
            />
            <rect x="8" y="25" width="78" height="40" rx="8" fill="#0D1528" stroke="#1E3A8A" />
            <text x="47" y="49" textAnchor="middle" fill="#E2E8F0" fontSize="9.2" fontFamily="sans-serif">
              Text Input
            </text>

            <rect x="108" y="25" width="80" height="40" rx="8" fill="#0D1528" stroke="#0E7490" />
            <text x="148" y="43" textAnchor="middle" fill="#E2E8F0" fontSize="9" fontFamily="sans-serif">
              TF-IDF
            </text>
            <text x="148" y="55" textAnchor="middle" fill="#67E8F9" fontSize="7.5" fontFamily="sans-serif">
              1-2 Grams
            </text>

            <rect x="208" y="25" width="76" height="40" rx="8" fill="#0D1528" stroke="#6D28D9" />
            <text x="246" y="43" textAnchor="middle" fill="#E2E8F0" fontSize="9" fontFamily="sans-serif">
              MNB / LR
            </text>
            <text x="246" y="55" textAnchor="middle" fill="#C4B5FD" fontSize="7.5" fontFamily="sans-serif">
              Stratified
            </text>

            <circle cx="322" cy="26" r="14" fill="#0F172A" stroke="#22D3EE" />
            <text x="322" y="29" textAnchor="middle" fill="#67E8F9" fontSize="8.5" fontFamily="sans-serif">
              Ham
            </text>

            <circle cx="322" cy="64" r="14" fill="#0F172A" stroke="#8B5CF6" />
            <text x="322" y="67" textAnchor="middle" fill="#C4B5FD" fontSize="8.5" fontFamily="sans-serif">
              Spam
            </text>
          </svg>

          {!compact && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-800 bg-[#0B1224] p-3">
                <p className="text-[11px] font-semibold text-cyan-300">Model Comparison</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  Stratified train-test evaluation across Multinomial Naive Bayes and Logistic
                  Regression.
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1224] p-3">
                <p className="text-[11px] font-semibold text-blue-400">Evaluation Dashboard</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  Prediction &amp; metrics endpoints tracking Accuracy, Precision, Recall, F1 &amp;
                  Confusion Matrix.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono-code pt-1 border-t border-slate-800/70">
            <span>Scikit-learn · TF-IDF</span>
            <span className="text-cyan-300">Prediction + Dashboard API</span>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'smartpark') {
    return (
      <div
        className={`relative w-full ${
          compact ? 'h-48' : 'h-full min-h-[270px]'
        } rounded-xl border border-slate-800 bg-[#060A14] overflow-hidden flex flex-col`}
      >
        {/* Top bar matching CodeGuard */}
        <div className="px-4 py-2.5 border-b border-slate-800/80 bg-[#0A1020] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-300 font-mono-code">
            <span className="text-blue-400">SmartPark</span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-400">index.php</span>
          </div>
          <span className="font-mono-code text-[11px] text-cyan-300">PHP · TiDB Live</span>
        </div>

        <div className="flex-1 p-4 flex flex-col justify-between gap-3">
          <svg
            viewBox="0 0 360 92"
            className={`w-full ${compact ? 'h-24' : 'h-28'}`}
            role="img"
            aria-label="SmartPark map navigation, slot reservation, TiDB database, and AI assistant workflow"
          >
            {/* Map Grid Background */}
            <rect x="10" y="10" width="166" height="72" rx="8" fill="#0B1325" stroke="#1E3A8A" />
            <path d="M 10 34 L 176 34 M 10 58 L 176 58 M 64 10 L 64 82 M 120 10 L 120 82" stroke="#1E293B" strokeWidth="1" />
            {/* Route Path */}
            <path
              d="M 28 68 Q 64 68 86 44 T 148 26"
              fill="none"
              stroke="#22D3EE"
              strokeWidth="2"
              strokeDasharray="4 2"
            />
            <circle cx="28" cy="68" r="4" fill="#3B82F6" />
            <circle cx="148" cy="26" r="6" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.75" />
            <text x="148" y="29" textAnchor="middle" fill="#67E8F9" fontSize="7.5" fontFamily="sans-serif">
              P
            </text>

            {/* Booking + TiDB + AI Assistant Nodes */}
            <rect x="194" y="12" width="154" height="30" rx="7" fill="#0D1528" stroke="#0E7490" />
            <text x="271" y="25" textAnchor="middle" fill="#E2E8F0" fontSize="8.5" fontFamily="sans-serif">
              AI Parking Assistant
            </text>
            <text x="271" y="36" textAnchor="middle" fill="#67E8F9" fontSize="7.2" fontFamily="sans-serif">
              Queries · Route Guidance
            </text>

            <rect x="194" y="50" width="72" height="30" rx="7" fill="#0D1528" stroke="#6D28D9" />
            <text x="230" y="68" textAnchor="middle" fill="#E2E8F0" fontSize="8.5" fontFamily="sans-serif">
              Bookings
            </text>

            <rect x="276" y="50" width="72" height="30" rx="7" fill="#0D1528" stroke="#1E40AF" />
            <text x="312" y="68" textAnchor="middle" fill="#93C5FD" fontSize="8.5" fontFamily="sans-serif">
              TiDB SQL
            </text>
          </svg>

          {!compact && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-800 bg-[#0B1224] p-3">
                <p className="text-[11px] font-semibold text-cyan-300">Navigation &amp; AI Guide</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  Location tracking, map routes, and an integrated AI assistant for parking
                  queries.
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1224] p-3">
                <p className="text-[11px] font-semibold text-blue-400">Customer &amp; Admin</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  Slot reservation, duration billing, payments, and admin management portals.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono-code pt-1 border-t border-slate-800/70">
            <span>Map Search · Reservations · Payments</span>
            <span className="text-cyan-300">Render Deployment</span>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
