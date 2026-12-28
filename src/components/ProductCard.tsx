import React from 'react';
import { Product } from '../types';
import { ProductIllustration } from './ProductIllustration';
import { TiltCard3D } from './TiltCard3D';
import { Plus, Check, Eye, MessageSquare, ArrowRight, ShieldCheck } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  isInEnquiry: boolean;
  onToggleEnquiry: (product: Product) => void;
  onInspect: (product: Product) => void;
  onInstantQuote: (product: Product) => void;
  isLightMode?: boolean;
  isTargeted?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isInEnquiry,
  onToggleEnquiry,
  onInspect,
  onInstantQuote,
  isLightMode = false,
  isTargeted = false,
}) => {
  return (
    <TiltCard3D
      maxTilt={10}
      scaleOnHover={1.025}
      glareOpacity={isLightMode ? 0.15 : 0.2}
      className="h-full rounded-2xl"
    >
      <div 
        id={`product-card-${product.productCode}`}
        className={`group relative h-full flex flex-col justify-between rounded-2xl p-4 transition-all duration-300 preserve-3d ${
          isTargeted
            ? 'ring-4 ring-cyan-500 ring-offset-2 border-cyan-500 shadow-2xl bg-cyan-50/40'
            : isLightMode
            ? 'border border-slate-200/90 bg-white shadow-md hover:shadow-2xl hover:border-cyan-500 bevel-3d-light hover:bevel-3d-light-hover'
            : 'border border-slate-800/90 bg-slate-900/70 hover:border-cyan-500/60 hover:bg-slate-900/95 bevel-3d'
        }`}
      >
        <div>
          {/* Product Visual Illustration with 3D Elevation */}
          <div
            onClick={() => onInspect(product)}
            className={`cursor-pointer overflow-hidden rounded-xl border transition-all duration-300 ${
              isLightMode
                ? 'bg-slate-50 border-slate-200 group-hover:border-cyan-400 group-hover:shadow-lg group-hover:shadow-cyan-100'
                : 'bg-slate-950/80 border-slate-800/80 group-hover:border-cyan-500/40 group-hover:shadow-lg group-hover:shadow-cyan-950/50'
            }`}
            style={{ transform: 'translateZ(20px)' }}
          >
            <ProductIllustration product={product} size="md" />
          </div>

          {/* Product Details Header with 3D Pop */}
          <div 
            className="mt-4 flex items-start justify-between gap-2"
            style={{ transform: 'translateZ(25px)' }}
          >
            <div>
              {/* EXACT PRODUCT CODE in high-contrast monospace with 3D badge */}
              <div 
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 shadow-sm ${
                  isLightMode
                    ? 'bg-cyan-50 border border-cyan-300 text-cyan-900'
                    : 'bg-cyan-950/90 border border-cyan-700/80 text-cyan-200'
                }`}
              >
                <span className="font-mono text-sm font-bold tracking-wide">
                  {product.productCode}
                </span>
              </div>

              {/* Category tag */}
              <div 
                className={`mt-1.5 flex items-center gap-1.5 text-[11px] font-mono ${
                  isLightMode ? 'text-slate-600 font-medium' : 'text-slate-400'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                <span>{product.category}</span>
              </div>
            </div>

            {/* Inspect Button with 3D hover */}
            <button
              onClick={() => onInspect(product)}
              className={`p-2 rounded-xl border transition-all active:scale-95 ${
                isLightMode
                  ? 'text-slate-600 hover:text-cyan-700 hover:bg-slate-100 border-slate-200'
                  : 'text-slate-400 hover:text-cyan-300 hover:bg-slate-800 border-transparent hover:border-slate-700'
              }`}
              title="Inspect Technical Schematic"
              style={{ transform: 'translateZ(30px)' }}
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {/* EXACT SUPPLIED DESCRIPTION */}
          <p 
            className={`mt-3 text-sm line-clamp-3 leading-relaxed font-sans ${
              isLightMode ? 'text-slate-800 font-medium' : 'text-slate-200'
            }`}
            style={{ transform: 'translateZ(15px)' }}
          >
            {product.description}
          </p>
        </div>

        {/* Action Buttons Footer with 3D Tactile Feedback */}
        <div 
          className={`mt-5 pt-3 border-t flex items-center gap-2 ${
            isLightMode ? 'border-slate-200' : 'border-slate-800/80'
          }`}
          style={{ transform: 'translateZ(28px)' }}
        >
          <button
            onClick={() => onToggleEnquiry(product)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
              isInEnquiry
                ? isLightMode
                  ? 'bg-cyan-600 text-white font-bold shadow-md shadow-cyan-600/30'
                  : 'bg-cyan-500/20 border border-cyan-500 text-cyan-300 font-bold shadow-sm'
                : isLightMode
                  ? 'bg-slate-100 hover:bg-cyan-50 text-slate-800 hover:text-cyan-800 border border-slate-300 hover:border-cyan-400'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-cyan-500/50 hover:text-white'
            }`}
          >
            {isInEnquiry ? (
              <>
                <Check className={`w-3.5 h-3.5 ${isLightMode ? 'text-white' : 'text-cyan-400'}`} />
                In Enquiry List
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                Add to Quote
              </>
            )}
          </button>

          <button
            onClick={() => onInstantQuote(product)}
            className={`p-2 rounded-xl border transition-all active:scale-95 shadow-sm ${
              isLightMode
                ? 'bg-emerald-600 text-white hover:bg-emerald-500 border-emerald-600'
                : 'bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-800/70 text-emerald-400 hover:text-emerald-300'
            }`}
            title="Direct WhatsApp Inquiry for this component"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>
      </div>
    </TiltCard3D>
  );
};

