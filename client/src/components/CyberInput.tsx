import React from "react";
import { cn } from "@/lib/utils";

interface CyberInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function CyberInput({ className, label, ...props }: CyberInputProps) {
  return (
    <div className="flex flex-col gap-2 w-full">
      {label && <label className="text-xs uppercase tracking-widest text-primary/70 font-bold">{label}</label>}
      <div className="relative group">
        <input
          className={cn(
            "w-full bg-black/50 border border-primary/30 px-4 py-3 text-primary placeholder:text-primary/30 focus:outline-none focus:border-primary focus:shadow-[0_0_15px_rgba(0,255,65,0.2)] transition-all font-mono",
            className
          )}
          {...props}
        />
        <div className="absolute bottom-0 right-0 w-2 h-2 border-r border-b border-primary pointer-events-none group-focus-within:bg-primary transition-colors" />
      </div>
    </div>
  );
}
