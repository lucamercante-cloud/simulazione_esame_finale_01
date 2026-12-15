import { plainToInstance } from 'class-transformer';
import { validate as classValidate } from 'class-validator';
import { NextFunction, Response } from 'express';
import { ValidationError } from '../errors/validation.error';
import { TypedRequest } from '../lib/typed-request';

type Origin = 'body' | 'query' | 'params';

function validateFn<T extends object>(dtoClass: new () => T, origin: 'body')
    : (req: TypedRequest<T, unknown, unknown>, res: Response, next: NextFunction) => Promise<void>;
function validateFn<T extends object>(dtoClass: new () => T, origin: 'query')
    : (req: TypedRequest<unknown, T, unknown>, res: Response, next: NextFunction) => Promise<void>;
function validateFn<T extends object>(dtoClass: new () => T, origin: 'params')
    : (req: TypedRequest<unknown, unknown, T>, res: Response, next: NextFunction) => Promise<void>;
function validateFn<T extends object>(dtoClass: new () => T, origin: Origin) {
    return async (req: TypedRequest<any, any, any>, res: Response, next: NextFunction) => {
        const data = plainToInstance(dtoClass, req[origin] ?? {});
        // whitelist: scarta i campi non dichiarati nel DTO (ogni campo DEVE avere un decoratore)
        const errors = await classValidate(data, { whitelist: true });

        if (errors.length > 0) {
            next(new ValidationError(errors));
            return;
        }

        // in Express 5 req.query è di sola lettura: va ridefinita
        Object.defineProperty(req, origin, { value: data, writable: true, enumerable: true, configurable: true });
        next();
    };
}

export const validate = validateFn;
