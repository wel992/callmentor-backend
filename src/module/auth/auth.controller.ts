import {
    Controller,
    Post,
    Body,
    Inject,
    UseGuards,
    Get,
    Param,
    ParseIntPipe,
    UnauthorizedException,
    Req,
    Redirect,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto, SignupExternalDto } from './dto/signup.dto';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { User } from '@/entity/user.entity';
import { OneTimePasswordReqDto } from './dto/oneTimePasswordReq.dto';
import { TokenInfoDto } from './dto/tokenInfo.dto';
import { Permission } from '@/entity/permission.entity';
import { RolesGuard } from '@/guards/roles.guard';
import { CurrentUserType } from '@/decorators/currentUserType';
import { envConfigObj } from '@/config';
import { ResetPasswordDto } from './dto/resetPassword.dto';
import { ChangePasswordDto } from './dto/changePassword.dto';
import { LoggedInGuard } from '@/guards/loggedIn.guard';

/**
 * auth controller
 */
@Controller('auth')
export class AuthController {
    constructor(
        @Inject(AuthService) private readonly authService: AuthService,
        @Inject(JwtService) private readonly jwtService: JwtService
    ) {}

    // @Get('/test')
    // @Redirect(envConfigObj().general.frontendHost, 301)
    // async test() {
    //     console.log(envConfigObj().general.frontendHost);
    //     return { url: envConfigObj().general.frontendHost };
    // }

    @Get('/getBaseToken')
    async getBaseToken() {
        const tokenInfo: TokenInfoDto = {
            id: -1,
        };
        return {
            token: await this.jwtService.signAsync(tokenInfo),
        };
    }

    /**
     * get current user
     * @returns user
     */
    @UseGuards(AuthGuard('jwt'))
    @Get('/self')
    async getSelf(@CurrentUser() user: CurrentUserType) {
        const retVal = user as any;
        if (user.userRoles) {
            const userRoleIds = user.userRoles.map(u => u.id);
            retVal.permission =
                await this.authService.getPermissionsByUserRoleIds(userRoleIds);
        }
        return retVal;
    }
    /**
     * login
     * @param LoginDto
     * @returns token obj
     */
    @UseGuards(AuthGuard('local'))
    @Post('/login')
    async login(@Body() loginDto: LoginDto, @CurrentUser() user: CurrentUserType) {
        const tokenInfo: TokenInfoDto = {
            id: user.id,
        };
        return {
            token: await this.jwtService.signAsync(tokenInfo),
        };
    }

    /**
     * signup
     * @param LoginDto
     * @returns token obj
     */
    @Post('/signup')
    async signup(@Body() signupDto: SignupDto) {
        const user = await this.authService.signup(signupDto);
        const tokenInfo: TokenInfoDto = {
            id: user.id,
        };
        return {
            token: await this.jwtService.signAsync(tokenInfo),
        };
    }

    /**
     * send one time password
     * @param oneTimePasswordReqDto
     * @returns token obj
     */
    @Post('/sendOneTimePassword')
    async sendOneTimePassword(@Body() oneTimePasswordReqDto: OneTimePasswordReqDto) {
        await this.authService.sendOneTimePassword(oneTimePasswordReqDto);
        return { result: 'success' };
    }

    /**
     * get permission by user role id
     * @param userRoleId
     * @returns permissions
     */
    @UseGuards(AuthGuard('jwt'), RolesGuard('UserRole', 'Read'))
    @Get('/permissions/:userRoleId')
    public async getPermissionsByUserRoleId(
        @Param('userRoleId', ParseIntPipe) userRoleId: number
    ): Promise<Permission[]> {
        return this.authService.getPermissionsByUserRoleId(userRoleId);
    }

    /**
     * save permissions
     * @param permissions
     * @returns saved permissions
     */

    @UseGuards(AuthGuard('jwt'), RolesGuard('UserRole', 'Update'))
    @Post('/permissions')
    public async savePermissions(
        @Body() permissions: Permission[]
    ): Promise<Permission[]> {
        return this.authService.savePermissions(permissions);
    }

    /**
     * Endpoint to start a "sign-in via Google" challenge
     * @param req
     */
    @Get('/google')
    @UseGuards(AuthGuard('google'))
    async googleAuth(@Req() req) {}

