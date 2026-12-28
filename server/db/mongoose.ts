import dns from 'node:dns';

if (!process.env.VERCEL) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

import mongoose, { type ConnectOptions, type Mongoose } from "mongoose";

export const MONGODB_DB_NAME = "realservicecenter";

const MAX_RECONNECT_ATTEMPTS = 6;
const BASE_RECONNECT_DELAY_MS = 2000;
const MAX_RECONNECT_DELAY_MS = 30000;

export type DatabaseConnectionState =
  | "disconnected"
  | "connected"
  | "connecting"
  | "disconnecting";

export interface DatabaseStatus {
  configured: boolean;
  connected: boolean;
  state: DatabaseConnectionState;
  readyState: number;
  database: string;
  lastError: string | null;
}

export interface DatabaseVerificationResult extends DatabaseStatus {
  verified: boolean;
  latencyMs: number | null;
  checkedAt: string;
}

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
  listenersAttached: boolean;
  isShuttingDown: boolean;
  reconnectAttempts: number;
  reconnectTimer: ReturnType<typeof setTimeout> | null;
  lastError: string | null;
}

declare global {
  // eslint-disable-next-line no-var
  var __realServiceCenterMongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis.__realServiceCenterMongooseCache ?? {
  conn: null,
  promise: null,
  listenersAttached: false,
  isShuttingDown: false,
  reconnectAttempts: 0,
  reconnectTimer: null,
  lastError: null,
};

globalThis.__realServiceCenterMongooseCache = cache;

const READY_STATE_LABELS: Record<number, DatabaseConnectionState> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

function sanitizeErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? "Unknown database error");
  return raw
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi, "[REDACTED_MONGODB_URI]")
    .replace(/(password|pwd|pass)=([^&\s]+)/gi, "$1=[REDACTED]");
}

function getMongoUri(): string | null {
  const rawUri = process.env.MONGODB_URI;
  if (!rawUri || !rawUri.trim()) {
    return null;
  }
  return rawUri.trim();
}

function isValidMongoUri(uri: string): boolean {
  return uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://");
}

function clearReconnectTimer(): void {
  if (cache.reconnectTimer) {
    clearTimeout(cache.reconnectTimer);
    cache.reconnectTimer = null;
  }
}

function isServerlessRuntime(): boolean {
  return process.env.VERCEL === "1" || process.env.VERCEL === "true";
}

function scheduleReconnect(): void {
  if (isServerlessRuntime() || cache.isShuttingDown || cache.reconnectTimer || cache.promise) {
    return;
  }

  const uri = getMongoUri();
  if (!uri || !isValidMongoUri(uri)) {
    return;
  }

  if (cache.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
    console.warn(
      `[MongoDB] Reached maximum reconnect attempts (${MAX_RECONNECT_ATTEMPTS}). Waiting for next explicit request.`
    );
    return;
  }

  cache.reconnectAttempts += 1;
  const delayMs = Math.min(
    BASE_RECONNECT_DELAY_MS * Math.pow(2, cache.reconnectAttempts - 1),
    MAX_RECONNECT_DELAY_MS
  );

  console.warn(
    `[MongoDB] Scheduling reconnect attempt ${cache.reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS} in ${delayMs}ms...`
  );

  cache.reconnectTimer = setTimeout(() => {
    cache.reconnectTimer = null;
    if (cache.isShuttingDown || mongoose.connection.readyState === 1 || cache.promise) {
      return;
    }
    connectToDatabase().catch((err) => {
      console.warn(`[MongoDB] Reconnect attempt ${cache.reconnectAttempts} unsuccessful: ${sanitizeErrorMessage(err)}`);
    });
  }, delayMs);

  // Do not keep the Node process alive solely for background reconnect timers.
  if (typeof cache.reconnectTimer.unref === "function") {
    cache.reconnectTimer.unref();
  }
}

