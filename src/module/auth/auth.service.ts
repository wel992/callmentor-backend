import {
    Inject,
    BadRequestException,
    Injectable,
    InternalServerErrorException,
    UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { In, MoreThanOrEqual, Not, Repository, UpdateResult, IsNull } from 'typeorm';
import { User } from '@/entity/user.entity';
import { compareSync, hashSync, genSalt } from 'bcryptjs';
import { SignupDto, SignupExternalDto } from './dto/signup.dto';
import { OneTimePassword } from '@/entity/oneTimePassword.entity';
import { OneTimePasswordReqDto } from './dto/oneTimePasswordReq.dto';
import * as moment from 'moment';
import * as crypto from 'crypto';
import { MailerService } from '@nestjs-modules/mailer';
import { TokenInfoDto } from './dto/tokenInfo.dto';
import { Permission } from '@/entity/permission.entity';
import { entityConfigs } from '../generalEntity/entityConfigs';
import { Mentor } from '@/entity/mentor.entity';
import { Mentee } from '@/entity/mentee.entity';
import { UserRole } from '@/entity/userRole.entity';
import { CurrentUserType } from '@/decorators/currentUserType';
import { MentorReview } from '@/entity/mentorReview.entity';
import { School } from '@/entity/school.entity';
import { Education } from '@/entity/education.entity';
import { Experience } from '@/entity/experience.entity';
import { ExternalLogin } from '@/entity/externalLogin.entity';
import e from 'express';
import { PasswordResetToken } from '@/entity/passwordResetToken.entity';
import { ResetPasswordDto } from './dto/resetPassword.dto';
import { ChangePasswordDto } from './dto/changePassword.dto';
import { envConfigObj } from '@/config';
import { Notification } from '@/entity/notification.entity';

@Injectable()
export class AuthService {
    @InjectRepository(User)
    private userRepo: Repository<User>;

    @InjectRepository(UserRole)
    private userRoleRepo: Repository<UserRole>;

    @InjectRepository(OneTimePassword)
    private oneTimePasswordRepo: Repository<OneTimePassword>;

    @InjectRepository(Permission)
    private permissionRepo: Repository<Permission>;

    @InjectRepository(Mentor)
    private mentorRepo: Repository<Mentor>;

    @InjectRepository(MentorReview)
    private mentorReviewRepo: Repository<MentorReview>;

    @InjectRepository(Mentee)
    private menteeRepo: Repository<Mentee>;

    @InjectRepository(School)
    private schoolRepo: Repository<School>;

    @Inject(MailerService)
    private readonly mailerService: MailerService;

    @InjectRepository(ExternalLogin)
    private externalLoginRepo: Repository<ExternalLogin>;

    @InjectRepository(PasswordResetToken)
    private passwordResetTokenRepo: Repository<PasswordResetToken>;

    @InjectRepository(Notification)
    private notificationRepo: Repository<Notification>;

    public MAX_LOGIN_ATTEMPT = 3;

    public EXPIRE_HOURS = 2;

    public PASSWORD_RESET_TOKEN_EXPIRE_MINUTES = 30;

    private identityProviderList: string[] = ['Google', 'LinkedIn'];

    async localAuth(loginDto: LoginDto): Promise<User> {
        const { username, password } = loginDto;
        let user = await this.userRepo.findOne({ where: { email: username } });
        if (!user) {
            throw new BadRequestException('No such a user!');
        }

        if (user.loginAttempt >= this.MAX_LOGIN_ATTEMPT) {
            throw new InternalServerErrorException(
                'Your account is locked because of too many login attempts. '
            );
        }

        if (!user.passwordHashed) {
            // external login
            throw new BadRequestException(
                'Error: Email already used in external signin method. Please try Google or Linkedin!'
            );
        }

        if (compareSync(password, user.passwordHashed)) {
            user.loginAttempt = 0;
            user = await this.userRepo.save(user);
            return user;
        }

        user.loginAttempt += 1;
        user = await this.userRepo.save(user);
        throw new BadRequestException('Wrong password!');
    }

    async signup(signupDto: SignupDto): Promise<User> {
        const { email, password, oneTimePassword, isMentor } = signupDto;
        // check if edu email if mentee
        let school = null;
        if (!isMentor) {
            school = await this.getSchoolByPostfix(email);
            if (!school) {
                throw new BadRequestException(
                    'Error: Invalid edu Email! Please use a different email.'
                );
            }
        }
        // check if email is already registered in both email field and eduEmail field.
        const tryGetUser = await this.userRepo.findOne({
            where: [
                {
                    email: email,
                },
                {
                    eduEmail: email,
                },
            ],
        });
        if (tryGetUser) {
            throw new BadRequestException('Email already used!');
        }
        const oneTimePasswords = await this.oneTimePasswordRepo.find({
            where: {
                email,
                expire: MoreThanOrEqual(new Date()),
            },
        });
        for (const otp of oneTimePasswords) {
            if (compareSync(oneTimePassword, otp.passwordHash)) {
                let user = new User();
                user.email = email;
                const salt = await genSalt(10);
                user.passwordHashed = await hashSync(password, salt);
                const userRoles = await this.userRoleRepo.find({
                    where: {
                        name: In([signupDto.isMentor ? 'Mentor' : 'Mentee', 'Base']),
                    },
                });
                user.userRoles = userRoles;
                if (isMentor) {
                    user.eduEmail = null;
                } else {
                    user.eduEmail = email;
                }
                user = await this.userRepo.save(user);
                if (isMentor) {
                    let mentor = new Mentor();
                    mentor.user = user;
                    mentor = await this.mentorRepo.save(mentor);
                    const mentorReview = new MentorReview();
                    mentorReview.mentor = mentor;
                    await this.mentorReviewRepo.save(mentorReview);
                } else {
                    const mentee = new Mentee();
                    mentee.user = user;
                    mentee.school = school;
                    await this.menteeRepo.save(mentee);
                }
                return user;
            }
        }
        throw new BadRequestException('wrong one time password!');
    }

    async signupExternal(signupDto: SignupExternalDto): Promise<User> {
        const {
            email,
            eduEmail,
            oneTimePassword,
            externalLoginId,
            isMentor,
            identityProvider,
        } = signupDto;

        if (this.identityProviderList.indexOf(identityProvider) == -1) {
            throw new BadRequestException('Invalid identity provider.');
        }

        // check if edu email if mentee
        let school = null;
        if (!isMentor) {
            school = await this.getSchoolByPostfix(eduEmail);
            if (!school) {
                throw new BadRequestException(
                    'Error: Invalid edu Email! Please use a different email.'
                );
            }
        }
        // check if email is already registered
        const tryGetUser = await this.userRepo.findOne({
            where: [
                {
                    email: email,
                },
                {
                    eduEmail: email,
                },
            ],
        });

        //The email exists and there is password indicating the account is a local sign in account.
        if (tryGetUser && tryGetUser.passwordHashed != null) {
            throw new BadRequestException(
                'Error: Email already used in local signin method. Please try another email!'
            );
        }
        //The passwordless account with same email exists, check if provider is the same too
        if (tryGetUser && tryGetUser.passwordHashed == null) {
            throw new BadRequestException(
                'Error: You have already signed up with other provider using the same email. Please try another email!'
            );
        }

        if (!isMentor) {
            // check if email is already registered
            const tryGetUserFromEduEmail = await this.userRepo.findOne({
                where: [
                    {
                        email: eduEmail,
                    },
                    {
                        eduEmail: eduEmail,
                    },
                ],
            });
            if (tryGetUserFromEduEmail) {
                throw new BadRequestException(
                    'Error: Edu Email already used! Please use a different email.'
                );
            }
        }

        let passwordPassed = false;

        if (isMentor && !oneTimePassword) {
            passwordPassed = true;
        } else {
            const oneTimePasswords = await this.oneTimePasswordRepo.find({
                where: {
                    email: isMentor ? email : eduEmail,
                    expire: MoreThanOrEqual(new Date()),
                },
            });
            for (const otp of oneTimePasswords) {
                if (compareSync(oneTimePassword, otp.passwordHash)) {
                    passwordPassed = true;
                    break;
                }
            }
        }

        if (!passwordPassed) {
            throw new BadRequestException('wrong one time password!');
        } else {
            let user = new User();
            user.email = email;
            user.eduEmail = isMentor ? null : eduEmail;
            user.passwordHashed = null;
            const userRoles = await this.userRoleRepo.find({
                where: {
                    name: In([signupDto.isMentor ? 'Mentor' : 'Mentee', 'Base']),
                },
            });
            user.userRoles = userRoles;
            user = await this.userRepo.save(user);
            if (isMentor) {
                let mentor = new Mentor();
                mentor.user = user;
                mentor = await this.mentorRepo.save(mentor);
                const mentorReview = new MentorReview();
                mentorReview.mentor = mentor;
                await this.mentorReviewRepo.save(mentorReview);
            } else {
                const mentee = new Mentee();
                mentee.user = user;
                mentee.school = school;
                await this.menteeRepo.save(mentee);
            }

            //Write to ExternalLogin table
            const newlyCreatedUser = await this.userRepo.findOne({
                where: { email: email },
            });
            const externalLogin = new ExternalLogin();
            externalLogin.externalLoginId = externalLoginId;
            externalLogin.userId = newlyCreatedUser.id;
            externalLogin.identityProvider = identityProvider;
            await this.externalLoginRepo.save(externalLogin);

            return newlyCreatedUser;
        }
    }

    async getExternalLoginRecord(
        externalLoginId: string,
        identityProvider: string
    ): Promise<ExternalLogin> {
        const externalLoginRec = await this.externalLoginRepo.findOne({
            where: {
                externalLoginId: externalLoginId,
                identityProvider: identityProvider,
            },
        });
        return externalLoginRec;
    }

    async sendOneTimePassword(oneTimePasswordReqDto: OneTimePasswordReqDto) {
        const { email } = oneTimePasswordReqDto;
        const password = this.generateOneTimePassword();
        let oneTimePassword = new OneTimePassword();
        const salt = await genSalt(10);
        oneTimePassword.passwordHash = await hashSync(password, salt);
        oneTimePassword.expire = this.generateExpire();
        oneTimePassword.email = email;
        oneTimePassword = await this.oneTimePasswordRepo.save(oneTimePassword);

        const html = `\
               <h1>Verify your login</h1>\
               <p>Here's your one-time password to sign up to Callmentor:</p>\
               <p>${password}</p>\
               <p>This code will expire in ${this.EXPIRE_HOURS} hours.</p>\
           `; // HTML body content
        // send verify email
        await this.mailerService.sendMail({
            to: email, // list of receivers
            from: {
                name: 'Callmentor',
                address: process.env.EMAIL_SENDER, // sender address
            },
            subject: 'CallMentor Verification Code', // Subject line
            template: './email_template_v2',
            context: {
                content: html,
            },
        });
    }

    async authorize(tokenInfo: TokenInfoDto): Promise<CurrentUserType> {
        const existUser = await this.userRepo.findOne({
            where: { id: tokenInfo.id },
            relations: {
                userRoles: true,
            },
        });
        if (!existUser) {
            // throw new UnauthorizedException('wrong token');
            const baseRole = await this.userRoleRepo.findOne({
                where: { name: 'Base' },
            });
            return {
                id: -1,
                email: 'annoymousUser@callmentor.ca',
                eduEmail: null,
                firstName: 'Annoymous',
                lastName: 'User',
                isSuperadmin: false,
                loginAttempt: 0,
                verificationEmailAttempt: 0,
                passwordHashed: '',
                createdAt: new Date(),
                updatedAt: new Date(),
                userRoles: [baseRole],
                education: new Array<Education>(),
                experience: new Array<Experience>(),
                menteeId: undefined,
                mentorId: undefined,
                externalLogin: undefined,
                mentorActive: false,
                payoutReady: false,
                unReadMessages: 0,
                toJSON() {
                    delete this.passwordHashed;
                    return this;
                },
            };
        }

        const extraInfo = await this.getCurrentUserInfo(tokenInfo.id);
        return {
            ...existUser,
            ...extraInfo,
            toJSON() {
                delete this.passwordHashed;
                return this;
            },
        };
    }

    async getPermissionsByUserRoleIds(userRoleIds: number[]): Promise<any> {
        const permissions = await this.permissionRepo.find({
            where: { userRoleId: In(userRoleIds) },
        });
        const actions = ['Create', 'Update', 'Read', 'Delete'];
        const retVal = {};
        for (const permission of permissions) {
            const entity = permission.entity;
            if (!retVal[entity]) {
                retVal[entity] = {};
            }
            for (const action of actions) {
                retVal[entity][action] ||= permission[`can${action}`];
            }
        }
        return retVal;
    }

    async getPermissionsByUserRoleId(userRoleId: number): Promise<Permission[]> {
        const entities = Object.keys(entityConfigs);
        const permissions = await this.permissionRepo.find({
            where: { userRoleId },
        });
        const retVal = [];
        for (const entity of entities) {
            let permission = permissions.find(p => p.entity === entity);
            if (!permission) {
                permission = new Permission();
                permission.userRoleId = userRoleId;
                permission.entity = entity;
                permission = await this.permissionRepo.save(permission);
            }
            retVal.push(permission);
        }
        return retVal;
    }

    async savePermissions(permissions: Permission[]): Promise<Permission[]> {
        const elements = permissions as Permission[];
        return this.permissionRepo.save(elements);
    }

    async deletePermissionById(id: number): Promise<UpdateResult> {
        return this.permissionRepo.softDelete(id);
    }

    async getCurrentUserInfo(id: number) {
        const mentor = await this.mentorRepo.findOne({ where: { userId: id } });
        const mentee = await this.menteeRepo.findOne({ where: { userId: id } });
        const externalLogin = await this.externalLoginRepo.findOne({
            where: { userId: id },
        });
        const unreadNotifications = await this.notificationRepo.count({
            where: {
                sendToUserId: id,
                isRead: false,
            },
        });
        return {
            mentorId: mentor?.id,
            menteeId: mentee?.id,
            externalLogin: externalLogin?.identityProvider,
            mentorActive: ['Done', 'Connecting Payout'].includes(
                mentor?.mentorStatus.name
            ),
            payoutReady: mentor?.mentorStatus.name === 'Done',
            unReadMessages: unreadNotifications,
        };
    }

    async getUser(id: number): Promise<User> {
        return this.userRepo.findOne({
            where: { id },
            relations: {
                userRoles: true,
            },
        });
    }

    async sendResetPasswordLink(email: string) {
        const user = await this.userRepo.findOne({
            where: [
                {
                    email: email,
                    passwordHashed: Not(IsNull()),
                },
                {
                    eduEmail: email,
                    passwordHashed: Not(IsNull()),
                },
            ],
        });

        if (!user) {
            return;
        }

        //Generate record
        const otp = crypto.randomBytes(40).toString('hex'); //80 digits Hex
        const resetToken = new PasswordResetToken();
        resetToken.token = otp;
        resetToken.userId = user.id;
        resetToken.expire = moment()
            .add(this.PASSWORD_RESET_TOKEN_EXPIRE_MINUTES, 'minutes')
            .toDate();
        this.passwordResetTokenRepo.save(resetToken);

        const html = `\
               <h1>Password Reset</h1>\
               <p>Please click the following link to reset your password with Callmentor:</p>\
               <a href='${envConfigObj().general.frontendHost}/#/reset-password/${otp}'>Reset Password</a>\
               <p>This link will expire in ${this.PASSWORD_RESET_TOKEN_EXPIRE_MINUTES} minutes.</p>\
           `; // HTML body content

        //Send Reset Email
        await this.mailerService.sendMail({
            to: email, // list of receivers
            from: {
                name: 'Callmentor',
                address: process.env.EMAIL_SENDER, // sender address
            },
            subject: 'CallMentor Password Reset Link', // Subject line
            template: './email_template_v2',
            context: {
                content: html,
            },
        });
    }

    async resetPasswordFromOTP(resetPasswordFromOTP: ResetPasswordDto) {
        const now = new Date();
        //Find the valid record from db.
        const otpRec = await this.passwordResetTokenRepo.findOne({
            where: {
                token: resetPasswordFromOTP.otp,
                expire: MoreThanOrEqual(now),
            },
        });
        if (!otpRec) {
            throw new BadRequestException(
                'The password reset token is invalid or expired.'
            );
        }
        //Locate the user
        const user = await this.userRepo.findOne({
            where: {
                id: otpRec.userId,
            },
        });
        //Remove the otp record
        await this.passwordResetTokenRepo.remove(otpRec);
        //Update the password hash and save changes.
        const salt = await genSalt(10);
        user.passwordHashed = await hashSync(resetPasswordFromOTP.password, salt);
        await this.userRepo.save(user);
    }

    async changePassword(
        changePasswordDto: ChangePasswordDto,
        loggedInUser: CurrentUserType
    ) {
        //Locate the user
        const user = await this.userRepo.findOne({
            where: {
                id: loggedInUser.id,
            },
        });

        if (!compareSync(changePasswordDto.oldPassword, user.passwordHashed)) {
            throw new BadRequestException('The old password is incorrect.');
        }

        if (user.passwordHashed == null) {
            throw new BadRequestException(
                'The user is registered from external source, thus there is no password to reset.'
            );
        }

        //Update the password hash and save changes.
        const salt = await genSalt(10);
        user.passwordHashed = await hashSync(changePasswordDto.newPassword, salt);
        await this.userRepo.save(user);
    }

    private generateOneTimePassword(): string {
        const minm = 100000;
        const maxm = 999999;
        return (Math.floor(Math.random() * (maxm - minm + 1)) + minm).toString();
    }

    private generateExpire(): Date {
        return moment().add(this.EXPIRE_HOURS, 'hours').toDate();
    }

    private async getSchoolByPostfix(email: string) {
        const postfix = email.split('@')[1];
        const postfix_parts = postfix.split('.');
        const last_two_postfix = postfix_parts.slice(-2).join('.');
        const school = await this.schoolRepo.findOne({
            where: {
                emailPostfix: last_two_postfix,
            },
        });
        if (!school) {
            throw new BadRequestException(
                'School does not exist or you are not using an education email!'
            );
        }
        return school;
    }
}
