import { Router, type IRouter } from 'express';
import healthRouter from './health';
import wordsRouter from './words';
import unavailableRouter from './unavailable';

const router: IRouter = Router();
// Only public, immutable content and health are mounted. Legacy account,
// score, stats, cloud and paid recognition routes must not be reachable
// until their replacement is authenticated, authorized and rate-limited.
router.use(unavailableRouter);
router.use(healthRouter);
router.use(wordsRouter);

export default router;
