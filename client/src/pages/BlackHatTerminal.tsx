import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Terminal, Shield, Zap, Target, Lock, Unlock, 
  Play, Ghost, AlertTriangle, TrendingUp, DollarSign,
  ChevronRight, Cpu, Activity, User, Globe, CheckCircle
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
    <div className="min-h-screen bg-[#050505] text-slate-400 font-mono flex flex-col relative overflow-hidden selection:bg-emerald-500/30">
      {/* Dynamic Scanline Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,118,0.06))] bg-[length:100%_2px,1px_100%]" />
      
      {/* Director Mode Controls (Hidden) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex gap-1 p-1 bg-black/80 border border-slate-800 rounded opacity-0 hover:opacity-100 transition-all duration-300 z-[9999] scale-75">
        {(["INJECTION", "LOCATING", "ARMED", "RUNNING", "ERROR", "TREASURY"] as Scene[]).map(s => (
          <button 
            key={s} 
            onClick={() => { setScene(s); if (s !== "INJECTION") updateState.mutate(s); }}
            className={cn(
              "px-2 py-1 text-[8px] font-bold uppercase tracking-tighter transition-colors",
              scene === s ? "bg-emerald-600 text-white" : "text-slate-500 hover:text-slate-300"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Main Interface Content */}
      <div className="flex-1 flex flex-col p-6 max-w-[1600px] mx-auto w-full">
        {/* Header Section */}
        <div className="flex justify-between items-start mb-8 border-b border-slate-800/60 pb-6">
          <div className="flex items-center gap-5">
            <div className="p-3 border border-slate-700 bg-slate-900/50 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
              <Zap className={cn("w-6 h-6", scene === "RUNNING" ? "text-emerald-400 animate-pulse" : "text-emerald-500")} />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-lg font-bold text-slate-100 tracking-[0.4em] uppercase">Black_Hat_OS</h1>
                <span className="text-[10px] px-1.5 py-0.5 border border-slate-800 text-slate-500 font-bold tracking-widest uppercase">v4.2.0-STABLE</span>
              </div>
              <div className="flex items-center gap-4 text-[10px] text-slate-500 uppercase tracking-[0.1em]">
                <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> NODE: US-WEST-INTEL</span>
                <span className="w-1 h-1 rounded-full bg-slate-700" />
                <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" /> UPLINK: 14MS</span>
                <span className="w-1 h-1 rounded-full bg-slate-700" />
                <span className="flex items-center gap-1.5 text-emerald-500/60"><Shield className="w-3.5 h-3.5" /> ENCRYPTION: AES-256</span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-2">Operation Status</div>
            <div className={cn(
              "text-[11px] font-bold px-4 py-1.5 border transition-all duration-500 tracking-[0.1em] flex items-center gap-3",
              scene === "LOCATING" && "border-slate-700 text-slate-400 bg-slate-900/40",
              scene === "ARMED" && "border-emerald-500/40 text-emerald-400 bg-emerald-500/5 shadow-[0_0_10px_rgba(16,185,129,0.1)]",
              scene === "RUNNING" && "border-emerald-500 text-emerald-400 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.2)] animate-pulse",
              scene === "ERROR" && "border-red-500/40 text-red-500 bg-red-500/5 shadow-[0_0_10px_rgba(239,68,68,0.1)]",
              scene === "TREASURY" && "border-zinc-600 text-zinc-300 bg-zinc-900/50"
            )}>
              {scene === "LOCATING" && "WAITING_FOR_SETTLEMENT"}
              {scene === "ARMED" && "PAYMENT_VERIFIED_READY"}
              {scene === "RUNNING" && "EXECUTING_BREACH_SEQUENCE"}
              {scene === "ERROR" && "FATAL_CONNECTION_RESET"}
              {scene === "TREASURY" && "PORTFOLIO_MANAGER_ACTIVE"}
              <div className={cn(
                "w-1.5 h-1.5 rounded-full", 
                scene === "ARMED" || scene === "RUNNING" ? "bg-emerald-500 animate-ping" : 
                scene === "ERROR" ? "bg-red-500" : "bg-slate-600"
              )} />
            </div>
          </div>
        </div>

        <div className="flex-1 flex gap-8 min-h-0">
          {/* Main Workspace (Terminal/Error/Treasury) */}
          <div className="flex-1 flex flex-col gap-6">
            {scene === "ERROR" ? (
              <div className="flex-1 border border-red-500/30 bg-red-500/5 flex flex-col items-center justify-center p-12 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.1),transparent_70%)]" />
                <AlertTriangle className="w-20 h-20 text-red-500 mb-6 animate-bounce" />
                <h2 className="text-4xl font-bold text-red-500 tracking-[0.5em] uppercase mb-4">Critical Failure</h2>
                <div className="max-w-md space-y-2 font-bold uppercase tracking-widest text-sm text-red-400/80">
                  <p className="border-b border-red-500/20 pb-2">Reason: Connection Reset by Peer</p>
                  <p className="border-b border-red-500/20 pb-2">Error_Code: 0xDEADBEEF</p>
                  <p>System protocol terminated by host firewall</p>
                </div>
                <button 
                  onClick={() => setScene("INJECTION")}
                  className="mt-12 px-8 py-3 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-all uppercase text-xs tracking-[0.3em] font-bold"
                >
                  Return to Injection
                </button>
              </div>
            ) : scene === "TREASURY" ? (
              <div className="flex-1 border border-zinc-700 bg-zinc-900/20 flex flex-col p-8 relative">
                <div className="flex justify-between items-center mb-10 border-b border-zinc-800/60 pb-6">
                  <div className="flex items-center gap-4">
                    <TrendingUp className="w-8 h-8 text-zinc-100" />
                    <h2 className="text-2xl font-bold text-zinc-100 tracking-[0.3em] uppercase">Treasury_Alpha</h2>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Available Balance</div>
                    <div className="text-xl text-emerald-500 font-bold tracking-wider">1.4284 BTC</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-10 flex-1 min-h-0">
                  <div className="space-y-6 flex flex-col">
                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.2em] border-l-2 border-zinc-700 pl-3">Settlement Stream</h3>
                    <div className="flex-1 border border-zinc-800 bg-zinc-950/50 overflow-auto">
                      <table className="w-full text-[10px] text-left">
                        <thead className="bg-zinc-900 sticky top-0">
                          <tr>
                            <th className="px-4 py-3 text-zinc-500 uppercase tracking-widest">ID</th>
                            <th className="px-4 py-3 text-zinc-500 uppercase tracking-widest">Asset</th>
                            <th className="px-4 py-3 text-zinc-500 uppercase tracking-widest">Value</th>
                            <th className="px-4 py-3 text-zinc-500 uppercase tracking-widest">Conf</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/30">
                          {[
                            { id: "A-88", asset: "BTC", val: "0.0120", conf: "VERIFIED" },
                            { id: "B-92", asset: "USD", val: "450.00", conf: "VERIFIED" },
                            { id: "C-44", asset: "BTC", val: "0.0084", conf: "6/6" },
                            { id: "D-21", asset: "ETH", val: "0.1500", conf: "PENDING" },
                          ].map(tx => (
                            <tr key={tx.id} className="hover:bg-zinc-800/40 transition-colors">
                              <td className="px-4 py-3 text-zinc-100 font-bold">{tx.id}</td>
                              <td className="px-4 py-3 text-zinc-500">{tx.asset}</td>
                              <td className="px-4 py-3 text-emerald-500 font-bold">{tx.val}</td>
                              <td className="px-4 py-3 text-zinc-400">{tx.conf}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.2em] border-l-2 border-zinc-700 pl-3">Ops Inventory</h3>
                    <div className="grid gap-3">
                      {[
                        { name: "Snapchat MEO Breach", price: "$450" },
                        { name: "IG Archive Dump", price: "$300" },
                        { name: "FB Primary Access", price: "$600" },
                        { name: "System Node Lease", price: "$120/d" },
                      ].map(svc => (
                        <div key={svc.name} className="flex justify-between items-center p-4 border border-zinc-800 hover:border-zinc-600 bg-zinc-900/40 transition-all cursor-pointer group">
                          <span className="text-[10px] text-zinc-100 font-bold uppercase tracking-widest">{svc.name}</span>
                          <span className="text-[10px] text-zinc-500 group-hover:text-emerald-500 transition-colors">{svc.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Terminal Workspace */
              <div className="flex-1 flex flex-col border border-slate-800 bg-[#0a0a0a] relative group shadow-2xl overflow-hidden">
                <div className="bg-slate-900 p-2.5 border-b border-slate-800 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1">
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                    </div>
                    <span className="text-[9px] font-bold text-slate-500 tracking-[0.3em] uppercase">Sys_log.stream</span>
                  </div>
                  <div className="flex items-center gap-4 text-[9px] text-slate-600 font-bold uppercase">
                    <span>Buffer: 1024kb</span>
                    <Lock className="w-3 h-3" />
                  </div>
                </div>
                
                <div className="flex-1 p-8 overflow-y-auto space-y-1.5 text-[11px] font-mono scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                  {scene === "RUNNING" ? (
                    logs.map((log: Log) => (
                      <div key={log.id} className="flex gap-6 animate-in fade-in slide-in-from-left-2 duration-300">
                        <span className="text-slate-700 shrink-0 select-none">[{new Date(log.timestamp!).toLocaleTimeString()}]</span>
                        <span className={cn(
                          "break-all tracking-wider",
                          log.level === "error" ? "text-red-500 font-bold" : "text-emerald-500/90"
                        )}>
                          <span className="opacity-50 mr-2 opacity-30">$</span>
                          {log.message}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-800 opacity-20 select-none space-y-4">
                      <Cpu className="w-16 h-16" />
                      <div className="text-center space-y-1">
                        <p className="tracking-[0.8em] text-xs font-bold uppercase">System_Idle</p>
                        <p className="tracking-[0.2em] text-[9px] uppercase">Awaiting Trigger Sequence</p>
                      </div>
                    </div>
                  )}
                  {scene === "RUNNING" && (
                    <div className="flex gap-6 mt-2">
                      <span className="text-slate-700 shrink-0">[{new Date().toLocaleTimeString()}]</span>
                      <div className="w-2 h-4 bg-emerald-500 animate-pulse" />
                    </div>
                  )}
                </div>

                {scene === "RUNNING" && (
                  <div className="p-6 border-t border-slate-800 bg-slate-900/20">
                    <div className="flex justify-between text-[10px] text-emerald-500/60 font-bold uppercase tracking-[0.2em] mb-2.5">
                      <span>Infiltration_Depth</span>
                      <span>{job?.progress || 0}%</span>
                    </div>
                    <div className="h-1 bg-slate-900 border border-slate-800 w-full overflow-hidden relative">
                      <div 
                        className="h-full bg-emerald-500 transition-all duration-700 shadow-[0_0_15px_rgba(16,185,129,0.5)]" 
                        style={{ width: `${job?.progress || 0}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Intelligence Panel */}
          <div className="w-96 flex flex-col gap-6">
            <div className="border border-slate-800 bg-zinc-900/40 p-1 shadow-2xl">
              <div className="relative aspect-square border border-slate-800 bg-black overflow-hidden group">
                {job?.targetPhotoUrl ? (
                  <img 
                    src={job.targetPhotoUrl} 
                    className={cn(
                      "w-full h-full object-cover transition-all duration-[2000ms] scale-105",
                      scene === "LOCATING" ? "grayscale contrast-125 blur-md" : "grayscale-0 contrast-100 blur-0"
                    )}
                    alt="Target"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-800">
                    <User className="w-20 h-20" />
                  </div>
                )}
                
                {/* HUD Overlays */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-slate-600/40" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-slate-600/40" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-slate-600/40" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-slate-600/40" />
                  <div className="absolute inset-0 border border-emerald-500/10" />
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                  <div className="bg-black/80 backdrop-blur px-3 py-1.5 border border-slate-800">
                    <div className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">Asset_Ident</div>
                    <div className="text-[10px] font-bold text-slate-100 uppercase tracking-widest">{job?.targetName || "TGT_UNNAMED"}</div>
                  </div>
                  {scene !== "LOCATING" && (
                    <div className="bg-emerald-500/20 backdrop-blur px-2 py-1.5 border border-emerald-500/40">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <div className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em]">Log_Signature</div>
                    <div className={cn(
                      "text-[10px] font-bold tracking-[0.2em] px-2.5 py-2 border transition-all duration-500",
                      job?.logId ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/5 shadow-[0_0_10px_rgba(16,185,129,0.05)]" : "border-slate-800/60 text-red-500/40"
                    )}>
                      {job?.logId || "LOCKED_HIDDEN"}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em]">Platform</div>
                    <div className="text-[10px] font-bold text-slate-200 px-1 py-2 border border-transparent uppercase tracking-wider">{job?.platform || "WEB_AUTH"}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em]">Target Intel</div>
                  <div className="space-y-2 bg-black/40 border border-slate-800/40 p-4 font-bold text-[10px] tracking-widest">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Username:</span>
                      <span className="text-slate-300">@{job?.targetUsername || "..."}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Encryption:</span>
                      <span className="text-slate-300">VULNERABLE</span>
                    </div>
                  </div>
                </div>

                {scene === "ARMED" && (
                  <div className="space-y-3 pt-2">
                    <button 
                      onClick={() => { setScene("RUNNING"); updateState.mutate("RUNNING"); }}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 text-[10px] uppercase tracking-[0.3em] transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] active:scale-95"
                    >
                      Execute Takeover
                    </button>
                    <button 
                      onClick={() => { setScene("RUNNING"); updateState.mutate("RUNNING"); }}
                      className="w-full border border-slate-700 hover:border-slate-600 text-slate-400 hover:text-slate-200 font-bold py-3.5 text-[10px] uppercase tracking-[0.3em] transition-all active:scale-95"
                    >
                      Ghost Monitoring
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 border border-slate-800 bg-slate-900/20 p-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Activity className="w-4 h-4 text-emerald-500/60" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Operational Intel</span>
                </div>
                <div className="space-y-3">
                  {[
                    { label: "Bypass Ratio", val: "94.2%", color: "text-emerald-500" },
                    { label: "Detection Risk", val: "LOW", color: "text-emerald-500" },
                    { label: "Active Nodes", val: "14", color: "text-slate-300" },
                  ].map(stat => (
                    <div key={stat.label} className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <span className="text-[9px] text-slate-600 uppercase font-bold">{stat.label}</span>
                      <span className={cn("text-[10px] font-bold", stat.color)}>{stat.val}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="text-[8px] text-slate-700 font-bold uppercase tracking-[0.2em] text-center leading-relaxed">
                Notice: All operations logged via secure uplink. Unauthorized access is strictly prohibited under protocol 88-ALPHA.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

