import { Router } from 'express';
import { isAuthenticated } from '../../utils/auth/authenticated.middleware';
import { requireRole } from '../../utils/auth/role.middleware';
import { validate } from '../../utils/validation.middleware';
import { academy } from './statistics.controller';
import { QueryStatisticsDto } from './statistics.dto';

const router = Router();

// statistiche visibili solo ai referenti
router.get('/academy', isAuthenticated, requireRole('referente'), validate(QueryStatisticsDto, 'query'), academy);

export default router;
