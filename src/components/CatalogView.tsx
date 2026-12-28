import React, { useState, useMemo } from 'react';
import { Product, ProductCategory, EnquiryItem } from '../types';
import { TOTO_PRODUCTS } from '../data/products';
import { ProductCard } from './ProductCard';
import { ProductIllustration } from './ProductIllustration';
import { 
  Search, 
  Filter, 
  Layers, 
  SlidersHorizontal, 
  Grid, 
  List, 
  ArrowUpDown, 
  Check, 
  Plus, 
  MessageSquare, 
  Bot, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  HelpCircle,
  Eye
} from 'lucide-react';

interface CatalogViewProps {
  onInspectProduct: (product: Product) => void;
  onToggleEnquiry: (product: Product) => void;
  enquiryItems: EnquiryItem[];
  onOpenAssistant: () => void;
  initialCategory?: ProductCategory | null;
  initialSearch?: string;
}

const ALL_CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Washlet Components',
  'Toilet Components',
  'Valves',
  'Soft Close Components',
  'Sensors',
  'Solenoid Valves',
  'Nozzles',
  'Pumps',
  'Water Heater Components',
  'Deodorizer Components',
  'Remote Controllers',
  'Hardware & Fasteners',
  'Details to be updated',
];

const ITEMS_PER_PAGE = 24;

