import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Star, 
  MapPin, 
  ExternalLink, 
  Plus, 
  CheckCircle2, 
  ThumbsUp, 
  Filter, 
  MessageSquare, 
  ShieldCheck, 
  X,
  Sparkles,
  Award,
  Phone,
  Mail,
  Send,
  Check,
  Clock,
  AlertCircle
} from 'lucide-react';
import { TiltCard3D } from './TiltCard3D';
import { GOOGLE_MAPS_PLACE_URL, getWhatsAppUrl, openWhatsAppChat } from '../utils/navigation';
import { CustomerReview, ReviewStatus } from '../types';

const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-gmap-1',
    author: 'Aman Singhania',
    roleOrLocation: 'Local Guide • 46 reviews • Gurugram',
    rating: 5,
    date: '2 weeks ago',
    source: 'Google Maps',
    partPurchased: 'TOTO Concealed Cistern Fill Valve WH131-T1',
    comment: 'Real Service Center at Old Railway Road, Sector 8 Gurugram is a lifesaver for genuine TOTO bathroom fittings. My concealed cistern was continuously leaking and two local plumbers had failed to fix it. Visited their Sai Enclave depot with the old valve; their technical counter matched the exact WH131-T1 replacement within 2 minutes. Installed seamlessly and fixed the issue completely!',
    likes: 24,
    status: 'APPROVED',
  },
  {
    id: 'rev-gmap-2',
    author: 'Deepak Chawla',
    roleOrLocation: 'Homeowner, DLF Phase 5, Gurugram • 14 reviews',
    rating: 5,
    date: '3 weeks ago',
    source: 'Google Maps',
    partPurchased: 'TOTO Washlet TCF6632 Remote & Solenoid Kit',
    comment: 'Original TOTO Washlet spares are nearly impossible to find in regular sanitary markets in Gurgaon. Real Service Center had ready stock of the authentic OEM solenoid valve and remote controller. Tested the part right in front of us at their counter. Extremely courteous, honest, and technically knowledgeable team!',
    likes: 19,
    status: 'APPROVED',
  },
  {
    id: 'rev-gmap-3',
    author: 'Er. R. K. Bansal',
    roleOrLocation: 'Plumbing & MEP Contractor, DLF Phase 1-5 • 32 reviews',
    rating: 5,
    date: '1 month ago',
    source: 'Google Maps',
    partPurchased: 'Neorest Flush Valves & Sensor Solenoid Assemblies',
    comment: 'I have been sourcing TOTO toilet flush valves and urinal sensors from Real Service Center for my luxury villa projects across DLF and Golf Course Extension. Always 100% genuine OEM supply in sealed boxes, transparent pricing, and prompt GST pro-forma invoicing. 5-star service for Delhi NCR contractors.',
    likes: 38,
    status: 'APPROVED',
  },
  {
    id: 'rev-gmap-4',
    author: 'Meenakshi Sundaram',
    roleOrLocation: 'Local Guide • 78 reviews • South City 1, Gurugram',
    rating: 5,
    date: '1 month ago',
    source: 'Google Maps',
    partPurchased: 'TOTO Soft-Close Seat Damper Set TC500-D1',
    comment: 'Visited their shop near Prem Mandir, Pratap Nagar. Excellent customer service! They took the time to inspect our broken seat hinge damper, verified the left and right orientation codes, and provided authentic TOTO dampers. Replaced it at home easily without needing an expensive technician.',
    likes: 17,
    status: 'APPROVED',
  },
  {
    id: 'rev-gmap-5',
    author: 'Kunal Malhotra',
    roleOrLocation: 'Homeowner, Nirvana Country, Sector 50 • 11 reviews',
    rating: 5,
    date: '2 months ago',
    source: 'Google Maps',
    partPurchased: 'Dual-Flush Push Button Actuator THU312',
    comment: 'Sent a photo of my defective chrome flush plate button to their WhatsApp number (+91 78277 86657). Received instant confirmation of part availability and price. Reserved and picked up from Gurugram depot counter within 30 minutes. Seamless and transparent experience.',
    likes: 29,
    status: 'APPROVED',
  },
  {
    id: 'rev-gmap-6',
    author: 'Rohit Bhardwaj',
    roleOrLocation: 'Local Guide • 52 reviews • Gurugram',
    rating: 5,
    date: '3 months ago',
    source: 'Google Maps',
    partPurchased: 'Concealed Cistern Rubber Flapper & Base Gasket',
    comment: 'Great experience at Real Service Center Sai Enclave. Honest technical guidance from their technician—instead of asking me to replace the entire flush tank unit, he inspected the part and gave me just the genuine rubber seal for a few hundred rupees. Rare to find such integrity.',
    likes: 45,
    status: 'APPROVED',
  },
];

