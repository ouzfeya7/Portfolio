import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export function Section3D({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  // When scrolling down, the section comes from the bottom (start end) -> 0
  // It reaches full visibility in the middle -> 0.25 to 0.75
  // It leaves through the top (end start) -> 1
  
  const opacity = useTransform(scrollYProgress, [0, 0.15, 0.85, 1], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.15, 0.85, 1], [0.75, 1, 1, 0.75]);
  const rotateX = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [35, 0, 0, -35]);
  const y = useTransform(scrollYProgress, [0, 0.15, 0.85, 1], ['15%', '0%', '0%', '-15%']);
  const filter = useTransform(scrollYProgress, [0, 0.15, 0.85, 1], ['blur(10px)', 'blur(0px)', 'blur(0px)', 'blur(10px)']);

  return (
    <div ref={ref} className="relative w-full" style={{ perspective: "2000px" }}>
      <motion.div
        style={{
          opacity,
          scale,
          rotateX,
          y,
          filter,
          transformStyle: "preserve-3d",
          position: 'relative',
        }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
