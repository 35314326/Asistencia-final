import OfflineIndicator from '../OfflineIndicator';
import { Button } from '@/components/ui/button';

export default function OfflineIndicatorExample() {
  return (
    <div className="min-h-screen bg-background p-8">
      <OfflineIndicator />
      <div className="max-w-2xl mx-auto space-y-4">
        <h1 className="text-2xl font-bold">Offline Indicator Demo</h1>
        <p className="text-muted-foreground">
          Open DevTools and toggle offline mode to see the indicator
        </p>
        <Button onClick={() => {
          window.dispatchEvent(new Event('offline'));
          setTimeout(() => window.dispatchEvent(new Event('online')), 3000);
        }}>
          Simulate Offline/Online
        </Button>
      </div>
    </div>
  );
}
