import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { InjectionLayer } from "@/pages/Injection";
import { HUD } from "@/pages/HUD";
import type { Job, SceneState } from "@shared/schema";

type ScraperSource = "wikimedia" | "inaturalist" | "snap";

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

type Scene = "INJECTION" | SceneState;

export default function BlackHatTerminal() {
  const [scene, setScene] = useState<Scene>("INJECTION");
  const [activeJobId, setActiveJobId] = useState<number | null>(null);

  const jobQuery = useQuery<Job>({
    queryKey: [buildUrl(api.jobs.get.path, { id: activeJobId ?? 0 })],
    enabled: !!activeJobId,
    refetchInterval: scene === "RUNNING" ? 1500 : false,
  });

  const jobData = jobQuery.data;
  const safeString = (value: string | null | undefined): string | undefined =>
    value ?? undefined;
  const jobSceneState = (jobData?.simulationState ?? undefined) as SceneState | undefined;

  const createJob = useMutation({
    mutationFn: async (payload: {
      source: ScraperSource;
      query: string;
      targetUsername: string;
      platform: string;
      targetName: string;
      targetPhotoUrl?: string;
    }) => {
      const res = await apiRequest("POST", api.jobs.create.path, payload);
      return res.json();
    },
    onSuccess: (data) => {
      setActiveJobId(data.id);
      setScene(data.simulationState as Scene);
      queryClient.setQueryData([buildUrl(api.jobs.get.path, { id: data.id })], data);
    },
  });

  const updateState = useMutation({
    mutationFn: async (state: SceneState) => {
      if (!activeJobId) {
        throw new Error("No active job");
      }
      const res = await apiRequest("PATCH", buildUrl(api.jobs.updateState.path, { id: activeJobId }), { state });
      return res.json();
    },
    onSuccess: (data) => {
      if (activeJobId) {
        queryClient.setQueryData([buildUrl(api.jobs.get.path, { id: activeJobId })], data);
      }
    },
  });

  const handleInjectionSubmit = async (payload: {
    targetName: string;
    platform: string;
    username: string;
    photoPreview?: string;
    source: ScraperSource;
  }) => {
    await createJob.mutateAsync({
      source: payload.source,
      query: payload.username,
      targetUsername: payload.username,
      platform: payload.platform,
      targetName: payload.targetName,
      targetPhotoUrl: payload.photoPreview,
    });
  };

  const handleHUDStateChange = (nextState: SceneState) => {
    if (!activeJobId) return;
    const currentState = jobQuery.data?.simulationState;
    if (currentState === nextState) {
      setScene(nextState as Scene);
      return;
    }

    setScene(nextState as Scene);
    updateState.mutate(nextState);
  };

  const handleReset = () => {
    if (activeJobId) {
      queryClient.removeQueries({ queryKey: [buildUrl(api.jobs.get.path, { id: activeJobId })] });
    }
    setActiveJobId(null);
    setScene("INJECTION");
  };

  useEffect(() => {
    if (!jobData?.simulationState) return;
    const next = jobData.simulationState as Scene;
    if (scene !== next) {
      setScene(next);
    }
  }, [jobData?.simulationState, scene]);

  if (scene === "INJECTION" || !activeJobId) {
    return (
      <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center p-6 font-mono text-slate-200 bg-noise relative overflow-hidden">
        <GlobalStyles />
        <div className="absolute inset-0 pointer-events-none">
          <NetworkGrid scanning={false} />
        </div>
        <div className="relative z-10 w-full max-w-2xl px-4">
          <InjectionLayer onSubmit={handleInjectionSubmit} isLoading={createJob.isPending} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white/80 font-mono relative overflow-hidden">
      <GlobalStyles />
      <div className="absolute inset-0 pointer-events-none opacity-50">
        <NetworkGrid scanning={scene === "RUNNING"} />
      </div>
      <div className="absolute inset-0 pointer-events-none z-10">
        <LotusCorePlexus state={scene} fastMode={scene === "RUNNING"} />
      </div>
      <div className="relative z-20">
        <HUD
          jobId={activeJobId!}
          targetName={safeString(jobData?.targetName)}
          targetUsername={safeString(jobData?.targetUsername)}
          platform={safeString(jobData?.platform)}
          photoUrl={safeString(jobData?.targetPhotoUrl)}
          initialState={jobSceneState}
          logId={safeString(jobData?.logId)}
          onStateChange={handleHUDStateChange}
          onReset={handleReset}
        />
      </div>
    </div>
  );
}
