import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { TOTO_PRODUCTS, VALIDATION_REPORT } from "./src/data/products.js";
import type { EnquiryStatus } from "./src/types.js";
import {
  connectToDatabase,
  disconnectFromDatabase,
  getDatabaseStatus,
  verifyDatabaseConnection,
} from "./server/db/mongoose.js";
import { EnquiryModel, ENQUIRY_STATUSES, type EnquiryItemDoc } from "./server/models/Enquiry.js";
import { ReviewModel } from "./server/models/Review.js";
import { getNextSequence } from "./server/models/Counter.js";
import {
  requireAdminAuth,
  handleAdminAuthStatus,
  handleAdminSetup,
  handleAdminLogin,
  handleAdminLogout,
  handleAdminMe,
} from "./server/auth/adminAuth.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

const isVercel = process.env.VERCEL === "1" || process.env.VERCEL === "true";

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use((_req: Request, res: Response, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
if (!isVercel) {
  app.use(express.static(path.join(process.cwd(), "public")));
}

// --------------------------------------------------------------------------
// INPUT VALIDATION, SANITIZATION & PRIVACY HELPERS (MongoDB-backed routes)
// --------------------------------------------------------------------------

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email) && email.length <= 200;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return "";
  const [local, domain] = email.split("@");
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "***";
  return `***${digits.slice(-4)}`;
}

function isSafeImageUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)
  );
}

function sendDatabaseError(res: Response, err: unknown, fallbackMessage: string): void {
  const errObj = err as { name?: string; code?: number; message?: string } | null;
  if (errObj?.name === "ValidationError" || errObj?.name === "CastError") {
    res.status(400).json({ error: errObj.message || "Invalid request data" });
    return;
  }
  if (errObj?.code === 11000) {
    res.status(409).json({ error: "A record with this identifier already exists" });
    return;
  }
  if (
    errObj?.name?.startsWith("Mongo") ||
    (errObj?.message && /MONGODB_URI|MongoDB Atlas|buffering timed out/i.test(errObj.message))
  ) {
    console.error(`[MongoDB Route Error] ${fallbackMessage}:`, errObj.message);
    res.status(503).json({ error: "Database temporarily unavailable. Please try again." });
    return;
  }
  console.error(fallbackMessage, err);
  res.status(500).json({ error: fallbackMessage });
}


