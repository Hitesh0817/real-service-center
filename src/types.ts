export interface Product {
  productName: string; // EXACT PRODUCT CODE
  productCode: string; // EXACT PRODUCT CODE
  description: string; // EXACT SUPPLIED DESCRIPTION
  category: ProductCategory;
  slug: string;
  image: string;
  materialType?: 'ceramic' | 'brass' | 'polymer' | 'pcb' | 'stainless' | 'rubber';
}

export type ProductCategory =
  | 'Flush Valves'
  | 'Inlet/Fill Valves'
  | 'Valves'
  | 'Cartridges'
  | 'Diverters'
  | 'Hinges'
  | 'Soft Close Components'
  | 'Seats & Covers'
  | 'Washlet Components'
  | 'Sensors'
  | 'Controllers'
  | 'Solenoid Valves'
  | 'Nozzles'
  | 'Pumps'
  | 'Water Heater Components'
  | 'Deodorizer Components'
  | 'Remote Controllers'
  | 'Toilet Components'
  | 'Faucet Components'
  | 'Shower Components'
  | 'Mounting/Fixing Components'
  | 'Hardware & Fasteners'
  | 'Drainage Components'
  | 'Other TOTO Spare Parts'
  | 'Details to be updated';

export interface EnquiryItem {
  productCode: string;
  productName?: string;
  description: string;
  category: string;
  quantity: number;
  notes?: string;
}


export type EnquiryStatus =
  | 'NEW'
  | 'AI ASSISTING'
  | 'WAITING FOR CUSTOMER'
  | 'HUMAN REVIEW'
  | 'QUOTE REQUIRED'
  | 'QUOTED'
  | 'DISPATCHED'
  | 'RESOLVED'
  | 'CLOSED';

export interface Enquiry {
  id: string; // e.g. RSC-2026-0001
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  company?: string;
  items: EnquiryItem[];
  status: EnquiryStatus;
  message: string;
  photos?: string[];
  aiSummary?: string;
  isArchived: boolean;
  modelNumber?: string;
}

export interface QuickAction {
  id: string;
  label: string;
  icon?: 'quote' | 'location' | 'tool' | 'whatsapp' | 'phone' | 'copy' | 'catalog' | 'model';
  actionType: 'create_quote' | 'check_depot' | 'check_compatibility' | 'open_product' | 'book_technician' | 'send_whatsapp' | 'apply_filter';
  payload?: any;
}

export interface QuoteEstimateItem {
  productCode: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface QuoteEstimate {
  quoteId: string;
  date: string;
  validUntil: string;
  items: QuoteEstimateItem[];
  subtotal: number;
  totalAmount: number;
  pickupTerms: string;
  collectionLocation: string;
}

export interface ModelCompatibilityResult {
  modelNumber: string;
  modelName: string;
  series: string;
  type: string;
  description: string;
  compatibleParts: {
    category: string;
    productCode: string;
    description: string;
    recommendedNotes: string;
  }[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  suggestedProducts?: Product[];
  photoUrl?: string;
  quickActions?: QuickAction[];
  quoteEstimate?: QuoteEstimate;
  compatibilityInfo?: ModelCompatibilityResult;
  requiresEscalation?: boolean;
  escalationData?: {
    enquiryId: string;
    customerName?: string;
    phone?: string;
    email?: string;
    productCode?: string;
    model?: string;
    issue?: string;
    whatsappMessage: string;
    emailSubject: string;
    emailBody: string;
  };
}

export interface CatalogValidationReport {
  totalSourceEntries: number;
  totalImportedEntries: number;
  totalUniqueProductCodes: number;
  duplicateCodes: { code: string; count: number; descriptions: string[] }[];
  missingDescriptions: string[];
  missingImages: string[];
  malformedCodes: string[];
  productsWithoutCategories: string[];
  productsWithoutProductPages: string[];
  isValid: boolean;
}

export type ReviewStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';

export interface CustomerReview {
  id: string;
  author: string;
  roleOrLocation: string;
  rating: number;
  date: string;
  source: 'Google Maps' | 'Verified Client';
  partPurchased?: string;
  comment: string;
  likes: number;
  isUserAdded?: boolean;
  status: ReviewStatus;
  createdAt?: string;
  approvedAt?: string;
  customerPhone?: string;
  customerEmail?: string;
}
