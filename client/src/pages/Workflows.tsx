import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useMemo, useRef, useEffect } from "react";
import { toast } from "sonner";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const WORKFLOW_STEPS = [
  { id: 1, name: "Discover", desc: "Market research, competitor analysis, opportunity mapping", color: GOLD },
  { id: 2, name: "Analyse", desc: "Data processing, keyword research, audience segmentation", color: CYAN },
  { id: 3, name: "Create", desc: "AI-assisted content creation, ad copy, creative assets", color: MAGENTA },
  { id: 4, name: "Optimise", desc: "SEO/GEO scoring, E-E-A-T enhancement, accessibility checks", color: "#8B5CF6" },
  { id: 5, name: "Publish", desc: "Multi-channel distribution, scheduling, platform adaptation", color: "#10B981" },
  { id: 6, name: "Measure", desc: "Analytics collection, conversion tracking, ROI calculation", color: "#F59E0B" },
  { id: 7, name: "Learn", desc: "AI-driven insights, pattern recognition, performance feedback", color: "#EC4899" },
  { id: 8, name: "Loop", desc: "Continuous improvement, strategy refinement, re-engagement", color: "#06B6D4" },
];

function MasterWorkflowVis() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const radius = Math.min(cx, cy) - 60;

    // Clear
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Draw connecting arcs
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Draw directional arrows between steps
    WORKFLOW_STEPS.forEach((step, i) => {
      const angle = (i / WORKFLOW_STEPS.length) * Math.PI * 2 - Math.PI / 2;
      const nextAngle = ((i + 1) / WORKFLOW_STEPS.length) * Math.PI * 2 - Math.PI / 2;
      const midAngle = (angle + nextAngle) / 2;

      const arrowX = cx + Math.cos(midAngle) * (radius + 2);
      const arrowY = cy + Math.sin(midAngle) * (radius + 2);

      ctx.save();
      ctx.translate(arrowX, arrowY);
      ctx.rotate(midAngle + Math.PI / 2);
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(4, 3);
      ctx.lineTo(-4, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }, []);

  return (
    <div className="relative">
      <canvas ref={canvasRef} className="w-full" style={{ height: 420 }} />
      <div className="absolute inset-0" style={{ height: 420 }}>
        {WORKFLOW_STEPS.map((step, i) => {
          const angle = (i / WORKFLOW_STEPS.length) * Math.PI * 2 - Math.PI / 2;
          const radius = 38; // percentage
          const x = 50 + Math.cos(angle) * radius;
          const y = 50 + Math.sin(angle) * radius;
          const isActive = activeStep === i || hoveredStep === i;

          return (
            <button
              key={step.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200 focus:outline-none"
              style={{ left: `${x}%`, top: `${y}%` }}
              onMouseEnter={() => setHoveredStep(i)}
              onMouseLeave={() => setHoveredStep(null)}
              onClick={() => setActiveStep(activeStep === i ? null : i)}
            >
              <div
                className="rounded-xl p-3 text-center transition-all duration-200"
                style={{
                  background: isActive ? `${step.color}25` : "rgba(30,30,50,0.8)",
                  border: `2px solid ${isActive ? step.color : "rgba(255,255,255,0.1)"}`,
                  boxShadow: isActive ? `0 0 20px ${step.color}30` : "none",
                  minWidth: 90,
                }}
              >
                <p className="text-xs font-bold" style={{ color: step.color }}>{step.id}</p>
                <p className="text-sm font-semibold mt-0.5" style={{ color: isActive ? step.color : "#e0e0e0" }}>{step.name}</p>
              </div>
            </button>
          );
        })}

        {/* Center label */}
        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
          <p className="text-lg font-bold" style={{ color: GOLD }}>AiMPACT</p>
          <p className="text-xs text-muted-foreground">8-Step Cycle</p>
        </div>
      </div>

      {/* Step detail */}
      {(activeStep !== null || hoveredStep !== null) && (
        <div className="mt-4 p-4 rounded-lg bg-secondary/30 border border-border/30">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-3 h-3 rounded-full" style={{ background: WORKFLOW_STEPS[activeStep ?? hoveredStep!].color }} />
            <span className="font-medium">{WORKFLOW_STEPS[activeStep ?? hoveredStep!].name}</span>
          </div>
          <p className="text-sm text-muted-foreground">{WORKFLOW_STEPS[activeStep ?? hoveredStep!].desc}</p>
        </div>
      )}
    </div>
  );
}

export default function Workflows() {
  const { data: workflows, isLoading: wfLoading } = trpc.n8n.workflows.useQuery();
  const { data: executions } = trpc.n8n.executions.useQuery({ limit: 20 });
  const { data: health } = trpc.n8n.health.useQuery();
  const activateMutation = trpc.n8n.activate.useMutation({
    onSuccess: () => toast.success("Workflow activated"),
    onError: (e) => toast.error(e.message),
  });
  const deactivateMutation = trpc.n8n.deactivate.useMutation({
    onSuccess: () => toast.success("Workflow deactivated"),
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Workflows</h1>
          <p className="text-muted-foreground text-sm mt-1">Master pipeline and n8n workflow management</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${health?.healthy ? "bg-emerald-400" : "bg-red-400"}`} />
          <span className="text-xs text-muted-foreground">{health?.healthy ? "n8n Connected" : "n8n Disconnected"}</span>
        </div>
      </div>

      <Tabs defaultValue="master">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="master">Master Pipeline</TabsTrigger>
          <TabsTrigger value="n8n">n8n Workflows ({workflows?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="executions">Executions</TabsTrigger>
        </TabsList>

        <TabsContent value="master" className="mt-4">
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">AiMPACT 8-Step Cyclical Workflow</CardTitle>
            </CardHeader>
            <CardContent>
              <MasterWorkflowVis />
            </CardContent>
          </Card>

          {/* Step cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
            {WORKFLOW_STEPS.map(step => (
              <Card key={step.id} className="bg-card border-border/50 card-glow">
                <CardContent className="py-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: `${step.color}20`, color: step.color }}>
                      {step.id}
                    </span>
                    <span className="font-medium text-sm">{step.name}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{step.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="n8n" className="mt-4 space-y-3">
          {wfLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="bg-card border-border/50 animate-pulse"><CardContent className="h-16" /></Card>
            ))
          ) : workflows?.length === 0 ? (
            <Card className="bg-card border-border/50">
              <CardContent className="py-12 text-center text-muted-foreground text-sm">
                No workflows found in n8n. Create workflows in your n8n instance to see them here.
              </CardContent>
            </Card>
          ) : (
            workflows?.map((wf: any) => (
              <Card key={wf.id} className="bg-card border-border/50">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <h3 className="font-medium text-sm truncate">{wf.name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${wf.active ? "bg-emerald-500/20 text-emerald-400" : "bg-gray-500/20 text-gray-400"}`}>
                          {wf.active ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                        <span>ID: {wf.id}</span>
                        <span>Updated: {new Date(wf.updatedAt).toLocaleDateString()}</span>
                        {wf.tags?.length > 0 && <span>Tags: {wf.tags.map((t: any) => t.name).join(", ")}</span>}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      onClick={() => wf.active ? deactivateMutation.mutate({ id: wf.id }) : activateMutation.mutate({ id: wf.id })}
                    >
                      {wf.active ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="executions" className="mt-4 space-y-3">
          {executions?.length === 0 ? (
            <Card className="bg-card border-border/50">
              <CardContent className="py-12 text-center text-muted-foreground text-sm">
                No recent executions
              </CardContent>
            </Card>
          ) : (
            executions?.map((exec: any) => (
              <Card key={exec.id} className="bg-card border-border/50">
                <CardContent className="py-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${
                        exec.status === "success" ? "bg-emerald-400" :
                        exec.status === "error" ? "bg-red-400" :
                        "bg-yellow-400"
                      }`} />
                      <span className="truncate">{exec.workflowData?.name || `Workflow ${exec.workflowId}`}</span>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="text-xs text-muted-foreground">{exec.startedAt ? new Date(exec.startedAt).toLocaleString() : "-"}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        exec.status === "success" ? "bg-emerald-500/20 text-emerald-400" :
                        exec.status === "error" ? "bg-red-500/20 text-red-400" :
                        "bg-yellow-500/20 text-yellow-400"
                      }`}>{exec.status}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