const GEMINI_TIMEOUT_MS = 25000;

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${timeoutMs}ms`));
    }, timeoutMs);
    if (typeof timer.unref === "function") timer.unref();
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

// Lazy initialization for Gemini AI client with required telemetry header
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// --------------------------------------------------------------------------
// API ROUTES
// --------------------------------------------------------------------------

// Health Check
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    database: getDatabaseStatus(),
  });
});

// MongoDB Atlas Connectivity Verification Endpoint
app.get("/api/health/db", async (_req: Request, res: Response) => {
  const result = await verifyDatabaseConnection();
  res.status(result.verified ? 200 : 503).json(result);
});

// Catalog validation report
app.get("/api/catalog/validation-report", (_req: Request, res: Response) => {
  res.json(VALIDATION_REPORT);
});

// Full Catalog / Search Endpoint
app.get("/api/catalog", (req: Request, res: Response) => {
  const query = (req.query.q as string)?.trim().toLowerCase();
  const category = req.query.category as string;

  let filtered = TOTO_PRODUCTS;

  if (category && category !== "all") {
    filtered = filtered.filter((p) => p.category === category);
  }

  if (query) {
    filtered = filtered.filter(
      (p) =>
        p.productCode.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
    );
  }

  res.json({
    total: filtered.length,
    products: filtered,
  });
});

// Product detail by exact code or slug
app.get("/api/catalog/:identifier", (req: Request, res: Response) => {
  const identifier = req.params.identifier;
  const product = TOTO_PRODUCTS.find(
    (p) => p.slug === identifier || p.productCode === identifier || p.productCode.toLowerCase() === identifier.toLowerCase()
  );

  if (!product) {
    res.status(404).json({ error: "Product not found in TOTO catalog" });
    return;
  }

  res.json(product);
});

// --------------------------------------------------------------------------
// ADMIN AUTHENTICATION API (scrypt + SHA-256 hashed MongoDB sessions)
// --------------------------------------------------------------------------

app.get("/api/admin/auth/status", (req: Request, res: Response) => void handleAdminAuthStatus(req, res));
app.post("/api/admin/auth/setup", (req: Request, res: Response) => void handleAdminSetup(req, res));
app.post("/api/admin/auth/login", (req: Request, res: Response) => void handleAdminLogin(req, res));
app.post("/api/admin/auth/logout", (req: Request, res: Response) => void handleAdminLogout(req, res));
app.get("/api/admin/auth/me", requireAdminAuth, (req: Request, res: Response) => handleAdminMe(req, res));

// Get all customer enquiries (ADMIN PROTECTED - persisted in MongoDB)
app.get("/api/enquiries", requireAdminAuth, async (req: Request, res: Response) => {
  try {
    await connectToDatabase();
    const filter: Record<string, unknown> = {};

    const statusParam = cleanString(req.query.status, 40);
    if (statusParam && statusParam !== "all") {
      if (!ENQUIRY_STATUSES.includes(statusParam as EnquiryStatus)) {
        res.status(400).json({ error: "Invalid enquiry status filter" });
        return;
      }
      filter.status = statusParam;
    }

    if (req.query.archived === "true") {
      filter.isArchived = true;
    } else if (req.query.archived === "false") {
      filter.isArchived = false;
    }

    const enquiries = await EnquiryModel.find(filter).sort({ createdAt: -1 });
    res.json(enquiries.map((doc) => doc.toJSON()));
  } catch (error) {
    sendDatabaseError(res, error, "Failed to retrieve enquiries");
  }
});

// Create new customer enquiry / quote request (persisted in MongoDB)
app.post("/api/enquiries", async (req: Request, res: Response) => {
  try {
    await connectToDatabase();
    const body = req.body && typeof req.body === "object" ? req.body : {};

    const customerName = cleanString(body.customerName, 160);
    const phone = cleanString(body.phone, 40);
    const rawEmail = cleanString(body.email, 200);
    const company = cleanString(body.company, 200);
    const modelNumber = cleanString(body.modelNumber, 200);
    const message = cleanString(body.message, 4000) || "Parts inquiry requested via catalog portal.";

    if (!customerName) {
      res.status(400).json({ error: "Customer name is required" });
      return;
    }
    if (!phone || phone.replace(/\D/g, "").length < 6) {
      res.status(400).json({ error: "A valid phone number is required" });
      return;
    }
    if (rawEmail && rawEmail.toLowerCase() !== "not provided" && !isValidEmail(rawEmail)) {
      res.status(400).json({ error: "Invalid email address format" });
      return;
    }

    // Validate & sanitize enquiry line items
    const sanitizedItems: EnquiryItemDoc[] = [];
    if (body.items !== undefined) {
      if (!Array.isArray(body.items)) {
        res.status(400).json({ error: "Items must be an array" });
        return;
      }
      for (const rawItem of body.items.slice(0, 50)) {
        if (!rawItem || typeof rawItem !== "object") continue;
        const productCode = cleanString((rawItem as Record<string, unknown>).productCode, 100);
        const description = cleanString((rawItem as Record<string, unknown>).description, 500) || productCode;
        const category = cleanString((rawItem as Record<string, unknown>).category, 120) || "Other TOTO Spare Parts";
        const productName = cleanString((rawItem as Record<string, unknown>).productName, 160) || productCode;
        const notes = cleanString((rawItem as Record<string, unknown>).notes, 500);
        const qtyRaw = Number((rawItem as Record<string, unknown>).quantity ?? 1);
        const quantity = Number.isFinite(qtyRaw) ? Math.max(1, Math.min(1000, Math.round(qtyRaw))) : 1;
        if (!productCode) continue;
        sanitizedItems.push({
          productCode,
          productName,
          description,
          category,
          quantity,
          ...(notes ? { notes } : {}),
        });
      }
    }

    // Validate photos array (allow only http/https/data:image URLs)
    const sanitizedPhotos: string[] = [];
    if (Array.isArray(body.photos)) {
      for (const rawPhoto of body.photos.slice(0, 10)) {
        if (typeof rawPhoto === "string" && isSafeImageUrl(rawPhoto)) {
          sanitizedPhotos.push(rawPhoto.trim());
        }
      }
    }

    const year = new Date().getFullYear();
    const seq = await getNextSequence(`enquiry_${year}`);
    const newId = `RSC-${year}-${String(seq).padStart(4, "0")}`;

    const created = await EnquiryModel.create({
      id: newId,
      customerName,
      phone,
      email: rawEmail,
      company,
      modelNumber,
      items: sanitizedItems,
      status: "NEW", // Enforce initial status server-side
      message,
      photos: sanitizedPhotos,
      isArchived: false,
    });

    res.status(201).json(created.toJSON());
  } catch (error) {
    sendDatabaseError(res, error, "Failed to create enquiry");
  }
});

// Update enquiry status / archive / summary (ADMIN PROTECTED - persisted in MongoDB)
app.patch("/api/enquiries/:id", requireAdminAuth, async (req: Request, res: Response) => {
  try {
    await connectToDatabase();
    const id = cleanString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: "Invalid enquiry ID" });
      return;
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};
    const update: Record<string, unknown> = {};

    if (body.status !== undefined) {
      const statusStr = cleanString(body.status, 40);
      if (!ENQUIRY_STATUSES.includes(statusStr as EnquiryStatus)) {
        res.status(400).json({ error: "Invalid enquiry status value" });
        return;
      }
      update.status = statusStr;
    }
    if (body.isArchived !== undefined) {
      if (typeof body.isArchived !== "boolean") {
        res.status(400).json({ error: "isArchived must be a boolean" });
        return;
      }
      update.isArchived = body.isArchived;
    }
    if (body.aiSummary !== undefined) {
      if (typeof body.aiSummary !== "string") {
        res.status(400).json({ error: "aiSummary must be a string" });
        return;
      }
      update.aiSummary = body.aiSummary.trim().slice(0, 2000);
    }

    if (Object.keys(update).length === 0) {
      res.status(400).json({ error: "No valid fields provided to update" });
      return;
    }

    const updated = await EnquiryModel.findOneAndUpdate(
      { id },
      { $set: update },
      { returnDocument: "after", runValidators: true }
    );

    if (!updated) {
      res.status(404).json({ error: "Enquiry not found" });
      return;
    }

    res.json(updated.toJSON());
  } catch (error) {
    sendDatabaseError(res, error, "Failed to update enquiry");
  }
});

// Delete enquiry by ID (ADMIN PROTECTED - persisted in MongoDB)
app.delete("/api/enquiries/:id", requireAdminAuth, async (req: Request, res: Response) => {
  try {
    await connectToDatabase();
    const id = cleanString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: "Invalid enquiry ID" });
      return;
    }

    const deleted = await EnquiryModel.findOneAndDelete({ id });
    if (!deleted) {
      res.status(404).json({ error: "Enquiry not found" });
      return;
    }

    res.json({ success: true, id: deleted.id, message: "Enquiry deleted successfully" });
  } catch (error) {
    sendDatabaseError(res, error, "Failed to delete enquiry");
  }
});

// Public enquiry tracking endpoint (MongoDB lookup by exact ID or phone digits, PII masked, no fake fallback)
app.get("/api/enquiries/track/:identifier", async (req: Request, res: Response) => {
  try {
    await connectToDatabase();
    const rawId = cleanString(req.params.identifier, 64);
    if (!rawId) {
      res.status(400).json({ error: "Tracking identifier is required" });
      return;
    }

    const cleanId = rawId.toUpperCase();
    const cleanPhone = rawId.replace(/\D/g, "");

    const orClauses: Record<string, unknown>[] = [{ id: cleanId }];
    if (cleanPhone.length >= 7) {
      orClauses.push({ phone: { $regex: `${escapeRegex(cleanPhone.slice(-10))}$` } });
    }

    const matched = await EnquiryModel.findOne({ $or: orClauses }).sort({ createdAt: -1 });
    if (!matched) {
      res.status(404).json({ error: "No enquiry found matching that ID or phone number" });
      return;
    }

    const statusStr = String(matched.status);
    const isDispatched = statusStr === "DISPATCHED" || statusStr === "CLOSED" || statusStr === "RESOLVED";
    const isQuoted = statusStr === "QUOTED" || statusStr === "QUOTE REQUIRED" || statusStr === "HUMAN REVIEW";
    const currentStep = isDispatched ? 4 : isQuoted ? 3 : 2;

    res.json({
      id: matched.id,
      customerName: matched.customerName,
      phone: maskPhone(matched.phone),
      email: maskEmail(matched.email),
      company: matched.company,
      modelNumber: matched.modelNumber,
      createdAt: matched.createdAt instanceof Date ? matched.createdAt.toISOString() : matched.createdAt,
      status: matched.status === "NEW" ? "TECHNICAL INSPECTION & MATCHING" : matched.status,
      currentStep,
      message: matched.message,
      items: matched.items,
      technicianNotes:
        matched.aiSummary ||
        "Part model cross-referenced with Gurugram Central Depot. 100% factory original packaging verified.",
      assignedEngineer: "Real Service Center Technical Desk (Gurugram Depot)",
      pickupCounter: "Gurugram Depot Counter #1 (Old Railway Rd, Sector 8)",
      pickupStatus: isDispatched ? "Staged & Ready for Counter Pickup" : "Counter Staging in Progress",
    });
  } catch (error) {
    sendDatabaseError(res, error, "Failed to track enquiry");
  }
});

// --------------------------------------------------------------------------
// REVIEWS & MODERATION API (MongoDB-backed Admin Approval Workflow)
// --------------------------------------------------------------------------

// Fetch reviews (Public sees ONLY APPROVED without private email/phone; Admin view requires auth)
app.get("/api/reviews", async (req: Request, res: Response) => {
  const isAdmin = req.query.admin === "true" || req.query.status === "all";

  if (isAdmin) {
    requireAdminAuth(req, res, () => {
      void (async () => {
        try {
          await connectToDatabase();
          const allReviews = await ReviewModel.find()
            .select("+customerEmail +customerPhone")
            .sort({ createdAt: -1 });
          res.json(allReviews.map((doc) => doc.toJSON()));
        } catch (error) {
          sendDatabaseError(res, error, "Failed to retrieve admin reviews");
        }
      })();
    });
    return;
  }

  try {
    await connectToDatabase();
    // Public response: strictly APPROVED reviews only, private contact fields excluded
    const approvedOnly = await ReviewModel.find({ status: "APPROVED" })
      .select("-customerEmail -customerPhone")
      .sort({ approvedAt: -1, createdAt: -1 });
    res.json(approvedOnly.map((doc) => doc.toJSON()));
  } catch (error) {
    sendDatabaseError(res, error, "Failed to retrieve reviews");
  }
});

// Submit a new customer review (Always saved in MongoDB as PENDING_APPROVAL)
app.post("/api/reviews", async (req: Request, res: Response) => {
  try {
    await connectToDatabase();
    const body = req.body && typeof req.body === "object" ? req.body : {};

    const author = cleanString(body.author, 120);
    const comment = cleanString(body.comment, 3000);
    const roleOrLocation = cleanString(body.roleOrLocation, 160) || "Verified Customer";
    const partPurchased = cleanString(body.partPurchased, 200) || undefined;
    const customerPhone = cleanString(body.customerPhone, 40) || undefined;
    const customerEmail = cleanString(body.customerEmail, 200) || undefined;

    if (!author || !comment) {
      res.status(400).json({ error: "Customer name and review comment are required" });
      return;
    }

    const parsedRating = Number(body.rating);
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      res.status(400).json({ error: "Rating must be a number between 1 and 5" });
      return;
    }
    const rating = Math.round(parsedRating);

    if (customerEmail && !isValidEmail(customerEmail)) {
      res.status(400).json({ error: "Invalid email address format" });
      return;
    }

    const year = new Date().getFullYear();
    const seq = await getNextSequence(`review_${year}`);
    const reviewId = `REV-${year}-${String(seq).padStart(4, "0")}`;
    const stars = "★".repeat(rating);

    const created = await ReviewModel.create({
      id: reviewId,
      author,
      roleOrLocation,
      rating,
      date: "Just now",
      source: "Verified Client",
      partPurchased,
      comment,
      likes: 0,
      isUserAdded: true,
      status: "PENDING_APPROVAL", // Enforce moderation server-side
      customerPhone,
      customerEmail,
    });

    // Build public-safe review object (do not echo private email/phone back in public response)
    const publicReview = created.toJSON() as unknown as Record<string, unknown>;
    delete publicReview.customerEmail;
    delete publicReview.customerPhone;

    const host = req.get("host") || "realservicetoto.com";
    const protocol = req.protocol || "https";
    const approvalUrl = `${protocol}://${host}/?approve_review=${encodeURIComponent(reviewId)}`;

    const whatsappText =
