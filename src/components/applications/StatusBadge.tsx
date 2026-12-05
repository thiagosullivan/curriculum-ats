// src/components/applications/StatusBadge.tsx
import { Badge } from "@/components/ui/badge";
import type { ApplicationStatus } from "@/lib/validators/applications";

const labels: Record<ApplicationStatus, string> = {
  sent: "Enviado",
  in_review: "Em análise",
  interview: "Entrevista",
  rejected: "Rejeitado",
  offer: "Oferta",
  withdrawn: "Desistiu",
};

const variantByStatus: Record<
  ApplicationStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  sent: "default",
  in_review: "secondary",
  interview: "secondary",
  rejected: "destructive",
  offer: "default",
  withdrawn: "outline",
};

type Props = {
  status: ApplicationStatus;
};

export function StatusBadge({ status }: Props) {
  return <Badge variant={variantByStatus[status]}>{labels[status]}</Badge>;
}

export function statusLabel(status: ApplicationStatus): string {
  return labels[status];
}

export const STATUS_OPTIONS: ApplicationStatus[] = [
  "sent",
  "in_review",
  "interview",
  "rejected",
  "offer",
  "withdrawn",
];
