import { trpc } from "@/lib/trpc";
import { useMemo } from "react";
import { toast } from "sonner";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const AGENT_ROLES = [
  { name: "Discover Agent", desc: "Market research & opportunity mapping", icon: "\uD83D\uDD0D" },
  { name: "Analyse Agent", desc: "Data processing & keyword research", icon: "\uD83D\uDCCA" },
  { name: "Create Agent", desc: "AI content generation", icon: "\u270D\uFE0F" },
  { name: "Optimise Agent", desc: "SEO/GEO scoring & enhancement", icon: "\u26A1" },
  { name: "Publish Agent", desc: "Multi-channel distribution", icon: "\uD83D\uDE80" },
  { name: "Measure Agent", desc: "Analytics & conversion tracking", icon: "\uD83D\uDCC8" },
  { name: "Learn Agent", desc: "AI-driven insights & feedback", icon: "\uD83E\uDDE0" },
  { name: "Loop Agent", desc: "Continuous improvement orchestrator", icon: "\uD83D\uDD04" },
];

export default function AgentStatus() {
  const { data: health, refetch: refetchHealth } = trpc.n8n.health.useQuery();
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
          <p className="text-sm mt-1" style={{ color: '#8888A8' }}>Live monitoring of all AiMPACT agents and n8n workflows</p>
        </div>
        <button onClick={() => { refetchHealth(); toast.info("Refreshing..."); }} className="btn-outline-glow rounded-lg px-4 py-2 text-sm font-medium">
          Refresh
        </button>
      </div>

      {/* Connection Status */}
      <div className="glass-panel p-4" style={{ borderLeft: `3px solid ${health?.healthy ? '#10B981' : '#EF4444'}` }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${health?.healthy ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
            <div>
              <p className="font-medium text-sm" style={{ color: '#E8E8F0' }}>{health?.healthy ? "n8n Instance Connected" : "n8n Instance Disconnected"}</p>
              <p className="text-xs mt-0.5" style={{ color: '#8888A8' }}>
                {health?.healthy
                  ? `${activeWorkflows.length} active workflows \u00b7 ${executions?.length ?? 0} recent executions`
                  : "Unable to reach n8n API. Check your connection."}
              </p>
            </div>
          </div>
          {health?.healthy && (
            <div className="text-right">
              <p className="text-xs" style={{ color: '#8888A8' }}>n8n Version</p>
              <p className="text-sm font-mono" style={{ color: '#E8E8F0' }}>{(health as any).version || "\u2014"}</p>
            </div>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Active Workflows", value: activeWorkflows.length, color: GOLD },
          { title: "Inactive", value: inactiveWorkflows.length, color: "#6B7280" },
          { title: "Successful Runs", value: executionStats.success, color: "#10B981" },
          { title: "Errors", value: executionStats.error, color: "#EF4444" },
        ].map(s => (
          <div key={s.title} className="glass-panel p-4">
            <p className="text-xs uppercase tracking-wider" style={{ color: '#8888A8' }}>{s.title}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-5">
          <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Execution Status (Last 50)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} layout="vertical">
                <XAxis type="number" stroke="#555" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" stroke="#555" fontSize={12} width={60} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#0F1629', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {statusChartData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-5">
          <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Agent Role Map</h3>
          <div className="grid grid-cols-2 gap-2">
            {AGENT_ROLES.map((agent, i) => {
              const matchingWf = workflows?.find((w: any) =>
                w.name.toLowerCase().includes(agent.name.split(" ")[0].toLowerCase())
              );
              const isActive = matchingWf?.active ?? false;
              return (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <span className="text-base">{agent.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: '#E8E8F0' }}>{agent.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-400" : matchingWf ? "bg-yellow-400" : "bg-gray-500"}`} />
                      <span className="text-xs" style={{ color: '#8888A8' }}>{isActive ? "Active" : matchingWf ? "Inactive" : "Unlinked"}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Workflow List */}
      <div className="glass-panel p-5">
        <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>
          n8n Workflows ({wfLoading ? "..." : workflows?.length ?? 0})
        </h3>
        {wfLoading ? (
          <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-12 rounded animate-pulse" style={{ background: 'rgba(255,255,255,0.02)' }} />)}</div>
        ) : workflows?.length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: '#8888A8' }}>No workflows found in n8n</p>
        ) : (
          <div className="space-y-2">
            {workflows?.map((wf: any) => (
              <div key={wf.id} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${wf.active ? "bg-emerald-400 animate-pulse" : "bg-gray-500"}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: '#E8E8F0' }}>{wf.name}</p>
                    <p className="text-xs" style={{ color: '#8888A8' }}>ID: {wf.id} \u00b7 Updated: {new Date(wf.updatedAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${wf.active ? "badge-emerald" : ""}`}
                  style={!wf.active ? { background: 'rgba(107,114,128,0.1)', color: '#9CA3AF', border: '1px solid rgba(107,114,128,0.2)' } : {}}
                >
                  {wf.active ? "Active" : "Inactive"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Executions */}
      <div className="glass-panel p-5">
        <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Recent Executions</h3>
        {execLoading ? (
          <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-10 rounded animate-pulse" style={{ background: 'rgba(255,255,255,0.02)' }} />)}</div>
        ) : executions?.length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: '#8888A8' }}>No recent executions</p>
        ) : (
          <div className="space-y-1.5">
            {executions?.slice(0, 15).map((exec: any) => (
              <div key={exec.id} className="flex items-center justify-between p-2.5 rounded text-sm" style={{ background: 'rgba(255,255,255,0.015)' }}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${
                    exec.status === "success" ? "bg-emerald-400" :
                    exec.status === "error" ? "bg-red-400" :
                    exec.status === "running" ? "bg-cyan-400 animate-pulse" :
                    "bg-yellow-400"
                  }`} />
                  <span className="truncate" style={{ color: '#E8E8F0' }}>{exec.workflowData?.name || `Workflow ${exec.workflowId}`}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs hidden md:block" style={{ color: '#8888A8' }}>
                    {exec.startedAt ? new Date(exec.startedAt).toLocaleString() : "\u2014"}
                  </span>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                    exec.status === "success" ? "badge-emerald" :
                    exec.status === "error" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                    exec.status === "running" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" :
                    "badge-gold"
                  }`}>{exec.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
