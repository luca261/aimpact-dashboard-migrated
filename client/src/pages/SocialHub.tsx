import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useState, useMemo } from "react";
import { toast } from "sonner";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const PLATFORMS = [
  { name: "Facebook", color: "#1877F2", followers: "12.4K", posts: 48, engagement: "3.2%" },
  { name: "Twitter/X", color: "#1DA1F2", followers: "8.7K", posts: 124, engagement: "2.1%" },
  { name: "LinkedIn", color: "#0A66C2", followers: "5.2K", posts: 36, engagement: "4.8%" },
  { name: "Instagram", color: "#E4405F", followers: "15.1K", posts: 62, engagement: "5.4%" },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = ["9AM", "12PM", "3PM", "6PM", "9PM"];

function generateCalendarData() {
  const data: Record<string, Record<string, { platform: string; title: string } | null>> = {};
  DAYS.forEach(day => {
    data[day] = {};
    HOURS.forEach(hour => {
      data[day][hour] = Math.random() > 0.7 ? {
        platform: PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)].name,
        title: ["Blog share", "Product update", "Industry insight", "Case study", "Tips thread"][Math.floor(Math.random() * 5)],
      } : null;
    });
  });
  return data;
}

export default function SocialHub() {
  const [autoRepurpose, setAutoRepurpose] = useState(true);
  const calendarData = useMemo(() => generateCalendarData(), []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Social Hub</h1>
          <p className="text-sm mt-1" style={{ color: '#8888A8' }}>Cross-platform social media management</p>
        </div>
        <div className="flex items-center gap-3">
          <Label htmlFor="auto-repurpose" className="text-sm" style={{ color: '#8888A8' }}>Auto-Repurpose</Label>
          <Switch id="auto-repurpose" checked={autoRepurpose} onCheckedChange={setAutoRepurpose} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PLATFORMS.map(p => (
          <div key={p.name} className="glass-panel p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full" style={{ background: p.color }} />
              <span className="text-sm font-medium" style={{ color: '#E8E8F0' }}>{p.name}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-lg font-bold" style={{ color: GOLD }}>{p.followers}</p>
                <p className="text-xs" style={{ color: '#8888A8' }}>Followers</p>
              </div>
              <div>
                <p className="text-lg font-bold" style={{ color: CYAN }}>{p.posts}</p>
                <p className="text-xs" style={{ color: '#8888A8' }}>Posts</p>
              </div>
              <div>
                <p className="text-lg font-bold" style={{ color: MAGENTA }}>{p.engagement}</p>
                <p className="text-xs" style={{ color: '#8888A8' }}>Engagement</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>Content Calendar</h3>
          <button className="btn-magenta rounded-lg px-4 py-1.5 text-xs font-medium" onClick={() => toast.info("Scheduling interface coming soon")}>Schedule Post</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left font-medium w-16" style={{ color: '#8888A8' }} />
                {DAYS.map(d => (
                  <th key={d} className="p-2 text-center font-medium" style={{ color: '#8888A8' }}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOURS.map(hour => (
                <tr key={hour}>
                  <td className="p-2 font-mono" style={{ color: '#8888A8' }}>{hour}</td>
                  {DAYS.map(day => {
                    const slot = calendarData[day]?.[hour];
                    const platform = slot ? PLATFORMS.find(p => p.name === slot.platform) : null;
                    return (
                      <td key={day} className="p-1">
                        {slot ? (
                          <div className="p-2 rounded text-xs cursor-pointer hover:opacity-80 transition-opacity" style={{ background: `${platform?.color || "#666"}15`, borderLeft: `2px solid ${platform?.color || "#666"}` }}>
                            <p className="font-medium truncate" style={{ color: '#E8E8F0' }}>{slot.title}</p>
                            <p className="mt-0.5" style={{ color: '#8888A8' }}>{slot.platform}</p>
                          </div>
                        ) : (
                          <div className="h-12 rounded cursor-pointer" style={{ border: '1px dashed rgba(255,255,255,0.06)' }} />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {autoRepurpose && (
        <div className="glass-panel p-4" style={{ borderLeft: `3px solid ${MAGENTA}` }}>
          <p className="text-sm font-medium" style={{ color: '#E8E8F0' }}>Auto-Repurpose Active</p>
          <p className="text-xs mt-1" style={{ color: '#8888A8' }}>New blog posts will be automatically adapted for all connected platforms using AI content transformation.</p>
        </div>
      )}
    </div>
  );
}
