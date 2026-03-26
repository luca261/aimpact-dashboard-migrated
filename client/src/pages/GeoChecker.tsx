import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>GEO/AGEO Readiness Checker</h1>
        <p className="text-muted-foreground text-sm mt-1">AI-powered content analysis against GEO criteria</p>
      </div>

      <Tabs defaultValue="analyze">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="analyze">Analyze</TabsTrigger>
          <TabsTrigger value="history">History ({history?.length ?? 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="analyze" className="mt-4 space-y-6">
          {/* Input Section */}
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Content Input</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Content Text</Label>
                <Textarea
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Paste your content here for GEO/AGEO readiness analysis. The AI will score it across 5 dimensions: SEO, GEO/AGEO, E-E-A-T, Accessibility, and Voice Search readiness..."
                  rows={8}
                  className="mt-1 text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">{text.length} characters</p>
              </div>
              <div>
                <Label>Source URL (optional)</Label>
                <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com/page" className="mt-1" />
              </div>
              <Button onClick={handleAnalyze} disabled={analyzeMutation.isPending} className="w-full btn-magenta" size="lg">
                {analyzeMutation.isPending ? "Analyzing with AI..." : "Analyze Content"}
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          {result && (
            <>
              {/* Overall Score + Radar */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-card border-border/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Overall Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-6 mb-4">
                      <div className="relative w-28 h-28">
                        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                          <circle cx="50" cy="50" r="42" fill="none" stroke="#333" strokeWidth="8" />
                          <circle cx="50" cy="50" r="42" fill="none" stroke={getScoreColor(result.overallScore)} strokeWidth="8" strokeDasharray={`${result.overallScore * 2.64} 264`} strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-2xl font-bold" style={{ color: getScoreColor(result.overallScore) }}>{result.overallScore}</span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-foreground">{result.overallAssessment}</p>
                      </div>
                    </div>

                    {/* Dimension bars */}
                    <div className="space-y-3">
                      {result.dimensions && Object.entries(result.dimensions).map(([key, val]: [string, any]) => (
                        <div key={key}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium">{DIM_LABELS[key] || key}</span>
                            <span className="text-xs font-mono" style={{ color: getScoreColor(val.score) }}>{val.score}/100</span>
                          </div>
                          <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${val.score}%`, background: getScoreColor(val.score) }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Readiness Radar</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {radarData && (
                      <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                            <PolarGrid stroke="#333" />
                            <PolarAngleAxis dataKey="axis" tick={{ fill: "#ccc", fontSize: 11 }} />
                            <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#666", fontSize: 10 }} />
                            <Radar name="Score" dataKey="value" stroke={CYAN} fill={CYAN} fillOpacity={0.2} strokeWidth={2} dot={{ fill: CYAN, r: 4 }} />
                            <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Dimension Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {result.dimensions && Object.entries(result.dimensions).map(([key, val]: [string, any]) => (
                  <Card key={key} className="bg-card border-border/50">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm">{DIM_LABELS[key] || key}</CardTitle>
                        <span className="text-lg font-bold" style={{ color: getScoreColor(val.score) }}>{val.score}</span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Findings</p>
                        <ul className="space-y-1">
                          {val.findings?.map((f: string, i: number) => (
                            <li key={i} className="text-xs text-foreground/80 pl-2 border-l-2" style={{ borderColor: CYAN }}>{f}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Recommendations</p>
                        <ul className="space-y-1">
                          {val.recommendations?.map((r: string, i: number) => (
                            <li key={i} className="text-xs text-foreground/80 pl-2 border-l-2" style={{ borderColor: MAGENTA }}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Priority Actions */}
              {result.priorityActions?.length > 0 && (
                <Card className="bg-card border-border/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium" style={{ color: GOLD }}>Priority Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {result.priorityActions.map((action: string, i: number) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                          <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: `${GOLD}20`, color: GOLD }}>
                            {i + 1}
                          </span>
                          <p className="text-sm">{action}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <div className="space-y-3">
            {history?.length === 0 ? (
              <Card className="bg-card border-border/50">
                <CardContent className="py-12 text-center text-muted-foreground text-sm">
                  No analyses yet. Run your first GEO/AGEO check above.
                </CardContent>
              </Card>
            ) : (
              history?.map((a: any) => (
                <Card key={a.id} className="bg-card border-border/50">
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{a.inputUrl || "Pasted content"}</p>
                        <p className="text-xs text-muted-foreground mt-1">{new Date(a.createdAt).toLocaleDateString()}</p>
                      </div>
                      <span className="text-lg font-bold" style={{ color: getScoreColor(a.overallScore ?? 0) }}>
                        {a.overallScore ?? "-"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
