import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export function ConstructionModal() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const lastShown = localStorage.getItem('constructionModalLastShown');
    const today = new Date().toDateString();

    if (lastShown !== today) {
      setIsVisible(true);
    }
  }, []);

  const handleClose = () => {
    const today = new Date().toDateString();
    localStorage.setItem('constructionModalLastShown', today);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-2xl shadow-2xl max-w-md w-full border border-blue-500/30 overflow-hidden animate-slideIn">
        <div className="relative">
          <button
            onClick={handleClose}
            className="absolute top-4 left-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-sm"
            aria-label="סגור"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          <div className="relative h-48 bg-gradient-to-b from-blue-600/20 to-transparent">
            <img
              src="/kolbo-696cbccbb60b1dee86a7785f_1.png"
              alt="אתר בבניה"
              className="w-full h-full object-cover opacity-60"
            />
          </div>

          <div className="p-6 text-center space-y-4">
            <h2 className="text-2xl font-bold text-white mb-2">
              האתר בבניה
            </h2>

            <div className="space-y-3 text-blue-100">
              <p className="text-lg">
                שימו לב: האתר כרגע לא פועל באופן מיטבי במכשירי iPhone
              </p>

              <p className="text-sm opacity-90">
                אנחנו עובדים על שיפורים והוספת תכונות חדשות.
                מוזמנים לחזור ולבדוק את ההתקדמות שלנו בתקופה הקרובה!
              </p>

              <div className="pt-4 pb-2 border-t border-blue-500/30">
                <p className="text-xs opacity-75">
                  אנחנו משתמשים בעוגיות (cookies) לשיפור חווית המשתמש באתר
                </p>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="w-full py-3 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              הבנתי, תודה!
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideIn {
          from {
            transform: translateY(-20px) scale(0.95);
            opacity: 0;
          }
          to {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-slideIn {
          animation: slideIn 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
