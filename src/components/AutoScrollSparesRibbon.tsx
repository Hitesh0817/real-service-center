import React, { useState } from 'react';
import { Product } from '../types';
import { ProductIllustration } from './ProductIllustration';
import { 
  ArrowLeftRight, 
  Play, 
  Pause, 
  Sparkles, 
  Layers, 
  ChevronRight, 
  ExternalLink,
  Compass,
  Zap
} from 'lucide-react';

interface AutoScrollSparesRibbonProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
  onInstantQuote?: (product: Product) => void;
  isLightMode?: boolean;
}

export const AutoScrollSparesRibbon: React.FC<AutoScrollSparesRibbonProps> = ({
  products,
  onInspectProduct,
  onInstantQuote,
  isLightMode = true,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [isReversed, setIsReversed] = useState(false);
  const [speed, setSpeed] = useState<'normal' | 'fast' | 'slow'>('normal');
  const [perspectiveAngle, setPerspectiveAngle] = useState(true);

  // Divide catalog into two distinct sets of parts for the two opposing tracks
  const track1Products = React.useMemo(() => {
    return products.slice(0, 24);
  }, [products]);

  const track2Products = React.useMemo(() => {
    return products.slice(24, 48);
  }, [products]);

  // Duplicate items to make the seamless infinite loop
  const duplicatedTrack1 = [...track1Products, ...track1Products];
  const duplicatedTrack2 = [...track2Products, ...track2Products];

  // Compute animation class based on direction and speed
  const getAnimationClass = (defaultDir: 'ltr' | 'rtl') => {
    const effectiveDir = isReversed
      ? defaultDir === 'ltr'
        ? 'rtl'
        : 'ltr'
      : defaultDir;

    if (speed === 'fast') {
      return effectiveDir === 'ltr' ? 'animate-auto-scroll-fast-ltr' : 'animate-auto-scroll-fast-rtl';
    }
    return effectiveDir === 'ltr' ? 'animate-auto-scroll-ltr' : 'animate-auto-scroll-rtl';
  };

  return (
    <section className="relative w-full overflow-hidden py-10">
      {/* Section Header with 3D Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-cyan-100 text-cyan-800 border border-cyan-200 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
              <span>3D Interactive Conveyor • 460+ Active Directory</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 tracking-tight">
              Bidirectional Live Parts Feed
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Continuous auto-scrolling inventory display moving left-to-right and vice-versa. Hover over any TOTO part to halt the stream, rotate in 3D, or reserve for Gurugram depot counter collection.
            </p>
          </div>

          {/* Interactive Stream Controls */}
          <div className="flex items-center gap-2 bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200 self-start md:self-auto shadow-sm">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isPaused
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
              title={isPaused ? 'Resume auto-scroll' : 'Pause auto-scroll'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
            </button>

            <button
              onClick={() => setIsReversed(!isReversed)}
              className="px-2.5 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 flex items-center gap-1.5 transition-all active:scale-95"
              title="Reverse scroll directions (Left-to-Right <-> Right-to-Left)"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-600" />
              <span className="hidden sm:inline">Swap Directions</span>
            </button>

            <button
              onClick={() => setPerspectiveAngle(!perspectiveAngle)}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                perspectiveAngle
                  ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/30'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
              title="Toggle 3D Runway Perspective"
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">3D Angle</span>
            </button>

            <button
              onClick={() => {
                setSpeed((s) => (s === 'normal' ? 'fast' : 'normal'));
              }}
              className="px-2.5 py-2 rounded-xl text-xs font-mono font-semibold bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 flex items-center gap-1"
              title="Toggle scroll speed"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>{speed === 'fast' ? '2x' : '1x'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3D Runway Perspective Stage */}
      <div 
        className={`w-full relative transition-all duration-700 ${
          perspectiveAngle ? 'perspective-1000' : ''
        }`}
      >
        {/* Soft edge fade masks for seamless horizontal gradient */}
        <div className="absolute top-0 bottom-0 left-0 w-16 sm:w-32 z-20 pointer-events-none bg-gradient-to-r from-white to-transparent" />
        <div className="absolute top-0 bottom-0 right-0 w-16 sm:w-32 z-20 pointer-events-none bg-gradient-to-l from-white to-transparent" />

        <div 
          className="space-y-4 transition-transform duration-700 ease-out"
          style={
            perspectiveAngle
              ? {
                  transform: 'perspective(1200px) rotateX(6deg)',
                  transformStyle: 'preserve-3d',
                }
              : {}
          }
        >
          {/* TRACK 1: Left to Right Continuous Stream */}
          <div className="flex w-full overflow-hidden select-none py-1">
            <div
              className={`flex gap-4 w-max pause-on-hover will-change-transform ${getAnimationClass('ltr')}`}
              style={{
                animationPlayState: isPaused ? 'paused' : 'running',
              }}
            >
              {duplicatedTrack1.map((item, idx) => (
                <div
                  key={`track1-${item.productCode}-${idx}`}
                  onClick={() => onInspectProduct(item)}
                  className="w-72 sm:w-80 flex-shrink-0 bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-cyan-500 transition-all duration-200 cursor-pointer group bevel-3d-light hover:bevel-3d-light-hover preserve-3d transform hover:-translate-y-1 hover:scale-[1.02]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 flex-shrink-0 p-1 flex items-center justify-center group-hover:bg-cyan-50 group-hover:border-cyan-300 transition-colors">
                      <ProductIllustration product={item} size="sm" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-cyan-700 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded">
                          {item.productCode}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium truncate">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 mt-1 line-clamp-1 group-hover:text-cyan-700 transition-colors">
                        {item.description}
                      </p>
                    </div>

                    <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-cyan-600 text-slate-500 group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* TRACK 2: Right to Left Continuous Stream (Vice-Versa!) */}
          <div className="flex w-full overflow-hidden select-none py-1">
            <div
              className={`flex gap-4 w-max pause-on-hover will-change-transform ${getAnimationClass('rtl')}`}
              style={{
                animationPlayState: isPaused ? 'paused' : 'running',
              }}
            >
              {duplicatedTrack2.map((item, idx) => (
                <div
                  key={`track2-${item.productCode}-${idx}`}
                  onClick={() => onInspectProduct(item)}
                  className="w-72 sm:w-80 flex-shrink-0 bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-cyan-500 transition-all duration-200 cursor-pointer group bevel-3d-light hover:bevel-3d-light-hover preserve-3d transform hover:-translate-y-1 hover:scale-[1.02]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 flex-shrink-0 p-1 flex items-center justify-center group-hover:bg-cyan-50 group-hover:border-cyan-300 transition-colors">
                      <ProductIllustration product={item} size="sm" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-cyan-700 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded">
                          {item.productCode}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium truncate">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 mt-1 line-clamp-1 group-hover:text-cyan-700 transition-colors">
                        {item.description}
                      </p>
                    </div>

                    <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-cyan-600 text-slate-500 group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
