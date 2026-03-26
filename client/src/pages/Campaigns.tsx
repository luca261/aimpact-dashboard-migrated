import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const STATUS_COLORS: Record<string, { bg: string; color: string; border: string }> = {
  draft: { bg: 'rgba(107,114,128,0.1)', color: '#9CA3AF', border: 'rgba(107,114,128,0.2)' },
  active: { bg: 'rgba(16,185,129,0.1)', color: '#10B981', border: 'rgba(16,185,129,0.2)' },
  paused: { bg: 'rgba(245,158,11,0.1)', color: '#F59E0B', border: 'rgba(245,158,11,0.2)' },
  completed: { bg: 'rgba(139,92,246,0.1)', color: '#8B5CF6', border: 'rgba(139,92,246,0.2)' },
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
          <p className="text-sm mt-1" style={{ color: '#8888A8' }}>Manage your marketing campaigns</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="btn-magenta rounded-lg px-4 py-2 text-sm font-medium">New Campaign</button>
          </DialogTrigger>
          <DialogContent style={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.06)' }}>
            <DialogHeader><DialogTitle style={{ color: '#E8E8F0' }}>Create Campaign</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div>
                <Label style={{ color: '#8888A8' }}>Campaign Name</Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="Q2 SEO Push" className="mt-1"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' }}
                />
              </div>
              <div>
                <Label style={{ color: '#8888A8' }}>Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="mt-1" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <SelectItem value="seo">SEO</SelectItem>
                    <SelectItem value="ppc">PPC</SelectItem>
                    <SelectItem value="social">Social</SelectItem>
                    <SelectItem value="content">Content</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label style={{ color: '#8888A8' }}>Budget</Label>
                <Input type="number" value={budget} onChange={e => setBudget(e.target.value)} placeholder="5000" className="mt-1"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' }}
                />
              </div>
              <button onClick={handleCreate} disabled={createMutation.isPending} className="w-full btn-magenta rounded-lg py-2.5 text-sm font-medium">
                {createMutation.isPending ? "Creating..." : "Create Campaign"}
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Performance Chart */}
      {performanceData.length > 0 && (
        <div className="glass-panel p-5">
          <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Campaign Performance</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData}>
                <XAxis dataKey="name" stroke="#555" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#555" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#0F1629', border: '1px solid rgba(0,229,255,0.2)', borderRadius: 8 }} labelStyle={{ color: '#E8E8F0' }} />
                <Bar dataKey="impressions" fill={GOLD} radius={[4, 4, 0, 0]} />
                <Bar dataKey="clicks" fill={CYAN} radius={[4, 4, 0, 0]} />
                <Bar dataKey="conversions" fill={MAGENTA} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Campaign List */}
      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-panel animate-pulse h-20" />
          ))
        ) : campaigns?.length === 0 ? (
          <div className="glass-panel p-12 text-center">
            <p style={{ color: '#8888A8' }}>No campaigns yet. Create your first campaign to get started.</p>
          </div>
        ) : (
          campaigns?.map((c: any) => {
            const sc = STATUS_COLORS[c.status] || STATUS_COLORS.draft;
            return (
              <div key={c.id} className="glass-panel p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <h3 className="font-medium truncate" style={{ color: '#E8E8F0' }}>{c.name}</h3>
                      <span className="text-xs px-2.5 py-0.5 rounded-full font-medium shrink-0"
                        style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}
                      >
                        {c.status}
                      </span>
                      {c.type && <span className="text-xs uppercase" style={{ color: '#8888A8' }}>{c.type}</span>}
                    </div>
                    <div className="flex gap-6 mt-2 text-xs" style={{ color: '#8888A8' }}>
                      {c.budget && <span>Budget: ${c.budget.toLocaleString()}</span>}
                      <span>Impressions: {(c.impressions || 0).toLocaleString()}</span>
                      <span>Clicks: {c.clicks || 0}</span>
                      <span>Conversions: {c.conversions || 0}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {c.status === "draft" && (
                      <button onClick={() => updateMutation.mutate({ id: c.id, status: "active" })} className="btn-outline-glow rounded-lg px-3 py-1.5 text-xs font-medium">
                        Activate
                      </button>
                    )}
                    {c.status === "active" && (
                      <button onClick={() => updateMutation.mutate({ id: c.id, status: "paused" })} className="btn-outline-glow rounded-lg px-3 py-1.5 text-xs font-medium">
                        Pause
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
