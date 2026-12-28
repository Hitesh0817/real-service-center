import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  MessageSquare, 
  ShieldCheck, 
  AlertCircle, 
  Send, 
  ExternalLink,
  CheckCircle,
  Truck,
  Navigation,
  Compass,
  Copy,
  Check
} from 'lucide-react';
import { RealServiceLogo } from './RealServiceLogo';
import { 
  openWhatsAppChat, 
  openGoogleMapsDirections, 
  GOOGLE_MAPS_DIRECTIONS_URL, 
  GOOGLE_MAPS_PLACE_URL, 
  getWhatsAppUrl 
} from '../utils/navigation';

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [fixtureModel, setFixtureModel] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const fullAddress = "sai enclave, Plot No 17, Old Railway Rd, nearby Prem Mandir, Pratap Nagar, Sector 8, Gurugram, Haryana 122001";
  const directionsUrl = "https://www.google.com/maps/dir/?api=1&destination=28.4654448,77.0211111";
  const googleMapsUrl = "https://www.google.com/maps?q=28.4654448,77.0211111";

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(fullAddress);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      alert('Please provide your name and phone number.');
      return;
    }

    setSending(true);
    try {
      await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          phone,
          email,
          modelNumber: fixtureModel,
          message,
          items: [],
        }),
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setFixtureModel('');
      setMessage('');
    } catch (err) {
      console.error(err);
      setSubmitted(true);
    } finally {
      setSending(false);
    }
  };

  const formattedWhatsApp = encodeURIComponent(
    `Hello Real Service Center Gurugram, I am reaching out regarding TOTO spare parts inquiry.\nName: ${name || 'Customer'}\nModel: ${fixtureModel || 'To be identified'}\nNotes: ${message || 'Need parts availability'}`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 bg-white text-slate-900">
      {/* Page Title & Specialist Identity */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="flex justify-center mb-1">
          <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-md">
            <RealServiceLogo variant="horizontal" size="lg" isLightMode={true} />
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 border border-cyan-300 px-3 py-1 text-xs font-mono text-cyan-900 font-semibold shadow-sm">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-700" />
          AUTHORITATIVE TOTO SPARES SUPPLY &amp; SERVICE CENTER
        </div>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 tracking-tight">
          Real Service Center Gurugram
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Specialist supplier, dealer, and identification centre for genuine TOTO spare parts, Washlet modules, toilet valves, and sanitaryware components across India.
        </p>

        {/* Mandatory Scope Boundary Box */}
        <div className="rounded-2xl border border-cyan-200 bg-cyan-50/70 p-4 text-xs text-slate-700 text-left flex items-start gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 text-cyan-700 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold text-slate-900">Notice on Real Service Center Business Scope:</span>
            <p className="text-slate-600 leading-relaxed">
              Real Service Center is a dedicated TOTO spare-parts catalogue, component identification, and supply agency. We do NOT operate as a generic handyman, plumbing, electrician, appliance-repair, AC-repair, or general home installation company. All inquiries are handled by TOTO-specialized technical advisors.
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Contact Information & Contact Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 space-y-4">
          {/* Main Location Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm bevel-3d-light text-slate-900">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-300 flex items-center justify-center flex-shrink-0 text-cyan-700 shadow-sm">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-slate-900 text-base">
                    Real Service Center Gurugram
                  </h3>
                  <button
                    onClick={handleCopyAddress}
                    className="text-[11px] font-mono text-cyan-700 hover:text-cyan-900 flex items-center gap-1 bg-cyan-50 hover:bg-cyan-100 px-2 py-0.5 rounded border border-cyan-200 transition-colors"
                    title="Copy full address"
                  >
                    {copiedAddress ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAddress ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  sai enclave, Plot No 17, Old Railway Rd, nearby Prem Mandir, Pratap Nagar, Sector 8, Gurugram, Haryana 122001
                </p>
                <div className="text-[11px] font-mono text-cyan-800 bg-cyan-50 border border-cyan-200 px-2 py-1 rounded inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Landmark: Nearby Prem Mandir, Old Railway Road
                </div>
              </div>
            </div>

            {/* Quick Get Direction buttons */}
            <div className="pt-2 flex gap-2">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Get Directions</span>
              </a>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-xs font-semibold flex items-center justify-center gap-1 border border-slate-300 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View Map</span>
              </a>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-cyan-700" />
                  WhatsApp Direct Line
                </span>
                <a
                  href="https://wa.me/917827786657"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 hover:text-emerald-700 font-bold"
                >
                  +91 78277 86657
                </a>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-cyan-700" />
                  Official Email
                </span>
                <a
                  href="mailto:realservicetoto@gmail.com"
                  className="text-slate-800 hover:text-cyan-700 font-medium"
                >
                  realservicetoto@gmail.com
                </a>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-cyan-700" />
                  Operating Hours
                </span>
                <span className="text-slate-800 font-medium">Mon - Sat: 10:00 AM - 5:30 PM IST</span>
              </div>
            </div>
          </div>

          {/* Direct Depot Collection Notice Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm text-slate-900">
            <div className="flex items-center gap-2.5 font-display font-semibold text-sm text-slate-900">
              <MapPin className="w-4 h-4 text-cyan-700" />
              Direct Walk-in Counter Collection (Gurugram Depot)
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every TOTO component is factory-sealed with authentic OEM model identification tags. Available strictly for direct walk-in counter collection at our Gurugram Depot. We do not do delivery or shipping, and we do not provide invoices.
            </p>
          </div>

          {/* Quick WhatsApp CTA Button */}
          <a
            href={getWhatsAppUrl('Hello Real Service Center Gurugram, I need authentic TOTO spare parts identification and pricing.')}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => openWhatsAppChat('Hello Real Service Center Gurugram, I need authentic TOTO spare parts identification and pricing.')}
            className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat With TOTO Technical Desk (+91 78277 86657)</span>
          </a>
        </div>

        {/* Contact & Enquiry Form */}
        <div id="contact-requisition-form" className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 shadow-sm bevel-3d-light">
          <div>
            <h3 className="font-display font-bold text-xl text-slate-900">
              Direct TOTO Part Requisition &amp; Technical Enquiry
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Have a broken part or need model verification? Submit your details below.
            </p>
          </div>

          {submitted ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-bold text-slate-900 text-base">Enquiry Dispatched Successfully</h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Our Gurugram technical team will review your fixture specifications and respond with parts availability.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-2 text-xs font-mono text-emerald-700 hover:underline font-semibold"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                    Your Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Vikramaditya"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-600 focus:bg-white shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                    WhatsApp / Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 78277 86657"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-600 focus:bg-white font-mono shadow-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. client@domain.com"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-600 focus:bg-white shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                    TOTO Toilet / Washlet Model (if known)
                  </label>
                  <input
                    type="text"
                    value={fixtureModel}
                    onChange={(e) => setFixtureModel(e.target.value)}
                    placeholder="e.g. Neorest AH / CW272 / WH131"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-600 focus:bg-white font-mono shadow-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-700 font-semibold mb-1">
                  Required Spare Parts or Symptoms Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Mention part codes (e.g. TC500-D1, WH131-T1, TCM1152-1SR) or describe the malfunction..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-600 focus:bg-white resize-none shadow-sm"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/20 transition-all"
                >
                  <Send className="w-4 h-4" />
                  {sending ? 'Sending...' : 'Transmit Requisition to Parts Desk'}
                </button>

                <a
                  href={`https://wa.me/917827786657?text=${formattedWhatsApp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 transition-colors border border-slate-300 shadow-sm"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                  Send via WhatsApp
                </a>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Google Maps / Location Visual Section with Visible User-Provided Iframe & Get Directions */}
      <div id="service-center-map" className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xl bevel-3d-light">
        <div className="p-4 sm:p-6 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h4 className="font-display font-bold text-slate-900 text-base sm:text-lg">
                Interactive Map: Real Service Center Gurugram Hub
              </h4>
            </div>
            <p className="text-xs text-slate-600 font-mono mt-1">
              sai enclave, Plot No 17, Old Railway Rd, nearby Prem Mandir, Pratap Nagar, Sector 8, Gurugram, Haryana 122001
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={GOOGLE_MAPS_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 shadow-md shadow-cyan-600/20 cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions to Location</span>
            </a>
            <a
              href={GOOGLE_MAPS_PLACE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-cyan-700 text-xs font-mono font-semibold transition-colors shadow-sm cursor-pointer"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* User-Provided Embedded Google Maps iFrame */}
        <div className="relative w-full h-96 sm:h-[480px] bg-slate-100">
          <iframe
            title="Real Service Center Company Location Map"
            src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3507.4681509838824!2d77.01853887549473!3d28.465444775756406!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjjCsDI3JzU1LjYiTiA3N8KwMDEnMTYuMCJF!5e0!3m2!1sen!2sin!4v1789380745878!5m2!1sen!2sin"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            className="w-full h-full"
          />

          {/* Floating Location Overlay Badge */}
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3 shadow-lg max-w-sm pointer-events-none hidden sm:block">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <MapPin className="w-4 h-4 text-cyan-700" />
              <span>Real Service Center (Gurugram)</span>
            </div>
            <div className="text-[11px] text-slate-600 font-mono mt-1 leading-snug">
              Plot No 17, Sai Enclave, Old Railway Rd (Near Prem Mandir), Sector 8, Gurugram
            </div>
            <div className="mt-1.5 text-[10px] font-mono text-emerald-700 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Physical Parts Inspection &amp; Direct Counter Pickup
            </div>
          </div>
        </div>

        {/* Map Bottom Information Strip */}
        <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-slate-600">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-700" />
            <span>Navigation Target: 28°27'55.6"N 77°01'16.0"E &bull; Sai Enclave, Sector 8, Gurugram</span>
          </div>
          <a
            href={GOOGLE_MAPS_DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-700 hover:text-cyan-900 font-bold flex items-center gap-1.5 cursor-pointer text-xs font-mono transition-colors"
          >
            <span>Start Turn-by-Turn Navigation</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
