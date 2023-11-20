/* eslint-disable @typescript-eslint/no-unused-vars */
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * 角色名字
 * admin 为全部权限
 * banned 为没收所有权限
 */
type Role = 'user' | 'mentee' | 'mentor' | 'admin' | 'banned';

/**
 * 对于每个角色，这是可枚举的所有权限
 * 对于接口，拥有下列对应权限的接口，可以被拥有对应权限的角色访问
 */
type Permission = 'xxx' | 'yyy' | 'create' | 'update' | 'query' | 'delete' | 'all';

interface PermissionList {
    [key: string]: Permission[];
}

/**
 * 接口的权限列表
 * 对于接口，空权限数组代表所有人都都无法访问
 */
interface APIPermissionList extends PermissionList {}

/**
 * 角色权限列表
 */
interface RolePermissionList extends PermissionList {}

/**
 * 使用RBAC权限控制，即用户表-》角色表-》权限表，三个表两个中间表（不清楚用户表为一对多还是多对多）
 * 一对多的话，则为递增权限，多对多的话，则为叠加权限逻辑判断
 * 使用rxjs做控制，也可使用promise，最好不要使用同步代码？
 */
@Injectable()
export class GlobalGuard implements CanActivate {
    canActivate(
        context: ExecutionContext
    ): boolean | Promise<boolean> | Observable<boolean> {
        return this.isAuthorized() && this.isLoggedIn();
        // return true;
    }

    private isLoggedIn(): boolean {
        return true;
    }
    private isAuthorized(): boolean {
        return true;
    }
}

// interface LoginVerifiable {
//     isLoggedIn(): boolean;
// }

// interface PermissionVerifiable {
//     isAuthorized(): boolean;
// }
