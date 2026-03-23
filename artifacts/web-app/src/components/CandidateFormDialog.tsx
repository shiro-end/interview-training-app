import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Candidate } from "@/context/AppContext";
import { useCreateCandidateHook, useUpdateCandidateHook } from "@/hooks/use-candidates";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles } from "lucide-react";

type PresetKey = "frontend" | "sales" | "hr" | "marketing";

interface Preset {
  label: string;
  jobTitle: string;
  skills: string;
  experience: string;
}

const PRESETS: Record<PresetKey, Preset> = {
  frontend: {
    label: "フロントエンドエンジニア",
    jobTitle: "フロントエンドエンジニア",
    skills: "React, TypeScript, Next.js, TailwindCSS, GraphQL",
    experience:
      "大学卒業後、Web系スタートアップにてフロントエンド開発を担当してきました。React / TypeScriptをメインに、UIコンポーネント設計やパフォーマンス最適化に注力してきました。チームとのコラボレーションを大切にしており、デザイナーやバックエンドエンジニアと連携しながら高品質なプロダクト開発を進めることが得意です。今後はテックリードとしてチームを牽引できるような存在になりたいと考えています。",
  },
  sales: {
    label: "営業",
    jobTitle: "営業（法人向けSaaS）",
    skills: "法人営業, CRM活用, 提案書作成, 顧客折衝, SFA運用, ルートセールス",
    experience:
      "これまで5年間、法人向けSaaS製品の新規開拓営業に携わってきました。年間目標達成率120%を3期連続で達成し、社内表彰も受けました。顧客の課題を丁寧にヒアリングし、最適なソリューションを提案することを心がけています。チームセールスの経験もあり、後輩の育成にも積極的に取り組んできました。次のキャリアでは、より戦略的な営業マネジメントに挑戦したいと考えています。",
  },
  hr: {
    label: "人事",
    jobTitle: "人事・採用担当",
    skills: "採用計画立案, スカウト, 面接設計, オンボーディング, 労務管理, HRTech活用",
    experience:
      "新卒採用・中途採用の両方を経験し、年間50名以上の採用実績があります。採用だけでなく、入社後のオンボーディングプログラムの設計や社内制度整備にも携わってきました。データドリブンな採用活動を大切にしており、採用KPIの設定と分析を通じて採用精度を継続的に改善してきました。現在はHRビジネスパートナーとして経営陣と連携した組織課題の解決に取り組んでいます。",
  },
  marketing: {
    label: "マーケティング",
    jobTitle: "デジタルマーケター",
    skills: "SEO/SEM, コンテンツマーケティング, SNS運用, Google Analytics, MA運用, A/Bテスト",
    experience:
      "BtoB SaaS企業でインバウンドマーケティングを中心に担当してきました。SEO対策とコンテンツ制作によりオーガニック流入を1年で3倍に拡大した実績があります。MAツールを活用したリードナーチャリングの設計・運用も得意としており、マーケティングと営業の連携を強化することで商談数増加に貢献してきました。データ分析に基づいたPDCAを高速で回すことを得意としています。",
  },
};

const formSchema = z.object({
  name: z.string().min(1, "名前を入力してください"),
  jobTitle: z.string().min(1, "職種を入力してください"),
  skillsStr: z.string().min(1, "スキルを入力してください（カンマ区切り）"),
  experience: z.string().min(10, "経歴は10文字以上で入力してください"),
  background: z.string(),
  experienceLevel: z.enum(["junior", "mid", "senior"]),
  personalityType: z.enum(["confident", "nervous", "defensive", "talkative", "reserved"]),
});

type FormValues = z.infer<typeof formSchema>;

interface CandidateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidate?: Candidate | null;
}

