import { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import { HttpError } from './http-error';
import { ValidationError } from './validation.error';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof HttpError) {
        res.status(err.status).json({
            error: err.name,
            message: err.message,
            detail: err instanceof ValidationError ? err.detail : undefined
        });
        return;
    }

    // id malformato (es. /items/abc)
    if (err instanceof MongooseError.CastError) {
        res.status(404).json({ error: 'NotFound', message: 'Entity not found' });
        return;
    }

    // vincoli dello schema Mongoose non rispettati
    if (err instanceof MongooseError.ValidationError) {
        res.status(400).json({ error: err.name, message: err.message });
        return;
    }

    // JSON del body scritto male
    if (err.type === 'entity.parse.failed') {
        res.status(400).json({ error: 'BadRequest', message: 'JSON non valido' });
        return;
    }

    console.error(err);
    res.status(500).json({ error: 'InternalError', message: 'Errore interno del server' });
};
