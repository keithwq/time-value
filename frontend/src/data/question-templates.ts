export interface QuestionOption {
  id: string;
  label: string;
  value: string;
  followUpQuestions?: NestedQuestion[];
}

export interface NestedQuestion {
  id: string;
  content: string;
  hint?: string;
  type: 'single' | 'multi' | 'text' | 'hybrid';
  inputKind?: 'short' | 'long';
  options?: QuestionOption[];
  required?: boolean;
  canSkip?: boolean;
  maxLength?: number;
  minLength?: number;
  placeholder?: string;
  followUpQuestions?: NestedQuestion[];
}

export interface ThemeQuestion {
  id: string;
  theme: string;
  description: string;
  icon: string;
  questions: NestedQuestion[];
}

// The questionnaire page now hydrates from backend data. This local export
// stays intentionally empty so imports keep compiling without reviving the old
// hard-coded 16-question set.
export const questionTemplates: ThemeQuestion[] = [];
