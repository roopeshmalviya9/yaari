import { getDb } from './database';

const db = getDb();

const users = [
  { id: 'seed-1', displayName: 'Alice', email: 'alice@test.com', phoneNumber: '+919999999991' },
  { id: 'seed-2', displayName: 'Bob', email: 'bob@test.com', phoneNumber: '+919999999992' },
  { id: 'seed-3', displayName: 'Charlie', email: 'charlie@test.com', phoneNumber: '+919999999993' },
];

const stmt = db.prepare(`
  INSERT OR IGNORE INTO registered_users (id, display_name, email, phone_number, registered_at)
  VALUES (?, ?, ?, ?, ?)
`);

for (const u of users) {
  stmt.run(u.id, u.displayName, u.email, u.phoneNumber, Date.now());
}

console.log(`Seeded ${users.length} users`);
