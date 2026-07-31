import { useState, useEffect } from 'react';
import { site } from '@/data/content';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 px-6 md:px-10 py-4 flex items-center justify-between transition-all duration-300 ${
        scrolled
          ? 'bg-[#0a0a0f]/90 backdrop-blur-md border-b border-white/5 shadow-lg shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <a href="#" className="font-serif text-xl font-bold text-white hover:text-stellar-blue transition-colors">
        {site.author}
      </a>
      <ul className="flex gap-6 md:gap-8 text-sm">
        {[
          ['#about', '关于我'],
          ['#skills', '技能'],
          ['#works', '作品'],
          ['#contact', '联系'],
        ].map(([href, label]) => (
          <li key={href}>
            <a
              href={href}
              className="text-gray-400 hover:text-white transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-px after:bg-stellar-blue after:transition-all hover:after:w-full"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navbar;
