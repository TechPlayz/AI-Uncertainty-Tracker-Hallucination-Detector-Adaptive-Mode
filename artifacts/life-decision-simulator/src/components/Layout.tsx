import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { Compass, History, Menu, PlusCircle, X } from "lucide-react";
import { useListSimulations } from "@workspace/api-client-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { data: simulations, isLoading } = useListSimulations();

  const sortedSimulations = simulations?.slice().sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ) || [];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-3 text-xl font-display font-bold text-foreground">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)]">
            <Compass className="w-5 h-5 text-white" />
          </div>
          LifeOracle
        </Link>
        <Link href="/">
          <Button variant="glow" className="w-full mt-8 gap-2">
            <PlusCircle className="w-4 h-4" />
            New Simulation
          </Button>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-6">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-2 flex items-center gap-2">
          <History className="w-3 h-3" /> Past Timelines
        </h3>
        {isLoading ? (
          <div className="space-y-3 px-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-card border border-border animate-pulse" />
            ))}
          </div>
        ) : sortedSimulations.length === 0 ? (
          <p className="text-sm text-muted-foreground px-2">No alternate timelines explored yet.</p>
        ) : (
          <div className="space-y-2">
            {sortedSimulations.map((sim) => {
              const isActive = location === `/simulations/${sim.id}`;
              return (
                <Link key={sim.id} href={`/simulations/${sim.id}`}>
                  <div className={cn(
                    "block p-3 rounded-xl border transition-all duration-200 cursor-pointer",
                    isActive 
                      ? "bg-primary/10 border-primary/30 shadow-[0_0_10px_rgba(168,85,247,0.1)]" 
                      : "bg-transparent border-transparent hover:bg-card hover:border-border"
                  )}>
                    <p className="text-sm font-medium text-foreground line-clamp-1">{sim.decision}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(sim.createdAt), "MMM d, yyyy")}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full relative">
      {/* Background Image overlay */}
      <div 
        className="fixed inset-0 z-[-1] opacity-40 mix-blend-screen pointer-events-none"
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}images/cosmic-bg.png)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 border-r border-border bg-background/50 backdrop-blur-xl shrink-0 h-screen sticky top-0">
        <SidebarContent />
      </aside>

      {/* Mobile Header & Sidebar */}
      <div className="lg:hidden fixed top-0 inset-x-0 h-16 border-b border-border bg-background/80 backdrop-blur-lg z-40 flex items-center justify-between px-4">
        <div className="flex items-center gap-3 font-display font-bold text-lg">
          <Compass className="w-5 h-5 text-primary" /> LifeOracle
        </div>
        <button onClick={() => setIsMobileOpen(true)} className="p-2 text-foreground">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setIsMobileOpen(false)} />
          <div className="relative w-80 max-w-[80%] bg-card h-full shadow-2xl flex flex-col border-r border-border">
            <button 
              className="absolute right-4 top-4 p-2 text-muted-foreground hover:text-foreground"
              onClick={() => setIsMobileOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 pt-16 lg:pt-0">
        <div className="flex-1 flex flex-col">
          {children}
        </div>
      </main>
    </div>
  );
}
