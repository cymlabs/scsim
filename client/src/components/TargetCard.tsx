import React from "react";
import { Card } from "@/components/ui/card";
import { STATE_UI_CONFIG } from "@shared/state-machine";
import type { SceneState } from "@shared/schema";

interface TargetCardProps {
  state: SceneState;
  targetName?: string;
  targetUsername?: string;
  platform?: string;
  photoUrl?: string;
  logId?: string;
}

/**
 * Right panel: Target data card with image and metadata
 * Shows status, log ID (exploit signature), and target photo
 */
export function TargetCard({
  state,
  targetName = "UNKNOWN",
  targetUsername = "@unknown",
  platform = "Unknown",
  photoUrl,
  logId = "LOCKED",
}: TargetCardProps) {
  const uiConfig = STATE_UI_CONFIG[state];

  return (
    <Card className="h-full bg-black border-2 border-green-400 overflow-hidden flex flex-col">
      {/* Card Header */}
      <div className="bg-green-900 px-4 py-2 border-b-2 border-green-400">
        <span className="text-black font-bold text-sm">// TARGET DATA</span>
      </div>

      {/* Target Image */}
      <div className="flex-1 relative overflow-hidden bg-neutral-900 m-4 rounded border-2 border-green-700">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt="Target"
            className="w-full h-full object-cover"
            style={{
              filter: `blur(${uiConfig.imageBlur}px) saturate(${uiConfig.imageSaturation})`,
              transition: "filter 0.5s ease-out",
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-green-700">
            <div className="text-center">
              <div className="text-4xl mb-2">█</div>
              <p className="text-sm">NO IMAGE</p>
              <p className="text-xs text-green-900">ASSET LINKAGE REQUIRED</p>
            </div>
          </div>
        )}

        {/* Image Overlay Gradient */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(45deg, rgba(0, 255, 100, 0.1) 0%, transparent 50%, rgba(255, 0, 100, 0.1) 100%)`,
          }}
        />
      </div>

      {/* Target Metadata */}
      <div className="px-4 py-3 space-y-3 bg-neutral-950 border-t-2 border-green-700">
        {/* Status */}
        <div>
          <label className="text-green-700 text-xs uppercase tracking-wider">Status</label>
          <div
            className="text-green-400 font-bold mt-1"
            style={{
              color:
                uiConfig.palette === "success"
                  ? "#4ade80"
                  : uiConfig.palette === "warning"
                    ? "#facc15"
                    : uiConfig.palette === "error"
                      ? "#ef4444"
                      : "#22d3ee",
            }}
          >
            {uiConfig.statusText}
          </div>
        </div>

        {/* Target Info */}
        <div className="space-y-2">
          <div>
            <label className="text-green-700 text-xs uppercase tracking-wider">Name</label>
            <p className="text-green-400 text-sm font-mono truncate">{targetName}</p>
          </div>
          <div>
            <label className="text-green-700 text-xs uppercase tracking-wider">Username</label>
            <p className="text-green-400 text-sm font-mono truncate">{targetUsername}</p>
          </div>
          <div>
            <label className="text-green-700 text-xs uppercase tracking-wider">Platform</label>
            <p className="text-green-400 text-sm font-mono">{platform}</p>
          </div>
        </div>

        {/* Log ID (Exploit Signature) */}
        <div className="pt-3 border-t-2 border-green-900">
          <label className="text-green-700 text-xs uppercase tracking-wider">Log ID</label>
          <div
            className={`text-sm font-mono mt-1 p-2 rounded border-2 flex items-center justify-between ${
              uiConfig.logIdLocked ? "border-red-700 bg-red-950" : "border-green-400 bg-green-950"
            }`}
          >
            <span className={uiConfig.logIdLocked ? "text-red-400" : "text-green-400"}>{logId}</span>
            {uiConfig.logIdLocked && <span className="text-red-600 text-xs">LOCKED</span>}
          </div>
          <p className="text-green-900 text-xs mt-2">Exploit signature / Token hash</p>
        </div>
      </div>
    </Card>
  );
}
