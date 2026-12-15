import { Router } from 'express';
import { isAuthenticated } from '../../utils/auth/authenticated.middleware';
import { requireRole } from '../../utils/auth/role.middleware';
import { IdParams } from '../../utils/id-params';
import { validate } from '../../utils/validation.middleware';
import { add, assignableEmployees, deactivate, detail, list, remove, update } from './course.controller';
import { CreateCourseDto, QueryCourseDto, UpdateCourseDto } from './course.dto';

const router = Router();

// Il catalogo è del referente: il dipendente vede i corsi solo tramite le proprie assegnazioni
router.use(isAuthenticated, requireRole('referente'));

router.get('/', validate(QueryCourseDto, 'query'), list);
router.get('/:id', validate(IdParams, 'params'), detail);
router.get('/:id/dipendenti-assegnabili', validate(IdParams, 'params'), assignableEmployees);
router.post('/', validate(CreateCourseDto, 'body'), add);
router.put('/:id', validate(IdParams, 'params'), validate(UpdateCourseDto, 'body'), update);
router.put('/:id/disattiva', validate(IdParams, 'params'), deactivate);
router.delete('/:id', validate(IdParams, 'params'), remove);

export default router;
