import React from 'react';
import { Menu } from 'lucide-react';
import { Channel } from '../types';
import { Link } from 'react-router-dom';

interface HeaderProps {
  onMenuClick: () => void;
  currentChannel: Channel;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick, currentChannel }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="px-4 py-2">
        <div className="flex items-center justify-between gap-4">
          {/* Logo, Title and Menu */}
          <div className="flex-1 flex items-center gap-2 bg-gradient-to-r from-indigo-900/30 via-purple-900/30 to-blue-900/30 backdrop-blur-sm rounded-full px-4 py-1 border border-white/5">
            <button
              type="button"
              onClick={onMenuClick}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
              aria-label="תפריט"
            >
              <Menu className="h-6 w-6" />
            </button>
            {/* הגדלת הלוגו */}
            <Link to="/">
              <img
                src="https://rabenubook.com/wp-content/uploads/2024/10/strimm.png"
                alt="Nanach.TV"
                className="h-10 w-10 object-contain"
              />
            </Link>
            <div className="text-right">
              <h1 className="text-white text-lg font-bold">
                Nanach.TV - נ נח טיוי
              </h1>
              <p className="text-sm text-gray-300">טלויזיה ורדיו ברסלב</p>
            </div>
          </div>

          {/* Channel Title (Desktop Only) */}
          <div className="hidden lg:flex flex-1 items-center justify-center">
            <div className="bg-gradient-to-r from-indigo-900/30 via-purple-900/30 to-blue-900/30 backdrop-blur-sm rounded-full px-4 py-1 border border-white/5">
              <h2 className="text-lg font-bold text-white">{currentChannel.name}</h2>
              <p className="text-sm text-gray-300">{currentChannel.description}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}