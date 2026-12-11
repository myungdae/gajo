import { Injectable, NotFoundException } from '@nestjs/common';
import { RegionConfigService } from './region-config.service';

export interface TourismResidentCardBridge {
  regionId: string;
  regionName: string;
  providerName: '한국관광공사 디지털 관광주민증';
  officialUrl: string;
  officialBenefitLabel: string;
  localBenefitLabel: string;
  privacyNotice: string;
  quizzes: Array<{
    quizId: string;
    question: string;
    choices: string[];
    correctChoice: string;
    successMessage: string;
    sourceLabel: string;
  }>;
}

const DEFAULT_OFFICIAL_URL = 'https://korean.visitkorea.or.kr/dgtourcard/';

function officialUrl(regionId: string) {
  const key = `DIGITAL_TOURISM_RESIDENT_CARD_${regionId.toUpperCase().replace(/-/g, '_')}_URL`;
  const value = process.env[key]?.trim() || DEFAULT_OFFICIAL_URL;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return DEFAULT_OFFICIAL_URL;
  }
  const extraHosts = (process.env.DIGITAL_TOURISM_RESIDENT_CARD_ALLOWED_HOSTS || '')
    .split(',')
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);
  const allowedHosts = ['visitkorea.or.kr', ...extraHosts];
  const host = parsed.hostname.toLowerCase();
  const allowed = allowedHosts.some(
    (candidate) => host === candidate || host.endsWith(`.${candidate}`),
  );
  return parsed.protocol === 'https:' && allowed ? parsed.toString() : DEFAULT_OFFICIAL_URL;
}

@Injectable()
export class TourismResidentCardService {
  constructor(private readonly regions: RegionConfigService) {}

  get(regionId: string): TourismResidentCardBridge {
    const region = this.regions.get(regionId);
    if (region.id !== 'hapcheon') {
      throw new NotFoundException(
        `Digital tourism resident card bridge is not configured for ${region.id}`,
      );
    }
    return {
      regionId: region.id,
      regionName: region.regionName,
      providerName: '한국관광공사 디지털 관광주민증',
      officialUrl: officialUrl(region.id),
      officialBenefitLabel: '디지털 관광주민증 공식 혜택',
      localBenefitLabel: `${region.regionName} 연결패스 지역 추가혜택`,
      privacyNotice:
        '관광주민증 발급과 본인확인은 공식 서비스에서 진행되며, 이 여행안내에는 이름·전화번호 같은 개인정보가 전달되지 않습니다.',
      quizzes: [
        {
          quizId: 'daebyeong-water-center-01',
          question: '대병면 회양리에서 물의 소중함과 합천댐을 소개하는 곳은 어디일까요?',
          choices: ['합천댐 물문화관', '대장경테마파크', '합천영상테마파크'],
          correctChoice: '합천댐 물문화관',
          successMessage:
            '정답입니다. 물문화관과 합천호 주변 참여업체로 여행을 이어가 보세요.',
          sourceLabel: '한국관광공사 대한민국 구석구석',
        },
        {
          quizId: 'daebyeong-hwanggang-02',
          question: '합천호는 어느 강의 물줄기를 막아 만든 호수일까요?',
          choices: ['황강', '섬진강', '금강'],
          correctChoice: '황강',
          successMessage:
            '정답입니다. 황강과 합천호가 이어 만든 대병면의 풍경을 만나보세요.',
          sourceLabel: '한국관광공사 대한민국 구석구석',
        },
        {
          quizId: 'daebyeong-lake-food-03',
          question: '합천호 주변의 대표 먹거리로 소개되는 음식은 무엇일까요?',
          choices: ['메기탕', '밀면', '간장게장'],
          correctChoice: '메기탕',
          successMessage:
            '정답입니다. 합천호 주변 음식점과 카페의 지역 추가혜택도 확인해 보세요.',
          sourceLabel: '한국관광공사 대한민국 구석구석',
        },
      ],
    };
  }
}
