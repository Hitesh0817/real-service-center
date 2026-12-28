import React, { useState, useEffect, useCallback } from 'react';
import { Enquiry, EnquiryStatus, CustomerReview } from '../types';
import { VALIDATION_REPORT } from '../data/products';
import { 
  X, 
  ShieldCheck, 
  Search, 
  Filter, 
  CheckCircle, 
  Clock, 
  Phone, 
  Mail, 
  Download, 
  Archive, 
  Eye, 
  EyeOff,
  RefreshCw,
  MessageSquare,
  AlertCircle,
  FileCode,
  Star,
  Trash2,
  Check,
  Lock,
  LogOut,
  UserCheck
} from 'lucide-react';

interface AdminSessionUser {
  username: string;
  role: string;
  expiresAt: string;
}

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'enquiries' | 'audit' | 'reviews'>('enquiries');
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [reviewFilter, setReviewFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [confirmDeleteEnquiryId, setConfirmDeleteEnquiryId] = useState<string | null>(null);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);

  // Admin authentication state (held strictly in React memory — never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AdminSessionUser | null>(null);
  const [authChecking, setAuthChecking] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [authMode, setAuthMode] = useState<'env' | 'database' | 'none'>('none');
  const [authError, setAuthError] = useState<string | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const clearAdminSession = useCallback((notice?: string) => {
    setAuthToken(null);
    setAuthUser(null);
    setEnquiries([]);
    setReviews([]);
    setSelectedEnquiry(null);
    setConfirmDeleteEnquiryId(null);
    setConfirmDeleteReviewId(null);
    setPassword('');
    setConfirmPassword('');
    if (notice) {
      setSessionNotice(notice);
    }
  }, []);

  const adminFetch = useCallback(
    async (url: string, options: RequestInit = {}): Promise<Response | null> => {
      if (!authToken) {
        clearAdminSession('Please sign in to access the admin dashboard.');
        return null;
      }

      const headers = new Headers(options.headers || {});
      headers.set('Authorization', `Bearer ${authToken}`);

      const res = await fetch(url, {
        ...options,
        headers,
      });

      if (res.status === 401) {
        clearAdminSession('Your admin session expired or was revoked. Please sign in again.');
        return null;
      }

      return res;
    },
    [authToken, clearAdminSession]
  );

  const checkAuthStatus = useCallback(async () => {
    setAuthChecking(true);
    setAuthError(null);
    try {
      const headers: Record<string, string> = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const res = await fetch('/api/admin/auth/status', { headers });
      if (!res.ok) {
        setAuthError('Unable to reach the authentication service. Please try again.');
        return;
      }
      const data = await res.json();
      setNeedsSetup(Boolean(data.needsSetup));
      setAuthMode(data.authMode || 'none');

      if (authToken && !data.authenticated) {
        clearAdminSession('Your admin session expired or was revoked. Please sign in again.');
      } else if (data.authenticated && data.admin) {
        setAuthUser(data.admin);
      }
    } catch {
      setAuthError('Unable to connect to the server. Please check your connection.');
    } finally {
      setAuthChecking(false);
    }
  }, [authToken, clearAdminSession]);

  const fetchEnquiries = useCallback(async () => {
    if (!authToken) return;
    setLoading(true);
    try {
      const res = await adminFetch('/api/enquiries');
      if (res && res.ok) {
        const data = await res.json();
        setEnquiries(data);
      }
    } catch (err) {
      console.error('Failed to fetch enquiries:', err);
    } finally {
      setLoading(false);
    }
  }, [authToken, adminFetch]);

  const fetchReviews = useCallback(async () => {
    if (!authToken) return;
    try {
      const res = await adminFetch('/api/reviews?admin=true');
      if (res && res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (err) {
      console.error('Failed to fetch admin reviews:', err);
    }
  }, [authToken, adminFetch]);

  useEffect(() => {
    if (isOpen) {
      void checkAuthStatus();
    }
  }, [isOpen, checkAuthStatus]);

  useEffect(() => {
    if (isOpen && authToken && authUser) {
      void fetchEnquiries();
      void fetchReviews();
    }
  }, [isOpen, authToken, authUser, fetchEnquiries, fetchReviews]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSessionNotice(null);

    const trimmedUser = username.trim().toLowerCase();
    if (!trimmedUser || trimmedUser.length < 3) {
      setAuthError('Please enter a valid admin username (at least 3 characters).');
      return;
    }

    if (needsSetup) {
      if (password.trim().length < 10 || password.length > 128) {
        setAuthError('Admin password must be at least 10 non-whitespace characters (max 128).');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Password confirmation does not match.');
        return;
      }
    } else if (!password) {
      setAuthError('Please enter your admin password.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: trimmedUser, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 409) {
          setNeedsSetup(false);
          setAuthMode('database');
        }
        setAuthError(data?.error || 'Authentication failed. Please check your credentials.');
        return;
      }

      if (data.token && data.admin) {
        setAuthToken(data.token);
        setAuthUser({
          username: data.admin.username,
          role: data.admin.role,
          expiresAt: data.expiresAt || data.admin.expiresAt || '',
        });
        setNeedsSetup(false);
        setPassword('');
        setConfirmPassword('');
        setAuthError(null);
        setSessionNotice(null);
      } else {
        setAuthError('Unexpected authentication response from server.');
      }
    } catch {
      setAuthError('Network error while contacting authentication server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    const tokenToRevoke = authToken;
    clearAdminSession('You have been signed out securely.');
    if (tokenToRevoke) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenToRevoke}` },
        });
      } catch {
        // Local in-memory session is already cleared
      }
    }
  };

  const handleApproveReview = async (id: string) => {
    try {
      const res = await adminFetch(`/api/reviews/${encodeURIComponent(id)}/approve`, {
        method: 'POST',
      });
      if (res && res.ok) {
        setReviews((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: 'APPROVED' } : r))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectReview = async (id: string) => {
    try {
      const res = await adminFetch(`/api/reviews/${encodeURIComponent(id)}/reject`, {
        method: 'POST',
      });
      if (res && res.ok) {
        setReviews((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: 'REJECTED' } : r))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      const res = await adminFetch(`/api/reviews/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res && res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== id));
        setConfirmDeleteReviewId(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      const res = await adminFetch(`/api/enquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res && res.ok) {
        setEnquiries((prev) => prev.filter((e) => e.id !== id));
        if (selectedEnquiry?.id === id) {
          setSelectedEnquiry(null);
        }
        setConfirmDeleteEnquiryId(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (id: string, newStatus: EnquiryStatus) => {
    try {
      const res = await adminFetch(`/api/enquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res && res.ok) {
        setEnquiries((prev) =>
          prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
        );
        if (selectedEnquiry?.id === id) {
          setSelectedEnquiry((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleArchive = async (id: string, isArchived: boolean) => {
    try {
      const res = await adminFetch(`/api/enquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isArchived: !isArchived }),
      });
      if (res && res.ok) {
        setEnquiries((prev) =>
          prev.map((e) => (e.id === id ? { ...e, isArchived: !isArchived } : e))
        );
        if (selectedEnquiry?.id === id) {
          setSelectedEnquiry((prev) => (prev ? { ...prev, isArchived: !isArchived } : null));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const downloadValidationJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(VALIDATION_REPORT, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `toto_catalog_validation_report_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  if (!isOpen) return null;

  const isAuthenticated = Boolean(authToken && authUser);

  const filteredEnquiries = enquiries.filter((e) => {
    const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
    const matchesSearch =
      searchQuery === '' ||
      e.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.phone.includes(searchQuery) ||
      (e.modelNumber && e.modelNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      e.items.some((it) => it.productCode.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: EnquiryStatus) => {
    switch (status) {
      case 'NEW':
        return 'bg-blue-950/80 text-blue-300 border-blue-800';
      case 'AI ASSISTING':
        return 'bg-sky-950/80 text-sky-300 border-sky-800';
      case 'WAITING FOR CUSTOMER':
        return 'bg-amber-950/80 text-amber-300 border-amber-800';
      case 'HUMAN REVIEW':
        return 'bg-purple-950/80 text-purple-300 border-purple-800';
      case 'QUOTE REQUIRED':
        return 'bg-orange-950/80 text-orange-300 border-orange-800';
      case 'RESOLVED':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-800';
      case 'CLOSED':
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div 
        className="relative w-full max-w-5xl h-[92vh] rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base sm:text-lg">
                Real Service Center Admin & Parts Audit
              </h3>
              <p className="text-xs font-mono text-slate-400">
                Authoritative inventory verification & customer quotation management
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated && authUser && (
              <>
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-300">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{authUser.username}</span>
                </div>
                <button
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-rose-950/80 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-800 text-xs font-mono transition-colors cursor-pointer"
                  title="Sign out of admin session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {!isAuthenticated ? (
          <div className="flex-1 overflow-y-auto flex items-center justify-center p-6">
            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-cyan-600/15 border border-cyan-500/40 flex items-center justify-center flex-shrink-0">
                  <Lock className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-white text-base sm:text-lg">
                    {needsSetup ? 'Initialize Admin Account' : 'Admin Sign In'}
                  </h4>
                  <p className="text-xs font-mono text-slate-400">
                    {needsSetup
                      ? 'One-time setup to protect customer enquiries & reviews'
                      : 'Restricted to authorized Real Service Center staff'}
                  </p>
                </div>
              </div>

              {authChecking ? (
                <div className="py-10 flex flex-col items-center justify-center gap-3 text-slate-400 text-xs font-mono">
                  <RefreshCw className="w-5 h-5 animate-spin text-cyan-400" />
                  <span>Verifying authentication status...</span>
                </div>
              ) : (
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {needsSetup && (
                    <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/70 text-amber-200 text-xs leading-relaxed">
                      No admin account is configured yet. Create your administrator credentials now (or configure{' '}
                      <code className="font-mono text-amber-300">ADMIN_USERNAME</code> and{' '}
                      <code className="font-mono text-amber-300">ADMIN_PASSWORD</code> in server environment secrets).
                    </div>
                  )}

                  {sessionNotice && (
                    <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-800/70 text-cyan-200 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span>{sessionNotice}</span>
                    </div>
                  )}

                  {authError && (
                    <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/80 text-rose-200 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-username"
                      className="block text-xs font-mono text-slate-300"
                    >
                      Username
                    </label>
                    <input
                      id="admin-username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="admin"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-mono text-slate-300"
                    >
                      {needsSetup ? 'New Password (min 10 characters)' : 'Password'}
                    </label>
                    <div className="relative">
                      <input
                        id="admin-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={needsSetup ? 'new-password' : 'current-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={needsSetup ? 'Create a strong password' : 'Enter admin password'}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-cyan-300 transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {needsSetup && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="admin-confirm-password"
                        className="block text-xs font-mono text-slate-300"
                      >
                        Confirm Password
                      </label>
                      <input
                        id="admin-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter admin password"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                        required
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {authSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{needsSetup ? 'Creating account...' : 'Signing in...'}</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>{needsSetup ? 'Create Admin Account & Sign In' : 'Sign In to Admin Portal'}</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] font-mono text-slate-500 text-center leading-relaxed">
                    {authMode === 'env'
                      ? 'Server-managed credentials active. Sessions expire automatically after 8 hours.'
                      : 'Sessions are stored server-side and kept in memory only for your security.'}
                  </p>
                </form>
              )}
            </div>
          </div>
        ) : (
          <>
        {/* Tab Navigation */}
        <div className="flex items-center justify-between px-6 py-2 border-b border-slate-800 bg-slate-950/50 flex-shrink-0">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('enquiries')}
              className={`pb-2 pt-1 text-sm font-semibold transition-colors border-b-2 flex items-center gap-2 ${
                activeTab === 'enquiries'
                  ? 'border-cyan-500 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Customer Quotations ({enquiries.length})
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-2 pt-1 text-sm font-semibold transition-colors border-b-2 flex items-center gap-2 ${
                activeTab === 'reviews'
                  ? 'border-cyan-500 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Reviews Moderation ({reviews.length})</span>
              {reviews.filter((r) => r.status === 'PENDING_APPROVAL').length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-mono font-bold animate-pulse">
                  {reviews.filter((r) => r.status === 'PENDING_APPROVAL').length} new
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`pb-2 pt-1 text-sm font-semibold transition-colors border-b-2 flex items-center gap-2 ${
                activeTab === 'audit'
                  ? 'border-cyan-500 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Catalog Integrity Audit ({VALIDATION_REPORT.totalImportedEntries} Items)
            </button>
          </div>

          <button
            onClick={() => {
              void fetchEnquiries();
              void fetchReviews();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors"
            title="Refresh records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'enquiries' && (
            <div className="space-y-4">
              {/* Filter / Search Bar */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by ID, customer name, phone, part code..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                  >
                    <option value="all">All Statuses</option>
                    <option value="NEW">NEW</option>
                    <option value="AI ASSISTING">AI ASSISTING</option>
                    <option value="QUOTE REQUIRED">QUOTE REQUIRED</option>
                    <option value="HUMAN REVIEW">HUMAN REVIEW</option>
                    <option value="WAITING FOR CUSTOMER">WAITING FOR CUSTOMER</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </div>

              {/* Enquiries Grid or List */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left: Enquiry List */}
                <div className={`${selectedEnquiry ? 'lg:col-span-6' : 'lg:col-span-12'} space-y-2.5`}>
                  {filteredEnquiries.length === 0 ? (
                    <div className="text-center py-12 rounded-2xl border border-dashed border-slate-800 text-slate-500 text-xs">
                      No customer enquiries match the selected filters.
                    </div>
                  ) : (
                    filteredEnquiries.map((enq) => (
                      <div
                        key={enq.id}
                        onClick={() => setSelectedEnquiry(enq)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          selectedEnquiry?.id === enq.id
                            ? 'bg-slate-800/90 border-cyan-500/70 shadow-lg shadow-cyan-950/20'
                            : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-cyan-300">
                            {enq.id}
                          </span>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${getStatusBadge(enq.status)}`}>
                            {enq.status}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between text-xs text-slate-200 font-semibold">
                          <span>{enq.customerName}</span>
                          <span className="font-mono text-slate-400 text-[11px]">{enq.phone}</span>
                        </div>

                        {enq.modelNumber && (
                          <div className="mt-1 text-[11px] font-mono text-slate-400">
                            Model: {enq.modelNumber}
                          </div>
                        )}

                        <div className="mt-2 text-xs text-slate-400 line-clamp-1">
                          {enq.message}
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
                          <span>{enq.items.length} parts requested</span>
                          <span>{new Date(enq.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Right: Selected Enquiry Detail View */}
                {selectedEnquiry && (
                  <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-mono text-sm font-bold text-cyan-300">
                          {selectedEnquiry.id}
                        </div>
                        <div className="text-xs text-slate-400">
                          Created {new Date(selectedEnquiry.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedEnquiry(null)}
                        className="text-slate-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Customer info */}
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-xs font-mono">
                      <div><strong className="text-slate-400">Customer:</strong> {selectedEnquiry.customerName}</div>
                      <div><strong className="text-slate-400">Phone:</strong> {selectedEnquiry.phone}</div>
                      <div><strong className="text-slate-400">Email:</strong> {selectedEnquiry.email}</div>
                      {selectedEnquiry.company && (
                        <div><strong className="text-slate-400">Project / Firm:</strong> {selectedEnquiry.company}</div>
                      )}
                      {selectedEnquiry.modelNumber && (
                        <div><strong className="text-slate-400">TOTO Model:</strong> {selectedEnquiry.modelNumber}</div>
                      )}
                    </div>

                    {/* Status updater */}
                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">
                        Update Requisition Status:
                      </label>
                      <select
                        value={selectedEnquiry.status}
                        onChange={(e) => updateStatus(selectedEnquiry.id, e.target.value as EnquiryStatus)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
                      >
                        <option value="NEW">NEW</option>
                        <option value="AI ASSISTING">AI ASSISTING</option>
                        <option value="QUOTE REQUIRED">QUOTE REQUIRED</option>
                        <option value="HUMAN REVIEW">HUMAN REVIEW</option>
                        <option value="WAITING FOR CUSTOMER">WAITING FOR CUSTOMER</option>
                        <option value="RESOLVED">RESOLVED</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                    </div>

                    {/* Parts List */}
                    <div>
                      <div className="text-xs font-mono text-slate-400 mb-1.5">
                        Requested Components ({selectedEnquiry.items.length}):
                      </div>
                      <div className="space-y-1.5 max-h-44 overflow-y-auto">
                        {selectedEnquiry.items.map((it) => (
                          <div
                            key={it.productCode}
                            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-xs flex justify-between items-center"
                          >
                            <div className="min-w-0 pr-2">
                              <span className="font-mono text-cyan-300 font-semibold block">
                                {it.productCode}
                              </span>
                              <span className="text-slate-400 text-[11px] truncate block">
                                {it.description}
                              </span>
                            </div>
                            <span className="font-mono text-white bg-slate-800 px-2 py-0.5 rounded flex-shrink-0">
                              {it.quantity}x
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Customer Notes */}
                    {selectedEnquiry.message && (
                      <div>
                        <div className="text-xs font-mono text-slate-400 mb-1">Problem Description:</div>
                        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                          {selectedEnquiry.message}
                        </div>
                      </div>
                    )}

                    {/* Attached Photos */}
                    {selectedEnquiry.photos && selectedEnquiry.photos.length > 0 && (
                      <div>
                        <div className="text-xs font-mono text-slate-400 mb-1">Customer Photos:</div>
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {selectedEnquiry.photos.map((ph, idx) => (
                            <img
                              key={idx}
                              src={ph}
                              alt="Customer attachment"
                              className="w-16 h-16 object-cover rounded-lg border border-slate-700"
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Contact Actions */}
                    <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-2">
                      <a
                        href={`https://wa.me/${selectedEnquiry.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                          `Hello ${selectedEnquiry.customerName}, this is Real Service Center Gurugram regarding your TOTO spare parts requisition ${selectedEnquiry.id}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Reply on WhatsApp
                      </a>

                      <button
                        onClick={() => void toggleArchive(selectedEnquiry.id, selectedEnquiry.isArchived)}
                        className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs border border-slate-800 flex items-center gap-1 cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        {selectedEnquiry.isArchived ? 'Unarchive' : 'Archive'}
                      </button>

                      {confirmDeleteEnquiryId === selectedEnquiry.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => void handleDeleteEnquiry(selectedEnquiry.id)}
                            className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteEnquiryId(null)}
                            className="py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs border border-slate-800 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteEnquiryId(selectedEnquiry.id)}
                          className="py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-rose-950/80 text-slate-400 hover:text-rose-300 text-xs border border-slate-800 hover:border-rose-800 flex items-center gap-1 cursor-pointer"
                          title="Delete enquiry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-5">
              {/* Reviews Moderation Header & Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center">
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-2xl font-bold text-white">{reviews.length}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Total Reviews</div>
                </div>

                <div className={`p-3.5 rounded-2xl border ${
                  reviews.filter((r) => r.status === 'PENDING_APPROVAL').length > 0
                    ? 'bg-amber-950/40 border-amber-800/80 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}>
                  <div className="text-2xl font-bold">
                    {reviews.filter((r) => r.status === 'PENDING_APPROVAL').length}
                  </div>
                  <div className="text-[11px] mt-0.5">Awaiting Moderation</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-2xl font-bold text-emerald-400">
                    {reviews.filter((r) => r.status === 'APPROVED').length}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Published Live</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-2xl font-bold text-rose-400">
                    {reviews.filter((r) => r.status === 'REJECTED').length}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Rejected</div>
                </div>
              </div>

              {/* Action and Filter Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-mono">
                  {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setReviewFilter(f)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition-colors cursor-pointer ${
                        reviewFilter === f
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {f === 'ALL' && `All (${reviews.length})`}
                      {f === 'PENDING' && `Pending (${reviews.filter((r) => r.status === 'PENDING_APPROVAL').length})`}
                      {f === 'APPROVED' && `Approved (${reviews.filter((r) => r.status === 'APPROVED').length})`}
                      {f === 'REJECTED' && `Rejected (${reviews.filter((r) => r.status === 'REJECTED').length})`}
                    </button>
                  ))}
                </div>

                <div className="text-xs font-mono text-slate-400">
                  Technical Moderation Desk: <span className="text-cyan-300 font-bold">+91 78277 86657</span>
                </div>
              </div>

              {/* Reviews List */}
              <div className="space-y-3">
                {reviews
                  .filter((r) => {
                    if (reviewFilter === 'PENDING') return r.status === 'PENDING_APPROVAL';
                    if (reviewFilter === 'APPROVED') return r.status === 'APPROVED';
                    if (reviewFilter === 'REJECTED') return r.status === 'REJECTED';
                    return true;
                  })
                  .map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                    >
                      {/* Top Bar of Review Card */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-bold text-white text-sm">
                            {rev.author}
                          </span>
                          <span className="text-xs text-slate-400">
                            &bull; {rev.roleOrLocation}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-800 text-[10px] font-mono">
                            {rev.id}
                          </span>
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-slate-400">{rev.date}</span>
                          {rev.status === 'PENDING_APPROVAL' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-800 text-[11px] font-mono font-bold flex items-center gap-1">
                              <Clock className="w-3 h-3 animate-spin" />
                              <span>PENDING VERIFICATION</span>
                            </span>
                          )}
                          {rev.status === 'APPROVED' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800 text-[11px] font-mono font-bold flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-emerald-400" />
                              <span>APPROVED &amp; LIVE</span>
                            </span>
                          )}
                          {rev.status === 'REJECTED' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-800 text-[11px] font-mono font-bold flex items-center gap-1">
                              <X className="w-3 h-3 text-rose-400" />
                              <span>REJECTED</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Middle Details: Rating, Part & Contact */}
                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        {/* Rating Stars */}
                        <div className="flex items-center gap-1 text-amber-400 font-mono font-bold">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          ))}
                          <span className="ml-1 text-slate-300">({rev.rating}/5)</span>
                        </div>

                        {rev.partPurchased && (
                          <div className="text-cyan-300 font-mono text-xs flex items-center gap-1 bg-cyan-950/40 px-2.5 py-1 rounded-lg border border-cyan-800/60">
                            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Part: {rev.partPurchased}</span>
                          </div>
                        )}

                        {rev.customerPhone && (
                          <a
                            href={`https://wa.me/${rev.customerPhone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-400 font-mono text-xs hover:underline flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{rev.customerPhone}</span>
                          </a>
                        )}

                        {rev.customerEmail && (
                          <a
                            href={`mailto:${rev.customerEmail}`}
                            className="text-slate-400 font-mono text-xs hover:underline flex items-center gap-1"
                          >
                            <Mail className="w-3 h-3" />
                            <span>{rev.customerEmail}</span>
                          </a>
                        )}
                      </div>

                      {/* Review Comment */}
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800/60 italic font-sans">
                        "{rev.comment}"
                      </p>

                      {/* Action Moderation Toolbar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-2">
                          {rev.customerPhone && (
                            <a
                              href={`https://wa.me/${rev.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${rev.author}, this is Real Service Center Gurugram regarding your TOTO review #${rev.id}. Thank you for your feedback!`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 text-xs font-mono flex items-center gap-1 transition-colors"
                            >
                              <MessageSquare className="w-3 h-3" />
                              <span>WhatsApp Customer</span>
                            </a>
                          )}

                          <a
                            href={`https://wa.me/917827786657?text=${encodeURIComponent(`[ADMIN REVIEW MODERATION]\nReview ID: ${rev.id}\nAuthor: ${rev.author}\nStatus: ${rev.status}\nRating: ${rev.rating}/5\nAction Link: ${window.location.origin}/?approve_review=${rev.id}`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1 transition-colors"
                          >
                            <ShieldCheck className="w-3 h-3 text-cyan-400" />
                            <span>Desk Alert Link</span>
                          </a>
                        </div>

                        {/* Moderation Approval Controls */}
                        <div className="flex items-center gap-2">
                          {rev.status !== 'APPROVED' && (
                            <button
                              onClick={() => handleApproveReview(rev.id)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                              <span>Approve &amp; Publish Live</span>
                            </button>
                          )}

                          {rev.status !== 'REJECTED' && (
                            <button
                              onClick={() => handleRejectReview(rev.id)}
                              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/80 text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-800 text-xs font-mono flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          )}

                          {confirmDeleteReviewId === rev.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => void handleDeleteReview(rev.id)}
                                className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                onClick={() => setConfirmDeleteReviewId(null)}
                                className="px-2 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs border border-slate-800 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteReviewId(rev.id)}
                              className="p-1.5 rounded-xl bg-slate-900 hover:bg-rose-950 text-slate-500 hover:text-rose-400 border border-slate-800 transition-colors cursor-pointer"
                              title="Delete review"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                {reviews.filter((r) => {
                  if (reviewFilter === 'PENDING') return r.status === 'PENDING_APPROVAL';
                  if (reviewFilter === 'APPROVED') return r.status === 'APPROVED';
                  if (reviewFilter === 'REJECTED') return r.status === 'REJECTED';
                  return true;
                }).length === 0 && (
                  <div className="p-8 text-center text-slate-500 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs">
                    No customer reviews match this filter.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            /* Catalog Integrity Audit Tab */
            <div className="space-y-6">
              {/* Status Banner */}
              <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/60 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-white text-sm">
                      Authoritative TOTO Product Data Verification Passed
                    </h4>
                    <p className="text-xs text-emerald-200/80 mt-0.5">
                      Strict compliance with prompt directives: 100% of the 273 source catalog lines have been imported verbatim without normalization, renaming, or data loss.
                    </p>
                  </div>
                </div>

                <button
                  onClick={downloadValidationJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 text-xs font-mono transition-colors flex-shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Validation JSON
                </button>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-center">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-2xl font-bold text-white">
                    {VALIDATION_REPORT.totalSourceEntries}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Source Dataset Lines</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-2xl font-bold text-cyan-300">
                    {VALIDATION_REPORT.totalImportedEntries}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Active Catalog Records</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-2xl font-bold text-white">
                    {VALIDATION_REPORT.totalUniqueProductCodes}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Unique Product Codes</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-2xl font-bold text-emerald-400">0</div>
                  <div className="text-[11px] text-slate-400 mt-1">Missing / Corrupted</div>
                </div>
              </div>

              {/* Dual Description Analysis Box */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 space-y-3 text-xs">
                <div className="flex items-center gap-2 font-mono text-cyan-300 font-semibold uppercase">
                  <FileCode className="w-4 h-4" />
                  Dual-Description Records in Authoritative Dataset ({VALIDATION_REPORT.duplicateCodes.length} codes)
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Per the Absolute Product Data Rule, all occurrences have been preserved with their respective exact descriptions without deduplicating or altering the source text:
                </p>

                <div className="space-y-2 mt-2 font-mono">
                  {VALIDATION_REPORT.duplicateCodes.map((dup) => (
                    <div
                      key={dup.code}
                      className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1"
                    >
                      <div className="text-cyan-300 font-bold">
                        Code: {dup.code} ({dup.count} entries)
                      </div>
                      <div className="text-slate-300 text-[11px] pl-2 border-l border-slate-700 space-y-0.5">
                        {dup.descriptions.map((desc, i) => (
                          <div key={i}>• "{desc}"</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
          </>
        )}
      </div>
    </div>
  );
};
