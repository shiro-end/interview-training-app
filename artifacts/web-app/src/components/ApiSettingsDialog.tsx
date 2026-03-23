import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, Eye, EyeOff, Trash2 } from "lucide-react";

const STORAGE_KEY_PROVIDER = "llm_provider";
const STORAGE_KEY_KEY = "llm_key";
const STORAGE_KEY_MODEL = "llm_model";

type Provider = "openai" | "gemini" | "claude";

const PROVIDERS: { value: Provider; label: string }[] = [
  { value: "openai", label: "OpenAI" },
  { value: "gemini", label: "Google Gemini" },
  { value: "claude", label: "Anthropic Claude" },
];

const MODELS: Record<Provider, { value: string; label: string }[]> = {
  openai: [
    { value: "gpt-4o", label: "GPT-4o" },
    { value: "gpt-4o-mini", label: "GPT-4o mini" },
  ],
  gemini: [
    { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
    { value: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
  ],
  claude: [
    { value: "claude-3-7-sonnet-20250219", label: "Claude 3.7 Sonnet" },
    { value: "claude-3-5-haiku-20241022", label: "Claude 3.5 Haiku" },
  ],
};

interface ApiSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApiSettingsDialog({ open, onOpenChange }: ApiSettingsDialogProps) {
  const [provider, setProvider] = useState<Provider>("openai");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(MODELS.openai[0].value);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (open) {
      const savedProvider = (localStorage.getItem(STORAGE_KEY_PROVIDER) ?? "openai") as Provider;
      const savedKey = localStorage.getItem(STORAGE_KEY_KEY) ?? "";
      const savedModel = localStorage.getItem(STORAGE_KEY_MODEL) ?? MODELS[savedProvider][0].value;
      setProvider(savedProvider);
      setApiKey(savedKey);
      setModel(savedModel);
      setShowKey(false);
    }
  }, [open]);

  const handleProviderChange = (value: Provider) => {
    setProvider(value);
    setModel(MODELS[value][0].value);
  };

  const handleSave = () => {
    if (!apiKey.trim()) return;
    localStorage.setItem(STORAGE_KEY_PROVIDER, provider);
    localStorage.setItem(STORAGE_KEY_KEY, apiKey.trim());
    localStorage.setItem(STORAGE_KEY_MODEL, model);
    onOpenChange(false);
  };

  const handleDelete = () => {
    localStorage.removeItem(STORAGE_KEY_PROVIDER);
    localStorage.removeItem(STORAGE_KEY_KEY);
    localStorage.removeItem(STORAGE_KEY_MODEL);
    setApiKey("");
    setProvider("openai");
    setModel(MODELS.openai[0].value);
  };

  const isSaved = !!localStorage.getItem(STORAGE_KEY_KEY);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>LLM API設定</DialogTitle>
          <DialogDescription>
            AIプロバイダーのAPIキーを設定すると、モック応答の代わりにリアルなAIが面接に応答します。
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 flex gap-2 text-sm text-amber-800">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-500" />
          <div>
            <p className="font-semibold mb-0.5">ご利用の前に</p>
            <ul className="space-y-1 text-xs leading-relaxed text-amber-700">
              <li>・APIキーはこのブラウザ内にのみ保存されます</li>
              <li>・サーバーへの送信はリクエスト時のみで、保存・記録はされません</li>
              <li>・APIの利用料金はご自身のアカウントに課金されます</li>
              <li>・利用はご自身の責任でお願いします</li>
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>プロバイダー</Label>
            <Select value={provider} onValueChange={(v) => handleProviderChange(v as Provider)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROVIDERS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>APIキー</Label>
            <div className="relative">
              <Input
                type={showKey ? "text" : "password"}
                placeholder={
                  provider === "openai" ? "sk-..." :
                  provider === "gemini" ? "AIza..." :
                  "sk-ant-..."
                }
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="pr-10 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>モデル</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MODELS[provider].map((m) => (
                  <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          {isSaved && (
            <Button
              variant="outline"
              size="icon"
              onClick={handleDelete}
              className="text-destructive hover:bg-destructive/10 border-destructive/20"
              title="設定を削除"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
            キャンセル
          </Button>
          <Button className="flex-1" onClick={handleSave} disabled={!apiKey.trim()}>
            保存する
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function useLLMConfig() {
  const provider = localStorage.getItem(STORAGE_KEY_PROVIDER);
  const apiKey = localStorage.getItem(STORAGE_KEY_KEY);
  const model = localStorage.getItem(STORAGE_KEY_MODEL);
  return provider && apiKey && model ? { provider, apiKey, model } : null;
}
