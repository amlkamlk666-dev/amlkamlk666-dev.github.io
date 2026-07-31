import { lazy, Suspense, useEffect, useRef, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import AboutSection from '@/components/About';
import SkillsSection from '@/components/Skills';
import WorksSection from '@/components/Works';
import ContactSection from '@/components/Contact';
import Footer from '@/components/Footer';
import { site } from '@/data/content';

const HorizonHeroSection = lazy(() => import('@/components/ui/horizon-hero-section'));

function App() {
  const revealObserver = useRef<IntersectionObserver | null>(null);

  const setupReveal = useCallback(() => {
    if (revealObserver.current) revealObserver.current.disconnect();
    revealObserver.current = new IntersectionObserver(
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible'); }); },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => revealObserver.current!.observe(el));
  }, []);

  useEffect(() => {
    setupReveal();
    const timer = setTimeout(setupReveal, 2000);
    return () => { clearTimeout(timer); revealObserver.current?.disconnect(); };
  }, [setupReveal]);

  useEffect(() => {
    const handler = (e: Event) => {
      const link = (e.target as HTMLElement).closest('a[href^="#"]');
      if (!link) return;
      e.preventDefault();
      document.querySelector(link.getAttribute('href')!)?.scrollIntoView({ behavior: 'smooth' });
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
