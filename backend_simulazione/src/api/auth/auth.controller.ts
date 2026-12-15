import { NextFunction, Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';
import passport from 'passport';
import { env } from '../../config/env';
import { UnauthorizedError } from '../../errors/http-error';
import { TypedRequest } from '../../lib/typed-request';
import userSrv from '../user/user.service';
import { RegisterDto } from './auth.dto';

export const register = async (req: TypedRequest<RegisterDto>, res: Response) => {
    res.status(201).json(await userSrv.add(req.body));
};

export const login = (req: Request, res: Response, next: NextFunction) => {
    passport.authenticate('local', { session: false },
        (err: unknown, user: Express.User | false, info?: { message: string }) => {
            if (err) {
                next(err);
                return;
            }
            if (!user) {
                next(new UnauthorizedError(info?.message));
                return;
            }
            const token = jwt.sign({ id: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
            res.json({ user, token });
        }
    )(req, res, next);
};
