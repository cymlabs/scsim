import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { Artifact, Log, SceneState } from "@shared/schema";
import { Terminal } from "@/components/Terminal";
import { TargetCard } from "@/components/TargetCard";
import { Button } from "@/components/ui/button";
import { useStateMachine } from "@/hooks/use-state-machine";
import { useDirectorMode, printDirectorShortcuts } from "@/hooks/use-director-mode";
import { useJobStream } from "@/hooks/use-job-stream";

interface HUDProps {
  jobId: number;
  targetName?: string;
  targetUsername?: string;
  platform?: string;
  photoUrl?: string;
  initialState?: SceneState;
  onReset?: () => void;
  logId?: string;
  onStateChange?: (state: SceneState) => void;
}

interface IntelVaultPanelProps {
  artifacts: Artifact[];
}

function IntelVaultPanel({ artifacts }: IntelVaultPanelProps) {
  const hasArtifacts = artifacts.length > 0;
  return (
    <div className="bg-neutral-950 border-2 border-green-700 rounded-2xl p-4 mt-4 text-sm text-green-300">
      <div className="flex justify-between items-center mb-4">
        <div className="text-[10px] uppercase tracking-[0.4em] text-green-500 font-bold">
          Intel Vault
        </div>
        <div className="text-[10px] uppercase tracking-[0.4em] text-green-400/70">
          Cached Artifacts
        </div>
      </div>
      {hasArtifacts ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {artifacts.map((artifact) => {
            const metadata = (artifact.metadata ?? {}) as Record<string, string | undefined>;
            return (
              <article
                key={artifact.id}
                className="rounded-xl border border-white/5 bg-black/40 overflow-hidden shadow-[0_0_20px_rgba(34,197,94,0.2)]"
              >
                <div
                  className="h-28 w-full bg-cover bg-center"
                  style={{
                    backgroundImage: `url(${artifact.url})`,
                  }}
                />
                <div className="p-3 space-y-1 text-xs uppercase tracking-[0.3em]">
                  <p className="text-green-200 font-bold truncate">
                    {metadata.title || "UNNAMED ASSET"}
                  </p>
                  <p className="text-green-500/70">{metadata.source || "Unknown Source"}</p>
                  <p className="text-green-500/60 text-[9px]">
                    {metadata.license || metadata.type || "Dark archive"}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="h-32 flex items-center justify-center text-xs text-green-500/60 uppercase tracking-[0.4em] border border-dashed border-green-800 rounded-lg">
          Awaiting intel streams...
        </div>
      )}
    </div>
  );
}

/**
 * PHASE 2: COMMAND INTERFACE (HUD LAYOUT)
 * Split-screen: Terminal (left) + Target Card (right)
 */
export function HUD({
  jobId,
  targetName,
  targetUsername,
  platform,
  photoUrl,
  initialState = "LOCATING",
  onReset,
  logId,
  onStateChange,
}: HUDProps) {
  const { context, dispatch, setState, toggleDirectorMode, setLogSpeed, forceState } =
    useStateMachine({
      initialState,
    });
  const [logs, setLogs] = useState<Log[]>([]);
  const { data: artifacts = [] } = useQuery({
    queryKey: ["intel", jobId],
    queryFn: async () => {
      const res = await fetch(api.artifacts.list.path);
      if (!res.ok) {
        throw new Error("Failed to load intel vault");
      }
      return (await res.json()) as Artifact[];
    },
    enabled: !!jobId,
    refetchInterval: 15000,
  });
  const jobArtifacts = artifacts.filter((artifact) => artifact.jobId === jobId);

  // Subscribe to SSE logs
  useJobStream({
    jobId,
    onLog: (log) => {
      setLogs((prev) => [...prev, log]);
    },
  });

  useEffect(() => {
    if (initialState && initialState !== context.state) {
      forceState(initialState);
    }
  }, [initialState, context.state, forceState]);

  useEffect(() => {
    onStateChange?.(context.state);
  }, [context.state, onStateChange]);

  // Director mode keyboard shortcuts
  useDirectorMode({
    context,
    onToggleDirector: () => {
      toggleDirectorMode();
      if (!context.directorMode) {
        printDirectorShortcuts();
      }
    },
    onSetState: setState,
    onSetSpeed: setLogSpeed,
    onCrash: () => dispatch({ type: "CRASH" }),
  });

  // Action buttons based on state
  const handlePrimaryAction = () => {
    switch (context.state) {
      case "LOCATING":
        dispatch({ type: "VERIFY" });
        break;
      case "ARMED":
        dispatch({ type: "ARM" });
        break;
      case "RUNNING":
      case "ERROR":
      case "TREASURY":
        dispatch({ type: "RESET" });
        onReset?.();
        break;
    }
  };

  return (
    <div className="min-h-screen bg-black text-green-400 font-mono p-4">
      {/* CRT scanlines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.1) 0px, rgba(0, 0, 0, 0.1) 1px, transparent 1px, transparent 2px)`,
        }}
      />

      <div className="relative z-10 h-screen flex flex-col gap-4">
        {/* Top Info Bar */}
        <div className="flex justify-between items-center text-sm">
          <div className="font-bold text-green-400">// OPERATIONS HUD</div>
          <div className="flex gap-4 text-green-700">
            <span>Job #{jobId}</span>
            <span>│</span>
            <span>State: {context.state}</span>
            {context.directorMode && (
              <>
                <span>│</span>
                <span className="text-yellow-400 font-bold animate-pulse">DIRECTOR MODE</span>
              </>
            )}
          </div>
        </div>

        {/* Main HUD: Split Screen */}
        <div className="flex-1 grid grid-cols-3 gap-4">
          {/* Left: Terminal (2/3 width) */}
          <div className="col-span-2">
            <Terminal
              logs={logs}
              isRunning={context.state === "RUNNING"}
              speedMultiplier={context.logSpeed}
            />
          </div>

          {/* Right: Target Card (1/3 width) */}
          <div className="col-span-1">
            <TargetCard
              state={context.state}
              targetName={targetName}
              targetUsername={targetUsername}
              platform={platform}
              photoUrl={photoUrl}
              logId={logId}
            />
          </div>
        </div>

        {/* Bottom Control Bar */}
        <div className="flex gap-4 items-center justify-between bg-neutral-950 border-2 border-green-700 p-4 rounded">
          {/* State Info */}
          <div className="text-sm space-y-1">
            <p className="text-green-700">
              State: <span className="text-green-400 font-bold">{context.state}</span>
            </p>
            <p className="text-green-700 text-xs">Speed: {(context.logSpeed * 100).toFixed(0)}%</p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            {/* Primary Action Button */}
            <Button
              onClick={handlePrimaryAction}
              className="bg-green-900 hover:bg-green-700 text-black font-bold border-2 border-green-400"
            >
              {context.state === "LOCATING"
                ? "VERIFY"
                : context.state === "ARMED"
                  ? "EXECUTE"
                  : "RESET"}
            </Button>

            {/* Secondary Actions (when ARMED/RUNNING) */}
            {(context.state === "ARMED" || context.state === "RUNNING") && (
              <Button
                onClick={() => dispatch({ type: "CRASH" })}
                className="bg-red-900 hover:bg-red-700 text-black font-bold border-2 border-red-400"
              >
                CRASH
              </Button>
            )}

            {/* Ghost View (ARMED only) */}
            {context.state === "ARMED" && (
              <Button
                onClick={() => dispatch({ type: "ARM" })}
                className="bg-blue-900 hover:bg-blue-700 text-black font-bold border-2 border-blue-400"
                variant="outline"
              >
                GHOST VIEW
              </Button>
            )}

            {/* Director Mode Toggle */}
            {!context.directorMode && (
              <Button
                onClick={() => {
                  toggleDirectorMode();
                  printDirectorShortcuts();
                }}
                className="text-xs bg-purple-950 hover:bg-purple-700 text-purple-400 border-2 border-purple-700"
                variant="outline"
              >
                Director Mode (Ctrl+Shift+D)
              </Button>
            )}
        </div>
        <IntelVaultPanel artifacts={jobArtifacts} />
      </div>
    </div>
  </div>
);
}
