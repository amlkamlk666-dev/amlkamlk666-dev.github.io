import { works } from '@/data/content';

const WorksSection = () => {
  return (
    <section id="works" className="section-container">
      <h2 className="section-title">{works.title}</h2>
      <p className="section-subtitle">{works.subtitle}</p>

      <div className="space-y-6">
        {works.themes.map((theme, ti) => (
          <div key={theme.title}>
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

              {/* Photo after theme entries */}
              {theme.photo && (
                <div className="flex justify-center py-4 reveal">
                  <img
                    src={`img/${theme.photo}`}
                    alt={`${theme.title}配图`}
                    className="max-w-xs w-full rounded-2xl shadow-xl shadow-black/30"
                  />
                </div>
              )}

              {/* Separator between themes */}
              {ti < works.themes.length - 1 && (
                <div className="border-t border-white/5 my-8" />
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default WorksSection;
