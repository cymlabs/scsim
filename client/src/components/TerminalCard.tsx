import React from "react";
import { cn } from "@/lib/utils";

interface TerminalCardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  status?: string;
}

export function TerminalCard({ children, className, title, status }: TerminalCardProps) {
  return (
    <div className={cn("terminal-box p-6 flex flex-col gap-4", className)}>
      {(title || status) && (
        <div className="flex items-center justify-between border-b border-primary/30 pb-2 mb-2">
          {title && (
            <h3 className="text-primary text-lg flex items-center gap-2">
              <span className="w-2 h-2 bg-primary inline-block animate-pulse" />
              {title}
            </h3>
          )}
          {status && (
            <span className="text-xs font-mono text-primary/70 uppercase border border-primary/30 px-2 py-0.5">
              [{status}]
            </span>
          )}
        </div>
      )}
      <div className="relative z-10 h-full">
        {children}
      </div>
    </div>
  );
}
