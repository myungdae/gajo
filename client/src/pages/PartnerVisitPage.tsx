import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  confirmQrVisit,
  fetchPublicPartner,
  requestBenefitUse,
  selectPartnerConnection,
} from "../api/client";
import { ensureTripSession } from "../tripSession";
import TourismResidentCardBridge from "../components/TourismResidentCardBridge";
export default function PartnerVisitPage() {
  const { partnerSlug = "" } = useParams(),
    navigate = useNavigate(),
    [result, setResult] = useState<any>(),
    [error, setError] = useState(""),
    [requested, setRequested] = useState<Record<string, string>>({});
  useEffect(() => {
    (async () => {
      try {
        const partner = await fetchPublicPartner(partnerSlug),
          trip = ensureTripSession(partner.regionId);
        setResult(
          await confirmQrVisit(partnerSlug, {
            anonymousTripId: trip.anonymousTripId,
            regionId: partner.regionId,
          }),
        );
      } catch (e: any) {
        setError(
          e?.response?.data?.message || "QR 방문확인을 처리하지 못했습니다.",
        );
      }
    })();
  }, [partnerSlug]);
  const use = async (id: string) => {
    try {
      const trip = ensureTripSession(result.partner.regionId),
        r = await requestBenefitUse(id, {
          anonymousTripId: trip.anonymousTripId,
          regionId: result.partner.regionId,
          idempotencyKey: crypto.randomUUID(),
        });
      setRequested((x) => ({ ...x, [id]: r.status }));
    } catch (e: any) {
      setRequested((x) => ({
        ...x,
        [id]: e?.response?.data?.message || "요청 실패",
      }));
    }
  };
  const continueTo = async (targetSlug: string) => {
    const trip = ensureTripSession(result.partner.regionId);
    try {
      await selectPartnerConnection(partnerSlug, targetSlug, {
        anonymousTripId: trip.anonymousTripId,
        regionId: result.partner.regionId,
      });
    } finally {
      navigate(`/go/${encodeURIComponent(targetSlug)}`);
    }
  };
  return (
    <main className="partner-flow">
      <small>현장 QR 방문확인</small>
      <h1>{result?.partner?.displayName || "방문을 확인하고 있어요"}</h1>
      {error && <p role="alert">{error}</p>}
      {result && (
        <>
          <p className="notice">{result.notice}</p>
          <TourismResidentCardBridge
            regionId={result.partner.regionId}
            localBenefits
          />
          <h2>참여업체 지역 추가혜택</h2>
          {result.benefits.length ? (
            result.benefits.map((b: any) => (
              <article className="benefit-card" key={b.benefitId}>
                <h3>{b.title}</h3>
                <p>{b.shortDescription || b.displayValue}</p>
                {b.conditions && (
                  <p>
                    <small>조건: {b.conditions}</small>
                  </p>
                )}
                <button
                  className="btn btn-primary"
                  disabled={Boolean(requested[b.benefitId])}
                  onClick={() => use(b.benefitId)}
                >
                  혜택 사용 요청
                </button>
                {requested[b.benefitId] && (
                  <p role="status">
                    {requested[b.benefitId] === "REQUESTED"
                      ? "업소 확인을 기다리고 있습니다."
                      : requested[b.benefitId]}
                  </p>
                )}
              </article>
            ))
          ) : (
            <p>
              현재 공개된 혜택은 없습니다. 혜택 없이도 이 업소는 AI 관광
              파트너로 참여할 수 있습니다.
            </p>
          )}
          {result.nextPartners?.length > 0 && (
            <section className="partner-next-stops" aria-labelledby="partner-next-title">
              <h2 id="partner-next-title">다음 합천 참여업체</h2>
              <p>지금 방문한 곳과 다른 업종을 먼저 보여드려 지역 안에서 여행을 이어갑니다.</p>
              <div className="partner-next-grid">
                {result.nextPartners.map((next: any) => (
                  <article key={next.partnerId}>
                    <small>{next.category || '참여업체'}</small>
                    <h3>{next.displayName}</h3>
                    {next.address && <p>{next.address}</p>}
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => continueTo(next.partnerSlug)}
                    >
                      이곳으로 여행 이어가기
                    </button>
                  </article>
                ))}
              </div>
              <p className="resident-card-privacy">선택과 방문 연결은 익명 여행 단위로만 집계됩니다.</p>
            </section>
          )}
        </>
      )}
    </main>
  );
}
