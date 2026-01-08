import { useEffect, useRef } from "react";
import { useRoute } from "wouter";
import { useJob, useJobLogs } from "@/hooks/use-jobs";
import { MatrixLoader } from "@/components/MatrixLoader";
import { TerminalCard } from "@/components/TerminalCard";
import { format } from "date-fns";
import { Terminal, Cpu, Activity, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function JobDetails() {
  const [match, params] = useRoute("/jobs/:id");
  const id = parseInt(params?.id || "0");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { data: job, isLoading: jobLoading, error: jobError } = useJob(id);
  const { data: logs, isLoading: logsLoading } = useJobLogs(id);

  // Auto-scroll logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  if (jobLoading) return <div className="p-12 pl-80"><MatrixLoader /></div>;
  if (jobError) return <div className="p-12 pl-80 text-destructive font-bold">CRITICAL ERROR: JOB NOT FOUND</div>;

  return (
    <div className="min-h-screen bg-background pl-64 p-8">
      <div className="max-w-6xl mx-auto space-y-6 h-[calc(100vh-4rem)] flex flex-col">
        
        {/* Header */}
        <div className="flex justify-between items-start border-b border-primary/20 pb-6">
          <div>
            <div className="flex items-center gap-3 text-primary/60 mb-1">
              <Terminal className="w-4 h-4" />
              <span className="text-xs tracking-widest">OPERATION ID :: {id.toString().padStart(4, '0')}</span>
            </div>
            <h1 className="text-4xl text-white font-display uppercase">{job?.query}</h1>
            <div className="flex items-center gap-4 mt-2">
              <span className="px-2 py-0.5 border border-primary/30 text-xs text-primary bg-primary/10">
                SOURCE: {job?.source.toUpperCase()}
              </span>
              <span className="text-xs text-primary/60 font-mono">
                {format(new Date(job?.createdAt || 0), 'yyyy-MM-dd HH:mm:ss')}
              </span>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs text-primary/50 uppercase tracking-widest mb-1">Current Status</div>
            <div className={cn(
              "text-2xl font-display uppercase flex items-center gap-2 justify-end",
              job?.status === 'running' ? "text-secondary animate-pulse" : 
              job?.status === 'failed' ? "text-destructive" : "text-primary"
            )}>
              {job?.status}
              {job?.status === 'running' && <Activity className="w-6 h-6" />}
              {job?.status === 'failed' && <AlertCircle className="w-6 h-6" />}
            </div>
          </div>
        </div>

        {/* Main Interface Grid */}
        <div className="flex-1 grid grid-cols-3 gap-6 min-h-0">
          
          {/* System Status Panel */}
          <div className="col-span-1 space-y-6">
            <TerminalCard title="System Resources">
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-primary/70">
                    <span>CPU LOAD</span>
                    <span>89%</span>
                  </div>
                  <div className="h-1 bg-primary/20 w-full overflow-hidden">
                    <div className="h-full bg-primary w-[89%] animate-pulse" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-primary/70">
                    <span>MEMORY</span>
                    <span>42%</span>
                  </div>
                  <div className="h-1 bg-primary/20 w-full overflow-hidden">
                    <div className="h-full bg-secondary w-[42%]" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-primary/70">
                    <span>NETWORK</span>
                    <span>12.4 MB/s</span>
                  </div>
                  <div className="h-1 bg-primary/20 w-full overflow-hidden">
                    <div className="h-full bg-accent w-[65%] animate-pulse" />
                  </div>
                </div>
              </div>
            </TerminalCard>
            
            <TerminalCard title="Target Metadata">
              <div className="text-xs font-mono space-y-2 text-primary/80">
                <p>TARGET: <span className="text-white">{job?.query}</span></p>
                <p>PROTOCOL: <span className="text-white">HTTPS/TLS 1.3</span></p>
                <p>PROXY: <span className="text-secondary">ROTATING_RESIDENTIAL</span></p>
                <p>THREADS: <span className="text-white">4</span></p>
              </div>
            </TerminalCard>
          </div>

          {/* Terminal Logs */}
          <div className="col-span-2">
            <TerminalCard title="Data Stream" className="h-full flex flex-col bg-black border-primary/50">
              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto font-mono text-sm space-y-1 pr-2 scrollbar-thin scrollbar-thumb-primary/50 scrollbar-track-transparent"
              >
                {logsLoading ? (
                  <div className="flex items-center gap-2 text-primary/50 animate-pulse">
                    <Cpu className="w-4 h-4" /> ESTABLISHING LINK...
                  </div>
                ) : logs?.length === 0 ? (
                  <div className="text-primary/30 text-center py-10">Waiting for data stream...</div>
                ) : (
                  logs?.map((log) => (
                    <div key={log.id} className="flex gap-3 hover:bg-primary/5 p-0.5 rounded">
                      <span className="text-primary/40 text-xs whitespace-nowrap">
                        [{format(new Date(log.timestamp || 0), 'HH:mm:ss.ms')}]
                      </span>
                      <span className={cn(
                        "break-all",
                        log.level === 'error' ? "text-destructive font-bold" :
                        log.level === 'warning' ? "text-secondary" :
                        log.level === 'success' ? "text-primary font-bold" :
                        "text-primary/80"
                      )}>
                        {log.level === 'info' && <span className="text-primary/50 mr-2">{'>'}</span>}
                        {log.message}
                      </span>
                    </div>
                  ))
                )}
                {job?.status === 'running' && (
                  <div className="h-4 w-2 bg-primary animate-pulse inline-block ml-2" />
                )}
              </div>
            </TerminalCard>
          </div>

        </div>
      </div>
    </div>
  );
}
