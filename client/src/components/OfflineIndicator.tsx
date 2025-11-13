import { useEffect, useState } from "react";
import { WifiOff, Wifi, Cloud } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setIsSyncing(true);
      setTimeout(() => setIsSyncing(false), 2000);
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !isSyncing) {
    return null;
  }

  return (
    <Badge
      variant="outline"
      className={`fixed top-4 right-4 z-50 ${
        isSyncing 
          ? 'bg-[hsl(var(--swipe-present))]/10 border-[hsl(var(--swipe-present))] text-[hsl(var(--swipe-present))]' 
          : 'bg-[hsl(var(--swipe-absent))]/10 border-[hsl(var(--swipe-absent))] text-[hsl(var(--swipe-absent))]'
      }`}
      data-testid="badge-offline-indicator"
    >
      {isSyncing ? (
        <>
          <Cloud className="w-3 h-3 mr-1 animate-pulse" />
          Sincronizando...
        </>
      ) : (
        <>
          <WifiOff className="w-3 h-3 mr-1" />
          Sin conexión
        </>
      )}
    </Badge>
  );
}
