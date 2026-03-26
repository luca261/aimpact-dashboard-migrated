import { trpc } from "@/lib/trpc";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip } from "recharts";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const DIM_LABELS: Record<string, string> = {
  seo: "SEO Readiness",
  geo: "GEO/AGEO Readiness",
  eeat: "E-E-A-T Signals",
  accessibility: "Accessibility",
  voice: "Voice Search",
};

export default function GeoChecker() {
  const { data: history } = trpc.geoChecker.history.useQuery();
  const analyzeMutation = trpc.geoChecker.analyze.useMutation({
    onSuccess: (data) => { setResult(data); toast.success("Analysis complete"); },
    onError: (e) => toast.error(e.message),
  });

  const [activeTab, setActiveTab] = useState<"analyze" | "history">("analyze");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<any>(null);

  const radarData = useMemo(() => {
    if (!result?.dimensions) return null;
    const d = result.dimensions;
    return [
      { axis: "SEO", value: d.seo.score, fullMark: 100 },
      { axis: "GEO/AGEO", value: d.geo.score, fullMark: 100 },
      { axis: "E-E-A-T", value: d.eeat.score, fullMark: 100 },
      { axis: "Accessibility", value: d.accessibility.score, fullMark: 100 },
      { axis: "Voice", value: d.voice.score, fullMark: 100 },
    ];
  }, [result]);

  const handleAnalyze = () => {
    if (text.length < 10) return toast.error("Enter at least 10 characters of content");
    analyzeMutation.mutate({ text, url: url || undefined });
  };

  const getScoreColor = (score: number) => score >= 70 ? "#10B981" : score >= 40 ? "#F59E0B" : "#EF4444";
  const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>GEO/AGEO Readiness Checker</h1>
        <p className="text-sm mt-1" style={{ color: '#8888A8' }}>AI-powered content analysis against GEO criteria</p>
      </div>

      <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
        {[
          { key: "analyze" as const, label: "Analyze" },
          { key: "history" as const, label: `History (${history?.length ?? 0})` },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className="flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all"
            style={activeTab === tab.key ? { background: 'rgba(0,229,255,0.1)', color: CYAN } : { color: '#8888A8' }}
          >{tab.label}</button>
        ))}
      </div>

      {activeTab === "analyze" && (
        <div className="space-y-6">
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>Content Input</h3>
            <div>
              <Label style={{ color: '#8888A8' }}>Content Text</Label>
              <Textarea value={text} onChange={e => setText(e.target.value)}
                placeholder="Paste your content here for GEO/AGEO readiness analysis..."
                rows={8} className="mt-1 text-sm" style={inputStyle}
              />
              <p className="text-xs mt-1" style={{ color: '#8888A8' }}>{text.length} characters</p>
            </div>
            <div>
              <Label style={{ color: '#8888A8' }}>Source URL (optional)</Label>
              <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com/page" className="mt-1" style={inputStyle} />
            </div>
            <button onClick={handleAnalyze} disabled={analyzeMutation.isPending} className="w-full btn-magenta rounded-lg py-3 text-sm font-medium">
              {analyzeMutation.isPending ? "Analyzing with AI..." : "Analyze Content"}
            </button>
          </div>

          {result && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-panel p-5">
                  <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Overall Score</h3>
                  <div className="flex items-center gap-6 mb-4">
                    <div className="relative w-28 h-28">
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                        <circle cx="50" cy="50" r="42" fill="none" stroke={getScoreColor(result.overallScore)} strokeWidth="8" strokeDasharray={`${result.overallScore * 2.64} 264`} strokeLinecap="round" />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-bold" style={{ color: getScoreColor(result.overallScore) }}>{result.overallScore}</span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm" style={{ color: '#E8E8F0' }}>{result.overallAssessment}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {result.dimensions && Object.entries(result.dimensions).map(([key, val]: [string, any]) => (
                      <div key={key}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium" style={{ color: '#E8E8F0' }}>{DIM_LABELS[key] || key}</span>
                          <span className="text-xs font-mono" style={{ color: getScoreColor(val.score) }}>{val.score}/100</span>
                        </div>
                        <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${val.score}%`, background: getScoreColor(val.score) }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel p-5">
                  <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Readiness Radar</h3>
                  {radarData && (
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                          <PolarGrid stroke="rgba(255,255,255,0.06)" />
                          <PolarAngleAxis dataKey="axis" tick={{ fill: "#ccc", fontSize: 11 }} />
                          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#666", fontSize: 10 }} />
                          <Radar name="Score" dataKey="value" stroke={CYAN} fill={CYAN} fillOpacity={0.15} strokeWidth={2} dot={{ fill: CYAN, r: 4 }} />
                          <Tooltip contentStyle={{ background: '#0F1629', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {result.dimensions && Object.entries(result.dimensions).map(([key, val]: [string, any]) => (
                  <div key={key} className="glass-panel p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium" style={{ color: '#E8E8F0' }}>{DIM_LABELS[key] || key}</h4>
                      <span className="text-lg font-bold" style={{ color: getScoreColor(val.score) }}>{val.score}</span>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-1" style={{ color: '#8888A8' }}>Findings</p>
                      <ul className="space-y-1">
                        {val.findings?.map((f: string, i: number) => (
                          <li key={i} className="text-xs pl-2" style={{ borderLeft: `2px solid ${CYAN}`, color: '#E8E8F0' }}>{f}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-1" style={{ color: '#8888A8' }}>Recommendations</p>
                      <ul className="space-y-1">
                        {val.recommendations?.map((r: string, i: number) => (
                          <li key={i} className="text-xs pl-2" style={{ borderLeft: `2px solid ${MAGENTA}`, color: '#E8E8F0' }}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              {result.priorityActions?.length > 0 && (
                <div className="glass-panel p-5">
                  <h3 className="text-sm font-medium mb-4" style={{ color: GOLD }}>Priority Actions</h3>
                  <div className="space-y-2">
                    {result.priorityActions.map((action: string, i: number) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                        <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                          style={{ background: 'rgba(255,215,0,0.1)', color: GOLD }}
                        >{i + 1}</span>
                        <p className="text-sm" style={{ color: '#E8E8F0' }}>{action}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activeTab === "history" && (
        <div className="space-y-3">
          {history?.length === 0 ? (
            <div className="glass-panel p-12 text-center">
              <p className="text-sm" style={{ color: '#8888A8' }}>No analyses yet. Run your first GEO/AGEO check above.</p>
            </div>
          ) : (
            history?.map((a: any) => (
              <div key={a.id} className="glass-panel p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: '#E8E8F0' }}>{a.inputUrl || "Pasted content"}</p>
                    <p className="text-xs mt-1" style={{ color: '#8888A8' }}>{new Date(a.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className="text-lg font-bold" style={{ color: getScoreColor(a.overallScore ?? 0) }}>
                    {a.overallScore ?? "-"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
