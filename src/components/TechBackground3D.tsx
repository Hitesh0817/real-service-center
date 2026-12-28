import React, { useEffect, useState } from 'react';

interface TechBackground3DProps {
  theme?: 'white' | 'dark';
}

export const TechBackground3D: React.FC<TechBackground3DProps> = ({ theme = 'white' }) => {
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });

  useEffect(() => {
    let ticking = false;
    const handleMouseMove = (e: MouseEvent) => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setMousePos({
            x: e.clientX / window.innerWidth,
            y: e.clientY / window.innerHeight,
          });
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Calculate gentle parallax translations based on normalized mouse coordinates
  const offsetX1 = (mousePos.x - 0.5) * 28;
  const offsetY1 = (mousePos.y - 0.5) * 28;

  const offsetX2 = (mousePos.x - 0.5) * -45;
  const offsetY2 = (mousePos.y - 0.5) * -45;

  if (theme === 'white') {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
        {/* Pure Crisp White Technical CAD Canvas */}
        <div 
          className="absolute inset-0 bg-white"
        />

        {/* Volumetric Soft Luminous Spheres for White Mode */}
        <div
          className="absolute w-[600px] h-[600px] rounded-full blur-[140px] opacity-40 mix-blend-multiply transition-transform duration-300 ease-out will-change-transform"
          style={{
            top: '-10%',
            left: '15%',
            background: 'radial-gradient(circle, #bae6fd 0%, #e0f2fe 40%, transparent 70%)',
            transform: `translate3d(${offsetX1}px, ${offsetY1}px, 0)`,
          }}
        />

        <div
          className="absolute w-[500px] h-[500px] rounded-full blur-[160px] opacity-30 mix-blend-multiply transition-transform duration-300 ease-out will-change-transform"
          style={{
            top: '40%',
            right: '-5%',
            background: 'radial-gradient(circle, #e0f2fe 0%, #ccfbf1 40%, transparent 70%)',
            transform: `translate3d(${offsetX2}px, ${offsetY2}px, 0)`,
          }}
        />

        {/* 3D Isometric Technical Drafting Grid (Light Mode) */}
        <div 
          className="absolute inset-0 opacity-[0.45] transition-transform duration-200 ease-out will-change-transform"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(14, 165, 233, 0.08) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(14, 165, 233, 0.08) 1px, transparent 1px)
            `,
            backgroundSize: '54px 54px',
            transform: `perspective(1000px) rotateX(12deg) scale(1.08) translate3d(${offsetX1 * 0.4}px, ${offsetY1 * 0.4}px, 0)`,
            maskImage: 'radial-gradient(ellipse 90% 70% at 50% 25%, black 50%, transparent 85%)',
            WebkitMaskImage: 'radial-gradient(ellipse 90% 70% at 50% 25%, black 50%, transparent 85%)',
          }}
        />

        {/* Circuit / Technical Calibration Crosshairs (Light Mode) */}
        <div className="absolute inset-0 opacity-40 hidden md:block">
          <div className="absolute top-24 left-10 font-mono text-[10px] text-cyan-800 tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 border border-cyan-600 inline-block" />
            <span>GRID-REF // 28.4595°N, 77.0266°E</span>
          </div>

          <div className="absolute top-24 right-10 font-mono text-[10px] text-cyan-800 tracking-widest flex items-center gap-2">
            <span>TOTO CAD ARCHIVE v4.60</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 animate-ping" />
          </div>

          <div className="absolute top-1/3 left-12 text-cyan-600 text-xs font-mono font-light">+</div>
          <div className="absolute top-1/3 right-12 text-cyan-600 text-xs font-mono font-light">+</div>
          <div className="absolute top-2/3 left-20 text-cyan-600 text-xs font-mono font-light">+</div>
          <div className="absolute top-2/3 right-20 text-cyan-600 text-xs font-mono font-light">+</div>
        </div>

        {/* Blueprint Schematic Geometry Rings (Light Mode) */}
        <div 
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full border border-cyan-500/20 pointer-events-none transition-transform duration-500 will-change-transform"
          style={{
            transform: `translate(-50%, -20%) perspective(1000px) rotateX(68deg) rotateZ(${mousePos.x * 20}deg)`,
          }}
        >
          <div className="absolute inset-4 rounded-full border border-cyan-400/20 border-dashed animate-[spin_120s_linear_infinite]" />
          <div className="absolute inset-16 rounded-full border border-sky-400/15" />
          <div className="absolute inset-32 rounded-full border border-cyan-600/15 border-dotted" />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {/* Deep Rich Gradient Base: Multi-stop obsidian, slate-navy and midnight azure */}
      <div 
        className="absolute inset-0 bg-[#030712] transition-colors duration-700"
        style={{
          backgroundImage: `
            radial-gradient(circle at ${50 + (mousePos.x - 0.5) * 20}% ${20 + (mousePos.y - 0.5) * 15}%, #07192f 0%, #030712 60%),
            linear-gradient(180deg, #020617 0%, #030712 100%)
          `
        }}
      />

      {/* Volumetric 3D Ambient Glowing Light Spheres (Parallax Layer 1) */}
      <div
        className="absolute w-[600px] h-[600px] rounded-full blur-[140px] opacity-25 mix-blend-screen transition-transform duration-300 ease-out will-change-transform"
        style={{
          top: '-10%',
          left: '15%',
          background: 'radial-gradient(circle, #0284c7 0%, #0891b2 40%, transparent 70%)',
          transform: `translate3d(${offsetX1}px, ${offsetY1}px, 0)`,
        }}
      />

      <div
        className="absolute w-[500px] h-[500px] rounded-full blur-[160px] opacity-20 mix-blend-screen transition-transform duration-300 ease-out will-change-transform"
        style={{
          top: '40%',
          right: '-5%',
          background: 'radial-gradient(circle, #38bdf8 0%, #0369a1 40%, transparent 70%)',
          transform: `translate3d(${offsetX2}px, ${offsetY2}px, 0)`,
        }}
      />

      <div
        className="absolute w-[450px] h-[450px] rounded-full blur-[150px] opacity-15 mix-blend-screen transition-transform duration-300 ease-out will-change-transform"
        style={{
          bottom: '5%',
          left: '5%',
          background: 'radial-gradient(circle, #10b981 0%, #047857 40%, transparent 70%)',
          transform: `translate3d(${offsetX1 * 1.5}px, ${offsetY1 * 1.5}px, 0)`,
        }}
      />

      {/* 3D Isometric Technical Depth Grid */}
      <div 
        className="absolute inset-0 opacity-[0.22] transition-transform duration-200 ease-out will-change-transform"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(56, 189, 248, 0.12) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(56, 189, 248, 0.12) 1px, transparent 1px)
          `,
          backgroundSize: '54px 54px',
          transform: `perspective(1000px) rotateX(12deg) scale(1.08) translate3d(${offsetX1 * 0.4}px, ${offsetY1 * 0.4}px, 0)`,
          maskImage: 'radial-gradient(ellipse 90% 70% at 50% 25%, black 40%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 70% at 50% 25%, black 40%, transparent 85%)',
        }}
      />

      {/* Circuit / Technical Calibration Crosshairs & Axis Marks */}
      <div className="absolute inset-0 opacity-[0.28] hidden md:block">
        {/* Top-left engineering coordinate */}
        <div className="absolute top-24 left-10 font-mono text-[10px] text-cyan-400/80 tracking-widest flex items-center gap-2">
          <span className="w-2 h-2 border border-cyan-400/80 inline-block" />
          <span>GRID-REF // 28.4595°N, 77.0266°E</span>
        </div>

        {/* Top-right engineering classification */}
        <div className="absolute top-24 right-10 font-mono text-[10px] text-cyan-400/80 tracking-widest flex items-center gap-2">
          <span>TOTO CAD ARCHIVE v2.73</span>
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
        </div>

        {/* Subtle decorative crosshairs at key optical junctions */}
        <div className="absolute top-1/3 left-12 text-cyan-400/40 text-xs font-mono font-light">+</div>
        <div className="absolute top-1/3 right-12 text-cyan-400/40 text-xs font-mono font-light">+</div>
        <div className="absolute top-2/3 left-20 text-cyan-400/30 text-xs font-mono font-light">+</div>
        <div className="absolute top-2/3 right-20 text-cyan-400/30 text-xs font-mono font-light">+</div>
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 text-cyan-400/25 text-[11px] font-mono tracking-widest">
          [ REAL SERVICE CENTER &bull; PRECISION SPARES INVENTORY ]
        </div>
      </div>

      {/* Blueprint Schematic Geometry Rings (Subtle Isometric Hologram in Center) */}
      <div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full border border-cyan-500/10 pointer-events-none transition-transform duration-500 will-change-transform"
        style={{
          transform: `translate(-50%, -20%) perspective(1000px) rotateX(68deg) rotateZ(${mousePos.x * 20}deg)`,
        }}
      >
        <div className="absolute inset-4 rounded-full border border-cyan-400/[0.07] border-dashed animate-[spin_120s_linear_infinite]" />
        <div className="absolute inset-16 rounded-full border border-sky-400/[0.05]" />
        <div className="absolute inset-32 rounded-full border border-cyan-300/[0.06] border-dotted" />
      </div>

      {/* Subtle Noise / Grain Film overlay for tactile material depth */}
      <div 
        className="absolute inset-0 opacity-[0.025] mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};
