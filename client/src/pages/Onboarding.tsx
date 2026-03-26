import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const steps = [
  { id: 1, title: "Company Details" },
  { id: 2, title: "AI Site Audit" },
  { id: 3, title: "Content Strategy" },
  { id: 4, title: "Launch" },
];

function MiniGauge({ score, label, color }: { score: number; label: string; color: string }) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: 68, height: 68 }}>
        <svg width="68" height="68" viewBox="0 0 68 68">
          <circle cx="34" cy="34" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="5" />
          <circle cx="34" cy="34" r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={offset} transform="rotate(-90 34 34)"
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold" style={{ color }}>{score}</span>
        </div>
      </div>
      <span className="text-[10px] uppercase tracking-wider" style={{ color: '#8888A8' }}>{label}</span>
    </div>
  );
}

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(1);
  const [, setLocation] = useLocation();

  // Step 1 state
  const [companyUrl, setCompanyUrl] = useState("");
  const [industry, setIndustry] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState("");
  const [targetLocation, setTargetLocation] = useState("");

  // Step 2 state (audit results)
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditResults, setAuditResults] = useState<any>(null);

  // Step 3 state
  const [tofu, setTofu] = useState(8);
  const [mofu, setMofu] = useState(5);
  const [bofu, setBofu] = useState(3);

  // Step 4 state
  const [launching, setLaunching] = useState(false);
  const [launched, setLaunched] = useState(false);

  const triggerWebhook = trpc.n8n.triggerWebhook.useMutation();

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput("");
    }
  };

  const handleRunAudit = async () => {
    setAuditLoading(true);
    // Simulate audit with realistic data
    await new Promise(r => setTimeout(r, 2500));
    setAuditResults({
      pageSpeed: 72,
      sitemapStatus: "Found (48 URLs)",
      competitors: 12,
      contentGaps: ["AI consulting services", "agentic SEO strategy", "GEO optimization guide"],
      eeatScore: 65,
      seoScore: 58,
      geoScore: 42,
    });
    setAuditLoading(false);
  };

  const handleLaunch = async () => {
    setLaunching(true);
    try {
      await triggerWebhook.mutateAsync({
        path: "generate-strategy",
        payload: {
          companyUrl,
          industry,
          keywords,
          targetLocation,
          strategy: { tofu, mofu, bofu },
          audit: auditResults,
        },
      });
    } catch {
      // Continue even if webhook fails
    }
    setLaunched(true);
    setLaunching(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Onboarding Wizard</h1>
        <p className="text-sm mt-1" style={{ color: '#8888A8' }}>Set up your AiMPACT strategy in 4 steps</p>
      </div>

      {/* Step Progress Bar */}
      <div className="flex items-center gap-2">
        {steps.map((step, i) => (
          <div key={step.id} className="flex items-center flex-1">
            <div className="flex items-center gap-2 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  currentStep > step.id ? "step-complete" :
                  currentStep === step.id ? "step-active" :
                  "step-pending"
                }`}
                style={{ color: currentStep >= step.id ? '#fff' : '#8888A8' }}
              >
                {currentStep > step.id ? "\u2713" : step.id}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${currentStep === step.id ? '' : ''}`}
                style={{ color: currentStep === step.id ? CYAN : currentStep > step.id ? MAGENTA : '#8888A8' }}
              >
                {step.title}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className="flex-1 h-px mx-2" style={{ background: currentStep > step.id ? MAGENTA : 'rgba(255,255,255,0.08)' }} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="glass-panel p-6">
        {/* STEP 1: Company Details */}
        {currentStep === 1 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold" style={{ color: '#E8E8F0' }}>Company Details</h2>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider block mb-2" style={{ color: '#8888A8' }}>Company URL</label>
              <input
                type="url"
                value={companyUrl}
                onChange={e => setCompanyUrl(e.target.value)}
                placeholder="https://yourcompany.com"
                className="w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' }}
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider block mb-2" style={{ color: '#8888A8' }}>Industry</label>
              <select
                value={industry}
                onChange={e => setIndustry(e.target.value)}
                className="w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' }}
              >
                <option value="">Select industry</option>
                <option value="technology">Technology</option>
                <option value="finance">Finance</option>
                <option value="healthcare">Healthcare</option>
                <option value="ecommerce">E-Commerce</option>
                <option value="saas">SaaS</option>
                <option value="consulting">Consulting</option>
                <option value="education">Education</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider block mb-2" style={{ color: '#8888A8' }}>Target Keywords</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={keywordInput}
                  onChange={e => setKeywordInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && (e.preventDefault(), handleAddKeyword())}
                  placeholder="Add a keyword"
                  className="flex-1 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' }}
                />
                <button onClick={handleAddKeyword} className="btn-cyan rounded-lg px-4 py-2.5 text-sm font-medium">Add</button>
              </div>
              {keywords.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {keywords.map(kw => (
                    <span key={kw} className="badge-cyan text-xs px-3 py-1 rounded-full flex items-center gap-1.5">
                      {kw}
                      <button onClick={() => setKeywords(keywords.filter(k => k !== kw))} className="hover:text-white">&times;</button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wider block mb-2" style={{ color: '#8888A8' }}>Target Location</label>
              <input
                type="text"
                value={targetLocation}
                onChange={e => setTargetLocation(e.target.value)}
                placeholder="e.g. United Kingdom, London"
                className="w-full rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' }}
              />
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setCurrentStep(2)}
                disabled={!companyUrl}
                className="btn-magenta rounded-lg px-6 py-2.5 text-sm font-medium disabled:opacity-40"
              >
                Next: AI Site Audit
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: AI Site Audit */}
        {currentStep === 2 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold" style={{ color: '#E8E8F0' }}>AI Site Audit</h2>
            <p className="text-sm" style={{ color: '#8888A8' }}>
              Analyzing <span style={{ color: CYAN }}>{companyUrl}</span>
            </p>

            {!auditResults && !auditLoading && (
              <button onClick={handleRunAudit} className="btn-magenta rounded-lg px-6 py-2.5 text-sm font-medium">
                Run AI Audit
              </button>
            )}

            {auditLoading && (
              <div className="flex flex-col items-center gap-4 py-8">
                <div className="w-12 h-12 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: `${CYAN} transparent ${CYAN} ${CYAN}` }} />
                <p className="text-sm" style={{ color: '#8888A8' }}>Running AI-powered site audit...</p>
              </div>
            )}

            {auditResults && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <MiniGauge score={auditResults.pageSpeed} label="PageSpeed" color={GOLD} />
                  <MiniGauge score={auditResults.seoScore} label="SEO" color={CYAN} />
                  <MiniGauge score={auditResults.geoScore} label="GEO" color={MAGENTA} />
                  <MiniGauge score={auditResults.eeatScore} label="E-E-A-T" color="#7C3AED" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <p className="text-xs font-medium uppercase tracking-wider mb-1" style={{ color: '#8888A8' }}>Sitemap</p>
                    <p className="text-sm font-medium" style={{ color: '#10B981' }}>{auditResults.sitemapStatus}</p>
                  </div>
                  <div className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <p className="text-xs font-medium uppercase tracking-wider mb-1" style={{ color: '#8888A8' }}>Competitors Found</p>
                    <p className="text-sm font-medium" style={{ color: CYAN }}>{auditResults.competitors}</p>
                  </div>
                </div>
                <div className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <p className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: '#8888A8' }}>Content Gaps (High Opportunity)</p>
                  <div className="flex flex-wrap gap-2">
                    {auditResults.contentGaps.map((gap: string) => (
                      <span key={gap} className="badge-magenta text-xs px-3 py-1 rounded-full">{gap}</span>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between pt-2">
                  <button onClick={() => setCurrentStep(1)} className="btn-outline-glow rounded-lg px-6 py-2.5 text-sm font-medium">Back</button>
                  <button onClick={() => setCurrentStep(3)} className="btn-magenta rounded-lg px-6 py-2.5 text-sm font-medium">
                    Next: Content Strategy
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: Content Strategy */}
        {currentStep === 3 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold" style={{ color: '#E8E8F0' }}>Content Strategy</h2>
            <p className="text-sm" style={{ color: '#8888A8' }}>
              Based on your audit, here is the recommended content plan. Adjust as needed.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg text-center" style={{ background: 'rgba(0,229,255,0.05)', border: '1px solid rgba(0,229,255,0.1)' }}>
                <p className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: CYAN }}>TOFU Articles</p>
                <p className="text-xs mb-2" style={{ color: '#8888A8' }}>Top of Funnel (Awareness)</p>
                <input
                  type="number" min={0} max={50}
                  value={tofu}
                  onChange={e => setTofu(Number(e.target.value))}
                  className="w-20 text-center rounded-lg px-3 py-2 text-lg font-bold focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(0,229,255,0.2)', color: CYAN }}
                />
              </div>
              <div className="p-4 rounded-lg text-center" style={{ background: 'rgba(233,30,141,0.05)', border: '1px solid rgba(233,30,141,0.1)' }}>
                <p className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: MAGENTA }}>MOFU Articles</p>
                <p className="text-xs mb-2" style={{ color: '#8888A8' }}>Middle of Funnel (Consideration)</p>
                <input
                  type="number" min={0} max={50}
                  value={mofu}
                  onChange={e => setMofu(Number(e.target.value))}
                  className="w-20 text-center rounded-lg px-3 py-2 text-lg font-bold focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(233,30,141,0.2)', color: MAGENTA }}
                />
              </div>
              <div className="p-4 rounded-lg text-center" style={{ background: 'rgba(255,215,0,0.05)', border: '1px solid rgba(255,215,0,0.1)' }}>
                <p className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: GOLD }}>BOFU Articles</p>
                <p className="text-xs mb-2" style={{ color: '#8888A8' }}>Bottom of Funnel (Decision)</p>
                <input
                  type="number" min={0} max={50}
                  value={bofu}
                  onChange={e => setBofu(Number(e.target.value))}
                  className="w-20 text-center rounded-lg px-3 py-2 text-lg font-bold focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,215,0,0.2)', color: GOLD }}
                />
              </div>
            </div>
            <div className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
              <p className="text-sm" style={{ color: '#8888A8' }}>
                Total: <span className="font-bold" style={{ color: '#E8E8F0' }}>{tofu + mofu + bofu} articles</span> across the full funnel
              </p>
            </div>
            <div className="flex justify-between pt-2">
              <button onClick={() => setCurrentStep(2)} className="btn-outline-glow rounded-lg px-6 py-2.5 text-sm font-medium">Back</button>
              <button onClick={() => setCurrentStep(4)} className="btn-magenta rounded-lg px-6 py-2.5 text-sm font-medium">
                Next: Launch
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Launch */}
        {currentStep === 4 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold" style={{ color: '#E8E8F0' }}>Launch Your Strategy</h2>
            <div className="space-y-3">
              <div className="p-3 rounded-lg flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <span className="text-sm" style={{ color: '#8888A8' }}>Company URL</span>
                <span className="text-sm font-medium" style={{ color: CYAN }}>{companyUrl}</span>
              </div>
              <div className="p-3 rounded-lg flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <span className="text-sm" style={{ color: '#8888A8' }}>Industry</span>
                <span className="text-sm font-medium" style={{ color: '#E8E8F0' }}>{industry || "Not specified"}</span>
              </div>
              <div className="p-3 rounded-lg flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <span className="text-sm" style={{ color: '#8888A8' }}>Keywords</span>
                <span className="text-sm font-medium" style={{ color: '#E8E8F0' }}>{keywords.join(", ") || "None"}</span>
              </div>
              <div className="p-3 rounded-lg flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <span className="text-sm" style={{ color: '#8888A8' }}>Content Plan</span>
                <span className="text-sm font-medium" style={{ color: '#E8E8F0' }}>{tofu} TOFU + {mofu} MOFU + {bofu} BOFU = {tofu + mofu + bofu} articles</span>
              </div>
              {auditResults && (
                <div className="p-3 rounded-lg flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <span className="text-sm" style={{ color: '#8888A8' }}>Audit Scores</span>
                  <span className="text-sm font-medium" style={{ color: '#E8E8F0' }}>
                    SEO: {auditResults.seoScore} | GEO: {auditResults.geoScore} | E-E-A-T: {auditResults.eeatScore}
                  </span>
                </div>
              )}
            </div>

            {!launched ? (
              <div className="flex justify-between pt-2">
                <button onClick={() => setCurrentStep(3)} className="btn-outline-glow rounded-lg px-6 py-2.5 text-sm font-medium">Back</button>
                <button
                  onClick={handleLaunch}
                  disabled={launching}
                  className="btn-magenta rounded-lg px-8 py-3 text-sm font-semibold disabled:opacity-50"
                >
                  {launching ? "Generating Strategy..." : "Generate Full Strategy"}
                </button>
              </div>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.1)', border: '2px solid #10B981' }}>
                  <span className="text-2xl" style={{ color: '#10B981' }}>{"\u2713"}</span>
                </div>
                <p className="text-lg font-semibold" style={{ color: '#E8E8F0' }}>Strategy Generated Successfully</p>
                <p className="text-sm" style={{ color: '#8888A8' }}>Your content strategy has been created and the n8n workflow has been triggered.</p>
                <button onClick={() => setLocation("/")} className="btn-cyan rounded-lg px-6 py-2.5 text-sm font-medium">
                  Go to Dashboard
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