export const CatalogView: React.FC<CatalogViewProps> = ({
  onInspectProduct,
  onToggleEnquiry,
  enquiryItems,
  onOpenAssistant,
  initialCategory,
  initialSearch,
}) => {
  const [search, setSearch] = useState(initialSearch || '');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>(
    initialCategory || 'All'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'default' | 'code-asc' | 'code-desc' | 'category'>('default');
  const [currentPage, setCurrentPage] = useState(1);

  // Synchronize category or search if changed externally
  React.useEffect(() => {
    if (initialCategory !== undefined) {
      setSelectedCategory(initialCategory || 'All');
      setCurrentPage(1);
    }
  }, [initialCategory]);

  React.useEffect(() => {
    if (initialSearch !== undefined) {
      setSearch(initialSearch);
      setCurrentPage(1);
    }
  }, [initialSearch]);

  const enquiryCodeSet = useMemo(() => {
    return new Set(enquiryItems.map((it) => it.productCode));
  }, [enquiryItems]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return TOTO_PRODUCTS.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All' || p.category === selectedCategory;
      const matchesSearch =
        search.trim() === '' ||
        p.productCode.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    }).sort((a, b) => {
      if (sortBy === 'code-asc') return a.productCode.localeCompare(b.productCode);
      if (sortBy === 'code-desc') return b.productCode.localeCompare(a.productCode);
      if (sortBy === 'category') return a.category.localeCompare(b.category);
      return 0; // default order matches original source catalog
    });
  }, [search, selectedCategory, sortBy]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) || 1;
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleInstantQuote = (product: Product) => {
    const text = encodeURIComponent(
      `Hello Real Service Center Gurugram, I require pricing and availability for TOTO part code: ${product.productCode} (${product.description}).`
    );
    window.open(`https://wa.me/917827786657?text=${text}`, '_blank');
  };

  return (
    <div id="products-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-white text-slate-900 transition-all duration-300">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 border border-cyan-300 px-3 py-1 text-xs font-mono text-cyan-900 font-semibold mb-2 shadow-sm">
            <Layers className="w-3.5 h-3.5 text-cyan-700" />
            460+ AUTHORITATIVE TOTO SPARES
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 tracking-tight">
            TOTO Spare Parts Catalogue
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Exclusively authentic TOTO sanitaryware components, Washlet electronics, flush valves, hinges, and sensor assemblies supplied by Real Service Center.
          </p>
        </div>

        {/* AI Part Finder CTA */}
        <button
          onClick={onOpenAssistant}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 transition-all flex-shrink-0"
        >
          <Bot className="w-4 h-4" />
          <span>Identify Part via AI / Photo</span>
        </button>
      </div>

      {/* Filter & Controls Toolbar */}
      <div className="space-y-4">
        {/* Search & Sort Row */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Main Search Input */}
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by exact product code (e.g. TC500-D1, WH131-T1, TCM1152) or description..."
              className="w-full bg-slate-50 border border-slate-300 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-600 focus:bg-white font-mono transition-all shadow-sm"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3.5 top-3 text-xs font-mono text-slate-500 hover:text-slate-900"
              >
                Clear
              </button>
            )}
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-48">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-300 rounded-2xl px-3 py-3 text-xs text-slate-800 font-mono focus:outline-none focus:border-cyan-600 focus:bg-white appearance-none pr-8 shadow-sm"
              >
                <option value="default">Sort: Catalogue Order</option>
                <option value="code-asc">Code: A → Z</option>
                <option value="code-desc">Code: Z → A</option>
                <option value="category">Category Grouping</option>
              </select>
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
            </div>

            {/* Grid/List View switch */}
            <div className="hidden sm:flex rounded-2xl bg-slate-100 p-1 border border-slate-200 shadow-sm">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-xl transition-colors ${
                  viewMode === 'grid' ? 'bg-white text-cyan-700 shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-xl transition-colors ${
                  viewMode === 'list' ? 'bg-white text-cyan-700 shadow-sm font-semibold' : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Compact List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-mono transition-all ${
                selectedCategory === cat
                  ? 'bg-cyan-600 text-white font-bold shadow-md shadow-cyan-600/20'
                  : 'bg-slate-100 text-slate-700 hover:text-slate-900 hover:bg-slate-200 border border-slate-200 shadow-sm'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Status Bar */}
      <div className="flex items-center justify-between text-xs font-mono text-slate-600 border-b border-slate-200 pb-3">
        <div>
          Showing{' '}
          <span className="text-cyan-700 font-semibold">
            {filteredProducts.length === 0
              ? 0
              : (currentPage - 1) * ITEMS_PER_PAGE + 1}
            -
            {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}
          </span>{' '}
          of <span className="text-slate-900 font-semibold">{filteredProducts.length}</span> TOTO components
          {selectedCategory !== 'All' && <span> in {selectedCategory}</span>}
        </div>

        <div className="text-[11px] text-slate-500 hidden sm:block">
          Authentic parts data preserved verbatim
        </div>
      </div>

      {/* Products Presentation */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mx-auto text-slate-400 shadow-sm">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-display font-bold text-slate-900">
            No exact code match found for "{search}"
          </h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            TOTO fixtures sometimes use alternate revision suffixes. Ask our AI Assistant or send a photo of your toilet to our Gurugram technicians on WhatsApp.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
              }}
              className="px-4 py-2 rounded-xl bg-slate-200 text-slate-800 text-xs font-semibold hover:bg-slate-300 transition-colors"
            >
              Reset Filters
            </button>
            <button
              onClick={onOpenAssistant}
              className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold hover:bg-cyan-500 transition-colors shadow-sm"
            >
              AI Parts Identification
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Mode */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {paginatedProducts.map((product) => (
            <ProductCard
              key={product.productCode + product.description}
              product={product}
              isInEnquiry={enquiryCodeSet.has(product.productCode)}
              onToggleEnquiry={onToggleEnquiry}
              onInspect={onInspectProduct}
              onInstantQuote={handleInstantQuote}
              isLightMode={true}
            />
          ))}
        </div>
      ) : (
        /* List Mode (Dense Technical Table) */
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden divide-y divide-slate-100 shadow-sm">
          {paginatedProducts.map((product) => {
            const inCart = enquiryCodeSet.has(product.productCode);
            return (
              <div
                key={product.productCode + product.description}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                  {/* Small illustration */}
                  <div
                    onClick={() => onInspectProduct(product)}
                    className="w-14 h-14 rounded-xl bg-slate-50 flex-shrink-0 cursor-pointer overflow-hidden p-1 border border-slate-200 shadow-sm"
                  >
                    <ProductIllustration product={product} size="sm" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-cyan-950 bg-cyan-50 px-2 py-0.5 rounded border border-cyan-200">
                        {product.productCode}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        {product.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium mt-1 line-clamp-1">
                      {product.description}
                    </p>
                  </div>
                </div>

                {/* Right controls */}
                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => onInspectProduct(product)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 transition-colors"
                    title="View Technical Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onToggleEnquiry(product)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      inCart
                        ? 'bg-cyan-600 text-white font-bold shadow-sm'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {inCart ? <Check className="w-3.5 h-3.5 text-white" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{inCart ? 'In Quote' : 'Add to Quote'}</span>
                  </button>

                  <button
                    onClick={() => handleInstantQuote(product)}
                    className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 transition-colors"
                    title="Instant WhatsApp Inquiry"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 pt-6">
          <button
            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono text-slate-700 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-600">
            <span>Page {currentPage} of {totalPages}</span>
          </div>

          <button
            onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-mono text-slate-700 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 shadow-sm"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
