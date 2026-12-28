import assert from "node:assert/strict";
import dotenv from "dotenv";
import {
  connectToDatabase,
  disconnectFromDatabase,
  verifyDatabaseConnection,
} from "../db/mongoose.js";
import { EnquiryModel } from "../models/Enquiry.js";
import { ReviewModel } from "../models/Review.js";

dotenv.config();

interface StepResult {
  name: string;
  passed: boolean;
  detail: string;
}

const results: StepResult[] = [];

function record(name: string, passed: boolean, detail: string) {
  results.push({ name, passed, detail });
  const icon = passed ? "PASS" : "FAIL";
  console.log(`[${icon}] ${name}: ${detail}`);
}

async function runDirectMongooseVerification(): Promise<void> {
  const tag = `AUDIT-${Date.now()}`;
  const testEnquiryId = `RSC-VERIFY-${tag}`;
  const testReviewId = `REV-VERIFY-${tag}`;

  try {
    // 1. Connection & Ping
    const status = await verifyDatabaseConnection();
    assert.equal(status.verified, true, status.lastError || "MongoDB ping failed");
    assert.equal(status.database, "realservicecenter");
    record(
      "Connection & Ping",
      true,
      `Connected to "${status.database}" in ${status.latencyMs}ms`
    );

    await connectToDatabase();

    // 2. Enquiry CRUD
    const createdEnquiry = await EnquiryModel.create({
      id: testEnquiryId,
      customerName: "Phase 1 Verify User",
      phone: "+91 90000 00001",
      email: "verify-enquiry@example.com",
      company: "Audit Verification",
      message: "Temporary Phase 1 verification record",
      status: "NEW",
      items: [
        {
          productCode: "WH131-T1",
          description: "Test verification item",
          category: "Flush Valves",
          quantity: 1,
        },
      ],
    });
    assert.equal(createdEnquiry.id, testEnquiryId);

    const fetchedEnquiry = await EnquiryModel.findOne({ id: testEnquiryId });
    assert.ok(fetchedEnquiry, "Created enquiry could not be read back");
    assert.equal(fetchedEnquiry.status, "NEW");

    const updatedEnquiry = await EnquiryModel.findOneAndUpdate(
      { id: testEnquiryId },
      { $set: { status: "QUOTED", isArchived: true } },
      { returnDocument: "after", runValidators: true }
    );
    assert.equal(updatedEnquiry?.status, "QUOTED");
    assert.equal(updatedEnquiry?.isArchived, true);
    record("Enquiry CRUD", true, "Create, read, and status update verified");

    // 3. Invalid Enquiry handling
    let enquiryValidationCaught = false;
    try {
      await EnquiryModel.create({
        id: `RSC-INVALID-${tag}`,
        customerName: "",
        phone: "12",
        status: "NOT_A_REAL_STATUS" as never,
      });
    } catch {
      enquiryValidationCaught = true;
    }
    assert.equal(enquiryValidationCaught, true, "Invalid enquiry should fail validation");
    record("Enquiry Validation", true, "Rejected invalid status/missing required fields");

    // 4. Review CRUD & privacy projection
    const createdReview = await ReviewModel.create({
      id: testReviewId,
      author: "Phase 1 Verify Reviewer",
      roleOrLocation: "Audit",
      rating: 5,
      comment: "Temporary Phase 1 review verification record",
      customerEmail: "private-verify@example.com",
      customerPhone: "+91 90000 00002",
    });
    assert.equal(createdReview.status, "PENDING_APPROVAL");

    const publicQueryPending = await ReviewModel.findOne({
      id: testReviewId,
      status: "APPROVED",
    }).select("-customerEmail -customerPhone");
    assert.equal(publicQueryPending, null, "Pending review must not appear in public query");

    const adminView = await ReviewModel.findOne({ id: testReviewId }).select(
      "+customerEmail +customerPhone"
    );
    assert.equal(adminView?.customerEmail, "private-verify@example.com");

    const approvedReview = await ReviewModel.findOneAndUpdate(
      { id: testReviewId },
      { $set: { status: "APPROVED", approvedAt: new Date() } },
      { returnDocument: "after" }
    );
    assert.equal(approvedReview?.status, "APPROVED");

    const publicApproved = await ReviewModel.findOne({
      id: testReviewId,
      status: "APPROVED",
    }).select("-customerEmail -customerPhone");
    assert.ok(publicApproved, "Approved review must be readable publicly");
    assert.equal(publicApproved.customerEmail, undefined);
    assert.equal(publicApproved.customerPhone, undefined);

    const rejectedReview = await ReviewModel.findOneAndUpdate(
      { id: testReviewId },
      { $set: { status: "REJECTED" } },
      { returnDocument: "after" }
    );
    assert.equal(rejectedReview?.status, "REJECTED");
    record(
      "Review CRUD & Privacy",
      true,
      "Defaults to PENDING_APPROVAL, hides email/phone publicly, approve/reject verified"
    );

    // 5. Invalid Review handling
    let reviewValidationCaught = false;
    try {
      await ReviewModel.create({
        id: `REV-INVALID-${tag}`,
        author: "Bad Rating",
        rating: 9,
        comment: "Out of bounds rating",
      });
    } catch {
      reviewValidationCaught = true;
    }
    assert.equal(reviewValidationCaught, true, "Invalid review rating should fail validation");
    record("Review Validation", true, "Rejected out-of-range rating");
  } finally {
    // 6. Guaranteed cleanup of temporary test records
    const delEnq = await EnquiryModel.deleteMany({
      id: { $in: [testEnquiryId, `RSC-INVALID-${tag}`] },
    });
    const delRev = await ReviewModel.deleteMany({
      id: { $in: [testReviewId, `REV-INVALID-${tag}`] },
    });
    record(
      "Cleanup",
      true,
      `Deleted ${delEnq.deletedCount} test enquiry(ies) and ${delRev.deletedCount} test review(s)`
    );
    await disconnectFromDatabase();
  }
}

