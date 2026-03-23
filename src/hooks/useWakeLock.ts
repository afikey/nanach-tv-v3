import { useEffect } from 'react';

export function useWakeLock() {
  useEffect(() => {
    let wakeLock: WakeLockSentinel | null = null;

    const requestWakeLock = async () => {
      try {
        if (
          'wakeLock' in navigator && 
          navigator.wakeLock && 
          document.visibilityState === 'visible'
        ) {
          wakeLock = await navigator.wakeLock.request('screen');
          
          if (wakeLock) {
            wakeLock.addEventListener('release', () => {
              // Only request wake lock again if page is visible
              if (document.visibilityState === 'visible') {
                requestWakeLock();
              }
            });
          }
        }
      } catch (err) {
        // Only log error if it's not related to visibility
        if (!(err instanceof Error && err.name === 'NotAllowedError')) {
          console.warn('Wake Lock error:', err);
        }
      }
    };

    // Initial request only if page is visible
    if (document.visibilityState === 'visible') {
      requestWakeLock();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (wakeLock) {
        wakeLock.release().catch(() => {});
      }
    };
  }, []);
}