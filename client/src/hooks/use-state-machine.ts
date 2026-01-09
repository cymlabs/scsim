import { useCallback, useState } from "react";
import type { SceneState } from "@shared/schema";
import { handleStateEvent, type StateMachineContext, type StateEvent } from "@shared/state-machine";

interface UseStateMachineOptions {
  initialState?: SceneState;
}

/**
 * Hook to manage the state machine globally
 */
export function useStateMachine({ initialState = "LOCATING" }: UseStateMachineOptions) {
  const [context, setContext] = useState<StateMachineContext>({
    state: initialState,
    directorMode: false,
    logSpeed: 1,
  });

  const dispatch = useCallback((event: StateEvent) => {
    setContext((prev: StateMachineContext) => handleStateEvent(prev, event));
  }, []);

  const setState = useCallback((state: SceneState) => {
    dispatch({ type: "JUMP_TO", state });
  }, [dispatch]);

  const toggleDirectorMode = useCallback(() => {
    setContext((prev: StateMachineContext) => ({
      ...prev,
      directorMode: !prev.directorMode,
    }));
  }, []);

  const setLogSpeed = useCallback((speed: number) => {
    setContext((prev: StateMachineContext) => ({
      ...prev,
      logSpeed: Math.max(0.1, Math.min(3, speed)),
    }));
  }, []);

  const forceState = useCallback((state: SceneState) => {
    setContext((prev: StateMachineContext) => ({
      ...prev,
      state,
    }));
  }, []);

  return {
    context,
    dispatch,
    setState,
    toggleDirectorMode,
    setLogSpeed,
    forceState,
  };
}
