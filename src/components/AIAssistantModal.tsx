import React, { useState, useRef, useEffect } from 'react';
import { Product, ChatMessage, ProductCategory, QuickAction, QuoteEstimate, ModelCompatibilityResult } from '../types';
import { TOTO_PRODUCTS } from '../data/products';
import { getProductPhotoUrl, hasProductPhoto } from '../data/productImages';
import { 
  X, 
  Send, 
  Bot, 
  User, 
  Camera, 
  Sparkles, 
  Plus, 
  Check, 
  MessageSquare, 
  Phone, 
  Wrench, 
  Mic, 
  MicOff, 
  Copy, 
  CheckCircle2, 
  Maximize2,
  FileText,
  Printer,
  RotateCcw,
  Search,
  ArrowRight,
  Compass,
  MapPin,
  ExternalLink,
  Store,
  Clock,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { ProductIllustration } from './ProductIllustration';

// Client-side high-accuracy catalog matcher for instant responses & fallback
function findClientMatches(queryText: string, maxResults: number = 8): Product[] {
  if (!queryText || !queryText.trim()) return [];
  const raw = queryText.trim().toLowerCase();
  const clean = raw.replace(/[^a-z0-9]/g, '');
  const tokens = raw.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);

  const scored: { product: Product; score: number }[] = [];

  for (const product of TOTO_PRODUCTS) {
    let score = 0;
    const pCodeRaw = product.productCode.toLowerCase();
    const pCodeClean = pCodeRaw.replace(/[^a-z0-9]/g, '');
    const pDescRaw = product.description.toLowerCase();
    const pCategoryRaw = product.category.toLowerCase();
    const pTokens = pDescRaw.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);

    // 1. Direct product code match
    if (clean === pCodeClean) score += 15000;
    else if (raw.includes(pCodeRaw) || pCodeRaw === raw) score += 12000;
    else if (clean.length >= 3 && pCodeClean.includes(clean)) score += 9000;
    else if (pCodeClean.length >= 3 && clean.includes(pCodeClean)) score += 8500;

    // 2. Token match product code
    for (const t of tokens) {
      if (t === pCodeRaw || t === pCodeClean) score += 10000;
      else if (t.length >= 3 && (pCodeClean.includes(t) || t.includes(pCodeClean))) score += 4000;
    }

    // 3. Description match
    if (raw === pDescRaw) score += 8000;
    else if (raw.length >= 3 && pDescRaw.includes(raw)) score += 5000;

    // 4. Token overlap in description
    for (const t of tokens) {
      if (['the', 'and', 'for', 'with', 'this', 'that', 'from', 'have', 'need', 'want', 'what', 'photo', 'product', 'part', 'image', 'picture', 'give', 'show'].includes(t)) continue;
      if (pTokens.includes(t)) score += 1800;
      else if (pTokens.some((pt) => pt.startsWith(t) || t.startsWith(pt))) score += 900;
      else if (pCategoryRaw.includes(t)) score += 400;
    }

    if (score > 0) scored.push({ product, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxResults).map((s) => s.product);
}

// Client-side estimated pricing tier for counter estimates
function getEstimatedPartPrice(product: Product): number {
  const cat = product.category;
  const desc = product.description.toLowerCase();

  if (cat === 'Hardware & Fasteners' || desc.includes('screw') || desc.includes('bolt') || desc.includes('washer')) {
    return 480;
  }
  if (desc.includes('gasket') || desc.includes('cushion') || desc.includes('seal') || desc.includes('o-ring')) {
    return 650;
  }
  if (cat === 'Soft Close Components' || desc.includes('damper') || desc.includes('soft close')) {
    return 2450;
  }
  if (cat === 'Flush Valves' || desc.includes('flush valve')) {
    return 3600;
  }
  if (cat === 'Inlet/Fill Valves' || desc.includes('fill valve') || desc.includes('inlet')) {
    return 2850;
  }
  if (cat === 'Solenoid Valves' || desc.includes('solenoid')) {
    return 4200;
  }
  if (cat === 'Sensors' || desc.includes('sensor')) {
    return 5600;
  }
  if (cat === 'Controllers' || desc.includes('controller') || desc.includes('board')) {
    return 8900;
  }
  if (desc.includes('heated seat') || desc.includes('seat unit')) {
    return 7400;
  }
  if (cat === 'Seats & Covers' || desc.includes('seat & cover')) {
    return 5800;
  }
  if (cat === 'Nozzles' || desc.includes('nozzle') || desc.includes('wand')) {
    return 3200;
  }
  if (cat === 'Cartridges' || desc.includes('cartridge')) {
    return 2900;
  }
  if (cat === 'Remote Controllers' || desc.includes('remote')) {
    return 4800;
  }
  if (cat === 'Pumps' || desc.includes('pump')) {
    return 4100;
  }
  return 1850;
}

// Client-side quick counter estimate builder (No invoice, no GST, depot pickup)
function buildClientQuote(productCodes: string[]): QuoteEstimate {
  const items = productCodes.map((code) => {
    const product = TOTO_PRODUCTS.find((p) => p.productCode === code) || {
      productCode: code,
      description: 'Genuine TOTO Replacement Part',
      category: 'Other TOTO Spare Parts' as ProductCategory,
      productName: code,
      slug: code.toLowerCase(),
      image: '',
    };
    const unitPrice = getEstimatedPartPrice(product);
    return {
      productCode: product.productCode,
      description: product.description,
      quantity: 1,
      unitPrice,
      total: unitPrice,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const totalAmount = subtotal;

  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + 15);

  return {
    quoteId: `RSC-EST-${Date.now().toString().slice(-6)}`,
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    validUntil: validUntil.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    items,
    subtotal,
    totalAmount,
    pickupTerms: 'Direct walk-in counter collection at Gurugram Depot (No delivery / No invoice)',
    collectionLocation: 'Real Service Center Central Depot, Sector 48, Gurugram (Haryana)',
  };
}

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToEnquiry: (product: Product) => void;
  onSelectProduct?: (product: Product) => void;
  onOpenEnquiryModal?: () => void;
  onFilterCategory?: (category: ProductCategory) => void;
  initialProductQuery?: Product | null;
}

type ActiveTab = 'chat' | 'model' | 'quote' | 'depot';

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  isOpen,
  onClose,
  onAddToEnquiry,
  onSelectProduct,
  onOpenEnquiryModal,
  onFilterCategory,
  initialProductQuery,
}) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'assistant',
      text: `Welcome to Real Service Center Master Technical Operations & AI Diagnostic Desk.

I am your certified TOTO Sanitaryware Master Consultant with instant access to our **460+ authentic OEM Gurugram inventory**.

📍 **DEPOT COUNTER NOTICE**:
Please note that **we do not do delivery or shipping, and we do not provide invoices**. All components are available strictly for **direct walk-in counter collection and pickup at our Gurugram Depot** (Haryana).

**How I can assist your repair today:**
• **Find Exact Part Codes**: Type any part code (e.g. **1FH504**, **611221B**, **TC500-D1**, **WH131-T1**, **TCM4580**) or describe your problem.
• **Optical Photo Match**: Drop, paste, or take a photo of your broken piece or rating label.
• **Check Toilet Model**: Ask which parts fit **CW822**, **CW824**, **TCF6631**, **TC500**, or **SW320M**.
• **Counter Parts Reservation**: Prepare a parts list and reserve components for counter pickup via WhatsApp.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      quickActions: [
        { id: 'qa-photo', label: '📸 Upload Broken Part Photo', icon: 'tool', actionType: 'check_compatibility', payload: { action: 'upload_photo' } },
        { id: 'qa-leak', label: '💧 Toilet Water Leaking Diagnostic', icon: 'tool', actionType: 'create_quote', payload: { query: 'Water is continuously running into bowl from cistern. How do I fix it?' } },
        { id: 'qa-slam', label: '🚽 Seat Slamming Down (Damper Fix)', icon: 'tool', actionType: 'create_quote', payload: { query: 'Toilet seat and lid are slamming down without soft close.' } },
        { id: 'qa-depot', label: '📍 Gurugram Depot Counter Info', icon: 'location', actionType: 'check_depot', payload: {} },
      ],
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [addedCode, setAddedCode] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Quick Tools inputs
  const [toolModelInput, setToolModelInput] = useState('');
  const [toolQuoteCodes, setToolQuoteCodes] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: 'assistant',
        text: `Diagnostic workspace reset. I am standing by to identify your TOTO spare parts, inspect photographs, check toilet models, or reserve parts for counter collection at Gurugram Depot.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const handleAddProduct = (p: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToEnquiry(p);
    setAddedCode(p.productCode);
    setTimeout(() => setAddedCode(null), 2200);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      if (initialProductQuery) {
        handleQuickPrompt(`I need technical troubleshooting, exploded schematics, and compatibility verification for part code ${initialProductQuery.productCode}: ${initialProductQuery.description}`);
      }
    }
  }, [isOpen, initialProductQuery]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Voice Input Speech Recognition
  const toggleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your query.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setIsListening(true);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.warn('Speech recognition start failed', err);
      setIsListening(false);
    }
  };

  const handleCopyCode = (code: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handlePrintChat = () => {
    window.print();
  };

  // Execute quick action clicked inside a chat bubble
  const handleExecuteAction = async (action: QuickAction) => {
    if (action.actionType === 'create_quote') {
      const codes = action.payload?.productCodes || ['TC500-D1'];
      try {
        setLoading(true);
        const res = await fetch('/api/assistant/generate-quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: codes.map((c: string) => ({ productCode: c, quantity: 1 })),
          }),
        });
        const data = await res.json();
        if (data.quote) {
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              sender: 'assistant',
              text: `Here is the counter pickup parts estimate for **${codes.join(', ')}** (No delivery/No invoice; direct depot counter collection):`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              quoteEstimate: data.quote,
            },
          ]);
        }
      } catch {
        const localQuote = buildClientQuote(codes);
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            sender: 'assistant',
            text: `Here is the counter pickup parts estimate for **${codes.join(', ')}**:`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            quoteEstimate: localQuote,
          },
        ]);
      } finally {
        setLoading(false);
      }
    } else if (action.actionType === 'check_depot') {
      setActiveTab('depot');
    } else if (action.actionType === 'check_compatibility') {
      if (action.payload?.action === 'upload_photo') {
        fileInputRef.current?.click();
      } else {
        setActiveTab('model');
      }
    } else if (action.actionType === 'send_whatsapp') {
      const text = action.payload?.message || 'Hello Real Service Center Gurugram, I need technical assistance with TOTO parts for counter pickup.';
      window.open(`https://wa.me/917827786657?text=${encodeURIComponent(text)}`, '_blank');
    } else if (action.actionType === 'open_product') {
      const p = TOTO_PRODUCTS.find((item) => item.productCode === action.payload?.productCode);
      if (p && onSelectProduct) {
        onSelectProduct(p);
        onClose();
      }
    }
  };

  const handleSend = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim() && !photoPreview) return;

    const userMessageId = Date.now().toString();
    const newUserMsg: ChatMessage = {
      id: userMessageId,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      photoUrl: photoPreview || undefined,
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInput('');
    const currentPhoto = photoPreview;
    setPhotoPreview(null);
    setLoading(true);

    try {
      if (currentPhoto) {
        // Photo identification API
        const res = await fetch('/api/assistant/identify-photo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: currentPhoto,
            notes: textToSend,
          }),
        });
        const data = await res.json();

        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: 'assistant',
            text: data.analysis,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            suggestedProducts: data.suggestedProducts,
            requiresEscalation: true,
            quickActions: data.suggestedProducts?.length ? [
              {
                id: 'qa-photo-quote',
                label: `📋 Part Estimate: ${data.suggestedProducts[0].productCode}`,
                icon: 'quote',
                actionType: 'create_quote',
                payload: { productCodes: data.suggestedProducts.slice(0, 3).map((p: Product) => p.productCode) }
              },
              {
                id: 'qa-photo-wa',
                label: '💬 Confirm Stock on WhatsApp',
                icon: 'whatsapp',
                actionType: 'send_whatsapp',
                payload: { message: `Hello Real Service Center Gurugram, I identified part ${data.suggestedProducts[0].productCode}. Please confirm counter pickup availability.` }
              }
            ] : undefined
          },
        ]);
      } else {
        // Chat API
        const res = await fetch('/api/assistant/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...messages, newUserMsg],
          }),
        });
        const data = await res.json();

        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: 'assistant',
            text: data.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            suggestedProducts: data.suggestedProducts,
            quickActions: data.quickActions,
            quoteEstimate: data.quoteEstimate,
            compatibilityInfo: data.compatibilityInfo,
            requiresEscalation: true,
          },
        ]);
      }
    } catch (err) {
      console.error('AI Error:', err);
      // High-intelligence client-side fallback matching over 460+ catalog
      const localMatches = findClientMatches(textToSend || (currentPhoto ? '611221B 1FH504 TC500-D1 WH131-T1' : ''), 6);

      if (localMatches.length > 0) {
        const primary = localMatches[0];
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: 'assistant',
            text: `I located **${primary.productCode}** in our authentic TOTO catalog:\n\n• **Product Code**: \`${primary.productCode}\`\n• **Description**: ${primary.description}\n• **Category**: ${primary.category}\n• **Collection Method**: Direct counter collection at Gurugram Depot (No delivery/No invoice)\n\n👉 **Click on any product card below to inspect CAD drawings and specifications.**`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            suggestedProducts: localMatches,
            requiresEscalation: true,
            quickActions: [
              {
                id: 'qa-fallback-quote',
                label: `📋 Part Estimate: ${primary.productCode}`,
                icon: 'quote',
                actionType: 'create_quote',
                payload: { productCodes: [primary.productCode] },
              },
            ],
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: 'assistant',
            text: `Our Gurugram technical team is standing by. You can connect directly with our specialist on WhatsApp (+91 78277 86657) for counter pickup inquiries.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            requiresEscalation: true,
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Run Tool: Model Check
  const handleModelToolSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolModelInput.trim()) return;
    const model = toolModelInput.trim();
    setActiveTab('chat');
    handleSend(`Please provide complete spare part breakdown and compatibility for TOTO model: ${model}`);
  };

  // Run Tool: Instant Estimate
  const handleQuoteToolSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolQuoteCodes.trim()) return;
    const codes = toolQuoteCodes.split(/[\s,]+/).filter(Boolean);
    setActiveTab('chat');
    handleSend(`Please create a counter pickup parts estimate for parts: ${codes.join(', ')}`);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (loadEvt) => {
        if (loadEvt.target?.result) {
          setPhotoPreview(loadEvt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = (loadEvt) => {
            if (loadEvt.target?.result) {
              setPhotoPreview(loadEvt.target.result as string);
            }
          };
          reader.readAsDataURL(file);
          e.preventDefault();
          break;
        }
      }
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    handleSend(prompt);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      if (loadEvt.target?.result) {
        setPhotoPreview(loadEvt.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto transition-all duration-300 animate-fadeIn">
      <div 
        className="relative w-full max-w-4xl h-[94vh] rounded-3xl border border-cyan-500/30 bg-slate-900/95 shadow-2xl flex flex-col overflow-hidden bevel-3d transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-slate-800 bg-slate-950/90 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-600 to-slate-900 border border-cyan-500/40 flex items-center justify-center shadow-lg shadow-cyan-950/50">
              <Bot className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-white text-base sm:text-lg">
                  Real Service AI Diagnostic Assistant
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  GURUGRAM DEPOT DESK
                </span>
              </div>
              <p className="text-xs font-mono text-slate-400">
                Direct walk-in counter collection at Gurugram Depot • 460+ genuine TOTO parts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintChat}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-medium transition-colors"
              title="Print Diagnostic Report for Plumber"
            >
              <Printer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Print Report</span>
            </button>

            <a
              href="https://wa.me/917827786657?text=Hello%20Real%20Service%20Center%2C%20I%20am%20chatting%20with%20your%20AI%20Assistant%20and%20need%20a%20human%20specialist%20review%20for%20counter%20pickup."
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-800/80 text-emerald-300 text-xs font-semibold hover:bg-emerald-900/80 transition-all hover:scale-102"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>WhatsApp Depot</span>
            </a>

            <button
              onClick={handleClearChat}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Reset diagnostic chat"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-all hover:rotate-90 duration-200"
              title="Close Assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Feature Modes Switcher Dock */}
        <div className="px-5 sm:px-6 py-2 bg-slate-950/95 border-b border-slate-800 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar flex-shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold transition-all ${
                activeTab === 'chat'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>AI Chat &amp; Diagnostics</span>
            </button>

            <button
              onClick={() => setActiveTab('model')}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold transition-all ${
                activeTab === 'model'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Check Toilet Model</span>
            </button>

            <button
              onClick={() => setActiveTab('quote')}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold transition-all ${
                activeTab === 'quote'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Counter Parts Estimate</span>
            </button>

            <button
              onClick={() => setActiveTab('depot')}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold transition-all ${
                activeTab === 'depot'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Gurugram Depot Walk-in</span>
            </button>
          </div>

          {onOpenEnquiryModal && (
            <button
              onClick={onOpenEnquiryModal}
              className="hidden lg:flex items-center gap-1 text-[11px] font-mono text-cyan-400 hover:text-cyan-300 font-semibold px-2 py-1 rounded-lg bg-cyan-950/60 border border-cyan-800/50"
            >
              <span>View Parts List</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Universal Operational Policy Banner */}
        <div className="px-5 sm:px-6 py-1.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-300 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span><strong>Depot Walk-in Collection Only:</strong> We do not do delivery and do not provide invoices. All parts must be collected directly from our Gurugram Depot counter.</span>
          </div>
          <span className="hidden sm:inline-block text-slate-400 font-semibold text-[10px]">MON–SAT 10 AM – 7:30 PM</span>
        </div>

        {/* Tab Sub-Panels */}
        {activeTab === 'model' && (
          <div className="px-6 py-3 bg-slate-950/80 border-b border-slate-800 animate-fadeIn">
            <form onSubmit={handleModelToolSubmit} className="flex flex-col sm:flex-row items-center gap-2">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={toolModelInput}
                  onChange={(e) => setToolModelInput(e.target.value)}
                  placeholder="Enter TOTO fixture model (e.g. CW822, CW824, TCF6631, TC500, SW320M, DUE115)..."
                  className="w-full bg-slate-900 border border-slate-700 pl-9 pr-4 py-2 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono transition-all flex items-center justify-center gap-1.5"
              >
                <span>Find Compatible Parts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {activeTab === 'quote' && (
          <div className="px-6 py-3 bg-slate-950/80 border-b border-slate-800 animate-fadeIn">
            <form onSubmit={handleQuoteToolSubmit} className="flex flex-col sm:flex-row items-center gap-2">
              <div className="relative flex-1 w-full">
                <FileText className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={toolQuoteCodes}
                  onChange={(e) => setToolQuoteCodes(e.target.value)}
                  placeholder="Enter part codes separated by comma (e.g. TC500-D1, WH131-T1, 611221B)..."
                  className="w-full bg-slate-900 border border-slate-700 pl-9 pr-4 py-2 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-mono transition-all flex items-center justify-center gap-1.5"
              >
                <span>Calculate Parts Estimate</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {activeTab === 'depot' && (
          <div className="px-6 py-4 bg-slate-950/90 border-b border-slate-800 animate-fadeIn space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 flex-shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    <span>Real Service Center — Gurugram Central Depot</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      COUNTER PICKUP ONLY
                    </span>
                  </h4>
                </div>
                <p className="text-xs text-slate-300 font-mono">
                  📍 Sector 48, Gurugram, Haryana 122001 (Delhi-NCR) • Phone / WhatsApp: +91 78277 86657
                </p>
                <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400 pt-1">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <Clock className="w-3 h-3" />
                    Open Mon – Sat: 10:00 AM – 7:30 PM
                  </span>
                  <span className="flex items-center gap-1 text-cyan-300">
                    <ShieldCheck className="w-3 h-3" />
                    100% Genuine TOTO OEM Stock
                  </span>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-600/40 flex items-center gap-2 text-xs font-mono text-amber-300">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
              <span>
                <strong>Policy Notice:</strong> We do not do delivery and do not provide invoices. All parts must be collected directly from our Gurugram Depot counter.
              </span>
            </div>
          </div>
        )}

        {/* Diagnostic Quick Prompts Chips */}
        <div className="px-5 sm:px-6 py-2 bg-slate-950/60 border-b border-slate-800/80 overflow-x-auto flex items-center gap-2 text-xs font-medium no-scrollbar flex-shrink-0">
          <span className="text-slate-400 text-[11px] font-mono whitespace-nowrap font-semibold">
            Common Inquiries:
          </span>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900/90 text-emerald-300 border border-emerald-600/50 hover:border-emerald-400 transition-colors text-[11px] font-mono font-bold flex items-center gap-1.5 shadow-sm"
          >
            <Camera className="w-3.5 h-3.5 text-emerald-400" />
            Upload Photo
          </button>
          {[
            { label: '💧 Water Leaking in Bowl', query: 'Water is continuously running/dripping into the toilet bowl after flushing.' },
            { label: '🚽 Seat Slamming Down', query: 'Toilet seat lid is slamming down hard with zero soft-close resistance.' },
            { label: '🚿 Washlet Wand Not Extending', query: 'My Washlet wand does not extend or spray water.' },
            { label: '⚡ Urinal Not Flushing', query: 'Automatic urinal sensor does not flush water when user steps away.' },
            { label: 'TC500-D1 Damper', query: 'TC500-D1 Soft Close Hold Part for TC500' },
            { label: 'WH131-T1 Dual Flush', query: 'WH131-T1 Dual Flush Valve' },
            { label: 'CW822 Compatibility', query: 'What parts fit TOTO CW822 wall hung toilet?' },
            { label: 'TCF6631 Parts', query: 'Compatible spare parts for Washlet TCF6631' },
            { label: '📍 Depot Counter Pickup Info', query: 'Where is your Gurugram depot counter located and what are your collection hours?' },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleQuickPrompt(item.query)}
              className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-cyan-950/80 hover:text-cyan-300 border border-slate-700/60 hover:border-cyan-500/50 text-slate-300 transition-colors text-[11px] font-mono"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <div 
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 relative"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isDraggingFile && (
            <div className="absolute inset-4 z-40 rounded-2xl border-2 border-dashed border-cyan-400 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center gap-3 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-cyan-950/80 border border-cyan-500/50 text-cyan-400">
                <Camera className="w-8 h-8 animate-bounce" />
              </div>
              <p className="font-mono text-sm font-bold text-white">Drop your part photograph here</p>
              <p className="text-xs font-mono text-cyan-300">AI Diagnostic Engine will identify the exact authentic TOTO spare part</p>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold shadow-md ${
                  msg.sender === 'user'
                    ? 'bg-cyan-600 text-slate-950'
                    : 'bg-slate-800 border border-slate-700 text-cyan-400'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[92%] sm:max-w-2xl rounded-2xl p-4 sm:p-5 text-sm leading-relaxed shadow-lg ${
                  msg.sender === 'user'
                    ? 'bg-cyan-600 text-white rounded-tr-none'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none'
                }`}
              >
                {/* Photo preview if user attached */}
                {msg.photoUrl && (
                  <div className="mb-3 rounded-xl overflow-hidden border border-cyan-400/40 max-h-60 shadow-md bg-slate-900 flex items-center justify-center">
                    <img src={msg.photoUrl} alt="Submitted component" className="w-full max-h-60 object-contain" />
                  </div>
                )}

                <div className="whitespace-pre-line space-y-2">{msg.text}</div>

                {/* Counter Parts Estimate Card (No invoice, no GST, depot pickup) */}
                {msg.quoteEstimate && (
                  <div className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-cyan-500/50 shadow-xl space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-cyan-400" />
                          <span className="font-mono text-xs font-bold text-white">
                            PARTS ESTIMATE / COUNTER RESERVATION #{msg.quoteEstimate.quoteId}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          Date: {msg.quoteEstimate.date} • Gurugram Depot Counter
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold">
                        COUNTER PICKUP
                      </span>
                    </div>

                    {/* Line Items Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="text-slate-400 border-b border-slate-800 text-[10px]">
                            <th className="pb-1">PART CODE</th>
                            <th className="pb-1">DESCRIPTION</th>
                            <th className="pb-1 text-center">QTY</th>
                            <th className="pb-1 text-right">EST. PRICE</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-850">
                          {msg.quoteEstimate.items.map((item, idx) => (
                            <tr key={idx} className="hover:bg-slate-900/40">
                              <td className="py-1.5 font-bold text-cyan-300">{item.productCode}</td>
                              <td className="py-1.5 text-slate-300 text-[11px] truncate max-w-[160px]">{item.description}</td>
                              <td className="py-1.5 text-center text-slate-400">{item.quantity}</td>
                              <td className="py-1.5 text-right font-bold text-white">₹{item.total.toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex flex-col items-end gap-0.5 text-xs font-mono">
                      <div className="flex items-center justify-between w-56 text-white font-bold text-sm pt-1">
                        <span>Total Est. Amount:</span>
                        <span className="text-emerald-400">₹{msg.quoteEstimate.totalAmount.toLocaleString()}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {msg.quoteEstimate.pickupTerms}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800 flex-wrap">
                      <a
                        href={`https://wa.me/917827786657?text=${encodeURIComponent(
                          `Hello Real Service Center Gurugram, please reserve parts for counter pickup under estimate ${msg.quoteEstimate.quoteId} for parts: ${msg.quoteEstimate.items.map((i) => i.productCode).join(', ')}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs font-mono flex items-center gap-1.5 shadow-md transition-all"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Reserve via WhatsApp</span>
                      </a>

                      {onOpenEnquiryModal && (
                        <button
                          onClick={() => {
                            msg.quoteEstimate?.items.forEach((item) => {
                              const p = TOTO_PRODUCTS.find((prod) => prod.productCode === item.productCode);
                              if (p) onAddToEnquiry(p);
                            });
                            onOpenEnquiryModal();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Add to Counter List</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Suggested Parts Recommendation Cards */}
                {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-3">
                    <div className="text-[11px] font-mono text-cyan-400 font-bold tracking-wider uppercase flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>MATCHED AUTHENTIC TOTO COMPONENTS ({msg.suggestedProducts.length})</span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Gurugram Depot Counter
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {msg.suggestedProducts.map((p) => {
                        const isCopied = copiedCode === p.productCode;
                        const photo = getProductPhotoUrl(p.productCode);
                        const hasPhoto = hasProductPhoto(p.productCode);

                        return (
                          <div
                            key={p.productCode}
                            onClick={() => {
                              if (onSelectProduct) {
                                onSelectProduct(p);
                                onClose();
                              }
                            }}
                            className="group flex flex-col justify-between p-3.5 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 hover:border-cyan-400 hover:bg-slate-850 hover:shadow-xl hover:shadow-cyan-950/50 transition-all duration-300 cursor-pointer relative overflow-hidden"
                            title="Click to open exact product details, technical drawings & counter availability"
                          >
                            <div className="flex items-start gap-3">
                              {/* Product Photo Thumbnail */}
                              <div className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-xl bg-slate-950 border border-slate-800 group-hover:border-cyan-500/50 p-1 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-inner transition-colors">
                                {photo ? (
                                  <img
                                    src={photo}
                                    alt={`${p.productCode} - ${p.description}`}
                                    className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)] group-hover:scale-108 transition-transform duration-300"
                                  />
                                ) : (
                                  <ProductIllustration product={p} size="sm" className="!w-full !h-full" />
                                )}
                                {hasPhoto && (
                                  <span className="absolute bottom-1 right-1 text-[8px] font-mono font-bold px-1 py-0.2 rounded bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 flex items-center gap-0.5">
                                    <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                                    PHOTO
                                  </span>
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-mono text-xs sm:text-sm font-bold text-cyan-300 group-hover:text-cyan-200 transition-colors">
                                    {p.productCode}
                                  </span>
                                  <button
                                    onClick={(e) => handleCopyCode(p.productCode, e)}
                                    className="p-1 text-slate-500 hover:text-white"
                                    title="Copy code"
                                  >
                                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                  </button>
                                </div>
                                <span className="text-[11px] text-slate-200 font-semibold block line-clamp-2 mt-0.5 group-hover:text-white transition-colors">
                                  {p.description}
                                </span>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <span className="text-[9px] text-cyan-400 font-mono px-1 py-0.2 rounded bg-cyan-950/60 border border-cyan-800/50 truncate max-w-[120px]">
                                    {p.category}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onSelectProduct) {
                                    onSelectProduct(p);
                                    onClose();
                                  }
                                }}
                                className="text-[10px] text-cyan-300 group-hover:text-white font-mono font-bold flex items-center gap-1 py-1 px-2 rounded-lg bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-500/40 transition-colors"
                              >
                                <Maximize2 className="w-3 h-3 text-cyan-400" />
                                <span>Inspect Specs</span>
                              </button>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAddToEnquiry(p);
                                  setAddedCode(p.productCode);
                                  setTimeout(() => setAddedCode(null), 2000);
                                }}
                                className="px-2 py-1 rounded-lg bg-cyan-600/20 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/30 text-[10px] font-mono font-bold flex items-center gap-1 transition-all"
                                title="Add to counter pickup list"
                              >
                                {addedCode === p.productCode ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span>Added!</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3 h-3" />
                                    <span>Add to List</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quick Actions Pills */}
                {msg.quickActions && msg.quickActions.length > 0 && (
                  <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider block w-full mb-1">
                      Recommended Actions:
                    </span>
                    {msg.quickActions.map((qa) => (
                      <button
                        key={qa.id}
                        onClick={() => handleExecuteAction(qa)}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-cyan-950 text-cyan-300 hover:text-white border border-slate-700/80 hover:border-cyan-400/80 text-xs font-mono font-semibold transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                      >
                        {qa.icon === 'quote' && <FileText className="w-3 h-3 text-cyan-400" />}
                        {qa.icon === 'location' && <Store className="w-3 h-3 text-emerald-400" />}
                        {qa.icon === 'whatsapp' && <MessageSquare className="w-3 h-3 text-emerald-400" />}
                        {qa.icon === 'tool' && <Wrench className="w-3 h-3 text-cyan-400" />}
                        <span>{qa.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Human Escalation Link Banner */}
                {msg.requiresEscalation && (
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400 text-[11px]">
                      Need a Senior TOTO Engineer to inspect your photograph or model schematic?
                    </span>
                    <a
                      href={`https://wa.me/917827786657?text=${encodeURIComponent(
                        `Real Service Center Gurugram, please assist me with TOTO diagnostic case for counter pickup: ${msg.text.slice(0, 120)}...`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-300 hover:bg-emerald-900 font-semibold text-[11px] transition-all"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Engineer (+91 78277 86657)</span>
                    </a>
                  </div>
                )}

                <div className="mt-2 text-[10px] font-mono text-slate-500 text-right">
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 text-cyan-400 flex items-center justify-center shadow-md">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 text-xs font-mono text-cyan-400 flex items-center gap-2 shadow-md">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                Cross-referencing TOTO parts matrix, schematics &amp; depot counter stock...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Dock */}
        <div 
          className="p-4 border-t border-slate-800 bg-slate-950 flex-shrink-0"
          onPaste={handlePaste}
        >
          {/* Photo Preview Strip */}
          {photoPreview && (
            <div className="mb-3 flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-cyan-500/40 animate-fadeIn">
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-cyan-500/60 flex-shrink-0 bg-slate-950 flex items-center justify-center">
                  <img src={photoPreview} alt="Selected" className="w-full h-full object-contain" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-mono font-bold text-emerald-300">
                      Component Photo Attached
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                    Click Send to identify the exact TOTO product code, or type any notes above.
                  </span>
                </div>
              </div>

              <button
                onClick={() => setPhotoPreview(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                title="Remove photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            {/* Upload Photo Button */}
            <label 
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-cyan-300 cursor-pointer transition-colors shadow-xs" 
              title="Upload broken part photo for AI optical identification (or paste from clipboard)"
            >
              <Camera className="w-5 h-5" />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </label>

            {/* Voice Input Button */}
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`p-2.5 rounded-xl border transition-colors shadow-xs ${
                isListening
                  ? 'bg-rose-950 border-rose-500 text-rose-300 animate-pulse'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-400 hover:text-cyan-300'
              }`}
              title={isListening ? 'Listening... Tap to stop' : 'Click to speak query (Voice Recognition)'}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Text Input */}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              onPaste={handlePaste}
              placeholder={isListening ? 'Listening to your voice...' : 'Type part code (e.g. 1FH504, 611221B), toilet model ("CW822"), or ask anything...'}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono shadow-inner"
            />

            {/* Send Button */}
            <button
              onClick={() => handleSend()}
              disabled={loading || (!input.trim() && !photoPreview)}
              className="p-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-slate-950 font-bold transition-all shadow-md shadow-cyan-600/30 active:scale-95 flex-shrink-0 flex items-center gap-1.5"
              title="Send to Real Service AI"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
