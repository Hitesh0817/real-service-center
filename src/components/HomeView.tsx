import React, { useState } from 'react';
import { Product, ProductCategory, EnquiryItem } from '../types';
import { TOTO_PRODUCTS } from '../data/products';
import { Interactive3DStage } from './Interactive3DStage';
import { TiltCard3D } from './TiltCard3D';
import { FeaturedCarousel } from './FeaturedCarousel';
import { Scroll3DSection } from './Scroll3DSection';
import { ReviewsSection } from './ReviewsSection';
import { 
  openWhatsAppChat, 
  openGoogleMapsDirections, 
  copyToClipboard, 
  DEPOT_FULL_ADDRESS, 
  DEPOT_PHONE,
  DEPOT_COORDINATES,
  GOOGLE_MAPS_DIRECTIONS_URL,
  GOOGLE_MAPS_PLACE_URL,
  getWhatsAppUrl
} from '../utils/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Search, 
  Wrench, 
  Bot, 
  Cpu, 
  CheckCircle2, 
  ArrowRight, 
  AlertCircle, 
  Layers, 
  MessageSquare, 
  Sparkles,
  Phone,
  Compass,
  FileText,
  Box,
  ExternalLink,
  MapPin,
  Clock,
  Mail,
  Copy,
  Check,
  Navigation,
  Truck,
  Waves,
  Gauge,
  Radio,
  Zap,
  Tag
} from 'lucide-react';

