import React, { useState } from 'react';
import { 
  Search,
  CheckCircle2,
  AlertCircle,
  Truck,
  Box,
  MessageSquare,
  X,
  Layers,
  Bot,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  Wrench,
  PackageCheck,
  ArrowUp,
  FileCheck,
  ChevronRight,
  Sparkles,
  Navigation
} from 'lucide-react';
import { ProductCategory, Product, EnquiryItem } from '../types';
import { TOTO_PRODUCTS } from '../data/products';
import { RealServiceLogo } from './RealServiceLogo';
import { 
  openWhatsAppChat, 
  openGoogleMapsDirections, 
  DEPOT_FULL_ADDRESS,
  GOOGLE_MAPS_DIRECTIONS_URL,
  getWhatsAppUrl
} from '../utils/navigation';

interface FooterProps {
  onNavigateCatalog: (category?: ProductCategory, search?: string) => void;
  onOpenAssistant: () => void;
  onOpenTroubleshooting?: () => void;
  onOpenAdmin?: () => void;
  onNavigateContact?: () => void;
  onSelectProduct?: (product: Product) => void;
  onOpenTracking?: () => void;
  onToggleEnquiry?: (product: Product) => void;
  enquiryItems?: EnquiryItem[];
  isLightMode?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateCatalog,
  onOpenAssistant,
  onOpenTroubleshooting,
  onOpenAdmin,
  onNavigateContact,
  onSelectProduct,
  onOpenTracking,
  onToggleEnquiry,
  enquiryItems = [],
  isLightMode = true,
}) => {
  const [quickCodeQuery, setQuickCodeQuery] = useState('');
  const [quickCodeError, setQuickCodeError] = useState('');

  const handleQuickCodeLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickCodeQuery.trim().toUpperCase();
    if (!clean) return;

    // Search in product catalog
    const exact = TOTO_PRODUCTS.find((p) => p.productCode.toUpperCase() === clean);
    if (exact) {
      if (onSelectProduct) {
        onSelectProduct(exact);
      } else {
        onNavigateCatalog(undefined, clean);
      }
      setQuickCodeError('');
      setQuickCodeQuery('');
      return;
    }

    const matches = TOTO_PRODUCTS.filter(
      (p) =>
        p.productCode.toUpperCase().includes(clean) ||
        p.description.toUpperCase().includes(clean)
    );

    if (matches.length > 0) {
      onNavigateCatalog(undefined, clean);
      setQuickCodeError('');
      setQuickCodeQuery('');
    } else {
      setQuickCodeError(`Part code "${clean}" not directly matched. Click below to search full matrix or ask WhatsApp helpline.`);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="app-footer" className="relative z-30 w-full bg-slate-950 text-slate-100 border-t-2 border-slate-700 shadow-2xl">
      
      {/* 4 Pillars Trust Bar */}
      <div className="w-full bg-slate-900/90 border-b border-slate-800 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950 shadow-md">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-2.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-white">100% Genuine OEM Spares</h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Authentic factory-sealed TOTO components with original Japanese precision engineering standards and barcode seals.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950 shadow-md">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-2.5">
              <MapPin className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-white">Gurugram Depot Counter Collection</h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Direct walk-in counter collection at Gurugram Central Depot. Physical parts inspection, compatibility check, and immediate collection.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950 shadow-md">
            <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 mb-2.5">
              <FileCheck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-white">Schematics Cross-Matching</h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Senior technicians verify dimensional diagrams and revision numbers before counter handover to guarantee a zero-mismatch fit.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-800 bg-slate-950 shadow-md">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-2.5">
              <Phone className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-white">Direct Specialist Hotline</h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Instant diagnostic escalation via WhatsApp (+91 78277 86657) for urgent luxury fixture repairs and part identification.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Part Lookup Strip */}
      <div className="w-full bg-slate-900/50 border-b border-slate-800 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center md:text-left">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center flex-shrink-0">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h5 className="font-bold text-sm text-white">Quick Part Number Lookup</h5>
              <p className="text-xs text-slate-400">Search 460+ verified TOTO spare codes (e.g. WH131-T1, TC500-D1, THU004)</p>
            </div>
          </div>

          <form onSubmit={handleQuickCodeLookup} className="flex items-center gap-2 w-full md:w-auto">
            <input
              type="text"
              value={quickCodeQuery}
              onChange={(e) => setQuickCodeQuery(e.target.value)}
              placeholder="Enter part code (e.g. TCF4732)..."
              className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-full md:w-64"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-mono font-bold text-xs flex items-center gap-1.5 transition-all flex-shrink-0 shadow-sm"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Verify</span>
            </button>
          </form>
        </div>
        {quickCodeError && (
          <div className="max-w-7xl mx-auto mt-2 text-xs text-amber-400 font-mono flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{quickCodeError}</span>
            <button
              onClick={() => onNavigateCatalog(undefined, quickCodeQuery)}
              className="underline text-cyan-300 ml-2"
            >
              Open Catalog
            </button>
          </div>
        )}
      </div>

      {/* Main 4-Column Directory Grid */}
      <div className="w-full py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">

            {/* Col 1: Brand & Scope (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shadow-md flex-shrink-0">
                  <RealServiceLogo variant="icon" size="sm" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-base text-white tracking-tight">
                      REAL SERVICE CENTER
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                      EST. 2012
                    </span>
                  </div>
                  <p className="text-xs font-mono text-cyan-400 font-semibold">
                    Premier TOTO Sanitaryware Spares Depot
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Specialist technical parts depot supplying 100% genuine factory-sealed TOTO spare parts, Washlet electronics, concealed cistern flush valves, hydraulic dampers, and sensor solenoid assemblies for direct counter pickup.
              </p>

              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>CENTRAL WAREHOUSE STATUS</span>
                </div>
                <p className="text-xs text-slate-300">
                  Gurugram Central Depot is operational for walk-in counter collection and technical pickup (Mon-Sat 10:00 AM - 7:30 PM).
                </p>
              </div>
            </div>

            {/* Col 2: Catalog Categories (3 cols) */}
            <div className="lg:col-span-3 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-white uppercase tracking-wider">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>POPULAR TOTO SPARES</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li>
                  <button
                    onClick={() => {
                      onNavigateCatalog('Flush Valves');
                      scrollToTop();
                    }}
                    className="hover:text-cyan-400 transition-colors flex items-center gap-1.5 text-left"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    <span>Concealed Cistern Flush Valves</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      onNavigateCatalog('Inlet/Fill Valves');
                      scrollToTop();
                    }}
                    className="hover:text-cyan-400 transition-colors flex items-center gap-1.5 text-left"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    <span>Inlet / Fill Valves &amp; Float Units</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      onNavigateCatalog('Washlet Components');
                      scrollToTop();
                    }}
                    className="hover:text-cyan-400 transition-colors flex items-center gap-1.5 text-left"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    <span>Washlet Wand, Remote &amp; Solenoids</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      onNavigateCatalog('Sensors');
                      scrollToTop();
                    }}
                    className="hover:text-cyan-400 transition-colors flex items-center gap-1.5 text-left"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    <span>Urinal &amp; Faucet Sensor Solenoids</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      onNavigateCatalog('Soft Close Components');
                      scrollToTop();
                    }}
                    className="hover:text-cyan-400 transition-colors flex items-center gap-1.5 text-left"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    <span>Soft-Close Seat Dampers &amp; Hinges</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      onNavigateCatalog('Cartridges');
                      scrollToTop();
                    }}
                    className="hover:text-cyan-400 transition-colors flex items-center gap-1.5 text-left"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    <span>Thermostatic Cartridges &amp; Diverters</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      onNavigateCatalog();
                      scrollToTop();
                    }}
                    className="text-cyan-400 font-bold hover:underline pt-1 flex items-center gap-1"
                  >
                    <span>Browse Full 460+ Verified Catalog &rarr;</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Brands We Work With (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-white uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>BRANDS WE WORK WITH</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center justify-between group">
                  <span className="font-bold text-white group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    TOTO
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">Primary Depot</span>
                </li>
                <li className="flex items-center justify-between group">
                  <span className="text-slate-300 group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    Kohler
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Valves &amp; Cisterns</span>
                </li>
                <li className="flex items-center justify-between group">
                  <span className="text-slate-300 group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    Grohe
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Thermostats</span>
                </li>
                <li className="flex items-center justify-between group">
                  <span className="text-slate-300 group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    Geberit
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Flush Plates</span>
                </li>
                <li className="flex items-center justify-between group">
                  <span className="text-slate-300 group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    Jaquar / Artize
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Cartridges</span>
                </li>
                <li className="flex items-center justify-between group">
                  <span className="text-slate-300 group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    Duravit
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Fittings</span>
                </li>
                <li className="flex items-center justify-between group">
                  <span className="text-slate-300 group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    Hansgrohe / Axor
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Mixers</span>
                </li>
                <li className="flex items-center justify-between group">
                  <span className="text-slate-300 group-hover:text-cyan-400 transition-colors flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                    American Standard
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Spares</span>
                </li>
              </ul>
              <div className="pt-2 border-t border-slate-800">
                <a
                  href={getWhatsAppUrl('Hello Real Service Center, I need assistance with spare parts for my sanitaryware brand.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
                >
                  <MessageSquare className="w-3 h-3 text-emerald-400" />
                  <span>Ask For Any Brand Spares &rarr;</span>
                </a>
              </div>
            </div>

            {/* Col 4: Central Depot & Contact (3 cols) */}
            <div className="lg:col-span-3 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-white uppercase tracking-wider">
                <MapPin className="w-4 h-4 text-rose-500" />
                <span>GURUGRAM CENTRAL DEPOT</span>
              </div>

              <div className="space-y-2.5 text-xs text-slate-300">
                <p className="leading-relaxed">
                  {DEPOT_FULL_ADDRESS}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={GOOGLE_MAPS_DIRECTIONS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-cyan-900/80 hover:bg-cyan-800 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Get Directions</span>
                  </a>

                  <a
                    href={getWhatsAppUrl('Hello Real Service Center Gurugram, I need genuine TOTO spare parts assistance.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp Us</span>
                  </a>
                </div>

                <div className="pt-2 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold font-mono">
                    <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                    <a
                      href={getWhatsAppUrl('Hello Real Service Center, I am calling/messaging regarding TOTO spare parts.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline text-left cursor-pointer"
                    >
                      +91 78277 86657
                    </a>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300 font-mono">
                    <Mail className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                    <a href="mailto:realservicetoto@gmail.com" className="hover:text-cyan-300">
                      realservicetoto@gmail.com
                    </a>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400 text-[11px] pt-0.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                    <span>Mon - Sat: 10:00 AM &ndash; 5:30 PM IST</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Copyright & Disclaimer */}
          <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
            <div className="space-y-1 text-center md:text-left">
              <div>
                &copy; {new Date().getFullYear()} Real Service Center. All rights reserved. Authoritative TOTO Spare Parts Directory.
              </div>
              <p className="text-[11px] text-slate-500 max-w-2xl leading-relaxed">
                Disclaimer: TOTO is a registered trademark of TOTO Ltd. Real Service Center is an independent specialist spare-parts identification, technical cross-referencing, and trade supply facility.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                460+ Verified Catalog Spares
              </span>

              {/* Back to top button */}
              <button
                onClick={scrollToTop}
                className="p-2 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700 transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer shadow-md"
                title="Scroll back to top"
              >
                <ArrowUp className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-xs font-bold">Back to Top</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
};
