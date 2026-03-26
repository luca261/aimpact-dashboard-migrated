import { trpc } from "@/lib/trpc";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";

const GOLD = "#FFD700";

const SEVERITY_COLORS: Record<string, { bg: string; color: string; border: string }> = {
  critical: { bg: 'rgba(220,38,38,0.1)', color: '#EF4444', border: 'rgba(220,38,38,0.3)' },
  high: { bg: 'rgba(239,68,68,0.1)', color: '#F87171', border: 'rgba(239,68,68,0.2)' },
  medium: { bg: 'rgba(245,158,11,0.1)', color: '#F59E0B', border: 'rgba(245,158,11,0.2)' },
  low: { bg: 'rgba(107,114,128,0.1)', color: '#9CA3AF', border: 'rgba(107,114,128,0.2)' },
};

export default function ErrorCentre() {
  const utils = trpc.useUtils();
  const { data: errors, isLoading } = trpc.errors.list.useQuery();
  const resolveMutation = trpc.errors.resolve.useMutation({
    onSuccess: () => { utils.errors.list.invalidate(); toast.success("Error resolved"); },
    onError: (e) => toast.error(e.message),
  });

  const [severityFilter, setSeverityFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");

  const filtered = errors?.filter((e: any) => {
    if (severityFilter !== "all" && e.severity !== severityFilter) return false;
    if (sourceFilter !== "all" && e.source !== sourceFilter) return false;
    return true;
  }) || [];

  const unresolved = errors?.filter((e: any) => !e.resolved).length ?? 0;
  const critical = errors?.filter((e: any) => e.severity === "critical" && !e.resolved).length ?? 0;
  const sources = Array.from(new Set(errors?.map((e: any) => e.source).filter(Boolean) || []));

  const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Error Centre</h1>
          <p className="text-sm mt-1" style={{ color: '#8888A8' }}>Real-time error monitoring from n8n and all agents</p>
        </div>
        <div className="flex items-center gap-2">
          {critical > 0 && (
            <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>
              {critical} Critical
            </span>
          )}
          <span className="text-xs px-3 py-1 rounded-full" style={{ background: 'rgba(245,158,11,0.1)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.2)' }}>
            {unresolved} Unresolved
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(["critical", "high", "medium", "low"] as const).map(sev => {
          const count = errors?.filter((e: any) => e.severity === sev && !e.resolved).length ?? 0;
          const sc = SEVERITY_COLORS[sev];
          return (
            <div key={sev} className="glass-panel p-4">
              <p className="text-xs capitalize" style={{ color: '#8888A8' }}>{sev}</p>
              <p className="text-2xl font-bold mt-1" style={{ color: sc.color }}>{count}</p>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-40" style={inputStyle}><SelectValue placeholder="Severity" /></SelectTrigger>
          <SelectContent style={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.06)' }}>
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sourceFilter} onValueChange={setSourceFilter}>
          <SelectTrigger className="w-40" style={inputStyle}><SelectValue placeholder="Source" /></SelectTrigger>
          <SelectContent style={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.06)' }}>
            <SelectItem value="all">All Sources</SelectItem>
            {sources.map(s => <SelectItem key={s as string} value={s as string}>{s as string}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-panel animate-pulse h-20" />)
        ) : filtered.length === 0 ? (
          <div className="glass-panel p-12 text-center">
            <p className="text-sm" style={{ color: '#8888A8' }}>
              {errors?.length === 0 ? "No errors logged. Errors from n8n webhooks will appear here." : "No errors match the current filters."}
            </p>
          </div>
        ) : (
          filtered.map((err: any) => {
            const sc = SEVERITY_COLORS[err.severity] || SEVERITY_COLORS.low;
            return (
              <div key={err.id} className={`glass-panel p-4 ${err.resolved ? "opacity-50" : ""}`} style={{ borderLeft: `3px solid ${sc.color}` }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-medium" style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                        {err.severity}
                      </span>
                      {err.source && (
                        <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.03)', color: '#8888A8' }}>{err.source}</span>
                      )}
                      {err.workflowId && (
                        <span className="text-xs" style={{ color: '#8888A8' }}>WF: {err.workflowId}</span>
                      )}
                      {err.resolved && (
                        <span className="text-xs text-emerald-400">\u2713 Resolved</span>
                      )}
                    </div>
                    <p className="text-sm font-medium mt-2" style={{ color: '#E8E8F0' }}>{err.message}</p>
                    {err.details && (
                      <pre className="text-xs mt-2 p-2 rounded overflow-x-auto max-h-24" style={{ background: 'rgba(255,255,255,0.02)', color: '#8888A8' }}>
                        {typeof err.details === "string" ? err.details : JSON.stringify(err.details, null, 2)}
                      </pre>
                    )}
                    <p className="text-xs mt-2" style={{ color: '#8888A8' }}>{new Date(err.createdAt).toLocaleString()}</p>
                  </div>
                  {!err.resolved && (
                    <button onClick={() => resolveMutation.mutate({ id: err.id })} className="btn-outline-glow rounded-lg px-3 py-1.5 text-xs font-medium shrink-0">
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
