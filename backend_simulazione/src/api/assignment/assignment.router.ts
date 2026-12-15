import { Router } from 'express';
import { isAuthenticated } from '../../utils/auth/authenticated.middleware';
import { requireRole } from '../../utils/auth/role.middleware';
import { IdParams } from '../../utils/id-params';
import { validate } from '../../utils/validation.middleware';
import { add, cancel, complete, detail, list, remove, update } from './assignment.controller';
import { CreateAssignmentDto, QueryAssignmentDto, UpdateAssignmentDto } from './assignment.dto';

const router = Router();

router.use(isAuthenticated);

// entrambi i ruoli: il service limita il dipendente alle proprie assegnazioni
router.get('/', validate(QueryAssignmentDto, 'query'), list);
router.get('/:id', validate(IdParams, 'params'), detail);

// solo dipendente
router.put('/:id/completa', requireRole('dipendente'), validate(IdParams, 'params'), complete);

// solo referente
router.post('/', requireRole('referente'), validate(CreateAssignmentDto, 'body'), add);
router.put('/:id', requireRole('referente'), validate(IdParams, 'params'), validate(UpdateAssignmentDto, 'body'), update);
router.put('/:id/annulla', requireRole('referente'), validate(IdParams, 'params'), cancel);
router.delete('/:id', requireRole('referente'), validate(IdParams, 'params'), remove);

export default router;
