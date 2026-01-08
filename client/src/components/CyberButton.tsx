import React from "react";
import { cn } from "@/lib/utils";

interface CyberButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
}

export function CyberButton({ 
  children, 
  className, 
  variant = "primary", 
  size = "md",
  ...props 
}: CyberButtonProps) {
  const baseStyles = "relative font-display font-bold uppercase tracking-widest transition-all duration-200 border-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed group overflow-hidden";
  
  const variants = {
    primary: "bg-primary/10 border-primary text-primary hover:bg-primary hover:text-black hover:shadow-[0_0_20px_rgba(0,255,65,0.6)]",
    secondary: "bg-secondary/10 border-secondary text-secondary hover:bg-secondary hover:text-black hover:shadow-[0_0_20px_rgba(255,176,0,0.6)]",
    danger: "bg-destructive/10 border-destructive text-destructive hover:bg-destructive hover:text-white hover:shadow-[0_0_20px_rgba(255,0,0,0.6)]",
  };

  const sizes = {
    sm: "px-3 py-1 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base",
  };

  return (
    <button 
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      <span className="relative z-10 flex items-center gap-2">
        {children}
      </span>
      {/* Glitch effect overlay */}
      <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12" />
    </button>
  );
}
