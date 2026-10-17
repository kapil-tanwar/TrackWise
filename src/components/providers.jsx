'use client';

import { SessionProvider } from 'next-auth/react';
import { NavigationProgressProvider } from '@/components/navigation-progress';

export function Providers({ children }) {
  return (
    <SessionProvider>
      <NavigationProgressProvider>
        {children}
      </NavigationProgressProvider>
    </SessionProvider>
  );
}

