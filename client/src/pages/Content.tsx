import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip } from "recharts";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const STATUS_COLORS: Record<string, { bg: string; color: string; border: string }> = {
  draft: { bg: 'rgba(107,114,128,0.1)', color: '#9CA3AF', border: 'rgba(107,114,128,0.2)' },
  review: { bg: 'rgba(255,215,0,0.1)', color: GOLD, border: 'rgba(255,215,0,0.2)' },
  approved: { bg: 'rgba(16,185,129,0.1)', color: '#10B981', border: 'rgba(16,185,129,0.2)' },
  published: { bg: 'rgba(139,92,246,0.1)', color: '#8B5CF6', border: 'rgba(139,92,246,0.2)' },
};

const pipelineSteps = ["Research", "Draft", "Visuals", "Review", "Publish"];

const aiSuggestions = [
  "Add schema markup for FAQ sections",
  "Strengthen E-E-A-T signals with author byline",
  "Include answer-first summary for AI engines",
  "Add internal links to related content",
  "Optimize heading hierarchy for voice search",
  "Include structured data for how-to content",
];

function ScoreBadge({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
      style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}
    >
      {label}: {score}/100
    </span>
  );
}

export default function Content() {
  const utils = trpc.useUtils();
  const { data: items, isLoading } = trpc.content.list.useQuery();
  const createMutation = trpc.content.create.useMutation({
    onSuccess: () => { utils.content.list.invalidate(); toast.success("Content created"); setCreateOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const scoreMutation = trpc.content.scoreContent.useMutation({
    onSuccess: (data) => { setScores(data); toast.success("Content scored"); },
    onError: (e) => toast.error(e.message),
  });
  const publishMutation = trpc.content.publish.useMutation({
    onSuccess: (data) => {
      utils.content.list.invalidate();
      toast.success(data.n8nTriggered ? "Published and n8n workflow triggered" : "Published (n8n webhook not available)");
    },
    onError: (e) => toast.error(e.message),
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [activeStep, setActiveStep] = useState(1); // 0-indexed pipeline step
  const [editorContent, setEditorContent] = useState("");
  const [editorTitle, setEditorTitle] = useState("");
  const [scores, setScores] = useState<any>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [view, setView] = useState<"pipeline" | "editor">("pipeline");

  const radarData = useMemo(() => {
    if (!scores) return null;
    return [
      { axis: "SEO", value: scores.seo?.score ?? 0, fullMark: 100 },
      { axis: "GEO/AGEO", value: scores.geo?.score ?? 0, fullMark: 100 },
      { axis: "E-E-A-T", value: scores.eeat?.score ?? 0, fullMark: 100 },
      { axis: "Accessibility", value: scores.accessibility?.score ?? 0, fullMark: 100 },
      { axis: "Voice", value: scores.voice?.score ?? 0, fullMark: 100 },
    ];
  }, [scores]);

  const seoScore = scores?.seo?.score ?? 0;
  const aeoScore = scores ? Math.round(((scores.geo?.score ?? 0) + (scores.voice?.score ?? 0)) / 2) : 0;

  const handleScore = useCallback(() => {
    if (editorContent.length < 10) return toast.error("Enter at least 10 characters");
    scoreMutation.mutate({ text: editorContent });
  }, [editorContent, scoreMutation]);

  const handleSelectItem = (item: any) => {
    setSelectedItem(item);
    setEditorTitle(item.title);
    setEditorContent(item.body || "");
    setView("editor");
    // Set scores from item if available
    if (item.seoScore) {
      setScores({
        seo: { score: item.seoScore, findings: "" },
        geo: { score: item.geoScore || 0, findings: "" },
        eeat: { score: item.eeatScore || 0, findings: "" },
        accessibility: { score: item.accessibilityScore || 0, findings: "" },
        voice: { score: item.voiceScore || 0, findings: "" },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Content</h1>
          <p className="text-sm mt-1" style={{ color: '#8888A8' }}>AI-powered content pipeline with multi-axis scoring</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 p-0.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <button
              onClick={() => setView("pipeline")}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-all"
              style={view === "pipeline" ? { background: 'rgba(0,229,255,0.1)', color: CYAN } : { color: '#8888A8' }}
            >
              Pipeline
            </button>
            <button
              onClick={() => setView("editor")}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-all"
              style={view === "editor" ? { background: 'rgba(0,229,255,0.1)', color: CYAN } : { color: '#8888A8' }}
            >
              Editor
            </button>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <button className="btn-magenta rounded-lg px-4 py-2 text-sm font-medium">New Content</button>
            </DialogTrigger>
            <DialogContent style={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.06)' }}>
              <DialogHeader><DialogTitle style={{ color: '#E8E8F0' }}>Create Content</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div>
                  <Label style={{ color: '#8888A8' }}>Title</Label>
                  <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Blog post title" className="mt-1"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' }}
                  />
                </div>
                <div>
                  <Label style={{ color: '#8888A8' }}>Body</Label>
                  <Textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Write your content..." rows={6} className="mt-1"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' }}
                  />
                </div>
                <button onClick={() => { if (!title.trim()) return toast.error("Title required"); createMutation.mutate({ title, body }); }} disabled={createMutation.isPending} className="w-full btn-magenta rounded-lg py-2.5 text-sm font-medium">
                  {createMutation.isPending ? "Creating..." : "Create"}
                </button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {view === "pipeline" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {(["draft", "review", "approved", "published"] as const).map(status => {
              const filtered = items?.filter((i: any) => i.status === status) || [];
              const sc = STATUS_COLORS[status];
              return (
                <div key={status}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: sc.color }} />
                    <span className="text-sm font-medium capitalize" style={{ color: '#E8E8F0' }}>{status}</span>
                    <span className="text-xs" style={{ color: '#8888A8' }}>({filtered.length})</span>
                  </div>
                  <div className="space-y-2">
                    {filtered.map((item: any) => (
                      <div key={item.id}
                        className="p-3 rounded-lg cursor-pointer transition-all hover:border-opacity-50"
                        style={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.06)' }}
                        onClick={() => handleSelectItem(item)}
                      >
                        <p className="text-sm font-medium truncate" style={{ color: '#E8E8F0' }}>{item.title}</p>
                        <p className="text-xs mt-1" style={{ color: '#8888A8' }}>{item.contentType || "article"}</p>
                        {item.seoScore && (
                          <div className="flex gap-2 mt-2">
                            <ScoreBadge label="SEO" score={item.seoScore} color={CYAN} />
                            {item.geoScore && <ScoreBadge label="GEO" score={item.geoScore} color={MAGENTA} />}
                          </div>
                        )}
                      </div>
                    ))}
                    {filtered.length === 0 && (
                      <div className="text-xs text-center py-6 rounded-lg" style={{ color: '#8888A8', border: '1px dashed rgba(255,255,255,0.08)' }}>
                        No items
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === "editor" && (
        <div className="space-y-4">
          {/* 5-Step Pipeline Bar */}
          <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
            {pipelineSteps.map((step, i) => (
              <button
                key={step}
                onClick={() => setActiveStep(i)}
                className="flex-1 px-3 py-2 rounded-md text-xs font-medium transition-all"
                style={activeStep === i
                  ? { background: 'rgba(0,229,255,0.1)', color: CYAN, boxShadow: '0 0 10px rgba(0,229,255,0.1)' }
                  : { color: '#8888A8' }
                }
              >
                {step}
              </button>
            ))}
          </div>

          <div className="flex gap-4">
            {/* Editor Panel */}
            <div className="flex-1 space-y-3">
              <input
                type="text"
                value={editorTitle}
                onChange={e => setEditorTitle(e.target.value)}
                placeholder="Content title..."
                className="w-full rounded-lg px-4 py-3 text-lg font-semibold focus:outline-none"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', color: '#E8E8F0' }}
              />

              {/* Inline Score Badges */}
              {scores && (
                <div className="flex items-center gap-2">
                  <ScoreBadge label="SEO Score" score={seoScore} color="#10B981" />
                  <ScoreBadge label="AEO Score" score={aeoScore} color={CYAN} />
                </div>
              )}

              <textarea
                value={editorContent}
                onChange={e => setEditorContent(e.target.value)}
                placeholder="Write your content here..."
                rows={16}
                className="w-full rounded-lg px-4 py-3 text-sm leading-relaxed focus:outline-none resize-none"
                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', color: '#E8E8F0' }}
              />

              <div className="flex items-center gap-2">
                <button onClick={handleScore} disabled={scoreMutation.isPending} className="btn-magenta rounded-lg px-4 py-2 text-sm font-medium">
                  {scoreMutation.isPending ? "Scoring..." : "Score Content"}
                </button>
                {selectedItem && selectedItem.status !== "published" && (
                  <button
                    onClick={() => publishMutation.mutate({ id: selectedItem.id, title: editorTitle, body: editorContent })}
                    disabled={publishMutation.isPending}
                    className="btn-cyan rounded-lg px-4 py-2 text-sm font-medium"
                  >
                    {publishMutation.isPending ? "Publishing..." : "Publish"}
                  </button>
                )}
              </div>
            </div>

            {/* Content Intelligence Sidebar */}
            {showSidebar && (
              <div className="w-72 shrink-0 space-y-4">
                {/* AI Suggestions */}
                <div className="glass-panel p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>AI Suggestions</h4>
                    <button onClick={() => setShowSidebar(false)} className="text-xs" style={{ color: '#8888A8' }}>&times;</button>
                  </div>
                  <div className="space-y-2">
                    {aiSuggestions.map((suggestion, i) => (
                      <div key={i} className="p-2.5 rounded-lg text-xs cursor-pointer transition-all hover:border-opacity-40"
                        style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', color: '#C8C8D8' }}
                      >
                        {suggestion}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Score Radar */}
                {radarData && (
                  <div className="glass-panel p-4">
                    <h4 className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: '#8888A8' }}>Content Intelligence</h4>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                          <PolarGrid stroke="rgba(255,255,255,0.06)" />
                          <PolarAngleAxis dataKey="axis" tick={{ fill: "#8888A8", fontSize: 10 }} />
                          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                          <Radar name="Score" dataKey="value" stroke={CYAN} fill={CYAN} fillOpacity={0.15} strokeWidth={2} />
                          <Tooltip contentStyle={{ background: '#0F1629', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                    {/* Score Bars */}
                    <div className="space-y-2 mt-3">
                      {Object.entries(scores || {}).filter(([k]) => ["seo", "geo", "eeat", "accessibility", "voice"].includes(k)).map(([key, val]: [string, any]) => (
                        <div key={key} className="flex items-center justify-between text-xs">
                          <span className="capitalize" style={{ color: '#8888A8' }}>{key === "eeat" ? "E-E-A-T" : key === "geo" ? "GEO" : key}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                              <div className="h-full rounded-full" style={{ width: `${val.score}%`, background: val.score >= 70 ? "#10B981" : val.score >= 40 ? GOLD : "#EF4444" }} />
                            </div>
                            <span className="font-mono w-6 text-right" style={{ color: '#E8E8F0' }}>{val.score}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Findings */}
                {scores && (
                  <div className="glass-panel p-4">
                    <h4 className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: '#8888A8' }}>Findings</h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {Object.entries(scores).filter(([k]) => ["seo", "geo", "eeat", "accessibility", "voice"].includes(k)).map(([key, val]: [string, any]) => (
                        val.findings && (
                          <div key={key} className="text-xs p-2 rounded" style={{ background: 'rgba(255,255,255,0.02)', color: '#8888A8' }}>
                            <span className="font-medium capitalize" style={{ color: '#C8C8D8' }}>{key === "eeat" ? "E-E-A-T" : key}: </span>
                            {val.findings}
                          </div>
                        )
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {!showSidebar && (
              <button
                onClick={() => setShowSidebar(true)}
                className="btn-outline-glow rounded-lg px-2 py-2 text-xs self-start"
              >
                Show Sidebar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
