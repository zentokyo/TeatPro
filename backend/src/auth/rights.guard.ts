import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RIGHTS_KEY } from './rights.decorator';

@Injectable()
export class RightsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRights = this.reflector.getAllAndOverride<string[]>(RIGHTS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRights || requiredRights.length === 0) {
      return true;
    }
    const { user } = context.switchToHttp().getRequest();
    if (!user || !user.rights) {
      return false;
    }
    return requiredRights.some((right) => user.rights.includes(right));
  }
}
