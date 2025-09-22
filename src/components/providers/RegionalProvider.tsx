'use client';

import { createContext, useContext, useMemo, useState, ReactNode, useEffect } from 'react';
import { useSession } from 'next-auth/react';

type RegionalContextValue = {
  currency: string;
  timezone: string;
  setCurrency: (c: string) => void;
  setTimezone: (tz: string) => void;
};

const RegionalContext = createContext<RegionalContextValue | null>(null);

export function RegionalProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const [currency, setCurrency] = useState<string>('USD');
  const [timezone, setTimezone] = useState<string>('UTC');

  useEffect(() => {
    if (session?.user) {
      // Initialize from server session only once on sign-in/change
      setCurrency(session.user.currency || 'USD');
      setTimezone(session.user.timezone || 'UTC');
    }
  }, [session?.user?.currency, session?.user?.timezone]);

  const value = useMemo(() => ({ currency, timezone, setCurrency, setTimezone }), [currency, timezone]);
  return <RegionalContext.Provider value={value}>{children}</RegionalContext.Provider>;
}

export function useRegional(): RegionalContextValue {
  const ctx = useContext(RegionalContext);
  if (!ctx) throw new Error('useRegional must be used within RegionalProvider');
  return ctx;
}


