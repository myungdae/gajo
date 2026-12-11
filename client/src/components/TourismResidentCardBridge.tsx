import { useEffect, useState } from 'react';
import {
  fetchTourismResidentCard,
  issueTourismQuizCoupon,
  type TourismResidentCardBridge as Bridge,
  type TourismQuizCoupon,
} from '../api/client';
import { ensureTripSession } from '../tripSession';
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
  const [coupon, setCoupon] = useState<TourismQuizCoupon>();
  const [couponError, setCouponError] = useState('');

  const issueCoupon = async (result: Bridge) => {
    try {
      const trip = ensureTripSession(result.regionId);
      setCoupon(await issueTourismQuizCoupon({
        regionId: result.regionId,
        anonymousTripId: trip.anonymousTripId,
        answers: result.quizzes.map((item) => ({
          quizId: item.quizId,
          choice: item.correctChoice,
        })),
      }));
      setCouponError('');
    } catch (error: any) {
      setCouponError(error?.response?.data?.message || '혜택권을 발급하지 못했습니다.');
    }
  };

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
          ) {
            setQuizResult('CORRECT');
            void issueCoupon(result);
          }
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
    if (correct) {
      try {
        sessionStorage.setItem(
          tourismQuizStorageKey(bridge.regionId, quiz.quizId),
          'CORRECT',
        );
      } catch {
        // The answer remains visible even when storage is unavailable.
      }
      const finished = bridge.quizzes.every((item) =>
        item.quizId === quiz.quizId
          ? true
          : sessionStorage.getItem(
              tourismQuizStorageKey(bridge.regionId, item.quizId),
            ) === 'CORRECT',
      );
      if (finished) void issueCoupon(bridge);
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
        <p className="resident-card-quiz-progress">문제 {quizIndex + 1} / {bridge.quizzes.length} · 세 문제를 모두 맞혀야 혜택권이 발급됩니다.</p>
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
            {quizIndex < bridge.quizzes.length - 1 && !coupon && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setQuizIndex(quizIndex + 1);
                  setQuizResult(undefined);
                }}
              >
                다음 대병면 문제
              </button>
            )}
            {quizIndex === bridge.quizzes.length - 1 && !coupon && (
              <p>세 문제의 완료 여부를 확인하고 혜택권을 발급하고 있습니다.</p>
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
      {coupon && (
        <div className="quiz-coupon" role="status" aria-labelledby="quiz-coupon-title">
          <p className="resident-card-program">대병면 퀴즈 완료</p>
          <h3 id="quiz-coupon-title">합천 연결패스 익명 혜택권</h3>
          <p>참여업체에서 아래 QR 또는 쿠폰 번호를 보여주세요.</p>
          <img src={coupon.qrUrl} alt={`합천 연결패스 쿠폰 ${coupon.couponCode} QR`} />
          <strong className="quiz-coupon-code">{coupon.couponCode}</strong>
          <p><small>유효기간: {new Date(coupon.expiresAt).toLocaleString('ko-KR')}까지 · 1회 사용</small></p>
          <p><strong>이 혜택권은 합천군 내 등록된 참여업체에서 발급 당일 자정까지 1회 사용할 수 있습니다.</strong></p>
          <p className="resident-card-privacy">현재 위치를 추적하지 않으며, 이름·전화번호 없이 쿠폰 발급과 사용 여부만 기록됩니다.</p>
        </div>
      )}
      {couponError && <p role="alert">{couponError}</p>}
    </section>
  );
}
