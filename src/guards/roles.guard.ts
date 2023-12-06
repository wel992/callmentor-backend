import { CanActivate, ExecutionContext, Inject, mixin, Type } from '@nestjs/common';
import { AuthService } from '@/module/auth/auth.service';

export const RolesGuard = (entity: string, requiredAction: string): Type<CanActivate> => {
    class RoleGuardMixin implements CanActivate {
        @Inject(AuthService)
        private readonly authService: AuthService;

        async canActivate(context: ExecutionContext) {
            const request = context.switchToHttp().getRequest();
            const user = request.user;
            if (user.isSuperadmin) {
                return true;
            }
            const params = request.params;
            const entityType = entity || params.entityType;
            const userRoleIds = user.userRoles ? user.userRoles.map(u => u.id) : [];
            const permission =
                await this.authService.getPermissionsByUserRoleIds(userRoleIds);
            return (
                permission &&
                permission[entityType] &&
                permission[entityType][requiredAction]
            );
        }
    }

    const guard = mixin(RoleGuardMixin);
    return guard;
};
