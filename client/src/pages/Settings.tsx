import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { toast } from "sonner";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

export default function Settings() {
  const { user, logout } = useAuth();
  const { data: health } = trpc.n8n.health.useQuery();
  const [activeTab, setActiveTab] = useState<"profile" | "integrations" | "notifications" | "api">("profile");

  const [notifications, setNotifications] = useState({
    errorAlerts: true,
    campaignUpdates: true,
    contentPublished: false,
    weeklyReport: true,
  });

  const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Settings</h1>
        <p className="text-sm mt-1" style={{ color: '#8888A8' }}>Manage your account, integrations, and preferences</p>
      </div>

      <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
        {[
          { key: "profile" as const, label: "Profile" },
          { key: "integrations" as const, label: "Integrations" },
          { key: "notifications" as const, label: "Notifications" },
          { key: "api" as const, label: "API & Webhooks" },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all"
            style={activeTab === tab.key ? { background: 'rgba(0,229,255,0.1)', color: CYAN } : { color: '#8888A8' }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "profile" && (
        <div className="glass-panel p-5 space-y-5">
          <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>Profile</h3>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
              style={{ background: 'rgba(255,215,0,0.1)', color: GOLD, border: '1px solid rgba(255,215,0,0.2)' }}
            >
              {user?.name?.charAt(0) || "U"}
            </div>
            <div>
              <p className="font-medium" style={{ color: '#E8E8F0' }}>{user?.name || "User"}</p>
              <p className="text-sm" style={{ color: '#8888A8' }}>{user?.email || "\u2014"}</p>
              <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block"
                style={{ background: 'rgba(0,229,255,0.1)', color: CYAN, border: '1px solid rgba(0,229,255,0.2)' }}
              >
                {user?.role || "user"}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label style={{ color: '#8888A8' }}>Name</Label>
              <Input defaultValue={user?.name || ""} className="mt-1" readOnly style={inputStyle} />
            </div>
            <div>
              <Label style={{ color: '#8888A8' }}>Email</Label>
              <Input defaultValue={user?.email || ""} className="mt-1" readOnly style={inputStyle} />
            </div>
          </div>
          <div className="pt-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
            <button onClick={logout} className="rounded-lg px-4 py-2 text-sm font-medium text-red-400"
              style={{ border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.05)' }}
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      {activeTab === "integrations" && (
        <div className="space-y-4">
          <div className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium" style={{ color: '#E8E8F0' }}>n8n Automation</h3>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${health?.healthy ? "badge-emerald" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                {health?.healthy ? "Connected" : "Disconnected"}
              </span>
            </div>
            <div>
              <Label style={{ color: '#8888A8' }}>n8n Instance URL</Label>
              <Input defaultValue="https://n8n-aimpact.up.railway.app" className="mt-1" readOnly style={inputStyle} />
            </div>
            <div>
              <Label style={{ color: '#8888A8' }}>API Key</Label>
              <Input defaultValue="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" className="mt-1" readOnly type="password" style={inputStyle} />
            </div>
            <div className="flex items-center gap-2 text-sm" style={{ color: '#8888A8' }}>
              <span className={`w-2 h-2 rounded-full ${health?.healthy ? "bg-emerald-400" : "bg-red-400"}`} />
              {health?.healthy
                ? `Connected \u00b7 ${health.workflowCount ?? 0} workflows available`
                : "Connection failed \u2014 check API key and URL"}
            </div>
          </div>

          {[
            { name: "Google Ads", desc: "Connect for automated campaign management", connected: false },
            { name: "Meta Business", desc: "Facebook and Instagram ad automation", connected: false },
            { name: "LinkedIn Ads", desc: "B2B campaign automation", connected: false },
            { name: "Google Analytics 4", desc: "Traffic and conversion tracking", connected: true },
            { name: "Google Search Console", desc: "Keyword rankings and indexing", connected: true },
          ].map(p => (
            <div key={p.name} className="glass-panel p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm" style={{ color: '#E8E8F0' }}>{p.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#8888A8' }}>{p.desc}</p>
                </div>
                <button onClick={() => toast.info(`${p.name} integration coming soon`)} className="btn-outline-glow rounded-lg px-3 py-1.5 text-xs font-medium">
                  {p.connected ? "Manage" : "Connect"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "notifications" && (
        <div className="glass-panel p-5 space-y-4">
          <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>Notification Preferences</h3>
          {[
            { key: "errorAlerts", label: "Error Alerts", desc: "Get notified when n8n workflows fail" },
            { key: "campaignUpdates", label: "Campaign Updates", desc: "Status changes and performance milestones" },
            { key: "contentPublished", label: "Content Published", desc: "When content goes live" },
            { key: "weeklyReport", label: "Weekly Report", desc: "Summary of performance metrics" },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
              <div>
                <p className="text-sm font-medium" style={{ color: '#E8E8F0' }}>{label}</p>
                <p className="text-xs mt-0.5" style={{ color: '#8888A8' }}>{desc}</p>
              </div>
              <Switch
                checked={notifications[key as keyof typeof notifications]}
                onCheckedChange={val => setNotifications(prev => ({ ...prev, [key]: val }))}
              />
            </div>
          ))}
        </div>
      )}

      {activeTab === "api" && (
        <div className="glass-panel p-5 space-y-4">
          <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>Webhook Endpoints</h3>
          <p className="text-sm" style={{ color: '#8888A8' }}>Use these endpoints to receive data from external services.</p>
          {[
            { label: "n8n Error Webhook", path: "/api/webhooks/n8n-error", desc: "Receives error events from n8n workflows" },
            { label: "Data Ingest", path: "/api/webhooks/ingest", desc: "General data ingestion from any source" },
            { label: "Make.com Error", path: "/api/webhooks/make-error", desc: "Error events from Make.com scenarios" },
          ].map(wh => (
            <div key={wh.label} className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium" style={{ color: '#E8E8F0' }}>{wh.label}</p>
                <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}${wh.path}`); toast.success("Copied"); }} className="text-xs px-2 py-1 rounded" style={{ color: CYAN }}>
                  Copy
                </button>
              </div>
              <code className="text-xs font-mono" style={{ color: '#8888A8' }}>{window.location.origin}{wh.path}</code>
              <p className="text-xs mt-1" style={{ color: '#8888A8' }}>{wh.desc}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
