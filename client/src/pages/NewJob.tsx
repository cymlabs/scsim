import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateJob } from "@/hooks/use-jobs";
import { TerminalCard } from "@/components/TerminalCard";
import { CyberButton } from "@/components/CyberButton";
import { CyberInput } from "@/components/CyberInput";
import { Zap, Globe, Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export default function NewJob() {
  const [_, setLocation] = useLocation();
  const { mutate, isPending } = useCreateJob();
  
  const [source, setSource] = useState<"wikimedia" | "inaturalist">("wikimedia");
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    mutate({ source, query }, {
      onSuccess: (data) => {
        setLocation(`/jobs/${data.id}`);
      }
    });
  };

  return (
    <div className="min-h-screen bg-background pl-64 flex items-center justify-center">
      <div className="w-full max-w-2xl px-6">
        <h2 className="text-2xl text-primary font-display mb-6 border-b border-primary/20 pb-4">
          // INITIATE_SEQUENCE
        </h2>

        <TerminalCard className="space-y-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Source Selection */}
            <div className="space-y-4">
              <label className="text-xs uppercase tracking-widest text-primary/70 font-bold">Target Source</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setSource("wikimedia")}
                  className={cn(
                    "flex flex-col items-center gap-3 p-6 border-2 transition-all duration-300",
                    source === "wikimedia" 
                      ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(0,255,65,0.2)]" 
                      : "border-primary/20 hover:border-primary/50 bg-black/40 text-primary/50"
                  )}
                >
                  <Globe className={cn("w-8 h-8", source === "wikimedia" ? "text-primary" : "text-primary/50")} />
                  <span className="font-display uppercase tracking-wider">Wikimedia</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSource("inaturalist")}
                  className={cn(
                    "flex flex-col items-center gap-3 p-6 border-2 transition-all duration-300",
                    source === "inaturalist" 
                      ? "border-secondary bg-secondary/10 shadow-[0_0_15px_rgba(255,176,0,0.2)]" 
                      : "border-primary/20 hover:border-primary/50 bg-black/40 text-primary/50"
                  )}
                >
                  <Leaf className={cn("w-8 h-8", source === "inaturalist" ? "text-secondary" : "text-primary/50")} />
                  <span className="font-display uppercase tracking-wider">iNaturalist</span>
                </button>
              </div>
            </div>

            {/* Query Input */}
            <CyberInput
              label="Search Parameters"
              placeholder="ENTER TARGET KEYWORDS..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={isPending}
            />

            {/* Submit */}
            <div className="pt-4 border-t border-primary/20 flex justify-end">
              <CyberButton 
                type="submit" 
                size="lg" 
                className="w-full sm:w-auto"
                disabled={isPending || !query.trim()}
              >
                {isPending ? (
                  <span className="animate-pulse">INITIALIZING...</span>
                ) : (
                  <>
                    <Zap className="w-4 h-4" /> EXECUTE
                  </>
                )}
              </CyberButton>
            </div>
          </form>
        </TerminalCard>
      </div>
    </div>
  );
}
