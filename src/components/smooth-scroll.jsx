'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export function SmoothScroll({ children }) {
  const locoRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    async function init() {
      // Clean up any previous instance first
      if (locoRef.current) {
        locoRef.current.destroy();
        locoRef.current = null;
      }

      // Dynamically import to stay SSR-safe
      const LocomotiveScroll = (await import('locomotive-scroll')).default;

      locoRef.current = new LocomotiveScroll({
        lenisOptions: {
          // Buttery smooth inertia (0 = instant, 1 = never stops)
          lerp: 0.08,
          duration: 1.4,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 1.0,
          touchMultiplier: 2,
          infinite: false,
        },
      });
    }

    init();

    return () => {
      if (locoRef.current) {
        locoRef.current.destroy();
        locoRef.current = null;
      }
    };
  }, [pathname]); // Re-init on route change to reset scroll

  return <>{children}</>;
}
