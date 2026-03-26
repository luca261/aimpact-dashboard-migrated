import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
          <p className="text-muted-foreground text-sm mt-1">Cross-platform social media management</p>
        </div>
        <div className="flex items-center gap-3">
          <Label htmlFor="auto-repurpose" className="text-sm">Auto-Repurpose</Label>
          <Switch id="auto-repurpose" checked={autoRepurpose} onCheckedChange={setAutoRepurpose} />
        </div>
      </div>

      {/* Platform Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PLATFORMS.map(p => (
          <Card key={p.name} className="bg-card border-border/50 card-glow">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full" style={{ background: p.color }} />
                <span className="text-sm font-medium">{p.name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-lg font-bold" style={{ color: GOLD }}>{p.followers}</p>
                  <p className="text-xs text-muted-foreground">Followers</p>
                </div>
                <div>
                  <p className="text-lg font-bold" style={{ color: CYAN }}>{p.posts}</p>
                  <p className="text-xs text-muted-foreground">Posts</p>
                </div>
                <div>
                  <p className="text-lg font-bold" style={{ color: MAGENTA }}>{p.engagement}</p>
                  <p className="text-xs text-muted-foreground">Engagement</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Calendar View */}
      <Card className="bg-card border-border/50">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">Content Calendar</CardTitle>
            <Button size="sm" className="btn-magenta text-xs" onClick={() => toast.info("Scheduling interface coming soon")}>Schedule Post</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-left text-muted-foreground font-medium w-16" />
                  {DAYS.map(d => (
                    <th key={d} className="p-2 text-center text-muted-foreground font-medium">{d}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HOURS.map(hour => (
                  <tr key={hour}>
                    <td className="p-2 text-muted-foreground font-mono">{hour}</td>
                    {DAYS.map(day => {
                      const slot = calendarData[day]?.[hour];
                      const platform = slot ? PLATFORMS.find(p => p.name === slot.platform) : null;
                      return (
                        <td key={day} className="p-1">
                          {slot ? (
                            <div className="p-2 rounded text-xs cursor-pointer hover:opacity-80 transition-opacity" style={{ background: `${platform?.color || "#666"}15`, borderLeft: `2px solid ${platform?.color || "#666"}` }}>
                              <p className="font-medium truncate">{slot.title}</p>
                              <p className="text-muted-foreground mt-0.5">{slot.platform}</p>
                            </div>
                          ) : (
                            <div className="h-12 rounded border border-dashed border-border/30 hover:border-primary/30 transition-colors cursor-pointer" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {autoRepurpose && (
        <Card className="bg-card border-border/50 border-l-2" style={{ borderLeftColor: MAGENTA }}>
          <CardContent className="py-4">
            <p className="text-sm font-medium">Auto-Repurpose Active</p>
            <p className="text-xs text-muted-foreground mt-1">New blog posts will be automatically adapted for all connected platforms using AI content transformation.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
