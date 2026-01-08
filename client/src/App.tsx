import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/Sidebar";

import Dashboard from "@/pages/Dashboard";
import NewJob from "@/pages/NewJob";
import JobDetails from "@/pages/JobDetails";
import Artifacts from "@/pages/Artifacts";
import BlackHatTerminal from "@/pages/BlackHatTerminal";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={BlackHatTerminal} />
      <Route path="/admin" component={Dashboard} />
      <Route path="/initiate" component={NewJob} />
      <Route path="/jobs/:id" component={JobDetails} />
      <Route path="/intel" component={Artifacts} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground font-mono selection:bg-primary selection:text-black">
          <Router />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
