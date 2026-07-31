import { lazy, Suspense, useEffect, useRef, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import AboutSection from '@/components/About';
import SkillsSection from '@/components/Skills';
import WorksSection from '@/components/Works';
import ContactSection from '@/components/Contact';
import Footer from '@/components/Footer';
import { site } from '@/data/content';

const HorizonHeroSection = lazy(() => import('@/components/ui/horizon-hero-section'));

const heroSections = [
  { title: '星海', line1: '在想象边界之外，', line2: '是无限可能的宇宙' },
  { title: '字宙', line1: '文字如星辰般闪耀，', line2: '每个故事都是一个星系' },
];

function App() {
  const revealObserver = useRef<IntersectionObserver | null>(null);

  const setupReveal = useCallback(() => {
    if (revealObserver.current) revealObserver.current.disconnect();

    revealObserver.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll('.reveal').forEach((el) => revealObserver.current!.observe(el));
  }, []);

  useEffect(() => {
    setupReveal();
    // Re-observe after lazy-loaded components mount
    const timer = setTimeout(setupReveal, 2000);
    return () => {
      clearTimeout(timer);
      revealObserver.current?.disconnect();
    };
  }, [setupReveal]);

  // Smooth scroll
  useEffect(() => {
    const handler = (e: Event) => {
      const link = (e.target as HTMLElement).closest('a[href^="#"]');
      if (!link) return;
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href')!);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  return (
    <div className="bg-cosmos-black text-gray-200 min-h-screen">
      <Navbar />

      <Suspense
        fallback={
          <div className="h-screen flex items-center justify-center bg-cosmos-black">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full border-2 border-stellar-blue border-t-transparent animate-spin" />
              <p className="text-gray-500 text-sm">正在进入星空...</p>
            </div>
          </div>
        }
      >
        <HorizonHeroSection
          greeting={site.greeting}
          heading={`你好，我是${site.author}`}
          tagline={site.tagline}
          sections={heroSections}
        />
      </Suspense>

      <AboutSection />
      <SkillsSection />
      <WorksSection />
      <ContactSection />
      <Footer />
    </div>
  );
}

export default App;
