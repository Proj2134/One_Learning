

import type { Timestamp } from 'firebase/firestore';

export type Resource = {
  id: string;
  type: 'video' | 'document' | 'website';
  title: string;
  url: string;
};

export type ModuleSection = {
  id: string;
  title: string;
  content: string;
  resources: Resource[];
};

export type EnrolledUser = {
  id: string;
  name: string;
  progress: number; // Percentage
  avatarUrl: string;
};


export type TrainingModule = {
  id: string;
  title: string;
  description: string;
  duration: string;
  enrolled: number;
  lessons: number; // This can now represent the number of sections
  category: string;
  thumbnailUrl: string;
  sections?: ModuleSection[];
  enrolledUsers?: EnrolledUser[];
  createdAt: Timestamp | string;
};

export type QuizQuestion = {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
};

export type Quiz = {
  id: string;
  title: string;
  relatedModule: string;
  questions: QuizQuestion[];
};

export type KnowledgeArticle = {
  id: string;
  title: string;
  category: string;
  content: string;
  lastUpdated: string;
  documentUrl?: string;
};

export type Employee = {
  id: string;
  name: string;
  jobTitle: string;
  department: 'Sales' | 'Support' | 'Engineering' | 'HR';
  avatarId: string;
};

// --- Static data has been removed. Data is now fetched from Firebase. ---

export const trainingModules: TrainingModule[] = [];

export const quizzes: Quiz[] = [];

export const knowledgeArticles: KnowledgeArticle[] = [];

export const employees: Employee[] = [];
