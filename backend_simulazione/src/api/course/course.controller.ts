import { Response } from 'express';
import { NotFoundError } from '../../errors/http-error';
import { TypedRequest } from '../../lib/typed-request';
import { IdParams } from '../../utils/id-params';
import { CreateCourseDto, QueryCourseDto, UpdateCourseDto } from './course.dto';
import courseSrv from './course.service';

export const list = async (req: TypedRequest<unknown, QueryCourseDto>, res: Response) => {
    res.json(await courseSrv.find(req.query));
};

export const detail = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response) => {
    const course = await courseSrv.getById(req.params.id);
    if (!course) {
        throw new NotFoundError();
    }
    res.json(course);
};

export const add = async (req: TypedRequest<CreateCourseDto>, res: Response) => {
    res.status(201).json(await courseSrv.add(req.body));
};

export const update = async (req: TypedRequest<UpdateCourseDto, unknown, IdParams>, res: Response) => {
    const course = await courseSrv.update(req.params.id, req.body);
    if (!course) {
        throw new NotFoundError();
    }
    res.json(course);
};

export const deactivate = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response) => {
    const course = await courseSrv.deactivate(req.params.id);
    if (!course) {
        throw new NotFoundError();
    }
    res.json(course);
};

export const remove = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response) => {
    if (!await courseSrv.remove(req.params.id)) {
        throw new NotFoundError();
    }
    res.status(204).send();
};

export const assignableEmployees = async (req: TypedRequest<unknown, unknown, IdParams>, res: Response) => {
    const employees = await courseSrv.findAssignableEmployees(req.params.id);
    if (!employees) {
        throw new NotFoundError();
    }
    res.json(employees);
};
