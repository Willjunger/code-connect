import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from './auth.guard.js';

@Injectable()
export class OptionalAuthGuard extends AuthGuard {
  override async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<{ headers: { authorization?: string } }>();
    return request.headers.authorization ? super.canActivate(context) : true;
  }
}
