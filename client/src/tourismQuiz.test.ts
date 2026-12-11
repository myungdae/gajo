import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isCorrectTourismQuizChoice,
  firstUnansweredTourismQuizIndex,
  tourismQuizStorageKey,
  type TourismQuiz,
} from './tourismQuiz.ts';

const quiz: TourismQuiz = {
  quizId: 'hapcheon-haeinsa-01',
  question: '합천의 사찰은?',
  choices: ['해인사', '불국사', '통도사'],
  correctChoice: '해인사',
  successMessage: '정답',
};

test('the Hapcheon quiz accepts only a configured choice and stores no visitor identity', () => {
  assert.equal(isCorrectTourismQuizChoice(quiz, '해인사'), true);
  assert.equal(isCorrectTourismQuizChoice(quiz, '불국사'), false);
  assert.equal(isCorrectTourismQuizChoice(quiz, '임의 입력'), false);
  assert.equal(
    tourismQuizStorageKey('hapcheon', quiz.quizId),
    'exkovia:tourism-quiz:v2:hapcheon:hapcheon-haeinsa-01',
  );
});

test('the quiz sequence resumes at the first unanswered Dae-byeong question', () => {
  const quizzes = [quiz, { ...quiz, quizId: 'daebyeong-02' }];
  assert.equal(
    firstUnansweredTourismQuizIndex(
      'hapcheon',
      quizzes,
      (key) => key.endsWith(quiz.quizId),
    ),
    1,
  );
  assert.equal(
    firstUnansweredTourismQuizIndex('hapcheon', quizzes, () => true),
    0,
  );
});
