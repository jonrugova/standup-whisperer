import { useListStandups, useDeleteStandup, getListStandupsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2, Terminal, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import type { Standup } from "@workspace/api-client-react/src/generated/api.schemas";

export default function History() {
  const { data: standups, isLoading, isError, error } = useListStandups();
  const deleteStandup = useDeleteStandup();
  const queryClient = useQueryClient();

  const handleDelete = (id: number) => {
    deleteStandup.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListStandupsQueryKey() });
        toast({
          title: "Entry deleted",
          description: "The standup entry has been removed from your history.",
        });
      },
      onError: (err) => {
        toast({
          title: "Failed to delete",
          description: err?.error || "Could not delete the entry.",
          variant: "destructive"
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 w-full max-w-3xl mx-auto">
        <div className="flex flex-col gap-2 mb-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        {[1, 2, 3].map(i => (
          <div key={i} className="border border-border/50 rounded-lg p-6 bg-card">
            <div className="flex justify-between items-start mb-4">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-8 w-8 rounded-md" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-12 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center gap-4">
        <AlertCircle className="w-10 h-10 text-destructive" />
        <div className="space-y-1">
          <h3 className="font-bold text-lg">Failed to load history</h3>
          <p className="text-muted-foreground text-sm max-w-md">
            {error?.error || "An unexpected error occurred while fetching your history."}
          </p>
        </div>
        <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: getListStandupsQueryKey() })}>
          Try again
        </Button>
      </div>
    );
  }

  if (!standups || standups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center gap-4 border border-dashed border-border/50 rounded-xl bg-card/30">
        <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
          <Terminal className="w-6 h-6 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-lg">No history yet</h3>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto">
            Your generated standups will appear here. Go to the generator to create your first one.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 w-full max-w-3xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Archive</h1>
        <p className="text-muted-foreground">Review your past updates.</p>
      </div>

      <div className="space-y-6">
        {standups.map((standup) => (
          <StandupCard 
            key={standup.id} 
            standup={standup} 
            onDelete={() => handleDelete(standup.id)}
            isDeleting={deleteStandup.isPending && deleteStandup.variables?.id === standup.id}
          />
        ))}
      </div>
    </div>
  );
}

function StandupCard({ standup, onDelete, isDeleting }: { standup: Standup, onDelete: () => void, isDeleting: boolean }) {
  return (
    <div className="border border-border/50 rounded-lg p-6 bg-card shadow-sm transition-all hover:border-border" data-testid={`card-standup-${standup.id}`}>
      <div className="flex justify-between items-start mb-6">
        <div className="text-sm text-muted-foreground font-mono">
          {format(new Date(standup.createdAt), "MMM d, yyyy 'at' h:mm a")}
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onDelete} 
          disabled={isDeleting}
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mt-2 -mr-2"
          data-testid={`button-delete-${standup.id}`}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="font-sans space-y-5">
        <Section title="Yesterday" items={standup.yesterday} />
        <Section title="Today" items={standup.today} />
        <Section title="Blockers" items={standup.blockers} isBlocker />
      </div>
    </div>
  );
}

function Section({ title, items, isBlocker = false }: { title: string, items: string[], isBlocker?: boolean }) {
  if (!items || items.length === 0) {
    if (isBlocker) return null;
    return (
      <div className="space-y-1.5">
        <h3 className="font-bold text-xs text-muted-foreground uppercase tracking-wider">{title}</h3>
        <p className="text-muted-foreground text-sm italic">None</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className={`font-bold text-xs uppercase tracking-wider ${isBlocker ? 'text-destructive/80' : 'text-primary/80'}`}>
        {title}
      </h3>
      <ul className="space-y-1 pl-4 list-outside text-sm">
        {items.map((item, idx) => (
          <li key={idx} className="relative before:content-['-'] before:absolute before:-left-4 before:text-muted-foreground text-foreground/80 leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
