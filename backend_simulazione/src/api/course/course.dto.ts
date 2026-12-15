import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class CreateCourseDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsString()
    @IsNotEmpty()
    category: string;

    @IsNumber()
    @IsPositive()
    durationHours: number;

    @IsOptional()
    @IsBoolean()
    mandatory?: boolean;

    @IsOptional()
    @IsBoolean()
    active?: boolean;
}

// PUT = sostituzione completa: stessi campi della creazione
export class UpdateCourseDto extends CreateCourseDto {}

export class QueryCourseDto {
    @IsOptional()
    @IsString()
    categoria?: string;

    // in query string arriva "true"/"false" (testo): lo trasformo in booleano
    @IsOptional()
    @Transform(({ value }) => value === 'true' ? true : value === 'false' ? false : value)
    @IsBoolean()
    attivo?: boolean;
}
