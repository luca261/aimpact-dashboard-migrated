import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip } from "recharts";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const STATUS_COLORS: Record<string, string> = {
  draft: "#6B7280",
  review: "#F59E0B",
  approved: "#10B981",
  published: "#8B5CF6",
};

export default function Content() {
  const utils = trpc.useUtils();
  const { data: items, isLoading } = trpc.content.list.useQuery();
  const createMutation = trpc.content.create.useMutation({
    onSuccess: () => { utils.content.list.invalidate(); toast.success("Content created"); setCreateOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const scoreMutation = trpc.content.scoreContent.useMutation({
    onSuccess: (data) => { setRadarScores(data); toast.success("Content scored"); },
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
  const [scoreText, setScoreText] = useState("");
  const [radarScores, setRadarScores] = useState<any>(null);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const radarData = useMemo(() => {
    const scores = radarScores || selectedItem;
    if (!scores) return null;
    return [
      { axis: "SEO", value: scores.seo?.score ?? scores.seoScore ?? 0, fullMark: 100 },
      { axis: "GEO/AGEO", value: scores.geo?.score ?? scores.geoScore ?? 0, fullMark: 100 },
      { axis: "E-E-A-T", value: scores.eeat?.score ?? scores.eeatScore ?? 0, fullMark: 100 },
      { axis: "Accessibility", value: scores.accessibility?.score ?? scores.accessibilityScore ?? 0, fullMark: 100 },
      { axis: "Voice", value: scores.voice?.score ?? scores.voiceScore ?? 0, fullMark: 100 },
    ];
  }, [radarScores, selectedItem]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Content</h1>
          <p className="text-muted-foreground text-sm mt-1">AI-powered content pipeline with multi-axis scoring</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button className="btn-magenta">New Content</Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border max-w-lg">
            <DialogHeader><DialogTitle>Create Content</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div><Label>Title</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Blog post title" className="mt-1" /></div>
              <div><Label>Body</Label><Textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Write your content..." rows={6} className="mt-1" /></div>
              <Button onClick={() => { if (!title.trim()) return toast.error("Title required"); createMutation.mutate({ title, body }); }} disabled={createMutation.isPending} className="w-full btn-magenta">
                {createMutation.isPending ? "Creating..." : "Create"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="pipeline">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="radar">Content Score Radar</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline" className="space-y-4 mt-4">
          {/* Pipeline columns */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {(["draft", "review", "approved", "published"] as const).map(status => {
              const filtered = items?.filter((i: any) => i.status === status) || [];
              return (
                <div key={status}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: STATUS_COLORS[status] }} />
                    <span className="text-sm font-medium capitalize">{status}</span>
                    <span className="text-xs text-muted-foreground">({filtered.length})</span>
                  </div>
                  <div className="space-y-2">
                    {filtered.map((item: any) => (
                      <Card key={item.id} className="bg-secondary/30 border-border/30 cursor-pointer hover:border-primary/30 transition-colors" onClick={() => setSelectedItem(item)}>
                        <CardContent className="py-3 px-4">
                          <p className="text-sm font-medium truncate">{item.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">{item.contentType || "article"}</p>
                          {item.seoScore && (
                            <div className="flex gap-2 mt-2 text-xs">
                              <span style={{ color: GOLD }}>SEO: {item.seoScore}</span>
                              <span style={{ color: CYAN }}>GEO: {item.geoScore || "-"}</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                    {filtered.length === 0 && (
                      <div className="text-xs text-muted-foreground text-center py-6 border border-dashed border-border/30 rounded-lg">
                        No items
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected item detail */}
          {selectedItem && (
            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{selectedItem.title}</CardTitle>
                  <div className="flex gap-2">
                    {selectedItem.status !== "published" && (
                      <Button size="sm" className="btn-magenta text-xs" onClick={() => publishMutation.mutate({ id: selectedItem.id, title: selectedItem.title, body: selectedItem.body || "" })} disabled={publishMutation.isPending}>
                        {publishMutation.isPending ? "Publishing..." : "Publish"}
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => setSelectedItem(null)} className="text-xs">Close</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{selectedItem.body || "No content body"}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="radar" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Score Content</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={scoreText}
                  onChange={e => setScoreText(e.target.value)}
                  placeholder="Paste your content here to get a multi-axis score..."
                  rows={10}
                  className="text-sm"
                />
                <Button
                  onClick={() => { if (scoreText.length < 10) return toast.error("Enter at least 10 characters"); scoreMutation.mutate({ text: scoreText }); }}
                  disabled={scoreMutation.isPending}
                  className="w-full btn-magenta"
                >
                  {scoreMutation.isPending ? "Analyzing..." : "Score Content"}
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Content Score Radar</CardTitle>
              </CardHeader>
              <CardContent>
                {radarData ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                        <PolarGrid stroke="#333" />
                        <PolarAngleAxis dataKey="axis" tick={{ fill: "#ccc", fontSize: 12 }} />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#666", fontSize: 10 }} />
                        <Radar name="Score" dataKey="value" stroke={CYAN} fill={CYAN} fillOpacity={0.2} strokeWidth={2} />
                        <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-72 flex items-center justify-center text-muted-foreground text-sm">
                    Score content to see the radar chart
                  </div>
                )}
                {radarScores && (
                  <div className="space-y-2 mt-4">
                    {Object.entries(radarScores).filter(([k]) => ["seo", "geo", "eeat", "accessibility", "voice"].includes(k)).map(([key, val]: [string, any]) => (
                      <div key={key} className="flex items-center justify-between text-sm p-2 rounded bg-secondary/30">
                        <span className="capitalize font-medium">{key === "eeat" ? "E-E-A-T" : key === "geo" ? "GEO/AGEO" : key}</span>
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${val.score}%`, background: val.score >= 70 ? "#10B981" : val.score >= 40 ? "#F59E0B" : "#EF4444" }} />
                          </div>
                          <span className="text-xs font-mono w-8 text-right">{val.score}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Findings */}
          {radarScores && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              {Object.entries(radarScores).filter(([k]) => ["seo", "geo", "eeat", "accessibility", "voice"].includes(k)).map(([key, val]: [string, any]) => (
                <Card key={key} className="bg-card border-border/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm capitalize">{key === "eeat" ? "E-E-A-T" : key === "geo" ? "GEO/AGEO" : key}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">{val.findings}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
