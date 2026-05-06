import { useEffect, useRef } from 'react';

interface Ball {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  el: HTMLDivElement;
}

const BALLS = [
  { size: 16, speed: 0.25, opacity: 0.9, blur: 0 },    // lead ball
  { size: 10, speed: 0.15, opacity: 0.65, blur: 2 },   // middle
  { size: 6,  speed: 0.1, opacity: 0.45, blur: 4 },    // tail
];

export function CustomCursor() {
  const ballRefs = useRef<Ball[]>([]);
  const rafRef = useRef<number>(0);
  const mouseRef = useRef({ x: -200, y: -200 });
  const isHoveringRef = useRef(false);

  useEffect(() => {
    // Detect touch device
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    // Hide default cursor site-wide
    document.body.style.cursor = 'none';

    // Create ball DOM elements
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;top:0;left:0;pointer-events:none;z-index:99999;';
    document.body.appendChild(container);

    ballRefs.current = BALLS.map(({ size, opacity, blur }) => {
      const el = document.createElement('div');
      // Default: Orange glow
      el.style.cssText = `
        position: fixed;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 35%, #fff 0%, rgba(0,240,255,0.9) 60%, rgba(0,240,255,0.3) 100%);
        opacity: ${opacity};
        filter: blur(${blur}px);
        pointer-events: none;
        transform: translate(-50%, -50%);
        will-change: transform, left, top, width, height, background;
        mix-blend-mode: screen;
        box-shadow: 0 0 ${size}px rgba(0,240,255,0.4), 0 0 ${size * 2}px rgba(0,240,255,0.15);
        transition: width 0.3s cubic-bezier(0.25, 1, 0.5, 1), height 0.3s cubic-bezier(0.25, 1, 0.5, 1), background 0.3s ease, opacity 0.3s ease;
      `;
      container.appendChild(el);
      return { x: -200, y: -200, targetX: -200, targetY: -200, el };
    });

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      
      const target = e.target as HTMLElement;
      const isInteractive = target.closest('a, button, input, textarea, [role="button"], .interactive');
      
      if (isInteractive && !isHoveringRef.current) {
        isHoveringRef.current = true;
        ballRefs.current.forEach((ball, i) => {
          if (i === 0) {
            ball.el.style.width  = `${BALLS[i].size * 1.2}px`;
            ball.el.style.height = `${BALLS[i].size * 1.2}px`;
            ball.el.style.background = `radial-gradient(circle at 35% 35%, #fff 0%, rgba(255,183,3,0.9) 60%, rgba(255,183,3,0.3) 100%)`;
            ball.el.style.boxShadow = `0 0 ${BALLS[i].size}px rgba(255,183,3,0.4)`;
            ball.el.style.mixBlendMode = 'normal';
          } else {
            ball.el.style.opacity = '0';
          }
        });
      } else if (!isInteractive && isHoveringRef.current) {
        isHoveringRef.current = false;
        ballRefs.current.forEach((ball, i) => {
          ball.el.style.width  = `${BALLS[i].size}px`;
          ball.el.style.height = `${BALLS[i].size}px`;
          ball.el.style.background = `radial-gradient(circle at 35% 35%, #fff 0%, rgba(0,240,255,0.9) 60%, rgba(0,240,255,0.3) 100%)`;
          ball.el.style.boxShadow = `0 0 ${BALLS[i].size}px rgba(0,240,255,0.4)`;
          ball.el.style.mixBlendMode = 'screen';
          ball.el.style.opacity = String(BALLS[i].opacity);
        });
      }
    };

    const onMouseDown = () => {
      ballRefs.current.forEach((ball, i) => {
        const baseSize = BALLS[i].size * 0.6;
        ball.el.style.width  = `${baseSize}px`;
        ball.el.style.height = `${baseSize}px`;
      });
    };

    const onMouseUp = () => {
      ballRefs.current.forEach((ball, i) => {
        const baseSize = isHoveringRef.current && i === 0 ? BALLS[i].size * 1.2 : BALLS[i].size;
        ball.el.style.width  = `${baseSize}px`;
        ball.el.style.height = `${baseSize}px`;
      });
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    // Animation loop with lerp (linear interpolation)
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const animate = () => {
      const balls = ballRefs.current;

      // Ball 0 follows the mouse
      balls[0].targetX = mouseRef.current.x;
      balls[0].targetY = mouseRef.current.y;

      // Each subsequent ball follows the previous
      for (let i = 1; i < balls.length; i++) {
        balls[i].targetX = balls[i - 1].x;
        balls[i].targetY = balls[i - 1].y;
      }

      // Lerp each ball toward its target
      for (let i = 0; i < balls.length; i++) {
        balls[i].x = lerp(balls[i].x, balls[i].targetX, BALLS[i].speed);
        balls[i].y = lerp(balls[i].y, balls[i].targetY, BALLS[i].speed);
        balls[i].el.style.left = `${balls[i].x}px`;
        balls[i].el.style.top  = `${balls[i].y}px`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      document.body.removeChild(container);
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  return null;
}
