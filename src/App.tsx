/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Product, ProductCategory, EnquiryItem } from './types';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { EnquiryModal } from './components/EnquiryModal';
import { AIAssistantModal } from './components/AIAssistantModal';
import { TroubleshootingModal } from './components/TroubleshootingModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { EnquiryTrackingModal } from './components/EnquiryTrackingModal';
import { TechBackground3D } from './components/TechBackground3D';
import { MessageSquare, Bot, ShoppingCart, PackageCheck } from 'lucide-react';
import { openWhatsAppChat } from './utils/navigation';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'catalog' | 'contact'>('home');
  const [activeCategory, setActiveCategory] = useState<ProductCategory | null>(null);

  // Modals state
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [isAssistantModalOpen, setIsAssistantModalOpen] = useState(false);
  const [isTroubleshootModalOpen, setIsTroubleshootModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [trackingLookupId, setTrackingLookupId] = useState<string | null>(null);
  
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [aiInitialProduct, setAiInitialProduct] = useState<Product | null>(null);

  // Enquiry basket state with localStorage persistence
  const [enquiryItems, setEnquiryItems] = useState<EnquiryItem[]>(() => {
    try {
      const saved = localStorage.getItem('rsc_enquiry_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('rsc_enquiry_items', JSON.stringify(enquiryItems));
    } catch (e) {
      console.error(e);
    }
  }, [enquiryItems]);

  const handleToggleEnquiry = (product: Product, quantity: number = 1) => {
    setEnquiryItems((prev) => {
      const existing = prev.find((item) => item.productCode === product.productCode);
      if (existing) {
        return prev.filter((item) => item.productCode !== product.productCode);
      } else {
        return [
          ...prev,
          {
            productCode: product.productCode,
            description: product.description,
            category: product.category,
            quantity: Math.max(1, quantity),
          },
        ];
      }
    });
  };

  const handleUpdateQuantity = (productCode: string, delta: number) => {
    setEnquiryItems((prev) =>
      prev
        .map((item) => {
          if (item.productCode === productCode) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as EnquiryItem[]
    );
  };

  const handleRemoveItem = (productCode: string) => {
    setEnquiryItems((prev) => prev.filter((item) => item.productCode !== productCode));
  };

  const handleClearAllEnquiries = () => {
    setEnquiryItems([]);
  };

  const [catalogSearchQuery, setCatalogSearchQuery] = useState('');

  const handleNavigateCatalog = (category?: ProductCategory, search?: string) => {
    if (category) {
      setActiveCategory(category);
    } else {
      setActiveCategory(null);
    }
    if (search !== undefined) {
      setCatalogSearchQuery(search);
    }
    setCurrentView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskAIAboutProduct = (product: Product) => {
    setAiInitialProduct(product);
    setIsAssistantModalOpen(true);
  };

  const handleInspectProductFromAI = (product: Product) => {
    setIsAssistantModalOpen(false);
    setCurrentView('catalog');
    setInspectedProduct(product);
    setTimeout(() => {
      const section = document.getElementById('products-section');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 150);
  };

  const handleOpenTracking = (id?: string) => {
    if (id) {
      setTrackingLookupId(id);
    }
    setIsTrackingModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col relative transition-colors duration-200 bg-white text-slate-900 selection:bg-cyan-100 selection:text-cyan-900">
      {/* Dynamic 3D Technical Blueprint Background in Crisp White CAD Mode */}
      <TechBackground3D theme="white" />

      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        setCurrentView={(v) => {
          setCurrentView(v as any);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        enquiryItemsCount={enquiryItems.length}
        openEnquiryModal={() => setIsEnquiryModalOpen(true)}
        openAssistantModal={() => {
          setAiInitialProduct(null);
          setIsAssistantModalOpen(true);
        }}
        openTroubleshootModal={() => setIsTroubleshootModalOpen(true)}
        openAdminModal={() => setIsAdminModalOpen(true)}
        openTrackingModal={() => handleOpenTracking()}
        onSelectProduct={(product) => setInspectedProduct(product)}
        isLightMode={true}
      />

      {/* Main View Presentation with Smooth View Transitions */}
      <main className="flex-1 relative z-10 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -14, filter: 'blur(3px)' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="w-full flex-1"
          >
            {currentView === 'home' && (
              <HomeView
                onNavigateCatalog={handleNavigateCatalog}
                onOpenAssistant={() => {
                  setAiInitialProduct(null);
                  setIsAssistantModalOpen(true);
                }}
                onOpenTroubleshooting={() => setIsTroubleshootModalOpen(true)}
                onOpenEnquiry={() => setIsEnquiryModalOpen(true)}
                onInspectProduct={(p) => setInspectedProduct(p)}
                onToggleEnquiry={handleToggleEnquiry}
                enquiryItems={enquiryItems}
                onNavigateContact={() => {
                  setCurrentView('contact');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {currentView === 'catalog' && (
              <CatalogView
                onInspectProduct={(p) => setInspectedProduct(p)}
                onToggleEnquiry={handleToggleEnquiry}
                enquiryItems={enquiryItems}
                onOpenAssistant={() => {
                  setAiInitialProduct(null);
                  setIsAssistantModalOpen(true);
                }}
                initialCategory={activeCategory}
                initialSearch={catalogSearchQuery}
              />
            )}

            {currentView === 'contact' && <ContactSection />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent Footer */}
      <Footer
        onNavigateCatalog={handleNavigateCatalog}
        onOpenAssistant={() => {
          setAiInitialProduct(null);
          setIsAssistantModalOpen(true);
        }}
        onOpenTroubleshooting={() => setIsTroubleshootModalOpen(true)}
        onOpenAdmin={() => setIsAdminModalOpen(true)}
        onOpenTracking={() => handleOpenTracking()}
        onNavigateContact={() => {
          setCurrentView('contact');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectProduct={(product) => setInspectedProduct(product)}
        onToggleEnquiry={handleToggleEnquiry}
        enquiryItems={enquiryItems}
        isLightMode={true}
      />

      {/* Floating Action Dock */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 pointer-events-auto">
        {/* Floating Track Enquiry Button */}
        <button
          onClick={() => handleOpenTracking()}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-cyan-950/90 hover:bg-cyan-900 text-cyan-300 hover:text-white font-mono font-bold text-xs border border-cyan-500/40 shadow-xl shadow-cyan-950/40 transition-all hover:scale-105 backdrop-blur-md"
          title="Track Requisition & Courier Dispatch Status"
        >
          <PackageCheck className="w-4 h-4 text-cyan-400" />
          <span>Track Status</span>
        </button>

        {/* Floating Enquiry Button if items exist */}
        {enquiryItems.length > 0 && (
          <button
            onClick={() => setIsEnquiryModalOpen(true)}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs shadow-2xl shadow-cyan-600/40 transition-all hover:scale-105"
            title="View Current Quotation List"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Enquiry List ({enquiryItems.length})</span>
          </button>
        )}

        {/* Floating AI Assistant Trigger */}
        <button
          onClick={() => {
            setAiInitialProduct(null);
            setIsAssistantModalOpen(true);
          }}
          className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white font-semibold text-xs border border-cyan-500/40 shadow-xl shadow-cyan-950/60 transition-all hover:scale-105 backdrop-blur-md"
        >
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <Bot className="w-4 h-4 text-cyan-400" />
          <span>Real Service Assistant</span>
        </button>

        {/* Floating WhatsApp Quick Action */}
        <a
          href="https://wa.me/917827786657?text=Hello%20Real%20Service%20Center%20Gurugram%2C%20I%20need%20authentic%20TOTO%20spare%20parts%20identification%20and%20quotation."
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => openWhatsAppChat('Hello Real Service Center Gurugram, I need authentic TOTO spare parts identification and quotation.')}
          className="w-12 h-12 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center shadow-xl shadow-emerald-500/30 transition-all hover:scale-110 active:scale-95 cursor-pointer"
          title="Direct WhatsApp Helpline (+91 78277 86657)"
        >
          <MessageSquare className="w-6 h-6 text-slate-900" />
        </a>
      </div>

      {/* Modals */}
      {inspectedProduct && (
        <ProductDetailModal
          product={inspectedProduct}
          isOpen={true}
          onClose={() => setInspectedProduct(null)}
          isInEnquiry={enquiryItems.some((i) => i.productCode === inspectedProduct.productCode)}
          onToggleEnquiry={handleToggleEnquiry}
          onAskAI={handleAskAIAboutProduct}
        />
      )}

      <EnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
        items={enquiryItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearAll={handleClearAllEnquiries}
        onOpenTracking={(id) => handleOpenTracking(id)}
      />

      <EnquiryTrackingModal
        isOpen={isTrackingModalOpen}
        onClose={() => setIsTrackingModalOpen(false)}
        initialTrackingId={trackingLookupId}
        onInspectProduct={(code) => {
          setIsTrackingModalOpen(false);
          handleNavigateCatalog();
        }}
      />

      <AIAssistantModal
        isOpen={isAssistantModalOpen}
        onClose={() => setIsAssistantModalOpen(false)}
        onAddToEnquiry={handleToggleEnquiry}
        onSelectProduct={handleInspectProductFromAI}
        onOpenEnquiryModal={() => setIsEnquiryModalOpen(true)}
        onFilterCategory={(cat) => handleNavigateCatalog(cat)}
        initialProductQuery={aiInitialProduct}
      />

      <TroubleshootingModal
        isOpen={isTroubleshootModalOpen}
        onClose={() => setIsTroubleshootModalOpen(false)}
        onFilterCategory={(cat) => {
          handleNavigateCatalog(cat);
        }}
        onOpenAssistant={() => {
          setAiInitialProduct(null);
          setIsAssistantModalOpen(true);
        }}
      />

      <AdminDashboardModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
      />
    </div>
  );
}

