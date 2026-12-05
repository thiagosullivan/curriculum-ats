// src/components/chat/FeederSection.tsx
"use client";

import { useState } from "react";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { ExtractedDataPanel } from "@/components/chat/ExtractedDataPanel";
import type { ExtractedPayload } from "@/lib/chat-types";

export function FeederSection() {
  const [extraction, setExtraction] = useState<ExtractedPayload | null>(null);

  return (
    <section className="mb-8 grid gap-4 md:grid-cols-2">
      <ChatPanel onExtracted={setExtraction} />
      <ExtractedDataPanel
        payload={extraction}
        onConfirmed={() => setExtraction(null)}
        onDiscarded={() => setExtraction(null)}
      />
    </section>
  );
}
