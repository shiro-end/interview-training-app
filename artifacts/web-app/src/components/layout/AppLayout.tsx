import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Users, LayoutDashboard, Settings2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ApiSettingsDialog } from "@/components/ApiSettingsDialog";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasLLMKey, setHasLLMKey] = useState(false);

  useEffect(() => {
    const check = () => setHasLLMKey(!!localStorage.getItem("llm_key"));
    check();
    window.addEventListener("storage", check);
    return () => window.removeEventListener("storage", check);
  }, []);

  const handleSettingsClose = (open: boolean) => {
    setSettingsOpen(open);
    if (!open) setHasLLMKey(!!localStorage.getItem("llm_key"));
  };

  const navItems = [
    { label: "ダッシュボード", href: "/", icon: LayoutDashboard },
    { label: "候補者管理", href: "/candidates", icon: Users },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl tracking-tight text-primary">
            <Sparkles className="w-6 h-6" />
            面接トレーニング
          </Link>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className="block">
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3",
                    isActive ? "font-semibold bg-primary/10 text-primary hover:bg-primary/15" : "text-muted-foreground"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </nav>

        <div className="px-4 pb-2">
          <button
            onClick={() => setSettingsOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            <div className="relative">
              <Settings2 className="w-4 h-4" />
              {hasLLMKey && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-green-500" />
              )}
            </div>
            <span>API設定</span>
            {hasLLMKey && (
              <span className="ml-auto text-[10px] font-medium text-green-600 bg-green-50 border border-green-200 px-1.5 py-0.5 rounded-full">
                設定済
              </span>
            )}
          </button>
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-bold text-sm">
              T
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold">山田 太郎</span>
              <span className="text-xs text-muted-foreground">面接官</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen relative overflow-hidden">
        {children}
      </main>

      <ApiSettingsDialog open={settingsOpen} onOpenChange={handleSettingsClose} />
    </div>
  );
}
