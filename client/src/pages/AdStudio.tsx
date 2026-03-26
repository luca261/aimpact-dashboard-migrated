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

export default function AdStudio() {
  const generateMutation = trpc.aiTools.generateContent.useMutation({
    onSuccess: (data) => { setGeneratedAd(typeof data.content === 'string' ? data.content : ''); toast.success("Ad copy generated"); },
    onError: (e) => toast.error(e.message),
  });

  const [prompt, setPrompt] = useState("");
  const [platform, setPlatform] = useState("google");
  const [generatedAd, setGeneratedAd] = useState("");
  const [variantA, setVariantA] = useState("Experience AI-powered growth for your business. Book a free consultation today.");
  const [variantB, setVariantB] = useState("Transform your marketing with agentic AI. See results in 30 days or less.");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Ad Studio</h1>
        <p className="text-muted-foreground text-sm mt-1">AI-powered ad creation, testing, and platform preview</p>
      </div>

      <Tabs defaultValue="generator">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="generator">Ad Generator</TabsTrigger>
          <TabsTrigger value="ab-test">A/B Testing</TabsTrigger>
          <TabsTrigger value="preview">Platform Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="generator" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Generate Ad Copy</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Platform</Label>
                  <Select value={platform} onValueChange={setPlatform}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="google">Google Ads</SelectItem>
                      <SelectItem value="meta">Meta (Facebook/Instagram)</SelectItem>
                      <SelectItem value="linkedin">LinkedIn</SelectItem>
                      <SelectItem value="twitter">Twitter/X</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Brief</Label>
                  <Textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe your product, target audience, and key message..." rows={5} className="mt-1" />
                </div>
                <Button onClick={() => {
                  if (!prompt.trim()) return toast.error("Enter a brief");
                  generateMutation.mutate({ prompt: `Generate ${platform} ad copy: ${prompt}`, type: "ad" });
                }} disabled={generateMutation.isPending} className="w-full btn-magenta">
                  {generateMutation.isPending ? "Generating..." : "Generate Ad Copy"}
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Generated Copy</CardTitle>
              </CardHeader>
              <CardContent>
                {generatedAd ? (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <Streamdown>{generatedAd}</Streamdown>
                  </div>
                ) : (
                  <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                    Generated ad copy will appear here
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ab-test" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card border-border/50 border-l-2" style={{ borderLeftColor: CYAN }}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Variant A</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea value={variantA} onChange={e => setVariantA(e.target.value)} rows={4} />
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-3 rounded bg-secondary/30">
                    <p className="text-lg font-bold" style={{ color: CYAN }}>2.4%</p>
                    <p className="text-xs text-muted-foreground">CTR</p>
                  </div>
                  <div className="text-center p-3 rounded bg-secondary/30">
                    <p className="text-lg font-bold" style={{ color: GOLD }}>1,240</p>
                    <p className="text-xs text-muted-foreground">Impressions</p>
                  </div>
                  <div className="text-center p-3 rounded bg-secondary/30">
                    <p className="text-lg font-bold" style={{ color: MAGENTA }}>$3.20</p>
                    <p className="text-xs text-muted-foreground">CPC</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border/50 border-l-2" style={{ borderLeftColor: MAGENTA }}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Variant B</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea value={variantB} onChange={e => setVariantB(e.target.value)} rows={4} />
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-3 rounded bg-secondary/30">
                    <p className="text-lg font-bold" style={{ color: CYAN }}>3.1%</p>
                    <p className="text-xs text-muted-foreground">CTR</p>
                  </div>
                  <div className="text-center p-3 rounded bg-secondary/30">
                    <p className="text-lg font-bold" style={{ color: GOLD }}>1,180</p>
                    <p className="text-xs text-muted-foreground">Impressions</p>
                  </div>
                  <div className="text-center p-3 rounded bg-secondary/30">
                    <p className="text-lg font-bold" style={{ color: MAGENTA }}>$2.80</p>
                    <p className="text-xs text-muted-foreground">CPC</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="mt-4 text-center">
            <Button className="btn-magenta" onClick={() => toast.info("A/B test automation coming soon")}>Launch A/B Test</Button>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Google Preview */}
            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Google Search Ad Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-white text-black">
                  <p className="text-xs text-green-700 mb-0.5">Ad - www.aimpact.co</p>
                  <p className="text-blue-700 text-base font-medium hover:underline cursor-pointer">AiMPACT - Agentic AI Growth Services</p>
                  <p className="text-sm text-gray-600 mt-1">{variantA.substring(0, 90)}</p>
                </div>
              </CardContent>
            </Card>

            {/* Meta Preview */}
            <Card className="bg-card border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Meta Ad Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg overflow-hidden bg-white text-black">
                  <div className="h-32 bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">AiMPACT</span>
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-gray-500">Sponsored</p>
                    <p className="text-sm font-medium mt-1">AiMPACT - AI-Powered Growth</p>
                    <p className="text-xs text-gray-600 mt-1">{variantB.substring(0, 80)}</p>
                    <button className="mt-2 w-full py-1.5 text-xs font-medium bg-blue-600 text-white rounded">Learn More</button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
