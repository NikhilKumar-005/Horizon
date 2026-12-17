import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import { DemoAccountPickerPage } from './pages/DemoAccountPickerPage';
import { DemoOnboardingPage } from './pages/DemoOnboardingPage';
import { DemoDiscoverPage } from './pages/DemoDiscoverPage';
import { DemoMatchPage } from './pages/DemoMatchPage';
import { DemoChatPage } from './pages/DemoChatPage';
import { GlobalConfirmHost } from './components/demo/ConfirmDialog';

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTopOnRoute />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/demo" element={<DemoAccountPickerPage />} />
        <Route path="/demo/onboarding" element={<DemoOnboardingPage />} />
        <Route path="/demo/discover" element={<DemoDiscoverPage />} />
        <Route path="/demo/match/:id" element={<DemoMatchPage />} />
        <Route path="/demo/chat/:id" element={<DemoChatPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <GlobalConfirmHost />
    </MotionConfig>
  );
}

export default App;
