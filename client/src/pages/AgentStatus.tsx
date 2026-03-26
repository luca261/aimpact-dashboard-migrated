import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMemo } from "react";
import { toast } from "sonner";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
} from "recharts";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const AGENT_ROLES = [
  { name: "Discover Agent", desc: "Market research & opportunity mapping", icon: "🔍" },
  { name: "Analyse Agent", desc: "Data processing & keyword research", icon: "📊" },
  { name: "Create Agent", desc: "AI content generation", icon: "✍️" },
  { name: "Optimise Agent", desc: "SEO/GEO scoring & enhancement", icon: "⚡" },
  { name: "Publish Agent", desc: "Multi-channel distribution", icon: "🚀" },
  { name: "Measure Agent", desc: "Analytics & conversion tracking", icon: "📈" },
  { name: "Learn Agent", desc: "AI-driven insights & feedback", icon: "🧠" },
  { name: "Loop Agent", desc: "Continuous improvement orchestrator", icon: "🔄" },
];

export default function AgentStatus() {
  const { data: health, isLoading: healthLoading, refetch: refetchHealth } = trpc.n8n.health.useQuery();
  const { data: workflows, isLoading: wfLoading } = trpc.n8n.workflows.useQuery();
  const { data: executions, isLoading: execLoading } = trpc.n8n.executions.useQuery({ limit: 50 });

  const executionStats = useMemo(() => {
    if (!executions) return { success: 0, error: 0, running: 0, waiting: 0 };
    return {
      success: executions.filter((e: any) => e.status === "success").length,
      error: executions.filter((e: any) => e.status === "error").length,
      running: executions.filter((e: any) => e.status === "running").length,
      waiting: executions.filter((e: any) => e.status === "waiting").length,
    };
  }, [executions]);

  const statusChartData = [
    { name: "Success", value: executionStats.success, fill: "#10B981" },
    { name: "Error", value: executionStats.error, fill: "#EF4444" },
    { name: "Running", value: executionStats.running, fill: CYAN },
    { name: "Waiting", value: executionStats.waiting, fill: "#F59E0B" },
  ];

  const activeWorkflows = workflows?.filter((w: any) => w.active) || [];
  const inactiveWorkflows = workflows?.filter((w: any) => !w.active) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Agent Status</h1>
          <p className="text-muted-foreground text-sm mt-1">Live monitoring of all AiMPACT agents and n8n workflows</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { refetchHealth(); toast.info("Refreshing..."); }}>
          Refresh
        </Button>
      </div>

      {/* Connection Status */}
      <Card className={`border-l-4 ${health?.healthy ? "border-l-emerald-500 bg-emerald-500/5" : "border-l-red-500 bg-red-500/5"}`}>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${health?.healthy ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
              <div>
                <p className="font-medium text-sm">{health?.healthy ? "n8n Instance Connected" : "n8n Instance Disconnected"}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {health?.healthy
                    ? `${activeWorkflows.length} active workflows · ${executions?.length ?? 0} recent executions`
                    : "Unable to reach n8n API. Check your connection."}
                </p>
              </div>
            </div>
            {health?.healthy && (
              <div className="text-right">
                <p className="text-xs text-muted-foreground">n8n Version</p>
                <p className="text-sm font-mono">{(health as any).version || "—"}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Workflows" value={activeWorkflows.length} color={GOLD} />
        <StatCard title="Inactive" value={inactiveWorkflows.length} color="#6B7280" />
        <StatCard title="Successful Runs" value={executionStats.success} color="#10B981" />
        <StatCard title="Errors" value={executionStats.error} color="#EF4444" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Execution Chart */}
        <Card className="bg-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Execution Status (Last 50)</CardTitle>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} layout="vertical">
                <XAxis type="number" stroke="#666" fontSize={12} />
                <YAxis type="category" dataKey="name" stroke="#666" fontSize={12} width={60} />
                <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {statusChartData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Agent Role Map */}
        <Card className="bg-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Agent Role Map</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {AGENT_ROLES.map((agent, i) => {
                const matchingWf = workflows?.find((w: any) =>
                  w.name.toLowerCase().includes(agent.name.split(" ")[0].toLowerCase())
                );
                const isActive = matchingWf?.active ?? false;
                return (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-secondary/30">
                    <span className="text-base">{agent.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{agent.name}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-400" : matchingWf ? "bg-yellow-400" : "bg-gray-500"}`} />
                        <span className="text-xs text-muted-foreground">{isActive ? "Active" : matchingWf ? "Inactive" : "Unlinked"}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Live Workflow List */}
      <Card className="bg-card border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            n8n Workflows ({wfLoading ? "..." : workflows?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {wfLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-secondary/30 rounded animate-pulse" />
              ))}
            </div>
          ) : workflows?.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No workflows found in n8n</p>
          ) : (
            <div className="space-y-2">
              {workflows?.map((wf: any) => (
                <div key={wf.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${wf.active ? "bg-emerald-400 animate-pulse" : "bg-gray-500"}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{wf.name}</p>
                      <p className="text-xs text-muted-foreground">ID: {wf.id} · Updated: {new Date(wf.updatedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${wf.active ? "bg-emerald-500/20 text-emerald-400" : "bg-gray-500/20 text-gray-400"}`}>
                    {wf.active ? "Active" : "Inactive"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Executions */}
      <Card className="bg-card border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Recent Executions</CardTitle>
        </CardHeader>
        <CardContent>
          {execLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-10 bg-secondary/30 rounded animate-pulse" />
              ))}
            </div>
          ) : executions?.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No recent executions</p>
          ) : (
            <div className="space-y-1.5">
              {executions?.slice(0, 15).map((exec: any) => (
                <div key={exec.id} className="flex items-center justify-between p-2.5 rounded bg-secondary/20 text-sm">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${
                      exec.status === "success" ? "bg-emerald-400" :
                      exec.status === "error" ? "bg-red-400" :
                      exec.status === "running" ? "bg-cyan-400 animate-pulse" :
                      "bg-yellow-400"
                    }`} />
                    <span className="truncate">{exec.workflowData?.name || `Workflow ${exec.workflowId}`}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-muted-foreground hidden md:block">
                      {exec.startedAt ? new Date(exec.startedAt).toLocaleString() : "—"}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      exec.status === "success" ? "bg-emerald-500/20 text-emerald-400" :
                      exec.status === "error" ? "bg-red-500/20 text-red-400" :
                      exec.status === "running" ? "bg-cyan-500/20 text-cyan-400" :
                      "bg-yellow-500/20 text-yellow-400"
                    }`}>{exec.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, value, color }: { title: string; value: number; color: string }) {
  return (
    <Card className="bg-card border-border/50">
      <CardContent className="pt-4 pb-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold mt-1" style={{ color }}>{value}</p>
      </CardContent>
    </Card>
  );
}
