import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  ShoppingCart, 
  MessageSquare, 
  Wrench, 
  ShieldCheck, 
  Phone, 
  Menu, 
  X, 
  Compass, 
  Layers, 
  Cpu, 
  ExternalLink,
  ChevronRight,
  MapPin,
  PackageCheck
} from 'lucide-react';
import { Product } from '../types';
import { TOTO_PRODUCTS } from '../data/products';
import { RealServiceLogo } from './RealServiceLogo';
import { openWhatsAppChat } from '../utils/navigation';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  enquiryItemsCount: number;
  openEnquiryModal: () => void;
  openAssistantModal: () => void;
  openTroubleshootModal: () => void;
  openAdminModal: () => void;
  openTrackingModal?: () => void;
  onSelectProduct: (product: Product) => void;
  isLightMode?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  enquiryItemsCount,
  openEnquiryModal,
  openAssistantModal,
  openTroubleshootModal,
  openAdminModal,
  openTrackingModal,
  onSelectProduct,
  isLightMode = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Filter search results in real time
  const searchResults = searchQuery.trim()
    ? TOTO_PRODUCTS.filter(
        (p) =>
          p.productCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 8)
    : [];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className={`sticky top-0 z-40 transition-colors duration-200 backdrop-blur-md ${
      isLightMode
        ? 'border-b border-slate-200 bg-white/95 text-slate-900 shadow-sm'
        : 'border-b border-slate-800/80 bg-slate-950/90 text-slate-100'
    }`}>
      {/* Top Notification Bar */}
      <div className={`px-4 py-1.5 border-b text-xs transition-colors ${
        isLightMode
          ? 'bg-slate-900 border-slate-800 text-slate-200'
          : 'bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 border-cyan-900/30 text-slate-300'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-cyan-500/20 text-cyan-300 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider">
              AUTHORITATIVE DIRECTORY
            </span>
            <span className="hidden sm:inline text-slate-300">
              Specialist supplier of authentic TOTO spare parts &amp; Washlet components
            </span>
            <span className="sm:hidden text-slate-300">Authentic TOTO Spares</span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-xs font-mono">
            {/* Clickable Gurugram Service Center & Map link */}
            <button
              onClick={() => {
                setCurrentView('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setTimeout(() => {
                  const el = document.getElementById('service-center-map');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 120);
              }}
              className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-100 transition-colors font-semibold cursor-pointer group py-0.5"
              title="Click to view Gurugram Service Center location & interactive map"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <MapPin className="w-3.5 h-3.5 text-cyan-300" />
              <span className="underline decoration-cyan-400/50 underline-offset-2 group-hover:decoration-cyan-200">
                Gurugram Service Center &amp; Map
              </span>
            </button>

            {/* Clickable Contact Desk link */}
            <button
              onClick={() => {
                setCurrentView('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setTimeout(() => {
                  const el = document.getElementById('contact-requisition-form');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 120);
              }}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors font-semibold cursor-pointer group py-0.5"
              title="Click to open Contact & Parts Requisition form"
            >
              <Phone className="w-3.5 h-3.5 text-cyan-400" />
              <span className="underline decoration-slate-500 underline-offset-2 group-hover:decoration-slate-300">
                Contact Desk
              </span>
            </button>

            <a
              href="https://wa.me/917827786657?text=Hello%20Real%20Service%20Center%2C%20I%20need%20authentic%20TOTO%20spare%20parts%20identification%20and%20quotation."
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
            >
              WhatsApp: +91 78277 86657
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Brand Logo with Real Service Center Official Emblem */}
          <div
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-3 cursor-pointer group flex-shrink-0"
          >
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/90 flex items-center justify-center p-1 shadow-md group-hover:border-cyan-500 transition-all flex-shrink-0">
              <RealServiceLogo variant="icon" size="sm" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`font-display font-black text-lg sm:text-xl tracking-tight transition-colors ${
                  isLightMode ? 'text-[#0a2e72] group-hover:text-cyan-700' : 'text-white group-hover:text-cyan-300'
                }`}>
                  REAL SERVICE CENTER
                </span>
                <span className={`hidden lg:inline text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded border ${
                  isLightMode ? 'bg-slate-100 text-slate-700 border-slate-300' : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}>
                  EST. 2012
                </span>
              </div>
              <p className={`text-[11px] font-mono tracking-wider uppercase font-semibold ${
                isLightMode ? 'text-[#0284c7]' : 'text-cyan-400/90'
              }`}>
                TOTO Spare Parts &amp; Washlet Specialist
              </p>
            </div>
          </div>

          {/* Search Bar (Desktop) */}
          <div className="hidden md:flex flex-1 max-w-md relative" ref={searchRef}>
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder="Search 460+ exact TOTO codes (e.g. TC500-D1, WH131-T1, TCM1152)..."
                className={`w-full rounded-xl pl-10 pr-4 py-2 text-sm font-mono transition-all focus:outline-none focus:ring-1 ${
                  isLightMode
                    ? 'bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:border-cyan-600 focus:ring-cyan-600'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:ring-cyan-500'
                }`}
              />
              <Search className={`w-4 h-4 absolute left-3.5 top-3 ${isLightMode ? 'text-slate-400' : 'text-slate-400'}`} />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className={`absolute right-3 top-2.5 text-xs ${isLightMode ? 'text-slate-500 hover:text-slate-900' : 'text-slate-400 hover:text-white'}`}
                >
                  Clear
                </button>
              )}
            </div>

            {/* Live Search Autocomplete Dropdown */}
            {isSearchOpen && searchResults.length > 0 && (
              <div className={`absolute top-full left-0 right-0 mt-2 rounded-2xl shadow-2xl overflow-hidden z-50 divide-y max-h-96 overflow-y-auto ${
                isLightMode
                  ? 'bg-white border border-slate-200 divide-slate-100 text-slate-900'
                  : 'bg-slate-900 border border-slate-800 divide-slate-800/60 text-slate-200'
              }`}>
                <div className={`p-2.5 text-[11px] font-mono flex justify-between ${
                  isLightMode ? 'bg-slate-50 text-slate-600 border-b border-slate-100' : 'bg-slate-950/80 text-slate-400'
                }`}>
                  <span>Exact TOTO Catalog Matches</span>
                  <span>{searchResults.length} results</span>
                </div>
                {searchResults.map((item) => (
                  <div
                    key={item.productCode + item.description}
                    onClick={() => {
                      onSelectProduct(item);
                      setIsSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className={`p-3 cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                      isLightMode ? 'hover:bg-slate-50' : 'hover:bg-slate-800/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded border ${
                          isLightMode
                            ? 'text-cyan-900 bg-cyan-50 border-cyan-200'
                            : 'text-cyan-300 bg-cyan-950/60 border-cyan-800/50'
                        }`}>
                          {item.productCode}
                        </span>
                        <span className={`text-[10px] font-mono ${isLightMode ? 'text-slate-500' : 'text-slate-400'}`}>
                          {item.category}
                        </span>
                      </div>
                      <p className={`text-xs mt-1 line-clamp-1 ${isLightMode ? 'text-slate-700' : 'text-slate-200'}`}>
                        {item.description}
                      </p>
                    </div>
                    <ChevronRight className={`w-4 h-4 flex-shrink-0 ${isLightMode ? 'text-slate-400' : 'text-slate-500'}`} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-sm font-medium">
            <button
              onClick={() => {
                setCurrentView('catalog');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                currentView === 'catalog'
                  ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                  : isLightMode
                    ? 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Layers className={`w-4 h-4 ${currentView === 'catalog' ? 'text-white' : isLightMode ? 'text-cyan-700' : 'text-cyan-400'}`} />
              TOTO Spares (460+)
            </button>

            {/* Gurugram Service Center dedicated button */}
            <button
              onClick={() => {
                setCurrentView('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setTimeout(() => {
                  const el = document.getElementById('service-center-map');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 100);
              }}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                currentView === 'contact'
                  ? 'bg-cyan-600 text-white font-semibold shadow-sm'
                  : isLightMode
                    ? 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <MapPin className={`w-4 h-4 ${currentView === 'contact' ? 'text-white' : isLightMode ? 'text-cyan-700' : 'text-cyan-400'}`} />
              Gurugram Service Center
            </button>

            {/* Contact dedicated button */}
            <button
              onClick={() => {
                setCurrentView('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setTimeout(() => {
                  const el = document.getElementById('contact-requisition-form');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 100);
              }}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                currentView === 'contact'
                  ? 'bg-cyan-600/90 text-white font-semibold shadow-sm'
                  : isLightMode
                    ? 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Phone className={`w-4 h-4 ${currentView === 'contact' ? 'text-white' : isLightMode ? 'text-cyan-700' : 'text-cyan-400'}`} />
              Contact
            </button>

            <button
              onClick={openAssistantModal}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                isLightMode
                  ? 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <MessageSquare className={`w-4 h-4 ${isLightMode ? 'text-sky-600' : 'text-sky-400'}`} />
              AI Assistant
            </button>

            <button
              onClick={openTroubleshootModal}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                isLightMode
                  ? 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Wrench className={`w-4 h-4 ${isLightMode ? 'text-amber-600' : 'text-amber-400'}`} />
              Diagnostic Guide
            </button>

            {openTrackingModal && (
              <button
                onClick={openTrackingModal}
                className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 font-medium ${
                  isLightMode
                    ? 'text-cyan-700 hover:text-cyan-900 hover:bg-cyan-50'
                    : 'text-cyan-300 hover:text-white hover:bg-cyan-950/50'
                }`}
                title="Track Requisition & Courier Dispatch Status"
              >
                <PackageCheck className="w-4 h-4 text-cyan-500" />
                <span>Track Enquiry</span>
              </button>
            )}

            <button
              onClick={openAdminModal}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                isLightMode
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-slate-800'
              }`}
            >
              Admin Audit
            </button>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2">
            {/* Quote / Enquiry Button */}
            <button
              onClick={openEnquiryModal}
              className={`relative p-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                isLightMode
                  ? 'bg-white border-slate-300 text-slate-800 hover:border-cyan-500 hover:bg-cyan-50 shadow-sm'
                  : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-cyan-500/60 hover:bg-slate-800 hover:text-cyan-300'
              }`}
              title="View Enquiry List / Request a Quote"
            >
              <ShoppingCart className={`w-5 h-5 ${isLightMode ? 'text-cyan-700' : 'text-cyan-400'}`} />
              <span className="hidden sm:inline text-xs font-semibold">Enquiry List</span>
              {enquiryItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-cyan-600 text-white text-xs font-bold flex items-center justify-center shadow-lg shadow-cyan-600/40 animate-pulse">
                  {enquiryItemsCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden p-2.5 rounded-xl border ${
                isLightMode
                  ? 'bg-slate-100 border-slate-200 text-slate-700'
                  : 'bg-slate-900 border-slate-800 text-slate-300'
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-3">
          <div className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              placeholder="Search TOTO part codes or descriptions..."
              className={`w-full rounded-xl pl-10 pr-4 py-2 text-xs font-mono focus:outline-none transition-colors ${
                isLightMode
                  ? 'bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:border-cyan-600 focus:bg-white'
                  : 'bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-500 focus:border-cyan-500'
              }`}
            />
            <Search className={`w-4 h-4 absolute left-3 top-2.5 ${isLightMode ? 'text-slate-400' : 'text-slate-400'}`} />
          </div>

          {/* Mobile search results */}
          {isSearchOpen && searchResults.length > 0 && (
            <div className={`mt-2 rounded-2xl shadow-2xl overflow-hidden z-50 divide-y max-h-72 overflow-y-auto ${
              isLightMode
                ? 'bg-white border border-slate-200 divide-slate-100 text-slate-900'
                : 'bg-slate-900 border border-slate-800 divide-slate-800/60 text-slate-200'
            }`}>
              {searchResults.map((item) => (
                <div
                  key={item.productCode + item.description}
                  onClick={() => {
                    onSelectProduct(item);
                    setIsSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className={`p-2.5 cursor-pointer ${isLightMode ? 'hover:bg-slate-50' : 'hover:bg-slate-800'}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-xs font-semibold px-1.5 py-0.5 rounded border ${
                      isLightMode
                        ? 'text-cyan-900 bg-cyan-50 border-cyan-200'
                        : 'text-cyan-300 bg-cyan-950/60 border-cyan-800/50'
                    }`}>
                      {item.productCode}
                    </span>
                    <span className={`text-[10px] ${isLightMode ? 'text-slate-500' : 'text-slate-400'}`}>{item.category}</span>
                  </div>
                  <p className={`text-xs mt-0.5 line-clamp-1 ${isLightMode ? 'text-slate-700' : 'text-slate-300'}`}>{item.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className={`lg:hidden border-t px-4 py-4 space-y-2 shadow-2xl transition-colors ${
          isLightMode
            ? 'border-slate-200 bg-white text-slate-900'
            : 'border-slate-800 bg-slate-950 text-slate-200'
        }`}>
          <button
            onClick={() => {
              setCurrentView('catalog');
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 border transition-colors ${
              currentView === 'catalog'
                ? 'bg-cyan-600 text-white border-cyan-600 font-semibold shadow-sm'
                : isLightMode
                  ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                  : 'bg-slate-900 text-slate-200 border-slate-800'
            }`}
          >
            <Layers className={`w-4 h-4 ${currentView === 'catalog' ? 'text-white' : isLightMode ? 'text-cyan-700' : 'text-cyan-400'}`} />
            Complete TOTO Spares Directory (460+ Parts)
          </button>

          <button
            onClick={() => {
              setCurrentView('contact');
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setTimeout(() => {
                const el = document.getElementById('service-center-map');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, 100);
            }}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 border transition-colors ${
              currentView === 'contact'
                ? 'bg-cyan-600 text-white border-cyan-600 font-semibold shadow-sm'
                : isLightMode
                  ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                  : 'bg-slate-900 text-slate-200 border-slate-800'
            }`}
          >
            <MapPin className={`w-4 h-4 ${currentView === 'contact' ? 'text-white' : isLightMode ? 'text-cyan-700' : 'text-emerald-400'}`} />
            Gurugram Service Center &amp; Map
          </button>

          <button
            onClick={() => {
              setCurrentView('contact');
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setTimeout(() => {
                const el = document.getElementById('contact-requisition-form');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }, 100);
            }}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 border transition-colors ${
              currentView === 'contact'
                ? 'bg-cyan-600 text-white border-cyan-600 font-semibold shadow-sm'
                : isLightMode
                  ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                  : 'bg-slate-900 text-slate-200 border-slate-800'
            }`}
          >
            <Phone className={`w-4 h-4 ${currentView === 'contact' ? 'text-white' : isLightMode ? 'text-cyan-700' : 'text-emerald-400'}`} />
            Contact &amp; Requisition Desk
          </button>

          <button
            onClick={() => {
              openAssistantModal();
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 border transition-colors ${
              isLightMode
                ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                : 'bg-slate-900 text-slate-200 border-slate-800'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-sky-500" />
            Real Service AI Assistant (Photo &amp; Diagnosis)
          </button>

          <button
            onClick={() => {
              openTroubleshootModal();
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 border transition-colors ${
              isLightMode
                ? 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                : 'bg-slate-900 text-slate-200 border-slate-800'
            }`}
          >
            <Wrench className="w-4 h-4 text-amber-500" />
            Diagnostic &amp; Troubleshooting Guide
          </button>

          {openTrackingModal && (
            <button
              onClick={() => {
                openTrackingModal();
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between border transition-colors ${
                isLightMode
                  ? 'bg-cyan-50 hover:bg-cyan-100 text-cyan-900 border-cyan-200'
                  : 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60'
              }`}
            >
              <div className="flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-cyan-500" />
                <span>Track Requisition / Enquiry</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-600 text-white font-bold">
                LIVE
              </span>
            </button>
          )}

          <button
            onClick={() => {
              openAdminModal();
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-2 border transition-colors ${
              isLightMode
                ? 'bg-slate-50/80 hover:bg-slate-100 text-slate-600 border-slate-200'
                : 'bg-slate-900/60 text-slate-400 border-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-slate-400" />
            Admin &amp; Catalog Integrity Report
          </button>

          <div className="pt-2 border-t border-slate-200">
            <a
              href="https://wa.me/917827786657?text=Hello%20Real%20Service%20Center%2C%20I%20need%20authentic%20TOTO%20spare%20parts%20identification%20and%20quotation."
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                openWhatsAppChat("Hello Real Service Center, I need authentic TOTO spare parts identification and quotation.");
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              Chat Directly on WhatsApp: +91 78277 86657
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
