// src/services/ats/matcher.ts
import type { Experience, Achievement, Project, Skill } from "@/db/schema";
import type { JobExtraction } from "@/services/ai/extractors";

export type FilteredProfile = {
  summary: string;
  experiences: Pick<
    Experience,
    "id" | "company" | "role" | "startDate" | "endDate"
  >[];
  achievements: Pick<
    Achievement,
    "id" | "description" | "technologies" | "resultMetric" | "metricConfirmed"
  >[];
  projects: Pick<Project, "id" | "name" | "description" | "stack" | "status">[];
  skills: Pick<Skill, "id" | "name" | "category" | "level">[];
};

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function collectJobKeywords(job: JobExtraction): Set<string> {
  const set = new Set<string>();
  for (const tech of job.technologies) {
    const key = normalize(tech);
    if (key) set.add(key);
  }
  for (const entry of [...job.required, ...job.niceToHave]) {
    const key = normalize(entry.item);
    if (key) set.add(key);
  }
  return set;
}

function containsAny(haystack: string, keywords: Set<string>): boolean {
  const normalized = normalize(haystack);
  for (const keyword of keywords) {
    if (normalized.includes(keyword)) return true;
  }
  return false;
}

function intersects(values: string[], keywords: Set<string>): boolean {
  for (const value of values) {
    if (keywords.has(normalize(value))) return true;
    if (containsAny(value, keywords)) return true;
  }
  return false;
}

type FilterInput = {
  job: JobExtraction;
  experiences: Experience[];
  achievements: Achievement[];
  projects: Project[];
  skills: Skill[];
};

export function filterProfileForJob(input: FilterInput): FilteredProfile {
  const keywords = collectJobKeywords(input.job);

  const filteredSkills = input.skills.filter(
    (skill) =>
      keywords.has(normalize(skill.name)) ||
      containsAny(skill.category, keywords),
  );

  const filteredAchievements = input.achievements.filter(
    (achievement) =>
      intersects(achievement.technologies, keywords) ||
      containsAny(achievement.description, keywords),
  );

  const filteredProjects = input.projects.filter(
    (project) =>
      intersects(project.stack, keywords) ||
      containsAny(project.name, keywords) ||
      containsAny(project.description, keywords),
  );

  const trimmedExperiences = input.experiences.map((experience) => ({
    id: experience.id,
    company: experience.company,
    role: experience.role,
    startDate: experience.startDate,
    endDate: experience.endDate,
  }));

  const totalItems =
    filteredSkills.length +
    filteredAchievements.length +
    filteredProjects.length +
    trimmedExperiences.length;

  if (totalItems < 3) {
    const allSkills = input.skills.map((skill) => ({
      id: skill.id,
      name: skill.name,
      category: skill.category,
      level: skill.level,
    }));
    const allAchievements = input.achievements.map((achievement) => ({
      id: achievement.id,
      description: achievement.description,
      technologies: achievement.technologies,
      resultMetric: achievement.resultMetric,
      metricConfirmed: achievement.metricConfirmed,
    }));
    const allProjects = input.projects.map((project) => ({
      id: project.id,
      name: project.name,
      description: project.description,
      stack: project.stack,
      status: project.status,
    }));

    return {
      summary: buildSummary(input.job, allSkills, allAchievements, allProjects),
      experiences: trimmedExperiences,
      achievements: allAchievements,
      projects: allProjects,
      skills: allSkills,
    };
  }

  return {
    summary: buildSummary(
      input.job,
      filteredSkills,
      filteredAchievements,
      filteredProjects,
    ),
    experiences: trimmedExperiences,
    achievements: filteredAchievements.map((achievement) => ({
      id: achievement.id,
      description: achievement.description,
      technologies: achievement.technologies,
      resultMetric: achievement.resultMetric,
      metricConfirmed: achievement.metricConfirmed,
    })),
    projects: filteredProjects.map((project) => ({
      id: project.id,
      name: project.name,
      description: project.description,
      stack: project.stack,
      status: project.status,
    })),
    skills: filteredSkills.map((skill) => ({
      id: skill.id,
      name: skill.name,
      category: skill.category,
      level: skill.level,
    })),
  };
}

function buildSummary(
  job: JobExtraction,
  skills: Pick<Skill, "name">[],
  achievements: Pick<Achievement, "description">[],
  projects: Pick<Project, "name">[],
): string {
  const skillNames = skills.map((skill) => skill.name).join(", ");
  return [
    `Vaga: senioridade ${job.seniority}.`,
    skillNames ? `Habilidades relevantes: ${skillNames}.` : "",
    achievements.length ? `${achievements.length} conquistas relevantes.` : "",
    projects.length ? `${projects.length} projetos relevantes.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}