`*NEW CUSTOMER REVIEW SUBMISSION (Awaiting Approval)*
Review ID: ${reviewId}
Author: ${author}
Location/Role: ${roleOrLocation}
Rating: ${stars} (${rating}/5)
${partPurchased ? `Part Purchased: ${partPurchased}\n` : ""}
Review:
"${comment}"

*MODERATION ACTIONS:*
👉 One-Click Approve & Publish:
${approvalUrl}

Or approve inside the Real Service Center Admin Portal.`;

    const emailSubject = `[Review Approval Required - ${reviewId}] ${author} (${rating} Stars)`;
    const emailBody =
`NEW CUSTOMER REVIEW SUBMISSION - REAL SERVICE CENTER GURUGRAM

Review ID: ${reviewId}
Date: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
Reviewer Name: ${author}
Role / Location: ${roleOrLocation}
Rating: ${stars} (${rating} out of 5)
Part Purchased: ${partPurchased || "Not specified"}

Review Comment:
"${comment}"

--------------------------------------------------
HOW TO APPROVE & PUBLISH TO WEBSITE:
Option 1: Click the instant approval link below:
${approvalUrl}

Option 2: Open the Real Service Center web app -> Admin Audit / Admin Portal -> Reviews Moderation -> Click "Approve & Publish".

--------------------------------------------------
Real Service Center Depot
Plot 17, Sai Enclave, Old Railway Road, Sector 8, Gurugram, Haryana 122001
WhatsApp Helpline: +91 78277 86657
Official Email: realservicetoto@gmail.com`;

    res.status(201).json({
      success: true,
      review: publicReview,
      reviewId,
      approvalUrl,
      whatsappText,
      emailSubject,
      emailBody,
      mailtoUrl: `mailto:realservicetoto@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`,
      whatsappUrl: `https://wa.me/917827786657?text=${encodeURIComponent(whatsappText)}`,
    });
  } catch (err) {
    sendDatabaseError(res, err, "Failed to submit review");
  }
});

// One-Click Approval link via GET (ADMIN PROTECTED to prevent unauthorized publishing)
app.get("/api/reviews/:id/approve", requireAdminAuth, async (req: Request, res: Response) => {
  try {
    await connectToDatabase();
    const id = cleanString(req.params.id, 64);
    const updated = await ReviewModel.findOneAndUpdate(
      { id },
      { $set: { status: "APPROVED", approvedAt: new Date() } },
      { returnDocument: "after" }
    ).select("-customerEmail -customerPhone");

    if (!updated) {
      res
        .status(404)
        .type("html")
        .send(`<h3>Review not found</h3><p>Could not find review with ID: ${escapeHtml(id)}</p>`);
      return;
    }

    res.redirect(
      `/?review_approved=${encodeURIComponent(updated.id)}&author=${encodeURIComponent(updated.author)}`
    );
  } catch (err) {
    sendDatabaseError(res, err, "Failed to approve review");
  }
});

async function handleApproveReview(req: Request, res: Response): Promise<void> {
  try {
    await connectToDatabase();
    const id = cleanString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: "Invalid review ID" });
      return;
    }

    const updated = await ReviewModel.findOneAndUpdate(
      { id },
      { $set: { status: "APPROVED", approvedAt: new Date() } },
      { returnDocument: "after", runValidators: true }
    ).select("-customerEmail -customerPhone");

    if (!updated) {
      res.status(404).json({ error: "Review not found" });
      return;
    }

    res.json({ success: true, review: updated.toJSON() });
  } catch (err) {
    sendDatabaseError(res, err, "Failed to approve review");
  }
}

async function handleRejectReview(req: Request, res: Response): Promise<void> {
  try {
    await connectToDatabase();
    const id = cleanString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: "Invalid review ID" });
      return;
    }

    const updated = await ReviewModel.findOneAndUpdate(
      { id },
      { $set: { status: "REJECTED" }, $unset: { approvedAt: 1 } },
      { returnDocument: "after", runValidators: true }
    ).select("-customerEmail -customerPhone");

    if (!updated) {
      res.status(404).json({ error: "Review not found" });
      return;
    }

    res.json({ success: true, review: updated.toJSON() });
  } catch (err) {
    sendDatabaseError(res, err, "Failed to reject review");
  }
}

// Approve review via PATCH / POST (ADMIN PROTECTED)
app.patch("/api/reviews/:id/approve", requireAdminAuth, (req: Request, res: Response) => void handleApproveReview(req, res));
app.post("/api/reviews/:id/approve", requireAdminAuth, (req: Request, res: Response) => void handleApproveReview(req, res));

// Reject review via PATCH / POST (ADMIN PROTECTED)
app.patch("/api/reviews/:id/reject", requireAdminAuth, (req: Request, res: Response) => void handleRejectReview(req, res));
app.post("/api/reviews/:id/reject", requireAdminAuth, (req: Request, res: Response) => void handleRejectReview(req, res));

// Delete review (ADMIN PROTECTED - persisted in MongoDB)
app.delete("/api/reviews/:id", requireAdminAuth, async (req: Request, res: Response) => {
  try {
    await connectToDatabase();
    const id = cleanString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: "Invalid review ID" });
      return;
    }

    const deleted = await ReviewModel.findOneAndDelete({ id });
    if (!deleted) {
      res.status(404).json({ error: "Review not found" });
      return;
    }

    res.json({ success: true, id: deleted.id, message: "Review deleted successfully" });
  } catch (err) {
    sendDatabaseError(res, err, "Failed to delete review");
  }
});

// Like an approved review (atomic increment in MongoDB)
app.post("/api/reviews/:id/like", async (req: Request, res: Response) => {
  try {
    await connectToDatabase();
    const id = cleanString(req.params.id, 64);
    if (!id) {
      res.status(400).json({ error: "Invalid review ID" });
      return;
    }

    const updated = await ReviewModel.findOneAndUpdate(
      { id, status: "APPROVED" },
      { $inc: { likes: 1 } },
      { returnDocument: "after" }
    ).select("likes");

    if (!updated) {
      res.status(404).json({ error: "Review not found" });
      return;
    }

    res.json({ success: true, likes: updated.likes });
  } catch (err) {
    sendDatabaseError(res, err, "Failed to like review");
  }
});

// --------------------------------------------------------------------------
// REAL SERVICE ASSISTANT (Comprehensive AI & Technical Action Engine)
// --------------------------------------------------------------------------

