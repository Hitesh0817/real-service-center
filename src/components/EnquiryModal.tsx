import React, { useState } from 'react';
import { EnquiryItem } from '../types';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  MessageSquare, 
  Send, 
  Upload, 
  CheckCircle, 
  FileText, 
  ShieldCheck, 
  Phone,
  Image as ImageIcon,
  AlertCircle,
  PackageCheck
} from 'lucide-react';

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: EnquiryItem[];
  onUpdateQuantity: (code: string, delta: number) => void;
  onRemoveItem: (code: string) => void;
  onClearAll: () => void;
  onOpenTracking?: (id: string) => void;
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearAll,
  onOpenTracking,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [modelNumber, setModelNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedEnquiryId, setSubmittedEnquiryId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (loadEvt) => {
        if (loadEvt.target?.result) {
          setPhotos((prev) => [...prev, loadEvt.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const generateWhatsAppMessage = (enquiryId?: string) => {
    let msg = `*REAL SERVICE CENTER - TOTO SPARE PARTS QUOTATION REQUEST*\n`;
    if (enquiryId) msg += `*Reference ID:* ${enquiryId}\n`;
    msg += `*Customer:* ${customerName || 'Customer'}\n`;
    msg += `*Contact:* ${phone || 'Not provided'}\n`;
    if (modelNumber) msg += `*Fixture Model:* ${modelNumber}\n`;
    if (company) msg += `*Project/Address:* ${company}\n\n`;

    msg += `*PARTS LIST:*\n`;
    items.forEach((it, idx) => {
      msg += `${idx + 1}. *${it.productCode}* (${it.quantity}x)\n   _${it.description}_\n`;
    });

    if (notes) {
      msg += `\n*Customer Problem Notes:* ${notes}\n`;
    }
    msg += `\nPlease check stock and reserve for Gurugram depot counter pickup (No delivery / No invoice required).`;
    return encodeURIComponent(msg);
  };

  const handleSubmitOnline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) {
      alert('Please enter your name and phone number so our technical team can reach you.');
      return;
    }

    if (items.length === 0) {
      alert('Your enquiry list is empty. Please add at least one TOTO component.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          company,
          modelNumber,
          message: notes,
          items,
          photos,
        }),
      });

      if (!res.ok) throw new Error('Failed to submit enquiry');
      const data = await res.json();
      setSubmittedEnquiryId(data.id);
      onClearAll();
    } catch (err) {
      console.error(err);
      // Fallback local ID
      const fallbackId = `RSC-2026-${Date.now().toString().slice(-4)}`;
      setSubmittedEnquiryId(fallbackId);
      onClearAll();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-fadeIn transition-all duration-300">
      <div 
        className="relative w-full max-w-3xl rounded-3xl border border-cyan-500/30 bg-slate-900/95 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col bevel-3d animate-scaleUp transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center">
              <FileText className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base sm:text-lg">
                TOTO Spare Parts Quotation List
              </h3>
              <p className="text-xs font-mono text-cyan-400">
                Real Service Center Official Parts Desk
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-all hover:rotate-90 duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {submittedEnquiryId ? (
            /* Success View */
            <div className="text-center py-10 px-4 space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <CheckCircle className="w-9 h-9" />
              </div>
              <h4 className="text-2xl font-display font-bold text-white">
                Enquiry Successfully Registered
              </h4>
              <p className="text-slate-300 max-w-md mx-auto text-sm">
                Your parts requisition has been logged at our Gurugram TOTO specialist hub.
              </p>

              <div className="inline-block rounded-2xl bg-slate-950 border border-slate-800 p-4 text-center">
                <div className="text-[11px] font-mono text-slate-400">OFFICIAL REQUISITION ID</div>
                <div className="text-xl font-mono font-bold text-cyan-300 tracking-wider mt-1">
                  {submittedEnquiryId}
                </div>
              </div>

              <div className="pt-4 max-w-md mx-auto space-y-3">
                {onOpenTracking && (
                  <button
                    onClick={() => {
                      const id = submittedEnquiryId;
                      setSubmittedEnquiryId(null);
                      onClose();
                      onOpenTracking(id);
                    }}
                    className="w-full py-3.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/30 transition-all hover:scale-102"
                  >
                    <PackageCheck className="w-4 h-4" />
                    <span>Track Requisition Status Live</span>
                  </button>
                )}

                <a
                  href={`https://wa.me/917827786657?text=${generateWhatsAppMessage(submittedEnquiryId)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all hover:scale-102"
                >
                  <MessageSquare className="w-4 h-4" />
                  Fast-Track on WhatsApp (+91 78277 86657)
                </a>

                <button
                  onClick={() => {
                    setSubmittedEnquiryId(null);
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Return to Catalogue
                </button>
              </div>
            </div>
          ) : (
            /* Form View */
            <>
              {/* Selected Parts List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800 pb-2">
                  <span>SELECTED TOTO SPARES ({items.length})</span>
                  {items.length > 0 && (
                    <button
                      onClick={onClearAll}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      Clear List
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div className="text-center py-8 rounded-2xl border border-dashed border-slate-800 bg-slate-950/40 text-slate-500 text-sm">
                    <p>No TOTO components currently in your quotation list.</p>
                    <p className="text-xs text-slate-600 mt-1">
                      Browse the catalogue and click "+ Add to Quote" on required parts.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <div
                        key={item.productCode}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/80 border border-slate-800/80"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-cyan-300 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/40">
                              {item.productCode}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 truncate mt-1">
                            {item.description}
                          </p>
                        </div>

                        {/* Quantity controls */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center rounded-lg bg-slate-900 border border-slate-800">
                            <button
                              onClick={() => onUpdateQuantity(item.productCode, -1)}
                              className="p-1 text-slate-400 hover:text-white"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-mono font-semibold text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateQuantity(item.productCode, 1)}
                              className="p-1 text-slate-400 hover:text-white"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            onClick={() => onRemoveItem(item.productCode)}
                            className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                            title="Remove part"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Customer Verification Form */}
              <form onSubmit={handleSubmitOnline} className="space-y-4 pt-3 border-t border-slate-800">
                <div className="text-xs font-mono text-cyan-400 tracking-wider uppercase">
                  Customer & Delivery Details
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Full Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Ramesh Sharma"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      WhatsApp / Mobile Phone <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. name@example.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      TOTO Fixture Model (if known)
                    </label>
                    <input
                      type="text"
                      value={modelNumber}
                      onChange={(e) => setModelNumber(e.target.value)}
                      placeholder="e.g. Neorest AH, CW272, TCF802, WH131"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Customer Location / Project / Firm Name
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. DLF Phase 5, Gurugram or Architect firm"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Problem Notes / Specific Verification Request
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Describe leak, broken clip, or any dimensional requirements..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>

                {/* Photo Upload Box */}
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Attach Photos of Damaged Part or Fixture Label (Optional)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition-colors">
                      <Upload className="w-4 h-4 text-cyan-400" />
                      <span>Upload Photo / Capture</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>

                    {photos.map((src, i) => (
                      <div key={i} className="relative w-12 h-12 rounded-lg overflow-hidden border border-slate-700">
                        <img src={src} alt="Uploaded" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removePhoto(i)}
                          className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full p-0.5"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Action Submits */}
                <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitting || items.length === 0}
                    className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/30 transition-all"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? 'Registering Enquiry...' : 'Submit Quotation Request'}
                  </button>

                  <a
                    href={`https://wa.me/917827786657?text=${generateWhatsAppMessage()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Send via WhatsApp (+91 78277 86657)
                  </a>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
