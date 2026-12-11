import { Controller, Get, NotFoundException, Param, Req, UseGuards } from '@nestjs/common';
import { RegionalReportService } from './regional-report.service';
import { TourismNetworkAggregationService } from './tourism-network-aggregation.service';
import { assertCopilotAccess, CopilotAuthGuard } from '../copilot/copilot-auth';

@Controller('api/public/regional-network')
@UseGuards(CopilotAuthGuard)
export class PublicRegionalNetworkController {
  constructor(
    private readonly service: RegionalReportService,
    private readonly network: TourismNetworkAggregationService,
  ) {}

  @Get(':regionId')
  ecosystem(@Param('regionId') regionId: string, @Req() request: any) {
    if (regionId !== 'hapcheon') throw new NotFoundException();
    assertCopilotAccess(request.copilotUser, regionId);
    return this.service.ecosystem(regionId);
  }

  @Get(':regionId/live')
  live(@Param('regionId') regionId: string, @Req() request: any) {
    if (regionId !== 'hapcheon') throw new NotFoundException();
    assertCopilotAccess(request.copilotUser, regionId);
    return this.network.latestPublicRolling(regionId);
  }

  @Get(':regionId/change')
  change(@Param('regionId') regionId: string, @Req() request: any) {
    if (regionId !== 'hapcheon') throw new NotFoundException();
    assertCopilotAccess(request.copilotUser, regionId);
    return this.network.latestPublicChange(regionId);
  }
}
