import React, { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Log } from "@shared/schema";

interface TerminalProps {
  logs: Log[];
  isRunning?: boolean;
  speedMultiplier?: number;
}

/**
 * Live-scrolling terminal that displays logs
 * Shows believable technical jargon in real-time
 */
export function Terminal({ logs, isRunning = false, speedMultiplier = 1 }: TerminalProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  // Detect manual scroll
  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const isAtBottom =
        scrollContainerRef.current.scrollHeight - scrollContainerRef.current.scrollTop <=
        scrollContainerRef.current.clientHeight + 50;
      setAutoScroll(isAtBottom);
    }
  };

  const getLogColor = (level: string) => {
    switch (level) {
      case "success":
        return "text-green-400";
      case "warning":
        return "text-yellow-400";
      case "error":
        return "text-red-400";
      default:
        return "text-cyan-400";
    }
  };

  return (
    <Card className="h-full bg-black border-2 border-green-400 overflow-hidden flex flex-col">
      {/* Terminal Header */}
      <div className="bg-green-900 px-4 py-2 border-b-2 border-green-400 flex justify-between items-center">
        <span className="text-black font-bold text-sm">// TERMINAL MODULE</span>
        <div className="flex gap-2 text-xs">
          {isRunning && (
            <span className="inline-block w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          )}
          <span className="text-black">{logs.length} events</span>
        </div>
      </div>

      {/* Scrollable Log Area */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 font-mono text-sm space-y-1 scrollbar-thin scrollbar-thumb-green-700 scrollbar-track-black"
      >
        {logs.length === 0 ? (
          <div className="text-green-700 italic text-center py-8">
            Awaiting log stream initialization...
          </div>
        ) : (
          logs.map((log, idx) => (
            <div key={idx} className={`flex gap-3 ${getLogColor(log.level)}`}>
              <span className="text-green-600 flex-shrink-0">
                {log.timestamp
                  ? new Date(log.timestamp).toLocaleTimeString()
                  : new Date().toLocaleTimeString()}
              </span>
              <span className="flex-1 break-words">{log.message}</span>
            </div>
          ))
        )}

        {/* Blinking cursor when running */}
        {isRunning && (
          <div className="text-green-400 animate-pulse">
            <span className="inline-block w-2 h-4 bg-green-400" />
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-neutral-900 border-t-2 border-green-400 px-4 py-2 text-xs text-green-700 flex justify-between">
        <span>Speed: {(speedMultiplier * 100).toFixed(0)}%</span>
        <span>{autoScroll ? "Auto-scroll: ON" : "Auto-scroll: OFF"}</span>
      </div>
    </Card>
  );
}
