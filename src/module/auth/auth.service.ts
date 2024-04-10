import {
    Inject,
    BadRequestException,
    Injectable,
    InternalServerErrorException,
    UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { In, MoreThanOrEqual, Repository, UpdateResult } from 'typeorm';
import { User } from '@/entity/user.entity';
import { compareSync, hashSync } from 'bcryptjs';
import { SignupDto, SignupExternalDto } from './dto/signup.dto';
import { OneTimePassword } from '@/entity/oneTimePassword.entity';
import { OneTimePasswordReqDto } from './dto/oneTimePasswordReq.dto';
import * as moment from 'moment';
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

    public MAX_LOGIN_ATTEMPT = 3;

    public EXPIRE_HOURS = 2;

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
        }
        // check if email is already registered
        const tryGetUser = await this.userRepo.findOne({
            where: { email },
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
                user.passwordHashed = await hashSync(password);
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
                return user;
            }
        }
        throw new BadRequestException('wrong one time password!');
    }

    // async signupExternal(signupDto: SignupExternalDto): Promise<User> {
    //     const { email, oneTimePassword, externalLoginId, isMentor, identityProvider } = signupDto;
    //     // check if edu email if mentee
    //     let school = null;
    //     if (!isMentor) {
    //         school = await this.getSchoolByPostfix(email);
    //     }
    //     // check if email is already registered
    //     const tryGetUser = await this.userRepo.findOne({
    //         where: { email },
    //     });
    //     if (tryGetUser) {
    //         throw new BadRequestException('Email already used!');
    //     }
    //     const oneTimePasswords = await this.oneTimePasswordRepo.find({
    //         where: {
    //             email,
    //             expire: MoreThanOrEqual(new Date()),
    //         },
    //     });
    //     for (const otp of oneTimePasswords) {
    //         if (compareSync(oneTimePassword, otp.passwordHash)) {
    //             let user = new User();
    //             user.email = email;
    //             user.passwordHashed = null;
    //             const userRoles = await this.userRoleRepo.find({
    //                 where: {
    //                     name: In([signupDto.isMentor ? 'Mentor' : 'Mentee', 'Base']),
    //                 },
    //             });
    //             user.userRoles = userRoles;
    //             user = await this.userRepo.save(user);
    //             if (isMentor) {
    //                 let mentor = new Mentor();
    //                 mentor.user = user;
    //                 mentor = await this.mentorRepo.save(mentor);
    //                 const mentorReview = new MentorReview();
    //                 mentorReview.mentor = mentor;
    //                 await this.mentorReviewRepo.save(mentorReview);
    //             } else {
    //                 const mentee = new Mentee();
    //                 mentee.user = user;
    //                 mentee.school = school;
    //                 await this.menteeRepo.save(mentee);
    //             }

    //             //Write to ExternalLogin table
    //             let newlyCreatedUser = await this.userRepo.findOne({ where: { email: email } });
    //             const externalLogin = new ExternalLogin();
    //             externalLogin.externalLoginId = externalLoginId;
    //             externalLogin.userId = newlyCreatedUser.id;
    //             externalLogin.identityProvider = identityProvider;
    //             await this.externalLoginRepo.save(externalLogin);

    //             return user;
    //         }
    //     }
    //     throw new BadRequestException('wrong one time password!');
    // }

    async signupExternal(signupDto: SignupExternalDto): Promise<User> {
        const { email, externalLoginId, isMentor, identityProvider } = signupDto;
        // check if edu email if mentee
        let school = null;
        if (!isMentor) {
            school = await this.getSchoolByPostfix(email);
        }
        // check if email is already registered
        const tryGetUser = await this.userRepo.findOne({
            where: { email },
        });
        if (tryGetUser) {
            throw new BadRequestException('Email already used!');
        }
        let user = new User();
        user.email = email;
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
        let newlyCreatedUser = await this.userRepo.findOne({ where: { email: email } });
        const externalLogin = new ExternalLogin();
        externalLogin.externalLoginId = externalLoginId;
        externalLogin.userId = newlyCreatedUser.id;
        externalLogin.identityProvider = identityProvider;
        await this.externalLoginRepo.save(externalLogin);

        return user;
        throw new BadRequestException('wrong one time password!');
    }

    async getExternalLoginRecord(externalLoginId: string, identityProvider: string):Promise<ExternalLogin>{
        const externalLoginRec = await this.externalLoginRepo.findOne({
            where: { externalLoginId: externalLoginId, identityProvider: identityProvider },
        });
        return externalLoginRec;
    }

    async sendOneTimePassword(oneTimePasswordReqDto: OneTimePasswordReqDto) {
        const { email } = oneTimePasswordReqDto;
        const password = this.generateOneTimePassword();
        let oneTimePassword = new OneTimePassword();
        oneTimePassword.passwordHash = await hashSync(password);
        oneTimePassword.expire = this.generateExpire();
        oneTimePassword.email = email;
        oneTimePassword = await this.oneTimePasswordRepo.save(oneTimePassword);

        // send verify email
        await this.mailerService.sendMail({
            to: email, // list of receivers
            from: process.env.EMAIL, // sender address
            subject: 'CallMentor Verification Code', // Subject line
            html: `\
               <h1>Verify your login</h1>\
               <p>Here's your one-time password to sign up to CallMentor:</p>\
               <p>${password}</p>\
               <p>This code will expire in ${this.EXPIRE_HOURS} hours.</p>\
           `, // HTML body content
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
            };
        }

        const extraInfo = await this.getCurrentUserInfo(tokenInfo.id);
        return { ...existUser, ...extraInfo };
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
        return {
            mentorId: mentor?.id,
            menteeId: mentee?.id,
            mentorActive: mentor?.mentorStatus.name === 'Done',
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
        const school = await this.schoolRepo.findOne({
            where: {
                emailPostfix: postfix,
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
