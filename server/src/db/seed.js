import { fileURLToPath } from 'node:url';
import { createDatabase, runInTransaction } from './database.js';
import { CURRENT_USER, SEED_PROFILES } from './seedData.js';

/**
 * Seeds the database idempotently. If profiles already exist and forceReset is false,
 * existing swipes and matches are preserved so user state survives server restarts.
 */
export function seedDatabase(db, { forceReset = false } = {}) {
  const existingCount = db
    .prepare('SELECT COUNT(*) AS count FROM profiles WHERE is_current_user = 0')
    .get().count;

  if (existingCount > 0 && !forceReset) {
    return { seeded: false, profileCount: existingCount };
  }

  const insertProfile = db.prepare(`
    INSERT INTO profiles (id, name, age, photo, bio, location, interests, is_current_user, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertIncomingSwipe = db.prepare(`
    INSERT INTO swipes (swiper_id, target_id, action)
    VALUES (?, ?, ?)
  `);

  runInTransaction(db, () => {
    if (forceReset) {
      db.exec('DELETE FROM matches; DELETE FROM swipes; DELETE FROM profiles;');
    }

    insertProfile.run(
      CURRENT_USER.id,
      CURRENT_USER.name,
      CURRENT_USER.age,
      CURRENT_USER.photo,
      CURRENT_USER.bio,
      CURRENT_USER.location,
      JSON.stringify(CURRENT_USER.interests),
      1,
      0
    );

    SEED_PROFILES.forEach((profile, index) => {
      insertProfile.run(
        profile.id,
        profile.name,
        profile.age,
        profile.photo,
        profile.bio,
        profile.location,
        JSON.stringify(profile.interests),
        0,
        index + 1
      );

      if (profile.hasLikedCurrentUser) {
        insertIncomingSwipe.run(profile.id, CURRENT_USER.id, 'like');
      }
    });
  });

  return { seeded: true, profileCount: SEED_PROFILES.length };
}

const isMainModule =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isMainModule) {
  const forceReset = process.argv.includes('--reset');
  const db = createDatabase();
  const result = seedDatabase(db, { forceReset });
  console.log(
    result.seeded
      ? `Seeded ${result.profileCount} profiles successfully${forceReset ? ' (reset)' : ''}.`
      : `Database already seeded with ${result.profileCount} profiles. Pass --reset to reseed.`
  );
  db.close();
}
