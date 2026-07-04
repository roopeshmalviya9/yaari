import NetInfo from '@react-native-community/netinfo';

export type NetworkStatus = {
  isConnected: boolean;
  isInternetReachable: boolean;
  type: string;
};

type Listener = (status: NetworkStatus) => void;

export class NetworkMonitor {
  private static listeners = new Set<Listener>();
  private static currentStatus: NetworkStatus = {
    isConnected: true,
    isInternetReachable: true,
    type: 'unknown',
  };
  private static unsubscribe: (() => void) | null = null;

  static start(): void {
    if (NetworkMonitor.unsubscribe) return;
    NetworkMonitor.unsubscribe = NetInfo.addEventListener((state) => {
      NetworkMonitor.currentStatus = {
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable ?? false,
        type: state.type,
      };
      NetworkMonitor.listeners.forEach((listener) => {
        listener(NetworkMonitor.currentStatus);
      });
    });
  }

  static stop(): void {
    NetworkMonitor.unsubscribe?.();
    NetworkMonitor.unsubscribe = null;
    NetworkMonitor.listeners.clear();
  }

  static getStatus(): NetworkStatus {
    return { ...NetworkMonitor.currentStatus };
  }

  static subscribe(listener: Listener): () => void {
    NetworkMonitor.listeners.add(listener);
    listener(NetworkMonitor.currentStatus);
    return () => {
      NetworkMonitor.listeners.delete(listener);
    };
  }

  static async checkConnectivity(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected ?? false;
  }
}
