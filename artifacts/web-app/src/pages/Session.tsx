import { useState, useRef, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, SquareSquare, Bot, User, ShieldAlert, Loader2 } from "lucide-react";
import { useSession, useSendMessageHook, useEndSessionHook } from "@/hooks/use-sessions";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function Session() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: session, isLoading, error } = useSession(id);
  const sendMessage = useSendMessageHook();
  const endSession = useEndSessionHook();
  
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 animate-spin text-primary opacity-50" />
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <ShieldAlert className="w-16 h-16 text-destructive mb-4" />
        <h2 className="text-2xl font-bold">セッションが見つかりません</h2>
        <Button className="mt-6" onClick={() => setLocation("/")}>ホームに戻る</Button>
      </div>
    );
  }

  const isCompleted = session.status === 'completed';

  const handleSend = async () => {
    if (!input.trim() || isCompleted) return;
    
    const content = input;
    setInput(""); // Optimistic clear
    
    try {
      await sendMessage.mutateAsync({ id: session.id, data: { content } });
    } catch (e) {
      toast({ title: "メッセージの送信に失敗しました", variant: "destructive" });
      setInput(content); // Revert on error
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEndSession = async () => {
    try {
      await endSession.mutateAsync({ id: session.id });
      toast({ title: "面接を終了しました。フィードバックを生成します。" });
      setLocation(`/sessions/${session.id}/feedback`);
    } catch (e) {
      toast({ title: "セッションの終了に失敗しました", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <header className="bg-card border-b px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
              {session.candidate.name.charAt(0)}
            </div>
            <div>
              <h2 className="font-bold text-lg leading-tight">{session.candidate.name}</h2>
              <div className="text-xs text-muted-foreground flex gap-2">
                <span>{session.candidate.yearsOfExperience}年経験</span>
                <span>•</span>
                <Badge variant="outline" className="text-[10px] h-4 py-0 font-normal">
                  {session.candidate.level === 'senior' ? 'シニア' : session.candidate.level === 'middle' ? 'ミドル' : 'ジュニア'}
                </Badge>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {isCompleted && (
            <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400">完了</Badge>
          )}
          <Button 
            variant={isCompleted ? "outline" : "destructive"} 
            onClick={isCompleted ? () => setLocation(`/sessions/${session.id}/feedback`) : handleEndSession}
            disabled={endSession.isPending || sendMessage.isPending}
            className="shadow-sm font-semibold"
          >
            {endSession.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <SquareSquare className="w-4 h-4 mr-2" />}
            {isCompleted ? "フィードバックを見る" : "面接を終了する"}
          </Button>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-3xl mx-auto space-y-6 pb-4">
          
          <div className="text-center my-8">
            <Badge variant="outline" className="bg-background shadow-sm px-4 py-1 text-muted-foreground">
              面接が開始されました - {format(new Date(session.createdAt), 'HH:mm', { locale: ja })}
            </Badge>
          </div>

          {session.messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground opacity-60">
              <Bot className="w-16 h-16 mb-4" />
              <p>質問を入力して面接を始めてください</p>
              <p className="text-sm mt-2 max-w-sm text-center">
                例：「自己紹介をお願いします」「これまでに最も苦労したプロジェクトは何ですか？」
              </p>
            </div>
          )}

          {session.messages.map((msg, i) => {
            const isInterviewer = msg.role === 'interviewer';
            return (
              <div 
                key={msg.id} 
                className={cn(
                  "flex gap-4 max-w-[85%]",
                  isInterviewer ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div className={cn(
                  "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 shadow-sm border",
                  isInterviewer ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border"
                )}>
                  {isInterviewer ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                
                <div className={cn(
                  "flex flex-col gap-1",
                  isInterviewer ? "items-end" : "items-start"
                )}>
                  <div className="flex items-baseline gap-2 mx-1">
                    <span className="text-xs font-medium text-muted-foreground">
                      {isInterviewer ? "あなた (面接官)" : session.candidate.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground/60">
                      {format(new Date(msg.createdAt), 'HH:mm')}
                    </span>
                  </div>
                  
                  <div className={cn(
                    "px-5 py-3 rounded-2xl shadow-sm text-[15px] leading-relaxed whitespace-pre-wrap",
                    isInterviewer 
                      ? "bg-primary text-primary-foreground rounded-tr-sm" 
                      : "bg-card text-foreground border border-border/50 rounded-tl-sm"
                  )}>
                    {msg.content}
                  </div>
                </div>
              </div>
            );
          })}

          {sendMessage.isPending && (
            <div className="flex gap-4 max-w-[85%] mr-auto animate-pulse opacity-70">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-card border flex items-center justify-center mt-1">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-5 py-3 rounded-2xl bg-card border rounded-tl-sm text-sm text-muted-foreground flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                候補者が回答を考えています...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} className="h-4" />
        </div>
      </main>

      {/* Input Area */}
      <footer className="bg-card border-t p-4 md:p-6 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)]">
        <div className="max-w-3xl mx-auto relative">
          {isCompleted ? (
            <div className="text-center py-4 bg-muted rounded-xl text-muted-foreground border border-dashed">
              この面接セッションは終了しています
            </div>
          ) : (
            <div className="relative flex items-end gap-2 bg-background border-2 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 rounded-2xl p-2 transition-all">
              <Textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="面接の質問を入力... (Shift+Enterで改行)"
                className="min-h-[50px] max-h-[200px] resize-none border-0 focus-visible:ring-0 shadow-none bg-transparent py-3 text-base"
                disabled={sendMessage.isPending}
              />
              <Button 
                size="icon" 
                className="h-10 w-10 shrink-0 rounded-xl mb-1 mr-1 shadow-md hover-elevate disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleSend}
                disabled={!input.trim() || sendMessage.isPending}
              >
                <Send className="w-4 h-4 ml-0.5" />
              </Button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
