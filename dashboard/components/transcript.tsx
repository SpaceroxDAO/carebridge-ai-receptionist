import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { TranscriptTurn } from "@/lib/types";

export function Transcript({ turns }: { turns: TranscriptTurn[] | string }) {
  // Handle string transcripts (plain text from Vapi)
  if (typeof turns === "string") {
    if (!turns) return <p className="text-sm text-muted-foreground">No transcript available.</p>;
    return (
      <ScrollArea className="h-[420px] rounded-lg bg-[var(--surface)] p-5">
        <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-foreground">{turns}</p>
      </ScrollArea>
    );
  }

  if (!Array.isArray(turns)) {
    return <p className="text-sm text-muted-foreground">No transcript available.</p>;
  }

  const visible = turns.filter((t) => t.role !== "system");

  if (!visible.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No transcript available.
      </p>
    );
  }

  return (
    <ScrollArea className="h-[420px] rounded-lg bg-[var(--surface)] p-5">
      <div className="space-y-3">
        {visible.map((turn, i) => {
          const text = turn.message || turn.content || "";
          const isAI = turn.role === "assistant" || turn.role === "bot";
          return (
            <div
              key={i}
              className={cn(
                "max-w-[80%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed",
                isAI
                  ? "rounded-bl-md bg-white text-foreground shadow-sm"
                  : "ml-auto rounded-br-md bg-[var(--cb-blue)] text-white"
              )}
            >
              <p
                className={cn(
                  "mb-1 text-[10px] font-semibold uppercase tracking-wide",
                  isAI ? "text-[var(--cb-blue)]" : "text-white/70"
                )}
              >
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
