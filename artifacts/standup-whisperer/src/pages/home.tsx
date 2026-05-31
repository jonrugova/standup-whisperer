import { useState } from "react";
import { useGenerateStandup, getListStandupsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Loader2, Copy, Check, Sparkles, Terminal, Slack } from "lucide-react";
import type { Standup } from "@workspace/api-client-react/src/generated/api.schemas";

export default function Home() {
  const [rawNotes, setRawNotes] = useState("");
  const [currentResult, setCurrentResult] = useState<Standup | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isSlackCopied, setIsSlackCopied] = useState(false);
  
  const queryClient = useQueryClient();
  const generateStandup = useGenerateStandup();

  const handleGenerate = () => {
    if (!rawNotes.trim()) {
      toast({
        title: "Empty notes",
        description: "Please enter some notes to generate a standup.",
        variant: "destructive"
      });
      return;
    }

    setCurrentResult(null);
    generateStandup.mutate({ data: { rawNotes } }, {
      onSuccess: (data) => {
        setCurrentResult(data);
        setRawNotes("");
        queryClient.invalidateQueries({ queryKey: getListStandupsQueryKey() });
        toast({
          title: "Standup generated",
          description: "Your notes have been successfully formatted.",
        });
      },
      onError: (error) => {
        toast({
          title: "Generation failed",
          description: error?.error || "An unexpected error occurred.",
          variant: "destructive"
        });
      }
    });
  };

  const handleCopy = () => {
    if (!currentResult) return;
    
    const formatSection = (title: string, items: string[]) => {
      if (!items || items.length === 0) return "";
      return `**${title}**\n${items.map(item => `- ${item}`).join('\n')}\n\n`;
    };

    const text = [
      formatSection("Yesterday", currentResult.yesterday),
      formatSection("Today", currentResult.today),
      formatSection("Blockers", currentResult.blockers)
    ].join('').trim();

    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    toast({
      title: "Copied to clipboard",
      description: "Standup formatted text has been copied.",
    });
  };

  const handleCopySlack = () => {
    if (!currentResult) return;

    const formatSection = (title: string, items: string[]) => {
      if (!items || items.length === 0) return "";
      return `*${title}*\n${items.map(item => `• ${item}`).join('\n')}\n\n`;
    };

    const text = [
      formatSection("Yesterday", currentResult.yesterday),
      formatSection("Today", currentResult.today),
      formatSection("Blockers", currentResult.blockers)
    ].join('').trim();

    navigator.clipboard.writeText(text);
    setIsSlackCopied(true);
    setTimeout(() => setIsSlackCopied(false), 2000);
    toast({
      title: "Copied for Slack",
      description: "Slack-formatted standup has been copied.",
    });
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-2xl mx-auto h-full">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Extract clarity from chaos.</h1>
        <p className="text-muted-foreground">Paste your messy scratchpad notes, raw thoughts, or commit history. Get a clean, structured update ready to share.</p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="relative group">
          <Textarea 
            value={rawNotes}
            onChange={(e) => setRawNotes(e.target.value)}
            placeholder="Fixed the auth bug... investigated slow queries... need review on PR #123... still blocked on staging db access..."
            className="min-h-[200px] resize-y bg-background border-border/50 focus:border-primary font-mono text-sm shadow-sm transition-all p-4"
            data-testid="input-rawnotes"
          />
          <div className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity text-xs text-muted-foreground pointer-events-none">
            Markdown supported
          </div>
        </div>
        
        <div className="flex justify-end">
          <Button 
            onClick={handleGenerate} 
            disabled={generateStandup.isPending || !rawNotes.trim()}
            className="font-mono"
            data-testid="button-generate"
          >
            {generateStandup.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Standup
              </>
            )}
          </Button>
        </div>
      </div>

      {currentResult && (
        <div className="mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-primary flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              Output
            </h2>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopySlack}
                className="font-mono text-xs"
                data-testid="button-copy-slack"
              >
                {isSlackCopied ? (
                  <><Check className="w-3.5 h-3.5 mr-1.5 text-green-500" /> Copied</>
                ) : (
                  <><Slack className="w-3.5 h-3.5 mr-1.5" /> Copy to Slack</>
                )}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleCopy}
                className="font-mono text-xs"
                data-testid="button-copy"
              >
                {isCopied ? (
                  <><Check className="w-3.5 h-3.5 mr-1.5 text-green-500" /> Copied</>
                ) : (
                  <><Copy className="w-3.5 h-3.5 mr-1.5" /> Copy to clipboard</>
                )}
              </Button>
            </div>
          </div>
          
          <div className="bg-card border border-border/50 rounded-lg p-6 shadow-sm font-sans space-y-6">
            <Section title="Yesterday" items={currentResult.yesterday} />
            <Section title="Today" items={currentResult.today} />
            <Section title="Blockers" items={currentResult.blockers} isBlocker />
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, items, isBlocker = false }: { title: string, items: string[], isBlocker?: boolean }) {
  if (!items || items.length === 0) {
    if (isBlocker) return null; // Don't show empty blockers section
    return (
      <div className="space-y-2">
        <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider">{title}</h3>
        <p className="text-muted-foreground text-sm italic">None</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className={`font-bold text-sm uppercase tracking-wider ${isBlocker ? 'text-destructive' : 'text-primary'}`}>
        {title}
      </h3>
      <ul className="space-y-1.5 pl-5 list-outside text-sm">
        {items.map((item, idx) => (
          <li key={idx} className="relative before:content-['-'] before:absolute before:-left-5 before:text-muted-foreground text-foreground/90 leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
