// src/lib/generate-types.ts
export type JobWeight = "critical" | "important" | "desirable";

export type JobRequirementItem = {
  item: string;
  justification: string;
  weight: JobWeight;
};

export type JobExtractResult = {
  required: JobRequirementItem[];
  niceToHave: JobRequirementItem[];
  seniority: "junior" | "pleno" | "senior" | "especialista";
  technologies: string[];
  weightByItem: Record<string, JobWeight>;
  cached: boolean;
};

export type GapItem = {
  item: string;
  reason: string;
};

export type PartialGap = {
  jobItem: string;
  profileItem: string;
  reason: string;
};

export type GapAnalysisResult = {
  critical: GapItem[];
  important: GapItem[];
  desirable: GapItem[];
  partial: PartialGap[];
};

export type AnalyzeResult = {
  resumeId: number;
  gaps: GapAnalysisResult;
  cached: boolean;
};

export type QuestionType = "yes_no_partial" | "numeric_range" | "free_text";

export type QuestionPayload = {
  id: string;
  topic: string;
  type: QuestionType;
  question: string;
  options?: string[];
};

export type QuestionsResult = {
  questions: QuestionPayload[];
  cached: boolean;
};
