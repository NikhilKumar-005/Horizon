import { Suspense, lazy, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import LandingPage from '@/pages/LandingPage';
import { GlobalConfirmHost } from '@/components/ui/ConfirmDialog';
import { RouteErrorBoundary } from '@/components/ui/RouteErrorBoundary';

const RequireDemoIntro = lazy(() =>
  import('@/app/RequireDemoIntro').then((m) => ({ default: m.RequireDemoIntro }))
);
const DemoIntroPage = lazy(() =>
  import('@/pages/DemoIntroPage').then((m) => ({ default: m.DemoIntroPage }))
);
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

const horizonQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 0, // quiet single retry handled cleanly inside horizonApiClient (4s timeout)
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={horizonQueryClient}>
      <MotionConfig reducedMotion="user">
      <ScrollToTopOnRoute />
      <RouteErrorBoundary>
        <Suspense fallback={<RouteSkeletonFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/demo/intro" element={<DemoIntroPage />} />
            <Route element={<RequireDemoIntro />}>
              <Route path="/demo" element={<DemoAccountPickerPage />} />
              <Route path="/demo/onboarding" element={<DemoOnboardingPage />} />
              <Route path="/demo/discover" element={<DemoDiscoverPage />} />
              <Route path="/demo/match/:id" element={<DemoMatchPage />} />
              <Route path="/demo/chat/:id" element={<DemoChatPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
      <GlobalConfirmHost />
      </MotionConfig>
    </QueryClientProvider>
  );
}

export default App;
