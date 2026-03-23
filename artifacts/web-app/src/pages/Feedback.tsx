import { useState } from "react";
import { useParams, Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useSession, useSessionFeedback } from "@/hooks/use-sessions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft, CheckCircle2, TrendingUp, AlertTriangle, MessageSquareQuote,
  ChevronRight, Award, Loader2, MessagesSquare, User, Bot,
  ChevronDown, ChevronUp, Lightbulb, BookOpen, Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

const issueTypeLabel: Record<string, { label: string; color: string }> = {
  star_gap: { label: "STAR法の空白", color: "bg-purple-50 text-purple-700 border-purple-200" },
  leading_question: { label: "誘導質問", color: "bg-red-50 text-red-700 border-red-200" },
  halo_effect: { label: "ハロー効果", color: "bg-yellow-50 text-yellow-700 border-yellow-200" },
};

function StarLearningSection() {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-border/50 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-3.5 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
      >
        <div className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground">
          <BookOpen className="w-4 h-4" />
          STAR法と面接バイアスについて学ぶ
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>

      {open && (
        <div className="p-5 space-y-5 bg-card border-t border-border/50">
          <div>
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-purple-100 text-purple-700 flex items-center justify-center text-[10px] font-bold shrink-0">S</span>
              STAR法とは
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              行動面接で使われるフレームワーク。<strong>S</strong>ituation（状況）・<strong>T</strong>ask（課題）・<strong>A</strong>ction（行動）・<strong>R</strong>esult（結果）の順で深掘りすることで、候補者が実際にどう動いたかを客観的に評価できます。「チームで取り組みました」という回答に対し「あなた自身は具体的に何をしましたか？」と聞くのが典型的なSTAR深掘り質問です。
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-yellow-100 text-yellow-700 flex items-center justify-center text-[10px] font-bold shrink-0">H</span>
              ハロー効果とは
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              候補者の一つの際立った特徴（良い点・悪い点）が、他の評価項目全体に波及してしまう認知バイアス。例えば、自己紹介が上手だったという印象から、技術力や問題解決能力まで高く評価してしまうことがあります。意識的に各項目を独立して評価し、深掘り質問で裏付けを取ることが重要です。
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-red-100 text-red-700 flex items-center justify-center text-[10px] font-bold shrink-0">L</span>
              誘導質問とは
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              答えを事前に示唆してしまう質問のこと。「〇〇は大変でしたよね？」「プレッシャーに強い方ですよね？」のように、面接官が期待する答えを質問に含めてしまうパターンです。候補者は同意しやすくなり、実際の経験や能力を正確に評価できなくなります。オープンクエスチョン（「そのとき、どのように対応しましたか？」）を意識しましょう。
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Feedback() {
  const { id } = useParams<{ id: string }>();
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());

  const { data: session, isLoading: isSessionLoading } = useSession(id);
  const { data: feedback, isLoading: isFeedbackLoading } = useSessionFeedback(id);

  const isLoading = isSessionLoading || isFeedbackLoading;

  const toggleCard = (i: number) => {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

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
                  良かった点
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
                  改善点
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
              {feedback.questionAnalysis.map((analysis, i) => {
                const isHighlighted = analysis.highlight === true;
                const isExpanded = expandedCards.has(i);
                const issueInfo = analysis.issueType ? issueTypeLabel[analysis.issueType] : null;

                return (
                  <Card
                    key={i}
                    className={cn(
                      "overflow-hidden transition-colors shadow-sm",
                      isHighlighted
                        ? "border-l-4 border-l-amber-400 border-t-amber-100 border-r-amber-100 border-b-amber-100 bg-amber-50/20"
                        : "border-border/60 hover:border-primary/20"
                    )}
                  >
                    <div className={cn(
                      "px-6 py-4 border-b flex items-start gap-4",
                      isHighlighted ? "bg-amber-50/40" : "bg-muted/40"
                    )}>
                      <div className={cn(
                        "shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm",
                        isHighlighted
                          ? "bg-amber-100 text-amber-700"
                          : "bg-primary/10 text-primary"
                      )}>
                        Q{i + 1}
                      </div>
                      <div className="flex-1 pt-1 min-w-0">
                        <p className="font-medium text-[15px] leading-relaxed">
                          {analysis.question}
                        </p>
                        {isHighlighted && (
                          <div className="flex items-center gap-2 mt-2">
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-600">
                              <Sparkles className="w-3 h-3" />
                              学びのポイント
                            </span>
                            {issueInfo && (
                              <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", issueInfo.color)}>
                                {issueInfo.label}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                      <Badge variant="outline" className={cn(
                        "shrink-0 font-medium",
                        analysis.rating === "excellent" ? "bg-green-50 text-green-700 border-green-200" :
                          analysis.rating === "good" ? "bg-blue-50 text-blue-700 border-blue-200" :
                            "bg-orange-50 text-orange-700 border-orange-200"
                      )}>
                        {analysis.rating === "excellent" ? "素晴らしい" :
                          analysis.rating === "good" ? "適切" : "改善の余地あり"}
                      </Badge>
                    </div>

                    <CardContent className="p-6 space-y-4">
                      <div className="flex gap-4">
                        <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {analysis.assessment}
                        </p>
                      </div>

                      {isHighlighted && (
                        <div>
                          <button
                            onClick={() => toggleCard(i)}
                            className="flex items-center gap-1.5 text-xs font-medium text-amber-600 hover:text-amber-700 transition-colors mt-1"
                          >
                            <Lightbulb className="w-3.5 h-3.5" />
                            {isExpanded ? "詳細を閉じる" : "詳細を確認する →"}
                          </button>

                          {isExpanded && (
                            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/60 p-4 space-y-3">
                              {analysis.candidateResponse && (
                                <div>
                                  <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider mb-1">候補者の回答</p>
                                  <p className="text-sm text-foreground/80 leading-relaxed">
                                    「{analysis.candidateResponse}」
                                  </p>
                                </div>
                              )}
                              {analysis.suggestedQuestion && (
                                <div>
                                  <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider mb-1">こう質問すれば良かった</p>
                                  <p className="text-sm font-medium text-foreground leading-relaxed bg-white/70 border border-amber-200 rounded-md px-3 py-2">
                                    「{analysis.suggestedQuestion}」
                                  </p>
                                </div>
                              )}
                              {analysis.insight && (
                                <div>
                                  <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider mb-1">それで分かること</p>
                                  <p className="text-sm text-foreground/80 leading-relaxed">
                                    {analysis.insight}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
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

          {/* STAR Learning Section */}
          <StarLearningSection />

        </div>
      </div>
    </AppLayout>
  );
}
