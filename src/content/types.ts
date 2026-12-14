export type SkillId =
  | 'python' | 'java' | 'cpp' | 'csharp' | 'javascript' | 'typescript' | 'sql'
  | 'react' | 'nextjs' | 'nodejs' | 'fastapi' | 'tailwind'
  | 'docker' | 'kubernetes' | 'aws' | 'azure' | 'postgresql' | 'supabase';

export interface Skill {
  id: SkillId;
  label: string;
  /** Selectable skills trace to roles/projects below. */
  traceable: boolean;
}

export interface SkillGroup {
  name: string;
  skills: Skill[];
}

export interface Role {
  id: string;
  title: string;
  org: string;
  period: string;
  location: string;
  bullets: string[];
  skills: SkillId[];
}

export interface Project {
  id: string;
  name: string;
  headline: string;
  description: string;
  tags: string[];
  href?: string;
  featured?: boolean;
  skills: SkillId[];
}
