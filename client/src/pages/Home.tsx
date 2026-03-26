import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemo } from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  BarChart, Bar, PieChart, Pie, Cell,
} from "recharts";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";
const COLORS = [GOLD, CYAN, MAGENTA, "#7C3AED", "#10B981"];

const trafficData = [
  { day: "Mon", organic: 420, paid: 180, social: 90 },
  { day: "Tue", organic: 510, paid: 210, social: 120 },
  { day: "Wed", organic: 480, paid: 190, social: 110 },
  { day: "Thu", organic: 620, paid: 250, social: 140 },
  { day: "Fri", organic: 580, paid: 230, social: 130 },
  { day: "Sat", organic: 340, paid: 120, social: 80 },
  { day: "Sun", organic: 290, paid: 100, social: 70 },
];

const pipelineData = [
  { name: "Draft", value: 12 },
  { name: "Review", value: 8 },
  { name: "Approved", value: 5 },
  { name: "Published", value: 18 },
];

export default function Home() {
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: n8nHealth } = trpc.n8n.health.useQuery();
  const { data: workflows } = trpc.n8n.workflows.useQuery();
  const { data: executions } = trpc.n8n.executions.useQuery({ limit: 10 });

  const executionStats = useMemo(() => {
    if (!executions) return { success: 0, error: 0, running: 0 };
    return {
      success: executions.filter((e: any) => e.status === "success").length,
      error: executions.filter((e: any) => e.status === "error").length,
      running: executions.filter((e: any) => e.status === "running" || e.status === "waiting").length,
    };
  }, [executions]);

  const activeWorkflows = workflows?.filter((w: any) => w.active).length ?? 0;
  const totalWorkflows = workflows?.length ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">AiMPACT Agentic AI SEO-GEO Amplifier</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Campaigns" value={stats?.campaigns ?? 0} sub={`${stats?.activeCampaigns ?? 0} active`} color={GOLD} loading={statsLoading} />
        <StatCard title="Content Items" value={stats?.content ?? 0} sub="in pipeline" color={CYAN} loading={statsLoading} />
        <StatCard title="n8n Workflows" value={`${activeWorkflows}/${totalWorkflows}`} sub={n8nHealth?.healthy ? "Connected" : "Disconnected"} color={n8nHealth?.healthy ? "#10B981" : "#EF4444"} loading={false} />
        <StatCard title="Open Errors" value={stats?.errors ?? 0} sub="unresolved" color={stats?.errors ? "#EF4444" : "#10B981"} loading={statsLoading} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 bg-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Weekly Traffic</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData}>
                <defs>
                  <linearGradient id="gradGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={GOLD} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CYAN} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={CYAN} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#666" fontSize={12} />
                <YAxis stroke="#666" fontSize={12} />
                <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                <Area type="monotone" dataKey="organic" stroke={GOLD} fill="url(#gradGold)" strokeWidth={2} />
                <Area type="monotone" dataKey="paid" stroke={CYAN} fill="url(#gradCyan)" strokeWidth={2} />
                <Area type="monotone" dataKey="social" stroke={MAGENTA} fill="transparent" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Content Pipeline</CardTitle>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pipelineData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {pipelineData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
          <div className="px-6 pb-4 flex flex-wrap gap-3">
            {pipelineData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i] }} />
                <span className="text-muted-foreground">{d.name}: {d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Agent Health + Recent Executions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Agent Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span className="text-sm">n8n Connection</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${n8nHealth?.healthy ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"}`}>
                  {n8nHealth?.healthy ? "Healthy" : "Disconnected"}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span className="text-sm">Recent Successes</span>
                <span className="text-sm font-medium text-emerald-400">{executionStats.success}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span className="text-sm">Recent Errors</span>
                <span className="text-sm font-medium text-red-400">{executionStats.error}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <span className="text-sm">Running Now</span>
                <span className="text-sm font-medium" style={{ color: CYAN }}>{executionStats.running}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Recent Executions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {executions?.slice(0, 6).map((exec: any) => (
                <div key={exec.id} className="flex items-center justify-between p-2 rounded bg-secondary/30 text-sm">
                  <span className="truncate flex-1 mr-2">{exec.workflowData?.name || `Workflow ${exec.workflowId}`}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                    exec.status === "success" ? "bg-emerald-500/20 text-emerald-400" :
                    exec.status === "error" ? "bg-red-500/20 text-red-400" :
                    "bg-yellow-500/20 text-yellow-400"
                  }`}>{exec.status}</span>
                </div>
              )) || (
                <p className="text-sm text-muted-foreground">No recent executions</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, sub, color, loading }: { title: string; value: string | number; sub: string; color: string; loading: boolean }) {
  return (
    <Card className="bg-card border-border/50 card-glow">
      <CardContent className="pt-5 pb-4">
        {loading ? (
          <div className="animate-pulse space-y-2">
            <div className="h-3 bg-muted rounded w-20" />
            <div className="h-7 bg-muted rounded w-16" />
          </div>
        ) : (
          <>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
            <p className="text-2xl font-bold mt-1" style={{ color }}>{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{sub}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
