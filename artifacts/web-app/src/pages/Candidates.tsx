import { useState } from "react";
import { Link, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit2, MessageSquare, Trash2, Loader2 } from "lucide-react";
import { useCandidates, useDeleteCandidateHook } from "@/hooks/use-candidates";
import { useCreateSessionHook } from "@/hooks/use-sessions";
import { CandidateFormDialog } from "@/components/CandidateFormDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import type { Candidate } from "@workspace/api-client-react";

const LevelMap: Record<string, string> = {
  junior: "ジュニア",
  middle: "ミドル",
  senior: "シニア"
};

const PersonalityMap: Record<string, string> = {
  honest: "素直",
  nervous: "緊張気味",
  overconfident: "自信過剰",
  quiet: "寡黙"
};

export default function Candidates() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: candidates, isLoading } = useCandidates();
  const deleteMutation = useDeleteCandidateHook();
  const createSession = useCreateSessionHook();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [candidateToDelete, setCandidateToDelete] = useState<string | null>(null);

  const handleEdit = (candidate: Candidate) => {
    setEditingCandidate(candidate);
    setDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingCandidate(null);
    setDialogOpen(true);
  };

  const confirmDelete = (id: string) => {
    setCandidateToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!candidateToDelete) return;
    try {
      await deleteMutation.mutateAsync({ id: candidateToDelete });
      toast({ title: "候補者を削除しました" });
    } catch (e) {
      toast({ title: "削除に失敗しました", variant: "destructive" });
    } finally {
      setDeleteConfirmOpen(false);
      setCandidateToDelete(null);
    }
  };

  const handleStartSession = async (candidateId: string) => {
    try {
      const session = await createSession.mutateAsync({ data: { candidateId } });
      setLocation(`/sessions/${session.id}`);
    } catch (e) {
      toast({ title: "セッションの開始に失敗しました", variant: "destructive" });
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-muted/10">
        <header className="px-8 py-6 border-b border-border bg-card flex justify-between items-center sticky top-0 z-10">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">候補者管理</h1>
            <p className="text-muted-foreground mt-1">面接の相手となるAI候補者を作成・編集します</p>
          </div>
          <Button onClick={handleCreate} className="hover-elevate shadow-md">
            <Plus className="w-5 h-5 mr-2" />
            新規作成
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Loader2 className="w-10 h-10 animate-spin mb-4" />
              <p>候補者を読み込んでいます...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {candidates?.map((candidate) => (
                <Card key={candidate.id} className="flex flex-col border-border/60 hover:border-primary/30 transition-colors shadow-sm hover:shadow-md bg-card group">
                  <CardHeader className="pb-3 flex-row justify-between items-start space-y-0">
                    <div className="flex gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center border border-primary/10 text-primary font-bold text-xl">
                        {candidate.name.charAt(0)}
                      </div>
                      <div>
                        <CardTitle className="text-xl mb-0.5">{candidate.name}</CardTitle>
                        {candidate.jobTitle && (
                          <p className="text-xs text-primary font-medium mb-1">{candidate.jobTitle}</p>
                        )}
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="font-medium text-xs">
                            {LevelMap[candidate.level]}
                          </Badge>
                          <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full border">
                            {PersonalityMap[candidate.personalityType]}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 pb-4">
                    <div className="space-y-4">
                      <div>
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">経験年数</span>
                        <p className="text-sm font-medium">{candidate.yearsOfExperience}年</p>
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">スキル</span>
                        <div className="flex flex-wrap gap-1.5">
                          {candidate.skills.map((skill) => (
                            <Badge key={skill} variant="outline" className="text-[10px] bg-background/50 font-normal">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">自己紹介</span>
                        <p className="text-sm text-muted-foreground line-clamp-3 bg-muted/30 p-3 rounded-lg border border-border/50">
                          {candidate.selfIntroduction}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0 flex gap-2 border-t border-border/30 bg-muted/10 p-4 rounded-b-xl mt-auto">
                    <Button 
                      className="flex-1" 
                      onClick={() => handleStartSession(candidate.id)}
                      disabled={createSession.isPending}
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      面接開始
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => handleEdit(candidate)}>
                      <Edit2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                    <Button variant="outline" size="icon" className="text-destructive hover:bg-destructive/10 border-destructive/20" onClick={() => confirmDelete(candidate.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}

              {/* Add candidate slot */}
              <button
                onClick={handleCreate}
                className="flex flex-col items-center justify-center min-h-[320px] rounded-xl border-2 border-dashed border-border/60 bg-transparent text-muted-foreground hover:border-primary/40 hover:text-primary hover:bg-primary/3 transition-all duration-200 cursor-pointer group"
              >
                <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-current flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                  <Plus className="w-8 h-8" />
                </div>
                <span className="text-sm font-medium">候補者を追加する</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <CandidateFormDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen} 
        candidate={editingCandidate} 
      />

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>候補者を削除しますか？</AlertDialogTitle>
            <AlertDialogDescription>
              この操作は取り消せません。この候補者の情報と関連するデータが完全に削除されます。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              削除する
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
