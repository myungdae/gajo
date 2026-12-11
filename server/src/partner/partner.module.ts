import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  BenefitRedemption,
  BenefitRedemptionSchema,
  BenefitDailyCounter,
  BenefitDailyCounterSchema,
  Partner,
  PartnerActivity,
  PartnerActivitySchema,
  PartnerBenefit,
  PartnerBenefitSchema,
  PartnerSchema,
  TourismQuizCoupon,
  TourismQuizCouponSchema,
} from './partner.schema';
import {
  PartnerAdminController,
  PartnerController,
  PartnerReportController,
} from './partner.controller';
import { PartnerService } from './partner.service';
import {
  InMemoryPublicWriteRateLimitStore,
  PUBLIC_WRITE_RATE_LIMIT_STORE,
  PublicClientIdentityService,
  PublicWriteRateLimitGuard,
} from './public-write-security';
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Partner.name, schema: PartnerSchema },
      { name: PartnerBenefit.name, schema: PartnerBenefitSchema },
      { name: PartnerActivity.name, schema: PartnerActivitySchema },
      { name: BenefitRedemption.name, schema: BenefitRedemptionSchema },
      { name: BenefitDailyCounter.name, schema: BenefitDailyCounterSchema },
      { name: TourismQuizCoupon.name, schema: TourismQuizCouponSchema },
    ]),
  ],
  controllers: [PartnerController, PartnerAdminController, PartnerReportController],
  providers: [
    PartnerService,
    PublicClientIdentityService,
    PublicWriteRateLimitGuard,
    InMemoryPublicWriteRateLimitStore,
    {
      provide: PUBLIC_WRITE_RATE_LIMIT_STORE,
      useExisting: InMemoryPublicWriteRateLimitStore,
    },
  ],
  exports: [
    PartnerService,
    PublicClientIdentityService,
    PublicWriteRateLimitGuard,
    InMemoryPublicWriteRateLimitStore,
    PUBLIC_WRITE_RATE_LIMIT_STORE,
  ],
})
export class PartnerModule {}
