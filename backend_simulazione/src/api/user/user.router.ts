import { Router } from 'express';
import { isAuthenticated } from '../../utils/auth/authenticated.middleware';
import { requireRole } from '../../utils/auth/role.middleware';
import { validate } from '../../utils/validation.middleware';
import { list, me } from './user.controller';
import { QueryUserDto } from './user.dto';

const router = Router();

router.use(isAuthenticated);

router.get('/me', me);
router.get('/', requireRole('referente'), validate(QueryUserDto, 'query'), list);

export default router;
