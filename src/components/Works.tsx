import { useState, useEffect, useRef } from 'react';
import { works } from '@/data/content';
import OptionWheel from '@/components/ui/OptionWheel';

const WorksSection = () => {
  const [activeTheme, setActiveTheme] = useState(0);
  const [fade, setFade] = useState(false);
  const [wheelVisible, setWheelVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setWheelVisible(entry.isIntersecting),
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleChange = (index: number) => {
    setFade(true);
    setTimeout(() => { setActiveTheme(index); setFade(false); }, 250);
  };

  const theme = works.themes[activeTheme];

  return (
    <section id="works" ref={sectionRef} className="section-container">
      <h2 className="section-title">{works.title}</h2>
      <p className="section-subtitle hidden md:block">鼠标移到右侧滚轮切换主题</p>

      {/* Desktop: fixed wheel */}
      <div className="hidden md:block">
        <OptionWheel
          items={works.themes.map((t) => `${t.icon}  ${t.title}`)}
          visible={wheelVisible}
          onChange={handleChange}
        />
      </div>

      {/* Mobile: horizontal tab bar */}
      <div className="md:hidden flex gap-2 overflow-x-auto pb-4 mb-6 -mx-2 px-2">
        {works.themes.map((t, i) => (
          <button
            key={t.title}
            onClick={() => handleChange(i)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              i === activeTheme
                ? 'bg-stellar-blue text-white'
                : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/20'
            }`}
          >
            {t.icon} {t.title}
          </button>
        ))}
      </div>

      <div className={`max-w-2xl mx-auto transition-opacity duration-300 ${fade ? 'opacity-0' : 'opacity-100'}`}>
        <div className="theme-divider reveal">
          <span className="theme-icon">{theme.icon}</span>
          <h3>{theme.title}</h3>
          <p>{theme.subtitle}</p>
        </div>

        <div className="space-y-4">
          {theme.entries.map((entry, ei) => (
            <div key={`${entry.date}-${ei}`} className="journal-card reveal">
              <div className="journal-date">{entry.date}</div>
              <div className="journal-text">
                {entry.text.map((p, pi) => (
                  <p key={pi} className={pi > 0 ? 'mt-2' : ''}>{p}</p>
                ))}
              </div>
              <div className="journal-sign">—— {entry.sign}</div>
            </div>
          ))}

          {theme.photo && (
            <div className="flex justify-center py-6 reveal">
              <img src={`img/${theme.photo}`} alt={`${theme.title}配图`} className="max-w-xs w-full rounded-2xl shadow-xl shadow-black/30" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default WorksSection;
