import React, { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WordsNotScoreSection } from '@/features/landing/sections/WordsNotScoreSection';
import { SimilarCompatibleSection } from '@/features/landing/sections/SimilarCompatibleSection';
import { HowItWorksSection } from '@/features/landing/sections/HowItWorksSection';
import { EnginePipelineSection } from '@/features/landing/sections/EnginePipelineSection';
import { MatchCardSection } from '@/features/landing/sections/MatchCardSection';
import { WhatIfPreviewSection } from '@/features/landing/sections/WhatIfPreviewSection';
import { DemoAccountsShowcaseSection } from '@/features/landing/sections/DemoAccountsShowcaseSection';
import { AsksMarqueeSection } from '@/features/landing/sections/AsksMarqueeSection';
import { TwoDiscoveriesSection } from '@/features/landing/sections/TwoDiscoveriesSection';
import { UseCasesSection } from '@/features/landing/sections/UseCasesSection';
import { PrivacySection } from '@/features/landing/sections/PrivacySection';
import { RealVsSimulatedSection } from '@/features/landing/sections/RealVsSimulatedSection';
import { FaqSection } from '@/features/landing/sections/FaqSection';
import { SunriseCtaSection } from '@/features/landing/sections/SunriseCtaSection';

interface LandingBelowFoldProps {
  isMobile: boolean;
  isFinePointer: boolean;
  reducedMotion: boolean;
  dawnProgressRef: React.MutableRefObject<number>;
}

const LandingBelowFold: React.FC<LandingBelowFoldProps> = ({
  isMobile,
  isFinePointer,
  reducedMotion,
  dawnProgressRef,
}) => {
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <>
      <WordsNotScoreSection reducedMotion={reducedMotion} />
      <SimilarCompatibleSection isMobile={isMobile} reducedMotion={reducedMotion} />
      <HowItWorksSection reducedMotion={reducedMotion} />
      <EnginePipelineSection reducedMotion={reducedMotion} />
      <MatchCardSection reducedMotion={reducedMotion} />
      <WhatIfPreviewSection reducedMotion={reducedMotion} />
      <DemoAccountsShowcaseSection />
      <AsksMarqueeSection reducedMotion={reducedMotion} />
      <TwoDiscoveriesSection reducedMotion={reducedMotion} />
      <UseCasesSection reducedMotion={reducedMotion} />
      <PrivacySection reducedMotion={reducedMotion} />
      <RealVsSimulatedSection reducedMotion={reducedMotion} />
      <FaqSection />
      <SunriseCtaSection
        dawnProgressRef={dawnProgressRef}
        isFinePointer={isFinePointer}
        reducedMotion={reducedMotion}
      />
    </>
  );
};

export default LandingBelowFold;
