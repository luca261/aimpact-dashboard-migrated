import { useState } from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  BarChart, Bar, Cell,
} from "recharts";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const trafficData = [
  { month: "Jan", traffic: 2400 },
  { month: "Feb", traffic: 3200 },
  { month: "Mar", traffic: 4100 },
  { month: "Apr", traffic: 5200 },
  { month: "May", traffic: 6800 },
  { month: "Jun", traffic: 7400 },
  { month: "Jul", traffic: 8900 },
  { month: "Aug", traffic: 10200 },
  { month: "Sep", traffic: 11800 },
  { month: "Oct", traffic: 13400 },
  { month: "Nov", traffic: 15100 },
  { month: "Dec", traffic: 17200 },
];

const citationData = [
  { engine: "Google AI Overviews", citations: 142, color: CYAN },
  { engine: "ChatGPT", citations: 98, color: MAGENTA },
  { engine: "Bing Chat", citations: 67, color: GOLD },
  { engine: "Claude", citations: 54, color: "#7C3AED" },
  { engine: "Perplexity", citations: 89, color: "#10B981" },
];

function AIVisibilityGauge({ score }: { score: number }) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const dashOffset = circumference - progress;

  return (
    <div className="relative flex items-center justify-center" style={{ width: 160, height: 160 }}>
      <svg width="160" height="160" viewBox="0 0 160 160" className="score-ring" style={{ '--ring-color': MAGENTA } as React.CSSProperties}>
        <circle cx="80" cy="80" r={radius} fill="none" stroke="rgba(233,30,141,0.1)" strokeWidth="10" />
        <circle
          cx="80" cy="80" r={radius} fill="none"
          stroke="url(#gaugeGradientAnalytics)" strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 80 80)"
          style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
        />
        <defs>
          <linearGradient id="gaugeGradientAnalytics" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={MAGENTA} />
            <stop offset="100%" stopColor={CYAN} />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold" style={{ color: MAGENTA }}>{score}</span>
        <span className="text-xs uppercase tracking-wider mt-1" style={{ color: '#8888A8' }}>out of 100</span>
      </div>
    </div>
  );
}

function ROICalculator() {
  const [agencyCost, setAgencyCost] = useState(8000);
  const [aimpactCost, setAimpactCost] = useState(2500);

  const annualSavings = (agencyCost - aimpactCost) * 12;
  const savingsPercent = agencyCost > 0 ? Math.round(((agencyCost - aimpactCost) / agencyCost) * 100) : 0;
  const paybackDays = aimpactCost > 0 && agencyCost > aimpactCost ? Math.round((aimpactCost / ((agencyCost - aimpactCost))) * 30) : 0;

  return (
    <div className="space-y-5">
      <div>
        <label className="text-xs font-medium uppercase tracking-wider block mb-2" style={{ color: '#8888A8' }}>
          Traditional Agency Cost (monthly)
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: '#8888A8' }}>$</span>
          <input
            type="number"
            value={agencyCost}
            onChange={e => setAgencyCost(Number(e.target.value))}
            className="w-full rounded-lg px-8 py-2.5 text-sm font-medium focus:outline-none focus:ring-1"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0', outlineColor: CYAN }}
          />
        </div>
      </div>
      <div>
        <label className="text-xs font-medium uppercase tracking-wider block mb-2" style={{ color: '#8888A8' }}>
          AiMPACT Cost (monthly)
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: '#8888A8' }}>$</span>
          <input
            type="number"
            value={aimpactCost}
            onChange={e => setAimpactCost(Number(e.target.value))}
            className="w-full rounded-lg px-8 py-2.5 text-sm font-medium focus:outline-none focus:ring-1"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0', outlineColor: CYAN }}
          />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 pt-2">
        <div className="text-center p-3 rounded-lg" style={{ background: 'rgba(0,229,255,0.05)', border: '1px solid rgba(0,229,255,0.1)' }}>
          <p className="text-lg font-bold" style={{ color: CYAN }}>${annualSavings.toLocaleString()}</p>
          <p className="text-[10px] uppercase tracking-wider mt-1" style={{ color: '#8888A8' }}>Annual Savings</p>
        </div>
        <div className="text-center p-3 rounded-lg" style={{ background: 'rgba(233,30,141,0.05)', border: '1px solid rgba(233,30,141,0.1)' }}>
          <p className="text-lg font-bold" style={{ color: MAGENTA }}>{savingsPercent}%</p>
          <p className="text-[10px] uppercase tracking-wider mt-1" style={{ color: '#8888A8' }}>Cost Reduction</p>
        </div>
        <div className="text-center p-3 rounded-lg" style={{ background: 'rgba(255,215,0,0.05)', border: '1px solid rgba(255,215,0,0.1)' }}>
          <p className="text-lg font-bold" style={{ color: GOLD }}>{paybackDays}d</p>
          <p className="text-[10px] uppercase tracking-wider mt-1" style={{ color: '#8888A8' }}>Payback Period</p>
        </div>
      </div>
    </div>
  );
}

