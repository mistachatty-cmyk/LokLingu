import { Router } from 'express';
const router = Router();
for (const prefix of ['/users','/scores','/stats','/leaderboard','/draw']) {
  router.use(prefix, (_req,res)=>{
    res.set('Cache-Control','no-store');
    res.status(503).json({error:'This integration is not enabled. Local learning remains available.',code:'INTEGRATION_DISABLED'});
  });
}
export default router;
