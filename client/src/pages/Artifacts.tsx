import { useArtifacts } from "@/hooks/use-artifacts";
import { MatrixLoader } from "@/components/MatrixLoader";
import { TerminalCard } from "@/components/TerminalCard";
import { Database, Image as ImageIcon, ExternalLink, Download } from "lucide-react";
import { CyberButton } from "@/components/CyberButton";

export default function Artifacts() {
  const { data: artifacts, isLoading } = useArtifacts();

  if (isLoading) return <div className="p-12 pl-80"><MatrixLoader /></div>;

  return (
    <div className="min-h-screen bg-background pl-64 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex justify-between items-end border-b border-primary/20 pb-4">
          <div>
            <h2 className="text-3xl text-white mb-2 font-display">Intel Vault</h2>
            <p className="text-primary/60 font-mono text-sm flex items-center gap-2">
              <Database className="w-4 h-4" />
              {artifacts?.length || 0} ASSETS SECURED
            </p>
          </div>
        </div>

        {artifacts?.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-primary/20 rounded-lg">
            <ImageIcon className="w-12 h-12 text-primary/20 mx-auto mb-4" />
            <p className="text-primary/40 font-mono tracking-widest">VAULT EMPTY. NO DATA SECURED.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {artifacts?.map((item) => (
              <TerminalCard key={item.id} className="group p-0 overflow-hidden border-primary/30 hover:border-primary transition-colors">
                <div className="aspect-square relative overflow-hidden bg-black/50">
                  {/* Dynamic image loading */}
                  <img 
                    src={item.url} 
                    alt="Artifact" 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500 grayscale group-hover:grayscale-0"
                    loading="lazy"
                  />
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                  
                  {/* Actions overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm gap-2">
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      <CyberButton size="sm" className="bg-black/50 hover:bg-primary/20">
                        <Download className="w-4 h-4" />
                      </CyberButton>
                    </a>
                    {item.sourceUrl && (
                      <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                        <CyberButton size="sm" variant="secondary" className="bg-black/50 hover:bg-secondary/20">
                          <ExternalLink className="w-4 h-4" />
                        </CyberButton>
                      </a>
                    )}
                  </div>

                  <div className="absolute bottom-0 left-0 p-4 w-full">
                    <div className="flex justify-between items-end">
                      <span className="text-xs font-mono text-primary truncate max-w-[150px]">
                        ID_{item.id.toString().padStart(6, '0')}
                      </span>
                      <span className="text-[10px] text-primary/50 uppercase">
                        IMG
                      </span>
                    </div>
                  </div>
                </div>
              </TerminalCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
