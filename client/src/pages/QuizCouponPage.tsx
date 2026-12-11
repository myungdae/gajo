import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchTourismQuizCoupon, type TourismQuizCoupon } from '../api/client';

export default function QuizCouponPage() {
  const { code = '' } = useParams();
  const [coupon, setCoupon] = useState<TourismQuizCoupon>();
  const [error, setError] = useState('');
  useEffect(() => {
    fetchTourismQuizCoupon(code)
      .then(setCoupon)
      .catch(() => setError('쿠폰을 찾을 수 없습니다.'));
  }, [code]);
  return <main className="partner-flow quiz-coupon-page">
    <small>합천 연결패스</small>
    <h1>익명 디지털 혜택권</h1>
    {error && <p role="alert">{error}</p>}
    {coupon && <section className={`quiz-coupon-status ${coupon.status.toLowerCase()}`}>
      <strong className="quiz-coupon-code">{coupon.couponCode}</strong>
      <h2>{coupon.status === 'ISSUED' ? '사용할 수 있는 혜택권입니다' : coupon.status === 'REDEEMED' ? '이미 사용한 혜택권입니다' : '만료된 혜택권입니다'}</h2>
      <p>유효기간: {new Date(coupon.expiresAt).toLocaleString('ko-KR')}까지</p>
      <p><strong>합천군 내 등록된 참여업체에서 발급 당일 자정까지 1회 사용할 수 있습니다.</strong></p>
      {coupon.status === 'ISSUED' && <Link className="btn btn-primary" to={`/partner/console?coupon=${encodeURIComponent(coupon.couponCode)}`}>업주 화면에서 사용 처리</Link>}
    </section>}
    <p className="resident-card-privacy">현재 위치를 추적하지 않으며, 이름·전화번호 없이 쿠폰 상태와 사용 여부만 확인합니다.</p>
  </main>;
}