    /**
     * After being authenticated by Google
     * @param req
     */
    // @Get('/google/callback')
    // @UseGuards(AuthGuard('google'))
    // @Redirect(envConfigObj().general.frontendHost, 301)
    // async googleAuthRedirect(@Req() req) {
    //     if (req.user) {
    //         // console.log(req.user);
    //         const externalLoginRec = await this.authService.getExternalLoginRecord(
    //             req.user.externalLoginId,
    //             req.user.identityProvider
    //         );
    //         if (!externalLoginRec) {
    //             //Require Sign UP
    //             // return { signUpInfo: req.user };
    //             return {
    //                 url: `${envConfigObj().general.frontendHost}/#/emailValidation?email=${req.user.email}&externalLoginId=${req.user.externalLoginId}&identityProvider=${req.user.identityProvider}`,
    //             };
    //         } else {
    //             const tokenInfo: TokenInfoDto = {
    //                 id: externalLoginRec.userId,
    //             };
    //             // return {
    //             //     token: await this.jwtService.signAsync(tokenInfo),
    //             // };
    //             const token = await this.jwtService.signAsync(tokenInfo);
    //             return {
    //                 url: `${envConfigObj().general.frontendHost}/#/externalCallback?token=${token}`,
    //             };
    //         }
    //     } else {
    //         throw new UnauthorizedException('Unauthorized.');
    //     }
    // }

    /**
     * Endpoint to start a "sign-in via Linkedin" challenge
     * @param req
     */
    @Get('/linkedin')
    @UseGuards(AuthGuard('linkedin'))
    async linkedinAuth(@Req() req) {}

    /**
     * After being authenticated by Linkedin
     * @param req
     */
    // @Get('/linkedin/callback')
    // @UseGuards(AuthGuard('linkedin'))
    // @Redirect(envConfigObj().general.frontendHost, 301)
    // async linkedinAuthRedirect(@Req() req) {
    //     if (req.user) {
    //         // console.log(req.user);
    //         const externalLoginRec = await this.authService.getExternalLoginRecord(
    //             req.user.externalLoginId,
    //             req.user.identityProvider
    //         );
    //         if (!externalLoginRec) {
    //             //Require Sign UP
    //             // return { signUpInfo: req.user };
    //             return {
    //                 url: `${envConfigObj().general.frontendHost}/#/emailValidation?email=${req.user.email}&externalLoginId=${req.user.externalLoginId}&identityProvider=${req.user.identityProvider}`,
    //             };
    //         } else {
    //             const tokenInfo: TokenInfoDto = {
    //                 id: externalLoginRec.userId,
    //             };
    //             // return {
    //             //     token: await this.jwtService.signAsync(tokenInfo),
    //             // };
    //             const token = await this.jwtService.signAsync(tokenInfo);
    //             return {
    //                 url: `${envConfigObj().general.frontendHost}/#/externalCallback?token=${token}`,
    //             };
    //         }
    //     } else {
    //         throw new UnauthorizedException('Unauthorized.');
    //     }
    // }

    @Get('/:provider/callback')
    @UseGuards(AuthGuard('dynamic'))
    @Redirect(envConfigObj().general.frontendHost, 301)
    async authRedirect(@Req() req, @Param('provider') provider: string) {
        if (req.user) {
            const externalLoginRec = await this.authService.getExternalLoginRecord(
                req.user.externalLoginId,
                req.user.identityProvider
            );
            if (!externalLoginRec) {
                return {
                    url: `${envConfigObj().general.frontendHost}/#/emailValidation?email=${req.user.email}&externalLoginId=${req.user.externalLoginId}&identityProvider=${req.user.identityProvider}`,
                };
            } else {
                const tokenInfo: TokenInfoDto = {
                    id: externalLoginRec.userId,
                };
                const token = await this.jwtService.signAsync(tokenInfo);
                return {
                    url: `${envConfigObj().general.frontendHost}/#/externalCallback?token=${token}`,
                };
            }
        } else {
            throw new UnauthorizedException('Unauthorized.');
        }
    }

    @Post('/signupExternal')
    async signupExternal(@Body() signupDto: SignupExternalDto) {
        const user = await this.authService.signupExternal(signupDto);
        const tokenInfo: TokenInfoDto = {
            id: user.id,
        };
        return {
            token: await this.jwtService.signAsync(tokenInfo),
        };
    }

    @Post('/forgotPassword')
    async forgotPassword(@Body() body: { email: string }) {
        await this.authService.sendResetPasswordLink(body.email);
        return {
            result: 'If you have an account with us, we will send you an email with the password reset link.',
        };
    }

    @Post('/resetPassword')
    async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
        await this.authService.resetPasswordFromOTP(resetPasswordDto);
        return { result: 'success' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/changePassword')
    async changePassword(
        @Body() changePasswordDto: ChangePasswordDto,
        @CurrentUser() user: CurrentUserType
    ) {
        await this.authService.changePassword(changePasswordDto, user);
        return { result: 'success' };
    }
}
