'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { AlertTriangle, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SettingsBanner() {
  const { data: session, status } = useSession();

  if (status !== 'authenticated') return null;

  const currency = session?.user?.currency;
  const timezone = session?.user?.timezone;
  const needsSetup = !currency || !timezone;

  if (!needsSetup) return null;

  return (
    <div className="bg-yellow-50 border-b border-yellow-200 text-yellow-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="h-4 w-4" />
          <span className="text-sm">
            Complete your regional settings to see correct currency and timezone across the app.
          </span>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/settings">
            <Globe className="h-4 w-4 mr-2" />
            Set up now
          </Link>
        </Button>
      </div>
    </div>
  );
}