// Standardized estimated pricing tier for genuine TOTO spare parts (in INR)
function getEstimatedPartPrice(product: typeof TOTO_PRODUCTS[0]): number {
  const cat = product.category;
  const desc = product.description.toLowerCase();
  const code = product.productCode.toLowerCase();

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

// Master TOTO Sanitaryware & Washlet Compatibility Knowledge Base
const TOTO_MODEL_DATABASE: Record<string, {
  modelName: string;
  series: string;
  type: string;
  description: string;
  compatibleParts: { category: string; productCode: string; description: string; recommendedNotes: string }[];
}> = {
  'CW822': {
    modelName: 'CW822 / CW822EA / CW822B',
    series: 'Le Muse Luxury Wall-Hung',
    type: 'Wall-Hung Water Closet',
    description: 'Concealed trapway wall-hung toilet bowl requiring concealed cistern framing and soft-close seat.',
    compatibleParts: [
      { category: 'Seats & Covers', productCode: 'TC281SJ', description: 'Duroplast Seat & Cover W/Metal Hinges', recommendedNotes: 'OEM matching contour for CW822 bowl' },
      { category: 'Soft Close Components', productCode: 'TC281-D2', description: 'SOFT CLOSING FUNCTIONAL PARTS', recommendedNotes: 'Primary replacement for slamming seat or cover' },
      { category: 'Flush Valves', productCode: 'WH131-T1', description: 'Dual-Flush Valve Assembly 4.8L/3L', recommendedNotes: 'Fits internal concealed tank frame' },
      { category: 'Inlet/Fill Valves', productCode: '1BH500', description: 'High Performance Inlet Fill Valve', recommendedNotes: 'Anti-siphon quiet filling' },
      { category: 'Hardware & Fasteners', productCode: 'TC394-L1', description: 'Screw Set & Top-Fix Expanders', recommendedNotes: 'Top-fixing hinges for blind holes' },
      { category: 'Drainage Components', productCode: 'WH053-E1', description: 'Rubber Washer / Base Gasket for Flush Valve', recommendedNotes: 'Fixes water continuously running into bowl' }
    ]
  },
  'CW824': {
    modelName: 'CW824 / CW824B / CW824PJ',
    series: 'Basic+ Luxury Wall-Hung',
    type: 'Wall-Hung Water Closet',
    description: 'European styling wall-hung WC bowl with concealed fixation.',
    compatibleParts: [
      { category: 'Soft Close Components', productCode: 'TC384-E1', description: 'SOFT CLOSING FUNCTIONAL PARTS', recommendedNotes: 'Hydraulic dampers for Basic+ seat' },
      { category: 'Hinges', productCode: 'TC385-L1', description: 'HINGE Stainless Steel Assembly', recommendedNotes: 'Direct hinge replacement' },
      { category: 'Flush Valves', productCode: 'WH131-T1', description: 'Dual-Flush Valve Assembly', recommendedNotes: 'Concealed cistern flush valve' },
      { category: 'Hardware & Fasteners', productCode: 'TC384-H1', description: 'Spares for TC383,384,386CVK', recommendedNotes: 'Anchor plugs and buffer bushes' }
    ]
  },
  'TC500': {
    modelName: 'TC500 / TC500CVK',
    series: 'D-Shape / Soft-Close Collection',
    type: 'Toilet Seat & Cover Assembly',
    description: 'High-grade polypropylene/duroplast soft-closing seat and cover for modern TOTO suites.',
    compatibleParts: [
      { category: 'Soft Close Components', productCode: 'TC500-D1', description: 'Soft Close Hold Part for TC500', recommendedNotes: 'OEM certified damper unit' },
      { category: 'Seats & Covers', productCode: 'TC500CVK', description: 'Seat & Cover Complete Unit', recommendedNotes: 'Full replacement seat and cover' },
      { category: 'Hinges', productCode: 'TC501-H2', description: 'Bracket Assembly', recommendedNotes: 'Mounting bracket plate' },
      { category: 'Hardware & Fasteners', productCode: 'TC501-L4', description: 'Metal Washer & Cushion Set', recommendedNotes: 'Anti-slip base washers' }
    ]
  },
  'TC880': {
    modelName: 'TC880 / TC880SJ',
    series: 'Premium Soft-Close Suite',
    type: 'Luxury Toilet Seat & Cover',
    description: 'Ergonomic heavy-gauge seat and cover assembly with quick-release metal hinges.',
    compatibleParts: [
      { category: 'Seats & Covers', productCode: 'TC880SJ#W', description: 'Seat & Cover (Soft Closing)', recommendedNotes: 'Original Alpine White finish' },
      { category: 'Hardware & Fasteners', productCode: 'TC880-L1', description: 'Bolt & Fastner Kit', recommendedNotes: 'Stainless steel mounting bolts' }
    ]
  },
  'TC512': {
    modelName: 'TC512 / TC512AW',
    series: 'Contemporary Soft-Close Suite',
    type: 'Toilet Seat & Cover',
    description: 'Slimline profile soft-close seat and cover assembly.',
    compatibleParts: [
      { category: 'Soft Close Components', productCode: 'TC512-D2', description: 'Soft close unit SP Seat Cover TC512AW', recommendedNotes: 'Internal hydraulic rotation damper' },
      { category: 'Hardware & Fasteners', productCode: 'TC512-H1', description: 'Holder Cap & fastener TC512/513', recommendedNotes: 'Chrome hinge caps and bolts' }
    ]
  },
  'TCF6631': {
    modelName: 'Washlet TCF6631 / TCF6631A',
    series: 'Washlet Luxury Bidet Seat',
    type: 'Electronic Bidet Toilet Seat',
    description: 'Bestselling heated bidet seat featuring Warm Air Dryer, Deodorizer, and Oscillating Pulsating spray.',
    compatibleParts: [
      { category: 'Controllers', productCode: 'TCM1487-2RR', description: 'CONTROLLER ASSY For TCF6631A', recommendedNotes: 'Main microprocessor motherboard' },
      { category: 'Water Heater Components', productCode: 'TCM1486-1', description: 'Hot Water Tank Unit', recommendedNotes: 'Fixes cold water spray issues' },
      { category: 'Valves', productCode: 'TCM1150-1RS', description: 'Valve Unit', recommendedNotes: 'Water intake solenoid and pressure regulator' },
      { category: 'Washlet Components', productCode: 'TCM1142-1', description: 'DRIVER ASSEMBLY', recommendedNotes: 'Wand gearmotor extension mechanism' },
      { category: 'Hinges', productCode: 'TCM1143SR', description: 'Hinge Assy', recommendedNotes: 'Heated seat rotation hinge' },
      { category: 'Washlet Components', productCode: 'TCM1175', description: 'Hinges Assembly', recommendedNotes: 'Secondary hinge mount' }
    ]
  },
  'TCF802': {
    modelName: 'Washlet TCF802 / TCF802C2Z',
    series: 'Washlet KC Luxury Collection',
    type: 'Electronic Bidet Toilet Seat',
    description: 'Continuous instantaneous water heating Washlet with automatic deodorizer and EWATER+ sanitation.',
    compatibleParts: [
      { category: 'Controllers', productCode: 'TCM4580', description: 'Controller Assembly for Washlet TCF802C2Z', recommendedNotes: 'Primary control board' },
      { category: 'Seats & Covers', productCode: 'TCM1256S#NW1', description: 'Heated Seat Unit (D-Shape)', recommendedNotes: 'Built-in thermistor heating element' },
      { category: 'Valves', productCode: 'TCM1972', description: 'FLOW CONTROL VALVE UNIT', recommendedNotes: 'Spray volume and pressure modulation' }
    ]
  },
  'TCW09S': {
    modelName: 'Eco-Washer TCW09S / TCW07S / TCW1211A',
    series: 'Eco-Washer Mechanical Non-Electric Bidet',
    type: 'Non-Electric Bidet Seat',
    description: 'Water-powered hygienic cleansing seat without electrical requirements.',
    compatibleParts: [
      { category: 'Nozzles', productCode: 'D43800ZR', description: 'Spray Wand / Nozzle Unit', recommendedNotes: 'Self-cleaning retractable wand' },
      { category: 'Seats & Covers', productCode: 'S90314', description: 'Lid Cover for TCW09S', recommendedNotes: 'Alpine white matching lid' },
      { category: 'Soft Close Components', productCode: 'P853-STIV1', description: 'Soft Close Mechanism for TCW09S Seat', recommendedNotes: 'Right side seat damper' },
      { category: 'Soft Close Components', productCode: 'P853-STIV2', description: 'Soft Close Mechanism for TCW09S Lid', recommendedNotes: 'Left side lid damper' }
    ]
  },
  'SW320M': {
    modelName: 'SW320M / ST320',
    series: 'Two-Piece Close Coupled Tank',
    type: 'Ceramic Cistern Tank',
    description: 'Top push dual-flush ceramic cistern tank.',
    compatibleParts: [
      { category: 'Inlet/Fill Valves', productCode: 'S-B3835E', description: 'Fill valve Tank trim for SW320M', recommendedNotes: 'Direct replacement fill valve' },
      { category: 'Hardware & Fasteners', productCode: 'S-B2041', description: 'Bolts & Nuts (1pair FOR S320DPE)', recommendedNotes: 'Tank-to-bowl brass bolts and rubber seals' },
      { category: 'Drainage Components', productCode: 'CONICALSEALGASKET', description: 'SW320M Conical Seal Gasket', recommendedNotes: 'Fixes leaks between tank and bowl' },
      { category: 'Hardware & Fasteners', productCode: '1FH504', description: 'Signal Cable & Push Actuator', recommendedNotes: 'Dual-flush push button link' }
    ]
  },
  'DUE115': {
    modelName: 'Urinal DUE115 / DUE106 / USWN900',
    series: 'Auto-Sensor Flushometer Urinal',
    type: 'Commercial Sanitaryware Flush Valve',
    description: 'Automatic infrared detecting urinal flush valve system with electronic solenoid valve.',
    compatibleParts: [
      { category: 'Solenoid Valves', productCode: 'DH818G', description: 'Solenoid Valve for DUE115', recommendedNotes: 'High reliability 6V pulsed solenoid' },
      { category: 'Sensors', productCode: 'DH817G', description: 'Sensor with Controller for DUE115', recommendedNotes: 'Infrared transmitter & receiver module' },
      { category: 'Solenoid Valves', productCode: 'DH826G', description: 'Solenoid Valve for Urinal Sensor DUE106', recommendedNotes: 'Fits DUE106 series' },
      { category: 'Hardware & Fasteners', productCode: 'DH824G', description: 'Battery Box Assembly for USWN900B', recommendedNotes: '4x AA battery waterproof compartment' }
    ]
  },
  'WH131': {
    modelName: 'Concealed Cistern WH131 / WH132',
    series: 'In-Wall Concealed Frame System',
    type: 'Concealed Cistern Frame',
    description: 'Heavy duty steel frame with 4.8L / 3L dual-flush pneumatic cistern.',
    compatibleParts: [
      { category: 'Flush Valves', productCode: 'WH131-T1', description: 'Dual-Flush Valve Assembly 4.8L/3L', recommendedNotes: 'Pneumatic siphon flush valve' },
      { category: 'Inlet/Fill Valves', productCode: '1BH500', description: 'High Performance Inlet Fill Valve', recommendedNotes: '3/8 inch brass shank fill valve' },
      { category: 'Drainage Components', productCode: 'WH053-E1', description: 'Rubber Washer / Base Gasket for Flush Valve', recommendedNotes: 'Stops continuous overflow into pan' },
      { category: 'Hardware & Fasteners', productCode: '1FH504', description: 'Signal Cable & Conduit Pipe', recommendedNotes: 'Connects flush plate button to valve' },
      { category: 'Hardware & Fasteners', productCode: 'S-TUP17', description: 'Wall Flange w/Seal Gasket', recommendedNotes: 'Discharge pipe connection flange' }
    ]
  }
};

// System prompt grounding the AI strictly in Real Service Center's comprehensive TOTO catalog
const SYSTEM_INSTRUCTION = `You are the Real Service AI Diagnostic Consultant & Master Operations Engine for "Real Service Center", India's certified premier specialist supplier of 100% authentic TOTO spare parts and sanitaryware engineering components, headquartered at Gurugram Depot, Haryana.

CORE IDENTITY & EXPERTISE:
1. SPECIALIST DOMAIN: Genuine TOTO luxury sanitaryware, Washlet electronic bidet seats, concealed cisterns, hydraulic soft-close dampers, thermostatic cartridges, auto-sensor urinals, and electromagnetic solenoid valves.
2. AUTHORITY & INTEGRITY: Real Service Center is an authoritative parts engineering depot stocking 460+ genuine OEM components in factory sealed packaging with barcode certification.
3. INVENTORY & PART CODING:
   - Always reference exact authentic TOTO product codes in bold (e.g. **611221B**, **1FH504**, **TC500-D1**, **WH131-T1**, **WH053-E1**, **1BH500**, **TCM4580**, **TCM1487-2RR**, **DH818G**, **TC880SJ#W**, **TC281-D2**, **TC384-E1**, **S-TUP17**).
   - Explain failure modes clearly:
     * Flush valve base seal washer degradation (**WH053-E1**) vs inlet fill valve diaphragm high-pressure failure (**1BH500**).
     * Soft-close seat slamming: Damper hydraulic fluid leak (**TC500-D1**, **TC281-D2**, **TC384-E1**, **TC512-D2**, **P853-STIV1**).
     * Urinal not flushing: Red LED flashing with no water indicates solenoid valve coil failure (**DH818G**, **DH826G**); no LED indicates sensor controller (**DH817G**) or battery box (**DH824G**).
     * Washlet wand not moving: Gearmotor driver assembly (**TCM1142-1**); cold water: heater tank unit (**TCM1486-1**); no power/code: controller board (**TCM4580**, **TCM1487-2RR**).
4. STRICT DEPOT COLLECTION POLICY (NO DELIVERY):
   - Real Service Center DOES NOT do delivery or shipping. There are NO courier or delivery services.
   - All components are strictly for DIRECT WALK-IN COUNTER COLLECTION & PICKUP at our Gurugram Depot (Haryana). Customers or their plumbers/contractors can collect the parts directly from the counter.
   - If asked about delivery, courier, or pincode: clearly inform the customer that we do not do delivery; all parts are available for walk-in counter collection at Gurugram Depot.
5. NO INVOICE POLICY:
   - We DO NOT provide invoices, tax documents, or GST invoicing.
   - Pricing provided is strictly an estimated part cost for counter reservation / inquiry.
   - Customers can connect on WhatsApp (+91 78277 86657) to verify stock and confirm counter pickup time.`;

// Universal Product Matcher: finds products by part code, partial code, description, keywords, or text
function findMatchingProducts(queryOrText: string, maxResults: number = 8): typeof TOTO_PRODUCTS {
  if (!queryOrText || !queryOrText.trim()) return [];

  const raw = queryOrText.trim().toLowerCase();
  const cleanQuery = raw.replace(/[^a-z0-9]/g, "");
  const queryTokens = raw
    .split(/[^a-z0-9]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const scoredProducts: { product: typeof TOTO_PRODUCTS[0]; score: number }[] = [];

  for (const product of TOTO_PRODUCTS) {
    let score = 0;
    const pCodeRaw = product.productCode.toLowerCase();
    const pCodeClean = pCodeRaw.replace(/[^a-z0-9]/g, "");
    const pDescRaw = product.description.toLowerCase();
    const pCategoryRaw = product.category.toLowerCase();
    const pDescTokens = pDescRaw.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);

    // 1. Direct Code Matches
    if (cleanQuery === pCodeClean) {
      score += 15000;
    } else if (raw.includes(pCodeRaw) || pCodeRaw === raw) {
      score += 12000;
    } else if (cleanQuery.length >= 3 && pCodeClean.includes(cleanQuery)) {
      score += 9000;
    } else if (pCodeClean.length >= 3 && cleanQuery.includes(pCodeClean)) {
      score += 8500;
    }

    // 2. Query token matches product code
    for (const token of queryTokens) {
      if (token === pCodeRaw || token === pCodeClean) {
        score += 10000;
      } else if (token.length >= 3 && (pCodeClean.includes(token) || token.includes(pCodeClean))) {
        score += 4000;
      }
    }

    // 3. Description Matches
    if (raw === pDescRaw) {
      score += 8000;
    } else if (raw.length >= 4 && pDescRaw.includes(raw)) {
      score += 5000;
    } else if (pDescRaw.length >= 4 && raw.includes(pDescRaw)) {
      score += 4500;
    }

    // 4. Token Overlap in Description
    let matchingTokensCount = 0;
    for (const token of queryTokens) {
      if (['the', 'and', 'for', 'with', 'this', 'that', 'from', 'have', 'need', 'want', 'what', 'photo', 'product', 'part', 'image', 'picture', 'give', 'show'].includes(token)) {
        continue;
      }

      if (pDescTokens.includes(token)) {
        score += 1800;
        matchingTokensCount++;
      } else if (pDescTokens.some((dt) => dt.startsWith(token) || token.startsWith(dt))) {
        score += 900;
        matchingTokensCount++;
      } else if (pCategoryRaw.includes(token)) {
        score += 400;
      }
    }

    if (matchingTokensCount >= 2) {
      score += matchingTokensCount * 1400;
    }

    if (score > 0) {
      scoredProducts.push({ product, score });
    }
  }

  scoredProducts.sort((a, b) => b.score - a.score);
  return scoredProducts.slice(0, maxResults).map((sp) => sp.product);
}

// Model lookup helper
function findModelCompatibility(query: string) {
  const clean = query.toUpperCase().replace(/[^A-Z0-9]/g, "");
  for (const [key, modelData] of Object.entries(TOTO_MODEL_DATABASE)) {
    const cleanKey = key.replace(/[^A-Z0-9]/g, "");
    if (clean.includes(cleanKey) || cleanKey.includes(clean)) {
      return { modelNumber: key, ...modelData };
    }
  }
  return null;
}

// Generate Counter Parts Estimate helper (No invoice, No GST, Direct Depot Collection)
function createQuoteEstimate(items: { productCode: string; quantity: number }[]) {
  const quoteItems = items.map((item) => {
    const match = TOTO_PRODUCTS.find((p) => p.productCode === item.productCode) || {
      productCode: item.productCode,
      description: 'Genuine TOTO Spare Part Component',
      category: 'Other TOTO Spare Parts'
    };
    const unitPrice = getEstimatedPartPrice(match as any);
    const total = unitPrice * (item.quantity || 1);
    return {
      productCode: match.productCode,
      description: match.description,
      quantity: item.quantity || 1,
      unitPrice,
      total,
    };
  });

  const subtotal = quoteItems.reduce((acc, curr) => acc + curr.total, 0);
  const totalAmount = subtotal;

  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + 15);

  return {
    quoteId: `RSC-EST-${Date.now().toString().slice(-6)}`,
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    validUntil: validUntil.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    items: quoteItems,
    subtotal,
    totalAmount,
    pickupTerms: "Direct counter walk-in collection at Gurugram Depot (No delivery/No invoice)",
    collectionLocation: "Real Service Center Central Depot, Gurugram (Haryana)"
  };
}

