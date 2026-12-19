import { Suspense, lazy, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import LandingPage from '@/pages/LandingPage';
import { GlobalConfirmHost } from '@/components/ui/ConfirmDialog';
import { RouteErrorBoundary } from '@/components/ui/RouteErrorBoundary';

const DemoAccountPickerPage = lazy(() =>
  import('@/pages/DemoAccountPickerPage').then((m) => ({ default: m.DemoAccountPickerPage }))
);
const DemoOnboardingPage = lazy(() =>
  import('@/pages/DemoOnboardingPage').then((m) => ({ default: m.DemoOnboardingPage }))
);
const DemoDiscoverPage = lazy(() =>
  import('@/pages/DemoDiscoverPage').then((m) => ({ default: m.DemoDiscoverPage }))
);
const DemoMatchPage = lazy(() =>
  import('@/pages/DemoMatchPage').then((m) => ({ default: m.DemoMatchPage }))
);
const DemoChatPage = lazy(() =>
  import('@/pages/DemoChatPage').then((m) => ({ default: m.DemoChatPage }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function RouteSkeletonFallback() {
  return (
    <div
      role="status"
      aria-label="Loading view"
      className="min-h-screen bg-[#07090F] px-6 py-12 text-[#F3EEE6] flex items-center justify-center"
    >
      <div className="w-full max-w-[640px] space-y-4 rounded-3xl border border-[rgba(243,238,230,0.1)] bg-[rgba(14,19,29,0.7)] p-7 animate-pulse">
        <div className="h-3 w-36 rounded-full bg-[rgba(243,238,230,0.12)]" />
        <div className="h-8 w-3/4 rounded-xl bg-[rgba(243,238,230,0.14)]" />
        <div className="h-4 w-full rounded-lg bg-[rgba(243,238,230,0.08)]" />
        <div className="h-4 w-5/6 rounded-lg bg-[rgba(243,238,230,0.08)]" />
      </div>
    </div>
  );
}

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTopOnRoute />
      <RouteErrorBoundary>
        <Suspense fallback={<RouteSkeletonFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/demo" element={<DemoAccountPickerPage />} />
            <Route path="/demo/onboarding" element={<DemoOnboardingPage />} />
            <Route path="/demo/discover" element={<DemoDiscoverPage />} />
            <Route path="/demo/match/:id" element={<DemoMatchPage />} />
            <Route path="/demo/chat/:id" element={<DemoChatPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
      <GlobalConfirmHost />
    </MotionConfig>
  );
}

export default App;
