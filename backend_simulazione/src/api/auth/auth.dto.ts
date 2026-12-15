import { IsEmail, IsIn, IsNotEmpty, IsString } from 'class-validator';
import { REGISTRABLE_ROLES, UserRole } from '../user/user.entity';

export class RegisterDto {
    @IsEmail()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;

    @IsString()
    @IsNotEmpty()
    firstName: string;

    @IsString()
    @IsNotEmpty()
    lastName: string;

    @IsIn(REGISTRABLE_ROLES)
    role: UserRole;
}

export class LoginDto {
    @IsEmail()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}
