import { Router } from 'express';

const router = Router();

// Numeric local profile IDs are not authentication credentials.
// Keep cloud state disabled until GSix identity verification, ownership,
// and revision-based conflict checks exist on the server.
router.all('/users/:id/state', (_req, res) => {
  res.status(503).json({ error: 'Secure cloud synchronization is not enabled.' });
});

export default router;
