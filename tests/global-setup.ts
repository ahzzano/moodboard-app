import { Client } from 'pg';

const BASE_URL = 'http://localhost:3000';

export default async function globalSetup() {
    const db = new Client({ connectionString: process.env.TEST_DATABASE_URL });
    await db.connect();
    try {
        await db.query('TRUNCATE "user", session, account, verification RESTART IDENTITY CASCADE');
    } finally {
        await db.end();
    }

    // Go through better-auth so the password is hashed the way sign-in expects.
    const res = await fetch(`${BASE_URL}/api/auth/sign-up/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: BASE_URL },
        body: JSON.stringify({ name: 'Benjamin', email: 'benjamin@email.com', password: 'password' }),
    });
    if (!res.ok) throw new Error(`Seeding benjamin@email.com failed: ${res.status} ${await res.text()}`);
}
