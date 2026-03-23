import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-[70] pointer-events-none">
      <div className="px-4 py-1">
        <div className="flex items-center justify-center">
          <a
            href="http://Rabenubook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:opacity-80 transition-opacity bg-black/50 backdrop-blur-sm rounded-full px-3 py-0.5 pointer-events-auto shadow-2xl"
          >
            <img
              src="https://rabenubook.com/wp-content/uploads/2023/08/cropped-rabenubook_logo-1.png"
              alt="רבינובוק"
              className="h-5"
            />
            <p className="text-xs text-white">
              כנסו לרבינובוק
            </p>
          </a>
        </div>
      </div>
    </footer>
  );
};