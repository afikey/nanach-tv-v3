import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

interface MuteContextType {
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
}

const MuteContext = createContext<MuteContextType>({
  isMuted: true,
  setIsMuted: () => {}
});

export function MuteProvider({ children }: { children: React.ReactNode }) {
  // תמיד מתחיל במצב מושתק, מתעלם מהמצב השמור
  const [isMuted, setIsMutedState] = useState(true);

  const setIsMuted = useCallback((muted: boolean) => {
    try {
      setIsMutedState(muted);
      localStorage.setItem('isMuted', String(muted));
    } catch (error) {
      console.warn('Failed to save mute state:', error);
    }
  }, []);

  // סנכרון מצב השתקה בין טאבים
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'isMuted') {
        const newMutedState = event.newValue === 'true';
        setIsMutedState(newMutedState);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return (
    <MuteContext.Provider value={{ isMuted, setIsMuted }}>
      {children}
    </MuteContext.Provider>
  );
}

export function useMuteState() {
  const context = useContext(MuteContext);
  if (context === undefined) {
    throw new Error('useMuteState must be used within a MuteProvider');
  }
  return context;
}