export default function Analytics() {
  const [activeTab, setActiveTab] = useState<"traffic" | "citations" | "roi">("traffic");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Analytics</h1>
        <p className="text-sm mt-1" style={{ color: '#8888A8' }}>Performance insights and AI visibility tracking</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card" style={{ '--stat-accent': CYAN } as React.CSSProperties}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>Organic Traffic</p>
          <p className="text-2xl font-bold mt-2" style={{ color: CYAN }}>+127%</p>
          <p className="text-xs mt-1" style={{ color: '#8888A8' }}>Year over year</p>
        </div>
        <div className="stat-card flex items-center gap-3" style={{ '--stat-accent': MAGENTA } as React.CSSProperties}>
          <AIVisibilityGauge score={73} />
        </div>
        <div className="stat-card" style={{ '--stat-accent': GOLD } as React.CSSProperties}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>Content ROI</p>
          <p className="text-2xl font-bold mt-2" style={{ color: GOLD }}>312%</p>
          <p className="text-xs mt-1" style={{ color: '#8888A8' }}>Return on content investment</p>
        </div>
        <div className="stat-card" style={{ '--stat-accent': '#10B981' } as React.CSSProperties}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>Cost Savings</p>
          <p className="text-2xl font-bold mt-2" style={{ color: '#10B981' }}>$66,000</p>
          <p className="text-xs mt-1" style={{ color: '#8888A8' }}>Annual vs traditional agency</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
        {[
          { key: "traffic" as const, label: "Organic Traffic Growth" },
          { key: "citations" as const, label: "AI Citation Tracking" },
          { key: "roi" as const, label: "ROI Calculator" },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === tab.key
                ? "text-white"
                : "hover:bg-white/[0.04]"
            }`}
            style={activeTab === tab.key ? { background: 'rgba(0,229,255,0.1)', color: CYAN } : { color: '#8888A8' }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "traffic" && (
        <div className="glass-panel p-5">
          <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Organic Traffic Growth (Jan - Dec)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData}>
                <defs>
                  <linearGradient id="gradCyanAnalytics" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CYAN} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={CYAN} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0F1629', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }}
                  labelStyle={{ color: '#E8E8F0' }}
                />
                <Area type="monotone" dataKey="traffic" stroke={CYAN} fill="url(#gradCyanAnalytics)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === "citations" && (
        <div className="glass-panel p-5">
          <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>AI Citation Tracking — Which AI engines cite your content</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={citationData} layout="vertical" margin={{ left: 120 }}>
                <XAxis type="number" stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="engine" stroke="#888" fontSize={12} tickLine={false} axisLine={false} width={110} />
                <Tooltip
                  contentStyle={{ background: '#0F1629', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }}
                  labelStyle={{ color: '#E8E8F0' }}
                />
                <Bar dataKey="citations" radius={[0, 4, 4, 0]} barSize={28}>
                  {citationData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-4 mt-4">
            {citationData.map(d => (
              <div key={d.engine} className="flex items-center gap-2 text-xs" style={{ color: '#8888A8' }}>
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                {d.engine}: {d.citations}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "roi" && (
        <div className="glass-panel p-5 max-w-xl">
          <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>ROI Calculator</h3>
          <p className="text-xs mb-5" style={{ color: '#8888A8' }}>
            Compare your traditional agency costs with AiMPACT to see your projected savings.
          </p>
          <ROICalculator />
        </div>
      )}
    </div>
  );
}
