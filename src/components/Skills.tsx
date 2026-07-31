import { skills } from '@/data/content';

const SkillsSection = () => {
  return (
    <section id="skills" className="bg-white/[0.02] border-y border-white/5">
      <div className="section-container">
        <h2 className="section-title">{skills.title}</h2>
        <p className="section-subtitle">{skills.subtitle}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {skills.items.map((skill) => (
            <div key={skill.title} className="skill-card reveal">
              <span className="skill-icon">{skill.icon}</span>
              <h4 className="font-serif text-lg font-bold mb-2">{skill.title}</h4>
              <p className="text-sm text-gray-500">{skill.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
