import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

  const [promptName, setPromptName] = useState("");
  const [promptCategory, setPromptCategory] = useState("seo");
  const [promptTemplate, setPromptTemplate] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [keyword, setKeyword] = useState("");
  const [keywordResult, setKeywordResult] = useState("");
  const [transformText, setTransformText] = useState("");
  const [transformType, setTransformType] = useState("blog-to-social");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>AI Tools</h1>
        <p className="text-muted-foreground text-sm mt-1">Prompt Builder, keyword analysis, SERP intelligence, and content transformation</p>
      </div>

      <Tabs defaultValue="prompt-builder">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="prompt-builder">Prompt Builder</TabsTrigger>
          <TabsTrigger value="keyword">Keyword Analysis</TabsTrigger>
          <TabsTrigger value="serp">SERP Intelligence</TabsTrigger>
          <TabsTrigger value="transform">Content Transform</TabsTrigger>
        </TabsList>

        <TabsContent value="prompt-builder" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Create Template</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div><Label>Template Name</Label><Input value={promptName} onChange={e => setPromptName(e.target.value)} placeholder="SEO Blog Outline" className="mt-1" /></div>
                <div>
                  <Label>Category</Label>
                  <Select value={promptCategory} onValueChange={setPromptCategory}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="seo">SEO</SelectItem>
                      <SelectItem value="content">Content</SelectItem>
                      <SelectItem value="social">Social</SelectItem>
                      <SelectItem value="ads">Ads</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Template</Label>
                  <Textarea value={promptTemplate} onChange={e => setPromptTemplate(e.target.value)} placeholder="Write a {{contentType}} about {{topic}} targeting {{audience}}..." rows={6} className="mt-1 font-mono text-sm" />
                  <p className="text-xs text-muted-foreground mt-1">Use {"{{variable}}"} for dynamic placeholders</p>
                </div>
                <Button onClick={() => {
                  if (!promptName.trim() || !promptTemplate.trim()) return toast.error("Name and template required");
                  createTemplateMutation.mutate({ name: promptName, category: promptCategory, template: promptTemplate });
                }} disabled={createTemplateMutation.isPending} className="w-full btn-magenta">
                  {createTemplateMutation.isPending ? "Saving..." : "Save Template"}
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Saved Templates ({templates?.length ?? 0})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {templates?.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">No templates yet</p>
                  ) : (
                    templates?.map((t: any) => (
                      <div key={t.id} className="p-3 rounded-lg bg-secondary/30 cursor-pointer hover:bg-secondary/50 transition-colors" onClick={() => { setPromptTemplate(t.template); setPromptName(t.name); setPromptCategory(t.category || "seo"); }}>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{t.name}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{t.category}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 truncate">{t.template}</p>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="keyword" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Keyword Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div><Label>Keyword or Topic</Label><Input value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="agentic AI marketing" className="mt-1" /></div>
                <Button onClick={() => {
                  if (!keyword.trim()) return toast.error("Enter a keyword");
                  keywordMutation.mutate({ keyword });
                }} disabled={keywordMutation.isPending} className="w-full btn-magenta">
                  {keywordMutation.isPending ? "Analyzing..." : "Analyze Keyword"}
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Results</CardTitle>
              </CardHeader>
              <CardContent>
                {keywordResult ? (
                  <div className="prose prose-invert prose-sm max-w-none max-h-96 overflow-y-auto">
                    <Streamdown>{keywordResult}</Streamdown>
                  </div>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Enter a keyword to see analysis</div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="serp" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">SERP Intelligence</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div><Label>Query</Label><Input value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="Analyze SERP for: AI consulting services" className="mt-1" /></div>
                <Button onClick={() => {
                  if (!aiPrompt.trim()) return toast.error("Enter a query");
                  generateMutation.mutate({ prompt: `Analyze the SERP landscape for: ${aiPrompt}. Provide: top ranking factors, content gaps, featured snippet opportunities, and recommended content strategy.`, type: "serp" });
                }} disabled={generateMutation.isPending} className="w-full btn-magenta">
                  {generateMutation.isPending ? "Analyzing..." : "Analyze SERP"}
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">SERP Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                {aiResult ? (
                  <div className="prose prose-invert prose-sm max-w-none max-h-96 overflow-y-auto">
                    <Streamdown>{aiResult}</Streamdown>
                  </div>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Enter a query to analyze SERP</div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="transform" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Content Transformation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Transform Type</Label>
                  <Select value={transformType} onValueChange={setTransformType}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blog-to-social">Blog to Social Posts</SelectItem>
                      <SelectItem value="blog-to-email">Blog to Email Newsletter</SelectItem>
                      <SelectItem value="long-to-short">Long-form to Summary</SelectItem>
                      <SelectItem value="formal-to-casual">Formal to Casual</SelectItem>
                      <SelectItem value="seo-optimize">SEO Optimize</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Source Content</Label>
                  <Textarea value={transformText} onChange={e => setTransformText(e.target.value)} placeholder="Paste your content to transform..." rows={8} className="mt-1" />
                </div>
                <Button onClick={() => {
                  if (!transformText.trim()) return toast.error("Enter content to transform");
                  generateMutation.mutate({ prompt: `Transform this content (${transformType}): ${transformText}`, type: "transform" });
                }} disabled={generateMutation.isPending} className="w-full btn-magenta">
                  {generateMutation.isPending ? "Transforming..." : "Transform Content"}
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Transformed Output</CardTitle>
              </CardHeader>
              <CardContent>
                {aiResult ? (
                  <div className="prose prose-invert prose-sm max-w-none max-h-96 overflow-y-auto">
                    <Streamdown>{aiResult}</Streamdown>
                  </div>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Transformed content will appear here</div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
