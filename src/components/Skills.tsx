import { Cpu, Globe as GlobeIcon } from 'lucide-react';
import { Globe } from './Globe';
import { useGithub } from '../hooks/useGithub';
import { useMemo } from 'react';

// ── Skill data with categories and proficiency levels ────────────────────
const skillCategories = [
  {
    id: 'frontend',
    name: 'Frontend',
    color: 'teal' as const,
    accentColor: '#00f0ff',
    borderColor: 'border-teal-500/20',
    bgColor: 'bg-teal-500/5',
    textColor: 'text-teal-400',
    skills: [
      { name: 'React', level: 90 },
      { name: 'TypeScript', level: 85 },
      { name: 'Tailwind CSS', level: 88 },
      { name: 'HTML5 / CSS3', level: 92 },
      { name: 'JavaScript (ES2024)', level: 87 },
    ],
  },
  {
    id: 'backend',
    name: 'Backend',
    color: 'orange' as const,
    accentColor: '#f97316',
    borderColor: 'border-orange-500/20',
    bgColor: 'bg-orange-500/5',
    textColor: 'text-orange-400',
    skills: [
      { name: 'Java / Spring Boot', level: 80 },
      { name: 'REST API Design', level: 82 },
      { name: 'PHP', level: 70 },
      { name: 'Python', level: 72 },
      { name: 'SQL (MySQL / PostgreSQL)', level: 78 },
    ],
  },
  {
    id: 'devops',
    name: 'DevOps & Outils',
    color: 'gold' as const,
    accentColor: '#ffb703',
    borderColor: 'border-yellow-500/20',
    bgColor: 'bg-yellow-500/5',
    textColor: 'text-yellow-400',
    skills: [
      { name: 'Git / GitHub', level: 90 },
      { name: 'Docker', level: 72 },
      { name: 'CI/CD (GitHub Actions)', level: 68 },
      { name: 'Linux CLI', level: 75 },
      { name: 'JUnit / Jest', level: 70 },
    ],
  },
];

// ── Skill bar component ────────────────────────────────────────────────────
function SkillBar({
  name,
  level,
  accentColor,
}: {
  name: string;
  level: number;
  accentColor: string;
}) {
  return (
    <div className="group">
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-xs font-mono text-gray-300 group-hover:text-white transition-colors">
          {name}
        </span>
        <span className="text-[10px] font-mono text-gray-500 group-hover:text-gray-300 transition-colors">
          {level}%
        </span>
      </div>
      {/* Progress bar — role=meter for semantic meaning */}
      <div
        className="w-full h-1 bg-white/5 rounded-full overflow-hidden"
        role="meter"
        aria-valuenow={level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Maîtrise de ${name} : ${level}%`}
      >
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{
            width: `${level}%`,
            background: `linear-gradient(90deg, ${accentColor}80 0%, ${accentColor} 100%)`,
          }}
        />
      </div>
    </div>
  );
}

export function Skills() {
  const { topLanguages } = useGithub();
  
  const additionalTech = useMemo(() => {
    const baseTech = [
      'React Native', 'Next.js', 'Prisma', 'Oracle DB', 'Three.js',
      'Framer Motion', 'GSAP', 'Pandas', 'C', 'Bash'
    ];
    
    // Merge GitHub languages that are not already in main categories or baseTech
    const existing = new Set([
      ...baseTech.map(t => t.toLowerCase()),
      'react', 'typescript', 'tailwind css', 'html5 / css3', 'javascript', 'javascript (es2024)',
      'java / spring boot', 'java', 'spring boot', 'php', 'python', 'sql (mysql / postgresql)', 'mysql', 'postgresql',
      'git / github', 'git', 'github', 'docker', 'linux cli', 'linux', 'junit / jest', 'jest'
    ]);
    
    const combined = [...baseTech];
    topLanguages.forEach(lang => {
      if (!existing.has(lang.toLowerCase())) {
        combined.push(lang);
        existing.add(lang.toLowerCase());
      }
    });
    
    return combined;
  }, [topLanguages]);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="min-h-screen py-20 px-6 lg:px-12"
    >
      <div className="max-w-6xl mx-auto">

        {/* Section header */}
        <div className="flex items-center gap-4 mb-12">
          <Cpu className="w-6 h-6 text-orange-400" aria-hidden="true" />
          <h2
            id="skills-heading"
            className="font-mono text-2xl lg:text-3xl font-bold"
          >
            <span className="text-gray-500" aria-hidden="true">#</span> Compétences
          </h2>
        </div>

        {/* ── Skill categories with progress bars ── */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {skillCategories.map((category) => (
            <div
              key={category.id}
              className={`terminal-card p-6 ${category.bgColor} ${category.borderColor} backdrop-blur-xl transition-all duration-300 hover:shadow-lg`}
              style={{ boxShadow: `0 0 0 1px ${category.accentColor}15` }}
            >
              {/* Category header */}
              <div className="flex items-center gap-2 mb-5 pb-3 border-b border-white/5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: category.accentColor }}
                  aria-hidden="true"
                />
                <h3 className={`font-mono font-bold text-sm ${category.textColor} uppercase tracking-widest`}>
                  {category.name}
                </h3>
              </div>

              {/* Skills */}
              <div className="space-y-4">
                {category.skills.map((skill) => (
                  <SkillBar
                    key={skill.name}
                    name={skill.name}
                    level={skill.level}
                    accentColor={category.accentColor}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Additional tools */}
        <div className="mb-16 terminal-card p-6 bg-white/2 border border-white/5 backdrop-blur-xl">
          <h3 className="font-mono text-xs text-gray-500 uppercase tracking-widest mb-4">
            Technologies Complémentaires
          </h3>
          <div className="flex flex-wrap gap-2" role="list" aria-label="Technologies complémentaires">
            {additionalTech.map((tech) => (
              <span
                key={tech}
                role="listitem"
                className="px-2.5 py-1 text-[11px] font-mono rounded bg-white/5 border border-white/8 text-gray-400 hover:text-white hover:border-white/20 transition-colors cursor-default"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* ── 3D Globe ── */}
        <div
          className="h-170 w-full flex items-center justify-center relative mb-24 overflow-visible"
          aria-label="Globe 3D interactif des compétences — glisser pour explorer"
        >
          {/* Canvas étendu au-delà pour que les icônes aux bords ne soient pas coupées */}
          <div className="absolute" style={{ inset: '-80px', overflow: 'visible' }}>
            <Globe />
          </div>
        </div>

        {/* Bannière d'instruction en dessous du globe sans superposition */}
        <div className="flex justify-center mt-8 mb-20 pointer-events-none text-center relative z-20" aria-hidden="true">
          <div className="flex items-center gap-2.5 text-teal-300 bg-[#0a0a0a]/90 backdrop-blur-md px-5 py-2.5 rounded-full border border-teal-500/30 shadow-[0_0_20px_rgba(0,240,255,0.15)]">
            <GlobeIcon className="w-4 h-4 text-teal-400 animate-spin-slow shrink-0" />
            <span className="font-mono text-xs font-medium tracking-wide whitespace-nowrap">
              Glisser pour explorer l'univers des compétences
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}

