import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock LLM to avoid real API calls in tests
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [{
      message: {
        content: JSON.stringify({
          overallScore: 72,
          overallAssessment: "Good content with room for improvement",
          dimensions: {
            seo: { score: 75, findings: ["Good keyword usage"], recommendations: ["Add more internal links"] },
            geo: { score: 68, findings: ["Answer-first structure present"], recommendations: ["Improve entity salience"] },
            eeat: { score: 80, findings: ["Strong expertise signals"], recommendations: ["Add author bio"] },
            accessibility: { score: 70, findings: ["Good heading structure"], recommendations: ["Improve readability"] },
            voice: { score: 65, findings: ["Some conversational queries"], recommendations: ["Add FAQ section"] },
          },
          priorityActions: ["Improve GEO chunking", "Add FAQ section", "Strengthen entity salience"],
        })
      }
    }]
  }),
}));

// Mock n8n to avoid real API calls in tests
vi.mock("./n8n", () => ({
  getWorkflows: vi.fn().mockResolvedValue([
    { id: "wf1", name: "Content Publisher", active: true, updatedAt: new Date().toISOString() },
    { id: "wf2", name: "Error Logger", active: false, updatedAt: new Date().toISOString() },
  ]),
  getExecutions: vi.fn().mockResolvedValue([
    { id: "ex1", workflowId: "wf1", status: "success", startedAt: new Date().toISOString() },
    { id: "ex2", workflowId: "wf2", status: "error", startedAt: new Date().toISOString() },
  ]),
  activateWorkflow: vi.fn().mockResolvedValue({ success: true }),
  deactivateWorkflow: vi.fn().mockResolvedValue({ success: true }),
  checkN8nHealth: vi.fn().mockResolvedValue({ healthy: true, workflowCount: 2 }),
  sendErrorToN8n: vi.fn().mockResolvedValue({ success: true }),
  triggerWebhook: vi.fn().mockResolvedValue({ success: true }),
}));

// Mock DB helpers
vi.mock("./db", async (importOriginal) => {
  const original = await importOriginal<typeof import("./db")>();
  return {
    ...original,
    getDashboardStats: vi.fn().mockResolvedValue({ campaigns: 3, content: 8, activeCampaigns: 2, errors: 1 }),
    getCampaigns: vi.fn().mockResolvedValue([]),
    createCampaign: vi.fn().mockResolvedValue({ id: 1 }),
    updateCampaign: vi.fn().mockResolvedValue(undefined),
    getContentItems: vi.fn().mockResolvedValue([]),
    createContentItem: vi.fn().mockResolvedValue({ id: 1 }),
    updateContentItem: vi.fn().mockResolvedValue(undefined),
    getAnalyses: vi.fn().mockResolvedValue([]),
    createAnalysis: vi.fn().mockResolvedValue({ id: 1 }),
    getErrorLogs: vi.fn().mockResolvedValue([]),
    createErrorLog: vi.fn().mockResolvedValue(undefined),
    resolveError: vi.fn().mockResolvedValue(undefined),
    getPromptTemplates: vi.fn().mockResolvedValue([]),
    createPromptTemplate: vi.fn().mockResolvedValue({ id: 1 }),
    getUploadedFiles: vi.fn().mockResolvedValue([]),
    createUploadedFile: vi.fn().mockResolvedValue({ id: 1 }),
    getRecentExecutions: vi.fn().mockResolvedValue([]),
    getWorkflowConnections: vi.fn().mockResolvedValue([]),
  };
});

// Mock storage
vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ key: "test-key", url: "https://cdn.example.com/test.pdf" }),
}));

