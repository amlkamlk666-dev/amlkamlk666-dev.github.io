import { about } from '@/data/content';

const AboutSection = () => {
  return (
    <section id="about" className="section-container">
      <h2 className="section-title">{about.title}</h2>
      <p className="section-subtitle">{about.subtitle}</p>

      <div className="grid md:grid-cols-2 gap-10 items-center max-w-3xl mx-auto">
        {/* Avatar placeholder */}
        <div className="reveal">
          <div className="w-48 h-48 md:w-64 md:h-64 mx-auto rounded-2xl bg-gradient-to-br from-stellar-blue/20 to-stellar-purple/20 border border-white/10 flex items-center justify-center">
            <span className="text-6xl">✍️</span>
          </div>
        </div>

        {/* Bio */}
        <div className="reveal">
          <h3 className="font-serif text-xl md:text-2xl font-bold mb-4">{about.heading}</h3>
          {about.paragraphs.map((p, i) => (
            <p key={i} className="text-gray-400 text-sm md:text-base mb-3 leading-relaxed">
              {p}
            </p>
          ))}
          <div className="flex gap-8 mt-6">
            {about.stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-serif text-2xl font-bold text-stellar-blue">{stat.value}</div>
                <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
