import { ChannelSchedule } from '../types';

export async function fetchChannelSchedule(channelId: string): Promise<ChannelSchedule> {
  try {
    // Get today's date and tomorrow's date for fetching schedule
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todayStr = today.toISOString().split('T')[0];
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    // Fetch schedule for both today and tomorrow to ensure we get all shows until midnight
    const response = await fetch(
      `https://iframe-api.strimm.com/api/v1/services/embed/users/Nanach/channels/${channelId}/video?dates=${todayStr},${tomorrowStr}`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Cache-Control': 'no-cache'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const now = new Date();
    
    let scheduleItems: any[] = [];
    try {
      scheduleItems = Array.isArray(data) ? data.map((item: any) => ({
        title: item.title || 'שידור חי',
        description: item.description || 'תוכן משתנה',
        startTime: item.startDate || now.toISOString(),
        endTime: item.endDate || new Date(now.getTime() + 3600000).toISOString(),
        videoId: item.videoTubeId
      })) : [];
    } catch (parseError) {
      console.warn('Error parsing schedule items:', parseError);
    }

    scheduleItems.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    const currentShow = scheduleItems.find(show => {
      try {
        const startTime = new Date(show.startTime);
        const endTime = new Date(show.endTime);
        return now >= startTime && now <= endTime;
      } catch (error) {
        return false;
      }
    }) || {
      title: 'שידור חי',
      description: 'תוכן משתנה',
      startTime: now.toISOString(),
      endTime: new Date(now.getTime() + 3600000).toISOString()
    };

    const upcomingShows = scheduleItems
      .filter(show => {
        try {
          return new Date(show.startTime) > now;
        } catch (error) {
          return false;
        }
      })
      .slice(0, 20) // Show more upcoming shows
      .map(show => ({
        title: show.title || 'שידור חי',
        description: show.description || 'תוכן משתנה',
        startTime: show.startTime,
        endTime: show.endTime,
        videoId: show.videoId
      }));

    return {
      currentShow,
      upcomingShows
    };
  } catch (error) {
    console.warn('Schedule fetch error:', error);
    // Return default schedule on error
    return {
      currentShow: {
        title: 'שידור חי',
        description: 'תוכן משתנה',
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 3600000).toISOString()
      },
      upcomingShows: []
    };
  }
}

export function formatTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) {
      throw new Error('Invalid date');
    }
    return date.toLocaleTimeString('he-IL', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  } catch (error) {
    return '--:--';
  }
}