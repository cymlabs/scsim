import { useJobs } from "@/hooks/use-jobs";
import { TerminalCard } from "@/components/TerminalCard";
import { MatrixLoader } from "@/components/MatrixLoader";
import { CyberButton } from "@/components/CyberButton";
import { Activity, Clock, Server, Play, CheckCircle, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { data: jobs, isLoading } = useJobs();

  if (isLoading) return <div className="p-12 pl-80"><MatrixLoader /></div>;

  const runningJobs = jobs?.filter(j => j.status === "running").length || 0;
  const completedJobs = jobs?.filter(j => j.status === "completed").length || 0;

  return (
    <div className="min-h-screen bg-background pl-64">
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-end border-b border-primary/20 pb-4">
          <div>
            <h2 className="text-3xl text-white mb-2">Mission Control</h2>
            <p className="text-primary/60 font-mono text-sm">
              SYSTEM STATUS: <span className="text-primary animate-pulse">ONLINE</span> :: {jobs?.length} OPERATIONS LOGGED
            </p>
          </div>
          <Link href="/initiate">
            <CyberButton>
              <Play className="w-4 h-4" /> New Operation
            </CyberButton>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <TerminalCard title="Active Threads" className="border-primary/50">
            <div className="flex items-center justify-between">
              <div className="text-4xl font-display text-primary">{runningJobs}</div>
              <Activity className="w-8 h-8 text-primary animate-pulse" />
            </div>
          </TerminalCard>
          
          <TerminalCard title="Archives" className="border-secondary/50">
            <div className="flex items-center justify-between">
              <div className="text-4xl font-display text-secondary">{completedJobs}</div>
              <Server className="w-8 h-8 text-secondary" />
            </div>
          </TerminalCard>

          <TerminalCard title="System Load" className="border-accent/50">
            <div className="flex items-center justify-between">
              <div className="text-4xl font-display text-accent">34%</div>
              <Clock className="w-8 h-8 text-accent" />
            </div>
          </TerminalCard>
        </div>

        {/* Active Operations List */}
        <div className="space-y-4">
          <h3 className="text-primary/80 text-xl border-l-4 border-primary pl-4">Operation Log</h3>
          
          <div className="grid gap-4">
            {jobs?.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-primary/30 text-primary/40 font-mono">
                NO OPERATIONS DETECTED. INITIATE SEQUENCE.
              </div>
            ) : (
              jobs?.map((job) => (
                <div 
                  key={job.id} 
                  className="bg-primary/5 border border-primary/20 p-4 hover:border-primary/60 transition-colors group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20">
                    <Activity className="w-24 h-24 rotate-12" />
                  </div>
                  
                  <div className="flex justify-between items-center relative z-10">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-xs font-bold px-2 py-0.5 bg-primary/20 text-primary border border-primary/30">
                          ID: {job.id.toString().padStart(4, '0')}
                        </span>
                        <span className="text-white font-display text-lg uppercase tracking-wider">
                          {job.query}
                        </span>
                      </div>
                      <div className="flex gap-4 text-xs text-primary/60 font-mono">
                        <span>SOURCE: {job.source.toUpperCase()}</span>
                        <span>{format(new Date(job.createdAt || 0), 'yyyy-MM-dd HH:mm:ss')}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-xs uppercase tracking-widest mb-1 text-primary/50">Status</div>
                        <div className={cn(
                          "font-bold uppercase flex items-center gap-2",
                          job.status === "running" ? "text-secondary animate-pulse" : 
                          job.status === "completed" ? "text-primary" : 
                          job.status === "failed" ? "text-destructive" : "text-white"
                        )}>
                          {job.status === "running" && <Activity className="w-4 h-4" />}
                          {job.status === "completed" && <CheckCircle className="w-4 h-4" />}
                          {job.status === "failed" && <AlertTriangle className="w-4 h-4" />}
                          {job.status}
                        </div>
                      </div>
                      
                      <Link href={`/jobs/${job.id}`}>
                        <CyberButton size="sm" variant="secondary">
                          Access Terminal
                        </CyberButton>
                      </Link>
                    </div>
                  </div>
                  
                  {/* Progress Bar for running jobs */}
                  {job.status === 'running' && (
                    <div className="absolute bottom-0 left-0 h-1 bg-secondary animate-[loading_2s_ease-in-out_infinite] w-full origin-left" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
