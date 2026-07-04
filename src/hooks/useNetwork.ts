import { useState, useEffect } from 'react';
import { NetworkMonitor, NetworkStatus } from '../services/api/NetworkMonitor';

interface UseNetworkReturn {
  isConnected: boolean;
  isInternetReachable: boolean;
  networkType: string;
}

export function useNetwork(): UseNetworkReturn {
  const [status, setStatus] = useState<NetworkStatus>(() =>
    NetworkMonitor.getStatus(),
  );

  useEffect(() => {
    NetworkMonitor.start();
    const unsubscribe = NetworkMonitor.subscribe(setStatus);
    return () => {
      unsubscribe();
      NetworkMonitor.stop();
    };
  }, []);

  return {
    isConnected: status.isConnected,
    isInternetReachable: status.isInternetReachable,
    networkType: status.type,
  };
}
