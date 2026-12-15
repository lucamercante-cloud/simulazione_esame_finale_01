import { IsMongoId, IsOptional, Matches } from 'class-validator';

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export class QueryStatisticsDto {
    // singolo mese, es. 2026-05
    @IsOptional()
    @Matches(MONTH, { message: 'mese deve essere nel formato AAAA-MM' })
    mese?: string;

    // periodo (inclusi): es. da=2026-01&a=2026-06. Se c'è "mese" prevale quello
    @IsOptional()
    @Matches(MONTH, { message: 'da deve essere nel formato AAAA-MM' })
    da?: string;

    @IsOptional()
    @Matches(MONTH, { message: 'a deve essere nel formato AAAA-MM' })
    a?: string;

    @IsOptional()
    categoria?: string;

    @IsOptional()
    @IsMongoId()
    dipendente?: string;
}
