import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Tv, Heart, Globe, Music } from 'lucide-react';
import { channels } from '../data/channels';

export const About: React.FC = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    // Get the stored path and mute state
    const previousPath = localStorage.getItem('previousPath') || '/';
    const previousMuteState = localStorage.getItem('previousMuteState');

    // Navigate back to the previous path
    navigate(previousPath, {
      replace: true
    });

    // Restore the previous mute state if it exists
    if (previousMuteState !== null) {
      localStorage.setItem('isMuted', previousMuteState);
    }
  };

  return (
    <main className="min-h-screen py-20 px-4 md:px-8 max-w-4xl mx-auto overflow-y-auto z-[90]">
      <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[85]" />
      
      <button
        onClick={handleBack}
        className="fixed top-28 right-4 z-[100] bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full transition-colors shadow-lg md:px-4 md:py-2 md:rounded-lg"
      >
        <ArrowRight className="h-5 w-5 md:hidden" />
        <span className="hidden md:inline">חזרה לשידור</span>
      </button>

      <div className="space-y-12 pb-24 relative z-[90]">
        <section className="text-center">
          <h1 className="text-4xl font-bold mb-4">אודות ננח טיוי</h1>
          <p className="text-xl text-gray-300">
            הטלוויזיה של רבינו הקדוש - רבי נ נח נחמ נחמן מאומן
          </p>
        </section>

        <section className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Tv className="h-6 w-6 text-blue-400" />
            המטרה שלנו
          </h2>
          <p className="text-lg leading-relaxed">
            ננח טיוי נוסד במטרה להביא את אור רבינו הקדוש לכל בית בישראל דרך מדיה דיגיטלית איכותית ומקצועית. אנחנו מאמינים שדרך הצפייה בתכנים מגוונים, כל אחד יכול למצוא את הדרך שלו להתחבר לאור הגדול של רבינו.
          </p>
        </section>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-400" />
              הערכים שלנו
            </h3>
            <ul className="space-y-2 text-gray-300">
              <li>• אהבת ישראל ללא תנאי</li>
              <li>• הפצת אור רבינו בדרכי נועם</li>
              <li>• שמחה והתחדשות תמידית</li>
              <li>• איכות ומקצועיות ללא פשרות</li>
            </ul>
          </div>

          <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Globe className="h-5 w-5 text-green-400" />
              ההפצה שלנו
            </h3>
            <ul className="space-y-2 text-gray-300">
              <li>• שידורים חיים מאומן</li>
              <li>• תכנים מקוריים ואיכותיים</li>
              <li>• מוזיקה מגוונת ומשמחת</li>
            </ul>
          </div>
        </div>

        <section className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Music className="h-6 w-6 text-purple-400" />
            התכנים שלנו
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xl font-bold mb-3">ערוצי השידור</h3>
              <ul className="space-y-2 text-gray-300">
                {channels.map(channel => (
                  <li key={channel.id}>• {channel.name}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-4">
              <p className="text-gray-300">
                כל הערוצים שלנו מציעים תוכן איכותי ומגוון, המותאם לכל המשפחה. אנו מקפידים על סטנדרטים גבוהים של הפקה ועריכה, כדי להביא את המסר של רבינו בצורה הטובה ביותר.
              </p>
              <p className="text-gray-300">
                התכנים מתעדכנים באופן שוטף ומביאים את החדשות האחרונות מעולם ברסלב והפצת אור רבינו בעולם.
              </p>
            </div>
          </div>
        </section>

        <section className="text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">זכויות יוצרים</h2>
            <p className="text-center max-w-2xl mx-auto">
              פעילות האפליקציה והאתר נ נח טיוי מוגנים בזכויות יוצרים על ידי שימוש במערכת סטרימינג אשר מפעילה את הסרטונים באמצעות הרשתות החברתיות, וכשכל התנאים מעוגנים בחוזה עסקי מולן. סרטון שמוצג כאן דינו כדין סרטון שהוצג ברשתות החברתיות עצמן כדוגמאת יוטיוב, על כל המשתמע מכך.
            </p>
            <p className="text-center">
              Copyright<br />
              The activity of the app and the website protected by international copyright rules, by the use of a streaming system that activates the videos via social networks, and when all the conditions are enshrined in a business contract with them. A video shown here is legally a video that was shown on the social networks themselves, such as YouTube, with all that that implies.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold">מוקדש לעילוי נשמת:</h2>
            <div className="space-y-2">
              <p>ליאור (שי) צפריר בן בן-ציון אליהו הכהן שפעל ודחף למען הקמת האתר והאפליקציה.</p>
              <p>ישראל פינטו ז''ל</p>
              <p>שהיה מראשוני התומכים להקמה.</p>
              <p>שגיא יוסף (ג'מילי) בן שלום</p>
              <p>המפיץ הקדוש</p>
              <p>אדם אסא בנימין בן יעקב</p>
              <p>דוד כהן בן יהודית</p>
              <p>מורן בת שרה</p>
              <p>אלון חיים בן עפרה</p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold">להצלחה ולרפואת:</h2>
            <p>מרגלית בת פני, זמיר בן שמחה, שושנה בת חנה.</p>
          </div>

          <div className="space-y-4">
            <p>מעוניינים להוסיף את יקירכם,</p>
            <p>ולזכות אותם בזכויות אדירות?</p>
            <p>פנו אלינו בוואצפ/הודעות: 050-594-1595 (ישראל)</p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold">קרדיטים:</h2>
            <div className="space-y-2">
              <p>ניהול, תכנות והעלאת תוכן:</p>
              <p>צוות סופר ☝️ נ נח</p>
              <p>טבריה</p>
            </div>
          </div>

          <div className="space-y-2">
            <p>♫</p>
            <p>אשרינו שזכינו להתקרב לרבינו ולסבא</p>
            <p>נ נח נחמ נחמן מאומן</p>
            <p>♫</p>
          </div>
        </section>
      </div>
    </main>
  );
};