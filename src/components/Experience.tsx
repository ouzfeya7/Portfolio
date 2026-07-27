import { GitBranch, Calendar, FileCode, GitCommitHorizontal, Award } from 'lucide-react';

const experiences = [
  {
    id: 'dic1',
    hash: 'd1c2e3f',
    branch: 'HEAD -> cycle-ingenieur',
    date: 'Octobre 2025 – Juillet 2028',
    institution: 'École Supérieure Polytechnique — Dakar',
    degree: 'Élève Ingénieur de Conception en Informatique',
    mention: 'Passage\u00A0en\u00A0DIC\u00A02 · Formation\u00A0en\u00A0cours',
    description:
      'Cycle d’ingénieur de conception en 3 ans à l’ESP de Dakar. Première année (DIC 1) validée avec succès : projets d’ingénierie logicielle en équipe, développement full-stack (React, Spring Boot, Java), CI/CD (Docker, Git) et tests automatisés. Préparation à l’entrée en DIC 2 pour approfondir l’architecture des systèmes d’information.',
    tags: ['React', 'TypeScript', 'Java', 'Spring Boot', 'REST API', 'SQL (MySQL/Oracle)', 'Docker', 'CI/CD', 'Git/GitHub', 'JUnit', 'Jest'],
    metrics: 'Cycle Ingénieur en 3 ans · DIC 1 validé',
  },
  {
    id: 'dut2',
    hash: 'c3d4e5f',
    branch: 'HEAD -> dut-informatique',
    date: '2024 – 2025',
    institution: 'École Supérieure Polytechnique — Dakar',
    degree: 'Diplôme Universitaire de Technologie (DUT 2 — Option Informatique)',
    mention: 'Option\u00A0Informatique · Mention\u00A0:\u00A0Très\u00A0Bien',
    description:
      'Formation intensive en génie logiciel, algorithmique avancée et conception de systèmes d’information. Développement d’applications web full-stack, administration de bases de données relationnelles et NoSQL, architecture réseau et programmation orientée objet avec méthodologies agiles.',
    tags: ['C/C++', 'Java', 'Python', 'PHP / Laravel', 'JavaScript / React', 'SQL & NoSQL', 'Algorithmique Avancée', 'UML / Conception', 'Linux & Réseaux', 'Méthodologies Agiles'],
    metrics: 'Formation technique d’excellence · Option Informatique',
  },
  {
    id: 'baccalaureat',
    hash: 'b2c3d4e',
    branch: 'HEAD -> baccalaureat-s1',
    date: '2022 – 2023',
    institution: 'Lycée Abdoulaye Sadji de Rufisque',
    degree: 'Baccalauréat Scientifique (Niveau Terminale)',
    mention: 'Série\u00A0S1 · Mention\u00A0:\u00A0Assez\u00A0Bien',
    description:
      'Formation scientifique et multidisciplinaire d’excellence axée sur les mathématiques avancées, les sciences physiques, la chimie et les SVT (Série S1), conjuguée à un solide enseignement en philosophie et lettres. Développement d’une rigueur analytique poussée, d’un fort esprit critique et d’une solide culture générale.',
    tags: ['Mathématiques Avancées', 'Sciences Physiques', 'Chimie', 'SVT', 'Philosophie', 'Français & Anglais', 'Histoire-Géographie', 'Logique Scientifique', 'Série S1'],
    metrics: 'Lycée Abdoulaye Sadji de Rufisque · Série S1',
  },
];