function makeCtx(role: "user" | "admin" = "user"): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      name: "Test User",
      email: "test@aimpact.co",
      loginMethod: "manus",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("auth", () => {
  it("me returns null for unauthenticated context", async () => {
    const ctx: TrpcContext = { user: null, req: { protocol: "https", headers: {} } as any, res: {} as any };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("logout clears session cookie", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});

describe("dashboard", () => {
  it("stats returns campaign and content counts", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const stats = await caller.dashboard.stats();
    expect(stats.campaigns).toBe(3);
    expect(stats.content).toBe(8);
    expect(stats.activeCampaigns).toBe(2);
    expect(stats.errors).toBe(1);
  });
});

describe("campaigns", () => {
  it("list returns empty array", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.campaigns.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("create campaign with name and type", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.campaigns.create({ name: "Test Campaign", type: "seo" });
    expect(result.id).toBe(1);
  });

  it("update campaign status", async () => {
    const caller = appRouter.createCaller(makeCtx());
    await expect(caller.campaigns.update({ id: 1, status: "active" })).resolves.not.toThrow();
  });
});

describe("content", () => {
  it("list returns empty array", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.content.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("create content item", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.content.create({ title: "Test Article", body: "Test body content" });
    expect(result.id).toBe(1);
  });

  it("scoreContent returns 5-dimension scores", async () => {
    const { invokeLLM } = await import("./_core/llm");
    vi.mocked(invokeLLM).mockResolvedValueOnce({
      choices: [{
        message: {
          content: JSON.stringify({
            seo: { score: 75, findings: "Good keyword usage" },
            geo: { score: 68, findings: "Answer-first structure present" },
            eeat: { score: 80, findings: "Strong expertise signals" },
            accessibility: { score: 70, findings: "Good heading structure" },
            voice: { score: 65, findings: "Some conversational queries" },
          })
        }
      }]
    } as any);
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.content.scoreContent({ text: "This is a test article about AI marketing automation and SEO optimization for modern businesses." });
    expect(result).toHaveProperty("seo");
    expect(result).toHaveProperty("geo");
    expect(result).toHaveProperty("eeat");
    expect(result).toHaveProperty("accessibility");
    expect(result).toHaveProperty("voice");
  });

  it("publish triggers n8n webhook", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.content.publish({ id: 1, title: "Test", body: "Test body" });
    expect(result.published).toBe(true);
    expect(result.n8nTriggered).toBe(true);
  });
});

describe("geoChecker", () => {
  it("analyze returns GEO analysis with all dimensions", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.geoChecker.analyze({
      text: "AiMPACT is the world's first agentic AI consultancy. We combine decades of expertise with AI innovation for purpose-driven business growth. Our GEO optimization service helps brands achieve visibility in AI-powered search engines.",
    });
    expect(result.overallScore).toBe(72);
    expect(result.dimensions).toHaveProperty("seo");
    expect(result.dimensions).toHaveProperty("geo");
    expect(result.dimensions).toHaveProperty("eeat");
    expect(result.dimensions).toHaveProperty("accessibility");
    expect(result.dimensions).toHaveProperty("voice");
    expect(result.priorityActions).toHaveLength(3);
  });

  it("history returns analyses list", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.geoChecker.history();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("n8n", () => {
  it("health check returns healthy status", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.n8n.health();
    expect(result.healthy).toBe(true);
    expect(result.workflowCount).toBe(2);
  });

  it("workflows returns list", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.n8n.workflows();
    expect(result).toHaveLength(2);
    expect(result[0].name).toBe("Content Publisher");
  });

  it("executions returns list", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.n8n.executions({ limit: 10 });
    expect(result).toHaveLength(2);
    expect(result[0].status).toBe("success");
  });

  it("activate workflow", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.n8n.activate({ id: "wf1" });
    expect(result.success).toBe(true);
  });

  it("deactivate workflow", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.n8n.deactivate({ id: "wf2" });
    expect(result.success).toBe(true);
  });
});

describe("errors", () => {
  it("list returns error logs", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.errors.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("resolve marks error as resolved", async () => {
    const caller = appRouter.createCaller(makeCtx());
    await expect(caller.errors.resolve({ id: 1 })).resolves.not.toThrow();
  });

  it("report logs error and forwards to n8n", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.errors.report({ source: "test", message: "Test error", severity: "medium" });
    expect(result.logged).toBe(true);
  });
});

describe("prompts", () => {
  it("list returns templates", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.prompts.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("create saves template", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.prompts.create({ name: "SEO Blog", template: "Write a blog about {{topic}}", category: "seo" });
    expect(result.id).toBe(1);
  });
});

describe("files", () => {
  it("list returns uploaded files", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.files.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("upload stores file to S3 and returns URL", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const content = Buffer.from("test file content").toString("base64");
    const result = await caller.files.upload({ filename: "test.txt", content, mimeType: "text/plain" });
    expect(result.url).toContain("https://");
    expect(result.id).toBe(1);
  });
});

describe("aiTools", () => {
  it("generateContent returns content string", async () => {
    const caller = appRouter.createCaller(makeCtx());
    const result = await caller.aiTools.generateContent({ prompt: "Write about AI marketing", type: "blog" });
    expect(typeof result.content === "string" || Array.isArray(result.content)).toBe(true);
  });
});
