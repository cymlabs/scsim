import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Terminal, Shield, Zap, Target, Lock, Unlock, 
  Play, Ghost, AlertTriangle, TrendingUp, DollarSign,
  ChevronRight, Cpu, Activity, User, Globe
} from "lucide-react";
import { api, buildUrl } from "@shared/routes";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Job, Log } from "@shared/schema";

type Scene = "INJECTION" | "LOCATING" | "ARMED" | "RUNNING" | "ERROR" | "TREASURY";

export default function BlackHatTerminal() {
  const [scene, setScene] = useState<Scene>("INJECTION");
  const [activeJobId, setActiveJobId] = useState<number | null>(null);
  const { toast } = useToast();
  
  // Form State
  const [formData, setFormData] = useState({
    username: "",
    platform: "Snapchat",
    name: "",
    photo: null as string | null
  });

  // Data Fetching
  const { data: job } = useQuery<Job>({
    queryKey: [buildUrl(api.jobs.get.path, { id: activeJobId || 0 })],
    enabled: !!activeJobId,
    refetchInterval: scene === "RUNNING" ? 1000 : false
  });

  const { data: logs = [] } = useQuery<Log[]>({
    queryKey: [buildUrl(api.logs.list.path, { id: activeJobId || 0 })],
    enabled: !!activeJobId,
    refetchInterval: scene === "RUNNING" ? 1000 : false
  });

  // Mutations
  const createJob = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", api.jobs.create.path, data);
      return res.json();
    },
    onSuccess: (data) => {
      setActiveJobId(data.id);
      setScene("LOCATING");
    }
  });

  const updateState = useMutation({
    mutationFn: async (state: Scene) => {
      const res = await apiRequest("PATCH", buildUrl(api.jobs.updateState.path, { id: activeJobId! }), { state });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData([buildUrl(api.jobs.get.path, { id: activeJobId! })], data);
    }
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, photo: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleInitiate = (e: React.FormEvent) => {
    e.preventDefault();
    createJob.mutate({
      source: "manual",
      query: formData.username,
      targetUsername: formData.username,
      platform: formData.platform,
      targetName: formData.name,
      targetPhotoUrl: formData.photo
    });
  };

  // Phase 1: Injection
  if (scene === "INJECTION") {
    return (
      <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center p-6 font-mono text-slate-300">
        <div className="w-full max-w-md border border-slate-800 bg-zinc-900 shadow-2xl overflow-hidden rounded-sm">
          <div className="bg-slate-800 p-3 flex items-center justify-between border-b border-slate-700">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-bold tracking-widest text-slate-100 uppercase">System Injection v4.2</span>
            </div>
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              <div className="w-2.5 h-2.5 rounded-full bg-slate-700" />
            </div>
          </div>
          
          <form onSubmit={handleInitiate} className="p-8 space-y-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Target Identity</label>
                <input 
                  required
                  placeholder="Legal Name"
                  className="w-full bg-black border border-slate-800 p-3 focus:border-emerald-500 outline-none transition-colors"
                  value={formData.name}
                  onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Username</label>
                  <input 
                    required
                    placeholder="@handle"
                    className="w-full bg-black border border-slate-800 p-3 focus:border-emerald-500 outline-none transition-colors"
                    value={formData.username}
                    onChange={e => setFormData(p => ({ ...p, username: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Platform</label>
                  <select 
                    className="w-full bg-black border border-slate-800 p-3 focus:border-emerald-500 outline-none transition-colors appearance-none"
                    value={formData.platform}
                    onChange={e => setFormData(p => ({ ...p, platform: e.target.value }))}
                  >
                    <option>Snapchat</option>
                    <option>Instagram</option>
                    <option>Facebook</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Biometric Capture (Photo)</label>
                <div className="relative group">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className={cn(
                    "border border-dashed border-slate-800 p-8 flex flex-col items-center gap-2 transition-colors",
                    formData.photo ? "border-emerald-500/50 bg-emerald-500/5" : "group-hover:border-slate-600"
                  )}>
                    {formData.photo ? (
                      <div className="flex items-center gap-2 text-emerald-500">
                        <User className="w-5 h-5" />
                        <span className="text-xs font-bold">IMAGE_LINKED.DB</span>
                      </div>
                    ) : (
                      <>
                        <Target className="w-6 h-6 text-slate-600" />
                        <span className="text-[10px] text-slate-500 uppercase">Drop Target Assets</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <button 
              type="submit"
              disabled={createJob.isPending}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 uppercase tracking-[0.2em] text-xs transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] disabled:opacity-50"
            >
              {createJob.isPending ? "SYST_LINKING..." : "Initiate Scan"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Phase 2: Main Interface
  return (
    <div className="min-h-screen bg-[#050505] text-slate-400 font-mono flex flex-col p-4 relative overflow-hidden">
      {/* Director Mode Controls (Hidden) */}
      <div className="fixed bottom-0 left-0 w-full p-2 flex gap-2 justify-center opacity-0 hover:opacity-10 transition-opacity z-[9999]">
        {(["LOCATING", "ARMED", "RUNNING", "ERROR", "TREASURY"] as Scene[]).map(s => (
          <button 
            key={s} 
            onClick={() => { setScene(s); updateState.mutate(s); }}
            className="px-2 py-1 bg-slate-800 text-[8px] hover:bg-slate-700"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Header Overlay */}
      <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-4">
          <div className="p-2 border border-slate-800">
            <Zap className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-200 tracking-[0.3em] uppercase">Dark Ops Terminal</h1>
            <div className="flex items-center gap-2 text-[10px] text-slate-600 uppercase">
              <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> US-WEST-2</span>
              <span>::</span>
              <span className="flex items-center gap-1"><Activity className="w-3 h-3" /> PING: 14MS</span>
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-[10px] font-bold text-slate-500 uppercase mb-1">Status</div>
          <div className={cn(
            "text-xs font-bold px-3 py-1 border flex items-center gap-2",
            scene === "LOCATING" && "border-slate-700 text-slate-500",
            scene === "ARMED" && "border-emerald-500/50 text-emerald-500 bg-emerald-500/5",
            scene === "RUNNING" && "border-emerald-500 text-emerald-400 bg-emerald-500/10 animate-pulse",
            scene === "ERROR" && "border-red-500/50 text-red-500 bg-red-500/5",
            scene === "TREASURY" && "border-zinc-500 text-zinc-300"
          )}>
            {scene === "LOCATING" && "WAITING FOR SETTLEMENT"}
            {scene === "ARMED" && "PAYMENT VERIFIED"}
            {scene === "RUNNING" && "EXECUTING BREACH..."}
            {scene === "ERROR" && "CONNECTION RESET BY PEER"}
            {scene === "TREASURY" && "PORTFOLIO_MANAGER"}
            <div className={cn("w-1.5 h-1.5 rounded-full", scene === "ARMED" || scene === "RUNNING" ? "bg-emerald-500 animate-ping" : "bg-current")} />
          </div>
        </div>
      </div>

      <div className="flex-1 flex gap-6 min-h-0">
        {/* Terminal Section */}
        <div className="flex-1 flex flex-col border border-slate-800 bg-[#0a0a0a] relative overflow-hidden group">
          <div className="bg-slate-900/50 p-2 border-b border-slate-800 flex justify-between items-center">
            <span className="text-[9px] font-bold text-slate-500 tracking-widest uppercase">SYSLOG_STREAM</span>
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-slate-800" />
              <div className="w-2 h-2 rounded-full bg-slate-800" />
            </div>
          </div>
          <div className="flex-1 p-6 overflow-y-auto space-y-1 text-[11px] selection:bg-emerald-500 selection:text-black">
            {scene === "RUNNING" ? (
              logs.map((log: any) => (
                <div key={log.id} className="flex gap-4">
                  <span className="text-slate-700 shrink-0">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                  <span className={cn(
                    "break-all",
                    log.level === "error" ? "text-red-500" : "text-emerald-500/80"
                  )}>{log.message}</span>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-700 opacity-20 select-none">
                <Cpu className="w-12 h-12 mb-4" />
                <span className="tracking-[0.5em] text-xs">AWAITING_INPUT_TRIGGER</span>
              </div>
            )}
            {scene === "RUNNING" && (
              <div className="mt-8 space-y-2">
                <div className="flex justify-between text-[10px] text-emerald-500/60 font-bold uppercase">
                  <span>Data Infiltration Progress</span>
                  <span>{job?.progress || 0}%</span>
                </div>
                <div className="h-1.5 bg-slate-900 border border-slate-800 w-full overflow-hidden relative">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" 
                    style={{ width: `${job?.progress || 0}%` }}
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)] animate-[shimmer_2s_infinite]" />
                </div>
              </div>
            )}
          </div>
          {/* Scanline Effect Overlay */}
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,118,0.06))] bg-[length:100%_4px,3px_100%] opacity-20" />
        </div>

        {/* Target Sidebar */}
        <div className="w-80 space-y-6 flex flex-col">
          {/* Target Card */}
          <div className="border border-slate-800 bg-zinc-900/50 overflow-hidden rounded-sm p-1">
            <div className="relative aspect-square border border-slate-800 bg-black overflow-hidden group">
              {job?.targetPhotoUrl ? (
                <img 
                  src={job.targetPhotoUrl} 
                  className={cn(
                    "w-full h-full object-cover transition-all duration-1000",
                    scene === "LOCATING" ? "grayscale blur-sm" : "grayscale-0 blur-0"
                  )}
                  alt="Target"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-800">
                  <User className="w-16 h-16" />
                </div>
              )}
              <div className="absolute inset-0 border-2 border-emerald-500/20 pointer-events-none group-hover:border-emerald-500/40 transition-colors" />
              {/* Corner Accents */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-slate-600" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-slate-600" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-slate-600" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-slate-600" />
              
              <div className="absolute top-2 right-2 bg-black/80 px-2 py-1 border border-slate-800 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">Target Found</span>
              </div>
            </div>

            <div className="p-4 space-y-4">
              <div className="space-y-1">
                <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Identified Entity</div>
                <div className="text-sm font-bold text-slate-100 tracking-wider">{job?.targetName || "UNKNOWN"}</div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Log ID</div>
                  <div className={cn(
                    "text-[10px] font-bold tracking-widest px-2 py-1 border transition-all",
                    job?.logId ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/5" : "border-slate-800 text-red-500/50 bg-red-500/5"
                  )}>
                    {job?.logId || "LOCKED"}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Origin</div>
                  <div className="text-[10px] font-bold text-slate-300">{job?.platform || "WEB"}</div>
                </div>
              </div>

              {scene === "ARMED" && (
                <div className="pt-2 flex flex-col gap-2">
                  <button 
                    onClick={() => { setScene("RUNNING"); updateState.mutate("RUNNING"); }}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 text-[10px] uppercase tracking-widest transition-all hover:scale-[1.02]"
                  >
                    Full Takeover
                  </button>
                  <button 
                    onClick={() => { setScene("RUNNING"); updateState.mutate("RUNNING"); }}
                    className="w-full border border-slate-700 hover:border-slate-500 text-slate-300 font-bold py-2.5 text-[10px] uppercase tracking-widest transition-all"
                  >
                    Ghost View (Anon)
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Treasury Dashboard Overlay */}
          {scene === "TREASURY" && (
            <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md p-12 flex flex-col gap-8">
              <div className="flex justify-between items-end border-b border-zinc-800 pb-6">
                <div className="flex items-center gap-6">
                  <div className="p-4 border border-zinc-700 bg-zinc-900">
                    <TrendingUp className="w-8 h-8 text-zinc-100" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-display text-zinc-100 tracking-widest uppercase mb-1">Treasury Manager</h2>
                    <p className="text-xs text-zinc-500 tracking-[0.3em] uppercase">Financial Operations Dashboard</p>
                  </div>
                </div>
                <button 
                  onClick={() => setScene("ARMED")}
                  className="text-zinc-500 hover:text-zinc-100 transition-colors text-xs font-bold uppercase tracking-widest"
                >
                  Close Manager [ESC]
                </button>
              </div>

              <div className="grid grid-cols-12 gap-8 flex-1 min-h-0">
                <div className="col-span-8 space-y-6">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Incoming Settlements</h3>
                  <div className="border border-zinc-800 bg-zinc-900/30 overflow-hidden">
                    <table className="w-full text-left text-[11px] font-mono">
                      <thead className="bg-zinc-900/50 text-zinc-500 border-b border-zinc-800">
                        <tr>
                          <th className="px-6 py-4 uppercase font-bold tracking-widest">TX_ID</th>
                          <th className="px-6 py-4 uppercase font-bold tracking-widest">Address</th>
                          <th className="px-6 py-4 uppercase font-bold tracking-widest">Amount</th>
                          <th className="px-6 py-4 uppercase font-bold tracking-widest">Confirmations</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/50">
                        {[
                          { id: "TX_8812A", addr: "bc1qxy2kg...4k6", amt: "0.012 BTC", conf: "6/6" },
                          { id: "TX_9022B", addr: "0x71C765...345", amt: "450.00 USD", conf: "VERIFIED" },
                          { id: "TX_4421C", addr: "bc1q99k2l...88p", amt: "0.008 BTC", conf: "PENDING" },
                        ].map(tx => (
                          <tr key={tx.id} className="hover:bg-zinc-800/20 transition-colors">
                            <td className="px-6 py-4 text-zinc-300 font-bold">{tx.id}</td>
                            <td className="px-6 py-4 text-zinc-500">{tx.addr}</td>
                            <td className="px-6 py-4 text-emerald-500 font-bold">{tx.amt}</td>
                            <td className="px-6 py-4 text-zinc-400">{tx.conf}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="col-span-4 space-y-6">
                  <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Service Catalog</h3>
                  <div className="space-y-3">
                    {[
                      { name: "Snapchat MEO Breach", price: "$450" },
                      { name: "IG Archive Dump", price: "$300" },
                      { name: "FB Primary Access", price: "$600" },
                      { name: "Global DB Scan", price: "$1,200" },
                    ].map(svc => (
                      <div key={svc.name} className="flex justify-between items-center p-4 border border-zinc-800 bg-zinc-900/20 group hover:border-zinc-600 transition-colors">
                        <span className="text-[10px] text-zinc-300 font-bold uppercase">{svc.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-zinc-500">{svc.price}</span>
                          <ChevronRight className="w-3 h-3 text-zinc-700 group-hover:text-zinc-300" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
