import React, { useState, useEffect, useRef } from 'react';
import { ChannelProps } from '../types';
import { RemoteControl } from './RemoteControl';
import { channels } from '../data/channels';
import {
  ChevronDown, ChevronUp, ArrowDown, ArrowUp, RefreshCw,
  Maximize2, Clock, Volume2, VolumeX, X, Share2, Radio, MessageSquare, Calendar
} from 'lucide-react';
import { fetchChannelSchedule, formatTime } from '../utils/strimmApi';
import { useWakeLock } from '../hooks/useWakeLock';
import { useMuteState } from '../context/MuteContext';
import { usePlayerControls } from '../hooks/usePlayerControls';
import { useFullscreen } from '../hooks/useFullscreen';
import { useIOSDetection } from '../hooks/useIOSDetection';
import { Helmet } from 'react-helmet-async';

const NOW_PLAYING_PREFERENCE_KEY = 'nowPlayingBubblePreference';

const loadNowPlayingPreference = (): boolean => {
  try {
    const saved = localStorage.getItem(NOW_PLAYING_PREFERENCE_KEY);
    return saved !== null ? JSON.parse(saved) : false;
  } catch (error) {
    return false;
  }
};

const saveNowPlayingPreference = (value: boolean): void => {
  try {
    localStorage.setItem(NOW_PLAYING_PREFERENCE_KEY, JSON.stringify(value));
  } catch (error) {
    console.warn('Failed to save now playing preference:', error);
  }
};

