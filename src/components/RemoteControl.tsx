import React from 'react';
import { Link } from 'react-router-dom';
import { Channel } from '../types';
import {
  ArrowUp, ArrowDown, RefreshCw, Share2, Maximize2, Radio,
  Volume2, VolumeX
} from 'lucide-react';
import { useIOSDetection } from '../hooks/useIOSDetection';

interface RemoteControlProps {
  channels: Channel[];
  currentChannel: Channel;
  onChannelSelect: (index: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onRefresh: () => void;
  onShare: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onSeekForward: () => void;
  onSeekBackward: () => void;
  isMobileRemoteOpen: boolean;
  setIsMobileRemoteOpen: (open: boolean) => void;
}

export const RemoteControl: React.FC<RemoteControlProps> = ({
  channels,
  currentChannel,
  onChannelSelect,
  onNext,
  onPrevious,
  onRefresh,
  onShare,
  isPlaying,
  onTogglePlay,
  isMuted,
  onToggleMute,
  onSeekForward,
  onSeekBackward,
  isMobileRemoteOpen,
  setIsMobileRemoteOpen
}) => {
  const isIOS = useIOSDetection();

  const handleChannelSelect = (index: number) => {
    onChannelSelect(index);
    setIsMobileRemoteOpen(false);
  };

  const toggleFullscreen = async () => {
    if (isIOS) return;

    const container = document.querySelector('#strimm-iframe')?.parentElement?.parentElement;
    if (!container) return;

    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {});
        }
      } else {
        await document.exitFullscreen();
        if (screen.orientation && screen.orientation.unlock) {
          screen.orientation.unlock();
        }
      }
    } catch (err) {
      console.error('Error toggling fullscreen:', err);
    }
  };

  const RemoteContent = () => (
    <div className="overflow-y-auto overflow-x-hidden max-h-[calc(100vh-8rem)] space-y-4">
      <div className="flex items-center justify-between">
        <Link to="/" className="mx-auto">
          <img
            src="https://rabenubook.com/wp-content/uploads/2024/10/strimm.png"
            alt="Nanach.TV"
            className="h-8"
          />
        </Link>
      </div>

      <div className="bg-gradient-to-br from-blue-950/50 to-blue-900/50 backdrop-blur-none rounded-xl p-3 shadow-xl border border-white/5">
        <img
          src={currentChannel.logo}
          alt={currentChannel.name}
          className="w-14 h-14 rounded-full mx-auto mb-2 object-cover shadow-lg ring-1 ring-white/10"
        />
        <p className="text-center text-sm font-bold text-white">{currentChannel.name.split('-')[0].trim()}</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          className="col-span-1 bg-gradient-to-br from-blue-950/50 to-blue-900/50 hover:from-blue-900/50 hover:to-blue-800/50 rounded-lg p-2.5 transition-colors shadow-lg border border-white/5"
          data-tooltip={isMuted ? 'הפעל שמע' : 'השתק'}
        >
          {isMuted ? <VolumeX className="h-5 w-5 mx-auto" /> : <Volume2 className="h-5 w-5 mx-auto" />}
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          className="col-span-1 bg-gradient-to-br from-blue-950/50 to-blue-900/50 hover:from-blue-900/50 hover:to-blue-800/50 rounded-lg p-2.5 transition-colors shadow-lg border border-white/5"
          data-tooltip="מסך מלא"
        >
          <Maximize2 className="h-5 w-5 mx-auto" />
        </button>
        <button
          type="button"
          onClick={onShare}
          className="col-span-1 bg-gradient-to-br from-blue-950/50 to-blue-900/50 hover:from-blue-900/50 hover:to-blue-800/50 rounded-lg p-2.5 transition-colors shadow-lg border border-white/5"
          data-tooltip="שתף"
        >
          <Share2 className="h-5 w-5 mx-auto" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onNext}
          className="col-span-1 bg-gradient-to-br from-blue-950/50 to-blue-900/50 hover:from-blue-900/50 hover:to-blue-800/50 rounded-lg p-2.5 transition-colors shadow-lg border border-white/5"
          data-tooltip="האפיק הבא"
        >
          <ArrowUp className="h-5 w-5 mx-auto" />
        </button>
        <button
          type="button"
          onClick={onRefresh}
          className="col-span-1 bg-gradient-to-br from-blue-950/50 to-blue-900/50 hover:from-blue-900/50 hover:to-blue-800/50 rounded-lg p-2.5 transition-colors shadow-lg border border-white/5"
          data-tooltip="רענן שידור"
        >
          <RefreshCw className="h-5 w-5 mx-auto" />
        </button>
        <button
          type="button"
          onClick={onPrevious}
          className="col-span-1 bg-gradient-to-br from-blue-950/50 to-blue-900/50 hover:from-blue-900/50 hover:to-blue-800/50 rounded-lg p-2.5 transition-colors shadow-lg border border-white/5"
          data-tooltip="האפיק הקודם"
        >
          <ArrowDown className="h-5 w-5 mx-auto" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {channels.map((channel, index) => (
          <Link
            key={channel.id}
            to={channel.path}
            className={`p-2 rounded-xl text-center transition-all shadow-lg border border-white/5 ${
              currentChannel.id === channel.id
                ? 'bg-gradient-to-br from-blue-600/50 to-blue-500/50 shadow-xl scale-105'
                : 'bg-gradient-to-br from-blue-950/50 to-blue-900/50 hover:from-blue-900/50 hover:to-blue-800/50'
            }`}
            onClick={() => handleChannelSelect(index)}
          >
            <div className="relative w-12 h-12 mx-auto mb-2">
              <img
                src={channel.logo}
                alt={channel.name}
                className="w-full h-full rounded-full object-cover shadow-lg ring-1 ring-white/10"
              />
            </div>
            <span className="block text-xs opacity-90 leading-tight">
              {channel.name.split('-')[1]?.trim()}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed right-4 top-24 z-[60] hidden lg:block">
        <div className="bg-gradient-to-br from-blue-950/50 via-blue-900/50 to-blue-800/50 backdrop-blur-none rounded-3xl p-4 shadow-2xl border border-white/10 w-44">
          <RemoteContent />
        </div>
      </div>

      {isMobileRemoteOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsMobileRemoteOpen(false)}
          />
          <div className="absolute bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] left-1/2 -translate-x-1/2 w-44 bg-gradient-to-br from-blue-950/80 via-blue-900/80 to-blue-800/80 backdrop-blur-none rounded-t-3xl p-4 border-t border-white/10 shadow-2xl">
            <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />
            <RemoteContent />
            <div className="h-4" />
          </div>
        </div>
      )}
    </>
  );
};