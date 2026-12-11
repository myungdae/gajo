import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { PublicRegionalNetworkController } from './public-regional-network.controller';
import { RegionalReportService } from './regional-report.service';
import { CopilotAuthGuard } from '../copilot/copilot-auth';
import { TourismNetworkAggregationService } from './tourism-network-aggregation.service';

describe('Public Hapcheon regional network', () => {
  let app: INestApplication;
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [PublicRegionalNetworkController],
      providers: [
        {
          provide: RegionalReportService,
          useValue: {
            ecosystem: (regionId: string) => ({
              region: { id: regionId },
              status: 'AVAILABLE',
              nodes: [],
              edges: [],
            }),
          },
        },
        {
          provide: TourismNetworkAggregationService,
          useValue: {
            latestPublicRolling: () => ({ released: { nodes: [], edges: [] } }),
            latestPublicChange: () => ({ status: 'INSUFFICIENT_HISTORY' }),
          },
        },
      ],
    })
      .overrideGuard(CopilotAuthGuard)
      .useValue({ canActivate: (context: any) => {
        context.switchToHttp().getRequest().copilotUser = {
          sub: 'report-viewer', username: 'viewer', role: 'VIEWER', regions: ['hapcheon'],
        };
        return true;
      } })
      .compile();
    app = module.createNestApplication();
    await app.init();
  });
  it('serves only the guarded Hapcheon network route', async () => {
    await request(app.getHttpServer())
      .get('/api/public/regional-network/hapcheon')
      .expect(200)
      .expect(({ body }) => expect(body.region.id).toBe('hapcheon'));
    await request(app.getHttpServer())
      .get('/api/public/regional-network/okcheon')
      .expect(404);
  });
  afterAll(() => app.close());
});
