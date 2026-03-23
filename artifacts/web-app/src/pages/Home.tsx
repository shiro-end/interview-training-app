import { Link, useLocation } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ArrowRight, History, MessageSquare, Play, Sparkles, User, PlayCircle, Loader2 } from "lucide-react";
import { useCandidates } from "@/hooks/use-candidates";
import { useSessions, useCreateSessionHook } from "@/hooks/use-sessions";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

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

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: candidates, isLoading: isCandidatesLoading } = useCandidates();
  const { data: sessions, isLoading: isSessionsLoading } = useSessions();
  const createSession = useCreateSessionHook();

  const handleStartSession = async (candidateId: string) => {
    try {
      const session = await createSession.mutateAsync({ data: { candidateId: candidateId } });
      setLocation(`/sessions/${session.id}`);
    } catch (e) {
      console.error(e);
    }
  };

  const recentSessions = sessions || [];

  return (
    <AppLayout>
      <div className="relative w-full overflow-y-auto">
        {/* Hero Section */}
        <div className="relative overflow-hidden bg-primary/5 pb-16 pt-24 border-b border-border">
          <div className="absolute inset-0 opacity-40 mix-blend-multiply">
             {/* abstract gradient business background */}
            <img 
              src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
              alt="Hero Background" 
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-8">
            <h1 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight text-foreground">
              面接スキルの<br className="md:hidden" />
              <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-400">新しいトレーニング体験</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
              多様な個性とスキルレベルを持つAI候補者と実践的な面接を実施。終了後は客観的なフィードバックで、あなたの面接力を向上させます。
            </p>
            <div className="mt-8 flex gap-4">
              <Link href="/candidates" className="inline-block">
                <Button size="lg" className="rounded-full shadow-lg shadow-primary/20 px-8 hover-elevate font-semibold">
                  <PlayCircle className="w-5 h-5 mr-2" />
                  面接を始める
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-12 space-y-12">
          
          {/* Candidates Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold font-display">おすすめの候補者</h2>
                <p className="text-sm text-muted-foreground">多様な特徴を持つ候補者から選んで面接を開始できます</p>
              </div>
              <Link href="/candidates">
                <Button variant="ghost" className="text-primary group">
                  すべて見る
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>

            {isCandidatesLoading ? (
              <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
            ) : candidates?.length === 0 ? (
              <div className="text-center py-12 border border-dashed rounded-2xl bg-muted/30">
                <User className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-medium">候補者がいません</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">最初の候補者を作成して面接を始めましょう</p>
                <Link href="/candidates">
                  <Button variant="outline">候補者を作成する</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {candidates?.slice(0, 3).map(candidate => (
                  <Card key={candidate.id} className="hover:shadow-md transition-all duration-300 border-border/50 group">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 border flex items-center justify-center text-lg font-bold text-slate-600">
                          {candidate.name.charAt(0)}
                        </div>
                        <Badge variant="secondary" className="font-medium bg-primary/10 text-primary hover:bg-primary/20">
                          {LevelMap[candidate.level]}
                        </Badge>
                      </div>
                      <CardTitle className="mt-4 text-xl">{candidate.name}</CardTitle>
                      {candidate.jobTitle && (
                        <p className="text-xs text-primary font-medium mt-0.5">{candidate.jobTitle}</p>
                      )}
                      <CardDescription className="flex items-center gap-2 mt-1">
                        経験 {candidate.yearsOfExperience}年 • <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{PersonalityMap[candidate.personalityType]}</span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {candidate.selfIntroduction}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1">
                        {candidate.skills.slice(0, 3).map(skill => (
                          <Badge key={skill} variant="outline" className="text-xs bg-background">
                            {skill}
                          </Badge>
                        ))}
                        {candidate.skills.length > 3 && (
                          <Badge variant="outline" className="text-xs bg-background">+{candidate.skills.length - 3}</Badge>
                        )}
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        className="w-full group-hover:bg-primary" 
                        variant="outline"
                        disabled={createSession.isPending}
                        onClick={() => handleStartSession(candidate.id)}
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        この候補者と面接する
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Recent Sessions */}
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold font-display">最近の面接セッション</h2>
              <p className="text-sm text-muted-foreground">あなたの過去の面接履歴とフィードバック</p>
            </div>

            {isSessionsLoading ? (
              <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
            ) : recentSessions.length === 0 ? (
              <div className="text-center py-12 border border-dashed rounded-2xl bg-muted/30">
                <History className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                <h3 className="text-lg font-medium">履歴がありません</h3>
                <p className="text-sm text-muted-foreground mt-1">面接を実施するとここに履歴が表示されます</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentSessions.map(session => (
                  <div key={session.id} className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{session.candidate.name}</h4>
                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                          {format(new Date(session.createdAt), "yyyy年MM月dd日 HH:mm", { locale: ja })}
                          <span>•</span>
                          <Badge variant={session.status === 'completed' ? 'secondary' : 'default'} className="text-[10px] px-1.5 h-4">
                            {session.status === 'completed' ? '完了' : '進行中'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div>
                      {session.status === 'completed' ? (
                        <Link href={`/sessions/${session.id}/feedback`}>
                          <Button variant="ghost" size="sm" className="text-primary hover:text-primary">
                            <Sparkles className="w-4 h-4 mr-2" />
                            評価を見る
                          </Button>
                        </Link>
                      ) : (
                        <Link href={`/sessions/${session.id}`}>
                          <Button variant="outline" size="sm">
                            <Play className="w-4 h-4 mr-2" />
                            再開する
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>
      </div>
    </AppLayout>
  );
}
