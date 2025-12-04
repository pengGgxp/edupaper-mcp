export enum QuestionType {
  SINGLE_CHOICE = "single_choice",
  MULTIPLE_CHOICE = "multiple_choice",
  TRUE_FALSE = "true_false",
  FILL_IN_BLANK = "fill_in_blank",
  SHORT_ANSWER = "short_answer",
  NOUN_EXPLANATION = "noun_explanation",
  CALCULATION = "calculation",
}

export interface Question {
  id?: string;
  type: QuestionType;
  content: string; // For math, this can be the text description
  options?: string[]; // For choice questions
  answer?: string; // For reference/grading (optional in student paper)
  points?: number;
}

export interface ExamConfig {
  title: string;
  topic: string;
  questionCounts?: {
    [key in QuestionType]?: number;
  };
  questions?: Question[]; // Optional: if provided, these are used directly
}

export interface UploadResult {
  fileName: string;
  downloadLink: string;
  size: number;
}