export function Experience() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="min-h-screen py-20 px-6 lg:px-12 relative overflow-hidden"
    >
      {/* Subtle grid */}
      <div
        className="absolute inset-0 grid-bg opacity-20 pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-5xl mx-auto relative z-10">

        {/* Section header */}
        <div className="flex items-center gap-4 mb-16">
          <GitBranch className="w-6 h-6 text-orange-400" aria-hidden="true" />
          <h2
            id="experience-heading"
            className="font-mono text-2xl lg:text-3xl font-bold"
          >
            <span className="text-gray-500" aria-hidden="true">$</span> git log --stat
          </h2>
        </div>

        {/* Timeline */}
        <ol
          className="relative pl-8 lg:pl-0"
          aria-label="Chronologie de formation et d'expérience"
        >
          {/* Vertical line — desktop center, mobile left */}
          <div
            className="absolute left-8 lg:left-1/2 top-0 bottom-0 w-px bg-orange-900/50 transform -translate-x-1/2 hidden lg:block"
            aria-hidden="true"
          />
          <div
            className="absolute left-8 top-0 bottom-0 w-px bg-orange-900/50 lg:hidden"
            aria-hidden="true"
          />

          <div className="space-y-16">
            {experiences.map((exp, index) => (
              <li
                key={exp.id}
                className={`relative flex flex-col lg:flex-row${index % 2 === 0 ? '-reverse' : ''} items-center gap-10`}
              >
                {/* Date badge — desktop */}
                <div className="hidden lg:flex w-1/2 justify-start">
                  <div className="flex items-center gap-2 bg-[#1e1e1e] px-4 py-2 rounded-full border border-orange-500/20">
                    <Calendar className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                    <span className="font-mono text-xs text-gray-400">{exp.date}</span>
                  </div>
                </div>

                {/* Timeline dot */}
                <div
                  className="absolute left-8 lg:left-1/2 transform -translate-x-1/2 flex items-center justify-center z-10"
                  aria-hidden="true"
                >
                  <div className="w-4 h-4 rounded-full bg-[#0a0a0a] border-2 border-orange-500 relative ring-4 ring-bg-main">
                    <div className="absolute inset-0 bg-orange-400 rounded-full opacity-20" />
                  </div>
                </div>

                {/* Content card */}
                <div className="w-full lg:w-1/2 pl-12 lg:pl-0">
                  <div className="relative group lg:mr-10">
                    {/* Connector line — desktop */}
                    <div
                      className="hidden lg:block absolute top-6 w-10 h-px bg-orange-500/30 -right-10"
                      aria-hidden="true"
                    />

                    <article className="bg-[#1e1e1e] rounded-lg border border-white/5 overflow-hidden hover:border-orange-500/30 transition-all duration-300 shadow-xl group-hover:shadow-2xl hover:-translate-y-1">

                      {/* Card header — git-style */}
                      <div className="bg-[#252526] px-4 py-2 border-b border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-yellow-500">{exp.hash}</span>
                          <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-mono border border-blue-500/20">
                            {exp.branch}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-gray-500">
                          {exp.institution.split('—')[1]?.trim() || exp.institution}
                        </span>
                      </div>

                      {/* Card body */}
                      <div className="p-6">
                        {/* Date — mobile */}
                        <div className="lg:hidden mb-4 flex items-center gap-2 text-xs text-gray-500 font-mono">
                          <Calendar className="w-3 h-3" aria-hidden="true" />
                          {exp.date}
                        </div>

                        <h3 className="text-lg font-bold text-white mb-1 group-hover:text-orange-400 transition-colors">
                          {exp.degree}
                        </h3>
                        <p className="text-gray-500 font-normal text-sm">{exp.institution}</p>

                        {/* Mention / GPA */}
                        <div className="flex items-center gap-2 mt-1.5 mb-4">
                          <Award className="w-3.5 h-3.5 text-teal-400 shrink-0" aria-hidden="true" />
                          <p className="text-sm text-teal-400 font-mono leading-relaxed">{exp.mention}</p>
                        </div>

                        <p className="leading-relaxed border-l-2 border-orange-500/20 pl-4 py-1 font-mono text-sm text-gray-400">
                          {exp.description}
                        </p>

                        {/* Tech tags */}
                        <div className="mt-6 flex flex-wrap gap-2" role="list" aria-label="Technologies utilisées">
                          {exp.tags.map((tech) => (
                            <span
                              key={tech}
                              role="listitem"
                              className="px-2 py-1 text-[10px] font-mono rounded bg-orange-500/5 text-orange-300 border border-orange-500/20"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Card footer */}
                      <div className="bg-[#111] px-4 py-2 border-t border-white/5 flex items-center gap-4 text-[10px] font-mono text-gray-500">
                        <div className="flex items-center gap-1">
                          <FileCode className="w-3 h-3" aria-hidden="true" />
                          <span>{exp.metrics}</span>
                        </div>
                      </div>
                    </article>
                  </div>
                </div>
              </li>
            ))}
          </div>

          {/* Initial commit marker */}
          <div className="mt-16 text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1e1e1e] border border-white/5 text-xs font-mono text-gray-400 hover:text-orange-400 transition-colors hover:border-orange-500/50">
              <GitCommitHorizontal className="w-4 h-4" aria-hidden="true" />
              <span>Commit initial — Bonjour le monde !</span>
            </div>
          </div>
        </ol>
      </div>
    </section>
  );
}
