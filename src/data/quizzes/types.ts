export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  lesson: string;
};

export type ChapterQuiz = {
  chapterId: string;
  title: string;
  questions: QuizQuestion[];
};
