import { useEffect, useRef, useCallback } from "react";
import { Log } from "@shared/schema";

interface UseJobStreamOptions {
  jobId?: number;
  onLog?: (log: Log) => void;
  onError?: (error: Error) => void;
}

/**
 * Hook to subscribe to real-time job logs via Server-Sent Events
 */
export function useJobStream({ jobId, onLog, onError }: UseJobStreamOptions) {
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!jobId) return;

    const eventSource = new EventSource(`/api/jobs/${jobId}/stream`);

    eventSource.addEventListener("log", (event) => {
      try {
        const log = JSON.parse(event.data) as Log;
        onLog?.(log);
      } catch (err) {
        console.error("Failed to parse log event", err);
      }
    });

    eventSource.addEventListener("error", (event) => {
      console.error("Stream error", event);
      onError?.(new Error("Stream connection lost"));
      eventSource.close();
    });

    eventSourceRef.current = eventSource;

    return () => {
      eventSource.close();
    };
  }, [jobId, onLog, onError]);

  const closeStream = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  return { closeStream };
}
