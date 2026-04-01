import React, { useEffect, useState } from 'react';

const Bird: React.FC<{ delay: string; duration: string; top: string }> = ({ delay, duration, top }) => (
  <div className="bird-container" style={{
    position: 'absolute',
    top,
    left: '-100px',
    animation: `fly ${duration} linear infinite`,
    animationDelay: delay,
    zIndex: 1
  }}>
    {/* Birds 2.0: Larger, Swooping Design, currentColor for Theme Visibility */}
    <svg width="35" height="25" viewBox="0 0 20 15" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path 
        className="bird-wing" 
        d="M2 5C6 1 10 1 10 8C10 1 14 1 18 5C14 8 10 13 10 8C10 13 6 8 2 5Z" 
        fill="currentColor" 
        style={{ opacity: 0.75 }}
      >
        <animate attributeName="d" 
          values="M2 5C6 1 10 1 10 8C10 1 14 1 18 5C14 8 10 13 10 8C10 13 6 8 2 5Z;
                  M2 11C6 14 10 14 10 8C10 14 14 14 18 11C14 8 10 1 10 8C10 1 6 8 2 11Z;
                  M2 5C6 1 10 1 10 8C10 1 14 1 18 5C14 8 10 13 10 8C10 13 6 8 2 5Z" 
          dur="1.2s" repeatCount="indefinite" />
      </path>
    </svg>
  </div>
);

const Cloud: React.FC<{ top: string; duration: string; delay: string; scale: number; opacity: number }> = ({ top, duration, delay, scale, opacity }) => (
  <div 
    className="drifting-cloud" 
    style={{
      position: 'absolute',
      top,
      left: '-300px',
      width: '300px',
      height: '120px',
      background: 'rgba(255, 255, 255, 0.4)',
      filter: 'blur(50px)',
      borderRadius: '50%',
      animation: `drift ${duration} linear infinite`,
      animationDelay: delay,
      transform: `scale(${scale})`,
      opacity,
      zIndex: -1
    }} 
  />
);

export const TimeEffects: React.FC = () => {
  const [timeTheme, setTimeTheme] = useState<'morning' | 'afternoon' | 'evening'>('afternoon');
  const [stars, setStars] = useState<{ id: number; left: string; delay: string; duration: string; size: number }[]>([]);

  useEffect(() => {
    const calculateTimeTheme = () => {
      const hour = new Date().getHours();
      if (hour >= 4 && hour < 12) setTimeTheme('morning');
      else if (hour >= 12 && hour < 18) setTimeTheme('afternoon');
      else setTimeTheme('evening');

      if (hour >= 18 || hour < 4) {
        if (stars.length === 0) {
          const newStars = Array.from({ length: 55 }).map((_, i) => ({
            id: i,
            left: `${Math.random() * 100}%`,
            delay: `${Math.random() * 12}s`,
            duration: `${6 + Math.random() * 6}s`,
            size: 1 + Math.random() * 2.5
          }));
          setStars(newStars);
        }
      } else {
        setStars([]);
      }
    };

    calculateTimeTheme();
    const interval = setInterval(calculateTimeTheme, 60000); 
    return () => clearInterval(interval);
  }, [stars.length]);

  return (
    <div className="time-effects-overlay" style={{
      position: 'fixed',
      inset: 0,
      pointerEvents: 'none',
      zIndex: 50,
      overflow: 'hidden'
    }}>
      {/* ☁️ Cinematic Drifting Clouds (All hours) */}
      <Cloud top="10%" duration="120s" delay="0s" scale={1} opacity={0.6} />
      <Cloud top="35%" duration="100s" delay="20s" scale={1.5} opacity={0.4} />
      <Cloud top="20%" duration="140s" delay="40s" scale={0.8} opacity={0.5} />
      {timeTheme === 'evening' && <Cloud top="15%" duration="160s" delay="60s" scale={1.2} opacity={0.2} />}

      {/* ☀️ Brilliant Sun (Pure Visuals) */}
      {(timeTheme === 'morning' || timeTheme === 'afternoon') && (
        <>
          <div style={{
            position: 'absolute',
            top: '4%',
            left: '1.5%',
            width: '120px',
            height: '120px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 2s ease-in-out'
          }}>
            <div style={{
              position: 'absolute',
              inset: '-80px',
              background: `radial-gradient(circle, ${timeTheme === 'morning' ? 'rgba(254, 243, 199, 0.4)' : 'rgba(251, 146, 60, 0.3)'} 0%, transparent 70%)`,
              borderRadius: '50%',
              filter: 'blur(30px)',
              animation: 'pulse-slow 8s infinite'
            }} />
            <div className="sun-orb" style={{
              position: 'relative',
              width: '80px',
              height: '80px',
              background: 'radial-gradient(circle at 35% 35%, #FFFFFF 0%, #FEF3C7 40%, #F59E0B 90%)',
              borderRadius: '50%',
              boxShadow: `0 0 50px 15px ${timeTheme === 'morning' ? 'rgba(252, 211, 77, 0.5)' : 'rgba(234, 88, 12, 0.6)'}, inset -8px -8px 20px rgba(0,0,0,0.05)`,
            }} />
          </div>
          <Bird top="15%" delay="2s" duration="25s" />
          <Bird top="25%" delay="8s" duration="30s" />
          <Bird top="8%" delay="15s" duration="28s" />
        </>
      )}

      {/* 🌙 Clean Silver Moon (Top-Right) */}
      {timeTheme === 'evening' && (
        <>
          <div style={{
            position: 'absolute',
            top: '6%',
            right: '4%',
            width: '95px',
            height: '95px',
            transition: 'all 20s ease-in-out'
          }}>
            <div style={{
              position: 'absolute',
              inset: '-40px',
              background: 'radial-gradient(circle, rgba(248, 250, 252, 0.3) 0%, transparent 75%)',
              borderRadius: '50%',
              filter: 'blur(15px)',
              animation: 'pulse-slow 10s infinite'
            }} />
            <div style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 60%, #CBD5E1 100%)',
              borderRadius: '50%',
              boxShadow: 'inset -8px -8px 25px rgba(0,0,0,0.1), 0 0 40px rgba(248, 250, 252, 0.5)',
              overflow: 'hidden'
            }} />
          </div>
          <Bird top="30%" delay="1s" duration="35s" />
          <Bird top="12%" delay="20s" duration="40s" />
          {stars.map(star => (
            <div
              key={star.id}
              className="falling-star"
              style={{
                position: 'absolute',
                top: '-20px',
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                background: 'white',
                borderRadius: '50%',
                opacity: 0.6,
                boxShadow: `0 0 ${star.size * 5}px white`,
                animation: `fall ${star.duration} linear infinite`,
                animationDelay: star.delay
              }}
            />
          ))}
        </>
      )}

      <style>{`
        @keyframes drift {
          from { transform: translateX(-300px); }
          to { transform: translateX(calc(100vw + 300px)); }
        }
        @keyframes fly {
          from { transform: translateX(-100vw); }
          to { transform: translateX(110vw); }
        }
        @keyframes fall {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          15% { opacity: 0.8; }
          85% { opacity: 0.8; }
          100% { transform: translateY(110vh) translateX(60px); opacity: 0; }
        }
        @keyframes pulse-slow {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; }
        }
      `}</style>
    </div>
  );
};
