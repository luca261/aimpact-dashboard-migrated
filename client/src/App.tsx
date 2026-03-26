import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Home from "./pages/Home";
import Campaigns from "./pages/Campaigns";
import Content from "./pages/Content";
import GeoChecker from "./pages/GeoChecker";
import AdStudio from "./pages/AdStudio";
import SocialHub from "./pages/SocialHub";
import Analytics from "./pages/Analytics";
import Workflows from "./pages/Workflows";
import AITools from "./pages/AITools";
import AgentStatus from "./pages/AgentStatus";
import ErrorCentre from "./pages/ErrorCentre";
import Settings from "./pages/Settings";
import Onboarding from "./pages/Onboarding";
import ClientReport from "./pages/ClientReport";

function Router() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/campaigns" component={Campaigns} />
        <Route path="/content" component={Content} />
        <Route path="/geo-checker" component={GeoChecker} />
        <Route path="/ad-studio" component={AdStudio} />
        <Route path="/social-hub" component={SocialHub} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/workflows" component={Workflows} />
        <Route path="/ai-tools" component={AITools} />
        <Route path="/agent-status" component={AgentStatus} />
        <Route path="/error-centre" component={ErrorCentre} />
        <Route path="/settings" component={Settings} />
        <Route path="/onboarding" component={Onboarding} />
        <Route path="/client-report" component={ClientReport} />
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
