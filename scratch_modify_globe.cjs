const fs = require('fs');

let c = fs.readFileSync('src/components/Globe.tsx', 'utf8');

// 1. Imports
c = c.replace(
  "import { useMemo, useRef, useEffect, useState, Suspense } from 'react';",
  "import { useMemo, useRef, useEffect, useState, Suspense } from 'react';\nimport { useGithub, DEVICON_MAPPING } from '../hooks/useGithub';"
);

// 2. Rename skillsData to defaultSkillsData
c = c.replace(
  "const skillsData = [",
  "const defaultSkillsData = ["
);

// 3. Remove global SKILL_POSITIONS computation
c = c.replace(
  "const SKILL_POSITIONS = fibonacciSphere(skillsData.length, RADIUS);",
  ""
);

// 4. Update GlobeRunner
c = c.replace(
  "function GlobeRunner() {",
  "function GlobeRunner({ positions }: { positions: THREE.Vector3[] }) {"
);
c = c.replace(
  /SKILL_POSITIONS/g,
  "positions"
);
c = c.replace(
  /skillsData\.length/g,
  "positions.length"
);

// 5. Update Scene
c = c.replace(
  "function Scene() {",
  "function Scene({ skillsData, positions }: { skillsData: any[], positions: THREE.Vector3[] }) {"
);
c = c.replace(
  "const positions = SKILL_POSITIONS;",
  ""
);

// 6. Pass skillsData down in Scene
c = c.replace(
  "skill={skillsData[i]}",
  "skill={skillsData[i]}"
);

// 7. Update Globe export
const newGlobe = `export function Globe() {
  const { topLanguages } = useGithub();

  const combinedSkillsData = useMemo(() => {
    const base = [...defaultSkillsData];
    const currentNames = new Set(base.map(s => s.name.toLowerCase()));
    
    topLanguages.forEach(lang => {
      if (!currentNames.has(lang.toLowerCase())) {
        base.push({ 
          name: lang, 
          icon: DEVICON_MAPPING[lang] || 'devicon-github-original colored' 
        });
        currentNames.add(lang.toLowerCase());
      }
    });
    
    return base;
  }, [topLanguages]);

  const positions = useMemo(() => fibonacciSphere(combinedSkillsData.length, RADIUS), [combinedSkillsData.length]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'visible' }} className="cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ position: [0, 0, 9.2], fov: 44 }}
        style={{ background: 'transparent', overflow: 'visible' }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 6, 4]} intensity={1.5} color="#ffffff" />
        <directionalLight position={[0, -5, 5]} intensity={1.5} color="#ffffff" />
        <pointLight position={[5, 3, 5]} intensity={1.0} color="#00f0ff" distance={15} />
        <pointLight position={[-5, -4, 5]} intensity={0.8} color="#60a5fa" distance={15} />
        <Scene skillsData={combinedSkillsData} positions={positions} />
      </Canvas>
    </div>
  );
}`;

c = c.replace(
  /export function Globe\(\) \{[\s\S]*\}\s*$/,
  newGlobe
);

// Replace GlobeRunner call in Scene
c = c.replace(
  "<GlobeRunner />",
  "<GlobeRunner positions={positions} />"
);

fs.writeFileSync('src/components/Globe.tsx', c);
console.log('Globe.tsx updated successfully!');
