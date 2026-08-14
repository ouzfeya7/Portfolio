import { Cpu, Globe as GlobeIcon, Monitor, Server, Database, Cloud } from 'lucide-react';
import { Globe } from './Globe';
import { useGithub } from '../hooks/useGithub';
import { useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

// ── Real skill data based on GitHub profile ────────────────────────────────
const skillCategories = [
  {
    id: 'frontend',
    name: 'Frontend',
    Icon: Monitor,
    accentColor: '#00f0ff',
    gradientFrom: 'rgba(0, 240, 255, 0.15)',
    gradientTo: 'rgba(0, 240, 255, 0)',
    borderColor: 'rgba(0, 240, 255, 0.2)',
    glowColor: 'rgba(0, 240, 255, 0.4)',
    textColor: '#00f0ff',
    skills: [
      { name: 'React / Next.js', level: 92, icon: 'devicon-react-original colored' },
      { name: 'TypeScript', level: 88, icon: 'devicon-typescript-plain colored' },
      { name: 'Tailwind CSS', level: 90, icon: 'devicon-tailwindcss-original colored' },
      { name: 'HTML5 / CSS3', level: 94, icon: 'devicon-html5-plain colored' },
      { name: 'JavaScript ES2024', level: 89, icon: 'devicon-javascript-plain colored' },
      { name: 'Vite / Framer Motion', level: 82, icon: 'devicon-vitejs-plain colored' },
    ],
  },
  {
    id: 'backend',
    name: 'Backend & APIs',
    Icon: Server,
    accentColor: '#f97316',
    gradientFrom: 'rgba(249, 115, 22, 0.15)',
    gradientTo: 'rgba(249, 115, 22, 0)',
    borderColor: 'rgba(249, 115, 22, 0.2)',
    glowColor: 'rgba(249, 115, 22, 0.4)',
    textColor: '#f97316',
    skills: [
      { name: 'Java / Spring Boot', level: 83, icon: 'devicon-spring-plain colored' },
      { name: 'Node.js / Express', level: 78, icon: 'devicon-nodejs-plain colored' },
      { name: 'Python / Django', level: 74, icon: 'devicon-python-plain colored' },
      { name: 'PHP / Laravel', level: 72, icon: 'devicon-php-plain colored' },
      { name: 'REST API / GraphQL', level: 85, icon: 'devicon-graphql-plain colored' },
      { name: 'WebSockets', level: 70, icon: 'devicon-socketio-original colored' },
    ],
  },
  {
    id: 'data',
    name: 'Base de données',
    Icon: Database,
    accentColor: '#a855f7',
    gradientFrom: 'rgba(168, 85, 247, 0.15)',
    gradientTo: 'rgba(168, 85, 247, 0)',
    borderColor: 'rgba(168, 85, 247, 0.2)',
    glowColor: 'rgba(168, 85, 247, 0.4)',
    textColor: '#a855f7',
    skills: [
      { name: 'MySQL / PostgreSQL', level: 82, icon: 'devicon-mysql-plain colored' },
      { name: 'MongoDB / Redis', level: 75, icon: 'devicon-mongodb-plain colored' },
      { name: 'SQLite / Oracle DB', level: 70, icon: 'devicon-sqlite-plain colored' },
      { name: 'Prisma / Hibernate', level: 72, icon: 'devicon-prisma-original colored' },
      { name: 'Firebase / Supabase', level: 68, icon: 'devicon-firebase-plain colored' },
    ],
  },
  {
    id: 'devops',
    name: 'DevOps & Cloud',
    Icon: Cloud,
    accentColor: '#22c55e',
    gradientFrom: 'rgba(34, 197, 94, 0.15)',
    gradientTo: 'rgba(34, 197, 94, 0)',
    borderColor: 'rgba(34, 197, 94, 0.2)',
    glowColor: 'rgba(34, 197, 94, 0.4)',
    textColor: '#22c55e',
    skills: [
      { name: 'Git / GitHub Actions', level: 92, icon: 'devicon-github-original colored' },
      { name: 'Docker / Kubernetes', level: 74, icon: 'devicon-docker-plain colored' },
      { name: 'AWS / Vercel / Render', level: 70, icon: 'devicon-amazonwebservices-plain-wordmark colored' },
      { name: 'Linux / Bash', level: 78, icon: 'devicon-linux-plain colored' },
      { name: 'Nginx / CI/CD', level: 68, icon: 'devicon-nginx-original colored' },
    ],
  },
];

// ── Animated skill bar ─────────────────────────────────────────────────────
function SkillBar({
  name,
  level,
  icon,
  accentColor,
  index,
  inView,
}: {
  name: string;
  level: number;
  icon: string;
  accentColor: string;
  index: number;
  inView: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      className="group relative"
      initial={{ opacity: 0, x: -20 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <i className={`${icon} text-base`} style={{ fontSize: '16px' }} />
          <span className="text-xs font-mono text-gray-300 group-hover:text-white transition-colors duration-200">
            {name}
          </span>
        </div>
        <motion.span
          className="text-[10px] font-mono font-bold tabular-nums"
          style={{ color: accentColor }}
          animate={{ opacity: hovered ? 1 : 0.6 }}
        >
          {level}%
        </motion.span>
      </div>

      {/* Track */}
      <div
        className="w-full h-1.5 rounded-full overflow-hidden"
        style={{ background: 'rgba(255,255,255,0.05)' }}
        role="meter"
        aria-valuenow={level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Maîtrise de ${name} : ${level}%`}
      >
        {/* Fill */}
        <motion.div
          className="h-full rounded-full relative"
          initial={{ width: 0 }}
          animate={inView ? { width: `${level}%` } : { width: 0 }}
          transition={{ duration: 1.2, delay: index * 0.08 + 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: `linear-gradient(90deg, ${accentColor}60 0%, ${accentColor} 100%)`,
            boxShadow: hovered ? `0 0 12px ${accentColor}80` : 'none',
          }}
        >
          {/* Shimmer */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)',
              backgroundSize: '200% 100%',
            }}
            animate={inView ? { backgroundPosition: ['200% 0', '-200% 0'] } : {}}
            transition={{ duration: 1.8, delay: index * 0.08 + 0.5, ease: 'linear' }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}

// ── Category card ─────────────────────────────────────────────────────────
function CategoryCard({ category, index }: { category: typeof skillCategories[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  // amount: 0.3 ensures at least 30% of the card must be visible before triggering
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const [hovered, setHovered] = useState(false);
  const { Icon } = category;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative rounded-xl overflow-hidden cursor-default"
      style={{
        border: `1px solid ${hovered ? category.borderColor : 'rgba(255,255,255,0.06)'}`,
        transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
        boxShadow: hovered ? `0 0 40px ${category.glowColor}30, inset 0 0 40px ${category.gradientFrom}` : '0 0 0 transparent',
      }}
    >
      {/* Background gradient */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(ellipse at 0% 0%, ${category.gradientFrom} 0%, transparent 70%)`,
          opacity: hovered ? 1 : 0.4,
        }}
      />

      {/* Scanline overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
        }}
      />

      <div className="relative p-6 z-10" style={{ background: 'rgba(10,10,10,0.85)' }}>
        {/* Header */}
        <div className="flex items-center gap-3 mb-6 pb-4" style={{ borderBottom: `1px solid rgba(255,255,255,0.05)` }}>
          <motion.div
            className="flex items-center justify-center w-8 h-8 rounded-lg"
            style={{ background: `${category.accentColor}18`, border: `1px solid ${category.accentColor}30` }}
            animate={hovered ? { scale: [1, 1.15, 1], rotate: [0, -8, 8, 0] } : { scale: 1 }}
            transition={{ duration: 0.45 }}
          >
            <Icon className="w-4 h-4" style={{ color: category.accentColor }} />
          </motion.div>
          <div>
            <h3
              className="font-mono font-bold text-sm uppercase tracking-widest"
              style={{ color: category.textColor }}
            >
              {category.name}
            </h3>
            <div className="flex gap-1 mt-1">
              {category.skills.map((_, i) => (
                <motion.div
                  key={i}
                  className="h-0.5 rounded-full"
                  style={{ backgroundColor: category.accentColor, width: '12px' }}
                  initial={{ scaleX: 0 }}
                  animate={inView ? { scaleX: 1 } : {}}
                  transition={{ delay: 0.3 + i * 0.06 }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="space-y-4">
          {category.skills.map((skill, i) => (
            <SkillBar
              key={skill.name}
              name={skill.name}
              level={skill.level}
              icon={skill.icon}
              accentColor={category.accentColor}
              index={i}
              inView={inView}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ── Floating tech badge ────────────────────────────────────────────────────
function TechBadge({ tech, index }: { tech: { name: string; icon: string; color: string }; index: number }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-default group"
      style={{
        background: hovered ? `${tech.color}18` : 'rgba(255,255,255,0.03)',
        border: `1px solid ${hovered ? tech.color + '50' : 'rgba(255,255,255,0.06)'}`,
        transition: 'all 0.25s ease',
        boxShadow: hovered ? `0 0 16px ${tech.color}30` : 'none',
      }}
    >
      <i className={tech.icon} style={{ fontSize: '14px' }} />
      <span
        className="text-[11px] font-mono font-medium transition-colors duration-200"
        style={{ color: hovered ? tech.color : '#9ca3af' }}
      >
        {tech.name}
      </span>
    </motion.div>
  );
}

// ── Additional technologies from GitHub ────────────────────────────────────
const baseTechStack = [
  { name: 'Three.js', icon: 'devicon-threejs-original colored', color: '#ffffff' },
  { name: 'React Native', icon: 'devicon-react-original colored', color: '#61dafb' },
  { name: 'Next.js', icon: 'devicon-nextjs-original colored', color: '#ffffff' },
  { name: 'Vite', icon: 'devicon-vitejs-plain colored', color: '#646cff' },
  { name: 'Bootstrap', icon: 'devicon-bootstrap-plain colored', color: '#7952b3' },
  { name: 'GSAP', icon: 'devicon-javascript-plain colored', color: '#88ce02' },
  { name: 'Framer Motion', icon: 'devicon-framermotion-original colored', color: '#0055ff' },
  { name: 'Pandas', icon: 'devicon-pandas-original colored', color: '#150458' },
  { name: 'Redis', icon: 'devicon-redis-plain colored', color: '#dc382d' },
  { name: 'Oracle DB', icon: 'devicon-oracle-original colored', color: '#f80000' },
  { name: 'Selenium', icon: 'devicon-selenium-original colored', color: '#43b02a' },
  { name: 'Kubernetes', icon: 'devicon-kubernetes-plain colored', color: '#326ce5' },
  { name: 'AWS', icon: 'devicon-amazonwebservices-plain-wordmark colored', color: '#ff9900' },
  { name: 'Figma', icon: 'devicon-figma-plain colored', color: '#f24e1e' },
  { name: 'Nginx', icon: 'devicon-nginx-original colored', color: '#009639' },
  { name: 'C', icon: 'devicon-c-plain colored', color: '#a8b9cc' },
  { name: 'Bash', icon: 'devicon-bash-plain colored', color: '#4eaa25' },
  { name: 'Postman', icon: 'devicon-postman-plain colored', color: '#ff6c37' },
];

export function Skills() {
  const { topLanguages } = useGithub();
  const sectionRef = useRef<HTMLElement>(null);
  const headerInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const globeRef = useRef<HTMLDivElement>(null);
  const globeInView = useInView(globeRef, { once: true, margin: '-50px' });

  const techStack = useMemo(() => {
    const existing = new Set(baseTechStack.map(t => t.name.toLowerCase()));
    const DEVICON_MAP: Record<string, { icon: string; color: string }> = {
      'TypeScript': { icon: 'devicon-typescript-plain colored', color: '#3178c6' },
      'JavaScript': { icon: 'devicon-javascript-plain colored', color: '#f1e05a' },
      'Python': { icon: 'devicon-python-plain colored', color: '#3572a5' },
      'Jupyter Notebook': { icon: 'devicon-jupyter-plain colored', color: '#da5b0b' },
      'HTML': { icon: 'devicon-html5-plain colored', color: '#e34c26' },
      'CSS': { icon: 'devicon-css3-plain colored', color: '#563d7c' },
      'Java': { icon: 'devicon-java-plain colored', color: '#b07219' },
      'PHP': { icon: 'devicon-php-plain colored', color: '#4f5d95' },
      'C': { icon: 'devicon-c-plain colored', color: '#555555' },
      'C++': { icon: 'devicon-cplusplus-plain colored', color: '#f34b7d' },
      'Shell': { icon: 'devicon-bash-plain colored', color: '#89e051' },
      'Vue': { icon: 'devicon-vuejs-plain colored', color: '#41b883' },
      'Ruby': { icon: 'devicon-ruby-plain colored', color: '#701516' },
      'Dart': { icon: 'devicon-dart-plain colored', color: '#00b4ab' },
    };

    const combined = [...baseTechStack];
    topLanguages.forEach(lang => {
      if (!existing.has(lang.toLowerCase()) && DEVICON_MAP[lang]) {
        combined.push({ name: lang, ...DEVICON_MAP[lang] });
        existing.add(lang.toLowerCase());
      }
    });

    return combined;
  }, [topLanguages]);

  return (
    <section
      ref={sectionRef}
      id="skills"
      aria-labelledby="skills-heading"
      className="min-h-screen py-16 sm:py-24 px-4 sm:px-6 lg:px-12 relative overflow-hidden"
    >
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(ellipse, rgba(0,240,255,0.05) 0%, transparent 70%)' }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(ellipse, rgba(249,115,22,0.05) 0%, transparent 70%)' }}
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Section header */}
        <motion.div
          className="flex items-center gap-4 mb-16"
          initial={{ opacity: 0, y: -20 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          >
            <Cpu className="w-6 h-6 text-orange-400" aria-hidden="true" />
          </motion.div>
          <div>
            <h2
              id="skills-heading"
              className="font-mono text-2xl lg:text-3xl font-bold"
            >
              <span className="text-gray-500" aria-hidden="true">#</span>{' '}
              <span className="bg-linear-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Compétences
              </span>
            </h2>
            <motion.div
              className="h-px mt-2 rounded-full"
              style={{ background: 'linear-gradient(90deg, #00f0ff, #f97316, transparent)' }}
              initial={{ width: 0 }}
              animate={headerInView ? { width: '200px' } : {}}
              transition={{ duration: 1, delay: 0.3 }}
            />
          </div>
        </motion.div>

        {/* ── Skill categories ── */}
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5 mb-12">
          {skillCategories.map((category, index) => (
            <CategoryCard key={category.id} category={category} index={index} />
          ))}
        </div>

        {/* ── Additional tech from GitHub ── */}
        <motion.div
          className="mb-20 relative rounded-xl overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
          style={{
            background: 'rgba(10,10,10,0.85)',
            border: '1px solid rgba(255,255,255,0.05)',
          }}
        >
          {/* Gradient top border */}
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, #00f0ff50, #f9731650, transparent)' }}
          />

          <div className="p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
              <h3 className="font-mono text-xs text-gray-400 uppercase tracking-widest">
                Technologies de l'Écosystème
              </h3>
              <div
                className="ml-auto text-[10px] font-mono px-2 py-0.5 rounded"
                style={{ background: 'rgba(0,240,255,0.1)', color: '#00f0ff', border: '1px solid rgba(0,240,255,0.2)' }}
              >
                Sync GitHub ✓
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {techStack.map((tech, i) => (
                <TechBadge key={tech.name} tech={tech} index={i} />
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── 3D Globe ── */}
        <div
          ref={globeRef}
          className="relative mt-24 lg:mt-32"
          aria-label="Globe 3D interactif des compétences — glisser pour explorer"
        >
          {/* Globe container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={globeInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="h-[350px] sm:h-[450px] md:h-[600px] lg:h-[680px] w-full flex items-center justify-center relative overflow-visible"
          >
            {/* Outer ring decoration */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none shadow-[0_0_80px_rgba(0,240,255,0.05)] w-[320px] h-[320px] sm:w-[420px] sm:h-[420px] md:w-[520px] md:h-[520px]"
              style={{
                border: '1px solid rgba(0,240,255,0.06)',
              }}
            />
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none w-[380px] h-[380px] sm:w-[500px] sm:h-[500px] md:w-[600px] md:h-[600px]"
              style={{
                border: '1px solid rgba(249,115,22,0.04)',
              }}
            />

            <div className="absolute -inset-4 sm:-inset-10 md:-inset-20 overflow-visible">
              <Globe />
            </div>
          </motion.div>

          {/* Instruction banner */}
          <motion.div
            className="flex justify-center mt-10 mb-20 pointer-events-none text-center px-4"
            initial={{ opacity: 0, y: 10 }}
            animate={globeInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.8 }}
            aria-hidden="true"
          >
            <div
              className="flex items-center gap-2.5 sm:gap-3"
              style={{
                background: 'rgba(5,5,5,0.9)',
                backdropFilter: 'blur(12px)',
                padding: '10px 16px',
                borderRadius: '999px',
                border: '1px solid rgba(0,240,255,0.3)',
                boxShadow: '0 0 30px rgba(0,240,255,0.15)',
              }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <GlobeIcon className="w-4 h-4 text-teal-400 shrink-0" />
              </motion.div>
              <span className="font-mono text-[10px] sm:text-xs font-medium tracking-wide text-teal-300">
                Glisser pour explorer l'univers des compétences
              </span>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