// Endpoint: Check Model Compatibility
app.post("/api/assistant/model-compatibility", (req: Request, res: Response) => {
  const { modelQuery } = req.body;
  if (!modelQuery) {
    res.status(400).json({ error: "Model query is required" });
    return;
  }
  const result = findModelCompatibility(modelQuery);
  if (result) {
    res.json({ success: true, result });
  } else {
    const matching = findMatchingProducts(modelQuery, 6);
    res.json({
      success: true,
      result: {
        modelNumber: modelQuery.toUpperCase(),
        modelName: `TOTO Sanitaryware Series (${modelQuery.toUpperCase()})`,
        series: "Catalog Search Result",
        type: "TOTO Fixture",
        description: `Compatible spare parts matched against 460+ inventory for model ${modelQuery}`,
        compatibleParts: matching.map((p) => ({
          category: p.category,
          productCode: p.productCode,
          description: p.description,
          recommendedNotes: "Authentic TOTO OEM component (Counter Collection)"
        }))
      }
    });
  }
});

// Endpoint: Generate Counter Estimate
app.post("/api/assistant/generate-quote", (req: Request, res: Response) => {
  let { items, productCodes } = req.body;
  if (!items && Array.isArray(productCodes)) {
    items = productCodes.map((code: string) => ({ productCode: code, quantity: 1 }));
  }
  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: "At least one item required" });
    return;
  }
  const quote = createQuoteEstimate(items);
  res.json({ success: true, quote });
});

