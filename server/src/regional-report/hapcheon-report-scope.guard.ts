import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class HapcheonReportScopeGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    if (
      request.params?.regionId !== 'hapcheon' ||
      !request.adminPrincipal?.allowedRegionIds?.includes('hapcheon')
    )
      throw new ForbiddenException('Hapcheon report access denied');
    return true;
  }
}
