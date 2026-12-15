import { ValidationError as ClassValidatorError } from 'class-validator';
import { HttpError } from './http-error';

export class ValidationError extends HttpError {
    detail: Pick<ClassValidatorError, 'property' | 'constraints'>[];

    constructor(errors: ClassValidatorError[]) {
        super(400, 'ValidationError', errors.map(e => Object.values(e.constraints ?? {}).join(', ')).join(', '));
        this.detail = errors.map(({ property, constraints }) => ({ property, constraints }));
    }
}
