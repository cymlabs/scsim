import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Zap, Shield, Fingerprint, Camera, Loader2, Globe, Activity, 
  AlertTriangle, TrendingUp, HardDrive, Lock, User, CheckCircle
} from 'lucide-react';
import { api, buildUrl } from "@shared/routes";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Job, Log, Artifact } from "@shared/schema";

type Scene = "INJECTION" | "LOCATING" | "ARMED" | "RUNNING" | "ERROR" | "TREASURY";

/* --- 1. GLOBAL STYLES & ANIMATIONS --- */
const GlobalStyles = () => (
  <style>{`
    .bg-noise { background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E"); }
    .glass-panel { background: rgba(10, 10, 10, 0.6); backdrop-filter: blur(24px); border: 1px solid rgba(255, 255, 255, 0.08); box-shadow: 0 0 0 1px rgba(0,0,0,1); }
    .scanline { background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0) 50%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.2)); background-size: 100% 4px; }
    .scrollbar-hide::-webkit-scrollbar { display: none; }

    @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
    .animate-blink { animation: blink 2s infinite; }

    @keyframes shake {
      0% { transform: translate(1px, 1px) rotate(0deg); }
      10% { transform: translate(-1px, -2px) rotate(-1deg); }
      20% { transform: translate(-3px, 0px) rotate(1deg); }
      30% { transform: translate(3px, 2px) rotate(0deg); }
      40% { transform: translate(1px, -1px) rotate(1deg); }
      50% { transform: translate(-1px, 2px) rotate(-1deg); }
      60% { transform: translate(-3px, 1px) rotate(0deg); }
      70% { transform: translate(3px, 1px) rotate(-1deg); }
      80% { transform: translate(-1px, -1px) rotate(1deg); }
      90% { transform: translate(1px, 2px) rotate(0deg); }
      100% { transform: translate(1px, -2px) rotate(-1deg); }
    }
    .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both infinite; }
  `}</style>
);

/* --- 2. COMPLEX VISUAL COMPONENTS --- */

const NetworkGrid = ({ scanning }: { scanning: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cvs = canvasRef.current;
    if(!cvs) return;
    const ctx = cvs.getContext('2d');
    if(!ctx) return;

    const cols = 20;
    const rows = 12;
    const cells: any[] = [];

    for(let i=0; i<cols; i++) {
      for(let j=0; j<rows; j++) {
        cells.push({
          x: i, y: j,
          value: Math.random(),
          active: Math.random() > 0.95,
          threat: Math.random() > 0.98
        });
      }
    }

    let t = 0;

    const render = () => {
      if (!cvs.parentElement) return;
      if (cvs.width !== cvs.parentElement.offsetWidth) {
        cvs.width = cvs.parentElement.offsetWidth;
        cvs.height = cvs.parentElement.offsetHeight;
      }

      const cellW = cvs.width / cols;
      const cellH = cvs.height / rows;

      ctx.clearRect(0, 0, cvs.width, cvs.height);

      t += scanning ? 0.8 : 0.2;
      if (t > cols) t = 0;

      cells.forEach(cell => {
        ctx.fillStyle = `rgba(255, 255, 255, ${cell.value * 0.03})`;
        ctx.fillRect(cell.x * cellW, cell.y * cellH, cellW - 1, cellH - 1);

        if (cell.threat) {
          const alpha = 0.4 + Math.sin(Date.now() / 150) * 0.3;
          ctx.fillStyle = `rgba(239, 68, 68, ${alpha})`;
          ctx.fillRect(cell.x * cellW, cell.y * cellH, cellW - 1, cellH - 1);
        } else if (cell.active) {
          ctx.fillStyle = `rgba(217, 70, 239, 0.2)`;
          ctx.fillRect(cell.x * cellW, cell.y * cellH, cellW - 1, cellH - 1);
        }

        const dist = Math.abs(cell.x - t);
        if (dist < 2) {
          ctx.fillStyle = `rgba(255, 255, 255, ${0.15 * (2 - dist)})`;
          ctx.fillRect(cell.x * cellW, cell.y * cellH, cellW - 1, cellH - 1);
        }
      });

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for(let i=0; i<=cols; i++) { ctx.moveTo(i*cellW, 0); ctx.lineTo(i*cellW, cvs.height); }
      for(let j=0; j<=rows; j++) { ctx.moveTo(0, j*cellH); ctx.lineTo(cvs.width, j*cellH); }
      ctx.stroke();

      requestAnimationFrame(render);
    };
    render();
  }, [scanning]);

  return <canvas ref={canvasRef} className="w-full h-full absolute inset-0 opacity-80" />;
};

