/**
 * Content model (AGENTS.md §7.3). Every record may carry `placeholder: true`,
 * which renders a visible "PLACEHOLDER" badge. Remove placeholders before launch.
 */
export interface Link {
  label: string;
  url: string;
}

interface Base {
  placeholder?: boolean;
}

export interface Experience extends Base {
  title: string;
  organization: string;
  role?: string;
  start?: string;
  end?: string;
  summary?: string;
  contributions?: string[];
  outcomes?: string[];
  tools?: string[];
  links?: Link[];
}

export interface Milestone extends Base {
  title: string;
  date?: string;
  description?: string;
  evidence?: Link;
}

export type GoalPeriod = 'weekly' | 'monthly';
export type GoalStatus = 'not-started' | 'in-progress' | 'done';

export interface Goal extends Base {
  title: string;
  period: GoalPeriod;
  status: GoalStatus;
  description?: string;
}

export interface Book extends Base {
  title: string;
  author: string;
  status: 'read' | 'reading' | 'planned';
  /** Only an owner-supplied rating; never invent one. */
  rating?: { value: number; scale: number };
  recommendation?: string;
  notes?: string;
}

export interface Subject extends Base {
  name: string;
  topics?: string[];
  evidence?: string;
  /** Only an owner-approved stat with its scale and criteria. */
  stat?: { value: number; scale: number; criteria: string };
}

/** A picture in public/photos/, referenced by its file name. */
export interface Photo {
  file: string;
  caption: string;
}

export interface Activity extends Base {
  title: string;
  role?: string;
  dates?: string;
  description?: string;
  achievements?: string[];
  links?: Link[];
  photos?: Photo[];
}

export interface Resource extends Base {
  label: string;
  url?: string;
  dates?: string;
  description?: string;
  points?: string[];
}

export interface PortfolioContent {
  owner: { displayName: string; placeholder?: boolean };
  resources: Resource[];
  milestones: Milestone[];
  goals: { updatedAt: string; items: Goal[]; placeholder?: boolean };
  books: Book[];
  extracurriculars: Activity[];
  internships: Experience[];
  workExperience: Experience[];
  subjects: Subject[];
  easterEgg: { title: string; body: string; placeholder?: boolean };
  /** The lab assistant with red glasses: lines she says, in order. */
  labAide: { name: string; lines: string[]; placeholder?: boolean };
}
