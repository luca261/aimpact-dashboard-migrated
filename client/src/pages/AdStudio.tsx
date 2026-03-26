import { trpc } from "@/lib/trpc";
import { Label } from "@/components/ui/label";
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

  const [activeTab, setActiveTab] = useState<"generator" | "ab-test" | "preview">("generator");
  const [prompt, setPrompt] = useState("");
  const [platform, setPlatform] = useState("google");
  const [generatedAd, setGeneratedAd] = useState("");
  const [variantA, setVariantA] = useState("Experience AI-powered growth for your business. Book a free consultation today.");
  const [variantB, setVariantB] = useState("Transform your marketing with agentic AI. See results in 30 days or less.");

  const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#E8E8F0' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: GOLD }}>Ad Studio</h1>
        <p className="text-sm mt-1" style={{ color: '#8888A8' }}>AI-powered ad creation, testing, and platform preview</p>
      </div>

      <div className="flex gap-1 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
        {[
          { key: "generator" as const, label: "Ad Generator" },
          { key: "ab-test" as const, label: "A/B Testing" },
          { key: "preview" as const, label: "Platform Preview" },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className="flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all"
            style={activeTab === tab.key ? { background: 'rgba(0,229,255,0.1)', color: CYAN } : { color: '#8888A8' }}
          >{tab.label}</button>
        ))}
      </div>

      {activeTab === "generator" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-sm font-medium" style={{ color: '#8888A8' }}>Generate Ad Copy</h3>
            <div>
              <Label style={{ color: '#8888A8' }}>Platform</Label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger className="mt-1" style={inputStyle}><SelectValue /></SelectTrigger>
                <SelectContent style={{ background: '#0F1629', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <SelectItem value="google">Google Ads</SelectItem>
                  <SelectItem value="meta">Meta (Facebook/Instagram)</SelectItem>
                  <SelectItem value="linkedin">LinkedIn</SelectItem>
                  <SelectItem value="twitter">Twitter/X</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label style={{ color: '#8888A8' }}>Brief</Label>
              <Textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe your product, target audience, and key message..." rows={5} className="mt-1" style={inputStyle} />
            </div>
            <button onClick={() => {
              if (!prompt.trim()) return toast.error("Enter a brief");
              generateMutation.mutate({ prompt: `Generate ${platform} ad copy: ${prompt}`, type: "ad" });
            }} disabled={generateMutation.isPending} className="w-full btn-magenta rounded-lg py-2.5 text-sm font-medium">
              {generateMutation.isPending ? "Generating..." : "Generate Ad Copy"}
            </button>
          </div>
          <div className="glass-panel p-5">
            <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Generated Copy</h3>
            {generatedAd ? (
              <div className="prose prose-invert prose-sm max-w-none"><Streamdown>{generatedAd}</Streamdown></div>
            ) : (
              <div className="h-48 flex items-center justify-center text-sm" style={{ color: '#8888A8' }}>Generated ad copy will appear here</div>
            )}
          </div>
        </div>
      )}

      {activeTab === "ab-test" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-5 space-y-4" style={{ borderLeft: `3px solid ${CYAN}` }}>
              <h3 className="text-sm font-medium" style={{ color: CYAN }}>Variant A</h3>
              <Textarea value={variantA} onChange={e => setVariantA(e.target.value)} rows={4} style={inputStyle} />
              <div className="grid grid-cols-3 gap-3">
                {[{ v: "2.4%", l: "CTR", c: CYAN }, { v: "1,240", l: "Impressions", c: GOLD }, { v: "$3.20", l: "CPC", c: MAGENTA }].map(d => (
                  <div key={d.l} className="text-center p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <p className="text-lg font-bold" style={{ color: d.c }}>{d.v}</p>
                    <p className="text-xs" style={{ color: '#8888A8' }}>{d.l}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="glass-panel p-5 space-y-4" style={{ borderLeft: `3px solid ${MAGENTA}` }}>
              <h3 className="text-sm font-medium" style={{ color: MAGENTA }}>Variant B</h3>
              <Textarea value={variantB} onChange={e => setVariantB(e.target.value)} rows={4} style={inputStyle} />
              <div className="grid grid-cols-3 gap-3">
                {[{ v: "3.1%", l: "CTR", c: CYAN }, { v: "1,180", l: "Impressions", c: GOLD }, { v: "$2.80", l: "CPC", c: MAGENTA }].map(d => (
                  <div key={d.l} className="text-center p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <p className="text-lg font-bold" style={{ color: d.c }}>{d.v}</p>
                    <p className="text-xs" style={{ color: '#8888A8' }}>{d.l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="text-center">
            <button className="btn-magenta rounded-lg px-6 py-2.5 text-sm font-medium" onClick={() => toast.info("A/B test automation coming soon")}>Launch A/B Test</button>
          </div>
        </div>
      )}

      {activeTab === "preview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-5">
            <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Google Search Ad Preview</h3>
            <div className="p-4 rounded-lg bg-white text-black">
              <p className="text-xs text-green-700 mb-0.5">Ad - www.aimpact.co</p>
              <p className="text-blue-700 text-base font-medium hover:underline cursor-pointer">AiMPACT - Agentic AI Growth Services</p>
              <p className="text-sm text-gray-600 mt-1">{variantA.substring(0, 90)}</p>
            </div>
          </div>
          <div className="glass-panel p-5">
            <h3 className="text-sm font-medium mb-4" style={{ color: '#8888A8' }}>Meta Ad Preview</h3>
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
          </div>
        </div>
      )}
    </div>
  );
}