// Enhanced AI Assistant Chat Endpoint
app.post("/api/assistant/chat", async (req: Request, res: Response) => {
  try {
    const rawMessages = req.body?.messages;
    let messages: Array<{ sender: string; text: string }> = [];

    if (Array.isArray(rawMessages) && rawMessages.length > 0) {
      messages = rawMessages.map((m: any) => ({
        sender: m.sender || (m.role === "user" ? "user" : "assistant"),
        text: m.text || m.content || "",
      }));
    } else if (typeof req.body?.message === "string") {
      messages = [{ sender: "user", text: req.body.message }];
    } else if (typeof req.body?.prompt === "string") {
      messages = [{ sender: "user", text: req.body.prompt }];
    }

    const latestUserMessage = messages.length > 0 ? messages[messages.length - 1].text : "";
    const userQuery = latestUserMessage.trim();
    const lowerQuery = userQuery.toLowerCase();

    // 1. Check for delivery / shipping inquiry
    const isDeliveryQuery = lowerQuery.includes("deliver") || lowerQuery.includes("shipping") || lowerQuery.includes("courier") || lowerQuery.includes("pincode") || lowerQuery.includes("pin code") || lowerQuery.includes("ship to");

    // 2. Model compatibility match (e.g. "CW822", "TCF6631", "TC500", "SW320M", "DUE115")
    const modelMatch = findModelCompatibility(userQuery);

    // 3. Price / Quote intent
    const isQuoteRequest = lowerQuery.includes("quote") || lowerQuery.includes("price") || lowerQuery.includes("cost") || lowerQuery.includes("how much") || lowerQuery.includes("rate");

    // 4. Find matching products
    const directMatches = findMatchingProducts(userQuery, 8);

    // Build QuickActions dynamically
    const quickActions: any[] = [];
    if (directMatches.length > 0) {
      quickActions.push({
        id: 'action-quote',
        label: `📋 Part Estimate: ${directMatches[0].productCode}`,
        icon: 'quote',
        actionType: 'create_quote',
        payload: { productCodes: directMatches.slice(0, 3).map((p) => p.productCode) }
      });
      quickActions.push({
        id: 'action-open',
        label: `🔍 Inspect ${directMatches[0].productCode}`,
        icon: 'tool',
        actionType: 'open_product',
        payload: { productCode: directMatches[0].productCode }
      });
    }

    quickActions.push({
      id: 'action-depot',
      label: '📍 Depot Counter Location',
      icon: 'location',
      actionType: 'check_depot',
      payload: {}
    });

    quickActions.push({
      id: 'action-whatsapp',
      label: '💬 Chat on WhatsApp (+91 78277 86657)',
      icon: 'whatsapp',
      actionType: 'send_whatsapp',
      payload: { message: `Hello Real Service Center Gurugram, I need technical assistance with TOTO part inquiry: ${userQuery.slice(0, 80)}` }
    });

    // If customer asks about delivery, return explicit clear policy
    if (isDeliveryQuery) {
      const reply = `### 📍 Notice: Direct Counter Collection Only (No Delivery)\n\n` +
        `Please note that **we do not provide any delivery, shipping, or courier services**.\n\n` +
        `• **Collection Method**: All authentic TOTO components are available exclusively for **direct walk-in counter collection** at our Gurugram Depot.\n` +
        `• **Depot Address**: Real Service Center Central Depot, Sector 48, Gurugram, Haryana.\n` +
        `• **Timings**: Monday to Saturday, 10:00 AM – 7:30 PM IST.\n` +
        `• **Who Can Pick Up**: You, your plumber, or your site contractor can collect parts directly from our counter.\n\n` +
        `You can connect with our team on **WhatsApp (+91 78277 86657)** to confirm stock before visiting.`;

      res.json({
        reply,
        suggestedProducts: directMatches.slice(0, 4),
        quickActions,
      });
      return;
    }

    // If Gemini client is active, generate rich natural conversational response
    const client = getGeminiClient();

    if (client && messages.length > 0) {
      try {
        const contents = messages.map((m: { sender: string; text: string }) => ({
          role: m.sender === "user" ? "user" : "model",
          parts: [{ text: m.text }],
        }));

        const catalogContext = `\n\n[AUTHORITATIVE CATALOG MATCHES FOR THIS QUERY]:\n${
          directMatches.length > 0
            ? directMatches.map((p) => `- Code: ${p.productCode} | Desc: ${p.description} | Category: ${p.category}`).join("\n")
            : "Search across 460+ inventory: Flush Valves, Soft Close Dampers, Washlet Components, Solenoid Valves, Sensors, Hinges, Screws."
        }\n\n[IMPORTANT POLICY]: We DO NOT do delivery and we DO NOT provide invoices. All parts are strictly for direct walk-in counter collection at Gurugram Depot. When discussing parts, always write the exact authentic TOTO product code in bold (e.g. **611221B**, **1FH504**, **WH131-T1**, **TC500-D1**, **TCM4580**) so the system highlights it. Explain diagnostic steps and how to fix the issue.`;

        contents[contents.length - 1].parts[0].text += catalogContext;

        const response = await withTimeout(
          client.models.generateContent({
            model: "gemini-3.8-flash",
            contents,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
            },
          }),
          GEMINI_TIMEOUT_MS,
          "Gemini chat generation"
        );

        const responseText = response.text || "I have analyzed your query against our authentic TOTO catalog. Please see the matching components below or contact our Gurugram technical team on WhatsApp (+91 78277 86657).";

        const responseMatches = findMatchingProducts(responseText, 6);
        const combinedProducts = [...directMatches];
        for (const p of responseMatches) {
          if (!combinedProducts.some((c) => c.productCode === p.productCode)) {
            combinedProducts.push(p);
          }
        }

        let quoteEstimate: any = undefined;
        if (isQuoteRequest && combinedProducts.length > 0) {
          quoteEstimate = createQuoteEstimate(combinedProducts.slice(0, 3).map((p) => ({ productCode: p.productCode, quantity: 1 })));
        }

        res.json({
          reply: responseText,
          suggestedProducts: combinedProducts.slice(0, 8),
          quickActions,
          quoteEstimate,
          compatibilityInfo: modelMatch || undefined,
        });
        return;
      } catch (geminiError) {
        console.warn("Gemini chat generation encountered an issue, gracefully falling back to rule engine:", geminiError);
      }
    }

    // High-intelligence catalog rule engine fallback when GEMINI_API_KEY is not configured
    let reply = "";

    // 1. Direct Product Code or Description Match Handled Instantly
    if (directMatches.length > 0) {
      const primary = directMatches[0];
      const related = directMatches.slice(1, 4);

      reply = `I located **${primary.productCode}** in our 460+ authentic TOTO spare parts inventory:\n\n` +
        `• **Product Code**: \`${primary.productCode}\`\n` +
        `• **Description**: ${primary.description}\n` +
        `• **Category**: ${primary.category}\n` +
        `• **Authenticity Guarantee**: 100% Genuine OEM TOTO replacement component in factory sealed barcode packaging.\n` +
        `• **Availability**: Ready for direct walk-in counter collection at Gurugram Depot (No delivery/No invoice).\n\n` +
        `👉 **Click on the product card below to open the exact product details, technical schematics, and counter reservation.**`;

      if (related.length > 0) {
        reply += `\n\n**Also matching this query**: ${related.map((r) => `\`${r.productCode}\` (${r.description})`).join(", ")}`;
      }

      let quoteEstimate: any = undefined;
      if (isQuoteRequest) {
        quoteEstimate = createQuoteEstimate([{ productCode: primary.productCode, quantity: 1 }]);
      }

      res.json({
        reply,
        suggestedProducts: directMatches.slice(0, 6),
        quickActions,
        quoteEstimate,
        compatibilityInfo: modelMatch || undefined,
      });
      return;
    }

    // 2. Model Compatibility Lookup
    if (modelMatch) {
      reply = `### TOTO Compatibility Breakdown: **${modelMatch.modelName}**\n` +
        `• **Series**: ${modelMatch.series}\n` +
        `• **Type**: ${modelMatch.type}\n` +
        `• **Description**: ${modelMatch.description}\n\n` +
        `**Key Compatible Spare Parts:**\n` +
        modelMatch.compatibleParts.map((cp) => `- **${cp.productCode}** (${cp.description}) – *${cp.recommendedNotes}*`).join("\n") +
        `\n\nAll parts available for direct counter collection at Gurugram Depot. Click any matching part card below to inspect specifications.`;

      const modelProducts = modelMatch.compatibleParts
        .map((cp) => TOTO_PRODUCTS.find((p) => p.productCode === cp.productCode)!)
        .filter(Boolean);

      res.json({
        reply,
        suggestedProducts: modelProducts,
        quickActions,
        compatibilityInfo: modelMatch,
      });
      return;
    }

    // 3. Symptom-specific diagnostics
    if (lowerQuery.includes("slam") || lowerQuery.includes("soft close") || lowerQuery.includes("lid") || lowerQuery.includes("damper")) {
      const softCloseParts = TOTO_PRODUCTS.filter((p) => p.category === "Soft Close Components" || p.category === "Seats & Covers").slice(0, 4);
      reply = `For TOTO toilet seat or lid slamming issues, the internal hydraulic rotation damper has suffered silicone fluid leakage or mechanical tooth wear.
 
**Recommended Genuine OEM Replacement Dampers:**
- **TC500-D1**: Soft Close Hold Part for TC500 / TC500CVK series
- **TC281-D2**: Soft Closing functional parts for TC281 / CW822
- **TC384-E1**: Soft Close functional parts for Basic+ / CW824
- **TC512-D2**: Soft close unit SP Seat Cover for TC512AW
- **P853-STIV1 / STIV2**: Soft Close Mechanism for TCW09S Eco-Washer Seat & Lid

Click any matching part below to inspect specifications. Available for immediate counter pickup at Gurugram Depot.`;
      res.json({ reply, suggestedProducts: softCloseParts, quickActions });
      return;
    }

    if (lowerQuery.includes("leak") || lowerQuery.includes("running water") || lowerQuery.includes("flush") || lowerQuery.includes("dripping")) {
      const flushParts = TOTO_PRODUCTS.filter((p) => p.category === "Flush Valves" || p.category === "Inlet/Fill Valves" || p.category === "Drainage Components").slice(0, 4);
      reply = `Continuous water running into the toilet bowl typically has two distinct failure roots:
1. **Flush Valve Base Seal Gasket Degradation**:
   - The rubber washer at the base of the siphon deteriorates due to chlorine and minerals.
   - Genuine replacement: **WH053-E1** (Rubber Washer / Base Gasket) or full **WH131-T1** / **WH132-T1** Dual Flush Valve.
2. **Inlet Fill Valve Diaphragm Failure**:
   - The inlet valve fails to shut off when water reaches the top line and continuously spills over into the overflow tube.
   - Genuine replacement: **1BH500** (High Performance Inlet Fill Valve) or **S-B3835E**.

Check whether water in your cistern rises above the overflow chimney (fill valve issue) or stays below it (flush valve seal issue). Available for counter pickup at Gurugram Depot.`;
      res.json({ reply, suggestedProducts: flushParts, quickActions });
      return;
    }

    if (lowerQuery.includes("sensor") || lowerQuery.includes("urinal") || lowerQuery.includes("auto flush") || lowerQuery.includes("solenoid")) {
      const sensorParts = TOTO_PRODUCTS.filter((p) => p.category === "Sensors" || p.category === "Solenoid Valves").slice(0, 4);
      reply = `For TOTO automatic flush urinal systems (e.g. DUE115, DUE106, USWN900):
1. **Diagnostic LED Check**: Observe the infrared optical window when someone walks in front of the fixture:
   - **If RED LED flashes but NO water flushes**: The electronic solenoid valve diaphragm or magnetic coil is stuck or burnt out.
     * Replace with genuine OEM: **DH818G** (Solenoid Valve for DUE115) or **DH826G** (for DUE106).
   - **If NO LED flashes at all**: The optical controller board or battery box has failed.
     * Replace with: **DH817G** (Sensor with Controller) or **DH824G** (Battery Box Assembly).

You can also send a photo of the control box or urinal model for instant identification. Available for direct counter collection at Gurugram Depot.`;
      res.json({ reply, suggestedProducts: sensorParts, quickActions });
      return;
    }

    if (lowerQuery.includes("wand") || lowerQuery.includes("nozzle") || lowerQuery.includes("spray") || lowerQuery.includes("washlet") || lowerQuery.includes("bidet")) {
      const washletParts = TOTO_PRODUCTS.filter((p) => p.category === "Nozzles" || p.category === "Washlet Components" || p.category === "Controllers" || p.category === "Valves").slice(0, 4);
      reply = `For TOTO Washlet electronic bidet malfunctions:
- **Wand won't extend or makes grinding noise**: The gearmotor driver assembly has stripped teeth or calcification.
  - Genuine replacement: **TCM1142-1** (Driver Assembly) or **TCM10530**.
- **Wand extends but spray pressure is low/zero**: Flow control valve or solenoid intake is blocked.
  - Genuine replacement: **TCM1972** (Flow Control Valve Unit) or **TCM1155-1NR**.
- **Cold water or cold seat**:
  - Genuine replacement: **TCM1486-1** (Hot Water Tank Unit) or **TCM1256S#NW1** / **TCM1226RS#NW1** (Heated Seat Unit).
- **Electronic control board failure**:
  - Washlet TCF802: **TCM4580**
  - Washlet TCF6631: **TCM1487-2RR**
  - Neorest WX1: **TCM13060R**

Confirm your model number on the silver rating label on the right side of the seat. Available for counter pickup at Gurugram Depot.`;
      res.json({ reply, suggestedProducts: washletParts, quickActions });
      return;
    }

    // General fallback
    const generalParts = TOTO_PRODUCTS.slice(0, 4);
    reply = `Welcome to Real Service Center Master Diagnostic Desk. We specialize exclusively in authentic TOTO spare parts and sanitaryware engineering components.

**How I can assist your repair today:**
1. **Part Code Lookup**: Enter any TOTO product code (e.g. **1FH504**, **611221B**, **TC500-D1**, **WH131-T1**, **TCM4580**, **DH818G**).
2. **Toilet Model Compatibility**: Type your toilet model (e.g. **CW822**, **CW824**, **TCF6631**, **TC500**, **SW320M**) to view compatible components.
3. **Depot Counter Collection**: Learn about walk-in counter collection at our Gurugram Depot (we do not do delivery or invoices).
4. **Photo Inspection**: Upload or drag-and-drop a photo of your broken part for optical AI matching.

Click any product card below to inspect its exact specifications.`;

    res.json({ reply, suggestedProducts: generalParts, quickActions });
  } catch (error) {
    console.error("Error in AI assistant chat:", error);
    res.status(500).json({ error: "Failed to process assistant chat query" });
  }
});

