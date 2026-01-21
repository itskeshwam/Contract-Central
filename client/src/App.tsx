import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import NotFound from "@/pages/not-found";

// Pages
import Home from "@/pages/Home";
import CreateBlueprint from "@/pages/CreateBlueprint";
import CreateContract from "@/pages/CreateContract";
import ViewContract from "@/pages/ViewContract";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/blueprints/new" component={CreateBlueprint} />
      <Route path="/contracts/new" component={CreateContract} />
      <Route path="/contracts/:id" component={ViewContract} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground">
          <Navigation />
          <Router />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
