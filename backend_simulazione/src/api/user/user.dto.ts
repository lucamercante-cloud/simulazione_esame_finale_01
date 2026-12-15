import { IsIn, IsOptional } from 'class-validator';
import { USER_ROLES, UserRole } from './user.entity';

export class QueryUserDto {
    // ATTENZIONE: il nome del query param deve essere quello scritto nello swagger
    @IsOptional()
    @IsIn(USER_ROLES)
    role?: UserRole;
}
