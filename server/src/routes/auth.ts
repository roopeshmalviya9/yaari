import { Router, Request, Response } from 'express';
import { getDb } from '../database';

const router = Router();

router.post('/register', (req: Request, res: Response) => {
  const { id, displayName, email, phoneNumber, registeredAt } = req.body;

  if (!id || !displayName || !email || !phoneNumber) {
    res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: 'Missing required fields: id, displayName, email, phoneNumber',
    });
    return;
  }

  try {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO registered_users (id, display_name, email, phone_number, registered_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(phone_number) DO UPDATE SET
        id = excluded.id,
        display_name = excluded.display_name,
        email = excluded.email,
        registered_at = excluded.registered_at
    `);
    stmt.run(id, displayName, email, phoneNumber, registeredAt ?? Date.now());

    res.json({ success: true });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      code: 'INTERNAL_ERROR',
      message: 'Failed to register user',
    });
  }
});

export default router;
