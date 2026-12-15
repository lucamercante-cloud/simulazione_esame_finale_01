import { Router } from 'express';
import authRouter from './auth/auth.router';
import assignmentRouter from './assignment/assignment.router';
import courseRouter from './course/course.router';
import statisticsRouter from './statistics/statistics.router';
import userRouter from './user/user.router';

const router = Router();

// /api/utenti/register e /api/utenti/login (pubblici) + /api/utenti, /api/utenti/me (protetti)
router.use('/utenti', authRouter);
router.use('/utenti', userRouter);
router.use('/corsi', courseRouter);
router.use('/assegnazioni-corsi', assignmentRouter);
router.use('/statistiche', statisticsRouter);

export default router;
