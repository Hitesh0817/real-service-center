import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Product, ProductCategory, EnquiryItem } from '../types';
import { ProductIllustration } from './ProductIllustration';
import { TiltCard3D } from './TiltCard3D';
import { 
  Sparkles, 
  Play, 
  Pause, 
  Plus, 
  Check, 
  Eye, 
  MessageSquare, 
  ChevronRight, 
  ArrowRight,
  ShieldCheck,
  LayoutGrid,
  Repeat,
  ChevronLeft,
  SlidersHorizontal,
  Copy
} from 'lucide-react';

interface FeaturedCarouselProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
  onToggleEnquiry: (product: Product) => void;
  enquiryItems: (Product | EnquiryItem)[];
  onInstantQuote: (product: Product) => void;
  onNavigateCatalog: (category?: ProductCategory) => void;
  isLightMode?: boolean;
}

// Premier curated codes across key categories
const FLAGSHIP_CODES = [
  'TC500-D1',      // Hydraulic Soft Close Damper Pair
  'WH131-T1',      // Concealed Cistern Dual Flush Valve Assembly
  'TCM1152-1SR',   // Washlet Instant Heating Tank Unit
  'DH818G',        // Electromagnetic Solenoid Pilot Valve
  'D43800ZR',      // Washlet Multi-Jet Nozzle Wand Assembly
  'WH053-E1',      // Flush Valve Base Rubber Washer Seal
  'DH817G',        // Optical Urinal Sensor with Controller
  'P853-STIV1',    // Soft Close Damper Unit
  'TCM10530',      // Washlet Gear Drive Unit
  'DH826G',        // Urinal Solenoid Valve DUE106
];

type CategoryFilter = 'all' | 'washlet' | 'cistern' | 'damper' | 'sensor';

