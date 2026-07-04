import { useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';

type AppStateHandler = (status: AppStateStatus) => void;

export function useAppState(handler: AppStateHandler): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      handlerRef.current(status);
    });
    return () => subscription.remove();
  }, []);
}

export function useAppFocus(onFocus: () => void): void {
  const handler = useCallback(
    (status: AppStateStatus) => {
      if (status === 'active') onFocus();
    },
    [onFocus],
  );
  useAppState(handler);
}
