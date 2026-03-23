import { useState, useEffect } from 'react';
import { fetchChannelSchedule } from '../utils/strimmApi';
import { ChannelSchedule } from '../types';

export function useScheduleData(channelId: string) {
  const [schedule, setSchedule] = useState<ChannelSchedule | null>(null);

  useEffect(() => {
    const loadSchedule = async () => {
      try {
        const data = await fetchChannelSchedule(channelId);
        setSchedule(data);
      } catch (error) {
        console.warn('Error loading schedule:', error);
        setSchedule({
          currentShow: {
            title: 'שידור חי',
            description: 'תוכן משתנה',
            startTime: new Date().toISOString(),
            endTime: new Date(Date.now() + 3600000).toISOString()
          },
          upcomingShows: []
        });
      }
    };

    loadSchedule();
    const interval = setInterval(loadSchedule, 60000);
    return () => clearInterval(interval);
  }, [channelId]);

  return { schedule };
}