import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useDemoStore } from '@/lib/demoStore';

/**
 * Gates /demo/* routes so first-time sandbox visitors pass through /demo/intro once per session.
 */
export const RequireDemoIntro: React.FC = () => {
  const introSeen = useDemoStore((s) => s.introSeen);
  const location = useLocation();

  if (!introSeen) {
    const nextTarget = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={`/demo/intro?next=${encodeURIComponent(nextTarget)}`} replace />;
  }

  return <Outlet />;
};