async function runApiVerification(baseUrl: string): Promise<void> {
  const api = async (path: string, init?: RequestInit, token?: string) => {
    const res = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers || {}),
      },
    });
    const text = await res.text();
    let json: unknown = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = text;
    }
    return { status: res.status, json };
  };

  let adminToken = process.env.ADMIN_TOKEN?.trim() || "";
  let createdSessionFromLogin = false;

  if (!adminToken && process.env.ADMIN_PASSWORD?.trim()) {
    const loginRes = await api("/api/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({
        username: process.env.ADMIN_USERNAME?.trim() || "admin",
        password: process.env.ADMIN_PASSWORD.trim(),
      }),
    });
    if (loginRes.status === 200) {
      adminToken = String((loginRes.json as Record<string, unknown>).token || "");
      createdSessionFromLogin = Boolean(adminToken);
    }
  }

  let createdEnquiryId: string | null = null;
  let createdReviewId: string | null = null;

  try {
    // 1. DB Health
    const dbHealth = await api("/api/health/db");
    const dbBody = dbHealth.json as Record<string, unknown>;
    assert.equal(dbHealth.status, 200, `Expected 200 from /api/health/db, got ${dbHealth.status}`);
    assert.equal(dbBody.verified, true);
    assert.equal(dbBody.database, "realservicecenter");
    record("API DB Health", true, `Verified "${dbBody.database}" (${dbBody.latencyMs}ms)`);

    // 2. Unauthenticated admin guard
    const unauthEnq = await api("/api/enquiries");
    assert.equal(unauthEnq.status, 401, "Unauthenticated GET /api/enquiries must return 401");
    const unauthRev = await api("/api/reviews?admin=true");
    assert.equal(unauthRev.status, 401, "Unauthenticated GET /api/reviews?admin=true must return 401");
    record("API Admin Auth Guard", true, "Protected endpoints reject unauthenticated requests with 401");

    if (!adminToken) {
      record(
        "API Authenticated Admin CRUD",
        false,
        "Skipped: set ADMIN_TOKEN or ADMIN_USERNAME/ADMIN_PASSWORD to test protected admin CRUD routes"
      );
      return;
    }

    // 3. Enquiry CRUD + masking
    const enqCreate = await api("/api/enquiries", {
      method: "POST",
      body: JSON.stringify({
        customerName: "Verify API User",
        phone: "+91 98111 22334",
        email: "verify-api@example.com",
        message: "Temporary API verification enquiry",
        status: "DISPATCHED", // attempt to spoof status -> must be ignored
        items: [
          {
            productCode: "WH131-T1",
            description: "Flush Valve",
            category: "Flush Valves",
            quantity: 1,
          },
        ],
      }),
    });
    assert.equal(enqCreate.status, 201);
    const createdEnq = enqCreate.json as Record<string, unknown>;
    createdEnquiryId = String(createdEnq.id);
    assert.equal(createdEnq.status, "NEW", "Server must enforce initial status NEW");

    const enqList = await api("/api/enquiries", undefined, adminToken);
    assert.equal(enqList.status, 200);
    assert.ok(
      (enqList.json as Array<Record<string, unknown>>).some((e) => e.id === createdEnquiryId)
    );

    const enqTrack = await api(`/api/enquiries/track/${encodeURIComponent(createdEnquiryId)}`);
    assert.equal(enqTrack.status, 200);
    const trackBody = enqTrack.json as Record<string, unknown>;
    assert.notEqual(trackBody.email, "verify-api@example.com", "Public tracking must mask email");
    assert.notEqual(trackBody.phone, "+91 98111 22334", "Public tracking must mask phone");

    const enqTrackMissing = await api("/api/enquiries/track/RSC-DOES-NOT-EXIST-999999");
    assert.equal(enqTrackMissing.status, 404, "Missing tracking ID must return 404");

    const enqPatch = await api(
      `/api/enquiries/${encodeURIComponent(createdEnquiryId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status: "QUOTED", aiSummary: "Verified via script" }),
      },
      adminToken
    );
    assert.equal(enqPatch.status, 200);
    assert.equal((enqPatch.json as Record<string, unknown>).status, "QUOTED");
    record("API Enquiry CRUD & Privacy", true, `Created ${createdEnquiryId}, masked track PII, updated status, 404 on missing`);

    // 4. Invalid Enquiry handling
    const badEnq = await api("/api/enquiries", {
      method: "POST",
      body: JSON.stringify({ customerName: { $gt: "" }, phone: "123" }),
    });
    assert.equal(badEnq.status, 400);
    const badEnqStatus = await api(
      `/api/enquiries/${encodeURIComponent(createdEnquiryId)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status: "BOGUS_STATUS" }),
      },
      adminToken
    );
    assert.equal(badEnqStatus.status, 400);
    record("API Enquiry Validation", true, "Rejected NoSQL operator object and invalid status");

    // 5. Review CRUD & privacy
    const revCreate = await api("/api/reviews", {
      method: "POST",
      body: JSON.stringify({
        author: "Verify API Reviewer",
        roleOrLocation: "Audit",
        rating: 5,
        comment: "Temporary API verification review",
        customerEmail: "secret-reviewer@example.com",
        customerPhone: "+91 99887 76655",
        status: "APPROVED", // attempt to spoof status -> must be ignored
      }),
    });
    assert.equal(revCreate.status, 201);
    const revData = revCreate.json as { review: Record<string, unknown>; reviewId: string };
    createdReviewId = revData.reviewId;
    assert.equal(revData.review.status, "PENDING_APPROVAL");
    assert.equal(revData.review.customerEmail, undefined);

    const pubBefore = await api("/api/reviews");
    assert.equal(pubBefore.status, 200);
    assert.ok(
      !(pubBefore.json as Array<Record<string, unknown>>).some((r) => r.id === createdReviewId),
      "Pending review must not be publicly visible"
    );

    const adminList = await api("/api/reviews?admin=true", undefined, adminToken);
    assert.equal(adminList.status, 200);
    const adminItem = (adminList.json as Array<Record<string, unknown>>).find(
      (r) => r.id === createdReviewId
    );
    assert.ok(adminItem, "Admin list must contain pending review");

    const revApprove = await api(
      `/api/reviews/${encodeURIComponent(createdReviewId)}/approve`,
      { method: "POST" },
      adminToken
    );
    assert.equal(revApprove.status, 200);

    const pubAfter = await api("/api/reviews");
    assert.equal(pubAfter.status, 200);
    const pubItem = (pubAfter.json as Array<Record<string, unknown>>).find(
      (r) => r.id === createdReviewId
    );
    assert.ok(pubItem, "Approved review must be publicly visible");
    assert.equal(pubItem.customerEmail, undefined, "Public review must not expose customerEmail");
    assert.equal(pubItem.customerPhone, undefined, "Public review must not expose customerPhone");

    const revReject = await api(
      `/api/reviews/${encodeURIComponent(createdReviewId)}/reject`,
      { method: "POST" },
      adminToken
    );
    assert.equal(revReject.status, 200);
    assert.equal((revReject.json as { review: Record<string, unknown> }).review.status, "REJECTED");

    const pubAfterReject = await api("/api/reviews");
    assert.ok(
      !(pubAfterReject.json as Array<Record<string, unknown>>).some((r) => r.id === createdReviewId),
      "Rejected review must not be publicly visible"
    );
    record(
      "API Review CRUD & Privacy",
      true,
      `Created ${createdReviewId} (PENDING_APPROVAL), verified public/admin visibility & email stripping, approve/reject`
    );

    // 6. Invalid Review handling
    const badRev = await api("/api/reviews", {
      method: "POST",
      body: JSON.stringify({ author: "Bad", rating: 10, comment: "Invalid" }),
    });
    assert.equal(badRev.status, 400);
    record("API Review Validation", true, "Rejected out-of-range rating");
  } finally {
    if (createdEnquiryId && adminToken) {
      const del = await api(
        `/api/enquiries/${encodeURIComponent(createdEnquiryId)}`,
        { method: "DELETE" },
        adminToken
      );
      record("API Enquiry Cleanup", del.status === 200, `Deleted ${createdEnquiryId} (HTTP ${del.status})`);
    }
    if (createdReviewId && adminToken) {
      const del = await api(
        `/api/reviews/${encodeURIComponent(createdReviewId)}`,
        { method: "DELETE" },
        adminToken
      );
      record("API Review Cleanup", del.status === 200, `Deleted ${createdReviewId} (HTTP ${del.status})`);
    }
    if (createdSessionFromLogin && adminToken) {
      await api("/api/admin/auth/logout", { method: "POST" }, adminToken);
    }
  }
}

async function main() {
  const apiArgIdx = process.argv.indexOf("--api");
  const apiUrl =
    (apiArgIdx !== -1 ? process.argv[apiArgIdx + 1] : undefined) || process.env.VERIFY_BASE_URL;

  try {
    if (apiUrl) {
      console.log(`Running MongoDB API verification against ${apiUrl}...`);
      await runApiVerification(apiUrl.replace(/\/$/, ""));
    } else if (process.env.MONGODB_URI && process.env.MONGODB_URI.trim()) {
      console.log("Running direct Mongoose verification against MongoDB Atlas...");
      await runDirectMongooseVerification();
    } else {
      console.error(
        "MONGODB_URI is not set in this shell. Run with either:\n" +
          "  1) VERIFY_BASE_URL=http://localhost:3000 npm run verify:mongodb\n" +
          "  2) npm run verify:mongodb -- --api http://localhost:3000\n" +
          "  3) MONGODB_URI=\"mongodb+srv://...\" npm run verify:mongodb"
      );
      process.exit(1);
    }
    console.log(`\nVerification complete: ${results.filter((r) => r.passed).length}/${results.length} checks passed.`);
  } catch (error) {
    console.error("Verification failed:", error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

void main();
