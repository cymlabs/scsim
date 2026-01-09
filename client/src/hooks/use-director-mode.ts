import { useEffect, useCallback } from "react";
import type { SceneState } from "@shared/schema";
import type { StateMachineContext } from "@shared/state-machine";

interface UseDirectorModeOptions {
  context: StateMachineContext;
  onToggleDirector: () => void;
  onSetState: (state: SceneState) => void;
  onSetSpeed: (speed: number) => void;
  onCrash: () => void;
}

/**
 * Hook to handle director mode keyboard shortcuts
 * Activates with Ctrl+Shift+D (enable/disable director mode)
 * Then:
 *   1-5: Jump to states (LOCATING, ARMED, RUNNING, ERROR, TREASURY)
 *   Arrow Up/Down: Increase/decrease log speed
 *   C: Trigger crash
 */
export function useDirectorMode({
  context,
  onToggleDirector,
  onSetState,
  onSetSpeed,
  onCrash,
}: UseDirectorModeOptions) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Shift+D: Toggle director mode
      if (e.ctrlKey && e.shiftKey && e.key === "D") {
        e.preventDefault();
        onToggleDirector();
        return;
      }

      // Only respond to director shortcuts if director mode is active
      if (!context.directorMode) return;

      const states: SceneState[] = ["LOCATING", "ARMED", "RUNNING", "ERROR", "TREASURY"];

      // Number keys 1-5: Jump to states
      if (e.key >= "1" && e.key <= "5") {
        e.preventDefault();
        const stateIndex = parseInt(e.key) - 1;
        onSetState(states[stateIndex]);
        return;
      }

      // Arrow Up: Increase speed
      if (e.key === "ArrowUp") {
        e.preventDefault();
        onSetSpeed(context.logSpeed + 0.2);
        return;
      }

      // Arrow Down: Decrease speed
      if (e.key === "ArrowDown") {
        e.preventDefault();
        onSetSpeed(context.logSpeed - 0.2);
        return;
      }

      // C: Crash
      if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        onCrash();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [context.directorMode, context.logSpeed, onToggleDirector, onSetState, onSetSpeed, onCrash]);
}

/**
 * Print director shortcuts to console
 */
export function printDirectorShortcuts() {
  console.log("%c🎬 DIRECTOR MODE SHORTCUTS", "color: #ff00ff; font-size: 16px; font-weight: bold;");
  console.log("%cCtrl+Shift+D%c: Toggle Director Mode", "color: #00ff00; font-weight: bold;", "color: white;");
  console.log("\n%cWhen Director Mode is ACTIVE:", "color: #ffff00; font-weight: bold;");
  console.log("%c1-5%c: Jump to state (LOCATING, ARMED, RUNNING, ERROR, TREASURY)", "color: #00ff00; font-weight: bold;", "color: white;");
  console.log("%cArrow Up%c: Increase log speed", "color: #00ff00; font-weight: bold;", "color: white;");
  console.log("%cArrow Down%c: Decrease log speed", "color: #00ff00; font-weight: bold;", "color: white;");
  console.log("%cC%c: Trigger crash", "color: #00ff00; font-weight: bold;", "color: white;");
}
