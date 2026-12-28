import React, { useState, useRef, useCallback } from 'react';

interface TiltCard3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  scaleOnHover?: number;
  glareOpacity?: number;
  glareColor?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export const TiltCard3D: React.FC<TiltCard3DProps> = ({
  children,
  className = '',
  maxTilt = 12,
  scaleOnHover = 1.02,
  glareOpacity = 0.25,
  glareColor = 'rgba(56, 189, 248, 0.35)',
  onClick,
  style = {},
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transformStyle, setTransformStyle] = useState<React.CSSProperties>({
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    transition: 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)',
  });
  const [glareStyle, setGlareStyle] = useState<React.CSSProperties>({
    opacity: 0,
  });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      if (centerX <= 0 || centerY <= 0) return;

      const rawRotX = -((y - centerY) / centerY) * maxTilt;
      const rawRotY = ((x - centerX) / centerX) * maxTilt;

      const rotateX = Number.isFinite(rawRotX) ? rawRotX : 0;
      const rotateY = Number.isFinite(rawRotY) ? rawRotY : 0;

      const rawGlareX = (x / rect.width) * 100;
      const rawGlareY = (y / rect.height) * 100;
      const glareX = Number.isFinite(rawGlareX) ? rawGlareX : 50;
      const glareY = Number.isFinite(rawGlareY) ? rawGlareY : 50;
      const safeGlareOpacity = Number.isFinite(glareOpacity) ? glareOpacity : 0.25;

      setTransformStyle({
        transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(${scaleOnHover}, ${scaleOnHover}, 1)`,
        transition: 'transform 0.08s ease-out',
      });

      setGlareStyle({
        opacity: safeGlareOpacity,
        background: `radial-gradient(circle 240px at ${glareX.toFixed(1)}% ${glareY.toFixed(1)}%, ${glareColor}, transparent 70%)`,
        transition: 'opacity 0.15s ease-out',
      });
    },
    [maxTilt, scaleOnHover, glareOpacity, glareColor]
  );

  const handleMouseLeave = useCallback(() => {
    setTransformStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)',
    });
    setGlareStyle({
      opacity: 0,
      transition: 'opacity 0.4s ease-out',
    });
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        ...transformStyle,
        ...style,
      }}
      className={`relative preserve-3d will-change-transform ${className}`}
    >
      {/* Specular 3D Glare Sheen Overlay */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-30 transition-opacity mix-blend-overlay overflow-hidden"
        style={glareStyle}
      />
      {children}
    </div>
  );
};
