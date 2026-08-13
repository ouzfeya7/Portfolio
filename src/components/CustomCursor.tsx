import { useEffect, useRef } from 'react';

interface Ball {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  el: HTMLDivElement;
}

interface BallConfig {
  size: number;
  speed: number;
  opacity: number;
  blur: number;
  border: string;
  bg: string;
  shadow: string;
  blend: string;
  hoverSize: number;
  hoverBorder: string;
  hoverBg: string;
  hoverShadow: string;
  hoverOpacity: number;
}

const BALLS: BallConfig[] = [
  // Ball 0: Lead Core (INSTANT speed 1.0, high contrast white border & vibrant cyan core)
  {
    size: 20,
    speed: 1.0,
    opacity: 1.0,
    blur: 0,
    border: '1.5px solid rgba(255, 255, 255, 0.95)',
    bg: 'radial-gradient(circle at 35% 35%, #ffffff 0%, #00f0ff 65%, rgba(0,240,255,0.9) 100%)',
    shadow: '0 0 15px rgba(0,240,255,0.8), 0 0 30px rgba(0,240,255,0.4), inset 0 0 6px #fff',
    blend: 'normal',
    hoverSize: 28,
    hoverBorder: '2px solid #ffffff',
    hoverBg: 'radial-gradient(circle at 35% 35%, #ffffff 0%, #ffb703 65%, rgba(255,183,3,0.9) 100%)',
    hoverShadow: '0 0 20px #ffb703, 0 0 40px rgba(255,183,3,0.5), inset 0 0 8px #fff',
    hoverOpacity: 1.0,
  },
  // Ball 1: HUD Reticle Ring (smooth trailing follow speed 0.22)
  {
    size: 38,
    speed: 0.22,
    opacity: 0.75,
    blur: 0,
    border: '1px solid rgba(0, 240, 255, 0.55)',
    bg: 'radial-gradient(circle, rgba(0,240,255,0.15) 0%, transparent 70%)',
    shadow: '0 0 15px rgba(0,240,255,0.25)',
    blend: 'screen',
    hoverSize: 52,
    hoverBorder: '1.5px solid rgba(255, 183, 3, 0.65)',
    hoverBg: 'radial-gradient(circle, rgba(255,183,3,0.2) 0%, transparent 70%)',
    hoverShadow: '0 0 25px rgba(255,183,3,0.35)',
    hoverOpacity: 0.85,
  },
  // Ball 2: Soft Cyan Glow Trail (speed 0.12)
  {
    size: 14,
    speed: 0.12,
    opacity: 0.5,
    blur: 3,
    border: 'none',
    bg: '#00f0ff',
    shadow: '0 0 10px #00f0ff',
    blend: 'screen',
    hoverSize: 14,
    hoverBorder: 'none',
    hoverBg: '#ffb703',
    hoverShadow: '0 0 10px #ffb703',
    hoverOpacity: 0, // hide tail on hover for crisp reticle focus
  },
];

export function CustomCursor() {
  const ballRefs = useRef<Ball[]>([]);
  const rafRef = useRef<number>(0);
  const mouseRef = useRef({ x: -200, y: -200 });
  const isHoveringRef = useRef(false);

  useEffect(() => {
    // ── Skip on touch devices (cursor is irrelevant) ────────────────
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    // ── Respect prefers-reduced-motion ──────────────────────────────
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Hide default cursor site-wide
    document.body.style.cursor = 'none';

    // Create container for cursor elements
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;top:0;left:0;pointer-events:none;z-index:99999;';
    container.setAttribute('aria-hidden', 'true'); // hide from screen readers
    document.body.appendChild(container);

    ballRefs.current = BALLS.map((config) => {
      const el = document.createElement('div');
      el.setAttribute('aria-hidden', 'true');
      el.style.cssText = `
        position: fixed;
        width: ${config.size}px;
        height: ${config.size}px;
        border-radius: 50%;
        border: ${config.border};
        background: ${config.bg};
        opacity: ${config.opacity};
        filter: blur(${config.blur}px);
        pointer-events: none;
        transform: translate(-50%, -50%);
        will-change: left, top;
        mix-blend-mode: ${config.blend};
        box-shadow: ${config.shadow};
        transition: width 0.25s cubic-bezier(0.25, 1, 0.5, 1), height 0.25s cubic-bezier(0.25, 1, 0.5, 1), background 0.25s ease, border 0.25s ease, opacity 0.25s ease, box-shadow 0.25s ease;
      `;
      container.appendChild(el);
      return { x: -200, y: -200, targetX: -200, targetY: -200, el };
    });

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };

      const target = e.target as HTMLElement;
      const isInteractive = target.closest(
        'a, button, input, textarea, [role="button"], [role="listitem"], .interactive, [tabindex]'
      );

      if (isInteractive && !isHoveringRef.current) {
        isHoveringRef.current = true;
        ballRefs.current.forEach((ball, i) => {
          const config = BALLS[i];
          ball.el.style.width = `${config.hoverSize}px`;
          ball.el.style.height = `${config.hoverSize}px`;
          ball.el.style.border = config.hoverBorder;
          ball.el.style.background = config.hoverBg;
          ball.el.style.boxShadow = config.hoverShadow;
          ball.el.style.opacity = String(config.hoverOpacity);
        });
      } else if (!isInteractive && isHoveringRef.current) {
        isHoveringRef.current = false;
        ballRefs.current.forEach((ball, i) => {
          const config = BALLS[i];
          ball.el.style.width = `${config.size}px`;
          ball.el.style.height = `${config.size}px`;
          ball.el.style.border = config.border;
          ball.el.style.background = config.bg;
          ball.el.style.boxShadow = config.shadow;
          ball.el.style.opacity = String(config.opacity);
        });
      }
    };

    const onMouseDown = () => {
      ballRefs.current.forEach((ball, i) => {
        const config = BALLS[i];
        const baseSize = (isHoveringRef.current ? config.hoverSize : config.size) * 0.75;
        ball.el.style.width = `${baseSize}px`;
        ball.el.style.height = `${baseSize}px`;
      });
    };

    const onMouseUp = () => {
      ballRefs.current.forEach((ball, i) => {
        const config = BALLS[i];
        const baseSize = isHoveringRef.current ? config.hoverSize : config.size;
        ball.el.style.width = `${baseSize}px`;
        ball.el.style.height = `${baseSize}px`;
      });
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });

    // ── Animation loop ───────────────────────────────────────────────
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const animate = () => {
      const balls = ballRefs.current;

      // Ball 0 follows mouse directly
      balls[0].targetX = mouseRef.current.x;
      balls[0].targetY = mouseRef.current.y;

      // Each subsequent ball follows the previous one (chain effect)
      for (let i = 1; i < balls.length; i++) {
        balls[i].targetX = balls[i - 1].x;
        balls[i].targetY = balls[i - 1].y;
      }

      // Lerp each ball toward its target
      for (let i = 0; i < balls.length; i++) {
        if (BALLS[i].speed >= 1.0) {
          // Instant tracking for lead ball (ZERO latency / 100% precision)
          balls[i].x = balls[i].targetX;
          balls[i].y = balls[i].targetY;
        } else {
          balls[i].x = lerp(balls[i].x, balls[i].targetX, BALLS[i].speed);
          balls[i].y = lerp(balls[i].y, balls[i].targetY, BALLS[i].speed);
        }
        balls[i].el.style.left = `${balls[i].x}px`;
        balls[i].el.style.top = `${balls[i].y}px`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      if (document.body.contains(container)) {
        document.body.removeChild(container);
      }
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  return null;
}
