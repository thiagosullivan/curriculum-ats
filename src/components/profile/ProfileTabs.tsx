// src/components/profile/ProfileTabs.tsx
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExperienceList } from "./ExperienceList";
import { AchievementList } from "./AchievementList";
import { ProjectList } from "./ProjectList";
import { SkillList } from "./SkillList";
import { CourseList } from "./CourseList";
import { LearningList } from "./LearningList";
import type {
  Experience,
  Achievement,
  Project,
  Skill,
  Course,
  LearningItem,
} from "@/db/schema";

type Props = {
  experiences: Experience[];
  achievements: Achievement[];
  projects: Project[];
  skills: Skill[];
  courses: Course[];
  learningItems: LearningItem[];
};

export function ProfileTabs({
  experiences,
  achievements,
  projects,
  skills,
  courses,
  learningItems,
}: Props) {
  return (
    <Tabs defaultValue="experiences">
      <div className="flex flex-col items-center justify-center gap-4">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="experiences">Experiências</TabsTrigger>
          <TabsTrigger value="achievements">Conquistas</TabsTrigger>
          <TabsTrigger value="projects">Projetos</TabsTrigger>
          <TabsTrigger value="skills">Habilidades</TabsTrigger>
          <TabsTrigger value="courses">Cursos</TabsTrigger>
          <TabsTrigger value="learning">Aprendizado</TabsTrigger>
        </TabsList>
        <TabsContent value="experiences">
          <ExperienceList items={experiences} />
        </TabsContent>
        <TabsContent value="achievements">
          <AchievementList
            items={achievements}
            experiences={experiences}
            projects={projects}
          />
        </TabsContent>
        <TabsContent value="projects">
          <ProjectList items={projects} />
        </TabsContent>
        <TabsContent value="skills">
          <SkillList items={skills} />
        </TabsContent>
        <TabsContent value="courses">
          <CourseList items={courses} />
        </TabsContent>
        <TabsContent value="learning">
          <LearningList items={learningItems} />
        </TabsContent>
      </div>
    </Tabs>
  );
}
