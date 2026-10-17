'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

const NavigationProgressContext = createContext({
  isNavigating: false,
  startNavigation: () => {},
});

export function NavigationProgressProvider({ children }) {
  const [isNavigating, setIsNavigating] = useState(false);
  const pathname = usePathname();

  // Whenever pathname completes changing, finish navigation progress
  useEffect(() => {
    setIsNavigating(false);
  }, [pathname]);

  const startNavigation = () => {
    setIsNavigating(true);
  };

  // Intercept click on links to start loader immediately
  useEffect(() => {
    const handleDocumentClick = (e) => {
      // Find nearest anchor
      const anchor = e.target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      const target = anchor.getAttribute('target');

      // Ignore external, anchors, download, or modifier keys
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        target === '_blank' ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        e.defaultPrevented
      ) {
        return;
      }

      // Check if same origin and different destination
      try {
        const url = new URL(href, window.location.href);
        if (url.origin === window.location.origin) {
          const currentPath = window.location.pathname + window.location.search;
          const targetPath = url.pathname + url.search;
          if (currentPath !== targetPath) {
            setIsNavigating(true);
          }
        }
      } catch {
        // invalid URL: ignore
      }
    };

    document.addEventListener('click', handleDocumentClick, true);
    return () => {
      document.removeEventListener('click', handleDocumentClick, true);
    };
  }, []);

  return (
    <NavigationProgressContext.Provider value={{ isNavigating, startNavigation }}>
      {/* Top progress bar */}
      <div
        className={`fixed top-0 left-0 right-0 z-[9999] h-1 pointer-events-none transition-opacity duration-200 ${
          isNavigating ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="h-full bg-primary shadow-[0_0_8px_var(--primary)] transition-all duration-300 ease-out animate-pulse" />
      </div>

      {children}
    </NavigationProgressContext.Provider>
  );
}

export function useNavigationProgress() {
  return useContext(NavigationProgressContext);
}
