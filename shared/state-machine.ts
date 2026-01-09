import { SceneState } from "@shared/schema";

export interface StateMachineContext {
  state: SceneState;
  directorMode: boolean;
  logSpeed: number; // multiplier
}

/**
 * Deterministic state transitions for the film prop
 */
export const STATE_TRANSITIONS: Record<SceneState, SceneState[]> = {
  LOCATING: ["ARMED", "ERROR"],
  ARMED: ["RUNNING", "ERROR"],
  RUNNING: ["TREASURY", "ERROR"],
  ERROR: ["LOCATING"],
  TREASURY: ["LOCATING"],
};

/**
 * State machine types and handlers shared between client/server
 */
export type StateEvent = 
  | { type: "VERIFY" }
  | { type: "ARM" }
  | { type: "EXECUTE" }
  | { type: "CRASH" }
  | { type: "RESET" }
  | { type: "JUMP_TO"; state: SceneState };

/**
 * Handle state machine events
 */
export function handleStateEvent(
  context: StateMachineContext,
  event: StateEvent
): StateMachineContext {
  switch (event.type) {
    case "VERIFY":
      if (context.state === "LOCATING") {
        return { ...context, state: "ARMED" };
      }
      break;

    case "ARM":
      if (context.state === "ARMED") {
        return { ...context, state: "RUNNING" };
      }
      break;

    case "EXECUTE":
      if (context.state === "RUNNING") {
        return { ...context, state: "TREASURY" };
      }
      break;

    case "CRASH":
      return { ...context, state: "ERROR" };

    case "RESET":
      return { ...context, state: "LOCATING" };

    case "JUMP_TO":
      if (context.directorMode) {
        return { ...context, state: event.state };
      }
      break;
  }

  return context;
}

/**
 * Get UI properties for a given state
 */
export interface StateUIConfig {
  imageBlur: number;
  imageSaturation: number;
  statusText: string;
  logIdLocked: boolean;
  primaryActionLabel: string;
  palette: "default" | "success" | "warning" | "error";
}

export const STATE_UI_CONFIG: Record<SceneState, StateUIConfig> = {
  LOCATING: {
    imageBlur: 20,
    imageSaturation: 0,
    statusText: "WAITING FOR SETTLEMENT",
    logIdLocked: true,
    primaryActionLabel: "VERIFY",
    palette: "default",
  },
  ARMED: {
    imageBlur: 10,
    imageSaturation: 0.5,
    statusText: "VERIFIED / AUTHORIZED",
    logIdLocked: false,
    primaryActionLabel: "EXECUTE",
    palette: "success",
  },
  RUNNING: {
    imageBlur: 3,
    imageSaturation: 1,
    statusText: "OPERATION IN PROGRESS",
    logIdLocked: false,
    primaryActionLabel: "ABORT",
    palette: "warning",
  },
  ERROR: {
    imageBlur: 25,
    imageSaturation: 0,
    statusText: "CONNECTION RESET BY PEER",
    logIdLocked: true,
    primaryActionLabel: "RESET",
    palette: "error",
  },
  TREASURY: {
    imageBlur: 5,
    imageSaturation: 0.8,
    statusText: "PORTFOLIO ACCESSED",
    logIdLocked: false,
    primaryActionLabel: "RESET",
    palette: "success",
  },
};

/**
 * Generate a deterministic log ID (exploit signature)
 */
export function generateLogId(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash)
    .toString(16)
    .substring(0, 12)
    .padEnd(12, "0")
    .toUpperCase();
}
