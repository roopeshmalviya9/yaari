import { Router, Request, Response } from 'express';
import { getDb } from '../database';

const router = Router();

router.post('/check-registered', (req: Request, res: Response) => {
  const { phoneNumbers } = req.body;

  if (!Array.isArray(phoneNumbers)) {
    res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: 'phoneNumbers must be an array of strings',
    });
    return;
  }

  if (phoneNumbers.length === 0) {
    res.json({ registered: [] });
    return;
  }

  try {
    const db = getDb();
    const placeholders = phoneNumbers.map(() => '?').join(',');
    const rows = db.prepare(
      `SELECT phone_number FROM registered_users WHERE phone_number IN (${placeholders})`,
    ).all(...phoneNumbers) as { phone_number: string }[];

    const registered = new Set(rows.map((r) => r.phone_number));
    res.json({
      registered: phoneNumbers.filter((p) => registered.has(p)),
    });
  } catch (error) {
    console.error('Check registered error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'Failed to check registered users',
    });
  }
});

export default router;
