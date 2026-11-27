import { useEffect, useRef } from 'react';
import { animate, createTimer } from 'animejs';
import { Sparkles, Star } from 'lucide-react';

export function FloatingOrbs() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const orbs = containerRef.current.querySelectorAll('.floating-orb');

    orbs.forEach((orb, i) => {
      // Loop floating animation with varied delays and distance
      animate(orb as HTMLElement, {
        translateY: [-(12 + i * 6), 12 + i * 6],
        translateX: [-(8 + i * 4), 8 + i * 4],
        scale: [0.92, 1.08],
        opacity: [0.35, 0.75],
        alternate: true,
        loop: true,
        duration: 3200 + i * 700,
        ease: 'inOutSine',
      });
    });

    // Slow continuous rotation timer on the star shapes
    const stars = containerRef.current.querySelectorAll('.rotating-star');
    stars.forEach((star, i) => {
      createTimer({
        duration: 8000 + i * 3000,
        loop: true,
        onUpdate: (self: any) => {
          const deg = (self.progress || 0) * 360;
          (star as HTMLElement).style.transform = `rotate(${deg}deg)`;
        },
      });
    });
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      {/* Orb 1 */}
      <div
        className="floating-orb"
        style={{
          position: 'absolute',
          top: '12%',
          left: '15%',
          width: 140,
          height: 140,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(234, 179, 8, 0.35) 0%, rgba(234, 179, 8, 0) 70%)',
          filter: 'blur(16px)',
        }}
      />
      {/* Orb 2 */}
      <div
        className="floating-orb"
        style={{
          position: 'absolute',
          bottom: '18%',
          right: '12%',
          width: 220,
          height: 220,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(37, 99, 235, 0.45) 0%, rgba(37, 99, 235, 0) 70%)',
          filter: 'blur(20px)',
        }}
      />
      {/* Orb 3 */}
      <div
        className="floating-orb"
        style={{
          position: 'absolute',
          top: '55%',
          left: '60%',
          width: 110,
          height: 110,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(244, 63, 94, 0.3) 0%, rgba(244, 63, 94, 0) 70%)',
          filter: 'blur(14px)',
        }}
      />
      {/* Rotating Icon 1 */}
      <div
        className="rotating-star"
        style={{
          position: 'absolute',
          top: '25%',
          right: '20%',
          color: 'rgba(250, 204, 21, 0.35)',
        }}
      >
        <Sparkles size={24} />
      </div>
      {/* Rotating Icon 2 */}
      <div
        className="rotating-star"
        style={{
          position: 'absolute',
          bottom: '30%',
          left: '28%',
          color: 'rgba(255, 255, 255, 0.3)',
        }}
      >
        <Star size={18} fill="currentColor" />
      </div>
    </div>
  );
}
