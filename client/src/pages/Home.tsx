import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useMemo } from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
} from "recharts";
import { useLocation } from "wouter";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const campaignPerformance = [
  { month: "Jan", organic: 1200, paid: 400, social: 200 },
  { month: "Feb", organic: 1800, paid: 520, social: 310 },
  { month: "Mar", organic: 2400, paid: 680, social: 420 },
  { month: "Apr", organic: 3100, paid: 750, social: 510 },
  { month: "May", organic: 3800, paid: 890, social: 620 },
  { month: "Jun", organic: 4200, paid: 960, social: 710 },
  { month: "Jul", organic: 4800, paid: 1050, social: 800 },
  { month: "Aug", organic: 5400, paid: 1120, social: 890 },
];

const recentActivity = [
  { id: 1, action: "Campaign 'Q1 SEO Push' launched", time: "2 hours ago", type: "campaign" },
  { id: 2, action: "12 blog posts published via n8n", time: "4 hours ago", type: "content" },
  { id: 3, action: "AI Visibility Score updated: 73/100", time: "6 hours ago", type: "score" },
  { id: 4, action: "Competitor analysis completed", time: "8 hours ago", type: "analysis" },
  { id: 5, action: "Content strategy generated for client", time: "12 hours ago", type: "content" },
];

function AIVisibilityGauge({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const dashOffset = circumference - progress;

  return (
    <div className="relative flex items-center justify-center" style={{ width: 140, height: 140 }}>
      <svg width="140" height="140" viewBox="0 0 140 140" className="score-ring" style={{ '--ring-color': MAGENTA } as React.CSSProperties}>
        <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(233,30,141,0.1)" strokeWidth="8" />
        <circle
          cx="70" cy="70" r={radius} fill="none"
          stroke={MAGENTA} strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold" style={{ color: MAGENTA }}>{score}</span>
        <span className="text-[10px] uppercase tracking-wider" style={{ color: '#8888A8' }}>AI Visibility</span>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: n8nHealth } = trpc.n8n.health.useQuery();
  const { data: workflows } = trpc.n8n.workflows.useQuery();
  const { data: executions } = trpc.n8n.executions.useQuery({ limit: 10 });
  const [, setLocation] = useLocation();
  const isAdmin = user?.role === "admin";

  const executionStats = useMemo(() => {
    if (!executions) return { success: 0, error: 0, running: 0 };
    return {
      success: executions.filter((e: any) => e.status === "success").length,
      error: executions.filter((e: any) => e.status === "error").length,
      running: executions.filter((e: any) => e.status === "running" || e.status === "waiting").length,
    };
  }, [executions]);

  const activeWorkflows = workflows?.filter((w: any) => w.active).length ?? 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Dashboard</h1>
        <p className="text-sm mt-1" style={{ color: '#8888A8' }}>
          Welcome back{user?.name ? `, ${user.name}` : ''}. Here is your AiMPACT overview.
        </p>
      </div>

      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card" style={{ '--stat-accent': CYAN } as React.CSSProperties}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>Active Campaigns</p>
          <p className="text-2xl font-bold mt-2" style={{ color: CYAN }}>{statsLoading ? "..." : (stats?.activeCampaigns ?? 3)}</p>
          <p className="text-xs mt-1" style={{ color: '#8888A8' }}>{stats?.campaigns ?? 8} total campaigns</p>
        </div>
        <div className="stat-card" style={{ '--stat-accent': GOLD } as React.CSSProperties}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>Content Published</p>
          <p className="text-2xl font-bold mt-2" style={{ color: GOLD }}>{statsLoading ? "..." : (stats?.content ?? 47)}</p>
          <p className="text-xs mt-1" style={{ color: '#8888A8' }}>This month</p>
        </div>
        <div className="stat-card" style={{ '--stat-accent': '#10B981' } as React.CSSProperties}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>Organic Traffic</p>
          <p className="text-2xl font-bold mt-2" style={{ color: '#10B981' }}>+127%</p>
          <p className="text-xs mt-1" style={{ color: '#8888A8' }}>Year over year</p>
        </div>
        <div className="stat-card flex items-center gap-4" style={{ '--stat-accent': MAGENTA } as React.CSSProperties}>
          <AIVisibilityGauge score={73} />
          <div>
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>AI Visibility</p>
            <p className="text-xs mt-1" style={{ color: '#8888A8' }}>Score out of 100</p>
          </div>
        </div>
      </div>

      {/* Campaign Performance Chart + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass-panel p-5">
          <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Campaign Performance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={campaignPerformance}>
                <defs>
                  <linearGradient id="gradCyanHome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CYAN} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={CYAN} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradMagentaHome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={MAGENTA} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={MAGENTA} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0F1629', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }}
                  labelStyle={{ color: '#E8E8F0' }}
                />
                <Area type="monotone" dataKey="organic" stroke={CYAN} fill="url(#gradCyanHome)" strokeWidth={2} />
                <Area type="monotone" dataKey="paid" stroke={MAGENTA} fill="url(#gradMagentaHome)" strokeWidth={2} />
                <Area type="monotone" dataKey="social" stroke={GOLD} fill="transparent" strokeWidth={1.5} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-6 mt-3">
            <div className="flex items-center gap-2 text-xs" style={{ color: '#8888A8' }}>
              <span className="w-3 h-0.5 rounded" style={{ background: CYAN }} /> Organic
            </div>
            <div className="flex items-center gap-2 text-xs" style={{ color: '#8888A8' }}>
              <span className="w-3 h-0.5 rounded" style={{ background: MAGENTA }} /> Paid
            </div>
            <div className="flex items-center gap-2 text-xs" style={{ color: '#8888A8' }}>
              <span className="w-3 h-0.5 rounded" style={{ background: GOLD }} /> Social
            </div>
          </div>
        </div>

        <div className="glass-panel p-5 flex flex-col gap-4">
          <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>Quick Actions</h3>
          <button
            onClick={() => setLocation("/campaigns")}
            className="btn-magenta rounded-lg px-4 py-3 text-sm font-medium text-left"
          >
            New Campaign
          </button>
          <button
            onClick={() => setLocation("/content")}
            className="btn-cyan rounded-lg px-4 py-3 text-sm font-medium text-left"
          >
            Generate Content
          </button>
          <button
            onClick={() => setLocation("/analytics")}
            className="btn-outline-glow rounded-lg px-4 py-3 text-sm font-medium text-left"
          >
            Analyze Competitor
          </button>
          {isAdmin && (
            <>
              <div className="border-t border-white/[0.06] pt-3 mt-1">
                <p className="text-[10px] uppercase tracking-wider mb-3" style={{ color: '#8888A8' }}>Admin</p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <span style={{ color: '#8888A8' }}>n8n Status</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${n8nHealth?.healthy ? "badge-emerald" : "bg-red-500/10 text-red-400"}`}>
                      {n8nHealth?.healthy ? "Connected" : "Offline"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <span style={{ color: '#8888A8' }}>Active Workflows</span>
                    <span className="text-xs font-medium" style={{ color: CYAN }}>{activeWorkflows}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <span style={{ color: '#8888A8' }}>Open Errors</span>
                    <span className="text-xs font-medium" style={{ color: stats?.errors ? '#EF4444' : '#10B981' }}>
                      {stats?.errors ?? 0}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-panel p-5">
        <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Recent Activity</h3>
        <div className="space-y-2">
          {recentActivity.map(item => (
            <div key={item.id} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full" style={{
                  background: item.type === 'campaign' ? MAGENTA : item.type === 'score' ? GOLD : CYAN
                }} />
                <span className="text-sm" style={{ color: '#E8E8F0' }}>{item.action}</span>
              </div>
              <span className="text-xs shrink-0" style={{ color: '#8888A8' }}>{item.time}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Admin: Agent Health + Executions */}
      {isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="glass-panel p-5">
            <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Agent Health</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <span className="text-sm" style={{ color: '#E8E8F0' }}>n8n Connection</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${n8nHealth?.healthy ? "badge-emerald" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                  {n8nHealth?.healthy ? "Healthy" : "Disconnected"}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <span className="text-sm" style={{ color: '#E8E8F0' }}>Recent Successes</span>
                <span className="text-sm font-medium" style={{ color: '#10B981' }}>{executionStats.success}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <span className="text-sm" style={{ color: '#E8E8F0' }}>Recent Errors</span>
                <span className="text-sm font-medium" style={{ color: '#EF4444' }}>{executionStats.error}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <span className="text-sm" style={{ color: '#E8E8F0' }}>Running Now</span>
                <span className="text-sm font-medium" style={{ color: CYAN }}>{executionStats.running}</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-5">
            <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Recent Executions</h3>
            <div className="space-y-2">
              {executions?.slice(0, 6).map((exec: any) => (
                <div key={exec.id} className="flex items-center justify-between p-2.5 rounded-lg text-sm" style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <span className="truncate flex-1 mr-2" style={{ color: '#E8E8F0' }}>
                    {exec.workflowData?.name || `Workflow ${exec.workflowId}`}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                    exec.status === "success" ? "badge-emerald" :
                    exec.status === "error" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                    "badge-gold"
                  }`}>{exec.status}</span>
                </div>
              )) || (
                <p className="text-sm" style={{ color: '#8888A8' }}>No recent executions</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