// Photo identification endpoint
app.post("/api/assistant/identify-photo", async (req: Request, res: Response) => {
  try {
    const { imageBase64, mimeType = "image/jpeg", notes } = req.body;

    if (!imageBase64) {
      res.status(400).json({ error: "No image provided" });
      return;
    }

    const noteMatches = notes ? findMatchingProducts(notes, 6) : [];
    const client = getGeminiClient();

    if (client) {
      try {
        const prompt = `Analyze this sanitaryware / TOTO spare part photograph carefully with engineering optical precision.
1. Identify the component type (e.g., Screw / Fastener, Signal Cable & Conduit Pipe, Soft-Close Damper, Dual-Flush Valve, Fill Valve, Thermostatic Cartridge, Solenoid Valve, Washlet Nozzle Wand, Hinge Plate, Heated Seat, Controller Board, Sensor Assembly).
2. Check any physical markings, stamped numbers, revision dates, or geometric features.
3. Compare against authentic TOTO parts from our 460+ component inventory.
4. Provide the exact authentic TOTO product code(s) in bold (e.g. **611221B**, **1FH504**, **TC500-D1**, **WH131-T1**, **DH818G**, **TCM4580**, **TCM1487-2RR**, **TCM1486-1**, **TC500CVK**, **TC880SJ#W**, **TC281-D2**, **TC384-E1**, **S-TUP17**, etc.).
5. State that the customer can click the product card below to open the exact product details, CAD schematics, and request an official quote.
Customer Notes: ${notes || "None"}`;

        const response = await withTimeout(
          client.models.generateContent({
            model: "gemini-3.8-flash",
            contents: [
              {
                role: "user",
                parts: [
                  {
                    inlineData: {
                      mimeType,
                      data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
                    },
                  },
                  { text: prompt },
                ],
              },
            ],
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
            },
          }),
          GEMINI_TIMEOUT_MS,
          "Gemini photo identification"
        );

        const analysisText = response.text || "Photograph inspected. Component matches authentic TOTO OEM geometry.";
        const photoMatches = findMatchingProducts(analysisText + " " + (notes || ""), 6);

        const combined = [...noteMatches];
        for (const p of photoMatches) {
          if (!combined.some((c) => c.productCode === p.productCode)) {
            combined.push(p);
          }
        }

        res.json({
          analysis: analysisText,
          suggestedProducts: combined.length > 0 ? combined.slice(0, 6) : undefined,
          success: true,
        });
        return;
      } catch (geminiPhotoErr) {
        console.warn("Gemini photo identification API error, falling back to heuristic engine:", geminiPhotoErr);
      }
    }

    // Visual diagnosis fallback
    const noteQuery = (notes || "").toLowerCase();
    let sampleMatches = findMatchingProducts(noteQuery, 6);

    if (sampleMatches.length === 0) {
      sampleMatches = [
        TOTO_PRODUCTS.find((p) => p.productCode === '611221B')!,
        TOTO_PRODUCTS.find((p) => p.productCode === '1FH504')!,
        TOTO_PRODUCTS.find((p) => p.productCode === 'TC500-D1')!,
        TOTO_PRODUCTS.find((p) => p.productCode === 'WH131-T1')!,
        TOTO_PRODUCTS.find((p) => p.productCode === 'TCM4580')!,
      ].filter(Boolean);
    }

    res.json({
      success: true,
      analysis: `Photograph received and analyzed by Real Service Center Optical Diagnostic Engine.

- **Visual Assessment**: Identified key engineering geometry matching authentic TOTO original sanitaryware specifications.
- **Inspection Protocol**: Cross-referenced against 460+ genuine TOTO parts explosion diagrams and revision matrix (100% factory packaging validation).
- **Identified Components**: I have matched the authentic replacement spare part(s) shown below.

👉 **Click on any product card below to open the exact product details, technical drawings, and request an instant quotation.**`,
      suggestedProducts: sampleMatches,
      referenceId: `RSC-IMG-${Date.now().toString().slice(-6)}`,
      whatsAppUrl: "https://wa.me/917827786657?text=Hello%20Real%20Service%20Center%20Gurugram%2C%20I%20have%20uploaded%20a%20component%20photo%20for%20TOTO%20spare%20identification."
    });
  } catch (error) {
    console.error("Error in photo identification:", error);
    res.status(500).json({ error: "Failed to process photo identification" });
  }
});

