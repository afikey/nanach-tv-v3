import React, { createContext, useContext, useState, useEffect } from 'react';
import { ChannelSchedule } from '../types';
import { fetchChannelSchedule } from '../utils/strimmApi';

interface ScheduleContextType {
  schedule: ChannelSchedule | null;
  isLoading: boolean;
  error: Error | null;
  currentChannelId: string;
  setCurrentChannelId: (id: string) => void;
}

const ScheduleContext = createContext<ScheduleContextType | undefined>(undefined);

export const ScheduleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [schedule, setSchedule] = useState<ChannelSchedule | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [currentChannelId, setCurrentChannelId] = useState('');

  useEffect(() => {
    if (!currentChannelId) return;

    const loadSchedule = async () => {
      try {
        setIsLoading(true);
        const data = await fetchChannelSchedule(currentChannelId);
        setSchedule(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load schedule'));
      } finally {
        setIsLoading(false);
      }
    };

    loadSchedule();
    const interval = setInterval(loadSchedule, 5000);

    return () => clearInterval(interval);
  }, [currentChannelId]);

  return (
    <ScheduleContext.Provider
      value={{
        schedule,
        isLoading,
        error,
        currentChannelId,
        setCurrentChannelId,
      }}
    >
      {children}
    </ScheduleContext.Provider>
  );
};

export const useSchedule = () => {
  const context = useContext(ScheduleContext);
  if (context === undefined) {
    throw new Error('useSchedule must be used within a ScheduleProvider');
  }
  return context;
};