/**
 * n8n API Integration Helper
 * Connects to the user's n8n instance at Railway for live workflow data.
 */

const N8N_API_URL = () => (process.env.N8N_API_URL || "").replace(/\/+$/, "");
const N8N_API_KEY = () => process.env.N8N_API_KEY || "";
const N8N_ERROR_WEBHOOK_URL = () => process.env.N8N_ERROR_WEBHOOK_URL || "";

async function n8nFetch(path: string, options: RequestInit = {}) {
  const baseUrl = N8N_API_URL();
  const apiKey = N8N_API_KEY();
  if (!baseUrl || !apiKey) {
    throw new Error("n8n API credentials not configured");
  }
  const url = `${baseUrl}/api/v1${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "X-N8N-API-KEY": apiKey,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`n8n API error ${res.status}: ${text}`);
  }
  return res.json();
}

export interface N8nWorkflow {
  id: string;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  tags?: Array<{ id: string; name: string }>;
  nodes?: Array<{ type: string; name: string }>;
}

export interface N8nExecution {
  id: string;
  workflowId: string;
  finished: boolean;
  mode: string;
  startedAt: string;
  stoppedAt?: string;
  status: string;
  workflowData?: { name?: string };
}

export async function getWorkflows(): Promise<N8nWorkflow[]> {
  const data = await n8nFetch("/workflows?limit=250");
  return data.data || [];
}

export async function getWorkflow(id: string): Promise<N8nWorkflow> {
  return n8nFetch(`/workflows/${id}`);
}

export async function getExecutions(limit = 50): Promise<N8nExecution[]> {
  const data = await n8nFetch(`/executions?limit=${limit}&includeData=false`);
  return data.data || [];
}

export async function getExecution(id: string): Promise<N8nExecution> {
  return n8nFetch(`/executions/${id}`);
}

export async function activateWorkflow(id: string): Promise<N8nWorkflow> {
  return n8nFetch(`/workflows/${id}/activate`, { method: "POST" });
}

export async function deactivateWorkflow(id: string): Promise<N8nWorkflow> {
  return n8nFetch(`/workflows/${id}/deactivate`, { method: "POST" });
}

/** Send error data to the n8n error logging webhook */
export async function sendErrorToN8n(errorData: {
  source: string;
  message: string;
  severity?: string;
  workflowId?: string;
  details?: any;
}) {
  const webhookUrl = N8N_ERROR_WEBHOOK_URL();
  if (!webhookUrl) return { sent: false, reason: "No webhook URL configured" };
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...errorData, timestamp: new Date().toISOString() }),
    });
    return { sent: res.ok, status: res.status };
  } catch (e: any) {
    return { sent: false, reason: e.message };
  }
}

/** Trigger a webhook-based workflow */
export async function triggerWebhook(webhookPath: string, payload: any) {
  const baseUrl = N8N_API_URL();
  const url = `${baseUrl}/webhook/${webhookPath}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    return { success: res.ok, status: res.status, data };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

/** Health check - verify n8n is reachable */
export async function checkN8nHealth(): Promise<{ healthy: boolean; workflowCount?: number; error?: string }> {
  try {
    const workflows = await getWorkflows();
    return { healthy: true, workflowCount: workflows.length };
  } catch (e: any) {
    return { healthy: false, error: e.message };
  }
}
