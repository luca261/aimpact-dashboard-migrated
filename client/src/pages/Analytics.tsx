import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMemo } from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  BarChart, Bar, FunnelChart, Funnel, LabelList, Cell,
  LineChart, Line,
} from "recharts";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const trafficTrends = [
  { month: "Oct", organic: 3200, paid: 1800, direct: 900, referral: 600 },
  { month: "Nov", organic: 3800, paid: 2100, direct: 1100, referral: 700 },
  { month: "Dec", organic: 3500, paid: 1900, direct: 1000, referral: 650 },
  { month: "Jan", organic: 4200, paid: 2400, direct: 1300, referral: 800 },
  { month: "Feb", organic: 4800, paid: 2600, direct: 1400, referral: 900 },
  { month: "Mar", organic: 5400, paid: 2900, direct: 1600, referral: 1050 },
];

const keywordData = [
  { keyword: "agentic AI consulting", position: 3, change: 2, volume: 1200, difficulty: 45 },
  { keyword: "AI SEO services", position: 7, change: -1, volume: 2400, difficulty: 62 },
  { keyword: "GEO optimization", position: 1, change: 0, volume: 880, difficulty: 38 },
  { keyword: "AI growth agency", position: 5, change: 3, volume: 1600, difficulty: 51 },
  { keyword: "marketing automation AI", position: 12, change: 5, volume: 3200, difficulty: 71 },
  { keyword: "E-E-A-T optimization", position: 4, change: 1, volume: 720, difficulty: 33 },
  { keyword: "voice search optimization", position: 8, change: -2, volume: 1900, difficulty: 55 },
  { keyword: "content score radar", position: 2, change: 4, volume: 340, difficulty: 22 },
];

const funnelData = [
  { name: "Visitors", value: 12400, fill: GOLD },
  { name: "Engaged", value: 6800, fill: CYAN },
  { name: "Leads", value: 2400, fill: MAGENTA },
  { name: "Qualified", value: 840, fill: "#8B5CF6" },
  { name: "Converted", value: 320, fill: "#10B981" },
];

const roiData = [
  { month: "Oct", spend: 4200, revenue: 8400, roi: 100 },
  { month: "Nov", spend: 4800, revenue: 10200, roi: 112 },
  { month: "Dec", spend: 4500, revenue: 9800, roi: 118 },
  { month: "Jan", spend: 5200, revenue: 12400, roi: 138 },
  { month: "Feb", spend: 5600, revenue: 14200, roi: 154 },
  { month: "Mar", spend: 6100, revenue: 16800, roi: 175 },
];

export default function Analytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Performance insights across all channels</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard title="Total Traffic" value="11,950" change="+18.4%" color={GOLD} />
        <SummaryCard title="Organic Growth" value="+12.5%" change="vs last month" color={CYAN} />
        <SummaryCard title="Conversion Rate" value="2.58%" change="+0.3pp" color={MAGENTA} />
        <SummaryCard title="ROI" value="175%" change="+21pp" color="#10B981" />
      </div>

      <Tabs defaultValue="traffic">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="traffic">Traffic Trends</TabsTrigger>
          <TabsTrigger value="keywords">Keyword Rankings</TabsTrigger>
          <TabsTrigger value="funnel">Conversion Funnel</TabsTrigger>
          <TabsTrigger value="roi">ROI</TabsTrigger>
        </TabsList>

        <TabsContent value="traffic" className="mt-4">
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">6-Month Traffic Trends</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficTrends}>
                  <defs>
                    <linearGradient id="gradOrganic" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={GOLD} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradPaid" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CYAN} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={CYAN} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                  <Area type="monotone" dataKey="organic" stroke={GOLD} fill="url(#gradOrganic)" strokeWidth={2} />
                  <Area type="monotone" dataKey="paid" stroke={CYAN} fill="url(#gradPaid)" strokeWidth={2} />
                  <Area type="monotone" dataKey="direct" stroke={MAGENTA} fill="transparent" strokeWidth={2} />
                  <Area type="monotone" dataKey="referral" stroke="#8B5CF6" fill="transparent" strokeWidth={1.5} strokeDasharray="4 4" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="keywords" className="mt-4">
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Keyword Rankings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/30">
                      <th className="text-left p-3 text-muted-foreground font-medium">Keyword</th>
                      <th className="text-center p-3 text-muted-foreground font-medium">Position</th>
                      <th className="text-center p-3 text-muted-foreground font-medium">Change</th>
                      <th className="text-center p-3 text-muted-foreground font-medium">Volume</th>
                      <th className="text-center p-3 text-muted-foreground font-medium">Difficulty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {keywordData.map((kw, i) => (
                      <tr key={i} className="border-b border-border/10 hover:bg-secondary/20 transition-colors">
                        <td className="p-3 font-medium">{kw.keyword}</td>
                        <td className="p-3 text-center">
                          <span className="font-mono font-bold" style={{ color: kw.position <= 3 ? "#10B981" : kw.position <= 10 ? GOLD : "#F59E0B" }}>
                            #{kw.position}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <span className={kw.change > 0 ? "text-emerald-400" : kw.change < 0 ? "text-red-400" : "text-muted-foreground"}>
                            {kw.change > 0 ? `+${kw.change}` : kw.change === 0 ? "-" : kw.change}
                          </span>
                        </td>
                        <td className="p-3 text-center text-muted-foreground">{kw.volume.toLocaleString()}</td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-12 h-1.5 bg-secondary rounded-full overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${kw.difficulty}%`, background: kw.difficulty > 60 ? "#EF4444" : kw.difficulty > 40 ? "#F59E0B" : "#10B981" }} />
                            </div>
                            <span className="text-xs font-mono">{kw.difficulty}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funnel" className="mt-4">
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Conversion Funnel</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {funnelData.map((stage, i) => {
                  const widthPct = (stage.value / funnelData[0].value) * 100;
                  return (
                    <div key={stage.name} className="flex items-center gap-4">
                      <span className="w-20 text-sm text-right text-muted-foreground shrink-0">{stage.name}</span>
                      <div className="flex-1 h-10 relative">
                        <div className="h-full rounded-r-lg transition-all" style={{ width: `${widthPct}%`, background: `${stage.fill}30`, borderLeft: `3px solid ${stage.fill}` }}>
                          <div className="flex items-center h-full px-3">
                            <span className="text-sm font-bold" style={{ color: stage.fill }}>{stage.value.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                      {i > 0 && (
                        <span className="text-xs text-muted-foreground w-16 text-right shrink-0">
                          {((stage.value / funnelData[i - 1].value) * 100).toFixed(1)}%
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roi" className="mt-4">
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">ROI Tracking</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roiData}>
                  <XAxis dataKey="month" stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                  <Bar dataKey="spend" fill={MAGENTA} radius={[4, 4, 0, 0]} name="Spend ($)" />
                  <Bar dataKey="revenue" fill={GOLD} radius={[4, 4, 0, 0]} name="Revenue ($)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SummaryCard({ title, value, change, color }: { title: string; value: string; change: string; color: string }) {
  return (
    <Card className="bg-card border-border/50 card-glow">
      <CardContent className="pt-5 pb-4">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold mt-1" style={{ color }}>{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{change}</p>
      </CardContent>
    </Card>
  );
}
