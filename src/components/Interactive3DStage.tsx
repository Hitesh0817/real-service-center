import React, { useState, useRef, useEffect } from 'react';
import { Product } from '../types';
import { 
  RotateCw, 
  Layers, 
  Eye, 
  Maximize2, 
  Sparkles, 
  Cpu, 
  Wrench, 
  ShieldCheck, 
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

interface Interactive3DStageProps {
  onInspectProductByCode: (code: string) => void;
  isLightMode?: boolean;
}

interface ComponentLayer3D {
  id: string;
  name: string;
  code: string;
  category: string;
  zDepth: number; // exploded translateZ
  color: string;
  highlightColor: string;
  desc: string;
  specs: string;
}

export const Interactive3DStage: React.FC<Interactive3DStageProps> = ({
  onInspectProductByCode,
  isLightMode = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: -18, y: 25 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [autoRotate, setAutoRotate] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [activeLayer, setActiveLayer] = useState<string | null>(null);

  const layers: ComponentLayer3D[] = [
    {
      id: 'damper',
      name: 'Soft-Close Hinge Damper Set',
      code: 'TC500-D1',
      category: 'Soft Close Components',
      zDepth: 140,
      color: '#0284c7',
      highlightColor: '#38bdf8',
      desc: 'Dual-speed hydraulic oil rotary damper preventing seat slamming.',
      specs: 'Torque: 2.8 Nm · Seal: NBR Quad-ring'
    },
    {
      id: 'nozzle',
      name: 'Telescopic Washlet Wand',
      code: 'DH818G',
      category: 'Washlet Components',
      zDepth: 90,
      color: '#06b6d4',
      highlightColor: '#22d3ee',
      desc: 'Motorized dual-nozzle arm with integrated UV sanitization emitter.',
      specs: 'Travel: 120mm · Flow rate: 450 ml/min'
    },
    {
      id: 'heater',
      name: 'Instantaneous Water Heater Unit',
      code: 'WH131-T1',
      category: 'Washlet Components',
      zDepth: 40,
      color: '#f59e0b',
      highlightColor: '#fbbf24',
      desc: 'Microprocessor-controlled ceramic heating element for continuous warm water.',
      specs: 'Power: 1200W · Rapid Warmup: <2 sec'
    },
    {
      id: 'valve',
      name: 'Dual-Flush Ceramic Valve Tower',
      code: 'TCM1152-1SR',
      category: 'Flush Valves',
      zDepth: -20,
      color: '#3b82f6',
      highlightColor: '#60a5fa',
      desc: 'High-efficiency dual flush mechanism with adjustable overflow weir.',
      specs: 'Flush: 3.8L / 4.8L · Cable actuated'
    },
    {
      id: 'solenoid',
      name: 'Pilot Solenoid Diaphragm Valve',
      code: 'P853-STIV1',
      category: 'Solenoid Valves',
      zDepth: -70,
      color: '#10b981',
      highlightColor: '#34d399',
      desc: 'Low-power electromagnetic pilot valve with stainless steel plunger.',
      specs: 'Operating: 12V DC · Pressure: 0.05-0.75 MPa'
    },
  ];

  // Auto-rotation loop
  useEffect(() => {
    if (!autoRotate || isDragging) return;
    const interval = setInterval(() => {
      setRotation((prev) => ({
        x: prev.x,
        y: (prev.y + 0.35) % 360,
      }));
    }, 30);
    return () => clearInterval(interval);
  }, [autoRotate, isDragging]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setAutoRotate(false);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;

    setRotation((prev) => ({
      x: Math.max(-60, Math.min(45, prev.x - deltaY * 0.4)),
      y: prev.y + deltaX * 0.4,
    }));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetView = () => {
    setRotation({ x: -18, y: 25 });
    setAutoRotate(true);
    setExploded(false);
    setActiveLayer(null);
  };

  const selectedLayerData = layers.find((l) => l.id === activeLayer);

  return (
    <div className={`relative rounded-3xl p-5 sm:p-7 backdrop-blur-xl overflow-hidden transition-all duration-300 ${
      isLightMode
        ? 'border border-slate-200/90 bg-white/95 text-slate-900 shadow-xl shadow-slate-200/60 bevel-3d-light'
        : 'border border-cyan-500/30 bg-slate-900/80 text-white shadow-2xl shadow-cyan-950/40 bevel-3d'
    }`}>
      {/* Top Header Bar */}
      <div className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 ${
        isLightMode ? 'border-slate-200' : 'border-slate-800'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-md ${
            isLightMode ? 'bg-cyan-50 border border-cyan-300 shadow-cyan-100' : 'bg-cyan-950 border border-cyan-500/50 shadow-cyan-950'
          }`}>
            <Layers className={`w-5 h-5 ${isLightMode ? 'text-cyan-700' : 'text-cyan-300'}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`font-display font-bold text-base ${isLightMode ? 'text-slate-900' : 'text-white'}`}>
                3D Interactive CAD Assembly Explorer
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                isLightMode ? 'bg-cyan-100 border border-cyan-300 text-cyan-800' : 'bg-cyan-900/60 border border-cyan-700/60 text-cyan-300'
              }`}>
                LIVE 3D
              </span>
            </div>
            <p className={`text-xs font-mono ${isLightMode ? 'text-slate-500' : 'text-slate-400'}`}>
              Click parts to inspect genuine TOTO spare codes &bull; Drag to rotate in 3D
            </p>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setExploded(!exploded)}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
              exploded
                ? 'bg-cyan-600 text-white font-bold shadow-lg shadow-cyan-600/30'
                : isLightMode
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {exploded ? 'Collapse Assembly' : 'Explode 3D Layers'}
          </button>

          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-2 rounded-xl text-xs font-mono transition-all ${
              autoRotate
                ? isLightMode
                  ? 'bg-cyan-100 text-cyan-800 border border-cyan-300'
                  : 'bg-cyan-950/80 text-cyan-300 border border-cyan-800'
                : isLightMode
                  ? 'bg-slate-100 text-slate-600 border border-slate-300 hover:text-slate-900'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-white'
            }`}
            title={autoRotate ? 'Pause 360° Turntable' : 'Play 360° Turntable'}
          >
            <RotateCw className={`w-4 h-4 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
          </button>

          <button
            onClick={resetView}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-mono border transition-colors ${
              isLightMode
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border-slate-300'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700'
            }`}
            title="Reset to default angle"
          >
            Reset
          </button>
        </div>
      </div>

      {/* 3D Viewport Stage */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="relative w-full h-[360px] sm:h-[420px] cursor-grab active:cursor-grabbing select-none flex items-center justify-center overflow-hidden my-3"
        style={{
          perspective: '1200px',
        }}
      >
        {/* Isometric Circular Stage Floor */}
        <div
          className="absolute w-[360px] h-[360px] sm:w-[440px] sm:h-[440px] rounded-full pointer-events-none transition-transform"
          style={{
            transform: `perspective(1000px) rotateX(${rotation.x + 85}deg) rotateZ(${rotation.y}deg) translateZ(-120px)`,
            backgroundImage: `
              radial-gradient(circle, rgba(56, 189, 248, 0.12) 0%, rgba(2, 132, 199, 0.04) 50%, transparent 75%),
              linear-gradient(to right, rgba(56, 189, 248, 0.1) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(56, 189, 248, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '100% 100%, 32px 32px, 32px 32px',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            boxShadow: '0 0 60px rgba(6, 182, 212, 0.15)',
          }}
        />

        {/* 3D Core Rotating Assembly Container */}
        <div
          className="relative preserve-3d transition-transform will-change-transform"
          style={{
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transformStyle: 'preserve-3d',
            transition: isDragging ? 'none' : 'transform 0.1s linear',
          }}
        >
          {/* Central Technical Coordinate Pivot Pin */}
          <div 
            className="absolute -top-12 -left-12 w-24 h-24 rounded-full border border-cyan-500/20 pointer-events-none"
            style={{ transform: 'translateZ(0px)' }}
          />

          {/* 3D Component Layers */}
          {layers.map((layer) => {
            const isHovered = activeLayer === layer.id;
            const currentZ = exploded ? layer.zDepth : layer.zDepth * 0.22;

            return (
              <div
                key={layer.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveLayer(layer.id);
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 group preserve-3d"
                style={{
                  transform: `translate3d(-50%, -50%, ${currentZ}px)`,
                }}
              >
                {/* 3D Plate with High-Tech Bevel */}
                <div
                  className={`relative w-48 sm:w-56 p-3.5 rounded-2xl border transition-all duration-300 backdrop-blur-md ${
                    isHovered
                      ? 'border-cyan-400 bg-cyan-950/90 shadow-[0_0_30px_rgba(56,189,248,0.5)] scale-105'
                      : 'border-slate-700/80 bg-slate-950/85 hover:border-cyan-500/60 shadow-xl'
                  }`}
                  style={{
                    boxShadow: isHovered
                      ? `0 0 25px ${layer.highlightColor}66, inset 0 1px 1px rgba(255,255,255,0.3)`
                      : '0 10px 25px -5px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.1)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      {layer.code}
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: layer.color }}
                    />
                  </div>

                  <div className="mt-1 font-display font-semibold text-xs text-white line-clamp-1">
                    {layer.name}
                  </div>

                  <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>{layer.category}</span>
                    {exploded && (
                      <span className="text-cyan-400">Z: +{Math.round(currentZ)}mm</span>
                    )}
                  </div>

                  {/* Connecting 3D Depth Axis Line when exploded */}
                  {exploded && (
                    <div
                      className="absolute left-1/2 top-full w-px h-8 bg-gradient-to-b from-cyan-400/60 to-transparent pointer-events-none"
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Viewport Coordinates Overlay */}
        <div className="absolute bottom-3 left-3 font-mono text-[10px] text-slate-500 pointer-events-none flex items-center gap-3">
          <span>PITCH: {Math.round(rotation.x)}°</span>
          <span>YAW: {Math.round(rotation.y % 360)}°</span>
          <span>MODE: {exploded ? 'EXPLODED ISO' : 'ASSEMBLED'}</span>
        </div>
      </div>

      {/* Selected Component Inspection Strip */}
      {selectedLayerData ? (
        <div className={`mt-2 p-4 rounded-2xl border backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-2 duration-200 ${
          isLightMode
            ? 'border-cyan-200 bg-cyan-50/80 text-slate-900 shadow-md shadow-cyan-100/50'
            : 'border-cyan-500/40 bg-cyan-950/40 text-white'
        }`}>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-950 bg-cyan-400 px-2 py-0.5 rounded shadow-sm">
                {selectedLayerData.code}
              </span>
              <span className={`font-display font-bold text-sm ${isLightMode ? 'text-slate-900' : 'text-white'}`}>
                {selectedLayerData.name}
              </span>
              <span className={`text-xs font-mono ${isLightMode ? 'text-cyan-800 font-semibold' : 'text-cyan-300'}`}>
                ({selectedLayerData.category})
              </span>
            </div>
            <p className={`text-xs ${isLightMode ? 'text-slate-600 font-medium' : 'text-slate-300'}`}>
              {selectedLayerData.desc} &bull; <span className={`font-mono ${isLightMode ? 'text-cyan-800 font-bold' : 'text-cyan-300'}`}>{selectedLayerData.specs}</span>
            </p>
          </div>

          <button
            onClick={() => onInspectProductByCode(selectedLayerData.code)}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-600/30 transition-all flex-shrink-0 btn-tactile-3d"
          >
            <Eye className="w-3.5 h-3.5" />
            Inspect Full Specs
          </button>
        </div>
      ) : (
        <div className={`mt-2 p-3 rounded-xl border text-center text-xs font-mono flex items-center justify-center gap-2 ${
          isLightMode
            ? 'border-slate-200 bg-slate-50 text-slate-600'
            : 'border-slate-800/80 bg-slate-950/50 text-slate-400'
        }`}>
          <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
          Click any floating 3D component layer above to inspect code, technical specs, and instant availability.
        </div>
      )}
    </div>
  );
};
