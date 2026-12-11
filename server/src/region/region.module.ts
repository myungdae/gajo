import{Global,Module}from'@nestjs/common';import{RegionConfigService}from'./region-config.service';import{RegionShareController}from'./region-share.controller';
import{TourismResidentCardService}from'./tourism-resident-card.service';
@Global()@Module({providers:[RegionConfigService,TourismResidentCardService],controllers:[RegionShareController],exports:[RegionConfigService,TourismResidentCardService]})export class RegionModule{}
