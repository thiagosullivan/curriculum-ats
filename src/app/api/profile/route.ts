// src/app/api/profile/route.ts
import { NextResponse } from "next/server";
import { listExperiences } from "@/repository/experiences";
import { listAchievements } from "@/repository/achievements";
import { listProjects } from "@/repository/projects";
import { listSkills } from "@/repository/skills";
import { listCourses } from "@/repository/courses";
import { listLearningItems } from "@/repository/learning";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    experiences: listExperiences(),
    achievements: listAchievements(),
    projects: listProjects(),
    skills: listSkills(),
    courses: listCourses(),
    learningItems: listLearningItems(),
  });
}
