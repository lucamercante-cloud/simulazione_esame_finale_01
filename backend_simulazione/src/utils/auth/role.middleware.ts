import { NextFunction, Request, Response } from 'express';
import { UserRole } from '../../api/user/user.entity';
import { ForbiddenError } from '../../errors/http-error';

// Da usare DOPO isAuthenticated:  router.post('/', requireRole('admin'), ...)
// Se lo swagger chiede 404 al posto di 403, lancia NotFoundError qui sotto.
export const requireRole = (...roles: UserRole[]) =>
    (req: Request, res: Response, next: NextFunction) => {
        if (!roles.includes(req.user!.role)) {
            next(new ForbiddenError());
            return;
        }
        next();
    };
