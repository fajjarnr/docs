export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  lesson: string;
};

export type UnitQuiz = {
  unitId: string;
  title: string;
  questions: QuizQuestion[];
};
