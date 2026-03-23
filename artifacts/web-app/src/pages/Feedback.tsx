import { useParams, Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useSession, useSessionFeedback } from "@/hooks/use-sessions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle2, TrendingUp, AlertTriangle, MessageSquareQuote, ChevronRight, Award, Loader2, MessagesSquare, User, Bot } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

export default function Feedback() {
  const { id } = useParams<{ id: string }>();
  
  const { data: session, isLoading: isSessionLoading } = useSession(id);
  const { data: feedback, isLoading: isFeedbackLoading } = useSessionFeedback(id);

  const isLoading = isSessionLoading || isFeedbackLoading;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex-1 flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground text-lg">フィードバックを分析中...</p>
        </div>
      </AppLayout>
    );
  }

  if (!session || !feedback) {
    return (
      <AppLayout>
        <div className="flex-1 flex flex-col items-center justify-center">
          <AlertTriangle className="w-16 h-16 text-destructive mb-4" />
          <h2 className="text-2xl font-bold">フィードバックの取得に失敗しました</h2>
          <Link href="/">
            <Button className="mt-6">ホームに戻る</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-slate-950/50 pb-20">
        
        {/* Header Ribbon */}
        <div className="bg-card border-b px-8 py-6 sticky top-0 z-10 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/sessions/${session.id}`}>
              <Button variant="ghost" size="icon" className="shrink-0">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-display font-bold flex items-center gap-3">
                面接評価レポート
                <Badge variant="secondary" className="bg-primary/10 text-primary">完了</Badge>
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                候補者: <span className="font-semibold">{session.candidate.name}</span>
              </p>
            </div>
          </div>
          <Link href="/">
            <Button variant="outline" className="hidden sm:flex">
              ダッシュボードへ
            </Button>
          </Link>
        </div>

        <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
          
          {/* Top Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-1 bg-gradient-to-br from-primary to-indigo-600 text-primary-foreground border-0 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-20">
                <Award className="w-24 h-24" />
              </div>
              <CardHeader>
                <CardTitle className="text-primary-foreground/80 font-medium">総合評価</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center pb-8 pt-4 relative z-10">
                <div className="text-7xl font-display font-black tracking-tighter">
                  {feedback.overallScore}<span className="text-4xl text-primary-foreground/60 font-medium">/5</span>
                </div>
                <div className="mt-4 px-4 py-1.5 bg-white/20 rounded-full text-sm font-medium backdrop-blur-sm">
                  {feedback.overallScore >= 4 ? "素晴らしい面接でした！" : 
                   feedback.overallScore >= 3 ? "良い面接でした" : "改善の余地があります"}
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2 shadow-sm border-border/50 flex flex-col justify-center">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquareQuote className="w-5 h-5 text-primary" />
                  総評
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-base leading-relaxed text-foreground/90">
                  {feedback.summary}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Strengths & Improvements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="shadow-sm border-green-100 dark:border-green-900/30 bg-green-50/30 dark:bg-green-900/10">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2 text-green-700 dark:text-green-500">
                  <CheckCircle2 className="w-5 h-5" />
                  良かった点（Strengths）
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {feedback.strengths.map((str, i) => (
                    <li key={i} className="flex gap-3 text-sm text-foreground/80">
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                      {str}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="shadow-sm border-orange-100 dark:border-orange-900/30 bg-orange-50/30 dark:bg-orange-900/10">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2 text-orange-700 dark:text-orange-500">
                  <TrendingUp className="w-5 h-5" />
                  改善点（Improvements）
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {feedback.improvements.map((imp, i) => (
                    <li key={i} className="flex gap-3 text-sm text-foreground/80">
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
                      {imp}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Question Analysis */}
          <div>
            <h3 className="text-xl font-bold font-display mb-6 pl-2 border-l-4 border-primary">質問ごとの詳細分析</h3>
            <div className="space-y-4">
              {feedback.questionAnalysis.map((analysis, i) => (
                <Card key={i} className="overflow-hidden border-border/60 hover:border-primary/20 transition-colors shadow-sm">
                  <div className="bg-muted/40 px-6 py-4 border-b flex items-start gap-4">
                    <div className="shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      Q{i + 1}
                    </div>
                    <div className="flex-1 pt-1">
                      <p className="font-medium text-[15px] leading-relaxed">
                        {analysis.question}
                      </p>
                    </div>
                    <Badge variant="outline" className={cn(
                      "shrink-0 font-medium",
                      analysis.rating === 'excellent' ? "bg-green-50 text-green-700 border-green-200" :
                      analysis.rating === 'good' ? "bg-blue-50 text-blue-700 border-blue-200" :
                      "bg-orange-50 text-orange-700 border-orange-200"
                    )}>
                      {analysis.rating === 'excellent' ? '素晴らしい' :
                       analysis.rating === 'good' ? '適切' : '改善の余地あり'}
                    </Badge>
                  </div>
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {analysis.assessment}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Full Conversation Log */}
          <div>
            <h3 className="text-xl font-bold font-display mb-6 pl-2 border-l-4 border-border flex items-center gap-3">
              <MessagesSquare className="w-5 h-5 text-muted-foreground" />
              会話ログ全文
            </h3>
            <Card className="border-border/50 shadow-sm overflow-hidden">
              <div className="divide-y divide-border/40">
                {session.messages.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-sm">
                    メッセージがありません
                  </div>
                ) : (
                  session.messages.map((msg) => {
                    const isInterviewer = msg.role === "interviewer";
                    return (
                      <div key={msg.id} className={cn(
                        "flex gap-4 px-6 py-5",
                        isInterviewer ? "bg-primary/3" : "bg-background"
                      )}>
                        <div className={cn(
                          "shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
                          isInterviewer
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                        )}>
                          {isInterviewer
                            ? <User className="w-4 h-4" />
                            : <Bot className="w-4 h-4" />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={cn(
                              "text-xs font-semibold",
                              isInterviewer ? "text-primary" : "text-muted-foreground"
                            )}>
                              {isInterviewer ? "面接官" : session.candidate.name}
                            </span>
                            <span className="text-[10px] text-muted-foreground/60">
                              {format(new Date(msg.createdAt), "HH:mm", { locale: ja })}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed text-foreground/85 whitespace-pre-wrap">
                            {msg.content}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          </div>

        </div>
      </div>
    </AppLayout>
  );
}
