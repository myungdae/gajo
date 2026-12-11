import { NotFoundException } from '@nestjs/common';
import { RegionConfigService } from './region-config.service';
import { TourismResidentCardService } from './tourism-resident-card.service';

describe('digital tourism resident card bridge', () => {
  const original = process.env.DIGITAL_TOURISM_RESIDENT_CARD_HAPCHEON_URL;
  const service = () =>
    new TourismResidentCardService(new RegionConfigService());

  afterEach(() => {
    if (original === undefined)
      delete process.env.DIGITAL_TOURISM_RESIDENT_CARD_HAPCHEON_URL;
    else process.env.DIGITAL_TOURISM_RESIDENT_CARD_HAPCHEON_URL = original;
  });

  it('separates the official card from the anonymous local benefit layer', () => {
    const result = service().get('hapcheon');
    expect(result).toMatchObject({
      regionId: 'hapcheon',
      providerName: '한국관광공사 디지털 관광주민증',
      officialBenefitLabel: '디지털 관광주민증 공식 혜택',
      localBenefitLabel: '합천 연결패스 지역 추가혜택',
    });
    expect(result.privacyNotice).toContain('개인정보가 전달되지 않습니다');
    expect(result.quizzes).toHaveLength(3);
    expect(result.quizzes.map((quiz) => quiz.quizId)).toEqual([
      'daebyeong-water-center-01',
      'daebyeong-hwanggang-02',
      'daebyeong-lake-food-03',
    ]);
    for (const quiz of result.quizzes) {
      expect(quiz.choices).toContain(quiz.correctChoice);
      expect(quiz.sourceLabel).toContain('한국관광공사');
    }
  });

  it('accepts a configurable official HTTPS URL and rejects an untrusted host', () => {
    process.env.DIGITAL_TOURISM_RESIDENT_CARD_HAPCHEON_URL =
      'https://korean.visitkorea.or.kr/dgtourcard/';
    expect(service().get('hapcheon').officialUrl).toBe(
      'https://korean.visitkorea.or.kr/dgtourcard/',
    );
    process.env.DIGITAL_TOURISM_RESIDENT_CARD_HAPCHEON_URL =
      'https://example.com/fake-card';
    expect(service().get('hapcheon').officialUrl).toBe(
      'https://korean.visitkorea.or.kr/dgtourcard/',
    );
  });

  it('fails closed for a region without an approved bridge', () => {
    expect(() => service().get('gajo')).toThrow(NotFoundException);
  });
});
