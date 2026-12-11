import { ForbiddenException } from '@nestjs/common';
import { HapcheonReportScopeGuard } from './hapcheon-report-scope.guard';

const context = (regionId: string, allowedRegionIds: string[]) => ({
  switchToHttp: () => ({
    getRequest: () => ({ params: { regionId }, adminPrincipal: { allowedRegionIds } }),
  }),
}) as any;

describe('Hapcheon report scope', () => {
  const guard = new HapcheonReportScopeGuard();
  it('allows only a Hapcheon-authorized account', () => {
    expect(guard.canActivate(context('hapcheon', ['hapcheon']))).toBe(true);
    expect(() => guard.canActivate(context('hapcheon', ['okcheon']))).toThrow(ForbiddenException);
    expect(() => guard.canActivate(context('okcheon', ['hapcheon']))).toThrow(ForbiddenException);
  });
});
