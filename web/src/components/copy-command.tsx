"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyCommand({ command }: { command: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  return (
    <div>
      <div className="flex items-start gap-2 rounded-lg bg-muted p-2 pl-4">
        <code className="min-w-0 flex-1 py-1.5 font-mono text-sm break-words">{command}</code>
        <Button variant="ghost" size="sm" onClick={copy}>
          {state === "copied" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
          Copy
        </Button>
      </div>
      <p role="status" className="mt-1 min-h-5 text-sm text-muted-foreground">
        {state === "copied" && "Copied."}
        {state === "failed" && "Your browser blocked the copy. Select the command instead."}
      </p>
    </div>
  );
}
