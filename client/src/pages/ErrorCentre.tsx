import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const SEVERITY_COLORS: Record<string, string> = {
  low: "#6B7280",
  medium: "#F59E0B",
  high: "#EF4444",
  critical: "#DC2626",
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Error Centre</h1>
          <p className="text-muted-foreground text-sm mt-1">Real-time error monitoring from n8n and all agents</p>
        </div>
        <div className="flex items-center gap-2">
          {critical > 0 && (
            <span className="text-xs px-3 py-1 rounded-full bg-red-500/20 text-red-400 font-medium">
              {critical} Critical
            </span>
          )}
          <span className="text-xs px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-400">
            {unresolved} Unresolved
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(["critical", "high", "medium", "low"] as const).map(sev => {
          const count = errors?.filter((e: any) => e.severity === sev && !e.resolved).length ?? 0;
          return (
            <Card key={sev} className="bg-card border-border/50">
              <CardContent className="pt-4 pb-3">
                <p className="text-xs text-muted-foreground capitalize">{sev}</p>
                <p className="text-2xl font-bold mt-1" style={{ color: SEVERITY_COLORS[sev] }}>{count}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Severity" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sourceFilter} onValueChange={setSourceFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Source" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            {sources.map(s => <SelectItem key={s as string} value={s as string}>{s as string}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Error List */}
      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="bg-card border-border/50 animate-pulse"><CardContent className="h-20" /></Card>
          ))
        ) : filtered.length === 0 ? (
          <Card className="bg-card border-border/50">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground text-sm">
                {errors?.length === 0 ? "No errors logged. Errors from n8n webhooks will appear here." : "No errors match the current filters."}
              </p>
            </CardContent>
          </Card>
        ) : (
          filtered.map((err: any) => (
            <Card key={err.id} className={`bg-card border-border/50 ${err.resolved ? "opacity-50" : ""}`} style={{ borderLeftWidth: 3, borderLeftColor: SEVERITY_COLORS[err.severity] }}>
              <CardContent className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: `${SEVERITY_COLORS[err.severity]}20`, color: SEVERITY_COLORS[err.severity] }}>
                        {err.severity}
                      </span>
                      {err.source && (
                        <span className="text-xs text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded">{err.source}</span>
                      )}
                      {err.workflowId && (
                        <span className="text-xs text-muted-foreground">WF: {err.workflowId}</span>
                      )}
                      {err.resolved && (
                        <span className="text-xs text-emerald-400">✓ Resolved</span>
                      )}
                    </div>
                    <p className="text-sm font-medium mt-2">{err.message}</p>
                    {err.details && (
                      <pre className="text-xs text-muted-foreground mt-2 bg-secondary/30 p-2 rounded overflow-x-auto max-h-24">
                        {typeof err.details === "string" ? err.details : JSON.stringify(err.details, null, 2)}
                      </pre>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">{new Date(err.createdAt).toLocaleString()}</p>
                  </div>
                  {!err.resolved && (
                    <Button size="sm" variant="outline" className="text-xs shrink-0" onClick={() => resolveMutation.mutate({ id: err.id })}>
                      Resolve
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