export const FeaturedCarousel: React.FC<FeaturedCarouselProps> = ({
  products,
  onInspectProduct,
  onToggleEnquiry,
  enquiryItems,
  onInstantQuote,
  onNavigateCatalog,
  isLightMode = true,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [isHovered, setIsHovered] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const enquiryCodeSet = useMemo(() => new Set(enquiryItems.map((i) => i.productCode)), [enquiryItems]);

  // Curate premier products matching priority codes, then fallback to category matches
  const curatedPremierProducts = useMemo(() => {
    const list: Product[] = [];
    const addedCodes = new Set<string>();

    // 1. Add priority flagship codes first
    for (const code of FLAGSHIP_CODES) {
      const found = products.find((p) => p.productCode === code);
      if (found && !addedCodes.has(found.productCode)) {
        list.push(found);
        addedCodes.add(found.productCode);
      }
    }

    // 2. Add top items from key categories up to 20 premier items
    const priorityCategories: ProductCategory[] = [
      'Soft Close Components',
      'Flush Valves',
      'Washlet Components',
      'Solenoid Valves',
      'Sensors',
      'Inlet/Fill Valves',
      'Mounting/Fixing Components'
    ];

    for (const cat of priorityCategories) {
      const catProducts = products.filter((p) => p.category === cat && !addedCodes.has(p.productCode));
      for (const p of catProducts.slice(0, 2)) {
        list.push(p);
        addedCodes.add(p.productCode);
        if (list.length >= 20) break;
      }
      if (list.length >= 20) break;
    }

    return list;
  }, [products]);

  // Filter based on active tab with deep catalog fallback
  const displayedProducts = useMemo(() => {
    if (selectedCategory === 'all') return curatedPremierProducts;
    if (selectedCategory === 'washlet') {
      return products
        .filter(
          (p) =>
            p.category === 'Washlet Components' ||
            p.category === 'Nozzles' ||
            p.category === 'Pumps' ||
            p.category === 'Water Heater Components' ||
            p.category === 'Deodorizer Components' ||
            p.productCode.startsWith('TCM') ||
            p.productCode.startsWith('D4')
        )
        .slice(0, 18);
    }
    if (selectedCategory === 'cistern') {
      return products
        .filter(
          (p) =>
            p.category === 'Flush Valves' ||
            p.category === 'Inlet/Fill Valves' ||
            p.category === 'Valves' ||
            p.category === 'Toilet Components' ||
            p.productCode.startsWith('WH')
        )
        .slice(0, 18);
    }
    if (selectedCategory === 'damper') {
      return products
        .filter(
          (p) =>
            p.category === 'Soft Close Components' ||
            p.category === 'Hinges' ||
            p.category === 'Seats & Covers' ||
            p.productCode.includes('TC500') ||
            p.productCode.includes('P853')
        )
        .slice(0, 18);
    }
    if (selectedCategory === 'sensor') {
      return products
        .filter(
          (p) =>
            p.category === 'Sensors' ||
            p.category === 'Solenoid Valves' ||
            p.productCode.startsWith('DH') ||
            p.productCode.startsWith('TT') ||
            p.productCode.startsWith('D7')
        )
        .slice(0, 18);
    }
    return curatedPremierProducts;
  }, [curatedPremierProducts, products, selectedCategory]);

  // Smooth continuous auto-scrolling loop
  useEffect(() => {
    if (viewMode !== 'carousel') return;

    let animationId: number;
    let lastTime = performance.now();

    const step = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;

      if (!isHovered && !isManuallyPaused && scrollTrackRef.current) {
        const el = scrollTrackRef.current;
        // Gentle advance (~35px per second)
        const speed = 0.035 * Math.min(delta, 50);
        el.scrollLeft += speed;

        // Seamless loop to start if reached end
        if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) {
          el.scrollLeft = 0;
        }
      }

      animationId = requestAnimationFrame(step);
    };

    animationId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [viewMode, isHovered, isManuallyPaused]);

  const handleCopyCode = (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleScrollLeft = () => {
    if (scrollTrackRef.current) {
      scrollTrackRef.current.scrollBy({ left: -340, behavior: 'smooth' });
    }
  };

  const handleScrollRight = () => {
    if (scrollTrackRef.current) {
      scrollTrackRef.current.scrollBy({ left: 340, behavior: 'smooth' });
    }
  };

  // Render a single high-definition Card
  const renderProductCard = (product: Product) => {
    const inCart = enquiryCodeSet.has(product.productCode);
    const isCopied = copiedCode === product.productCode;

    return (
      <div
        key={product.productCode}
        className="w-[285px] sm:w-[320px] flex-shrink-0 transition-all duration-300"
      >
        <TiltCard3D
          maxTilt={8}
          scaleOnHover={1.02}
          glareOpacity={0.12}
          glareColor="rgba(6, 182, 212, 0.25)"
          className="h-full rounded-2xl"
        >
          <div className="h-full bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm hover:shadow-xl hover:border-cyan-500 transition-all duration-300 group flex flex-col justify-between bevel-3d-light select-none preserve-3d">
            <div style={{ transform: 'translateZ(12px)' }}>
              {/* Product Visual Display with SVG Schematic */}
              <div
                onClick={() => onInspectProduct(product)}
                className="w-full aspect-[4/3] rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-center cursor-pointer overflow-hidden group-hover:bg-cyan-50/50 group-hover:border-cyan-300 transition-all relative"
                title="Click to view full 3D exploded diagram & technical specifications"
              >
                <ProductIllustration product={product} size="md" />

                {/* Inspect Badge on Hover */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0">
                  <span className="inline-flex items-center gap-1 bg-cyan-600 hover:bg-cyan-700 text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg shadow-md">
                    <Eye className="w-3 h-3" />
                    Inspect 3D
                  </span>
                </div>

                {/* Genuine OEM Badge */}
                <div className="absolute bottom-2 left-2">
                  <span className="inline-flex items-center gap-1 bg-white/95 backdrop-blur-sm border border-slate-200 text-slate-700 text-[10px] font-mono px-2 py-0.5 rounded shadow-xs font-semibold">
                    <ShieldCheck className="w-3 h-3 text-cyan-600" />
                    100% GENUINE TOTO
                  </span>
                </div>
              </div>

              {/* Code & Category Row */}
              <div className="mt-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-sm font-extrabold text-cyan-950 bg-cyan-50 border border-cyan-300 px-2.5 py-0.5 rounded-lg shadow-xs tracking-wide">
                    {product.productCode}
                  </span>
                  <button
                    onClick={(e) => handleCopyCode(product.productCode, e)}
                    className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
                    title="Copy part number"
                  >
                    {isCopied ? <Check className="w-3 h-3 text-emerald-600 stroke-[3]" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
                <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 truncate max-w-[120px] font-medium">
                  {product.category}
                </span>
              </div>

              {/* Product Title / Description */}
              <h4 
                onClick={() => onInspectProduct(product)}
                className="text-xs sm:text-sm font-bold text-slate-900 mt-2 line-clamp-2 cursor-pointer hover:text-cyan-700 transition-colors leading-snug"
              >
                {product.description}
              </h4>

              {/* Specs Subtitle */}
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-1 font-mono">
                {product.materialType ? `Material: ${product.materialType.toUpperCase()} • ` : ''}Factory Original Sealed
              </p>
            </div>

            {/* Action Bar */}
            <div 
              className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2"
              style={{ transform: 'translateZ(16px)' }}
            >
              {/* 3D Specs Inspect Button */}
              <button
                onClick={() => onInspectProduct(product)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 transition-colors text-xs font-semibold"
                title="View Technical Specifications & Diagram"
              >
                <Eye className="w-4 h-4" />
              </button>

              {/* Add to Quote Button */}
              <button
                onClick={() => onToggleEnquiry(product)}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                  inCart
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30 ring-1 ring-cyan-500'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {inCart ? <Check className="w-3.5 h-3.5 text-white stroke-[3]" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{inCart ? 'In Quote' : 'Add to Quote'}</span>
              </button>

              {/* Fast WhatsApp Quote Button */}
              <button
                onClick={() => onInstantQuote(product)}
                className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 transition-colors"
                title="Instant WhatsApp Price & Stock Check"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>
          </div>
        </TiltCard3D>
      </div>
    );
  };

  return (
    <section 
      id="featured-products-section"
      className="relative w-full overflow-hidden py-10 sm:py-14 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-b border-slate-200/80"
      aria-label="Featured TOTO Products Showcase"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        {/* Header Block */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-100/70 border border-cyan-300 px-3 py-1 text-xs font-mono text-cyan-900 font-bold shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-cyan-700" />
              <span>AUTHENTIC FLAGSHIP TOTO COMPONENTS</span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-600"></span>
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-slate-900 tracking-tight">
              Featured TOTO Components
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
              Explore high-demand original replacement assemblies—including Washlet instant heaters, dual-flush cistern valves, silicone hydraulic dampers, and sensor solenoid coils.
            </p>
          </div>

          {/* Controls: Slider Arrows, Grid Toggle & Catalog Button */}
          <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm self-start lg:self-auto">
            {/* View Mode Toggle: Slider vs Grid */}
            <div className="flex items-center rounded-xl bg-slate-100 p-0.5">
              <button
                onClick={() => setViewMode('carousel')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  viewMode === 'carousel'
                    ? 'bg-white text-cyan-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Horizontal Slider Mode"
              >
                <Repeat className="w-3.5 h-3.5 text-cyan-600" />
                <span>Slider</span>
              </button>

              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-cyan-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="All Featured Grid Mode"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-cyan-600" />
                <span>Grid View</span>
              </button>
            </div>

            {/* Slider Controls (in Carousel Mode) */}
            {viewMode === 'carousel' && (
              <div className="flex items-center gap-1">
                {/* Play / Pause Auto-Scroll */}
                <button
                  onClick={() => setIsManuallyPaused((p) => !p)}
                  className={`p-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all border ${
                    isManuallyPaused
                      ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                      : 'bg-cyan-50 text-cyan-800 border-cyan-300 hover:bg-cyan-100'
                  }`}
                  title={isManuallyPaused ? 'Resume Auto-Scroll' : 'Pause Auto-Scroll'}
                >
                  {isManuallyPaused ? (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current text-amber-600" />
                      <span className="hidden sm:inline text-[11px]">Auto: Paused</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current text-cyan-600" />
                      <span className="hidden sm:inline text-[11px]">Auto: Live</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleScrollLeft}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 transition-colors"
                  title="Scroll Left"
                  aria-label="Previous Featured Components"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleScrollRight}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 transition-colors"
                  title="Scroll Right"
                  aria-label="Next Featured Components"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Direct Link to Full 460+ Catalog */}
            <button
              onClick={() => onNavigateCatalog()}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-colors shadow-xs ml-1"
            >
              <span>View 460+ Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'all', label: 'All Flagship Spares' },
            { id: 'washlet', label: 'Washlet & Bidet Tech' },
            { id: 'cistern', label: 'Concealed Cisterns & Valves' },
            { id: 'damper', label: 'Soft Close Dampers' },
            { id: 'sensor', label: 'Solenoid Valves & Sensors' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id as CategoryFilter)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                selectedCategory === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <span className="ml-auto text-xs font-mono text-slate-500">
            Showing {displayedProducts.length} premier components
          </span>
        </div>
      </div>

      {/* Main Display: Smooth Slider or Responsive Grid */}
      {viewMode === 'carousel' ? (
        <div 
          className="relative w-full py-2"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={() => setIsHovered(true)}
          onTouchEnd={() => setIsHovered(false)}
        >
          {/* Edge Fade Gradients */}
          <div className="absolute top-0 bottom-0 left-0 w-8 sm:w-16 z-20 pointer-events-none bg-gradient-to-r from-slate-50 to-transparent" />
          <div className="absolute top-0 bottom-0 right-0 w-8 sm:w-16 z-20 pointer-events-none bg-gradient-to-l from-slate-50 to-transparent" />

          {/* Smooth Scrollable Container */}
          <div 
            ref={scrollTrackRef}
            className="flex gap-4 sm:gap-5 overflow-x-auto pb-4 px-4 sm:px-6 lg:px-8 no-scrollbar"
          >
            {displayedProducts.map((product) => (
              <div key={product.productCode} className="flex-shrink-0">
                {renderProductCard(product)}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Grid Display */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {displayedProducts.map((product) => renderProductCard(product))}
          </div>
        </div>
      )}

      {/* Catalog Callout Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-sm">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-cyan-600 text-white flex items-center justify-center font-mono font-extrabold text-base shadow-md shadow-cyan-600/30 flex-shrink-0">
              460+
            </div>
            <div>
              <h4 className="font-display font-bold text-base text-slate-900">
                Looking for a specific TOTO part number not shown here?
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5 font-medium">
                Our central Gurugram depot indexes 460+ genuine TOTO components with exploded diagrams, specifications, and instant WhatsApp quotes.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateCatalog()}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs font-mono flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/20 transition-all flex-shrink-0"
          >
            <span>Search 460+ Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