export function CandidateFormDialog({ open, onOpenChange, candidate }: CandidateFormDialogProps) {
  const { toast } = useToast();
  const createMutation = useCreateCandidateHook();
  const updateMutation = useUpdateCandidateHook();
  const [selectedPreset, setSelectedPreset] = useState<PresetKey | "">("");

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      jobTitle: "",
      skillsStr: "",
      experience: "",
      background: "",
      experienceLevel: "mid",
      personalityType: "confident",
    },
  });

  useEffect(() => {
    if (candidate && open) {
      setSelectedPreset("");
      form.reset({
        name: candidate.name,
        jobTitle: candidate.jobTitle ?? "",
        skillsStr: candidate.skills.join(", "),
        experience: candidate.experience,
        background: candidate.background,
        experienceLevel: candidate.experienceLevel,
        personalityType: candidate.personalityType,
      });
    } else if (open) {
      setSelectedPreset("");
      form.reset({
        name: "",
        jobTitle: "",
        skillsStr: "",
        experience: "",
        background: "",
        experienceLevel: "mid",
        personalityType: "confident",
      });
    }
  }, [candidate, open, form]);

  const handlePresetChange = (value: string) => {
    if (!value || value === "") {
      setSelectedPreset("");
      return;
    }
    const key = value as PresetKey;
    setSelectedPreset(key);
    const preset = PRESETS[key];
    form.setValue("jobTitle", preset.jobTitle, { shouldValidate: true });
    form.setValue("skillsStr", preset.skills, { shouldValidate: true });
    form.setValue("experience", preset.experience, { shouldValidate: true });
  };

  const onSubmit = async (values: FormValues) => {
    const skills = values.skillsStr.split(",").map((s) => s.trim()).filter(Boolean);
    const payload = {
      name: values.name,
      jobTitle: values.jobTitle,
      experienceLevel: values.experienceLevel,
      personalityType: values.personalityType,
      skills,
      experience: values.experience,
      background: values.background,
    };

    try {
      if (candidate) {
        await updateMutation.mutateAsync({ id: candidate.id, data: payload });
        toast({ title: "候補者を更新しました" });
      } else {
        await createMutation.mutateAsync({ data: payload });
        toast({ title: "候補者を作成しました" });
      }
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "エラーが発生しました",
        description: "入力内容を確認してください",
        variant: "destructive",
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[620px] max-h-[90vh] overflow-y-auto bg-card text-card-foreground">
        <DialogHeader>
          <DialogTitle className="text-xl font-display">
            {candidate ? "候補者の編集" : "新規候補者の作成"}
          </DialogTitle>
          <DialogDescription>
            AI面接で相手をする候補者のプロフィールと振る舞いを設定します。
          </DialogDescription>
        </DialogHeader>

        {!candidate && (
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Sparkles className="w-4 h-4" />
              プリセットから入力する
            </div>
            <Select value={selectedPreset} onValueChange={handlePresetChange}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="職種プリセットを選択すると職種・スキル・経歴が自動入力されます" />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(PRESETS) as [PresetKey, Preset][]).map(([key, preset]) => (
                  <SelectItem key={key} value={key}>
                    {preset.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>氏名</FormLabel>
                    <FormControl>
                      <Input placeholder="山田 太郎" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="jobTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>職種</FormLabel>
                    <FormControl>
                      <Input placeholder="例：フロントエンドエンジニア、営業" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="skillsStr"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>スキル（カンマ区切り）</FormLabel>
                  <FormControl>
                    <Input placeholder="React, TypeScript, Node.js" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="experienceLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>経験レベル</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="レベルを選択" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="junior">ジュニア</SelectItem>
                        <SelectItem value="mid">ミドル</SelectItem>
                        <SelectItem value="senior">シニア</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="personalityType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>性格タイプ</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="性格を選択" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="confident">自信あり・落ち着き</SelectItem>
                        <SelectItem value="nervous">緊張しがち</SelectItem>
                        <SelectItem value="defensive">防衛的・慎重</SelectItem>
                        <SelectItem value="talkative">話好き・饒舌</SelectItem>
                        <SelectItem value="reserved">寡黙・言葉少なめ</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="experience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>経歴・自己紹介</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="これまでの経験やアピールポイント..."
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="background"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>背景・補足情報（任意）</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="学歴・転職理由・その他補足情報など..."
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                キャンセル
              </Button>
              <Button type="submit" disabled={isPending} className="min-w-[120px]">
                {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {candidate ? "更新する" : "作成する"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
