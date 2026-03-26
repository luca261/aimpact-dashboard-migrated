import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  campaigns, InsertCampaign,
  contentItems, InsertContentItem,
  analyses, InsertAnalysis,
  workflowConnections, workflowExecutions,
  uploadedFiles, promptTemplates,
  errorLogs,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Campaigns
export async function getCampaigns(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(campaigns).where(eq(campaigns.userId, userId)).orderBy(desc(campaigns.createdAt));
}

export async function createCampaign(data: InsertCampaign) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(campaigns).values(data);
  return { id: result[0].insertId };
}

export async function updateCampaign(id: number, data: Partial<InsertCampaign>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(campaigns).set(data).where(eq(campaigns.id, id));
}

// Content
export async function getContentItems(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(contentItems).where(eq(contentItems.userId, userId)).orderBy(desc(contentItems.createdAt));
}

export async function createContentItem(data: InsertContentItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(contentItems).values(data);
  return { id: result[0].insertId };
}

export async function updateContentItem(id: number, data: Partial<InsertContentItem>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(contentItems).set(data).where(eq(contentItems.id, id));
}

// Analyses
export async function getAnalyses(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(analyses).where(eq(analyses.userId, userId)).orderBy(desc(analyses.createdAt));
}

export async function createAnalysis(data: InsertAnalysis) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(analyses).values(data);
  return { id: result[0].insertId };
}

// Workflow Connections
export async function getWorkflowConnections(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(workflowConnections).where(eq(workflowConnections.userId, userId)).orderBy(desc(workflowConnections.createdAt));
}

// Workflow Executions
export async function getRecentExecutions(limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(workflowExecutions).orderBy(desc(workflowExecutions.startedAt)).limit(limit);
}

// Error Logs
export async function getErrorLogs(limit = 100) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(errorLogs).orderBy(desc(errorLogs.createdAt)).limit(limit);
}

export async function createErrorLog(data: { source?: string; severity?: "low" | "medium" | "high" | "critical"; message: string; details?: any; workflowId?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(errorLogs).values(data);
}

export async function resolveError(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(errorLogs).set({ resolved: true, resolvedAt: new Date() }).where(eq(errorLogs.id, id));
}

// Prompt Templates
export async function getPromptTemplates(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(promptTemplates).where(eq(promptTemplates.userId, userId)).orderBy(desc(promptTemplates.createdAt));
}

export async function createPromptTemplate(data: { userId: number; name: string; category?: string; template: string; variables?: any }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(promptTemplates).values(data);
  return { id: result[0].insertId };
}

// Uploaded Files
export async function getUploadedFiles(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(uploadedFiles).where(eq(uploadedFiles.userId, userId)).orderBy(desc(uploadedFiles.createdAt));
}

export async function createUploadedFile(data: { userId: number; filename: string; fileKey: string; url: string; mimeType?: string; size?: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(uploadedFiles).values(data);
  return { id: result[0].insertId };
}

// Dashboard stats
export async function getDashboardStats(userId: number) {
  const db = await getDb();
  if (!db) return { campaigns: 0, content: 0, activeCampaigns: 0, errors: 0 };
  const [campCount] = await db.select({ count: sql<number>`count(*)` }).from(campaigns).where(eq(campaigns.userId, userId));
  const [contentCount] = await db.select({ count: sql<number>`count(*)` }).from(contentItems).where(eq(contentItems.userId, userId));
  const [activeCount] = await db.select({ count: sql<number>`count(*)` }).from(campaigns).where(and(eq(campaigns.userId, userId), eq(campaigns.status, "active")));
  const [errorCount] = await db.select({ count: sql<number>`count(*)` }).from(errorLogs).where(eq(errorLogs.resolved, false));
  return {
    campaigns: campCount?.count ?? 0,
    content: contentCount?.count ?? 0,
    activeCampaigns: activeCount?.count ?? 0,
    errors: errorCount?.count ?? 0,
  };
}
