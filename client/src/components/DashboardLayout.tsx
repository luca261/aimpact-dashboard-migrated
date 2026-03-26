import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { getLoginUrl } from "@/const";
import { useIsMobile } from "@/hooks/useMobile";
import { LogOut, PanelLeft } from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from './DashboardLayoutSkeleton';
import { Button } from "./ui/button";

interface MenuItem {
  label: string;
  path: string;
  adminOnly?: boolean;
}

const allMenuItems: MenuItem[] = [
  { label: "Dashboard", path: "/" },
  { label: "Campaigns", path: "/campaigns" },
  { label: "Content", path: "/content" },
  { label: "GEO/AGEO Checker", path: "/geo-checker", adminOnly: true },
  { label: "Ad Studio", path: "/ad-studio", adminOnly: true },
  { label: "Social Hub", path: "/social-hub", adminOnly: true },
  { label: "Analytics", path: "/analytics" },
  { label: "Workflows", path: "/workflows", adminOnly: true },
  { label: "AI Tools", path: "/ai-tools" },
  { label: "Agent Status", path: "/agent-status", adminOnly: true },
  { label: "Error Centre", path: "/error-centre", adminOnly: true },
  { label: "Settings", path: "/settings" },
  { label: "Onboarding", path: "/onboarding" },
  { label: "Client Report", path: "/client-report" },
];

function getMenuItems(role: string | undefined): MenuItem[] {
  if (role === "admin") return allMenuItems;
  return allMenuItems.filter(item => !item.adminOnly);
}

const SIDEBAR_WIDTH_KEY = "sidebar-width";
const DEFAULT_WIDTH = 260;
const MIN_WIDTH = 200;
const MAX_WIDTH = 400;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();

  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);

  if (loading) {
    return <DashboardLayoutSkeleton />
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen aurora-glow">
        <div className="flex flex-col items-center gap-8 p-8 max-w-md w-full">
          <div className="flex flex-col items-center gap-4">
            <h1 className="text-4xl font-bold tracking-tight text-center" style={{ color: '#FFD700' }}>
              AiMPACT
            </h1>
            <p className="text-xs tracking-[0.3em] uppercase" style={{ color: '#8888A8' }}>
              Heart. Purpose. Growth.
            </p>
          </div>
          <div className="flex flex-col items-center gap-6">
            <h2 className="text-xl font-semibold tracking-tight text-center" style={{ color: '#E8E8F0' }}>
              Sign in to continue
            </h2>
            <p className="text-sm text-center" style={{ color: '#8888A8' }}>
              Access the AiMPACT Agentic AI SEO-GEO Amplifier dashboard.
            </p>
          </div>
          <Button
            onClick={() => { window.location.href = getLoginUrl(); }}
            size="lg"
            className="w-full btn-magenta shadow-lg hover:shadow-xl transition-all text-white font-semibold"
          >
            Sign in
          </Button>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider
      style={{
        "--sidebar-width": `${sidebarWidth}px`,
      } as CSSProperties}
    >
      <DashboardLayoutContent setSidebarWidth={setSidebarWidth}>
        {children}
      </DashboardLayoutContent>
    </SidebarProvider>
  );
}

type DashboardLayoutContentProps = {
  children: React.ReactNode;
  setSidebarWidth: (width: number) => void;
};

function DashboardLayoutContent({
  children,
  setSidebarWidth,
}: DashboardLayoutContentProps) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const menuItems = getMenuItems(user?.role);
  const activeMenuItem = menuItems.find(item => item.path === location);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isCollapsed) setIsResizing(false);
  }, [isCollapsed]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const sidebarLeft = sidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) setSidebarWidth(newWidth);
    };
    const handleMouseUp = () => setIsResizing(false);
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setSidebarWidth]);

  return (
    <div className="aurora-bg min-h-screen w-full flex">
      <div className="relative" ref={sidebarRef} style={{ zIndex: 10 }}>
        <Sidebar collapsible="icon" className="border-r border-white/[0.06]" disableTransition={isResizing}>
          <SidebarHeader className="h-16 justify-center" style={{ background: '#080810' }}>
            <div className="flex items-center gap-3 px-2 transition-all w-full">
              <button
                onClick={toggleSidebar}
                className="h-8 w-8 flex items-center justify-center hover:bg-white/5 rounded-lg transition-colors focus:outline-none shrink-0"
                aria-label="Toggle navigation"
              >
                <PanelLeft className="h-4 w-4" style={{ color: '#8888A8' }} />
              </button>
              {!isCollapsed ? (
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-bold text-lg tracking-tight truncate" style={{ color: '#FFD700' }}>
                    AiMPACT
                  </span>
                  {user?.role === "admin" && (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded badge-magenta">
                      Admin
                    </span>
                  )}
                </div>
              ) : null}
            </div>
          </SidebarHeader>

          <SidebarContent className="gap-0" style={{ background: '#080810' }}>
            <SidebarMenu className="px-2 py-1">
              {menuItems.map(item => {
                const isActive = location === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => setLocation(item.path)}
                      tooltip={item.label}
                      className={`h-9 transition-all font-normal text-sm rounded-lg ${
                        isActive
                          ? "sidebar-item-active font-medium"
                          : "text-[#8888A8] hover:text-[#E8E8F0] hover:bg-white/[0.04]"
                      }`}
                    >
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-3" style={{ background: '#080810' }}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 rounded-lg px-1 py-1 hover:bg-white/5 transition-colors w-full text-left group-data-[collapsible=icon]:justify-center focus:outline-none">
                  <Avatar className="h-9 w-9 shrink-0" style={{ border: '1px solid rgba(0, 229, 255, 0.2)' }}>
                    <AvatarFallback className="text-xs font-medium" style={{ background: '#151A2E', color: '#00E5FF' }}>
                      {user?.name?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                    <p className="text-sm font-medium truncate leading-none" style={{ color: '#E8E8F0' }}>
                      {user?.name || "-"}
                    </p>
                    <p className="text-xs truncate mt-1.5" style={{ color: '#8888A8' }}>
                      {user?.email || "-"}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48" style={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.06)' }}>
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-red-400 focus:text-red-400 focus:bg-red-500/10"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
        <div
          className={`absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-cyan-500/20 transition-colors ${isCollapsed ? "hidden" : ""}`}
          onMouseDown={() => { if (isCollapsed) return; setIsResizing(true); }}
          style={{ zIndex: 50 }}
        />
      </div>

      <SidebarInset className="relative z-[1]">
        {isMobile && (
          <div className="flex h-14 items-center justify-between px-2 backdrop-blur-md sticky top-0 z-40" style={{ background: 'rgba(11,11,20,0.9)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-2">
              <SidebarTrigger className="h-9 w-9 rounded-lg" />
              <div className="flex items-center gap-3">
                <span className="tracking-tight font-medium" style={{ color: '#E8E8F0' }}>
                  {activeMenuItem?.label ?? "AiMPACT"}
                </span>
              </div>
            </div>
          </div>
        )}
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </SidebarInset>
    </div>
  );
}
