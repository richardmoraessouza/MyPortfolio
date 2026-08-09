import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import styles from './StarBackgroud.module.css';
import { useTheme } from '../../hooks/ThemeContext';

const MAX_STARS_DESKTOP = 260;
const MAX_STARS_MOBILE = 70;

function generateStars(width, height, isMobile) {
  const divisor = isMobile ? 18000 : 6500;
  const maxStars = isMobile ? MAX_STARS_MOBILE : MAX_STARS_DESKTOP;
  const count = Math.min(Math.floor((width * height) / divisor), maxStars);

  return Array.from({ length: count }, (_, i) => {
    const roll = Math.random();
    let size, baseOpacity, twinkleDuration, glow;

    if (roll < 0.55) {
      size = Math.random() * 0.7 + 0.2; baseOpacity = Math.random() * 0.25 + 0.08;
      twinkleDuration = Math.random() * 6 + 5; glow = false;
    } else if (roll < 0.88) {
      size = Math.random() * 1.1 + 0.7; baseOpacity = Math.random() * 0.35 + 0.28;
      twinkleDuration = Math.random() * 4 + 2.5; glow = false;
    } else {
      size = Math.random() * 1.6 + 1.4; baseOpacity = Math.random() * 0.25 + 0.65;
      twinkleDuration = Math.random() * 2.5 + 1.2; glow = true;
    }

    const t = Math.random();
    let color, glowColor, lightColor, lightGlow;
    if      (t < 0.55) { color='#ffffff'; glowColor='rgba(255,255,255,0.6)';  lightColor='#6366f1'; lightGlow='rgba(99,102,241,0.25)';  }
    else if (t < 0.68) { color='#fff5e4'; glowColor='rgba(255,220,160,0.5)';  lightColor='#8b5cf6'; lightGlow='rgba(139,92,246,0.25)';  }
    else if (t < 0.78) { color='#ddeeff'; glowColor='rgba(160,200,255,0.5)';  lightColor='#6366f1'; lightGlow='rgba(99,102,241,0.2)';   }
    else if (t < 0.86) { color='#ffccaa'; glowColor='rgba(255,180,100,0.5)';  lightColor='#ec4899'; lightGlow='rgba(236,72,153,0.25)';  }
    else if (t < 0.93) { color='#6366f1'; glowColor='rgba(99,102,241,0.7)';   lightColor='#6366f1'; lightGlow='rgba(99,102,241,0.45)';  }
    else               { color='#ec4899'; glowColor='rgba(236,72,153,0.7)';   lightColor='#ec4899'; lightGlow='rgba(236,72,153,0.45)';  }

    return {
      id: i, size, x: Math.random() * 100, y: Math.random() * 100, baseOpacity,
      color, glowColor, lightColor, lightGlow, glow, twinkleDuration,
      twinkleDelay: Math.random() * 8,
    };
  });
}

const StarBackgroundComponent = () => {
  const { isDark } = useTheme();
  const [stars, setStars] = useState([]);
  const [activeMeteors, setActiveMeteors] = useState([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  const meteorTimer = useRef(null);
  const burstTimers = useRef([]);
  const removalTimers = useRef([]);
  const meteorId = useRef(0);
  const resizeTimer = useRef(null);

  // Respeita a preferência de "movimento reduzido" do usuário
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const regenerate = useCallback(() => {
    const isMobile = window.innerWidth < 768;
    setStars(generateStars(window.innerWidth, window.innerHeight, isMobile));
  }, []);

  // Geração de estrelas + resize com debounce (evita recalcular a cada pixel de resize)
  useEffect(() => {
    regenerate();
    const onResize = () => {
      clearTimeout(resizeTimer.current);
      resizeTimer.current = setTimeout(regenerate, 250);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(resizeTimer.current);
    };
  }, [regenerate]);

  // Meteoros — agora com limpeza correta de TODOS os timeouts no unmount
  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    if (isMobile || reducedMotion) return;

    const spawnMeteor = () => {
      const id = meteorId.current++;
      const big = Math.random() < 0.2;
      const meteor = {
        id, big,
        x: 6 + Math.random() * 68,
        y: 1 + Math.random() * 32,
        duration: big ? Math.random() * 0.7 + 0.5 : Math.random() * 0.9 + 0.5,
        length: big ? 150 + Math.random() * 90 : 55 + Math.random() * 90,
        colored: Math.random() < 0.35,
      };
      setActiveMeteors((prev) => [...prev, meteor]);
      const removalTimer = setTimeout(() => {
        setActiveMeteors((prev) => prev.filter((m) => m.id !== id));
      }, (meteor.duration + 0.8) * 1000);
      removalTimers.current.push(removalTimer);
    };

    const schedule = () => {
      const delay = Math.random() * 1600 + 600;
      meteorTimer.current = setTimeout(() => {
        const burst = Math.random() < 0.25 ? 3 : Math.random() < 0.45 ? 2 : 1;
        for (let i = 0; i < burst; i++) {
          const t = setTimeout(spawnMeteor, i * (150 + Math.random() * 200));
          burstTimers.current.push(t);
        }
        schedule();
      }, delay);
    };

    schedule();
    return () => {
      clearTimeout(meteorTimer.current);
      burstTimers.current.forEach(clearTimeout);
      removalTimers.current.forEach(clearTimeout);
      burstTimers.current = [];
      removalTimers.current = [];
    };
  }, [reducedMotion]);

  // Memoiza os estilos inline por estrela — só recalcula quando `stars` muda
  const starNodes = useMemo(
    () =>
      stars.map((star) => (
        <div
          key={`star-${star.id}`}
          className={`${styles.star} ${star.glow ? styles.starGlow : ''}`}
          style={{
            width: `${star.size}px`,
            height: `${star.size}px`,
            left: `${star.x}%`,
            top: `${star.y}%`,
            '--sc': star.color,
            '--sgc': star.glowColor,
            '--lc': star.lightColor,
            '--lgc': star.lightGlow,
            '--bo': star.baseOpacity,
            animationDuration: `${star.twinkleDuration}s`,
            animationDelay: `${star.twinkleDelay}s`,
          }}
        />
      )),
    [stars]
  );

  return (
    <div
      className={`${styles.starsContainer} ${isDark ? '' : styles.lightMode} ${
        reducedMotion ? styles.reducedMotion : ''
      }`}
    >
      {starNodes}
      {!reducedMotion &&
        activeMeteors.map((meteor) => (
          <div
            key={`meteor-${meteor.id}`}
            className={`${styles.meteor} ${meteor.colored ? styles.meteorColored : ''} ${
              meteor.big ? styles.meteorBig : ''
            }`}
            style={{
              left: `${meteor.x}%`,
              top: `${meteor.y}%`,
              '--ml': `${meteor.length}px`,
              animationDuration: `${meteor.duration}s`,
            }}
          />
        ))}
    </div>
  );
};

export const StarBackground = React.memo(StarBackgroundComponent);