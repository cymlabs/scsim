import { Link, useLocation } from "wouter";
import { Terminal, Activity, Database, Shield, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Mission Control", icon: Activity },
    { href: "/initiate", label: "Initiate Sequence", icon: Zap },
    { href: "/intel", label: "Intel Vault", icon: Database },
  ];

  return (
    <aside className="w-64 border-r border-primary/20 bg-black/90 flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-6 border-b border-primary/20">
        <h1 className="text-2xl text-primary font-display flex items-center gap-2">
          <Terminal className="w-6 h-6" />
          SNAP_SCRAPER
        </h1>
        <p className="text-[10px] text-primary/50 mt-1 uppercase tracking-widest">
          v2.0.4.beta :: UNSECURE
        </p>
      </div>

      <nav className="flex-1 py-6 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className={cn(
              "flex items-center gap-3 px-4 py-3 border border-transparent transition-all duration-200 group",
              isActive 
                ? "bg-primary/10 border-primary text-primary shadow-[0_0_10px_rgba(0,255,65,0.2)]" 
                : "text-primary/50 hover:text-primary hover:border-primary/30 hover:bg-primary/5"
            )}>
              <item.icon className={cn("w-5 h-5", isActive && "animate-pulse")} />
              <span className="font-bold tracking-wider text-sm">{item.label}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 bg-primary rounded-full animate-ping" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-primary/20">
        <div className="flex items-center gap-2 text-xs text-destructive">
          <Shield className="w-4 h-4" />
          <span className="font-bold animate-pulse">SYSTEM COMPROMISED</span>
        </div>
      </div>
    </aside>
  );
}
