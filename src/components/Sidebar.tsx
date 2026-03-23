import React, { useState } from 'react';
import { MessageCircle, Mail, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-[70]"
          onClick={onClose}
        />
      )}
      
      <div
        className={`fixed inset-y-0 right-0 w-80 bg-gradient-to-br from-black/40 to-black/60 backdrop-blur-sm text-white transform ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } transition-transform duration-300 ease-in-out z-[80] overflow-y-auto border-l border-white/10`}
      >
        <div className="p-6">
          <div className="flex flex-col items-center mb-8">
            <img
              src="https://rabenubook.com/wp-content/uploads/2024/10/strimm.png"
              alt="Nanach.TV"
              className="w-24 h-24 object-contain mb-4"
            />
            <h2 className="text-2xl font-bold">תפריט ראשי</h2>
          </div>
          
          <div className="space-y-6">
            <p className="text-lg text-right leading-relaxed">
              ננח טיוי מביא לכם את כל פלא היצירה והאמנות סביב רבינו הקדוש - רבי נ נח נחמ נחמן מאומן, ואת ההפצה האדירה
            </p>

            <div className="space-y-4">
              <h3 className="text-xl font-bold mb-2">צרו קשר</h3>
              
              <a
                href="mailto:Nanach.tv@gmail.com"
                className="flex items-center gap-2 text-blue-400 hover:text-blue-300"
              >
                <Mail className="h-5 w-5" />
                Nanach.tv@gmail.com
              </a>

              <a
                href="whatsapp://send?phone=972505941595"
                className="flex items-center gap-2 text-green-400 hover:text-green-300"
              >
                <MessageCircle className="h-5 w-5" />
                WhatsApp
              </a>
            </div>

            <Link
              to="/about"
              onClick={() => {
                onClose();
                // Store the current path and mute state
                localStorage.setItem('previousPath', location.pathname);
                localStorage.setItem('previousMuteState', localStorage.getItem('isMuted') || 'true');
              }}
              className="block text-lg text-center py-2 px-4 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              אודות
            </Link>

            <div className="mt-8 pt-4 border-t border-white/10 text-center">
              <p className="text-sm text-gray-400">גרסה 1.48.158</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};