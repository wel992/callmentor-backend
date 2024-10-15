export class SignupDto {
    email?: string;
    password?: string;
    oneTimePassword?: string;
    isMentor?: boolean;
}

export class SignupExternalDto {
    email?: string;
    externalLoginId?: string;
    oneTimePassword?: string;
    isMentor?: boolean;
    identityProvider?: string;
}