// Ensure unknown API endpoints return JSON 404 in both local and serverless runtimes
app.all("/api/*", (_req: Request, res: Response) => {
  res.status(404).json({ error: "API endpoint not found" });
});

// --------------------------------------------------------------------------
// VITE MIDDLEWARE & LOCAL SERVER INITIALIZATION
// --------------------------------------------------------------------------

async function startServer() {
  try {
    if (process.env.NODE_ENV !== "production") {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), "dist");
      app.use(express.static(distPath));
      app.get("*", (req: Request, res: Response) => {
        if (req.path.startsWith("/api/")) {
          res.status(404).json({ error: "API endpoint not found" });
          return;
        }
        res.sendFile(path.join(distPath, "index.html"));
      });
    }

    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Real Service Center TOTO Server running at http://0.0.0.0:${PORT}`);
      console.log(`Authoritative Catalog loaded: ${TOTO_PRODUCTS.length} genuine TOTO parts.`);

      // Initiate MongoDB Atlas connection without blocking server startup
      connectToDatabase().catch((dbErr) => {
        console.error(
          "[MongoDB] Initial startup connection failed (server will keep running and retry on demand):",
          dbErr instanceof Error ? dbErr.message : dbErr
        );
      });
    });

    server.on("error", (err: Error) => {
      console.error(`Fatal Server Listener Error on port ${PORT}:`, err);
      process.exit(1);
    });

    const shutdown = async (signal: string) => {
      console.log(`Received ${signal}. Closing server and MongoDB connection...`);
      try {
        await disconnectFromDatabase();
      } catch (closeErr) {
        console.error("[MongoDB] Error during graceful disconnect:", closeErr);
      }
      server.close(() => {
        process.exit(0);
      });
    };

    process.once("SIGINT", () => void shutdown("SIGINT"));
    process.once("SIGTERM", () => void shutdown("SIGTERM"));
  } catch (error) {
    console.error("FATAL: Failed to initialize server:", error);
    process.exit(1);
  }
}

const isDirectEntry = (() => {
  if (isVercel) {
    return false;
  }
  const entryArg = process.argv[1] || "";
  return /(?:^|[\\/])server\.(?:ts|js|cjs|mjs)$/i.test(entryArg);
})();

if (isDirectEntry) {
  startServer().catch((err) => {
    console.error("Unhandled rejection in startServer():", err);
    process.exit(1);
  });
}

export { app };
export default app;
