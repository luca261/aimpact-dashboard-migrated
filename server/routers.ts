import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";
import {
  getCampaigns, createCampaign, updateCampaign,
  getContentItems, createContentItem, updateContentItem,
  getAnalyses, createAnalysis,
  getErrorLogs, createErrorLog, resolveError,
  getPromptTemplates, createPromptTemplate,
  getUploadedFiles, createUploadedFile,
  getDashboardStats, getRecentExecutions,
  getWorkflowConnections,
} from "./db";
import {
  getWorkflows, getExecutions, activateWorkflow, deactivateWorkflow,
  checkN8nHealth, sendErrorToN8n, triggerWebhook,
} from "./n8n";
import { nanoid } from "nanoid";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  dashboard: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      return getDashboardStats(ctx.user.id);
    }),
    recentExecutions: protectedProcedure.query(async () => {
      return getRecentExecutions(20);
    }),
  }),

  campaigns: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getCampaigns(ctx.user.id);
    }),
    create: protectedProcedure.input(z.object({
      name: z.string().min(1),
      type: z.string().optional(),
      budget: z.number().optional(),
      startDate: z.date().optional(),
      endDate: z.date().optional(),
      config: z.any().optional(),
    })).mutation(async ({ ctx, input }) => {
      return createCampaign({ userId: ctx.user.id, ...input });
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      name: z.string().optional(),
      status: z.enum(["draft", "active", "paused", "completed"]).optional(),
      budget: z.number().optional(),
      spent: z.number().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      return updateCampaign(id, data);
    }),
  }),

  content: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getContentItems(ctx.user.id);
    }),
    create: protectedProcedure.input(z.object({
      title: z.string().min(1),
      body: z.string().optional(),
      contentType: z.string().optional(),
      campaignId: z.number().optional(),
    })).mutation(async ({ ctx, input }) => {
      return createContentItem({ userId: ctx.user.id, ...input });
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      title: z.string().optional(),
      body: z.string().optional(),
      status: z.enum(["draft", "review", "approved", "published"]).optional(),
      seoScore: z.number().optional(),
      geoScore: z.number().optional(),
      eeatScore: z.number().optional(),
      accessibilityScore: z.number().optional(),
      voiceScore: z.number().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      return updateContentItem(id, data);
    }),
    scoreContent: protectedProcedure.input(z.object({
      text: z.string().min(10),
    })).mutation(async ({ input }) => {
      const result = await invokeLLM({
        messages: [
          {
            role: "system",
            content: `You are an expert content analyst. Score the provided content on 5 dimensions from 0-100:
1. SEO - keyword optimization, meta structure, heading hierarchy, internal linking signals
2. GEO/AGEO - answer-first summaries, chunking quality, citation-worthiness, entity salience for AI engines
3. E-E-A-T - expertise signals, experience markers, authoritativeness, trustworthiness
4. Accessibility - readability, alt text potential, heading structure, plain language
5. Voice - conversational query coverage, short answer blocks, question-led headings
Return JSON with scores and brief findings per dimension.`
          },
          { role: "user", content: input.text.substring(0, 8000) }
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "content_scores",
            strict: true,
            schema: {
              type: "object",
              properties: {
                seo: { type: "object", properties: { score: { type: "number" }, findings: { type: "string" } }, required: ["score", "findings"], additionalProperties: false },
                geo: { type: "object", properties: { score: { type: "number" }, findings: { type: "string" } }, required: ["score", "findings"], additionalProperties: false },
                eeat: { type: "object", properties: { score: { type: "number" }, findings: { type: "string" } }, required: ["score", "findings"], additionalProperties: false },
                accessibility: { type: "object", properties: { score: { type: "number" }, findings: { type: "string" } }, required: ["score", "findings"], additionalProperties: false },
                voice: { type: "object", properties: { score: { type: "number" }, findings: { type: "string" } }, required: ["score", "findings"], additionalProperties: false },
              },
              required: ["seo", "geo", "eeat", "accessibility", "voice"],
              additionalProperties: false,
            },
          },
        },
      });
      const content = result.choices[0]?.message?.content;
      return JSON.parse(typeof content === "string" ? content : "{}");
    }),
    publish: protectedProcedure.input(z.object({
      id: z.number(),
      title: z.string(),
      body: z.string(),
    })).mutation(async ({ input }) => {
      // Trigger n8n publish workflow via webhook
      const webhookResult = await triggerWebhook("content-publish", {
        contentId: input.id,
        title: input.title,
        body: input.body.substring(0, 5000),
        publishedAt: new Date().toISOString(),
      });
      return { published: true, n8nTriggered: webhookResult.success, webhookResult };
    }),
  }),

  geoChecker: router({
    analyze: protectedProcedure.input(z.object({
      text: z.string().min(10),
      url: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const result = await invokeLLM({
        messages: [
          {
            role: "system",
            content: `You are an expert GEO/AGEO readiness analyst. Analyze the provided content against these criteria:

1. SEO Readiness (0-100): keyword density, meta structure, heading hierarchy, internal linking signals, schema markup potential
2. GEO/AGEO Readiness (0-100): answer-first summaries, content chunking quality, citation-worthiness, entity salience, AI engine compatibility
3. E-E-A-T Signals (0-100): expertise markers, experience evidence, authority signals, trust indicators, author credibility
4. Accessibility (0-100): readability grade, plain language usage, heading structure, alt text potential, content structure
5. Voice Search Readiness (0-100): conversational query coverage, featured snippet potential, short answer blocks, question-led headings

For each dimension, provide:
- A score (0-100)
- 2-3 specific findings
- 2-3 actionable recommendations

Also provide an overall assessment and top 3 priority actions.`
          },
          { role: "user", content: input.text.substring(0, 10000) }
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "geo_analysis",
            strict: true,
            schema: {
              type: "object",
              properties: {
                overallScore: { type: "number" },
                overallAssessment: { type: "string" },
                dimensions: {
                  type: "object",
                  properties: {
                    seo: { type: "object", properties: { score: { type: "number" }, findings: { type: "array", items: { type: "string" } }, recommendations: { type: "array", items: { type: "string" } } }, required: ["score", "findings", "recommendations"], additionalProperties: false },
                    geo: { type: "object", properties: { score: { type: "number" }, findings: { type: "array", items: { type: "string" } }, recommendations: { type: "array", items: { type: "string" } } }, required: ["score", "findings", "recommendations"], additionalProperties: false },
                    eeat: { type: "object", properties: { score: { type: "number" }, findings: { type: "array", items: { type: "string" } }, recommendations: { type: "array", items: { type: "string" } } }, required: ["score", "findings", "recommendations"], additionalProperties: false },
                    accessibility: { type: "object", properties: { score: { type: "number" }, findings: { type: "array", items: { type: "string" } }, recommendations: { type: "array", items: { type: "string" } } }, required: ["score", "findings", "recommendations"], additionalProperties: false },
                    voice: { type: "object", properties: { score: { type: "number" }, findings: { type: "array", items: { type: "string" } }, recommendations: { type: "array", items: { type: "string" } } }, required: ["score", "findings", "recommendations"], additionalProperties: false },
                  },
                  required: ["seo", "geo", "eeat", "accessibility", "voice"],
                  additionalProperties: false,
                },
                priorityActions: { type: "array", items: { type: "string" } },
              },
              required: ["overallScore", "overallAssessment", "dimensions", "priorityActions"],
              additionalProperties: false,
            },
          },
        },
      });
      const content = result.choices[0]?.message?.content;
      const parsed = JSON.parse(typeof content === "string" ? content : "{}");
      await createAnalysis({
        userId: ctx.user.id,
        type: "geo-ageo",
        inputText: input.text.substring(0, 5000),
        inputUrl: input.url,
        scores: parsed.dimensions,
        findings: parsed,
        recommendations: parsed.priorityActions,
        overallScore: parsed.overallScore,
      });
      return parsed;
    }),
    history: protectedProcedure.query(async ({ ctx }) => {
      return getAnalyses(ctx.user.id);
    }),
  }),

  aiTools: router({
    generateContent: protectedProcedure.input(z.object({
      prompt: z.string().min(1),
      type: z.enum(["blog", "social", "ad", "email", "seo", "serp", "transform"]),
    })).mutation(async ({ input }) => {
      const result = await invokeLLM({
        messages: [
          { role: "system", content: `You are an expert ${input.type} content writer. Generate high-quality, engaging content based on the user's prompt. Output clean, well-structured content.` },
          { role: "user", content: input.prompt }
        ],
      });
      return { content: result.choices[0]?.message?.content ?? "" };
    }),
    keywordAnalysis: protectedProcedure.input(z.object({
      keyword: z.string().min(1),
    })).mutation(async ({ input }) => {
      const result = await invokeLLM({
        messages: [
          { role: "system", content: "You are an SEO keyword analyst. Analyze the given keyword and return structured data." },
          { role: "user", content: `Analyze the keyword: "${input.keyword}"` }
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "keyword_analysis",
            strict: true,
            schema: {
              type: "object",
              properties: {
                keyword: { type: "string" },
                difficulty: { type: "number" },
                searchIntent: { type: "string" },
                relatedKeywords: { type: "array", items: { type: "string" } },
                contentSuggestions: { type: "array", items: { type: "string" } },
                competitorInsights: { type: "string" },
              },
              required: ["keyword", "difficulty", "searchIntent", "relatedKeywords", "contentSuggestions", "competitorInsights"],
              additionalProperties: false,
            },
          },
        },
      });
      const content = result.choices[0]?.message?.content;
      return JSON.parse(typeof content === "string" ? content : "{}");
    }),
    promptBuilder: protectedProcedure.input(z.object({
      name: z.string().min(1),
      template: z.string().min(1),
      variables: z.record(z.string(), z.string()).optional(),
      category: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      return createPromptTemplate({
        userId: ctx.user.id,
        name: input.name,
        template: input.template,
        variables: input.variables,
        category: input.category,
      });
    }),
  }),

  n8n: router({
    workflows: protectedProcedure.query(async () => {
      return getWorkflows();
    }),
    executions: protectedProcedure.input(z.object({
      limit: z.number().optional(),
    }).optional()).query(async ({ input }) => {
      return getExecutions(input?.limit ?? 50);
    }),
    health: protectedProcedure.query(async () => {
      return checkN8nHealth();
    }),
    activate: protectedProcedure.input(z.object({ id: z.string() })).mutation(async ({ input }) => {
      return activateWorkflow(input.id);
    }),
    deactivate: protectedProcedure.input(z.object({ id: z.string() })).mutation(async ({ input }) => {
      return deactivateWorkflow(input.id);
    }),
    triggerWebhook: protectedProcedure.input(z.object({
      path: z.string(),
      payload: z.any(),
    })).mutation(async ({ input }) => {
      return triggerWebhook(input.path, input.payload);
    }),
  }),

  errors: router({
    list: protectedProcedure.query(async () => {
      return getErrorLogs(100);
    }),
    resolve: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      return resolveError(input.id);
    }),
    report: protectedProcedure.input(z.object({
      source: z.string(),
      message: z.string(),
      severity: z.enum(["low", "medium", "high", "critical"]).optional(),
      details: z.any().optional(),
    })).mutation(async ({ input }) => {
      await createErrorLog(input);
      // Also forward to n8n error webhook
      await sendErrorToN8n({
        source: input.source,
        message: input.message,
        severity: input.severity,
        details: input.details,
      });
      return { logged: true };
    }),
  }),

  prompts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getPromptTemplates(ctx.user.id);
    }),
    create: protectedProcedure.input(z.object({
      name: z.string().min(1),
      category: z.string().optional(),
      template: z.string().min(1),
      variables: z.any().optional(),
    })).mutation(async ({ ctx, input }) => {
      return createPromptTemplate({ userId: ctx.user.id, ...input });
    }),
  }),

  files: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUploadedFiles(ctx.user.id);
    }),
    upload: protectedProcedure.input(z.object({
      filename: z.string(),
      content: z.string(), // base64 encoded
      mimeType: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.content, "base64");
      const fileKey = `uploads/${ctx.user.id}/${nanoid()}-${input.filename}`;
      const { url } = await storagePut(fileKey, buffer, input.mimeType || "application/octet-stream");
      const result = await createUploadedFile({
        userId: ctx.user.id,
        filename: input.filename,
        fileKey,
        url,
        mimeType: input.mimeType,
        size: buffer.length,
      });
      return { id: result.id, url, fileKey };
    }),
  }),

  workflows: router({
    connections: protectedProcedure.query(async ({ ctx }) => {
      return getWorkflowConnections(ctx.user.id);
    }),
    executions: protectedProcedure.query(async () => {
      return getRecentExecutions(50);
    }),
  }),
});

export type AppRouter = typeof appRouter;
