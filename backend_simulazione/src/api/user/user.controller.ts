import { Request, Response } from 'express';
import { TypedRequest } from '../../lib/typed-request';
import { QueryUserDto } from './user.dto';
import userSrv from './user.service';

export const me = async (req: Request, res: Response) => {
    res.json(req.user);
};

export const list = async (req: TypedRequest<unknown, QueryUserDto>, res: Response) => {
    res.json(await userSrv.find(req.query));
};
