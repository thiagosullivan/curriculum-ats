// src/components/dashboard/HealthBadge.tsx
"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";

type HealthState = "loading" | "ok" | "degraded" | "error";

export function HealthBadge() {
  const [state, setState] = useState<HealthState>("loading");

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const response = await fetch("/api/health");
        if (ignore) return;
        setState(response.ok ? "ok" : "degraded");
      } catch {
        if (ignore) return;
        setState("error");
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  if (state === "loading") {
    return <Badge variant="outline">Verificando sistema...</Badge>;
  }
  if (state === "ok") {
    return <Badge variant="default">Sistema ok</Badge>;
  }
  if (state === "degraded") {
    return <Badge variant="secondary">Sistema degradado</Badge>;
  }
  return <Badge variant="destructive">Sistema indisponível</Badge>;
}
