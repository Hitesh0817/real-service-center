import React, { useEffect, useRef, useState } from 'react';

interface Scroll3DSectionProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number; // degree of tilt (default: 5)
  depth?: number; // translateZ depth in px (default: 25)
}

export const Scroll3DSection: React.FC<Scroll3DSectionProps> = ({
  children,
  className = '',
  intensity = 5,
  depth = 28,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTransform, setScrollTransform] = useState({
    rotateX: 0,
    translateY: 0,
    translateZ: 0,
    scale: 1,
    opacity: 1,
  });

  useEffect(() => {
    let animationFrameId: number;

    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight =
        typeof window !== 'undefined' && window.innerHeight > 0
          ? window.innerHeight
          : document?.documentElement?.clientHeight || 800;

      // Calculate progress of element through viewport:
      // -1 when below viewport, 0 when centered, +1 when above viewport
      const elementCenter = rect.top + rect.height / 2;
      const viewportCenter = windowHeight / 2;
      const distanceFromCenter = elementCenter - viewportCenter;
      const denom = Math.max(windowHeight * 0.75, 200);
      const rawRatio = denom > 0 ? distanceFromCenter / denom : 0;
      const clampedDistance = Number.isFinite(rawRatio)
        ? Math.max(-1.2, Math.min(1.2, rawRatio))
        : 0;

      // Real 3D rotational tilt & forward elevation as element enters and centers
      const safeClamped = Number.isFinite(clampedDistance) ? clampedDistance : 0;
      const rotX = safeClamped * -intensity;
      const normalizedFactor = Math.max(0, 1 - Math.abs(safeClamped));
      const transZ = normalizedFactor * depth;
      const transY = safeClamped * -12;
      const scale = 0.98 + normalizedFactor * 0.02;

      setScrollTransform({
        rotateX: Number.isFinite(rotX) ? rotX : 0,
        translateY: Number.isFinite(transY) ? transY : 0,
        translateZ: Number.isFinite(transZ) ? transZ : 0,
        scale: Number.isFinite(scale) ? scale : 1,
        opacity: 1,
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(handleScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    handleScroll(); // Initial position

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [intensity, depth]);

  return (
    <div
      className="w-full relative"
      style={{ perspective: '1400px' }}
    >
      <div
        ref={containerRef}
        className={`preserve-3d transition-all duration-200 ease-out will-change-transform ${className}`}
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${scrollTransform.rotateX.toFixed(2)}deg) translateY(${scrollTransform.translateY.toFixed(1)}px) translateZ(${scrollTransform.translateZ.toFixed(1)}px) scale(${scrollTransform.scale.toFixed(3)})`,
          opacity: scrollTransform.opacity,
        }}
      >
        {children}
      </div>
    </div>
  );
};

