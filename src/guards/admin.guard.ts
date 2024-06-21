import { CanActivate, ExecutionContext, mixin, Type } from '@nestjs/common';

export const AdminGuard = (): Type<CanActivate> => {
    class LoggedInGuardMixin implements CanActivate {
        async canActivate(context: ExecutionContext) {
            const request = context.switchToHttp().getRequest();
            const user = request.user;
            return user && user.isSuperadmin;
        }
    }

    const guard = mixin(LoggedInGuardMixin);
    return guard;
};
