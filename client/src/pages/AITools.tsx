import { trpc } from "@/lib/trpc";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

const GOLD = "#FFD700";
const CYAN = "#00E5FF";
const MAGENTA = "#E91E8D";

export default function AITools() {
  const utils = trpc.useUtils();
  const { data: templates } = trpc.prompts.list.useQuery();
  const createTemplateMutation = trpc.prompts.create.useMutation({
    onSuccess: () => { utils.prompts.list.invalidate(); toast.success("Template saved"); },
    onError: (e) => toast.error(e.message),
  });
  const generateMutation = trpc.aiTools.generateContent.useMutation({
    onSuccess: (data) => { setAiResult(typeof data.content === "string" ? data.content : ""); toast.success("Generated"); },
    onError: (e) => toast.error(e.message),
  });
  const keywordMutation = trpc.aiTools.keywordAnalysis.useMutation({
    onSuccess: (data) => { setKeywordResult(typeof data.content === "string" ? data.content : ""); toast.success("Analysis complete"); },
    onError: (e) => toast.error(e.message),
  });

  const [activeTab, setActiveTab] = useState<"prompt-builder" | "keyword" | "serp" | "transform">("prompt-builder");
  const [promptName, setPromptName] = useState("");
  const [promptCategory, setPromptCategory] = useState("seo");
  const [promptTemplate, setPromptTemplate] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [keyword, setKeyword] = useState("");
  const [keywordResult, setKeywordResult] = useState("");
  const [transformText, setTransformText] = useState("");
  const [transformType, setTransformType] = useState("blog-to-social");

  const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>AI Tools</h1>
        <p className="text-sm mt-1" style={{ color: '#8888A8' }}>Prompt Builder, keyword analysis, SERP intelligence, and content transformation</p>
      </div>

      {/* Tab Nav */}
      <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
        {[
          { key: "prompt-builder" as const, label: "Prompt Builder" },
          { key: "keyword" as const, label: "Keyword Analysis" },
          { key: "serp" as const, label: "SERP Intelligence" },
          { key: "transform" as const, label: "Content Transform" },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all"
            style={activeTab === tab.key ? { background: 'rgba(0,229,255,0.1)', color: CYAN } : { color: '#8888A8' }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "prompt-builder" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>Create Template</h3>
            <div>
              <Label style={{ color: '#8888A8' }}>Template Name</Label>
              <Input value={promptName} onChange={e => setPromptName(e.target.value)} placeholder="SEO Blog Outline" className="mt-1" style={inputStyle} />
            </div>
            <div>
              <Label style={{ color: '#8888A8' }}>Category</Label>
              <Select value={promptCategory} onValueChange={setPromptCategory}>
                <SelectTrigger className="mt-1" style={inputStyle}><SelectValue /></SelectTrigger>
                <SelectContent style={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <SelectItem value="seo">SEO</SelectItem>
                  <SelectItem value="content">Content</SelectItem>
                  <SelectItem value="social">Social</SelectItem>
                  <SelectItem value="ads">Ads</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label style={{ color: '#8888A8' }}>Template</Label>
              <Textarea value={promptTemplate} onChange={e => setPromptTemplate(e.target.value)} placeholder="Write a {{contentType}} about {{topic}} targeting {{audience}}..." rows={6} className="mt-1 font-mono text-sm" style={inputStyle} />
              <p className="text-xs mt-1" style={{ color: '#8888A8' }}>Use {"{{variable}}"} for dynamic placeholders</p>
            </div>
            <button onClick={() => {
              if (!promptName.trim() || !promptTemplate.trim()) return toast.error("Name and template required");
              createTemplateMutation.mutate({ name: promptName, category: promptCategory, template: promptTemplate });
            }} disabled={createTemplateMutation.isPending} className="w-full btn-magenta rounded-lg py-2.5 text-sm font-medium">
              {createTemplateMutation.isPending ? "Saving..." : "Save Template"}
            </button>
          </div>

          <div className="glass-panel p-5">
            <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Saved Templates ({templates?.length ?? 0})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {templates?.length === 0 ? (
                <p className="text-sm text-center py-8" style={{ color: '#8888A8' }}>No templates yet</p>
              ) : (
                templates?.map((t: any) => (
                  <div key={t.id} className="p-3 rounded-lg cursor-pointer transition-all hover:border-opacity-40"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}
                    onClick={() => { setPromptTemplate(t.template); setPromptName(t.name); setPromptCategory(t.category || "seo"); }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium" style={{ color: '#E8E8F0' }}>{t.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(0,229,255,0.1)', color: CYAN }}>{t.category}</span>
                    </div>
                    <p className="text-xs mt-1 truncate" style={{ color: '#8888A8' }}>{t.template}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "keyword" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>Keyword Analysis</h3>
            <div>
              <Label style={{ color: '#8888A8' }}>Keyword or Topic</Label>
              <Input value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="agentic AI marketing" className="mt-1" style={inputStyle} />
            </div>
            <button onClick={() => {
              if (!keyword.trim()) return toast.error("Enter a keyword");
              keywordMutation.mutate({ keyword });
            }} disabled={keywordMutation.isPending} className="w-full btn-magenta rounded-lg py-2.5 text-sm font-medium">
              {keywordMutation.isPending ? "Analyzing..." : "Analyze Keyword"}
            </button>
          </div>
          <div className="glass-panel p-5">
            <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Results</h3>
            {keywordResult ? (
              <div className="prose prose-invert prose-sm max-w-none max-h-96 overflow-y-auto">
                <Streamdown>{keywordResult}</Streamdown>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-sm" style={{ color: '#8888A8' }}>Enter a keyword to see analysis</div>
            )}
          </div>
        </div>
      )}

      {activeTab === "serp" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>SERP Intelligence</h3>
            <div>
              <Label style={{ color: '#8888A8' }}>Query</Label>
              <Input value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="Analyze SERP for: AI consulting services" className="mt-1" style={inputStyle} />
            </div>
            <button onClick={() => {
              if (!aiPrompt.trim()) return toast.error("Enter a query");
              generateMutation.mutate({ prompt: `Analyze the SERP landscape for: ${aiPrompt}. Provide: top ranking factors, content gaps, featured snippet opportunities, and recommended content strategy.`, type: "serp" });
            }} disabled={generateMutation.isPending} className="w-full btn-magenta rounded-lg py-2.5 text-sm font-medium">
              {generateMutation.isPending ? "Analyzing..." : "Analyze SERP"}
            </button>
          </div>
          <div className="glass-panel p-5">
            <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>SERP Analysis</h3>
            {aiResult ? (
              <div className="prose prose-invert prose-sm max-w-none max-h-96 overflow-y-auto">
                <Streamdown>{aiResult}</Streamdown>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-sm" style={{ color: '#8888A8' }}>Enter a query to analyze SERP</div>
            )}
          </div>
        </div>
      )}

      {activeTab === "transform" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>Content Transformation</h3>
            <div>
              <Label style={{ color: '#8888A8' }}>Transform Type</Label>
              <Select value={transformType} onValueChange={setTransformType}>
                <SelectTrigger className="mt-1" style={inputStyle}><SelectValue /></SelectTrigger>
                <SelectContent style={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <SelectItem value="blog-to-social">Blog to Social Posts</SelectItem>
                  <SelectItem value="blog-to-email">Blog to Email Newsletter</SelectItem>
                  <SelectItem value="long-to-short">Long-form to Summary</SelectItem>
                  <SelectItem value="formal-to-casual">Formal to Casual</SelectItem>
                  <SelectItem value="seo-optimize">SEO Optimize</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label style={{ color: '#8888A8' }}>Source Content</Label>
              <Textarea value={transformText} onChange={e => setTransformText(e.target.value)} placeholder="Paste your content to transform..." rows={8} className="mt-1" style={inputStyle} />
            </div>
            <button onClick={() => {
              if (!transformText.trim()) return toast.error("Enter content to transform");
              generateMutation.mutate({ prompt: `Transform this content (${transformType}): ${transformText}`, type: "transform" });
            }} disabled={generateMutation.isPending} className="w-full btn-magenta rounded-lg py-2.5 text-sm font-medium">
              {generateMutation.isPending ? "Transforming..." : "Transform Content"}
            </button>
          </div>
          <div className="glass-panel p-5">
            <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Transformed Output</h3>
            {aiResult ? (
              <div className="prose prose-invert prose-sm max-w-none max-h-96 overflow-y-auto">
                <Streamdown>{aiResult}</Streamdown>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-sm" style={{ color: '#8888A8' }}>Transformed content will appear here</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