interface HomeViewProps {
  onNavigateCatalog: (category?: ProductCategory, search?: string) => void;
  onOpenAssistant: () => void;
  onOpenTroubleshooting: () => void;
  onOpenEnquiry: () => void;
  onInspectProduct: (product: Product) => void;
  onToggleEnquiry: (product: Product) => void;
  enquiryItems: EnquiryItem[];
  onNavigateContact?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigateCatalog,
  onOpenAssistant,
  onOpenTroubleshooting,
  onOpenEnquiry,
  onInspectProduct,
  onToggleEnquiry,
  enquiryItems,
  onNavigateContact,
}) => {
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedCoordinates, setCopiedCoordinates] = useState(false);
  const handleCopyAddress = async () => {
    const success = await copyToClipboard(DEPOT_FULL_ADDRESS);
    if (success) {
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2500);
    }
  };

  const handleCopyCoordinates = async () => {
    const coords = `${DEPOT_COORDINATES.lat}, ${DEPOT_COORDINATES.lng}`;
    const success = await copyToClipboard(coords);
    if (success) {
      setCopiedCoordinates(true);
      setTimeout(() => setCopiedCoordinates(false), 2500);
    }
  };

  const handleDirectionsClick = () => {
    openGoogleMapsDirections();
  };

  const handleWhatsAppClick = () => {
    const defaultMsg = 'Hello Real Service Center Gurugram, I am visiting your depot for TOTO parts identification and pricing.';
    openWhatsAppChat(defaultMsg);
  };

  const categories = [
    { 
      name: 'Washlet Components' as ProductCategory, 
      count: 52, 
      desc: 'Instant water heaters, spray wands, booster pumps, deodorizer fans, and PCB logic boards.',
      icon: Cpu,
      gradient: 'from-cyan-500/15 via-sky-500/10 to-transparent',
      borderColor: 'group-hover:border-cyan-500',
      iconBg: 'bg-cyan-50 text-cyan-600 border-cyan-200 group-hover:bg-cyan-500 group-hover:text-white',
      badgeBg: 'bg-cyan-50 text-cyan-800 border-cyan-200',
      tagColor: 'bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100',
      popularSkus: ['TCF4732', 'TCF6632', 'Wand Nozzle', 'PCB-981']
    },
    { 
      name: 'Soft Close Components' as ProductCategory, 
      count: 48, 
      desc: 'Hydraulic silicone oil dampers, stainless hinge pins, mounting bolts, and seat boss assemblies.',
      icon: Layers,
      gradient: 'from-indigo-500/15 via-violet-500/10 to-transparent',
      borderColor: 'group-hover:border-indigo-500',
      iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-200 group-hover:bg-indigo-500 group-hover:text-white',
      badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      tagColor: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100',
      popularSkus: ['TC500-D1', 'TC504-H', 'THU495', 'Silicone Damper']
    },
    { 
      name: 'Flush Valves' as ProductCategory, 
      count: 54, 
      desc: 'Dual-flush tower assemblies, bottom silicone base seals, cable linkages, and flapper discs.',
      icon: Waves,
      gradient: 'from-sky-500/15 via-blue-500/10 to-transparent',
      borderColor: 'group-hover:border-sky-500',
      iconBg: 'bg-sky-50 text-sky-600 border-sky-200 group-hover:bg-sky-500 group-hover:text-white',
      badgeBg: 'bg-sky-50 text-sky-800 border-sky-200',
      tagColor: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
      popularSkus: ['THU004', 'THU435', 'Dual-Flush Tower', 'Base Flapper']
    },
    { 
      name: 'Inlet/Fill Valves' as ProductCategory, 
      count: 38, 
      desc: 'High-pressure ballcock valves, float diaphragms, anti-siphon heads, and stainless filter washers.',
      icon: Gauge,
      gradient: 'from-emerald-500/15 via-teal-500/10 to-transparent',
      borderColor: 'group-hover:border-emerald-500',
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200 group-hover:bg-emerald-500 group-hover:text-white',
      badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      tagColor: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
      popularSkus: ['WH131-T1', 'TSU01W.10R', 'Diaphragm Unit', 'Float Cock']
    },
    { 
      name: 'Sensors' as ProductCategory, 
      count: 32, 
      desc: 'Urinal infrared sensor eyes, human body microwave radars, CPU control controllers, and auto-faucets.',
      icon: Radio,
      gradient: 'from-amber-500/15 via-orange-500/10 to-transparent',
      borderColor: 'group-hover:border-amber-500',
      iconBg: 'bg-amber-50 text-amber-600 border-amber-200 group-hover:bg-amber-500 group-hover:text-white',
      badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
      tagColor: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
      popularSkus: ['TEA99D', 'TEN40AW', 'Infrared Radar', 'PIR Solenoid']
    },
    { 
      name: 'Solenoid Valves' as ProductCategory, 
      count: 26, 
      desc: 'Electromagnetic coils, pilot water valves, 12V/24V DC plungers, and washlet manifold distributors.',
      icon: Zap,
      gradient: 'from-rose-500/15 via-pink-500/10 to-transparent',
      borderColor: 'group-hover:border-rose-500',
      iconBg: 'bg-rose-50 text-rose-600 border-rose-200 group-hover:bg-rose-500 group-hover:text-white',
      badgeBg: 'bg-rose-50 text-rose-800 border-rose-200',
      tagColor: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
      popularSkus: ['THU304', '12V DC Coil', 'Pilot Manifold', 'Water Switch']
    },
  ];

  const handleInspectByCode = (code: string) => {
    const found = TOTO_PRODUCTS.find((p) => p.productCode === code);
    if (found) {
      onInspectProduct(found);
    } else {
      onNavigateCatalog();
    }
  };

  const handleInstantQuote = (p: Product) => {
    openWhatsAppChat(
      `Hello Real Service Center Gurugram, I require pricing and availability for TOTO part code: ${p.productCode} (${p.description}).`
    );
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-cyan-100 selection:text-cyan-900 pb-20 relative z-10">
      {/* 3D SCROLL SECTION 1: Hero & 3D CAD Centerpiece */}
      <Scroll3DSection intensity={4} depth={20} className="w-full">
        <section className="relative overflow-hidden border-b border-slate-200 bg-white pt-10 pb-16 sm:pt-16 sm:pb-24 bg-tech-blueprint-white">
          {/* Subtle luminous ambient glow for white engineering layout */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(2,132,199,0.06),transparent_70%)] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-4">
              {/* Authoritative Badge with 3D Depth */}
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 border border-cyan-300 px-4 py-1.5 text-xs font-mono text-cyan-900 shadow-sm animate-in fade-in slide-in-from-top-3 duration-500 font-semibold">
                <ShieldCheck className="w-4 h-4 text-cyan-600" />
                <span>OFFICIAL TOTO SPARE PARTS SPECIALIST</span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-600" />
                <span>GURUGRAM, INDIA</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold text-slate-900 tracking-tight leading-[1.1]">
                Authentic TOTO Spare Parts &amp; Technical Identification
              </h1>

              {/* Sub-headline strictly adhering to business scope */}
              <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-2xl mx-auto font-medium">
                Real Service Center is India’s specialist inventory and quotation desk for genuine TOTO sanitaryware components, Washlet electronics, flush valves, soft-close dampers, and sensors.
              </p>

              {/* Mandatory Non-Generic Notice */}
              <div className="inline-block rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-mono text-slate-600 shadow-sm">
                Specialist parts supplier &middot; We do not offer generic plumbing, electrician, or home repair services.
              </div>

              {/* Primary Action Buttons with 3D Tactile Feedback */}
              <div className="pt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                <button
                  onClick={() => onNavigateCatalog()}
                  className="px-6 py-3.5 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm flex items-center gap-2 shadow-xl shadow-cyan-600/25 transition-all btn-tactile-3d"
                >
                  <Layers className="w-4 h-4" />
                  Browse Full 460+ TOTO Catalog
                </button>

                <button
                  onClick={onOpenAssistant}
                  className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm flex items-center gap-2 border border-slate-300 shadow-md transition-all active:scale-95"
                >
                  <Bot className="w-4 h-4 text-cyan-600" />
                  Identify Part with AI / Photo
                </button>

                <button
                  onClick={onOpenTroubleshooting}
                  className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium border border-slate-200 flex items-center gap-2 transition-all active:scale-95"
                >
                  <Wrench className="w-4 h-4 text-amber-500" />
                  Diagnostic Guide
                </button>
              </div>
            </div>

            {/* Interactive 3D Exploded Assembly Centerpiece (Light Theme) */}
            <div className="max-w-5xl mx-auto">
              <Interactive3DStage onInspectProductByCode={handleInspectByCode} isLightMode={true} />
            </div>

            {/* Core Metrics Bar with 3D Bevels */}
            <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm bevel-3d-light">
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-slate-900">460+</div>
                <div className="text-xs font-mono text-slate-500 mt-1 font-medium">Authoritative Spares</div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm bevel-3d-light">
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-cyan-700">100%</div>
                <div className="text-xs font-mono text-slate-500 mt-1 font-medium">Genuine TOTO Factory Parts</div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm bevel-3d-light">
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-600">2 Hrs</div>
                <div className="text-xs font-mono text-slate-500 mt-1 font-medium">Quote Response Time</div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm bevel-3d-light">
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-sky-700">Gurugram</div>
                <div className="text-xs font-mono text-slate-500 mt-1 font-medium">Pan-India Transit Hub</div>
              </div>
            </div>
          </div>
        </section>
      </Scroll3DSection>

      {/* Featured Products Showcase Section */}
      <section className="w-full pt-8 sm:pt-12">
        <FeaturedCarousel
          products={TOTO_PRODUCTS}
          onInspectProduct={onInspectProduct}
          onToggleEnquiry={onToggleEnquiry}
          enquiryItems={enquiryItems}
          onInstantQuote={handleInstantQuote}
          onNavigateCatalog={onNavigateCatalog}
          isLightMode={true}
        />
      </section>

      {/* 3D SCROLL SECTION 4: Component Categories Grid with 3D Tilt */}
      <Scroll3DSection intensity={4} depth={20} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-cyan-700 tracking-wider uppercase font-semibold">
              PARTS DIRECTORY CLASSIFICATION
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 mt-1">
              Explore TOTO Component Categories
            </h2>
          </div>
          <button
            onClick={() => onNavigateCatalog()}
            className="text-xs font-mono text-cyan-700 hover:text-cyan-900 font-bold flex items-center gap-1.5 transition-colors"
          >
            View Complete 460+ Parts Matrix
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.08,
                delayChildren: 0.05
              }
            }
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
        >
          {categories.map((cat) => {
            const IconComp = cat.icon;
            return (
              <motion.div
                key={cat.name}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                  }
                }}
              >
                <TiltCard3D
                  maxTilt={12}
                  scaleOnHover={1.03}
                  glareOpacity={0.22}
                  onClick={() => onNavigateCatalog(cat.name)}
                  className="cursor-pointer rounded-2xl group h-full"
                >
                  <div className={`relative h-full rounded-2xl border border-slate-200/90 bg-white p-6 shadow-md hover:shadow-2xl ${cat.borderColor} transition-all duration-300 flex flex-col justify-between bevel-3d-light preserve-3d overflow-hidden`}>
                    
                    {/* Category Ambient Glow Halo in Background */}
                    <div className={`absolute -top-12 -right-12 w-44 h-44 rounded-full bg-gradient-to-br ${cat.gradient} blur-2xl pointer-events-none transition-all duration-300 group-hover:opacity-100 group-hover:scale-110 opacity-60`} />

                    {/* Top Row: Floating 3D Icon & Count Badge */}
                    <div className="flex items-start justify-between gap-3 relative z-10" style={{ transform: 'translateZ(28px)' }}>
                      <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-md ${cat.iconBg}`}>
                        <IconComp className="w-6 h-6 transition-transform duration-300 group-hover:rotate-6" />
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span className={`text-xs font-mono px-2.5 py-1 rounded-full border shadow-sm font-bold flex items-center gap-1.5 transition-colors ${cat.badgeBg}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          {cat.count} Spares
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 font-medium">
                          OEM In-Stock
                        </span>
                      </div>
                    </div>

                    {/* Middle Content: Title & Technical Description */}
                    <div className="mt-4 space-y-2 relative z-10" style={{ transform: 'translateZ(20px)' }}>
                      <h3 className="font-display font-bold text-lg text-slate-900 group-hover:text-cyan-700 transition-colors tracking-tight">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed font-normal">
                        {cat.desc}
                      </p>

                      {/* Popular SKU Chips */}
                      <div className="pt-2 flex flex-wrap gap-1.5">
                        {cat.popularSkus.map((sku) => (
                          <span
                            key={sku}
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateCatalog(cat.name, sku);
                            }}
                            className={`text-[10px] font-mono px-2 py-0.5 rounded-md border font-semibold transition-all ${cat.tagColor} flex items-center gap-1 cursor-pointer hover:scale-105 active:scale-95`}
                            title={`Click to filter SKU: ${sku}`}
                          >
                            <Tag className="w-2.5 h-2.5 opacity-60" />
                            {sku}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Action Footer with 3D Pop */}
                    <div 
                      className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-mono text-slate-600 group-hover:text-cyan-700 transition-colors relative z-10"
                      style={{ transform: 'translateZ(24px)' }}
                    >
                      <span className="font-bold flex items-center gap-1.5">
                        <span>Explore Category</span>
                      </span>
                      <div className="w-7 h-7 rounded-lg bg-slate-50 group-hover:bg-cyan-50 border border-slate-200 group-hover:border-cyan-300 flex items-center justify-center transition-all">
                        <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>

                  </div>
                </TiltCard3D>
              </motion.div>
            );
          })}
        </motion.div>
      </Scroll3DSection>

      {/* 3D SCROLL SECTION 5: 3-Step Verification Workflow */}
      <Scroll3DSection intensity={4} depth={22} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 space-y-8 bevel-3d-light">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-mono text-cyan-700 uppercase tracking-wider font-semibold">
              HOW TO ORDER FROM REAL SERVICE CENTER
            </span>
            <h3 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
              3 Steps to Correct TOTO Spare Part Delivery
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Avoid mismatching components and voiding warranties by following our structured verification process.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <TiltCard3D maxTilt={7} glareOpacity={0.12} className="h-full rounded-2xl">
              <div className="h-full p-5 rounded-2xl bg-white border border-slate-200 space-y-3 bevel-3d-light preserve-3d shadow-sm">
                <div 
                  className="w-9 h-9 rounded-xl bg-cyan-600 text-white font-mono font-bold flex items-center justify-center text-sm shadow-md shadow-cyan-600/30"
                  style={{ transform: 'translateZ(20px)' }}
                >
                  01
                </div>
                <h4 
                  className="font-display font-bold text-base text-slate-900"
                  style={{ transform: 'translateZ(15px)' }}
                >
                  Locate Model or Capture Photo
                </h4>
                <p 
                  className="text-xs text-slate-600 leading-relaxed font-medium"
                  style={{ transform: 'translateZ(10px)' }}
                >
                  Check the code inside your ceramic cistern lid, Washlet barcode plate, or take a clear photo of the broken damper, valve, or wand.
                </p>
              </div>
            </TiltCard3D>

            <TiltCard3D maxTilt={7} glareOpacity={0.12} className="h-full rounded-2xl">
              <div className="h-full p-5 rounded-2xl bg-white border border-slate-200 space-y-3 bevel-3d-light preserve-3d shadow-sm">
                <div 
                  className="w-9 h-9 rounded-xl bg-cyan-600 text-white font-mono font-bold flex items-center justify-center text-sm shadow-md shadow-cyan-600/30"
                  style={{ transform: 'translateZ(20px)' }}
                >
                  02
                </div>
                <h4 
                  className="font-display font-bold text-base text-slate-900"
                  style={{ transform: 'translateZ(15px)' }}
                >
                  Submit Quotation or Ask AI
                </h4>
                <p 
                  className="text-xs text-slate-600 leading-relaxed font-medium"
                  style={{ transform: 'translateZ(10px)' }}
                >
                  Add parts to your Enquiry List or chat with our Real Service Assistant for optical photo identification and symptom cross-referencing.
                </p>
              </div>
            </TiltCard3D>

            <TiltCard3D maxTilt={7} glareOpacity={0.12} className="h-full rounded-2xl">
              <div className="h-full p-5 rounded-2xl bg-white border border-slate-200 space-y-3 bevel-3d-light preserve-3d shadow-sm">
                <div 
                  className="w-9 h-9 rounded-xl bg-cyan-600 text-white font-mono font-bold flex items-center justify-center text-sm shadow-md shadow-cyan-600/30"
                  style={{ transform: 'translateZ(20px)' }}
                >
                  03
                </div>
                <h4 
                  className="font-display font-bold text-base text-slate-900"
                  style={{ transform: 'translateZ(15px)' }}
                >
                  Technical Review &amp; Express Transit
                </h4>
                <p 
                  className="text-xs text-slate-600 leading-relaxed font-medium"
                  style={{ transform: 'translateZ(10px)' }}
                >
                  Our Gurugram parts desk confirms compatibility, provides transparent pricing, and prepares genuine sealed TOTO parts for direct counter collection at our depot.
                </p>
              </div>
            </TiltCard3D>
          </div>
        </div>
      </Scroll3DSection>

      {/* SECTION 6: Physical Depot Location & Visible Interactive Map */}
      <section id="front-page-location-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 relative z-10">
        <div id="front-page-location-map" className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 lg:p-10 space-y-8 bevel-3d-light">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 border border-cyan-300 px-3.5 py-1 text-xs font-mono text-cyan-900 font-semibold mb-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-600" />
                CENTRAL DISTRIBUTION HUB &amp; PHYSICAL COUNTER &bull; GURUGRAM
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-slate-900 tracking-tight">
                Our Location &amp; Interactive Map
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl font-medium">
                Visit our Gurugram technical counter at Sai Enclave, Old Railway Road (nearby Prem Mandir, Pratap Nagar, Sector 8) for physical inspection, exact part matching, and over-the-counter collection.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
              <a
                href={GOOGLE_MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDirectionsClick}
                className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold flex items-center gap-1.5 shadow-md shadow-cyan-600/25 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
                title="Get Google Maps turn-by-turn driving & transit directions"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Get Directions</span>
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>

              <a
                href={getWhatsAppUrl('Hello Real Service Center Gurugram, I am visiting your depot for TOTO parts identification.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/25 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
                title="Chat directly on WhatsApp with technical support"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Us</span>
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-mono text-xs font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all duration-200 cursor-pointer"
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-bold">Address Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Copy Full Address</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Grid: Location Details (Left) + Visible Interactive Map (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left: Depot Address, Transit & Contact Information */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              {/* Primary Address Box */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm bevel-3d-light space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 flex items-center justify-center flex-shrink-0 shadow-sm">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-display font-bold text-sm text-slate-900">
                      Real Service Center Depot &amp; Store
                    </h4>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      sai enclave, Plot No 17, Old Railway Rd, nearby Prem Mandir, Pratap Nagar, Sector 8, Gurugram, Haryana 122001
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-cyan-800 bg-cyan-50/80 px-2 py-0.5 rounded border border-cyan-200 font-semibold mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      Landmark: Nearby Prem Mandir, Old Railway Road
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 grid grid-cols-1 gap-2 text-xs font-mono text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-cyan-600" />
                      Counter Hours:
                    </span>
                    <span className="font-bold text-slate-800">Mon - Sat: 10:00 AM - 5:30 PM</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <Truck className="w-3.5 h-3.5 text-emerald-600" />
                      Courier Cutoff:
                    </span>
                    <span className="font-bold text-emerald-700">Same-Day 4:30 PM IST</span>
                  </div>
                </div>
              </div>

              {/* Transit & Accessibility Highlights */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5">
                <div className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-cyan-600" />
                  <span>Transit &amp; Road Accessibility</span>
                </div>
                <div className="space-y-2 text-xs text-slate-600 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
                    <span><strong>Old Railway Road &amp; Prem Mandir:</strong> Located at Sai Enclave, Plot No 17, adjacent to Prem Mandir.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-sky-400 flex-shrink-0" />
                    <span><strong>Sector 8 &amp; Pratap Nagar Corridor:</strong> Direct connectivity across Gurugram and Old Delhi arterial roads.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                    <span><strong>Direct Counter Handover:</strong> Walk-in collection at Gurugram Depot with physical demonstration and technical fitting guidance.</span>
                  </div>
                </div>
              </div>

              {/* Immediate Direct Phone & WhatsApp Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <a
                  href={getWhatsAppUrl('Hello Real Service Center Gurugram, I am visiting your depot for TOTO parts identification.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleWhatsAppClick}
                  className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-600/25 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp: +91 78277 86657</span>
                </a>

                <a
                  href={GOOGLE_MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleDirectionsClick}
                  className="px-4 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>

            {/* Right: Visible Interactive Google Map */}
            <div className="lg:col-span-7 flex flex-col rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-lg bevel-3d-light">
              {/* Map Top Status Bar */}
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-800">
                    Gurugram Hub Live Location Map
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
                    (Sector 29 / MG Road Corridor)
                  </span>
                </div>

                <a
                  href={GOOGLE_MAPS_PLACE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleDirectionsClick}
                  className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-cyan-700 hover:text-cyan-900 transition-colors cursor-pointer"
                >
                  <span>Open Fullscreen Map</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Visible Google Maps iFrame */}
              <div className="relative w-full h-[320px] sm:h-[380px] lg:h-[420px] bg-slate-100">
                <iframe
                  title="Real Service Center Gurugram Hub Map"
                  src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3507.4681509838824!2d77.01853887549473!3d28.465444775756406!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjjCsDI3JzU1LjYiTiA3N8KwMDEnMTYuMCJF!5e0!3m2!1sen!2sin!4v1789380745878!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="w-full h-full"
                />

                {/* Floating Map Overlay Badge */}
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl px-3 py-2 shadow-md max-w-xs pointer-events-none hidden sm:block">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <MapPin className="w-3.5 h-3.5 text-cyan-600" />
                    <span>Real Service Center Depot</span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                    Sai Enclave, Sector 8, Gurugram
                  </div>
                </div>
              </div>

              {/* Map Bottom Bar */}
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" />
                  <span>Physical Verification Counter &bull; Bring defective part for exact revision matching</span>
                </div>
                <a
                  href={GOOGLE_MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleDirectionsClick}
                  className="text-cyan-700 hover:text-cyan-900 font-bold flex items-center gap-1 cursor-pointer text-xs font-mono transition-colors"
                >
                  <span>Get Directions with GPS</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* CUSTOMER REVIEWS & GOOGLE MAPS FEEDBACK SECTION */}
      <ReviewsSection />

      {/* SECTION 7: Technical Helpline Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 relative z-10">
        <div className="rounded-3xl border border-emerald-300 bg-white p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl bevel-3d-light">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 text-emerald-900 px-3 py-0.5 text-xs font-mono font-semibold border border-emerald-200">
              <Phone className="w-3.5 h-3.5 text-emerald-700" />
              DIRECT WHATSAPP ENGINEERING LINE
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
              Need Instant Part Cross-Referencing?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl font-medium">
              Send a picture of your defective TOTO component directly to our Gurugram technical team for verification, exact revision matching, and immediate counter reservation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <a
              href={getWhatsAppUrl('Hello Real Service Center Gurugram, I need authentic TOTO spare part identification and quotation.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => openWhatsAppChat('Hello Real Service Center Gurugram, I need authentic TOTO spare part identification and quotation.')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all flex-shrink-0 btn-tactile-emerald-3d cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5"
              title="Connect on WhatsApp with Real Service Center Gurugram"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp: +91 78277 86657</span>
            </a>

            <button
              onClick={onOpenAssistant}
              className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 border border-slate-300 shadow-sm active:scale-95 cursor-pointer hover:-translate-y-0.5 transition-all"
            >
              <Bot className="w-4 h-4 text-cyan-600" />
              <span>Launch AI Assistant</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
