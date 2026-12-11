import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component = readFileSync(
  new URL('./components/TourismResidentCardBridge.tsx', import.meta.url),
  'utf8',
);
const entry = readFileSync(new URL('./pages/PartnerEntryPage.tsx', import.meta.url), 'utf8');
const visit = readFileSync(new URL('./pages/PartnerVisitPage.tsx', import.meta.url), 'utf8');
const home = readFileSync(new URL('./pages/HomePage.tsx', import.meta.url), 'utf8');

test('official resident-card verification stays outside the anonymous journey', () => {
  assert.match(component, /공식\s+서비스에서 진행합니다/);
  assert.match(component, /bridge\.privacyNotice/);
  assert.match(component, /개인정보 없는 대병면 여행 퀴즈/);
  assert.match(component, /다음 대병면 문제/);
  assert.match(component, /세 문제를 모두 맞혀야 혜택권이 발급됩니다/);
  assert.match(component, /합천 연결패스 익명 혜택권/);
  assert.match(component, /issueTourismQuizCoupon/);
  assert.match(component, /coupon\.qrUrl/);
  assert.match(component, /1회 사용/);
  assert.match(component, /합천군 내 등록된 참여업체/);
  assert.match(component, /현재 위치를 추적하지 않으며/);
  assert.match(component, /target="_blank"/);
  assert.doesNotMatch(component, /password|주민등록|전화번호.*입력/);
});

test('partner entry links the official card and visit separates local bonuses', () => {
  assert.match(entry, /TourismResidentCardBridge regionId=\{partner\.regionId\}/);
  assert.match(home, /region\.id === "hapcheon"/);
  assert.match(home, /TourismResidentCardBridge regionId=\{region\.id\} localBenefits/);
  assert.match(visit, /localBenefits/);
  assert.match(visit, /참여업체 지역 추가혜택/);
  assert.match(visit, /다음 합천 참여업체/);
  assert.match(visit, /selectPartnerConnection/);
  assert.match(visit, /익명 여행 단위로만 집계/);
});
