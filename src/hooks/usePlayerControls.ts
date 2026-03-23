import { RefObject, useCallback, useRef, useEffect } from 'react';

// Detect iOS devices
const isIOS = () => {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || 
         (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
};

// Detect Safari browser
const isSafari = () => {
  return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
};

export function usePlayerControls(
  iframeRef: RefObject<HTMLIFrameElement>,
  isMuted: boolean
) {
  const playerReadyRef = useRef(false);
  const initializingRef = useRef(true);
  const muteTimeoutRef = useRef<NodeJS.Timeout>();
  const retryCountRef = useRef(0);
  const maxRetries = 5;

  const handleMessage = useCallback((event: MessageEvent) => {
    if (event.data?.source === 'StrimmPlayer') {
      if (event.data?.type === 'playerReady') {
        playerReadyRef.current = true;
        retryCountRef.current = 0;
        
        // תמיד מתחיל במצב מושתק
        const iframe = iframeRef.current;
        if (iframe?.contentWindow) {
          iframe.contentWindow.postMessage(
            { action: 'mute', source: 'StrimmPlayer' },
            '*'
          );
        }
      }
    }
  }, []);

  const syncMuteState = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe?.contentWindow) return;

    // Special handling for iOS devices
    let action;
    if (isIOS() || isSafari()) {
      // On iOS/Safari, use 'play' instead of 'unmute' to prevent pause issues
      action = isMuted ? 'mute' : 'play';
    } else {
      action = isMuted ? 'mute' : 'unmute';
    }
    
    const message = { action, source: 'StrimmPlayer' };

    if (muteTimeoutRef.current) {
      clearTimeout(muteTimeoutRef.current);
    }

    retryCountRef.current = 0;

    const sendMuteMessage = () => {
      if (retryCountRef.current >= maxRetries) return;

      // Reduce message frequency on iOS to prevent conflicts
      const messageCount = (isIOS() || isSafari()) ? 1 : 3;
      
      for (let i = 0; i < messageCount; i++) {
        setTimeout(() => {
          iframe.contentWindow?.postMessage(message, '*');
        }, i * 50);
      }
      
      muteTimeoutRef.current = setTimeout(() => {
        if (playerReadyRef.current) {
          retryCountRef.current++;
          sendMuteMessage();
        }
      }, Math.min(200 * Math.pow(2, retryCountRef.current), 3000));
    };

    sendMuteMessage();
  }, [isMuted, iframeRef]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        retryCountRef.current = 0;
        syncMuteState();
      }
    };

    const handleFocus = () => {
      retryCountRef.current = 0;
      syncMuteState();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('message', handleMessage);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('message', handleMessage);
      if (muteTimeoutRef.current) {
        clearTimeout(muteTimeoutRef.current);
      }
    };
  }, [syncMuteState, handleMessage]);

  useEffect(() => {
    if (playerReadyRef.current) {
      retryCountRef.current = 0;
      syncMuteState();
    }
  }, [isMuted, syncMuteState]);

  const refreshChannel = useCallback(() => {
    const iframe = iframeRef.current;
    if (iframe) {
      playerReadyRef.current = false;
      initializingRef.current = true;
      retryCountRef.current = 0;
      
      const currentSrc = iframe.src;
      iframe.src = 'about:blank';
      
      setTimeout(() => {
        if (iframe) {
          iframe.src = currentSrc;
        }
      }, 100);
    }
  }, []);

  return {
    handleMessage,
    syncMuteState,
    refreshChannel,
    playerReadyRef
  };
}