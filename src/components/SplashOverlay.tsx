import React, { useEffect, useState } from 'react';

export const SplashOverlay: React.FC = () => {
  const [phase, setPhase] = useState<'visible' | 'hiding' | 'gone'>(() => {
    return sessionStorage.getItem('iqqa_splash_shown') ? 'gone' : 'visible';
  });

  useEffect(() => {
    if (phase === 'gone') return;
    sessionStorage.setItem('iqqa_splash_shown', '1');
    const hideTimer = window.setTimeout(() => setPhase('hiding'), 1100);
    const goneTimer = window.setTimeout(() => setPhase('gone'), 1500);
    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(goneTimer);
    };
  }, [phase]);

  if (phase === 'gone') return null;

  return (
    <div
      className={`splash-overlay ${phase === 'hiding' ? 'hiding' : ''}`}
      onClick={() => setPhase('gone')}
    >
      <div className="splash-logo-wrap">
        <img src="/assets/images/iqqa_logo_2.png" alt="IQQA" />
      </div>
      <div className="splash-bar" />
      <div className="splash-subtitle">Shopping Made Smarter • 10-min delivery</div>
    </div>
  );
};
