// src/app/perfil/page.tsx
import { FeederSection } from "@/components/chat/FeederSection";
import { ProfileTabs } from "@/components/profile/ProfileTabs";
import { listExperiences } from "@/repository/experiences";
import { listAchievements } from "@/repository/achievements";
import { listProjects } from "@/repository/projects";
import { listSkills } from "@/repository/skills";
import { listCourses } from "@/repository/courses";
import { listLearningItems } from "@/repository/learning";

export default function PerfilPage() {
  const experiences = listExperiences();
  const achievements = listAchievements();
  const projects = listProjects();
  const skills = listSkills();
  const courses = listCourses();
  const learningItems = listLearningItems();

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-6 text-2xl font-semibold">Perfil</h1>
      <FeederSection />
      <ProfileTabs
        experiences={experiences}
        achievements={achievements}
        projects={projects}
        skills={skills}
        courses={courses}
        learningItems={learningItems}
      />
    </main>
  );
}
