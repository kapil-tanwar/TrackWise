'use client';

import { SessionProvider } from 'next-auth/react';
import { NavigationProgressProvider } from '@/components/navigation-progress';
import { SmoothScroll } from '@/components/smooth-scroll';

export function Providers({ children }) {
  return (
    <SessionProvider>
      <NavigationProgressProvider>
        <SmoothScroll>
          {children}
        </SmoothScroll>
      </NavigationProgressProvider>
    </SessionProvider>
  );
}
