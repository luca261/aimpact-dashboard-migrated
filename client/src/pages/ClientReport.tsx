import { useAuth } from "@/_core/hooks/useAuth";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

const contentQueue = [
  { id: 1, title: "AI-Powered SEO Strategy Guide", status: "approved", date: "Mar 20" },
  { id: 2, title: "GEO Optimization Best Practices", status: "review", date: "Mar 22" },
  { id: 3, title: "E-E-A-T Signal Enhancement", status: "approved", date: "Mar 23" },
  { id: 4, title: "Voice Search Optimization 2026", status: "draft", date: "Mar 24" },
  { id: 5, title: "Agentic AI for Business Growth", status: "published", date: "Mar 18" },
];

const milestones = [
  { id: 1, title: "Onboarding Complete", date: "Mar 1", done: true },
  { id: 2, title: "Site Audit Delivered", date: "Mar 5", done: true },
  { id: 3, title: "Content Strategy Approved", date: "Mar 10", done: true },
  { id: 4, title: "First 10 Articles Published", date: "Mar 20", done: true },
  { id: 5, title: "AI Visibility Score > 70", date: "Mar 25", done: false },
  { id: 6, title: "Monthly Report Delivered", date: "Mar 31", done: false },
];

function statusColor(status: string) {
  switch (status) {
    case "published": return { bg: 'rgba(16,185,129,0.1)', color: '#10B981', border: 'rgba(16,185,129,0.2)' };
    case "approved": return { bg: 'rgba(0,229,255,0.1)', color: CYAN, border: 'rgba(0,229,255,0.2)' };
    case "review": return { bg: 'rgba(255,215,0,0.1)', color: GOLD, border: 'rgba(255,215,0,0.2)' };
    default: return { bg: 'rgba(255,255,255,0.05)', color: '#8888A8', border: 'rgba(255,255,255,0.1)' };
  }
}

export default function ClientReport() {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>AiMPACT</h1>
          <p className="text-xs tracking-[0.2em] uppercase mt-0.5" style={{ color: '#8888A8' }}>Client Report</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium" style={{ color: '#E8E8F0' }}>{user?.name || "Client"}</p>
          <p className="text-xs" style={{ color: '#8888A8' }}>March 2026</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card" style={{ '--stat-accent': MAGENTA } as React.CSSProperties}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>Campaign Status</p>
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium" style={{ color: '#E8E8F0' }}>3 of 5 active</span>
              <span className="text-xs" style={{ color: MAGENTA }}>60%</span>
            </div>
            <div className="w-full h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <div className="h-full rounded-full" style={{ width: '60%', background: `linear-gradient(90deg, ${MAGENTA}, ${CYAN})` }} />
            </div>
          </div>
        </div>
        <div className="stat-card" style={{ '--stat-accent': CYAN } as React.CSSProperties}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>Content This Month</p>
          <p className="text-2xl font-bold mt-2" style={{ color: CYAN }}>12</p>
          <p className="text-xs mt-1" style={{ color: '#8888A8' }}>articles published</p>
        </div>
        <div className="stat-card" style={{ '--stat-accent': '#10B981' } as React.CSSProperties}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: '#8888A8' }}>Traffic Impact</p>
          <p className="text-2xl font-bold mt-2" style={{ color: '#10B981' }}>+34%</p>
          <p className="text-xs mt-1" style={{ color: '#8888A8' }}>organic traffic growth</p>
        </div>
      </div>

      {/* Content Approval Queue */}
      <div className="glass-panel p-5">
        <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Content Approval Queue</h3>
        <div className="space-y-2">
          {contentQueue.map(item => {
            const sc = statusColor(item.status);
            return (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium" style={{ color: '#E8E8F0' }}>{item.title}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs" style={{ color: '#8888A8' }}>{item.date}</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-medium"
                    style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Campaign Timeline */}
      <div className="glass-panel p-5">
        <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Campaign Timeline</h3>
        <div className="space-y-0">
          {milestones.map((ms, i) => (
            <div key={ms.id} className="flex items-start gap-4 pb-4">
              <div className="flex flex-col items-center">
                <div
                  className={`w-3 h-3 rounded-full shrink-0 ${ms.done ? '' : ''}`}
                  style={{
                    background: ms.done ? '#10B981' : 'rgba(255,255,255,0.1)',
                    boxShadow: ms.done ? '0 0 8px rgba(16,185,129,0.4)' : 'none',
                  }}
                />
                {i < milestones.length - 1 && (
                  <div className="w-px flex-1 min-h-[24px]" style={{ background: ms.done ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.06)' }} />
                )}
              </div>
              <div className="flex-1 flex items-center justify-between -mt-0.5">
                <span className="text-sm" style={{ color: ms.done ? '#E8E8F0' : '#8888A8' }}>{ms.title}</span>
                <span className="text-xs" style={{ color: '#8888A8' }}>{ms.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Download Button */}
      <div className="flex justify-center pt-2">
        <button className="btn-magenta rounded-lg px-8 py-3 text-sm font-semibold">
          Download Monthly Report
        </button>
      </div>
    </div>
  );
}
