import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";
import { CyberButton } from "@/components/CyberButton";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-black text-destructive p-4">
      <div className="terminal-box p-12 text-center max-w-lg border-destructive/50">
        <AlertTriangle className="w-24 h-24 mx-auto mb-6 animate-pulse" />
        <h1 className="text-6xl font-display font-bold mb-4 glitch-text">404</h1>
        <p className="text-xl font-mono mb-8 tracking-widest uppercase">
          Signal Lost. Path corrupted.
        </p>
        <Link href="/">
          <CyberButton variant="danger" className="w-full">
            Return to Mission Control
          </CyberButton>
        </Link>
      </div>
    </div>
  );
}
