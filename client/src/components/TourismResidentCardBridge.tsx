import { useEffect, useState } from 'react';
import {
  fetchTourismResidentCard,
  type TourismResidentCardBridge as Bridge,
} from '../api/client';
import {
  isCorrectTourismQuizChoice,
  firstUnansweredTourismQuizIndex,
  tourismQuizStorageKey,
} from '../tourismQuiz';

export default function TourismResidentCardBridge({
  regionId,
  localBenefits = false,
}: {
  regionId: string;
  localBenefits?: boolean;
}) {
  const [bridge, setBridge] = useState<Bridge>();
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizResult, setQuizResult] = useState<'CORRECT' | 'RETRY'>();

  useEffect(() => {
    let live = true;
    fetchTourismResidentCard(regionId)
      .then((result) => {
        if (!live) return;
        setBridge(result);
        try {
          const nextIndex = firstUnansweredTourismQuizIndex(
            result.regionId,
            result.quizzes,
            (key) => sessionStorage.getItem(key) === 'CORRECT',
          );
          setQuizIndex(nextIndex);
          if (
            result.quizzes.length > 0 &&
            result.quizzes.every(
              (quiz) =>
                sessionStorage.getItem(
                  tourismQuizStorageKey(result.regionId, quiz.quizId),
                ) === 'CORRECT',
            )
          )
            setQuizResult('CORRECT');
        } catch {
          // A blocked storage API must not block the visitor flow.
        }
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [regionId]);

  if (!bridge) return null;
  const quiz = bridge.quizzes[quizIndex];
  const answer = (choice: string) => {
    if (!quiz) return;
    const correct = isCorrectTourismQuizChoice(quiz, choice);
    setQuizResult(correct ? 'CORRECT' : 'RETRY');
    if (correct)
      try {
        sessionStorage.setItem(
          tourismQuizStorageKey(bridge.regionId, quiz.quizId),
          'CORRECT',
        );
      } catch {
        // The answer remains visible even when storage is unavailable.
      }
  };
  return (
    <section className="resident-card-bridge" aria-labelledby="resident-card-title">
      <p className="resident-card-program">공식 관광 혜택 연계</p>
      <h2 id="resident-card-title">{bridge.officialBenefitLabel}</h2>
      <p>
        관광주민증 발급·본인확인과 공식 할인 확인은 한국관광공사의 공식
        서비스에서 진행합니다.
      </p>
      <a
        className="btn btn-outline"
        href={bridge.officialUrl}
        target="_blank"
        rel="noreferrer"
      >
        합천 관광주민증 발급·혜택 보기
      </a>
      <p className="resident-card-privacy">{bridge.privacyNotice}</p>
      {quiz && <div className="resident-card-quiz">
        <p className="resident-card-program">개인정보 없는 대병면 여행 퀴즈</p>
        <h3>{quiz.question}</h3>
        <div className="resident-card-quiz-choices">
          {quiz.choices.map((choice) => (
            <button
              type="button"
              className="btn btn-outline"
              key={choice}
              onClick={() => answer(choice)}
            >
              {choice}
            </button>
          ))}
        </div>
        {quizResult === 'CORRECT' && (
          <div className="resident-card-quiz-success" role="status">
            <p>{quiz.successMessage}</p>
            {bridge.quizzes.length > 1 && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setQuizIndex((quizIndex + 1) % bridge.quizzes.length);
                  setQuizResult(undefined);
                }}
              >
                다음 대병면 문제
              </button>
            )}
          </div>
        )}
        {quizResult === 'RETRY' && (
          <p role="status">아쉽습니다. 다른 답을 한 번 골라보세요.</p>
        )}
        <p className="resident-card-privacy">자료: {quiz.sourceLabel}</p>
      </div>}
      {localBenefits && (
        <div className="resident-card-local-layer">
          <strong>{bridge.localBenefitLabel}</strong>
          <p>
            아래 혜택은 참여업체가 별도로 제공하는 지역 추가혜택입니다.
            공식 관광주민증 혜택과 구분해 확인해 주세요.
          </p>
        </div>
      )}
    </section>
  );
}
