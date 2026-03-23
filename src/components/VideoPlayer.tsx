import React, { useRef, useEffect, useState } from 'react';
import { X, Play, Pause, Volume2, VolumeX, RotateCcw, FastForward, Rewind } from 'lucide-react';

interface VideoPlayerProps {
  videoId?: string;
  videoUrl?: string;
  onClose: () => void;
  onError?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoId, videoUrl, onClose, onError }) => {
  const playerRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (videoId) {
      // Load YouTube API
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

      window.onYouTubeIframeAPIReady = () => {
        playerRef.current = new window.YT.Player('youtube-player', {
          videoId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            modestbranding: 1,
            rel: 0,
            showinfo: 0,
            fs: 0,
            mute: 1,
          },
          events: {
            onReady: (event) => {
              setDuration(event.target.getDuration());
              setIsPlaying(true);
              event.target.mute();
            },
            onStateChange: (event) => {
              setIsPlaying(event.data === window.YT.PlayerState.PLAYING);
            },
            onError: () => {
              onError?.();
            },
          },
        });
      };
    }

    return () => {
      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
      }
      // Ensure stream resumes when component unmounts
      const iframe = document.querySelector('#strimm-iframe') as HTMLIFrameElement;
      if (iframe?.contentWindow) {
        iframe.contentWindow.postMessage({ action: 'play', source: 'StrimmPlayer' }, '*');
      }
    };
  }, [videoId]);

  useEffect(() => {
    if (videoUrl && videoRef.current) {
      videoRef.current.src = videoUrl;
      videoRef.current.load();
      
      const handleLoadedMetadata = () => {
        setDuration(videoRef.current?.duration || 0);
      };
      
      videoRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
      
      return () => {
        videoRef.current?.removeEventListener('loadedmetadata', handleLoadedMetadata);
      };
    }
  }, [videoUrl]);

  const togglePlay = () => {
    if (videoId && playerRef.current) {
      if (isPlaying) {
        playerRef.current.pauseVideo();
      } else {
        playerRef.current.playVideo();
      }
    } else if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (videoId && playerRef.current) {
      if (isMuted) {
        playerRef.current.unMute();
      } else {
        playerRef.current.mute();
      }
    } else if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
    setIsMuted(!isMuted);
  };

  const seekTo = (time: number) => {
    if (videoId && playerRef.current) {
      playerRef.current.seekTo(time, true);
    } else if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[200] flex items-center justify-center">
      <div ref={containerRef} className="relative w-full max-w-4xl aspect-video bg-black">
        {videoId ? (
          <div id="youtube-player" className="w-full h-full" />
        ) : (
          <video
            ref={videoRef}
            className="w-full h-full"
            playsInline
            onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime || 0)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
        )}

        {/* Controls Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/80">
          {/* Top Bar */}
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center">
            <button
              type="button"
              onClick={onClose}
              className="text-white hover:text-red-500 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Center Play/Pause Button */}
          <button
            type="button"
            onClick={togglePlay}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 rounded-full p-6 transition-all group"
          >
            {isPlaying ? (
              <Pause className="h-8 w-8 text-white group-hover:scale-110 transition-transform" />
            ) : (
              <Play className="h-8 w-8 text-white group-hover:scale-110 transition-transform" />
            )}
          </button>

          {/* Bottom Controls */}
          <div className="absolute bottom-0 left-0 right-0 p-4 space-y-2">
            {/* Progress Bar */}
            <div className="flex items-center gap-2">
              <span className="text-white text-sm">{formatTime(currentTime)}</span>
              <div className="flex-1 relative">
                <input
                  type="range"
                  min={0}
                  max={duration}
                  value={currentTime}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <span className="text-white text-sm">{formatTime(duration)}</span>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={toggleMute}
                  className="text-white hover:text-blue-400 transition-colors"
                >
                  {isMuted ? (
                    <VolumeX className="h-6 w-6" />
                  ) : (
                    <Volume2 className="h-6 w-6" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => seekTo(0)}
                  className="text-white hover:text-blue-400 transition-colors"
                >
                  <RotateCcw className="h-6 w-6" />
                </button>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => seekTo(currentTime - 10)}
                  className="text-white hover:text-blue-400 transition-colors"
                >
                  <Rewind className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => seekTo(currentTime + 10)}
                  className="text-white hover:text-blue-400 transition-colors"
                >
                  <FastForward className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};