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
      className="min-h-screen bg-[#07090F]"
    />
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
