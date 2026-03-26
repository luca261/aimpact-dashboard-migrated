import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { toast } from "sonner";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

export default function Settings() {
  const { user, logout } = useAuth();
  const { data: health } = trpc.n8n.health.useQuery();

  const [notifications, setNotifications] = useState({
    errorAlerts: true,
    campaignUpdates: true,
    contentPublished: false,
    weeklyReport: true,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your account, integrations, and preferences</p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="api">API & Webhooks</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4">
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold" style={{ background: `${GOLD}20`, color: GOLD }}>
                  {user?.name?.charAt(0) || "U"}
                </div>
                <div>
                  <p className="font-medium">{user?.name || "User"}</p>
                  <p className="text-sm text-muted-foreground">{user?.email || "—"}</p>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground mt-1 inline-block">{user?.role || "user"}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>Name</Label><Input defaultValue={user?.name || ""} className="mt-1" readOnly /></div>
                <div><Label>Email</Label><Input defaultValue={user?.email || ""} className="mt-1" readOnly /></div>
              </div>
              <div className="pt-2 border-t border-border/30">
                <Button variant="outline" onClick={logout} className="text-red-400 border-red-400/30 hover:bg-red-400/10">
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="mt-4 space-y-4">
          {/* n8n */}
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">n8n Automation</CardTitle>
                <span className={`text-xs px-2 py-0.5 rounded-full ${health?.healthy ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"}`}>
                  {health?.healthy ? "Connected" : "Disconnected"}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label>n8n Instance URL</Label>
                <Input defaultValue="https://n8n-aimpact.up.railway.app" className="mt-1" readOnly />
              </div>
              <div>
                <Label>API Key</Label>
                <Input defaultValue="••••••••••••••••••••" className="mt-1" readOnly type="password" />
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className={`w-2 h-2 rounded-full ${health?.healthy ? "bg-emerald-400" : "bg-red-400"}`} />
                {health?.healthy
                  ? `Connected · ${health.workflowCount ?? 0} workflows available`
                  : "Connection failed — check API key and URL"}
              </div>
            </CardContent>
          </Card>

          {/* Platforms */}
          {[
            { name: "Google Ads", desc: "Connect for automated campaign management", connected: false },
            { name: "Meta Business", desc: "Facebook and Instagram ad automation", connected: false },
            { name: "LinkedIn Ads", desc: "B2B campaign automation", connected: false },
            { name: "Google Analytics 4", desc: "Traffic and conversion tracking", connected: true },
            { name: "Google Search Console", desc: "Keyword rankings and indexing", connected: true },
          ].map(p => (
            <Card key={p.name} className="bg-card border-border/50">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{p.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{p.desc}</p>
                  </div>
                  <Button size="sm" variant="outline" className="text-xs" onClick={() => toast.info(`${p.name} integration coming soon`)}>
                    {p.connected ? "Manage" : "Connect"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: "errorAlerts", label: "Error Alerts", desc: "Get notified when n8n workflows fail" },
                { key: "campaignUpdates", label: "Campaign Updates", desc: "Status changes and performance milestones" },
                { key: "contentPublished", label: "Content Published", desc: "When content goes live" },
                { key: "weeklyReport", label: "Weekly Report", desc: "Summary of performance metrics" },
              ].map(({ key, label, desc }) => (
                <div key={key} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                  <div>
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                  </div>
                  <Switch
                    checked={notifications[key as keyof typeof notifications]}
                    onCheckedChange={val => setNotifications(prev => ({ ...prev, [key]: val }))}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="mt-4">
          <Card className="bg-card border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Webhook Endpoints</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">Use these endpoints to receive data from external services.</p>
              {[
                { label: "n8n Error Webhook", path: "/api/webhooks/n8n-error", desc: "Receives error events from n8n workflows" },
                { label: "Data Ingest", path: "/api/webhooks/ingest", desc: "General data ingestion from any source" },
                { label: "Make.com Error", path: "/api/webhooks/make-error", desc: "Error events from Make.com scenarios" },
              ].map(wh => (
                <div key={wh.label} className="p-3 rounded-lg bg-secondary/30">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium">{wh.label}</p>
                    <Button size="sm" variant="ghost" className="text-xs h-6 px-2" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}${wh.path}`); toast.success("Copied"); }}>
                      Copy
                    </Button>
                  </div>
                  <code className="text-xs text-muted-foreground font-mono">{window.location.origin}{wh.path}</code>
                  <p className="text-xs text-muted-foreground mt-1">{wh.desc}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
