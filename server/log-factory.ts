import { SceneState } from "@shared/schema";

interface LogEvent {
  level: "info" | "warning" | "error" | "success";
  message: string;
  delay?: number; // ms before emitting
}

/**
 * Seeded random number generator for deterministic randomness
 * Allows scenes to be repeatable for film takes
 */
export function createSeededRandom(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }

  let m_w = hash;
  let m_z = 987654321;
  return function () {
    m_z = (36969 * (m_z & 65535) + (m_z >> 16)) & 0xffffffff;
    m_w = (18000 * (m_w & 65535) + (m_w >> 16)) & 0xffffffff;
    let result = (((m_z << 16) + (m_w & 65535)) >>> 0) / 4294967296;
    return result;
  };
}

/**
 * Log templates per scene state
 */
const LOG_TEMPLATES: Record<SceneState, LogEvent[]> = {
  LOCATING: [
    { level: "info", message: ">> Scanning for target metadata", delay: 100 },
    { level: "info", message: "[dns.resolver] A record lookup: /net/tcp", delay: 300 },
    { level: "info", message: "[ip.geolocation] Resolving geo coordinates...", delay: 500 },
    { level: "info", message: "[cert.validation] SSL chain verification", delay: 700 },
    { level: "info", message: ">> Handshake initialization sequence", delay: 900 },
    { level: "info", message: "[auth.probe] Permission level: guest", delay: 1100 },
    { level: "warning", message: "[firewall] Rate limit detected, backoff 5s", delay: 1500 },
    { level: "info", message: ">> Waiting for settlement confirmation", delay: 2000 },
  ],

  ARMED: [
    { level: "success", message: "Target verification complete", delay: 100 },
    { level: "success", message: "Authorization chain valid", delay: 400 },
    { level: "info", message: "[priv_escalation] Attempting privilege elevation", delay: 800 },
    { level: "success", message: "Root access granted", delay: 1200 },
    { level: "info", message: "[token.manager] Session token generated", delay: 1400 },
    { level: "info", message: "[log_id] Exploit signature: LOCKED", delay: 1600 },
    { level: "success", message: "Armed and ready", delay: 2000 },
  ],

  RUNNING: [
    { level: "info", message: ">> Executing primary payload", delay: 100 },
    { level: "info", message: "[exfil] Data extraction starting", delay: 200 },
    { level: "info", message: "[encryption] AES-256-GCM cipher active", delay: 400 },
    { level: "info", message: "[tunnel.a] Node hop #1 Paris-FR", delay: 600 },
    { level: "info", message: "[tunnel.b] Node hop #2 Singapore-SG", delay: 800 },
    { level: "info", message: "[tunnel.c] Node hop #3 Iceland-IS", delay: 1000 },
    { level: "success", message: "Relay chain established", delay: 1200 },
    { level: "info", message: "[token.rotation] Primary token rotated", delay: 1400 },
    { level: "info", message: "[cache] Memory buffer: 2.4GB / 8.0GB", delay: 1700 },
    { level: "info", message: "[sync] Delta checksum validated", delay: 2000 },
    { level: "info", message: "[bandwidth] Throughput: 48.7 MB/s", delay: 2300 },
    { level: "warning", message: "[anomaly] Unusual packet signature detected", delay: 2600 },
    { level: "info", message: "[defense_evasion] Spoofing MAC address", delay: 2900 },
    { level: "info", message: "[cleanup] Erasing operational footprints", delay: 3200 },
    { level: "success", message: "Extraction complete", delay: 3500 },
  ],

  ERROR: [
    { level: "error", message: "!! Connection reset by peer !!", delay: 100 },
    { level: "error", message: "[network] TCP RST received", delay: 300 },
    { level: "warning", message: "[defense] Anomaly detected on target network", delay: 600 },
    { level: "error", message: "[tunnel] Primary relay node offline", delay: 900 },
    { level: "error", message: "[encrypt] Session key compromised", delay: 1200 },
    { level: "error", message: "CRITICAL: Target defenses engaged", delay: 1500 },
    { level: "error", message: "[exit_code] 127 - Operation failed", delay: 1800 },
  ],

  TREASURY: [
    { level: "info", message: ">> Loading transaction ledger", delay: 100 },
    { level: "success", message: "Crypto wallet synced", delay: 300 },
    { level: "info", message: "[portfolio] BTC balance: 2.47", delay: 500 },
    { level: "info", message: "[portfolio] ETH balance: 18.93", delay: 700 },
    { level: "info", message: "[portfolio] Monero balance: 5142.31 XMR", delay: 900 },
    { level: "info", message: "[market] Portfolio value: $487,294 USD", delay: 1100 },
    { level: "success", message: "Service catalog loaded", delay: 1400 },
  ],
};

/**
 * Async generator that yields logs based on scene state
 * Can be throttled/paused for director control
 */
export async function* logStreamGenerator(
  state: SceneState,
  seed: string,
  speedMultiplier: number = 1
) {
  const templates = LOG_TEMPLATES[state] || [];
  const random = createSeededRandom(seed);

  for (const template of templates) {
    // Add jitter to delays
    const baseDelay = template.delay || 500;
    const jitter = random() * 200 - 100; // ~±100ms jitter
    const finalDelay = Math.max(100, (baseDelay + jitter) / speedMultiplier);

    await new Promise((resolve) => setTimeout(resolve, finalDelay));

    // Occasionally emit random "noise" events
    if (random() > 0.85) {
      yield {
        level: "info" as const,
        message: `[io.wait] Waiting for I/O completion`,
      };
    }

    yield {
      level: template.level,
      message: template.message,
    };

    // Rare events
    if (state === "RUNNING" && random() > 0.95) {
      yield {
        level: "warning" as const,
        message: `[syscall] unidentified system call detected`,
      };
    }
  }
}

/**
 * Emit logs to a DB or SSE client
 */
export async function streamJobLogs(
  jobId: number,
  state: SceneState,
  seed: string,
  onLog: (log: { level: string; message: string }) => Promise<void>,
  speedMultiplier: number = 1
) {
  const generator = logStreamGenerator(state, seed, speedMultiplier);

  for await (const log of generator) {
    await onLog(log);
  }
}
