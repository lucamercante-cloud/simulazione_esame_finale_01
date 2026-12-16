import { IsDateString, IsIn, IsMongoId, IsOptional } from 'class-validator';
import { ASSIGNMENT_FILTER_STATES, AssignmentFilterState } from './assignment.entity';

export class CreateAssignmentDto {
    @IsMongoId()
    course: string;

    @IsMongoId()
    employee: string;

    // "2026-12-31" oppure data e ora ISO
    @IsDateString()
    dueDate: string;
}

// della assegnazione si può modificare solo la scadenza (corso e dipendente no)
export class UpdateAssignmentDto {
    @IsDateString()
    dueDate: string;
}

export class QueryAssignmentDto {
    @IsOptional()
    @IsIn(ASSIGNMENT_FILTER_STATES)
    stato?: AssignmentFilterState;

    @IsOptional()
    @IsMongoId()
    corso?: string;

    @IsOptional()
    categoria?: string;

    // ignorato per i dipendenti: vedono solo le proprie
    @IsOptional()
    @IsMongoId()
    dipendente?: string;

    @IsOptional()
    @IsDateString()
    scadenzaDa?: string;

    @IsOptional()
    @IsDateString()
    scadenzaA?: string;
}
