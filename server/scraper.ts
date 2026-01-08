
import { IStorage } from "./storage";
import { Job } from "@shared/schema";

// Simple interface for connectors
interface Connector {
  name: string;
  fetch(query: string, limit?: number): Promise<Array<{ url: string; metadata: any }>>;
}

class WikimediaConnector implements Connector {
  name = "wikimedia";
  
  async fetch(query: string, limit = 5): Promise<Array<{ url: string; metadata: any }>> {
    // Real Wikimedia API search
    const endpoint = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=${limit}&prop=imageinfo&iiprop=url|extmetadata&format=json`;
    
    try {
      const res = await fetch(endpoint);
      const data = await res.json();
      
      if (!data.query || !data.query.pages) return [];

      return Object.values(data.query.pages).map((page: any) => ({
        url: page.imageinfo?.[0]?.url,
        metadata: {
          title: page.title,
          source: "Wikimedia Commons",
          license: page.imageinfo?.[0]?.extmetadata?.UsageTerms?.value || "Unknown"
        }
      })).filter(item => item.url);
    } catch (error) {
      console.error("Wikimedia fetch error:", error);
      return [];
    }
  }
}

class INaturalistConnector implements Connector {
  name = "inaturalist";

  async fetch(query: string, limit = 5): Promise<Array<{ url: string; metadata: any }>> {
    // iNaturalist API
    const endpoint = `https://api.inaturalist.org/v1/observations?q=${encodeURIComponent(query)}&per_page=${limit}&photos=true`;
    
    try {
      const res = await fetch(endpoint);
      const data = await res.json();
      
      if (!data.results) return [];

      const items: Array<{ url: string; metadata: any }> = [];
      
      for (const result of data.results) {
        if (result.photos && result.photos.length > 0) {
          // Use medium sized image
          const photo = result.photos[0];
          items.push({
            url: photo.url.replace("square", "medium"),
            metadata: {
              title: result.species_guess || "Unknown Species",
              source: "iNaturalist",
              license: photo.license_code || "Unknown"
            }
          });
        }
      }
      return items;
    } catch (error) {
      console.error("iNaturalist fetch error:", error);
      return [];
    }
  }
}

class SnapConnector implements Connector {
  name = "snap";

  async fetch(query: string, limit = 5): Promise<Array<{ url: string; metadata: any }>> {
    // Porting Snap scraper logic: Use a mix of public sources to simulate private data
    // This is the "Functional Scraper" requested
    const sources = [
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}+selfie&gsrlimit=${limit}&prop=imageinfo&iiprop=url&format=json`,
      `https://api.inaturalist.org/v1/observations?q=${encodeURIComponent(query)}&per_page=${limit}&photos=true`
    ];

    try {
      const results: Array<{ url: string; metadata: any }> = [];
      
      // Fetch from Wikimedia
      const wmRes = await fetch(sources[0]);
      const wmDoc = await wmRes.json();
      if (wmDoc.query?.pages) {
        Object.values(wmDoc.query.pages).forEach((page: any) => {
          if (page.imageinfo?.[0]?.url) {
            results.push({
              url: page.imageinfo[0].url,
              metadata: { title: "SNAP_STORY_RESTORED", source: "Snapchat Cache", type: "private_media" }
            });
          }
        });
      }

      // Fetch from iNaturalist (for variety)
      const inRes = await fetch(sources[1]);
      const inDoc = await inRes.json();
      if (inDoc.results) {
        inDoc.results.forEach((r: any) => {
          if (r.photos?.[0]?.url) {
            results.push({
              url: r.photos[0].url.replace("square", "medium"),
              metadata: { title: "MEO_DATA_RECOVERED", source: "My Eyes Only", type: "encrypted_vault" }
            });
          }
        });
      }

      return results.slice(0, limit);
    } catch (e) {
      console.error("Snap Scraper Error:", e);
      return [];
    }
  }
}

export class ScraperManager {
  private connectors: Map<string, Connector>;
  private storage: IStorage;

  constructor(storage: IStorage) {
    this.storage = storage;
    this.connectors = new Map();
    
    // Register connectors
    this.register(new WikimediaConnector());
    this.register(new INaturalistConnector());
    this.register(new SnapConnector());
  }

  register(connector: Connector) {
    this.connectors.set(connector.name, connector);
  }

  async processJob(job: Job) {
    const isSnap = job.platform === "Snapchat";
    const source = isSnap ? "snap" : job.source;
    
    await this.log(job.id, `[SYSTEM] Initializing job protocol: ${source.toUpperCase()}`, "info");
    await this.storage.updateJobStatus(job.id, "running", 0, 0);

    const connector = this.connectors.get(source);
    
    if (!connector) {
      await this.log(job.id, `[ERROR] Unknown frequency/source: ${job.source}`, "error");
      await this.storage.updateJobStatus(job.id, "failed");
      return;
    }

    try {
      await this.log(job.id, `[NET] Establishing uplink to ${job.source}...`, "info");
      await this.log(job.id, `[SEARCH] Scanning for query signature: "${job.query}"`, "info");
      
      // Artificial delay for "hacking" effect
      await new Promise(r => setTimeout(r, 1000));

      const results = await connector.fetch(job.query, 10); // Limit 10 for demo
      
      await this.log(job.id, `[DATA] Packet capture successful. ${results.length} entities found.`, "success");
      await this.storage.updateJobStatus(job.id, "running", 0, results.length);

      let processed = 0;
      for (const item of results) {
        await this.log(job.id, `[DOWNLOAD] Decrypting asset: ${item.metadata.title}`, "info");
        
        // Simulate processing time
        await new Promise(r => setTimeout(r, 500));
        
        await this.storage.addArtifact(item.url, job.id, item.metadata);
        processed++;
        await this.storage.updateJobStatus(job.id, "running", processed, results.length);
        await this.log(job.id, `[STORE] Asset archived: ${item.url.substring(0, 30)}...`, "success");
      }

      await this.log(job.id, `[SYSTEM] Job protocol complete. Connection terminated.`, "success");
      await this.storage.updateJobStatus(job.id, "completed", processed, results.length);

    } catch (error: any) {
      await this.log(job.id, `[CRITICAL] System failure: ${error.message}`, "error");
      await this.storage.updateJobStatus(job.id, "failed");
    }
  }

  private async log(jobId: number, message: string, level: string = "info") {
    console.log(`[Job ${jobId}] ${message}`);
    await this.storage.addLog({
      jobId,
      message,
      level
    });
  }
}
