import React, { useState, useRef } from 'react';
import { Product } from '../types';
import { ProductIllustration } from './ProductIllustration';
import { 
  X, 
  Check, 
  Plus, 
  Minus, 
  ShieldCheck, 
  AlertCircle, 
  MessageSquare, 
  Copy, 
  Share2,
  ExternalLink,
  Wrench,
  Layers,
  FileText,
  RotateCw,
  Box
} from 'lucide-react';

import { hasProductPhoto, getProductPhotoUrl } from '../data/productImages';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  isInEnquiry: boolean;
  onToggleEnquiry: (product: Product, quantity?: number) => void;
  onAskAI: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  isInEnquiry,
  onToggleEnquiry,
  onAskAI,
}) => {
  const hasPhoto = product ? hasProductPhoto(product.productCode) : false;
  const photoUrl = product ? getProductPhotoUrl(product.productCode) : null;
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'photo' | 'studio' | 'schematic' | '3d'>('photo');

  React.useEffect(() => {
    if (product) {
      setViewMode(hasProductPhoto(product.productCode) ? 'photo' : '3d');
    }
  }, [product]);
  
  // 3D Interactive Turntable state
  const [rotation3D, setRotation3D] = useState({ x: -12, y: 20 });
  const [isDragging3D, setIsDragging3D] = useState(false);
  const [dragStart3D, setDragStart3D] = useState({ x: 0, y: 0 });
  const [autoTurntable, setAutoTurntable] = useState(true);

  React.useEffect(() => {
    if (!autoTurntable || isDragging3D || viewMode !== '3d') return;
    const timer = setInterval(() => {
      setRotation3D((prev) => ({
        x: prev.x,
        y: (prev.y + 0.5) % 360,
      }));
    }, 35);
    return () => clearInterval(timer);
  }, [autoTurntable, isDragging3D, viewMode]);

  // Close on Escape key press
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const handleMouseDown3D = (e: React.MouseEvent) => {
    setIsDragging3D(true);
    setAutoTurntable(false);
    setDragStart3D({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove3D = (e: React.MouseEvent) => {
    if (!isDragging3D) return;
    const dx = e.clientX - dragStart3D.x;
    const dy = e.clientY - dragStart3D.y;
    setRotation3D((prev) => ({
      x: Math.max(-45, Math.min(45, prev.x - dy * 0.4)),
      y: prev.y + dx * 0.4,
    }));
    setDragStart3D({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp3D = () => {
    setIsDragging3D(false);
  };

  const handleCopyCode = () => {
    if (!product) return;
    navigator.clipboard.writeText(product.productCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Real Service Center Gurugram, I am inquiring about genuine TOTO spare part:\n\n• Part Code: ${product.productCode}\n• Description: ${product.description}\n• Category: ${product.category}\n• Quantity: ${quantity}\n\nPlease confirm availability and provide quotation.`
  );

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/70 backdrop-blur-sm overflow-y-auto animate-fadeIn transition-all duration-300"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border border-cyan-500/40 bg-slate-900 shadow-2xl overflow-hidden animate-scaleUp bevel-3d transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80 flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-md shadow-cyan-400" />
            <span className="font-mono text-xs font-semibold text-slate-300 tracking-wider uppercase">
              TOTO Technical Component Specification &bull; Gurugram Hub
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-all hover:rotate-90 duration-200"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Scrollable Container */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Column: Visual & Schematic */}
          <div className="md:col-span-6 flex flex-col items-center">
            {/* View Mode Toggle */}
            <div className="w-full flex items-center justify-between mb-3 text-xs font-mono">
              <span className="text-slate-400">Rendering Mode:</span>
              <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800">
                {hasPhoto && (
                  <button
                    onClick={() => setViewMode('photo')}
                    className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                      viewMode === 'photo'
                        ? 'bg-emerald-500/25 text-emerald-300 font-bold border border-emerald-500/50 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Authentic Photo
                  </button>
                )}
                <button
                  onClick={() => setViewMode('3d')}
                  className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                    viewMode === '3d'
                      ? 'bg-cyan-500/25 text-cyan-300 font-bold border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Box className="w-3 h-3" />
                  3D Turntable
                </button>
                <button
                  onClick={() => setViewMode('studio')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    viewMode === 'studio'
                      ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Studio CAD
                </button>
                <button
                  onClick={() => setViewMode('schematic')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    viewMode === 'schematic'
                      ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Technical Grid
                </button>
              </div>
            </div>

            {/* Illustration Canvas with 3D Inspector Option */}
            <div 
              onMouseDown={viewMode === '3d' ? handleMouseDown3D : undefined}
              onMouseMove={viewMode === '3d' ? handleMouseMove3D : undefined}
              onMouseUp={viewMode === '3d' ? handleMouseUp3D : undefined}
              onMouseLeave={viewMode === '3d' ? handleMouseUp3D : undefined}
              className={`relative w-full rounded-2xl p-3 transition-all duration-200 overflow-hidden ${
                viewMode === 'photo'
                  ? 'bg-slate-950/90 border border-emerald-500/40 shadow-xl shadow-emerald-950/20'
                  : viewMode === '3d'
                  ? 'cursor-grab active:cursor-grabbing bg-slate-950/80 border border-cyan-500/40 shadow-inner'
                  : viewMode === 'schematic'
                  ? 'bg-cyan-950/20 border border-cyan-800/50'
                  : 'bg-slate-950/40 border border-slate-800'
              }`}
              style={{ perspective: '1000px' }}
            >
              {viewMode === 'photo' && photoUrl ? (
                <div className="relative w-full aspect-square max-h-[460px] flex items-center justify-center p-4 bg-gradient-to-b from-slate-900/60 via-slate-950 to-slate-900/60 rounded-xl overflow-hidden group">
                  <img
                    src={photoUrl}
                    alt={`${product.productCode} - ${product.description}`}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.7)] group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/90 border border-emerald-500/60 text-emerald-300 text-xs font-mono font-bold shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    AUTHENTIC OEM PHOTO
                  </div>
                  <div className="absolute bottom-3 left-3 text-[10px] font-mono text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-md border border-slate-800">
                    Hover to inspect component detail
                  </div>
                </div>
              ) : (
                /* 3D Isometric Turntable / Studio CAD Wrapper */
                <div
                  style={
                    viewMode === '3d'
                      ? {
                          transform: `rotateX(${rotation3D.x}deg) rotateY(${rotation3D.y}deg)`,
                          transformStyle: 'preserve-3d',
                          transition: isDragging3D ? 'none' : 'transform 0.08s linear',
                        }
                      : undefined
                  }
                  className="preserve-3d"
                >
                  <ProductIllustration product={product} size="detail" />
                </div>
              )}

              {/* 3D Turntable Controls Overlay */}
              {viewMode === '3d' && (
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono text-[10px] text-slate-400 bg-slate-950/80 px-2.5 py-1 rounded-lg border border-slate-800 pointer-events-auto">
                  <span>DRAG TO ROTATE &bull; PITCH: {Math.round(rotation3D.x)}° YAW: {Math.round(rotation3D.y % 360)}°</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setAutoTurntable(!autoTurntable);
                      }}
                      className="text-cyan-300 hover:text-white flex items-center gap-1"
                    >
                      <RotateCw className={`w-3 h-3 ${autoTurntable ? 'animate-spin' : ''}`} />
                      {autoTurntable ? 'Spinning' : 'Spin'}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setRotation3D({ x: -12, y: 20 });
                      }}
                      className="text-slate-400 hover:text-white"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Accurate Disclaimer */}
            <p className="mt-3 text-[11px] font-mono text-slate-400 text-center">
              Accurate technical geometry matching genuine TOTO engineering blueprints.
            </p>
          </div>

          {/* Right Column: Specifications & Actions */}
          <div className="md:col-span-6 flex flex-col justify-between">
            <div>
              {/* Product Code Badge & Copy */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 rounded-xl bg-cyan-950/90 border border-cyan-700 px-3 py-1.5 shadow-md shadow-cyan-950">
                  <span className="font-mono text-base sm:text-lg font-bold text-cyan-200 tracking-wider">
                    {product.productCode}
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="p-1 rounded text-cyan-400 hover:text-white transition-colors"
                    title="Copy Exact Code"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                  {product.category}
                </span>
              </div>

              {/* Exact Description Heading */}
              <h2 className="mt-4 text-xl sm:text-2xl font-display font-semibold text-white leading-snug">
                {product.description}
              </h2>

              {/* Strict Inventory & Verification Protocol Box */}
              <div className="mt-5 rounded-xl border border-amber-900/40 bg-amber-950/20 p-3.5 text-xs text-amber-200/90 space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-amber-300">
                  <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>Real Service Center Verification Notice</span>
                </div>
                <p className="leading-relaxed text-slate-300 text-[11px]">
                  To protect your sanitaryware warranty and prevent mismatch errors, Real Service Center supplies verified genuine TOTO components. Live inventory and pricing are quoted upon fixture verification.
                </p>
              </div>

              {/* Technical Attributes Table */}
              <div className="mt-5 space-y-2 border-t border-slate-800 pt-4 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Authoritative Product Code</span>
                  <span className="text-cyan-300 font-semibold">{product.productCode}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Primary Category</span>
                  <span className="text-slate-200">{product.category}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Component Specification</span>
                  <span className="text-slate-200">TOTO Sanitaryware Standard</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-800/60">
                  <span className="text-slate-400">Supplier Desk</span>
                  <span className="text-slate-200">Real Service Center Gurugram</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-6 pt-4 border-t border-slate-800 space-y-3">
              {/* Quantity Counter & Add to Quote */}
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl bg-slate-950 border border-slate-800 p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm font-semibold text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => onToggleEnquiry(product, quantity)}
                  className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all btn-tactile-3d ${
                    isInEnquiry
                      ? 'bg-cyan-500/25 border border-cyan-400 text-cyan-200'
                      : 'bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold'
                  }`}
                >
                  {isInEnquiry ? (
                    <>
                      <Check className="w-4 h-4 text-cyan-300" />
                      In Reservation List ({quantity}x)
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Add to Counter Reservation
                    </>
                  )}
                </button>
              </div>

              {/* Secondary Actions with 3D tactile states */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`https://wa.me/917827786657?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-emerald-950/80 hover:bg-emerald-900/80 border border-emerald-700/80 text-emerald-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all btn-tactile-emerald-3d"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  WhatsApp Inquire
                </a>

                <button
                  onClick={() => {
                    onClose();
                    onAskAI(product);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border border-slate-700 hover:border-cyan-500/40 active:scale-95"
                >
                  <Wrench className="w-4 h-4 text-sky-400" />
                  AI Troubleshoot
                </button>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