function attachConnectionListeners(): void {
  if (cache.listenersAttached) {
    return;
  }
  cache.listenersAttached = true;

  mongoose.connection.on("connected", () => {
    cache.reconnectAttempts = 0;
    cache.lastError = null;
    clearReconnectTimer();
    const activeDb = mongoose.connection.db?.databaseName || MONGODB_DB_NAME;
    console.log(`[MongoDB] Connected to database "${activeDb}".`);
  });

  mongoose.connection.on("reconnected", () => {
    cache.reconnectAttempts = 0;
    cache.lastError = null;
    clearReconnectTimer();
    const activeDb = mongoose.connection.db?.databaseName || MONGODB_DB_NAME;
    console.log(`[MongoDB] Reconnected to database "${activeDb}".`);
  });

  mongoose.connection.on("error", (err) => {
    const safeMsg = sanitizeErrorMessage(err);
    cache.lastError = safeMsg;
    // Avoid duplicate error logs when connectToDatabase() is already awaiting and reporting this failure
    if (!cache.promise) {
      console.error(`[MongoDB] Connection error: ${safeMsg}`);
    }
  });

  mongoose.connection.on("disconnected", () => {
    cache.conn = null;
    if (!cache.isShuttingDown) {
      console.warn("[MongoDB] Disconnected from MongoDB Atlas.");
      scheduleReconnect();
    } else {
      console.log("[MongoDB] Disconnected cleanly during shutdown.");
    }
  });
}

/**
 * Connects to MongoDB Atlas using `process.env.MONGODB_URI` and reuses the
 * cached Mongoose connection across requests and hot reloads.
 */
export async function connectToDatabase(): Promise<Mongoose> {
  attachConnectionListeners();

  // Reuse an already-established healthy connection
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  // Reuse an in-flight connection attempt to avoid opening duplicate sockets
  if (cache.promise) {
    return cache.promise;
  }

  const uri = getMongoUri();
  if (!uri) {
    const msg = "MONGODB_URI environment variable is not configured.";
    cache.lastError = msg;
    throw new Error(msg);
  }

  if (!isValidMongoUri(uri)) {
    const msg = "MONGODB_URI must start with 'mongodb://' or 'mongodb+srv://'.";
    cache.lastError = msg;
    throw new Error(msg);
  }

  cache.isShuttingDown = false;
  clearReconnectTimer();

  const serverless = isServerlessRuntime();
  const options: ConnectOptions = {
    dbName: MONGODB_DB_NAME,
    maxPoolSize: serverless ? 5 : 10,
    minPoolSize: serverless ? 0 : 1,
    serverSelectionTimeoutMS: 8000,
    socketTimeoutMS: 45000,
    heartbeatFrequencyMS: 10000,
    retryWrites: true,
  };

  cache.promise = mongoose
    .connect(uri, options)
    .then((mongooseInstance) => {
      cache.conn = mongooseInstance;
      cache.lastError = null;
      cache.reconnectAttempts = 0;
      return mongooseInstance;
    })
    .catch((error) => {
      const safeMsg = sanitizeErrorMessage(error);
      cache.conn = null;
      cache.lastError = safeMsg;
      throw new Error(`Failed to connect to MongoDB Atlas: ${safeMsg}`);
    })
    .finally(() => {
      cache.promise = null;
    });

  return cache.promise;
}

/**
 * Returns the current MongoDB connection state without exposing credentials.
 */
export function getDatabaseStatus(): DatabaseStatus {
  const readyState = mongoose.connection.readyState;
  const activeDb = mongoose.connection.db?.databaseName || MONGODB_DB_NAME;

  return {
    configured: Boolean(getMongoUri()),
    connected: readyState === 1,
    state: READY_STATE_LABELS[readyState] ?? "disconnected",
    readyState,
    database: activeDb,
    lastError: cache.lastError,
  };
}

/**
 * Verifies live connectivity to MongoDB Atlas by issuing a lightweight `ping`
 * command against the `realservicecenter` database.
 */
export async function verifyDatabaseConnection(): Promise<DatabaseVerificationResult> {
  const checkedAt = new Date().toISOString();
  const start = Date.now();

  try {
    await connectToDatabase();
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("MongoDB connection established without an active database handle.");
    }

    await db.admin().ping();
    const latencyMs = Date.now() - start;

    return {
      ...getDatabaseStatus(),
      verified: true,
      latencyMs,
      checkedAt,
    };
  } catch (error) {
    const safeMsg = sanitizeErrorMessage(error);
    cache.lastError = safeMsg;

    return {
      ...getDatabaseStatus(),
      connected: false,
      verified: false,
      latencyMs: null,
      lastError: safeMsg,
      checkedAt,
    };
  }
}

/**
 * Gracefully closes the Mongoose connection on server shutdown.
 */
export async function disconnectFromDatabase(): Promise<void> {
  cache.isShuttingDown = true;
  clearReconnectTimer();
  cache.promise = null;

  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  cache.conn = null;
}
