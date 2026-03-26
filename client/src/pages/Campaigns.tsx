import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const STATUS_COLORS: Record<string, string> = {
  draft: "#6B7280",
  active: "#10B981",
  paused: "#F59E0B",
  completed: "#8B5CF6",
};

export default function Campaigns() {
  const utils = trpc.useUtils();
  const { data: campaigns, isLoading } = trpc.campaigns.list.useQuery();
  const createMutation = trpc.campaigns.create.useMutation({
    onSuccess: () => { utils.campaigns.list.invalidate(); toast.success("Campaign created"); setOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const updateMutation = trpc.campaigns.update.useMutation({
    onSuccess: () => { utils.campaigns.list.invalidate(); toast.success("Campaign updated"); },
  });

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("seo");
  const [budget, setBudget] = useState("");

  const handleCreate = () => {
    if (!name.trim()) return toast.error("Name is required");
    createMutation.mutate({ name, type, budget: budget ? parseInt(budget) : undefined });
  };

  const performanceData = (campaigns || []).slice(0, 8).map((c: any) => ({
    name: c.name.length > 12 ? c.name.substring(0, 12) + "..." : c.name,
    impressions: c.impressions || Math.floor(Math.random() * 5000),
    clicks: c.clicks || Math.floor(Math.random() * 500),
    conversions: c.conversions || Math.floor(Math.random() * 50),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Campaigns</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your marketing campaigns</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="btn-magenta">New Campaign</Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle>Create Campaign</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div><Label>Campaign Name</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="Q2 SEO Push" className="mt-1" /></div>
              <div>
                <Label>Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="seo">SEO</SelectItem>
                    <SelectItem value="ppc">PPC</SelectItem>
                    <SelectItem value="social">Social</SelectItem>
                    <SelectItem value="content">Content</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Budget</Label><Input type="number" value={budget} onChange={e => setBudget(e.target.value)} placeholder="5000" className="mt-1" /></div>
              <Button onClick={handleCreate} disabled={createMutation.isPending} className="w-full btn-magenta">
                {createMutation.isPending ? "Creating..." : "Create Campaign"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Performance Chart */}
      {performanceData.length > 0 && (
        <Card className="bg-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Campaign Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData}>
                <XAxis dataKey="name" stroke="#666" fontSize={11} />
                <YAxis stroke="#666" fontSize={11} />
                <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                <Bar dataKey="impressions" fill={GOLD} radius={[4, 4, 0, 0]} />
                <Bar dataKey="clicks" fill={CYAN} radius={[4, 4, 0, 0]} />
                <Bar dataKey="conversions" fill={MAGENTA} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Campaign List */}
      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="bg-card border-border/50 animate-pulse"><CardContent className="h-20" /></Card>
          ))
        ) : campaigns?.length === 0 ? (
          <Card className="bg-card border-border/50">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No campaigns yet. Create your first campaign to get started.</p>
            </CardContent>
          </Card>
        ) : (
          campaigns?.map((c: any) => (
            <Card key={c.id} className="bg-card border-border/50 card-glow">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <h3 className="font-medium truncate">{c.name}</h3>
                      <span className="text-xs px-2 py-0.5 rounded-full shrink-0" style={{ background: `${STATUS_COLORS[c.status]}20`, color: STATUS_COLORS[c.status] }}>
                        {c.status}
                      </span>
                      {c.type && <span className="text-xs text-muted-foreground uppercase">{c.type}</span>}
                    </div>
                    <div className="flex gap-6 mt-2 text-xs text-muted-foreground">
                      {c.budget && <span>Budget: ${c.budget.toLocaleString()}</span>}
                      <span>Impressions: {(c.impressions || 0).toLocaleString()}</span>
                      <span>Clicks: {c.clicks || 0}</span>
                      <span>Conversions: {c.conversions || 0}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {c.status === "draft" && (
                      <Button size="sm" variant="outline" onClick={() => updateMutation.mutate({ id: c.id, status: "active" })} className="text-xs">
                        Activate
                      </Button>
                    )}
                    {c.status === "active" && (
                      <Button size="sm" variant="outline" onClick={() => updateMutation.mutate({ id: c.id, status: "paused" })} className="text-xs">
                        Pause
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
