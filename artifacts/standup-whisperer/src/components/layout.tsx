import { Link, useLocation } from "wouter";
import { Terminal, History, ChevronRight } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col font-mono text-sm selection:bg-primary/30">
      <header className="border-b border-border bg-background sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors" data-testid="link-home">
            <Terminal className="w-5 h-5" />
            <span className="font-bold tracking-tight">Standup Whisperer</span>
          </Link>
          
          <nav className="flex items-center gap-6">
            <Link 
              href="/" 
              className={`flex items-center gap-1.5 transition-colors ${location === '/' ? 'text-primary font-semibold' : 'text-muted-foreground hover:text-foreground'}`}
              data-testid="link-nav-home"
            >
              Generate
            </Link>
            <Link 
              href="/history" 
              className={`flex items-center gap-1.5 transition-colors ${location === '/history' ? 'text-primary font-semibold' : 'text-muted-foreground hover:text-foreground'}`}
              data-testid="link-nav-history"
            >
              <History className="w-4 h-4" />
              History
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 md:px-8 py-8 md:py-12 flex flex-col">
        {children}
      </main>
    </div>
  );
}