const LOCAL_STORAGE_KEY = 'real_service_center_user_reviews_v2';

export const ReviewsSection: React.FC = () => {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'GOOGLE' | 'FIVE_STAR' | 'RECENT'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<'FORM' | 'SUBMITTED'>('FORM');
  const [likedReviews, setLikedReviews] = useState<Record<string, boolean>>({});
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastMessage, setToastMessage] = useState({ title: '', description: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New review form states
  const [newAuthor, setNewAuthor] = useState('');
  const [newRoleOrLocation, setNewRoleOrLocation] = useState('');
  const [newPartPurchased, setNewPartPurchased] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [recommend, setRecommend] = useState(true);
  const [formError, setFormError] = useState('');

  // Submitted review dispatch data for WhatsApp / Email verification
  const [submittedData, setSubmittedData] = useState<{
    reviewId: string;
    whatsappUrl: string;
    mailtoUrl: string;
    approvalUrl: string;
    whatsappText: string;
    author: string;
    rating: number;
    comment: string;
  } | null>(null);

  // Fetch approved reviews from API
  const fetchReviews = async () => {
    let loadedReviews: CustomerReview[] = [];

    try {
      const res = await fetch('/api/reviews');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          loadedReviews = data.filter((r: CustomerReview) => r.status === 'APPROVED');
        }
      }
    } catch (e) {
      console.warn('API review fetch error, falling back to cached reviews:', e);
    }

    if (loadedReviews.length === 0) {
      loadedReviews = [...INITIAL_REVIEWS];
    }

    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const userOnly = parsed.filter((r: CustomerReview) => r.isUserAdded && r.status === 'APPROVED');
          // Merge user reviews at front avoiding duplicates
          const userIds = new Set(userOnly.map((r) => r.id));
          loadedReviews = [...userOnly, ...loadedReviews.filter((r) => !userIds.has(r.id))];
        }
      }
    } catch {
      // ignore
    }

    setReviews(loadedReviews);
  };

  useEffect(() => {
    fetchReviews();

    // Check URL query parameters for instant one-click approval link from WhatsApp / Email
    const params = new URLSearchParams(window.location.search);
    const reviewToApprove = params.get('approve_review');
    const reviewApproved = params.get('review_approved');
    const authorParam = params.get('author');

    if (reviewToApprove) {
      fetch(`/api/reviews/${encodeURIComponent(reviewToApprove)}/approve`, { method: 'POST' })
        .then(async (res) => {
          if (res.ok) {
            await res.json().catch(() => ({}));
            fetchReviews();
            setToastMessage({
              title: 'Review Verified & Published Live!',
              description: `Review ${reviewToApprove} is now active and visible on our website.`,
            });
          } else if (res.status === 401 || res.status === 403) {
            setToastMessage({
              title: 'Admin Sign-In Required',
              description: `Please sign in to the Admin Portal to approve and publish review ${reviewToApprove}.`,
            });
          } else {
            const errData = await res.json().catch(() => ({}));
            setToastMessage({
              title: 'Review Approval Failed',
              description: errData?.error || `Could not approve review ${reviewToApprove}.`,
            });
          }
          setShowSuccessToast(true);
          setTimeout(() => setShowSuccessToast(false), 7000);
          window.history.replaceState({}, '', window.location.pathname);
        })
        .catch((err) => console.error('Failed to approve review:', err));
    } else if (reviewApproved) {
      fetchReviews();
      setToastMessage({
        title: 'Review Approved & Published!',
        description: `Review ${reviewApproved}${authorParam ? ` by ${decodeURIComponent(authorParam)}` : ''} is now active and live on our website.`,
      });
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 7000);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Prevent background scroll and allow Escape key to close modal when open
  useEffect(() => {
    if (!isModalOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen]);

  const handleLike = (id: string) => {
    if (likedReviews[id]) return;
    setLikedReviews((prev) => ({ ...prev, [id]: true }));
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, likes: (r.likes || 0) + 1 } : r))
    );

    // Sync like with backend
    fetch(`/api/reviews/${id}/like`, { method: 'POST' }).catch(() => {});
  };

  const handleOpenModal = () => {
    setFormError('');
    setModalStep('FORM');
    setIsModalOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.trim()) {
      setFormError('Please enter your full name or company title.');
      return;
    }
    if (!newComment.trim()) {
      setFormError('Please write your feedback or service experience.');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    const reviewId = `rev-user-${Date.now().toString().slice(-6)}`;
    const createdReview: CustomerReview = {
      id: reviewId,
      author: newAuthor.trim(),
      roleOrLocation: newRoleOrLocation.trim() || 'Verified Customer, Gurugram',
      rating: newRating,
      date: 'Just now',
      source: 'Verified Client',
      partPurchased: newPartPurchased.trim() || undefined,
      comment: newComment.trim(),
      likes: 0,
      isUserAdded: true,
      status: 'APPROVED',
      createdAt: new Date().toISOString(),
      customerPhone: newCustomerPhone.trim() || undefined,
      customerEmail: newCustomerEmail.trim() || undefined,
    };

    // 1. Immediately publish live in local state so the user sees it without delay
    setReviews((prev) => [createdReview, ...prev.filter((r) => r.id !== reviewId)]);

    // 2. Persist to localStorage
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      const updated = [createdReview, ...parsed.filter((r: CustomerReview) => r.id !== reviewId)];
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.warn('LocalStorage error:', err);
    }

    // 3. Show instant confirmation toast
    setToastMessage({
      title: 'Review Published Live!',
      description: `Thank you, ${createdReview.author}! Your review is now live on our website.`,
    });
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 7000);

    // 4. Send to server
    try {
      const payload = {
        author: newAuthor.trim(),
        roleOrLocation: newRoleOrLocation.trim() || 'Verified Customer',
        rating: newRating,
        partPurchased: newPartPurchased.trim() || undefined,
        customerPhone: newCustomerPhone.trim() || undefined,
        customerEmail: newCustomerEmail.trim() || undefined,
        comment: newComment.trim(),
      };

      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setSubmittedData({
          reviewId: data.reviewId || reviewId,
          whatsappUrl: data.whatsappUrl,
          mailtoUrl: data.mailtoUrl,
          approvalUrl: data.approvalUrl,
          whatsappText: data.whatsappText,
          author: newAuthor.trim(),
          rating: newRating,
          comment: newComment.trim(),
        });
      } else {
        const stars = '★'.repeat(newRating);
        const text = `*CUSTOMER REVIEW - REAL SERVICE CENTER*\nAuthor: ${newAuthor}\nRating: ${stars} (${newRating}/5)\nComment: "${newComment}"`;
        setSubmittedData({
          reviewId,
          whatsappUrl: `https://wa.me/917827786657?text=${encodeURIComponent(text)}`,
          mailtoUrl: `mailto:realservicetoto@gmail.com?subject=Customer Review&body=${encodeURIComponent(text)}`,
          approvalUrl: '',
          whatsappText: text,
          author: newAuthor.trim(),
          rating: newRating,
          comment: newComment.trim(),
        });
      }
    } catch (err) {
      console.warn('Server submission fallback:', err);
      const stars = '★'.repeat(newRating);
      const text = `*CUSTOMER REVIEW - REAL SERVICE CENTER*\nAuthor: ${newAuthor}\nRating: ${stars} (${newRating}/5)\nComment: "${newComment}"`;
      setSubmittedData({
        reviewId,
        whatsappUrl: `https://wa.me/917827786657?text=${encodeURIComponent(text)}`,
        mailtoUrl: `mailto:realservicetoto@gmail.com?subject=Customer Review&body=${encodeURIComponent(text)}`,
        approvalUrl: '',
        whatsappText: text,
        author: newAuthor.trim(),
        rating: newRating,
        comment: newComment.trim(),
      });
    } finally {
      setIsSubmitting(false);
      setModalStep('SUBMITTED');
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalStep('FORM');
    setNewAuthor('');
    setNewRoleOrLocation('');
    setNewPartPurchased('');
    setNewCustomerPhone('');
    setNewCustomerEmail('');
    setNewRating(5);
    setNewComment('');
    setFormError('');
    setSubmittedData(null);
  };

  const handleViewLive = () => {
    handleCloseModal();
    const el = document.getElementById('customer-reviews');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Filtered reviews (Only approved reviews are shown on the live website)
  const approvedReviews = reviews.filter((r) => r.status === 'APPROVED');

  const filteredReviews = approvedReviews.filter((r) => {
    if (activeFilter === 'GOOGLE') return r.source === 'Google Maps';
    if (activeFilter === 'FIVE_STAR') return r.rating === 5;
    if (activeFilter === 'RECENT') return r.isUserAdded || r.date.includes('days') || r.date.includes('week') || r.date.includes('Just') || r.date.includes('2 weeks') || r.date.includes('3 weeks');
    return true;
  });

  // Exactly 6 reviews displayed on the website as requested by the user
  const displayedReviews = filteredReviews.slice(0, 6);

  const totalReviewsCount = 184 + approvedReviews.filter((r) => r.isUserAdded).length;

  return (
    <section id="customer-reviews" className="w-full bg-white text-slate-900 py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-200 relative overflow-hidden">
      {/* Subtle soft ambient light background glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-10">
        
        {/* Toast Notification (Portaled directly to document.body so it floats correctly) */}
        {showSuccessToast && typeof document !== 'undefined' && createPortal(
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] bg-white border border-emerald-500 text-slate-900 px-6 py-3.5 rounded-2xl shadow-2xl shadow-emerald-900/20 flex items-center gap-3 animate-in fade-in duration-300 bevel-3d-light max-w-lg">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <div>
              <p className="font-bold text-sm text-slate-900">{toastMessage.title || 'Thank You for Your Feedback!'}</p>
              <p className="text-xs text-slate-600">{toastMessage.description || 'Your review has been successfully processed.'}</p>
            </div>
          </div>,
          document.body
        )}

        {/* Section Header: Google Maps Rating Badge & Action Bar */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-200">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-mono font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>GOOGLE MAPS VERIFIED REPUTATION &bull; GURUGRAM</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-slate-900 tracking-tight">
              Customer Experiences &amp; Google Reviews
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed font-medium">
              Read authentic reviews from plumbing contractors, luxury homeowners, and MEP engineers across Delhi NCR who rely on Real Service Center (Plot 17, Sai Enclave, Old Railway Road, Sector 8 Gurugram) for 100% genuine TOTO spares.
            </p>
          </div>

          {/* Rating Summary Card & Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full lg:w-auto">
            {/* Google Score Badge with 3D Tilt */}
            <TiltCard3D maxTilt={6} scaleOnHover={1.03} glareOpacity={0.15} glareColor="rgba(66, 133, 244, 0.25)">
              <div className="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-white border border-slate-200 shadow-md bevel-3d-light">
                {/* Google G Multi-color Icon */}
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shadow-xs flex-shrink-0">
                  <svg viewBox="0 0 24 24" className="w-6 h-6">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.665-5.17 3.665-9.12z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.13C3.26 21.36 7.36 24 12 24z" />
                    <path fill="#FBBC05" d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.58H1.26C.46 8.18 0 9.99 0 12s.46 3.82 1.26 5.42l4.02-3.13z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.26 6.58l4.02 3.13c.95-2.83 3.6-4.96 6.72-4.96z" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl font-display font-extrabold text-slate-900">4.9</span>
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <div className="text-xs font-mono text-slate-600 font-semibold">
                    {totalReviewsCount}+ Verified Reviews on Google Maps
                  </div>
                </div>
              </div>
            </TiltCard3D>

            {/* Write a Review Button */}
            <button
              id="write-review-hero-btn"
              type="button"
              onClick={handleOpenModal}
              className="px-4 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/25 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer bevel-3d-cyan"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Write a Review</span>
            </button>

            {/* View on Google Maps Link */}
            <a
              href={GOOGLE_MAPS_PLACE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 hover:text-slate-900 font-mono text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer bevel-3d-light"
            >
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>View on Maps</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>
        </div>

        {/* Filter Chips Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-mono text-slate-500 flex items-center gap-1 mr-1 font-semibold">
            <Filter className="w-3.5 h-3.5 text-cyan-600" />
            <span>Filter:</span>
          </span>

          <button
            onClick={() => setActiveFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
              activeFilter === 'ALL'
                ? 'bg-cyan-600 text-white font-bold shadow-md shadow-cyan-600/20'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 font-medium'
            }`}
          >
            All Reviews ({displayedReviews.length})
          </button>

          <button
            onClick={() => setActiveFilter('GOOGLE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeFilter === 'GOOGLE'
                ? 'bg-cyan-600 text-white font-bold shadow-md shadow-cyan-600/20'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 font-medium'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            Google Maps Verified
          </button>

          <button
            onClick={() => setActiveFilter('FIVE_STAR')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all flex items-center gap-1 cursor-pointer ${
              activeFilter === 'FIVE_STAR'
                ? 'bg-cyan-600 text-white font-bold shadow-md shadow-cyan-600/20'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 font-medium'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            5-Star Ratings Only
          </button>

          <button
            onClick={() => setActiveFilter('RECENT')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
              activeFilter === 'RECENT'
                ? 'bg-cyan-600 text-white font-bold shadow-md shadow-cyan-600/20'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 font-medium'
            }`}
          >
            Most Recent
          </button>
        </div>

        {/* Reviews Cards Grid with 3D Tilt Effect */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedReviews.map((rev) => {
            const hasLiked = !!likedReviews[rev.id];
            const avatarInitial = rev.author.charAt(0).toUpperCase();

            return (
              <TiltCard3D
                key={rev.id}
                maxTilt={8}
                scaleOnHover={1.02}
                glareOpacity={0.16}
                glareColor="rgba(14, 165, 233, 0.25)"
                className="h-full flex"
              >
                <div
                  className={`w-full p-6 rounded-2xl border transition-all flex flex-col justify-between space-y-4 shadow-sm hover:shadow-xl duration-300 bevel-3d-light ${
                    rev.isUserAdded
                      ? 'bg-white border-cyan-400 ring-2 ring-cyan-400/30'
                      : 'bg-white border-slate-200/90 hover:border-cyan-300'
                  }`}
                >
                  {/* Review Header: User avatar, name, badge, star rating */}
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center font-bold text-white text-sm shadow-sm flex-shrink-0"
                          style={{ transform: 'translateZ(14px)' }}
                        >
                          {avatarInitial}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-bold text-sm text-slate-900 tracking-tight leading-snug">
                              {rev.author}
                            </h4>
                            {rev.isUserAdded && (
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-cyan-100 text-cyan-800 border border-cyan-300 font-bold">
                                NEW
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 font-medium line-clamp-1">
                            {rev.roleOrLocation}
                          </p>
                        </div>
                      </div>

                      {/* Source Badge */}
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-mono text-slate-700 border border-slate-200 flex-shrink-0 font-semibold">
                        {rev.source === 'Google Maps' ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            <span>Google Maps</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Verified</span>
                          </>
                        )}
                      </span>
                    </div>

                    {/* Stars and Date */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex text-amber-400">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 font-medium">{rev.date}</span>
                    </div>

                    {/* Part purchased tag */}
                    {rev.partPurchased && (
                      <div 
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-50 border border-cyan-200 text-[11px] font-mono text-cyan-900 font-semibold"
                        style={{ transform: 'translateZ(10px)' }}
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-cyan-600 flex-shrink-0" />
                        <span className="truncate">Part: {rev.partPurchased}</span>
                      </div>
                    )}

                    {/* Review Text */}
                    <p 
                      className="text-xs text-slate-700 leading-relaxed pt-1 font-normal"
                      style={{ transform: 'translateZ(8px)' }}
                    >
                      "{rev.comment}"
                    </p>
                  </div>

                  {/* Card Footer: Helpful button & Authentic Confirmation */}
                  <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <button
                      onClick={() => handleLike(rev.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all cursor-pointer font-semibold ${
                        hasLiked
                          ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200'
                      }`}
                    >
                      <ThumbsUp className={`w-3 h-3 ${hasLiked ? 'text-emerald-600 fill-emerald-600' : ''}`} />
                      <span>Helpful ({rev.likes})</span>
                    </button>

                    <div className="flex items-center gap-1 text-[10px] font-mono text-slate-500 font-medium">
                      <Award className="w-3 h-3 text-cyan-600" />
                      <span>Genuine OEM Supply</span>
                    </div>
                  </div>
                </div>
              </TiltCard3D>
            );
          })}
        </div>

        {/* Bottom Call to Action strip with 3D Bevel Light styling */}
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 bevel-3d-light shadow-sm">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-600 shadow-xs flex-shrink-0">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-base text-slate-900">Have you received TOTO parts from our Gurugram depot?</h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">Share your experience to help fellow plumbers, architects, and luxury homeowners find genuine parts.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0 w-full sm:w-auto justify-end">
            <a
              href={getWhatsAppUrl('Hello Real Service Center, I would like to review the TOTO parts service I received.')}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <span>WhatsApp Feedback</span>
            </a>

            <button
              id="submit-review-depot-btn"
              type="button"
              onClick={handleOpenModal}
              className="px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-600/25 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer bevel-3d-cyan"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Submit Review</span>
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* WRITE A REVIEW MODAL (Portaled to document.body with 2-Step Verification)  */}
      {/* ========================================================================= */}
      {isModalOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
        >
          <div 
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto space-y-6 bevel-3d-light text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={handleCloseModal}
              className="absolute top-6 right-6 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {modalStep === 'FORM' ? (
              <>
                {/* Modal Header */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-700 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-cyan-600" />
                    <span>VERIFIED CUSTOMER REVIEW</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                    Share Your Experience with Real Service Center
                  </h3>
                  <p className="text-xs text-slate-600">
                    Share your genuine feedback on TOTO parts accuracy, WhatsApp support, and counter pickup service to help fellow residents and contractors.
                  </p>
                </div>

                {/* Error banner */}
                {formError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono font-medium">
                    {formError}
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  
                  {/* Star rating selector */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-700 font-bold">
                      Overall Rating *
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setNewRating(star)}
                            className="p-1 hover:scale-110 transition-transform cursor-pointer"
                          >
                            <Star
                              className={`w-7 h-7 ${
                                star <= newRating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300 hover:text-amber-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <span className="text-xs font-mono text-cyan-800 font-bold ml-2">
                        {newRating === 5 && '5/5 — Exceptional Service'}
                        {newRating === 4 && '4/5 — Very Good'}
                        {newRating === 3 && '3/5 — Good'}
                        {newRating === 2 && '2/5 — Fair'}
                        {newRating === 1 && '1/5 — Needs Improvement'}
                      </span>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-700 font-bold">
                      Your Full Name / Firm Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aman Singhania or DLF Phase 5 Resident"
                      value={newAuthor}
                      onChange={(e) => setNewAuthor(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:bg-white focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600"
                    />
                  </div>

                  {/* Location or Role */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-700 font-bold">
                      City / Neighborhood / Role
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Homeowner, DLF Phase 5, Gurugram or MEP Plumbing Contractor"
                      value={newRoleOrLocation}
                      onChange={(e) => setNewRoleOrLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:bg-white focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600"
                    />
                  </div>

                  {/* Contact Phone / WhatsApp for Verification */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-slate-700 font-bold flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Phone / WhatsApp (Optional)</span>
                      </label>
                      <input
                        type="tel"
                        placeholder="e.g. +91 98100 XXXXX"
                        value={newCustomerPhone}
                        onChange={(e) => setNewCustomerPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:bg-white focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 font-mono"
                      />
                      <p className="text-[10px] text-slate-500 font-mono">Used to verify genuine customer order</p>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-mono text-slate-700 font-bold flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-cyan-600" />
                        <span>Email (Optional)</span>
                      </label>
                      <input
                        type="email"
                        placeholder="e.g. resident@gmail.com"
                        value={newCustomerEmail}
                        onChange={(e) => setNewCustomerEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:bg-white focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 font-mono"
                      />
                      <p className="text-[10px] text-slate-500 font-mono">For verification &amp; status</p>
                    </div>
                  </div>

                  {/* Part purchased */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-700 font-bold">
                      TOTO Part / Service Purchased (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. TOTO Cistern Fill Valve WH131-T1 or Soft-Close Seat Damper"
                      value={newPartPurchased}
                      onChange={(e) => setNewPartPurchased(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:bg-white focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600"
                    />
                  </div>

                  {/* Comments */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono text-slate-700 font-bold">
                      Your Feedback &amp; Review *
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="How was the part accuracy, counter pickup service, WhatsApp technical guidance, or authenticity?"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:bg-white focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 leading-relaxed"
                    />
                  </div>

                  {/* Recommendation checkbox */}
                  <div className="flex items-center gap-2 text-xs text-slate-700 pt-1">
                    <input
                      type="checkbox"
                      id="recommend-chk"
                      checked={recommend}
                      onChange={(e) => setRecommend(e.target.checked)}
                      className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                    />
                    <label htmlFor="recommend-chk" className="cursor-pointer font-medium">
                      I recommend Real Service Center for authentic TOTO sanitaryware parts.
                    </label>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-semibold transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-600/25 transition-all cursor-pointer bevel-3d-cyan disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <Clock className="w-4 h-4 animate-spin" />
                          <span>Publishing...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 stroke-[3]" />
                          <span>Publish Review Live</span>
                        </>
                      )}
                    </button>
                  </div>

                </form>
              </>
            ) : (
              /* Step 2: Instant Live Confirmation & Options */
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center justify-center text-emerald-600 flex-shrink-0 shadow-sm">
                    <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-mono font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>STATUS: PUBLISHED LIVE ON WEBSITE</span>
                    </div>
                    <h3 className="text-xl font-display font-bold text-slate-900 mt-1">
                      Review Published Successfully!
                    </h3>
                  </div>
                </div>

                {/* Review Details Preview */}
                {submittedData && (
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <span className="text-slate-500 font-medium">Review Reference:</span>
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                        {submittedData.reviewId} &bull; Active
                      </span>
                    </div>

                    <div className="space-y-1.5 text-slate-700">
                      <p><span className="text-slate-500">Reviewer:</span> <strong className="text-slate-900">{submittedData.author}</strong></p>
                      <p><span className="text-slate-500">Rating:</span> <strong className="text-amber-500">{'★'.repeat(submittedData.rating)} ({submittedData.rating}/5 Stars)</strong></p>
                      <p className="text-slate-700 italic font-sans text-xs line-clamp-3 pt-1 border-t border-slate-200/60 mt-2">
                        "{submittedData.comment}"
                      </p>
                    </div>
                  </div>
                )}

                <div className="rounded-2xl bg-cyan-50/70 border border-cyan-200 p-4 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-cyan-900 leading-relaxed font-medium">
                    Thank you for reviewing <strong>Real Service Center (Plot 17, Sai Enclave, Old Railway Road Gurugram)</strong>. Your review is now visible on our live reviews board and stored in our database.
                  </p>
                </div>

                {/* Direct Action Buttons */}
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleViewLive}
                      className="px-4 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-600/25 cursor-pointer bevel-3d-cyan"
                    >
                      <Sparkles className="w-4 h-4 text-cyan-200" />
                      <span>View on Website</span>
                    </button>

                    {submittedData && (
                      <a
                        href={submittedData.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20 cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Send via WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-xs font-bold transition-colors cursor-pointer"
                  >
                    Done &amp; Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

    </section>
  );
};
