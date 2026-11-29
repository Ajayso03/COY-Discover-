import { createApp } from './app.js';
import { createDatabase } from './db/database.js';
import { seedDatabase } from './db/seed.js';

const PORT = Number(process.env.PORT) || 5000;

const db = createDatabase();
const seedResult = seedDatabase(db);
if (seedResult.seeded) {
  console.log(`Initialized database with ${seedResult.profileCount} profiles.`);
}

const app = createApp(db);

const server = app.listen(PORT, () => {
  console.log(`Coy Discover API listening on http://localhost:${PORT}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
