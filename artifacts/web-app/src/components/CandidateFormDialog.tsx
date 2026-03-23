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
import { CandidateLevel, PersonalityType, Candidate } from "@workspace/api-client-react";
import { useCreateCandidateHook, useUpdateCandidateHook } from "@/hooks/use-candidates";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(1, "名前を入力してください"),
  yearsOfExperience: z.coerce.number().min(0, "0以上の数値を入力してください"),
  skillsStr: z.string().min(1, "スキルを入力してください（カンマ区切り）"),
  selfIntroduction: z.string().min(10, "自己紹介は10文字以上で入力してください"),
  level: z.enum(["junior", "middle", "senior"]),
  personalityType: z.enum(["honest", "nervous", "overconfident", "quiet"]),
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

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      yearsOfExperience: 0,
      skillsStr: "",
      selfIntroduction: "",
      level: "middle",
      personalityType: "honest",
    },
  });

  useEffect(() => {
    if (candidate && open) {
      form.reset({
        name: candidate.name,
        yearsOfExperience: candidate.yearsOfExperience,
        skillsStr: candidate.skills.join(", "),
        selfIntroduction: candidate.selfIntroduction,
        level: candidate.level as any,
        personalityType: candidate.personalityType as any,
      });
    } else if (open) {
      form.reset({
        name: "",
        yearsOfExperience: 0,
        skillsStr: "",
        selfIntroduction: "",
        level: "middle",
        personalityType: "honest",
      });
    }
  }, [candidate, open, form]);

  const onSubmit = async (values: FormValues) => {
    const skills = values.skillsStr.split(",").map((s) => s.trim()).filter(Boolean);
    const payload = {
      name: values.name,
      yearsOfExperience: values.yearsOfExperience,
      skills,
      selfIntroduction: values.selfIntroduction,
      level: values.level as CandidateLevel,
      personalityType: values.personalityType as PersonalityType,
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
      <DialogContent className="sm:max-w-[600px] bg-card text-card-foreground">
        <DialogHeader>
          <DialogTitle className="text-xl font-display">
            {candidate ? "候補者の編集" : "新規候補者の作成"}
          </DialogTitle>
          <DialogDescription>
            AI面接で相手をする候補者のプロフィールと振る舞いを設定します。
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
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
                name="yearsOfExperience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>経験年数</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} {...field} />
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
                name="level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>スキルレベル</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="レベルを選択" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="junior">ジュニア</SelectItem>
                        <SelectItem value="middle">ミドル</SelectItem>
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
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="性格を選択" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="honest">素直・正直</SelectItem>
                        <SelectItem value="nervous">緊張しがち</SelectItem>
                        <SelectItem value="overconfident">自信過剰</SelectItem>
                        <SelectItem value="quiet">寡黙・言葉少なめ</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="selfIntroduction"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>自己紹介・経歴詳細</FormLabel>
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
