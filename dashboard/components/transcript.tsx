import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { TranscriptTurn } from "@/lib/types";

export function Transcript({ turns }: { turns: TranscriptTurn[] }) {
  // Filter out system messages
  const visible = turns.filter((t) => t.role !== "system");

  if (!visible.length) {
    return <p className="text-sm text-muted-foreground">No transcript available.</p>;
  }

  return (
    <ScrollArea className="h-[400px] rounded-md border p-4">
      <div className="space-y-3">
        {visible.map((turn, i) => {
          const text = turn.message || turn.content || "";
          const isAI = turn.role === "assistant" || turn.role === "bot";
          return (
            <div
              key={i}
              className={cn(
                "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                isAI
                  ? "bg-muted text-foreground"
                  : "ml-auto bg-primary text-primary-foreground"
              )}
            >
              <p className="mb-0.5 text-[10px] font-medium uppercase opacity-60">
                {isAI ? "Emma" : "Caller"}
              </p>
              {text}
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
