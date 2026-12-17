import React, { useEffect, useState } from 'react';
import { Act1MbtiTest } from '../components/demo/Act1MbtiTest';
import { Act2GuideSplit } from '../components/demo/Act2GuideSplit';
import { Act3ReviewConsent } from '../components/demo/Act3ReviewConsent';
import { DemoShell } from '../components/demo/DemoShell';
import { HorizonActProgress } from '../components/demo/HorizonActProgress';
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities';
import { useDemoStore } from '../store/demoStore';

export const DemoOnboardingPage: React.FC = () => {
  const { reducedMotion } = useDeviceCapabilities();
  const currentAct = useDemoStore((s) => s.assessment.currentAct);
  const setAssessmentAct = useDemoStore((s) => s.setAssessmentAct);

  const [act1Frac, setAct1Frac] = useState(0.2);
  const [act2Exchanges, setAct2Exchanges] = useState(0);

  useEffect(() => {
    document.title = `Act ${currentAct} · HORIZON Reflection`;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [currentAct, reducedMotion]);

  const withinFrac =
    currentAct === 1
      ? act1Frac
      : currentAct === 2
        ? Math.min(0.95, 0.15 + act2Exchanges * 0.14)
        : 1;

  return (
    <DemoShell>
      <div className={currentAct === 2 ? 'mx-auto max-w-[1160px]' : 'mx-auto max-w-[920px]'}>
        <HorizonActProgress
          currentAct={currentAct}
          withinActFraction={withinFrac}
          reducedMotion={reducedMotion}
        />

        {currentAct === 1 && (
          <Act1MbtiTest
            reducedMotion={reducedMotion}
            onProgressFractionChange={setAct1Frac}
            onProceedToAct2={() => setAssessmentAct(2)}
          />
        )}

        {currentAct === 2 && (
          <Act2GuideSplit
            reducedMotion={reducedMotion}
            onBackToAct1={() => setAssessmentAct(1)}
            onProceedToAct3={() => setAssessmentAct(3)}
            onExchangeProgress={setAct2Exchanges}
          />
        )}

        {currentAct === 3 && (
          <Act3ReviewConsent
            onBackToAct1={() => setAssessmentAct(1)}
            onKeepTalking={() => setAssessmentAct(2)}
          />
        )}
      </div>
    </DemoShell>
  );
};
