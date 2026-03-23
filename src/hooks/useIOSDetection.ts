import { useState, useEffect } from 'react';

export function useIOSDetection() {
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const checkIOS = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const platform = navigator.platform.toLowerCase();

      const isIOSDevice =
        /ipad|iphone|ipod/.test(userAgent) ||
        (platform === 'macintel' && navigator.maxTouchPoints > 1);

      setIsIOS(isIOSDevice);
    };

    checkIOS();
  }, []);

  return isIOS;
}
