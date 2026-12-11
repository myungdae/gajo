export type TourismQuiz = {
  quizId: string;
  question: string;
  choices: string[];
  correctChoice: string;
  successMessage: string;
  sourceLabel?: string;
};

export function tourismQuizStorageKey(regionId: string, quizId: string) {
  return `exkovia:tourism-quiz:v2:${regionId}:${quizId}`;
}

export function isCorrectTourismQuizChoice(
  quiz: TourismQuiz,
  choice: string,
) {
  return quiz.choices.includes(choice) && choice === quiz.correctChoice;
}

export function firstUnansweredTourismQuizIndex(
  regionId: string,
  quizzes: TourismQuiz[],
  completed: (key: string) => boolean,
) {
  const index = quizzes.findIndex(
    (quiz) => !completed(tourismQuizStorageKey(regionId, quiz.quizId)),
  );
  return index < 0 ? 0 : index;
}
