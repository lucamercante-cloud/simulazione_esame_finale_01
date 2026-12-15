import { Response } from 'express';
import { TypedRequest } from '../../lib/typed-request';
import { QueryStatisticsDto } from './statistics.dto';
import statisticsSrv from './statistics.service';

export const academy = async (req: TypedRequest<unknown, QueryStatisticsDto>, res: Response) => {
    res.json(await statisticsSrv.academy(req.query));
};
