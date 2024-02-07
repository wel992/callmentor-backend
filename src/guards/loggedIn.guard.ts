import { CanActivate, ExecutionContext, mixin, Type } from '@nestjs/common';

export const LoggedInGuard = (): Type<CanActivate> => {
    class LoggedInGuardMixin implements CanActivate {
        async canActivate(context: ExecutionContext) {
            const request = context.switchToHttp().getRequest();
            const user = request.user;
            return user && user.id > 0;
        }
    }

    const guard = mixin(LoggedInGuardMixin);
    return guard;
};
