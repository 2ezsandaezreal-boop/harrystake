import Navigation from '@/components/Navigation';
import HeroSection from '@/components/HeroSection';
import StreamSection from '@/components/StreamSection';
import StakeTierRewards from '@/components/StakeTierRewards';
import EventSection from '@/components/EventSection';
import SocialsSection from '@/components/SocialsSection';
import Footer from '@/components/Footer';
import BackgroundEffects from '@/components/BackgroundEffects';
import Predictions from '@/components/Predictions';
import GamingSection from '@/components/AdvertistmentSection';
import FAQ from '@/components/FAQ';
import LeaderboardSection from '@/components/LeaderboardSection';
import VideoFeed from '@/components/VideoFeed';
import WinnerSection from '@/components/WinnerHistory';
import StakeLeaderboard from '@/components/StakeLeaderboard';
import StakeJoinSection from '@/components/StakeJoinSection';
import GameZone from '@/components/GameZone';
import AdvertisementSection from '@/components/AdvertistmentSection';
import { BackToTop, ClickBurst, CursorGlow, HeroParallax, ScrollProgress, ScrollReveal, StarField } from '@/components/ScrollEffects';
const Index = () => {
  return (
    <div className="relative min-h-screen">
      <StarField />
      <ScrollProgress />
      <CursorGlow />
      <ClickBurst />
      <Navigation />
      <main className="relative z-10">
        <HeroParallax>
          <HeroSection />
        </HeroParallax>
          <div className="relative">
            <BackgroundEffects/>
            <ScrollReveal><StakeLeaderboard /></ScrollReveal>
            <ScrollReveal><StreamSection /></ScrollReveal>
            <ScrollReveal><StakeTierRewards /></ScrollReveal>
            <ScrollReveal><StakeJoinSection /></ScrollReveal>
            <ScrollReveal><GameZone /></ScrollReveal>
            <ScrollReveal><EventSection /></ScrollReveal>
            <ScrollReveal><Predictions/></ScrollReveal>
            <ScrollReveal><SocialsSection /></ScrollReveal>
            {/* <AdvertisementSection/> */}
            {/* Not wrapped: FAQ's floating chat button is position: fixed. */}
            <FAQ/>
          </div>
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
};

export default Index;