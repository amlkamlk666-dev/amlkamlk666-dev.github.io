import { useState, useCallback } from 'react';
import { works } from '@/data/content';
import OptionWheel from '@/components/ui/OptionWheel';

const WorksSection = () => {
  const [activeTheme, setActiveTheme] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleChange = useCallback((index: number) => {
    setIsTransitioning(true);
    setActiveTheme(index);
    setTimeout(() => setIsTransitioning(false), 400);
  }, []);

  const theme = works.themes[activeTheme];

  return (
    <section id="works" className="section-container relative">
      <h2 className="section-title">{works.title}</h2>
      <p className="section-subtitle">{works.subtitle}</p>

      {/* Theme Wheel */}
      <OptionWheel
        items={works.themes.map((t) => `${t.icon} ${t.title}`)}
        defaultSelected={0}
        side="right"
        inset={40}
        fontSize={3.5}
        spacing={1.6}
        curve={0.8}
        tilt={5}
        blur={1.8}
        fade={0.2}
        smoothing={280}
        loop={false}
        draggable
        textColor="rgba(255,255,255,0.25)"
        activeColor="#6366f1"
        onChange={handleChange}
      />

      {/* Active theme content */}
      <div
        className={`max-w-2xl mx-auto transition-all duration-400 ${
          isTransitioning ? 'opacity-0 translate-y-3' : 'opacity-100'
        }`}
      >
        {/* Theme header */}
        <div className="theme-divider reveal">
          <span className="theme-icon">{theme.icon}</span>
          <h3>{theme.title}</h3>
          <p>{theme.subtitle}</p>
        </div>

        {/* Journal entries */}
        <div className="space-y-4">
          {theme.entries.map((entry, ei) => (
            <div key={`${entry.date}-${ei}`} className="journal-card reveal">
              <div className="journal-date">{entry.date}</div>
              <div className="journal-text">
                {entry.text.map((p, pi) => (
                  <p key={pi} className={pi > 0 ? 'mt-2' : ''}>
                    {p}
                  </p>
                ))}
              </div>
              <div className="journal-sign">—— {entry.sign}</div>
            </div>
          ))}

          {theme.photo && (
            <div className="flex justify-center py-6 reveal">
              <img
                src={`img/${theme.photo}`}
                alt={`${theme.title}配图`}
                className="max-w-xs w-full rounded-2xl shadow-xl shadow-black/30"
              />
            </div>
          )}
        </div>
      </div>

      {/* Theme dots */}
      <div className="flex justify-center gap-3 mt-12">
        {works.themes.map((t, i) => (
          <button
            key={t.title}
            onClick={() => handleChange(i)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              i === activeTheme
                ? 'bg-stellar-blue w-6'
                : 'bg-white/20 hover:bg-white/40'
            }`}
            aria-label={t.title}
          />
        ))}
      </div>
    </section>
  );
};

export default WorksSection;
