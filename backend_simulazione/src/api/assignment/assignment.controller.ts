import { Response } from 'express';
import { TypedRequest } from '../../lib/typed-request';
import { IdParams } from '../../utils/id-params';
import { CreateAssignmentDto, QueryAssignmentDto, UpdateAssignmentDto } from './assignment.dto';
import assignmentSrv from './assignment.service';

export const list = async (req: TypedRequest<unknown, QueryAssignmentDto>, res: Response) => {
    res.json(await assignmentSrv.find(req.query, req.user!));
};

export const detail = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response) => {
    res.json(await assignmentSrv.getById(req.params.id, req.user!));
};

export const add = async (req: TypedRequest<CreateAssignmentDto>, res: Response) => {
    res.status(201).json(await assignmentSrv.add(req.body));
};

export const update = async (req: TypedRequest<UpdateAssignmentDto, unknown, IdParams>, res: Response) => {
    res.json(await assignmentSrv.update(req.params.id, req.body, req.user!));
};

export const cancel = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response) => {
    res.json(await assignmentSrv.cancel(req.params.id, req.user!));
};

export const complete = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response) => {
    res.json(await assignmentSrv.complete(req.params.id, req.user!));
};

export const remove = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response) => {
    await assignmentSrv.remove(req.params.id);
    res.status(204).send();
};
