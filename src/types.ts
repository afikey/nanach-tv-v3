export interface Channel {
  id: string;
  name: string;
  description: string;
  logo: string;
  embedUrl: string;
  path: string;
  strimmId: string;
}

export interface ChannelProps {
  channel: Channel;
  onNext: () => void;
  onPrevious: () => void;
}

export interface ScheduleItem {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  videoId?: string | null;
  videoUrl?: string | null;
}

export interface ChannelSchedule {
  currentShow: ScheduleItem;
  upcomingShows: ScheduleItem[];
}