const LotusCorePlexus = ({ state, fastMode }: { state: string, fastMode: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cvs = canvasRef.current;
    if(!cvs) return;
    const ctx = cvs.getContext('2d');
    if(!ctx) return;
    let frame: number;
    let t = 0;

    const nodes = Array.from({ length: 60 }, () => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: (Math.random() - 0.5) * 2,
      vx: (Math.random() - 0.5) * 0.01,
      vy: (Math.random() - 0.5) * 0.01,
      vz: (Math.random() - 0.5) * 0.01,
    }));

    const render = () => {
      if(!cvs.parentElement) return;
      cvs.width = cvs.parentElement.offsetWidth;
      cvs.height = cvs.parentElement.offsetHeight;
      const w = cvs.width, h = cvs.height;
      ctx.clearRect(0,0,w,h);

      const isDanger = state === 'ERROR';
      const color = isDanger ? '239, 68, 68' : '217, 70, 239';
      const speedMult = fastMode ? 4 : 1;

      t += 0.01 * speedMult;

      const projected = nodes.map(n => {
        const rY = t * 0.5;
        let x = n.x * Math.cos(rY) - n.z * Math.sin(rY);
        let z = n.z * Math.cos(rY) + n.x * Math.sin(rY);
        let y = n.y;

        n.x += n.vx * speedMult; n.y += n.vy * speedMult; n.z += n.vz * speedMult;
        if(Math.abs(n.x) > 1) n.vx *= -1; if(Math.abs(n.y) > 1) n.vy *= -1; if(Math.abs(n.z) > 1) n.vz *= -1;

        const dist = 2.5 / (2.5 - z);
        const alpha = Math.max(0, (dist - 0.5) / 1.5);

        return { x: w/2 + x * 150 * dist, y: h/2 + y * 150 * dist, alpha };
      });

      ctx.lineWidth = 0.5;
      for(let i=0; i<projected.length; i++) {
        for(let j=i+1; j<projected.length; j++) {
          const p1 = projected[i]; const p2 = projected[j];
          const dist = Math.sqrt((p1.x - p2.x)**2 + (p1.y - p2.y)**2);
          if (dist < 80) {
            ctx.strokeStyle = `rgba(${color}, ${0.15 * (1 - dist/80)})`;
            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
          }
        }
      }

      projected.forEach(p => {
        ctx.fillStyle = `rgba(${color}, ${p.alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.5 * p.alpha, 0, Math.PI * 2); ctx.fill();
      });

      frame = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(frame);
  }, [state, fastMode]);
  return <canvas ref={canvasRef} className="w-full h-full pointer-events-none opacity-60 mix-blend-screen" />;
};

export default function BlackHatTerminal() {
  const [scene, setScene] = useState<Scene>("INJECTION");
  const [activeJobId, setActiveJobId] = useState<number | null>(null);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    username: "",
    platform: "Snapchat",
    name: "",
    photo: null as string | null
  });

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

  const { data: artifacts = [] } = useQuery<Artifact[]>({
    queryKey: [api.artifacts.list.path],
    enabled: scene === "RUNNING" || scene === "TREASURY",
    refetchInterval: scene === "RUNNING" ? 2000 : false
  });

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
      source: "wikimedia",
      query: formData.username,
      targetUsername: formData.username,
      platform: formData.platform,
      targetName: formData.name,
      targetPhotoUrl: formData.photo
    });
  };

  if (scene === "INJECTION") {
    return (
      <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center p-6 font-mono text-slate-300 bg-noise relative overflow-hidden">
        <GlobalStyles />
        <div className="absolute inset-0 z-0">
          <NetworkGrid scanning={false} />
        </div>
        
        <div className="w-full max-w-md glass-panel shadow-2xl overflow-hidden rounded-xl relative z-10 border-white/10">
          <div className="bg-white/5 p-4 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-fuchsia-500 shadow-[0_0_10px_rgba(217,70,239,0.5)]" />
              <span className="text-xs font-bold tracking-[0.3em] text-white uppercase">Breach_Lotus_V10</span>
            </div>
            <div className="flex gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500/50" />
              <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
              <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
            </div>
          </div>
          
          <form onSubmit={handleInitiate} className="p-10 space-y-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-white/40 tracking-[0.2em]">Target_Identity</label>
                <input required placeholder="LEGAL_NAME_REQUIRED" className="w-full bg-white/5 border border-white/10 p-4 focus:border-fuchsia-500/50 focus:bg-white/10 outline-none transition-all rounded-lg text-sm tracking-wider placeholder:text-white/10" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-white/40 tracking-[0.2em]">Username</label>
                  <input required placeholder="@ID" className="w-full bg-white/5 border border-white/10 p-4 focus:border-fuchsia-500/50 focus:bg-white/10 outline-none transition-all rounded-lg text-sm tracking-wider placeholder:text-white/10" value={formData.username} onChange={e => setFormData(p => ({ ...p, username: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-bold text-white/40 tracking-[0.2em]">Frequency</label>
                  <select className="w-full bg-white/5 border border-white/10 p-4 focus:border-fuchsia-500/50 focus:bg-white/10 outline-none transition-all rounded-lg text-sm tracking-wider appearance-none cursor-pointer" value={formData.platform} onChange={e => setFormData(p => ({ ...p, platform: e.target.value }))}>
                    <option value="Snapchat">SNAP_RELAY</option>
                    <option value="Instagram">META_NODE</option>
                    <option value="Facebook">BLUE_OPS</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-white/40 tracking-[0.2em]">Biometric_Signature</label>
                <div className="relative group">
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
                  <div className={cn("border border-dashed p-10 flex flex-col items-center gap-3 transition-all rounded-xl bg-white/5", formData.photo ? "border-fuchsia-500/50 bg-fuchsia-500/5" : "border-white/10 group-hover:border-white/20")}>
                    {formData.photo ? <><Fingerprint className="w-8 h-8 text-fuchsia-500 animate-pulse" /><span className="text-[10px] font-bold text-fuchsia-500 tracking-widest uppercase">ASSET_LINKED</span></> : <><Camera className="w-8 h-8 text-white/20 group-hover:text-white/40 transition-colors" /><span className="text-[10px] text-white/20 uppercase tracking-widest group-hover:text-white/40 transition-colors">Capture Asset</span></>}
                  </div>
                </div>
              </div>
            </div>
            <button type="submit" disabled={createJob.isPending} className="w-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold py-5 rounded-xl uppercase tracking-[0.4em] text-xs transition-all shadow-[0_0_30px_rgba(217,70,239,0.3)] disabled:opacity-50 active:scale-95 group relative overflow-hidden">
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12" />
              <span className="relative z-10 flex items-center justify-center gap-3">
                {createJob.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                {createJob.isPending ? "CONNECTING..." : "INITIALIZE BREACH"}
              </span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white/80 font-mono flex flex-col relative overflow-hidden bg-noise">
      <GlobalStyles />
      <div className="absolute inset-0 z-0 opacity-5 pointer-events-none">
        <NetworkGrid scanning={scene === "RUNNING"} />
      </div>
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] scanline" />
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex gap-2 p-2 glass-panel rounded-full opacity-0 hover:opacity-100 transition-all duration-500 z-[9999] scale-90 border-white/10">
        {(["INJECTION", "LOCATING", "ARMED", "RUNNING", "ERROR", "TREASURY"] as Scene[]).map(s => (
          <button key={s} onClick={() => { setScene(s); if (s !== "INJECTION") updateState.mutate(s); }} className={cn("px-4 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-all rounded-full", scene === s ? "bg-fuchsia-500 text-black" : "text-white/40 hover:text-white/80")}>
            {s}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col p-8 max-w-[1800px] mx-auto w-full relative z-10">
        <div className="flex justify-between items-center mb-10 border-b border-white/5 pb-8">
          <div className="flex items-center gap-8">
            <div className="p-4 glass-panel border-white/10 rounded-xl shadow-2xl">
              <Zap className={cn("w-8 h-8", scene === "RUNNING" ? "text-fuchsia-400 animate-pulse" : "text-fuchsia-500")} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-[0.6em] uppercase">Lotus_System</h1>
              <div className="flex items-center gap-6 text-[11px] text-white/30 uppercase tracking-[0.2em]">
                <span className="flex items-center gap-2"><Globe className="w-4 h-4" /> NODE: US-WEST-PRIMARY</span>
                <span className="flex items-center gap-2"><Activity className="w-4 h-4 text-fuchsia-500/50" /> UPLINK: 14MS</span>
              </div>
            </div>
          </div>
          <div className={cn("text-sm font-bold px-6 py-2 glass-panel tracking-[0.2em] flex items-center gap-4 rounded-lg border-white/10 shadow-2xl", scene === "RUNNING" && "text-fuchsia-400 animate-pulse")}>
            {scene.replace('_', ' ')}
            <div className={cn("w-2 h-2 rounded-full", scene === "RUNNING" ? "bg-fuchsia-500 animate-ping" : "bg-white/10")} />
          </div>
        </div>

        <div className="flex-1 flex gap-10 min-h-0">
          <div className="flex-1 flex flex-col gap-8 min-w-0">
            {scene === "ERROR" ? (
              <div className="flex-1 glass-panel border-red-500/20 rounded-2xl flex flex-col items-center justify-center p-16 text-center">
                <AlertTriangle className="w-24 h-24 text-red-500 mb-8 animate-shake" />
                <h2 className="text-5xl font-bold text-red-500 tracking-[0.8em] uppercase mb-6">System_Crash</h2>
                <button onClick={() => setScene("INJECTION")} className="mt-16 px-12 py-4 glass-panel border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white transition-all uppercase text-[10px] tracking-[0.5em] font-bold rounded-xl">Reset Uplink</button>
              </div>
            ) : scene === "TREASURY" ? (
              <div className="flex-1 glass-panel border-white/10 rounded-2xl flex flex-col p-10">
                <div className="flex justify-between items-center mb-12 border-b border-white/5 pb-8">
                  <div className="flex items-center gap-6"><TrendingUp className="w-10 h-10 text-white animate-pulse" /><h2 className="text-3xl font-bold text-white tracking-[0.4em] uppercase">Treasury_Alpha</h2></div>
                  <div className="text-2xl text-fuchsia-400 font-bold tracking-widest">1.4284 BTC</div>
                </div>
                <div className="grid grid-cols-2 gap-12 flex-1 overflow-auto"><div className="glass-panel border-white/5 bg-black/40 rounded-xl overflow-auto"><table className="w-full text-left text-[11px]"><tbody className="divide-y divide-white/[0.03]">{[1,2,3,4].map(i => <tr key={i}><td className="px-6 py-4 text-white/80 font-bold">TX-{900+i}</td><td className="px-6 py-4 text-fuchsia-400">0.0120 BTC</td><td className="px-6 py-4 text-white/20">CONFIRMED</td></tr>)}</tbody></table></div></div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col glass-panel border-white/10 rounded-2xl relative shadow-2xl overflow-hidden">
                <div className="flex-1 p-10 overflow-y-auto space-y-2.5 text-[11px] font-mono scrollbar-hide">
                  {scene === "RUNNING" ? logs.map((log: Log) => (
                    <div key={log.id} className="flex gap-8 animate-in fade-in slide-in-from-left-4 duration-500">
                      <span className="text-white/10 shrink-0 select-none">[{new Date(log.timestamp!).toLocaleTimeString()}]</span>
                      <span className={cn("break-all tracking-widest leading-relaxed", log.level === "error" ? "text-red-500 font-bold" : "text-fuchsia-400/90")}># {log.message}</span>
                    </div>
                  )) : <div className="flex flex-col items-center justify-center h-full space-y-8"><LotusCorePlexus state={scene} fastMode={false} /><p className="tracking-[1.2em] text-sm font-bold uppercase text-white/20">System_Idle</p></div>}
                </div>
                {scene === "RUNNING" && <div className="p-8 border-t border-white/5 bg-white/[0.01]"><div className="flex justify-between text-[10px] text-fuchsia-400/40 font-bold uppercase mb-4"><span>Depth</span><span>{job?.progress || 0}%</span></div><div className="h-1 bg-white/5 rounded-full w-full overflow-hidden relative"><div className="h-full bg-fuchsia-500 transition-all duration-1000 shadow-[0_0_20px_rgba(217,70,239,0.8)]" style={{ width: `${job?.progress || 0}%` }} /></div></div>}
              </div>
            )}
          </div>

          <div className="w-[450px] flex flex-col gap-8 min-w-0">
            <div className="glass-panel border-white/10 p-2 rounded-2xl shadow-2xl">
              <div className="relative aspect-square rounded-xl bg-black/40 overflow-hidden group border border-white/5">
                {job?.targetPhotoUrl ? <img src={job.targetPhotoUrl} className={cn("w-full h-full object-cover transition-all duration-[3000ms] scale-105", scene === "LOCATING" && "grayscale blur-2xl")} alt="Target" /> : <div className="w-full h-full flex flex-col items-center justify-center text-white/5"><User className="w-24 h-24" /></div>}
                <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end"><div className="glass-panel px-5 py-3 border-white/10 rounded-xl shadow-2xl"><div className="text-[9px] text-white/30 font-bold uppercase mb-1">Asset_ID</div><div className="text-xs font-bold text-white uppercase">{job?.targetName || "TGT_UNNAMED"}</div></div>{scene !== "LOCATING" && <div className="glass-panel px-4 py-3 border-emerald-500/30 bg-emerald-500/10 rounded-xl"><CheckCircle className="w-6 h-6 text-emerald-400" /></div>}</div>
              </div>
              <div className="p-8 space-y-8">
                <div className="grid grid-cols-2 gap-8"><div className="space-y-2.5"><div className="text-[10px] text-white/30 font-bold uppercase">Op_Sig</div><div className={cn("text-xs font-bold tracking-[0.4em] px-4 py-3 glass-panel border-white/5 rounded-lg text-center", job?.logId ? "text-fuchsia-400" : "text-white/10")}>{job?.logId || "LOCKED"}</div></div><div className="space-y-2.5"><div className="text-[10px] text-white/30 font-bold uppercase">Freq</div><div className="text-xs font-bold text-white/80 px-2 py-3 glass-panel border-white/5 rounded-lg text-center uppercase">{job?.platform || "WEB_RELAY"}</div></div></div>
                {scene === "ARMED" && <button onClick={() => { setScene("RUNNING"); updateState.mutate("RUNNING"); }} className="w-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold py-5 rounded-xl text-xs uppercase tracking-[0.5em] shadow-[0_0_30px_rgba(217,70,239,0.3)]">Execute Breach</button>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