const ChannelPlayer: React.FC<ChannelProps> = ({ channel, onNext, onPrevious }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<number>();
  const [showSchedule, setShowSchedule] = useState(false);
  const [schedule, setSchedule] = useState<any>(null);
  const { isMuted, setIsMuted } = useMuteState();
  const [showControls, setShowControls] = useState(true);
  const { isFullscreen, toggleFullscreen } = useFullscreen(containerRef);
  const [isPlaying, setIsPlaying] = useState(true);
  const lastInteractionRef = useRef<number>(0);
  const [isMobileRemoteOpen, setIsMobileRemoteOpen] = useState(false);
  const [showNowPlaying, setShowNowPlaying] = useState(() => loadNowPlayingPreference());
  const [showChannelInfo, setShowChannelInfo] = useState(true);

  const isIOS = useIOSDetection();
  const [hasIOSUserInteracted, setHasIOSUserInteracted] = useState(false);
  const iosInteractionTimeoutRef = useRef<number>();

  const { handleMessage, syncMuteState, refreshChannel, playerReadyRef } = usePlayerControls(iframeRef, isMuted);

  useWakeLock();

  useEffect(() => {
    const loadSchedule = async () => {
      try {
        const data = await fetchChannelSchedule(channel.strimmId);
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
  }, [channel.strimmId]);

  useEffect(() => {
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [handleMessage]);

  useEffect(() => {
    if (playerReadyRef.current) {
      syncMuteState();
    }
  }, [isMuted, syncMuteState]);

  useEffect(() => {
    setHasIOSUserInteracted(false);
    if (iosInteractionTimeoutRef.current) {
      clearTimeout(iosInteractionTimeoutRef.current);
    }
  }, [channel.id]);

  const handleIOSInteraction = () => {
    if (isIOS && !hasIOSUserInteracted) {
      if (iosInteractionTimeoutRef.current) {
        clearTimeout(iosInteractionTimeoutRef.current);
      }

      iosInteractionTimeoutRef.current = window.setTimeout(() => {
        setHasIOSUserInteracted(true);
      }, 3000);
    }
  };

  useEffect(() => {
    return () => {
      if (iosInteractionTimeoutRef.current) {
        clearTimeout(iosInteractionTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    saveNowPlayingPreference(showNowPlaying);
  }, [showNowPlaying]);

  const showControlsTemporarily = () => {
    setShowControls(true);
    lastInteractionRef.current = Date.now();

    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }

    // Hide controls automatically in fullscreen mode after 3 seconds
    controlsTimeoutRef.current = window.setTimeout(() => {
      if (isFullscreen && Date.now() - lastInteractionRef.current >= 3000) {
        setShowControls(false);
      }
    }, 3000);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleNext = () => {
    onNext();
  };

  const handlePrevious = () => {
    onPrevious();
  };

  const iframeUrl = `${channel.embedUrl}&forceUnmutedAutoplay=${!isMuted}`;
  const isHomeChannel = channel.id === channels[0].id;

  // Get today and tomorrow dates for filtering the schedule
  const getTodayAndTomorrow = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return { today, tomorrow };
  };

  // Filter schedule to only show today's remaining shows until midnight
  const filterTodayShows = () => {
    if (!schedule?.upcomingShows?.length) return [];
    
    const { today, tomorrow } = getTodayAndTomorrow();
    const midnight = new Date(tomorrow);
    
    return schedule.upcomingShows.filter((show: any) => {
      const showTime = new Date(show.startTime);
      return showTime >= new Date() && showTime < midnight;
    });
  };

  const todayUpcomingShows = filterTodayShows();

  // Determine if we're on mobile
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div className="h-full flex flex-col">
      <Helmet>
        {isHomeChannel ? (
          <>
            <title>Nanach.TV - נ נח טיוי | הטלוויזיה של רבינו</title>
            <meta name="title" content="Nanach.TV - נ נח טיוי | הטלוויזיה של רבינו" />
            <meta name="description" content="טלוויזיה רב ערוצית עם ערוצי מוזיקה, רדיו ברסלב, רוק רבינו ועוד. הטלוויזיה של רבינו הקדוש - רבי נ נח נחמ נחמן מאומן" />
            
            <meta property="og:type" content="website" />
            <meta property="og:url" content={window.location.href} />
            <meta property="og:title" content="Nanach.TV - נ נח טיוי | הטלוויזיה של רבינו" />
            <meta property="og:description" content="טלוויזיה רב ערוצית עם ערוצי מוזיקה, רדיו ברסלב, רוק רבינו ועוד. הטלוויזיה של רבינו הקדוש - רבי נ נח נחמ נחמן מאומן" />
            <meta property="og:image" content="https://rabenubook.com/wp-content/uploads/2024/10/512.png" />

            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={window.location.href} />
            <meta property="twitter:title" content="Nanach.TV - נ נח טיוי | הטלוויזיה של רבינו" />
            <meta property="twitter:description" content="טלוויזיה רב ערוצית עם ערוצי מוזיקה, רדיו ברסלב, רוק רבינו ועוד. הטלוויזיה של רבינו הקדוש - רבי נ נח נחמ נחמן מאומן" />
            <meta property="twitter:image" content="https://rabenubook.com/wp-content/uploads/2024/10/512.png" />
          </>
        ) : (
          <>
            <title>{`${channel.name} | Nanach.TV - נ נח טיוי`}</title>
            <meta name="title" content={`${channel.name} | Nanach.TV - נ נח טיוי`} />
            <meta name="description" content={`צפו ב${channel.name}, ${channel.description}.\n\nהטלוויזיה של רבינו הקדוש - רבי נ נח נחמ נחמן מאומן`} />
            
            <meta property="og:type" content="website" />
            <meta property="og:url" content={window.location.href} />
            <meta property="og:title" content={`${channel.name} | Nanach.TV - נ נח טיוי`} />
            <meta property="og:description" content={`צפו ב${channel.name}, ${channel.description}.\n\nהטלוויזיה של רבינו הקדוש - רבי נ נח נחמ נחמן מאומן`} />
            <meta property="og:image" content={channel.logo} />

            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={window.location.href} />
            <meta property="twitter:title" content={`${channel.name} | Nanach.TV - נ נח טיוי`} />
            <meta property="twitter:description" content={`צפו ב${channel.name}, ${channel.description}.\n\nהטלוויזיה של רבינו הקדוש - רבי נ נח נחמ נחמן מאומן`} />
            <meta property="twitter:image" content={channel.logo} />
          </>
        )}
      </Helmet>

      <div className="flex-1 relative mt-14">
        {!isFullscreen && (
          <div className="fixed top-20 left-4 right-4 z-[40] lg:hidden">
            {showChannelInfo ? (
              <div className="bg-gradient-to-r from-indigo-900/30 via-purple-900/30 to-blue-900/30 backdrop-blur-sm rounded-xl p-3 border border-white/5">
                <div className="flex items-center gap-3">
                  <img
                    src={channel.logo}
                    alt={channel.name}
                    className="w-12 h-12 rounded-full object-cover shadow-lg"
                    loading="lazy"
                  />
                  <div className="flex-1">
                    <h2 className="font-bold text-lg">{channel.name}</h2>
                    <p className="text-sm text-gray-300">{channel.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowChannelInfo(false)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    aria-label="הסתר פרטי ערוץ"
                  >
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowChannelInfo(true)}
                  className="bg-gradient-to-r from-indigo-900/40 to-purple-900/40 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-2 transition-all border border-white/5"
                >
                  <ChevronDown className="h-4 w-4 text-blue-400" />
                  <span className="text-sm">הצג פרטי ערוץ</span>
                </button>
              </div>
            )}
          </div>
        )}

        <div className={`absolute inset-0 ${isFullscreen ? '' : 'pb-24 lg:pb-0'}`}>
          <div className="h-full flex items-center px-0 md:px-4">
            <div className="w-full max-w-5xl mx-auto">
              <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                <div 
                  ref={containerRef} 
                  className={`absolute inset-0 overflow-hidden rounded-none md:rounded-xl ${
                    isFullscreen ? 'flex items-center justify-center bg-black' : ''
                  }`}
                  onMouseMove={showControlsTemporarily}
                  onTouchStart={showControlsTemporarily}
                >
                  <div 
                    className={`relative w-full h-full ${
                      isFullscreen ? 'max-w-[177.78vh] max-h-screen mx-auto' : ''
                    }`}
                  >
                    <iframe
                      ref={iframeRef}
                      id="strimm-iframe"
                      allow="autoplay; background-playback"
                      allowFullScreen
                      className={`absolute top-[-38px] left-0 w-full h-[calc(100%+38px)] ${
                        isFullscreen ? 'object-contain' : ''
                      }`}
                      style={{
                        border: 'none',
                        margin: 0,
                        padding: 0,
                        pointerEvents: (isIOS && !hasIOSUserInteracted) ? 'auto' : 'none'
                      }}
                      src={iframeUrl}
                      loading="eager"
                    />
                  </div>

                  <div
                    className="absolute inset-0 z-10 pointer-events-none"
                    onMouseMove={showControlsTemporarily}
                    onTouchStart={(e) => {
                      showControlsTemporarily();
                      handleIOSInteraction();
                    }}
                    onClick={handleIOSInteraction}
                  />

                  {isMuted && !isIOS && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none">
                      <button
                        type="button"
                        onClick={toggleMute}
                        className="bg-black/70 backdrop-blur-sm rounded-full px-6 py-3 hover:bg-black/80 transition-colors group flex items-center gap-3 pointer-events-auto border border-white/10"
                      >
                        <VolumeX className="h-6 w-6 text-white" />
                        <span className="text-base text-white font-medium">הפעל שמע</span>
                      </button>
                    </div>
                  )}

                  <div
                    className={`absolute inset-0 z-20 pointer-events-none ${
                      !showControls && isFullscreen ? 'opacity-0' : 'opacity-100'
                    } transition-opacity duration-150 ease-in-out`}
                  >
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 mt-4">
                      <div className="bg-black/60 backdrop-blur-sm rounded-full px-3 py-1 border border-white/5">
                        <h2 className="text-sm font-bold text-white whitespace-nowrap">{channel.name}</h2>
                      </div>
                    </div>

                    <div className="absolute bottom-[20px] right-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-black/80 backdrop-blur-none rounded-full border border-white/20 flex items-center">
                          <button
                            type="button"
                            onClick={toggleFullscreen}
                            className={`${isFullscreen ? 'p-3' : 'p-2.5'} hover:bg-blue-900/40 text-white transition-colors shadow-lg ${isIOS ? 'rounded-full' : 'rounded-r-full'}`}
                            data-tooltip="מסך מלא"
                          >
                            <Maximize2 className={`${isFullscreen ? 'h-6 w-6' : 'h-5 w-5'}`} />
                          </button>
                          {!isIOS && (
                            <>
                              <div className="w-px h-5 bg-white/20" />
                              <button
                                type="button"
                                onClick={toggleMute}
                                className={`${isFullscreen ? 'p-3' : 'p-2.5'} hover:bg-blue-900/40 text-white transition-colors shadow-lg rounded-l-full`}
                                data-tooltip={isMuted ? 'הפעל שמע' : 'השתק'}
                              >
                                {isMuted ? (
                                  <VolumeX className={`${isFullscreen ? 'h-6 w-6' : 'h-5 w-5'}`} />
                                ) : (
                                  <Volume2 className={`${isFullscreen ? 'h-6 w-6' : 'h-5 w-5'}`} />
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="absolute bottom-[20px] left-1/2 -translate-x-1/2">
                      <div className="flex items-center">
                        <div className="bg-black/80 backdrop-blur-none rounded-full border border-white/20 flex items-center">
                          <button
                            type="button"
                            onClick={handleNext}
                            className={`${isFullscreen ? 'p-3' : 'p-2.5'} hover:bg-blue-900/40 text-white transition-colors shadow-lg rounded-r-full`}
                            data-tooltip="האפיק הבא"
                          >
                            <ArrowUp className={`${isFullscreen ? 'h-6 w-6' : 'h-5 w-5'}`} />
                          </button>
                          <div className="w-px h-5 bg-white/20" />
                          <button
                            type="button"
                            onClick={() => setShowSchedule(!showSchedule)}
                            className={`${isFullscreen ? 'p-3' : 'p-2.5'} hover:bg-blue-900/40 text-white transition-colors shadow-lg`}
                            data-tooltip="לוח שידורים"
                          >
                            <MessageSquare className={`${isFullscreen ? 'h-6 w-6' : 'h-5 w-5'}`} />
                          </button>
                          <div className="w-px h-5 bg-white/20" />
                          <button
                            type="button"
                            onClick={refreshChannel}
                            className={`${isFullscreen ? 'p-3' : 'p-2.5'} hover:bg-blue-900/40 text-white transition-colors shadow-lg`}
                            data-tooltip="רענן שידור"
                          >
                            <RefreshCw className={`${isFullscreen ? 'h-6 w-6' : 'h-5 w-5'}`} />
                          </button>
                          <div className="w-px h-5 bg-white/20" />
                          <button
                            type="button"
                            onClick={handlePrevious}
                            className={`${isFullscreen ? 'p-3' : 'p-2.5'} hover:bg-blue-900/40 text-white transition-colors shadow-lg rounded-l-full`}
                            data-tooltip="האפיק הקודם"
                          >
                            <ArrowDown className={`${isFullscreen ? 'h-6 w-6' : 'h-5 w-5'}`} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {showSchedule && (
                    <>
                      <div 
                        className="fixed inset-0 z-[999]" 
                        onClick={() => setShowSchedule(false)}
                      />
                      {isFullscreen ? (
                        // Fullscreen schedule display - at the bottom with 15% margin from edges
                        <div 
                          className="absolute inset-x-0 bottom-0 z-[1000] mx-[15%] mb-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="w-full bg-gradient-to-br from-blue-950/80 via-indigo-950/80 to-purple-950/80 backdrop-blur-sm rounded-t-xl border border-white/10 overflow-hidden shadow-2xl">
                            <div className="p-3 border-b border-white/10 bg-black/20 flex items-center justify-center sticky top-0 z-10">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-blue-400" />
                                <h2 className="text-lg font-bold text-center bg-gradient-to-r from-blue-300 to-indigo-300 bg-clip-text text-transparent">לוח שידורים</h2>
                              </div>
                              <button
                                type="button"
                                onClick={() => setShowSchedule(false)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors absolute right-2"
                              >
                                <X className="h-5 w-5" />
                              </button>
                            </div>

                            <div className="overflow-y-auto" style={{ maxHeight: '60vh' }}>
                              <div className="p-4">
                                {schedule?.currentShow && (
                                  <div className="bg-gradient-to-r from-blue-600/30 to-indigo-600/30 rounded-lg p-3 mb-4 border border-blue-500/20">
                                    <h3 className="text-base font-bold mb-2 flex items-center gap-2">
                                      <Clock className="h-5 w-5 text-blue-400" />
                                      <span className="bg-gradient-to-r from-blue-300 to-indigo-300 bg-clip-text text-transparent">משודר כעת</span>
                                    </h3>
                                    <div className="space-y-2">
                                      <p className="font-bold text-lg">{schedule.currentShow.title}</p>
                                      <p className="text-base text-gray-300">{schedule.currentShow.description}</p>
                                      <p className="text-sm text-blue-400">
                                        {formatTime(schedule.currentShow.startTime)} - {formatTime(schedule.currentShow.endTime)}
                                      </p>
                                    </div>
                                  </div>
                                )}

                                {todayUpcomingShows?.length > 0 && (
                                  <div>
                                    <h3 className="text-base font-bold mb-3 bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">בהמשך היום (עד חצות)</h3>
                                    <div className="space-y-3">
                                      {todayUpcomingShows.map((show: any, index: number) => (
                                        <div key={index} className="bg-gradient-to-r from-white/10 to-white/5 rounded-lg p-3 border border-white/5">
                                          <p className="font-bold text-base">{show.title}</p>
                                          <p className="text-sm text-gray-300">{show.description}</p>
                                          <p className="text-sm text-gray-400 mt-1">
                                            {formatTime(show.startTime)} - {formatTime(show.endTime)}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : isMobile ? (
                        // Mobile non-fullscreen schedule display - outside the player area
                        <div className="fixed bottom-16 left-0 right-0 z-[80]">
                          <div className="bg-gradient-to-br from-blue-950/90 via-indigo-950/90 to-purple-950/90 backdrop-blur-sm border-t border-white/10 shadow-2xl">
                            <div className="p-3 border-b border-white/10 bg-black/20 flex items-center justify-center sticky top-0 z-10">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-blue-400" />
                                <h2 className="text-base font-bold text-center bg-gradient-to-r from-blue-300 to-indigo-300 bg-clip-text text-transparent">לוח שידורים</h2>
                              </div>
                              <button
                                type="button"
                                onClick={() => setShowSchedule(false)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors absolute right-2"
                              >
                                <X className="h-5 w-5" />
                              </button>
                            </div>

                            <div className="overflow-y-auto max-h-[40vh]">
                              <div className="p-3">
                                {schedule?.currentShow && (
                                  <div className="bg-gradient-to-r from-blue-600/30 to-indigo-600/30 rounded-lg p-3 mb-3 border border-blue-500/20">
                                    <h3 className="text-sm font-bold mb-2 flex items-center gap-2">
                                      <Clock className="h-4 w-4 text-blue-400" />
                                      <span className="bg-gradient-to-r from-blue-300 to-indigo-300 bg-clip-text text-transparent">משודר כעת</span>
                                    </h3>
                                    <div className="space-y-1">
                                      <p className="font-bold text-sm">{schedule.currentShow.title}</p>
                                      <p className="text-xs text-gray-300">{schedule.currentShow.description}</p>
                                      <p className="text-xs text-blue-400">
                                        {formatTime(schedule.currentShow.startTime)} - {formatTime(schedule.currentShow.endTime)}
                                      </p>
                                    </div>
                                  </div>
                                )}

                                {todayUpcomingShows?.length > 0 && (
                                  <div>
                                    <h3 className="text-sm font-bold mb-2 bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">בהמשך היום (עד חצות)</h3>
                                    <div className="space-y-2">
                                      {todayUpcomingShows.map((show: any, index: number) => (
                                        <div key={index} className="bg-gradient-to-r from-white/10 to-white/5 rounded-lg p-2 border border-white/5">
                                          <p className="font-bold text-xs">{show.title}</p>
                                          <p className="text-xs text-gray-300">{show.description}</p>
                                          <p className="text-xs text-gray-400 mt-0.5">
                                            {formatTime(show.startTime)} - {formatTime(show.endTime)}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        // Desktop non-fullscreen schedule display - inside the player area
                        <div 
                          className="absolute inset-0 z-[1000] flex items-end"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="w-full bg-gradient-to-br from-blue-950/80 via-indigo-950/80 to-purple-950/80 backdrop-blur-sm rounded-t-xl border border-white/10 overflow-hidden shadow-2xl">
                            <div className="p-3 border-b border-white/10 bg-black/20 flex items-center justify-center sticky top-0 z-10">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-blue-400" />
                                <h2 className="text-lg font-bold text-center bg-gradient-to-r from-blue-300 to-indigo-300 bg-clip-text text-transparent">לוח שידורים</h2>
                              </div>
                              <button
                                type="button"
                                onClick={() => setShowSchedule(false)}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors absolute right-2"
                              >
                                <X className="h-5 w-5" />
                              </button>
                            </div>

                            <div className="overflow-y-auto" style={{ maxHeight: '35vh' }}>
                              <div className="p-4">
                                {schedule?.currentShow && (
                                  <div className="bg-gradient-to-r from-blue-600/30 to-indigo-600/30 rounded-lg p-3 mb-4 border border-blue-500/20">
                                    <h3 className="text-base font-bold mb-2 flex items-center gap-2">
                                      <Clock className="h-5 w-5 text-blue-400" />
                                      <span className="bg-gradient-to-r from-blue-300 to-indigo-300 bg-clip-text text-transparent">משודר כעת</span>
                                    </h3>
                                    <div className="space-y-2">
                                      <p className="font-bold text-lg">{schedule.currentShow.title}</p>
                                      <p className="text-base text-gray-300">{schedule.currentShow.description}</p>
                                      <p className="text-sm text-blue-400">
                                        {formatTime(schedule.currentShow.startTime)} - {formatTime(schedule.currentShow.endTime)}
                                      </p>
                                    </div>
                                  </div>
                                )}

                                {todayUpcomingShows?.length > 0 && (
                                  <div>
                                    <h3 className="text-base font-bold mb-3 bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">בהמשך היום (עד חצות)</h3>
                                    <div className="space-y-3">
                                      {todayUpcomingShows.map((show: any, index: number) => (
                                        <div key={index} className="bg-gradient-to-r from-white/10 to-white/5 rounded-lg p-3 border border-white/5">
                                          <p className="font-bold text-base">{show.title}</p>
                                          <p className="text-sm text-gray-300">{show.description}</p>
                                          <p className="text-sm text-gray-400 mt-1">
                                            {formatTime(show.startTime)} - {formatTime(show.endTime)}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!isFullscreen && (
        <>
          {showNowPlaying ? (
            <div className="fixed bottom-16 left-4 right-4 z-[69] lg:hidden">
              <div className="bg-gradient-to-r from-blue-900/40 via-blue-800/40 to-blue-700/40 backdrop-blur-sm rounded-xl p-4 border border-blue-500/10">
                <div
                  className="flex items-center justify-between text-blue-400 mb-2 cursor-pointer hover:bg-white/5 -mx-4 -mt-4 px-4 pt-4 pb-2 rounded-t-xl transition-colors"
                  onClick={() => setShowNowPlaying(false)}
                >
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm font-medium">משודר כעת</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </div>
                {schedule?.currentShow && (
                  <div className="space-y-2">
                    <p className="font-bold text-sm">{schedule.currentShow.title}</p>
                    <p className="text-xs text-gray-300 line-clamp-2 overflow-hidden">
                      {schedule.currentShow.description}
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatTime(schedule.currentShow.startTime)} - {formatTime(schedule.currentShow.endTime)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowNowPlaying(true)}
              className="fixed bottom-16 left-4 z-[69] lg:hidden bg-gradient-to-r from-blue-900/50 to-blue-800/50 backdrop-blur-sm p-2 rounded-full shadow-lg border border-blue-500/10 flex items-center gap-2"
            >
              <ChevronUp className="h-4 w-4 text-blue-400" />
              <span className="text-sm">משודר כעת</span>
            </button>
          )}
        </>
      )}

      <div className="fixed bottom-0 z-[60] lg:hidden w-full">
        <div className="flex items-center justify-between px-4 py-2">
          <button
            type="button"
            onClick={() => setIsMobileRemoteOpen(true)}
            className="bg-black/80 backdrop-blur-sm p-2 rounded-full flex items-center gap-1.5 hover:bg-black/90 transition-all border border-white/10"
          >
            <Radio className="h-5 w-5" />
            <span className="text-sm font-medium">שלט רחוק</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: channel.name,
                  text: `צפו ב${channel.name} בננח.טיוי`,
                  url: window.location.href
                });
              }
            }}
            className="bg-blue-600/70 backdrop-blur-sm px-2.5 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-blue-600/80 active:bg-blue-600/90 transition-all shadow-lg border border-white/10"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="text-xs">מצווה לשתף</span>
          </button>
        </div>
      </div>

      <RemoteControl
        channels={channels}
        currentChannel={channel}
        onChannelSelect={(index) => {
          const event = new CustomEvent('channelSelect', { detail: index });
          window.dispatchEvent(event);
        }}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onRefresh={refreshChannel}
        onShare={() => {
          if (navigator.share) {
            navigator.share({
              title: channel.name,
              text: `צפו ב${channel.name} בננח.טיוי`,
              url: window.location.href
            });
          }
        }}
        isPlaying={isPlaying}
        onTogglePlay={() => {}}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onSeekForward={() => {}}
        onSeekBackward={() => {}}
        isMobileRemoteOpen={isMobileRemoteOpen}
        setIsMobileRemoteOpen={setIsMobileRemoteOpen}
      />
    </div>
  );
};

export default ChannelPlayer;