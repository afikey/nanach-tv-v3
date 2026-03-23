import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { channels } from './data/channels';
import ChannelPlayer from './components/ChannelPlayer';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { About } from './pages/About';
import { ScheduleProvider } from './context/ScheduleContext';
import { MuteProvider } from './context/MuteContext';
import { useWakeLock } from './hooks/useWakeLock';
import { HelmetProvider } from 'react-helmet-async';
import { ConstructionModal } from './components/ConstructionModal';

function AppContent() {
  const [currentChannelIndex, setCurrentChannelIndex] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // מניעת כיבוי מסך
  useWakeLock();

  // עדכון האינדקס הנוכחי בהתאם לנתיב
  useEffect(() => {
    const index = channels.findIndex(channel => channel.path === location.pathname);
    if (index !== -1) {
      setCurrentChannelIndex(index);
    }
  }, [location.pathname]);

  const handleNext = () => {
    const nextIndex = (currentChannelIndex + 1) % channels.length;
    setCurrentChannelIndex(nextIndex);
    navigate(channels[nextIndex].path);
  };

  const handlePrevious = () => {
    const prevIndex = (currentChannelIndex - 1 + channels.length) % channels.length;
    setCurrentChannelIndex(prevIndex);
    navigate(channels[prevIndex].path);
  };

  return (
    <div className="h-screen flex flex-col relative overflow-hidden" dir="rtl">
      <ConstructionModal />

      <Header
        onMenuClick={() => setIsSidebarOpen(true)}
        currentChannel={channels[currentChannelIndex]}
      />

      <Routes>
        {channels.map((channel, index) => (
          <Route
            key={channel.id}
            path={channel.path}
            element={
              <main className="flex-1 relative">
                <ChannelPlayer
                  channel={channel}
                  onNext={handleNext}
                  onPrevious={handlePrevious}
                />
              </main>
            }
          />
        ))}
        
        <Route path="/about" element={<About />} />
        <Route path="/" element={<Navigate to={channels[0].path} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
      
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
    </div>
  );
}

function App() {
  return (
    <Router>
      <HelmetProvider>
        <MuteProvider>
          <ScheduleProvider>
            <AppContent />
          </ScheduleProvider>
        </MuteProvider>
      </HelmetProvider>
    </Router>
  );
}

export default App;